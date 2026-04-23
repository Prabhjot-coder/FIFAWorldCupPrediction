namespace FIFAWorldCup.API.DTOs;

public record IndividualLeaderboardEntry(
    int Rank,
    Guid UserId,
    string FullName,
    string? Company,
    string? AvatarUrl,
    int TotalPoints,
    int PredictionsCount,
    int ExactScores,
    int CorrectResults
);

public record CompanyLeaderboardEntry(
    int Rank,
    string CompanyName,
    int TotalPoints,
    int MemberCount,
    double AveragePoints
);

public record LeaderboardResponse<T>(
    IEnumerable<T> Entries,
    int Total,
    int? CurrentUserRank
);
