using System.ComponentModel.DataAnnotations;

namespace FIFAWorldCup.API.DTOs;

public record RegisterRequest(
    [Required, EmailAddress] string Email,
    [Required, MinLength(8)] string Password,
    [Required] string FullName,
    string? Company,
    string? JobTitle
);

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record LinkedInCallbackRequest(
    [Required] string Code,
    [Required] string State
);

public record AuthResponse(
    string AccessToken,
    string RefreshToken,
    UserDto User
);

public record UserDto(
    Guid Id,
    string Email,
    string FullName,
    string? Company,
    string? JobTitle,
    string? AvatarUrl,
    int TotalPoints,
    int GlobalRank,
    bool IsEmailVerified,
    string AuthProvider
);

public record VerifyEmailRequest(
    [Required] string Token
);

public record UpdateProfileRequest(
    [Required, MaxLength(200)] string FullName,
    [MaxLength(200)] string? Company,
    [MaxLength(200)] string? JobTitle
);

public record RefreshTokenRequest(
    [Required] string RefreshToken
);
