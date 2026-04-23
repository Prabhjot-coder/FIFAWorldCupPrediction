namespace FIFAWorldCup.API.DTOs;

public record MatchDto(
    Guid Id,
    string HomeTeam,
    string AwayTeam,
    string? HomeTeamCode,
    string? AwayTeamCode,
    string? HomeTeamFlagUrl,
    string? AwayTeamFlagUrl,
    DateTime KickoffUtc,
    DateTime PredictionDeadlineUtc,
    string Stage,
    string? Group,
    string? MatchNumber,
    string? Venue,
    string? City,
    int? HomeScore,
    int? AwayScore,
    string Status,
    bool IsPredictionLocked,
    PredictionSummaryDto? UserPrediction
);

public record PredictionSummaryDto(
    Guid Id,
    int PredictedHomeScore,
    int PredictedAwayScore,
    int? PointsAwarded,
    bool IsLocked
);

public record MatchListResponse(
    IEnumerable<MatchDto> Matches,
    int Total
);
