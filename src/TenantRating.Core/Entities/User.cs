
using System.ComponentModel.DataAnnotations;
using TenantRating.Core.Enums;

namespace TenantRating.Core.Entities;

public class User
{
    public int Id { get; set; }
    
    [Required]
    public string FirstName { get; set; } = string.Empty;
    
    [Required]
    public string LastName { get; set; } = string.Empty;
    
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
    
    public string Phone { get; set; } = string.Empty;
    
    public UserRole Role { get; set; }
    
    public byte[] PasswordHash { get; set; } = [];
    public byte[] PasswordSalt { get; set; } = [];
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Properties
    public ICollection<Request> TenantRequests { get; set; } = new List<Request>();
    public ICollection<SavedRequest> SavedRequests { get; set; } = new List<SavedRequest>();
}
