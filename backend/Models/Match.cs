using System.ComponentModel.DataAnnotations;

namespace FIFAWorldCup.API.Models;

public class Match
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    [MaxLength(100)]
    public string? ExternalId { get; set; }

    [Required, MaxLength(100)]
    public string HomeTeam { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string AwayTeam { get; set; } = string.Empty;

    [MaxLength(10)]
    public string? HomeTeamCode { get; set; }

    [MaxLength(10)]
    public string? AwayTeamCode { get; set; }

    [MaxLength(500)]
    public string? HomeTeamFlagUrl { get; set; }

    [MaxLength(500)]
    public string? AwayTeamFlagUrl { get; set; }

    public DateTime KickoffUtc { get; set; }

    public DateTime PredictionDeadlineUtc { get; set; }

    [MaxLength(50)]
    public string Stage { get; set; } = string.Empty;

    [MaxLength(20)]
    public string? Group { get; set; }

    [MaxLength(10)]
    public string? MatchNumber { get; set; }

    [MaxLength(200)]
    public string? Venue { get; set; }

    [MaxLength(100)]
    public string? City { get; set; }

    public int? HomeScore { get; set; }

    public int? AwayScore { get; set; }

    public int? HomePenaltyScore { get; set; }

    public int? AwayPenaltyScore { get; set; }

    public MatchStatus Status { get; set; } = MatchStatus.Scheduled;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Prediction> Predictions { get; set; } = new List<Prediction>();
}

public enum MatchStatus
{
    Scheduled,
    Live,
    Finished,
    Postponed,
    Cancelled
}
