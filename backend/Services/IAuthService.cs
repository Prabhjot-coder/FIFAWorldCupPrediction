using FIFAWorldCup.API.DTOs;

namespace FIFAWorldCup.API.Services;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request);
    Task<AuthResponse> LoginAsync(LoginRequest request);
    Task<string> GetLinkedInAuthUrlAsync(string redirectUri);
    Task<AuthResponse> HandleLinkedInCallbackAsync(string code, string redirectUri);
    Task<bool> VerifyEmailAsync(string token);
    Task<UserDto> GetCurrentUserAsync(Guid userId);
    Task<UserDto> UpdateProfileAsync(Guid userId, UpdateProfileRequest request);
    Task<AuthResponse> RefreshAsync(string refreshToken);
}
