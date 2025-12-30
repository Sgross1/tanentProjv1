
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using TenantRating.API.Controllers;
using TenantRating.Core.DTOs;
using TenantRating.Core.Entities;
using TenantRating.Core.Interfaces;
using TenantRating.Core.Services;
using TenantRating.Infra.Data;

namespace TenantRating.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize]
public class RequestsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IDocumentService _documentService;

    public RequestsController(AppDbContext context, IDocumentService documentService)
    {
        _context = context;
        _documentService = documentService;
    }

    [HttpPost("calculate")]
    [Authorize(Policy = "TenantOnly")]
    public async Task<ActionResult<ScoreResultDto>> CalculateAndCreateRequest(
        [FromForm] List<IFormFile> files,
        [FromForm] decimal desiredRent,
        [FromForm] List<string> cities)
    {
        if (files == null || files.Count == 0)
            return BadRequest("Please upload payslips.");

        // 1. Analyze Payslips (OCR)
        var fileData = new List<(Stream Stream, string FileName)>();
        foreach(var f in files)
        {
            fileData.Add((f.OpenReadStream(), f.FileName));
        }

        var payslipData = await _documentService.AnalyzePayslipsAsync(fileData);

        // 2. Calculate Logic
        decimal netIncome = payslipData.NetSalary ?? 0;
        decimal pension = payslipData.PensionGross ?? 0;
        decimal seniority = payslipData.Seniority ?? 0;
        int children = payslipData.Children ?? 0;
        bool isMarried = payslipData.FamilyStatus?.Contains("נשוי") ?? false;

        var tempScore = RentabilityScoreCalculator.CalculateTempScore(
            netIncome, children, isMarried, seniority, pension);

        var finalScore = RentabilityScoreCalculator.CalculateFinalScore(tempScore, desiredRent);

        // 3. Save to DB
        // Get User ID from Claims
        var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

        var request = new Request
        {
            UserId = userId,
            DesiredRent = desiredRent,
            IntermediateScore = tempScore,
            FinalScore = finalScore,
            CreatedAt = DateTime.UtcNow,
            DesiredCities = cities.Select(c => new RequestCity { CityName = c }).ToList()
        };

        _context.Requests.Add(request);
        await _context.SaveChangesAsync();
        Console.WriteLine($"[DEBUG] Saved request {request.Id} for User {userId}. Total Requests in DB: {_context.Requests.Count()}");

        return Ok(new ScoreResultDto
        {
            FinalScore = finalScore,
            InterviewScore = tempScore,
            DesiredRent = desiredRent,
            Rentability = finalScore >= 80 ? "High" : (finalScore >= 50 ? "Medium" : "Low"),
            MaxRent = tempScore * 0.35m, // Assuming 0.35 ratio
            NetIncome = netIncome,
            DisposableIncome = tempScore
        });
    }

    [HttpGet("my")]
    [Authorize]
    public async Task<ActionResult<IEnumerable<object>>> GetMyRequests()
    {
        var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

        var requests = await _context.Requests
            .Include(r => r.DesiredCities)
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new TenantRequestListDto
            {
                Id = r.Id,
                DesiredRent = r.DesiredRent,
                FinalScore = r.FinalScore,
                CreatedAt = r.CreatedAt,
                Cities = r.DesiredCities.Select(c => c.CityName).ToList()
            })
            .ToListAsync();

        Console.WriteLine($"[DEBUG] GetMyRequests for User {userId}. Found {requests.Count} requests.");
        return Ok(requests);
    }
    
    // Deleting a request by tenant
    [HttpDelete("{id}")]
    [Authorize]
    public async Task<ActionResult> DeleteRequest(int id)
    {
        var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

        var request = await _context.Requests.FirstOrDefaultAsync(r => r.Id == id && r.UserId == userId);
        if (request == null) return NotFound();

        _context.Requests.Remove(request);
        await _context.SaveChangesAsync();
        return Ok();
    }
    
    // Landlord Search
    [HttpGet("search")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<object>>> SearchRequests(
        [FromQuery] string? city, 
        [FromQuery] decimal? minScore,
        [FromQuery] decimal? targetRent)
    {
        var query = _context.Requests
            .Include(r => r.DesiredCities)
            .Include(r => r.User) 
            .AsQueryable();

        Console.WriteLine($"[DEBUG] SearchRequests called with: city='{city}', minScore={minScore}, targetRent={targetRent}");
        Console.WriteLine($"[DEBUG] Current User: {User.FindFirst(ClaimTypes.NameIdentifier)?.Value} Role: {User.FindFirst(ClaimTypes.Role)?.Value}");

        if (!string.IsNullOrEmpty(city))
        {
            query = query.Where(r => r.DesiredCities.Any(c => c.CityName.Contains(city)));
        }

        if (minScore.HasValue)
        {
            query = query.Where(r => r.FinalScore >= minScore.Value);
        }

        if (targetRent.HasValue)
        {
            // If landlord wants 5000, we find tenants willing to pay >= 5000? 
            // Or maybe close to it? Usually >= is safer for landlord.
            query = query.Where(r => r.DesiredRent >= targetRent.Value);
        }

        var results = await query
            .Select(r => new {
                r.Id,
                r.DesiredRent,
                r.FinalScore,
                r.CreatedAt,
                Cities = r.DesiredCities.Select(c => c.CityName),
                // Only return Contact Info if needed? 
                // Front end says "Click to show phone". 
                // We'll send it, assuming trusted Landlord. 
                // Or we could hide it until another call, but simple is better here.
                TenantName = r.User.FirstName + " " + r.User.LastName.Substring(0,1) + ".", // Privacy? Prompt didn't specify privacy masking but standard practice.
                TenantPhone = r.User.Phone // Returned to client.
            })
            .ToListAsync();

        Console.WriteLine($"[DEBUG] Search found {results.Count} results.");

        return Ok(results);
    }

    [HttpPost("save/{requestId}")]
    [Authorize]
    public async Task<ActionResult> SaveRequest(int requestId)
    {
        var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdStr, out int landLordId)) return Unauthorized();

        if (await _context.SavedRequests.AnyAsync(s => s.RequestId == requestId && s.LandlordId == landLordId))
            return BadRequest("Already saved");

        var saved = new SavedRequest
        {
            RequestId = requestId,
            LandlordId = landLordId,
            SavedAt = DateTime.UtcNow
        };

        _context.SavedRequests.Add(saved);
        await _context.SaveChangesAsync();

        return Ok();
    }
    
    [HttpGet("saved")]
    [Authorize]
    public async Task<ActionResult<IEnumerable<object>>> GetSavedRequests()
    {
        var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdStr, out int landLordId)) return Unauthorized();
        
        var saved = await _context.SavedRequests
            .Include(s => s.Request)
            .ThenInclude(r => r.User)
            .Where(s => s.LandlordId == landLordId)
            .Select(s => new {
                 s.Id,
                 Request = new {
                     s.Request.Id,
                     s.Request.FinalScore,
                     s.Request.DesiredRent,
                     TenantPhone = s.Request.User.Phone,
                     TenantName = s.Request.User.FirstName,
                     Cities = s.Request.DesiredCities.Select(c => c.CityName).ToList()
                 }
            })
            .ToListAsync();
            
         return Ok(saved);
    }

    [HttpDelete("saved/{requestId}")]
    [Authorize]
    public async Task<ActionResult> UnsaveRequest(int requestId)
    {
        var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

        var savedRequest = await _context.SavedRequests
            .FirstOrDefaultAsync(s => s.RequestId == requestId && s.LandlordId == userId);

        if (savedRequest == null) return NotFound();

        _context.SavedRequests.Remove(savedRequest);
        await _context.SaveChangesAsync();

        return Ok();
    }
}
