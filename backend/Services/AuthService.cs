using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using FIFAWorldCup.API.Data;
using FIFAWorldCup.API.DTOs;
using FIFAWorldCup.API.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace FIFAWorldCup.API.Services;

public class AuthService : IAuthService
{
    private static readonly HashSet<string> BlockedEmailDomains = new(StringComparer.OrdinalIgnoreCase)
    {
        "gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com",
        "icloud.com", "me.com", "mac.com", "aol.com", "protonmail.com",
        "mail.com", "ymail.com", "msn.com", "googlemail.com"
    };

    private readonly AppDbContext _db;
    private readonly IConfiguration _config;
    private readonly HttpClient _httpClient;

    public AuthService(AppDbContext db, IConfiguration config, IHttpClientFactory httpClientFactory)
    {
        _db = db;
        _config = config;
        _httpClient = httpClientFactory.CreateClient("LinkedIn");
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
    {
        ValidateWorkEmail(request.Email);

        if (await _db.Users.AnyAsync(u => u.Email == request.Email))
            throw new InvalidOperationException("Email already registered.");

        var user = new User
        {
            Email = request.Email.ToLowerInvariant(),
            FullName = request.FullName,
            Company = request.Company,
            NormalizedCompany = NormalizeCompanyName(request.Company),
            JobTitle = request.JobTitle,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            AuthProvider = AuthProvider.Email,
            EmailVerificationToken = GenerateSecureToken(),
            EmailVerificationTokenExpiry = DateTime.UtcNow.AddHours(24),
            IsEmailVerified = false
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var response = BuildAuthResponse(user);
        await _db.SaveChangesAsync(); // persist refresh token set by BuildAuthResponse
        return response;
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Email == request.Email.ToLowerInvariant())
            ?? throw new UnauthorizedAccessException("Invalid credentials.");

        if (user.AuthProvider != AuthProvider.Email || user.PasswordHash == null)
            throw new UnauthorizedAccessException("This account uses LinkedIn login.");

        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid credentials.");

        user.UpdatedAt = DateTime.UtcNow;
        var response = BuildAuthResponse(user);
        await _db.SaveChangesAsync(); // persist refresh token
        return response;
    }

    public Task<string> GetLinkedInAuthUrlAsync(string redirectUri)
    {
        var clientId = _config["LinkedIn:ClientId"]!;
        var state = GenerateSecureToken();
        var scopes = "openid profile email w_member_social";

        var url = $"https://www.linkedin.com/oauth/v2/authorization" +
                  $"?response_type=code" +
                  $"&client_id={Uri.EscapeDataString(clientId)}" +
                  $"&redirect_uri={Uri.EscapeDataString(redirectUri)}" +
                  $"&state={state}" +
                  $"&scope={Uri.EscapeDataString(scopes)}";

        return Task.FromResult(url);
    }

    public async Task<AuthResponse> HandleLinkedInCallbackAsync(string code, string redirectUri)
    {
        var tokenData = await ExchangeLinkedInCodeAsync(code, redirectUri);
        var profile = await FetchLinkedInProfileAsync(tokenData.AccessToken);

        var existingUser = await _db.Users
            .FirstOrDefaultAsync(u => u.LinkedInId == profile.Sub || u.Email == profile.Email);

        if (existingUser != null)
        {
            existingUser.LinkedInId = profile.Sub;
            existingUser.LinkedInAccessToken = tokenData.AccessToken;
            existingUser.AvatarUrl = profile.Picture;
            existingUser.FullName = profile.Name ?? existingUser.FullName;
            existingUser.IsEmailVerified = true;
            existingUser.UpdatedAt = DateTime.UtcNow;

            if (!string.IsNullOrEmpty(profile.Company))
            {
                existingUser.Company = profile.Company;
                existingUser.NormalizedCompany = NormalizeCompanyName(profile.Company);
            }

            var existingResponse = BuildAuthResponse(existingUser);
            await _db.SaveChangesAsync(); // persist refresh token
            return existingResponse;
        }

        ValidateWorkEmail(profile.Email);

        var newUser = new User
        {
            Email = profile.Email.ToLowerInvariant(),
            FullName = profile.Name ?? profile.Email,
            Company = profile.Company,
            NormalizedCompany = NormalizeCompanyName(profile.Company),
            JobTitle = profile.JobTitle,
            AvatarUrl = profile.Picture,
            LinkedInId = profile.Sub,
            LinkedInAccessToken = tokenData.AccessToken,
            AuthProvider = AuthProvider.LinkedIn,
            IsEmailVerified = true
        };

        _db.Users.Add(newUser);
        await _db.SaveChangesAsync();

        var newResponse = BuildAuthResponse(newUser);
        await _db.SaveChangesAsync(); // persist refresh token
        return newResponse;
    }

    public async Task<bool> VerifyEmailAsync(string token)
    {
        var user = await _db.Users.FirstOrDefaultAsync(
            u => u.EmailVerificationToken == token &&
                 u.EmailVerificationTokenExpiry > DateTime.UtcNow);

        if (user == null) return false;

        user.IsEmailVerified = true;
        user.EmailVerificationToken = null;
        user.EmailVerificationTokenExpiry = null;
        user.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<UserDto> GetCurrentUserAsync(Guid userId)
    {
        var user = await _db.Users.FindAsync(userId)
            ?? throw new KeyNotFoundException("User not found.");
        return MapToDto(user);
    }

    public async Task<UserDto> UpdateProfileAsync(Guid userId, UpdateProfileRequest request)
    {
        var user = await _db.Users.FindAsync(userId)
            ?? throw new KeyNotFoundException("User not found.");

        user.FullName = request.FullName;
        user.Company = request.Company;
        user.NormalizedCompany = NormalizeCompanyName(request.Company);
        user.JobTitle = request.JobTitle;
        user.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return MapToDto(user);
    }

    private void ValidateWorkEmail(string email)
    {
        var domain = email.Split('@').LastOrDefault() ?? string.Empty;
        if (BlockedEmailDomains.Contains(domain))
            throw new InvalidOperationException(
                "Please use your professional work email. Personal email providers are not allowed.");
    }

    private static string NormalizeCompanyName(string? company)
    {
        if (string.IsNullOrWhiteSpace(company)) return string.Empty;

        var normalized = company.ToLowerInvariant().Trim();

        // Strip common suffixes
        var suffixes = new[] { " llc", " inc", " ltd", " limited", " corp", " corporation",
                               " plc", " ag", " gmbh", " s.a.", " b.v.", " n.v.", ".", "," };
        foreach (var suffix in suffixes)
            normalized = normalized.TrimEnd(suffix.ToCharArray());

        // Well-known aliases
        var aliases = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { "alphabet", "google" }, { "meta platforms", "meta" }, { "facebook", "meta" },
            { "microsoft corporation", "microsoft" }, { "amazon web services", "amazon" },
            { "aws", "amazon" }
        };

        return aliases.TryGetValue(normalized, out var canonical) ? canonical : normalized.Trim();
    }

    public async Task<AuthResponse> RefreshAsync(string refreshToken)
    {
        var user = await _db.Users.FirstOrDefaultAsync(
            u => u.RefreshToken == refreshToken && u.RefreshTokenExpiry > DateTime.UtcNow)
            ?? throw new UnauthorizedAccessException("Invalid or expired refresh token.");

        return await BuildAuthResponseAsync(user);
    }

    private async Task<AuthResponse> BuildAuthResponseAsync(User user)
    {
        var accessToken = GenerateJwtToken(user);
        var newRefreshToken = GenerateSecureToken();

        user.RefreshToken = newRefreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(30);
        user.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return new AuthResponse(accessToken, newRefreshToken, MapToDto(user));
    }

    private AuthResponse BuildAuthResponse(User user)
    {
        var accessToken = GenerateJwtToken(user);
        var refreshToken = GenerateSecureToken();

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(30);

        return new AuthResponse(accessToken, refreshToken, MapToDto(user));
    }

    private string GenerateJwtToken(User user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Secret"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim("company", user.Company ?? string.Empty)
        };

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateSecureToken() =>
        Convert.ToHexString(RandomNumberGenerator.GetBytes(32));

    private static UserDto MapToDto(User u) => new(
        u.Id, u.Email, u.FullName, u.Company, u.JobTitle,
        u.AvatarUrl, u.TotalPoints, u.GlobalRank, u.IsEmailVerified,
        u.AuthProvider.ToString());

    private async Task<(string AccessToken, string TokenType)> ExchangeLinkedInCodeAsync(
        string code, string redirectUri)
    {
        var formData = new Dictionary<string, string>
        {
            ["grant_type"] = "authorization_code",
            ["code"] = code,
            ["redirect_uri"] = redirectUri,
            ["client_id"] = _config["LinkedIn:ClientId"]!,
            ["client_secret"] = _config["LinkedIn:ClientSecret"]!
        };

        var response = await _httpClient.PostAsync(
            "https://www.linkedin.com/oauth/v2/accessToken",
            new FormUrlEncodedContent(formData));

        response.EnsureSuccessStatusCode();
        var json = await response.Content.ReadFromJsonAsync<JsonElement>();
        return (json.GetProperty("access_token").GetString()!, "Bearer");
    }

    private async Task<LinkedInProfile> FetchLinkedInProfileAsync(string accessToken)
    {
        _httpClient.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

        var response = await _httpClient.GetAsync("https://api.linkedin.com/v2/userinfo");
        response.EnsureSuccessStatusCode();

        var json = await response.Content.ReadFromJsonAsync<JsonElement>();

        var subValue = json.TryGetProperty("sub", out var subEl) ? subEl.GetString() : null;
        var emailValue = json.TryGetProperty("email", out var emailEl) ? emailEl.GetString() : null;

        if (string.IsNullOrEmpty(subValue))
            throw new InvalidOperationException(
                "LinkedIn did not return a user identifier. Please ensure your LinkedIn account has a verified email.");

        if (string.IsNullOrEmpty(emailValue))
            throw new InvalidOperationException(
                "LinkedIn did not return an email address. Please ensure your LinkedIn account has a verified primary email.");

        return new LinkedInProfile
        {
            Sub = subValue,
            Email = emailValue,
            Name = json.TryGetProperty("name", out var name) ? name.GetString() : null,
            Picture = json.TryGetProperty("picture", out var pic) ? pic.GetString() : null,
            Company = json.TryGetProperty("company", out var comp) ? comp.GetString() : null,
            JobTitle = json.TryGetProperty("job_title", out var title) ? title.GetString() : null
        };
    }

    private class LinkedInProfile
    {
        public string Sub { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Name { get; set; }
        public string? Picture { get; set; }
        public string? Company { get; set; }
        public string? JobTitle { get; set; }
    }
}
