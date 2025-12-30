
namespace TenantRating.Core.Entities;

public class SavedRequest
{
    public int Id { get; set; }
    
    public int RequestId { get; set; }
    public Request? Request { get; set; }
    
    public int LandlordId { get; set; } // The user who saved it
    public User? Landlord { get; set; }
    
    public DateTime SavedAt { get; set; } = DateTime.UtcNow;
}
