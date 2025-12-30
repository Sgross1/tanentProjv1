
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TenantRating.Infra.Data;

namespace TenantRating.API.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Policy = "AdminOnly")]
public class AdminController : ControllerBase
{
    private readonly AppDbContext _context;

    public AdminController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("users")]
    [AllowAnonymous] // Debugging 401 issue
    public async Task<ActionResult> GetAllUsers()
    {
        // Debugging: Check if token was validated even if we allow anonymous
        if (!User.Identity.IsAuthenticated)
        {
            // Token was invalid or missing
            return Unauthorized(new { message = "DEBUG: Token is missing, expired, or invalid signature." });
        }

        // Debugging: Check Role
        if (!User.IsInRole("Admin")) 
        {
             var claims = User.Claims.Select(c => $"{c.Type}: {c.Value}").ToList();
             return BadRequest(new { message = "DEBUG: User is Authenticated but Not Admin", claims = claims });
        }

        var users = await _context.Users
            .Select(u => new TenantRating.Core.DTOs.UserDto 
            {
                Id = u.Id,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Email = u.Email,
                Role = u.Role
            })
            .ToListAsync();
            
        return Ok(users);
    }

    [HttpDelete("users/{id}")]
    public async Task<ActionResult> DeleteUser(int id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound();
        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
        return Ok();
    }
    
    [HttpGet("stats")]
    public async Task<ActionResult> GetStatistics()
    {
        var totalUsers = await _context.Users.CountAsync();
        var totalRequests = await _context.Requests.CountAsync();
        var totalSaved = await _context.SavedRequests.CountAsync();

        return Ok(new
        {
            TotalUsers = totalUsers,
            TotalRequests = totalRequests,
            TotalSaved = totalSaved
        });
    }

    [HttpGet("requests")]
    public async Task<ActionResult> GetAllRequests()
    {
        var requests = await _context.Requests
            .Include(r => r.User)
            .Include(r => r.DesiredCities)
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new
            {
                r.Id,
                r.CreatedAt,
                r.DesiredRent,
                r.FinalScore,
                TenantName = r.User.FirstName + " " + r.User.LastName,
                Cities = r.DesiredCities.Select(c => c.CityName).ToList()
            })
            .ToListAsync();

        return Ok(requests);
    }

    [HttpGet("saved")]
    public async Task<ActionResult> GetAllSavedRequests()
    {
        var saved = await _context.SavedRequests
            .Include(s => s.Request)
            .Include(s => s.Landlord)
            .OrderByDescending(s => s.SavedAt)
            .Select(s => new
            {
                s.Id,
                s.SavedAt,
                LandlordName = s.Landlord.FirstName + " " + s.Landlord.LastName,
                RequestId = s.Request.Id,
                RequestScore = s.Request.FinalScore
            })
            .ToListAsync();

        return Ok(saved);
    }
}
