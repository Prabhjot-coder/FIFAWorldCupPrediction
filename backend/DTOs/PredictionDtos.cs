using System.ComponentModel.DataAnnotations;

namespace FIFAWorldCup.API.DTOs;

public record UpsertPredictionRequest(
    [Required] Guid MatchId,
    [Required, Range(0, 20)] int PredictedHomeScore,
    [Required, Range(0, 20)] int PredictedAwayScore
);

public record PredictionDto(
    Guid Id,
    Guid UserId,
    Guid MatchId,
    int PredictedHomeScore,
    int PredictedAwayScore,
    int? PointsAwarded,
    bool IsLocked,
    DateTime CreatedAt,
    MatchDto? Match
);

public record BulkPredictionRequest(
    [Required] List<UpsertPredictionRequest> Predictions
);
