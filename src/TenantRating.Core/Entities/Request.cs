
using System.ComponentModel.DataAnnotations.Schema;

namespace TenantRating.Core.Entities;

public class Request
{
    public int Id { get; set; }
    
    public int UserId { get; set; }
    public User? User { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal DesiredRent { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal IntermediateScore { get; set; } // TempScore
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal FinalScore { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public ICollection<RequestCity> DesiredCities { get; set; } = new List<RequestCity>();
}
