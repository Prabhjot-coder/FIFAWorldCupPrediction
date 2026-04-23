using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FIFAWorldCup.API.Models;

public class User
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required, MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [MaxLength(256)]
    public string? PasswordHash { get; set; }

    [Required, MaxLength(200)]
    public string FullName { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? Company { get; set; }

    [MaxLength(200)]
    public string? NormalizedCompany { get; set; }

    [MaxLength(200)]
    public string? JobTitle { get; set; }

    [MaxLength(500)]
    public string? AvatarUrl { get; set; }

    [MaxLength(256)]
    public string? LinkedInId { get; set; }

    [MaxLength(256)]
    public string? LinkedInAccessToken { get; set; }

    [MaxLength(128)]
    public string? RefreshToken { get; set; }

    public DateTime? RefreshTokenExpiry { get; set; }

    public AuthProvider AuthProvider { get; set; } = AuthProvider.Email;

    public bool IsEmailVerified { get; set; } = false;

    [MaxLength(64)]
    public string? EmailVerificationToken { get; set; }

    public DateTime? EmailVerificationTokenExpiry { get; set; }

    public int TotalPoints { get; set; } = 0;

    public int GlobalRank { get; set; } = 0;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public bool IsActive { get; set; } = true;

    public ICollection<Prediction> Predictions { get; set; } = new List<Prediction>();
}

public enum AuthProvider
{
    Email,
    LinkedIn
}
