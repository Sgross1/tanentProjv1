
using TenantRating.Core.DTOs;
using TenantRating.Core.Enums;

namespace TenantRating.Core.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
}
