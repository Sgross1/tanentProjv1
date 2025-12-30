
namespace TenantRating.Core.DTOs;

public class ScoreResultDto
{
    public decimal FinalScore { get; set; }
    public decimal InterviewScore { get; set; } // TempScore
    public decimal DesiredRent { get; set; }
    public string Rentability { get; set; } // High, Medium, Low
    public decimal MaxRent { get; set; }
    public decimal NetIncome { get; set; }
    public decimal DisposableIncome { get; set; }
}

public class CreateRequestDto
{
    public decimal DesiredRent { get; set; }
    public List<string> Cities { get; set; } = new();
    
    // We don't pass files here via JSON. Files come via Multipart IFormFile.
    // This DTO might be mixed with Multipart or we just send fields as key-value pairs.
    // For simplicity in API Controller, we'll map form fields manually or use [FromForm].
}

public class PayslipDataDto { 
    public decimal? NetSalary { get; set; }  
    public string? FamilyStatus { get; set; } 
    public int? Children { get; set; }  
    public decimal? PensionGross { get; set; } 
    public decimal? Seniority { get; set; } 
    public string? IdNumber { get; set; } 
    public string? Month { get; set; } 
    public double Confidence { get; set; } 
}

public class TenantRequestListDto
{
    public int Id { get; set; }
    public decimal DesiredRent { get; set; }
    public decimal FinalScore { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<string> Cities { get; set; } = new();
}
