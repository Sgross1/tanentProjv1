
namespace TenantRating.Core.Entities;

public class RequestCity
{
    public int Id { get; set; }
    
    public int RequestId { get; set; }
    public Request? Request { get; set; }
    
    public string CityName { get; set; } = string.Empty;
}
