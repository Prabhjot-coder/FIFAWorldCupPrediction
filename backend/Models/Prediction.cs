using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FIFAWorldCup.API.Models;

public class Prediction
{
    [Key]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Required]
    public Guid UserId { get; set; }

    [Required]
    public Guid MatchId { get; set; }

    [Required]
    public int PredictedHomeScore { get; set; }

    [Required]
    public int PredictedAwayScore { get; set; }

    public int? PointsAwarded { get; set; }

    public bool IsLocked { get; set; } = false;

    public DateTime? LockedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [ForeignKey(nameof(UserId))]
    public User User { get; set; } = null!;

    [ForeignKey(nameof(MatchId))]
    public Match Match { get; set; } = null!;
}
