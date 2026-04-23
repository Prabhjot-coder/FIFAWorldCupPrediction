using FIFAWorldCup.API.Data;
using FIFAWorldCup.API.DTOs;
using FIFAWorldCup.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FIFAWorldCup.API.Services;

public class PredictionService
{
    private readonly AppDbContext _db;
    private readonly LeaderboardService _leaderboardService;

    public PredictionService(AppDbContext db, LeaderboardService leaderboardService)
    {
        _db = db;
        _leaderboardService = leaderboardService;
    }

    public async Task<PredictionDto> UpsertPredictionAsync(Guid userId, UpsertPredictionRequest req)
    {
        var match = await _db.Matches.FindAsync(req.MatchId)
            ?? throw new KeyNotFoundException("Match not found.");

        var now = DateTime.UtcNow;

        if (now >= match.PredictionDeadlineUtc)
            throw new InvalidOperationException("Predictions are locked for this match.");

        var prediction = await _db.Predictions
            .FirstOrDefaultAsync(p => p.UserId == userId && p.MatchId == req.MatchId);

        if (prediction == null)
        {
            prediction = new Prediction
            {
                UserId = userId,
                MatchId = req.MatchId,
                PredictedHomeScore = req.PredictedHomeScore,
                PredictedAwayScore = req.PredictedAwayScore,
                IsLocked = false
            };
            _db.Predictions.Add(prediction);
        }
        else
        {
            if (prediction.IsLocked)
                throw new InvalidOperationException("This prediction is already locked.");

            prediction.PredictedHomeScore = req.PredictedHomeScore;
            prediction.PredictedAwayScore = req.PredictedAwayScore;
            prediction.UpdatedAt = now;
        }

        await _db.SaveChangesAsync();
        return await MapToDtoAsync(prediction);
    }

    public async Task<IEnumerable<PredictionDto>> GetUserPredictionsAsync(Guid userId)
    {
        var predictions = await _db.Predictions
            .Include(p => p.Match)
            .Where(p => p.UserId == userId)
            .OrderBy(p => p.Match.KickoffUtc)
            .ToListAsync();

        // Lock any predictions whose deadline has now passed
        var now = DateTime.UtcNow;
        var toLock = predictions.Where(p => !p.IsLocked && p.Match.PredictionDeadlineUtc <= now).ToList();
        if (toLock.Count > 0)
        {
            foreach (var p in toLock)
            {
                p.IsLocked = true;
                p.LockedAt = now;
            }
            await _db.SaveChangesAsync();
        }

        return predictions.Select(MapToDto);
    }

    public async Task ScoreMatchPredictionsAsync(Guid matchId)
    {
        var match = await _db.Matches.FindAsync(matchId);
        if (match?.HomeScore == null || match.AwayScore == null) return;

        var now = DateTime.UtcNow;
        var predictions = await _db.Predictions
            .Where(p => p.MatchId == matchId && p.PointsAwarded == null)
            .ToListAsync();

        foreach (var prediction in predictions)
        {
            prediction.IsLocked = true;
            prediction.LockedAt ??= now;
            prediction.PointsAwarded = CalculatePoints(
                match.HomeScore.Value, match.AwayScore.Value,
                prediction.PredictedHomeScore, prediction.PredictedAwayScore);
            prediction.UpdatedAt = now;
        }

        await _db.SaveChangesAsync();
        await RecalculateUserPointsAsync(predictions.Select(p => p.UserId).Distinct());
        await _leaderboardService.RecalculateGlobalRanksAsync();
    }

    // 5 pts = exact score | 3 pts = correct result + same goal difference | 1 pt = correct result
    public static int CalculatePoints(int actualHome, int actualAway, int predHome, int predAway)
    {
        if (predHome == actualHome && predAway == actualAway) return 5;

        var actualResult = Math.Sign(actualHome - actualAway);
        var predResult = Math.Sign(predHome - predAway);

        if (actualResult != predResult) return 0;

        return (actualHome - actualAway) == (predHome - predAway) ? 3 : 1;
    }

    private async Task RecalculateUserPointsAsync(IEnumerable<Guid> userIds)
    {
        foreach (var userId in userIds)
        {
            var totalPoints = await _db.Predictions
                .Where(p => p.UserId == userId && p.PointsAwarded.HasValue)
                .SumAsync(p => p.PointsAwarded!.Value);

            var user = await _db.Users.FindAsync(userId);
            if (user != null)
            {
                user.TotalPoints = totalPoints;
                user.UpdatedAt = DateTime.UtcNow;
            }
        }

        await _db.SaveChangesAsync();
    }

    private async Task<PredictionDto> MapToDtoAsync(Prediction p)
    {
        await _db.Entry(p).Reference(x => x.Match).LoadAsync();
        return MapToDto(p);
    }

    private static PredictionDto MapToDto(Prediction p) => new(
        p.Id, p.UserId, p.MatchId,
        p.PredictedHomeScore, p.PredictedAwayScore,
        p.PointsAwarded, p.IsLocked, p.CreatedAt,
        p.Match == null ? null : MapMatchToDto(p.Match));

    private static MatchDto MapMatchToDto(Match m) => new(
        m.Id, m.HomeTeam, m.AwayTeam, m.HomeTeamCode, m.AwayTeamCode,
        m.HomeTeamFlagUrl, m.AwayTeamFlagUrl,
        m.KickoffUtc, m.PredictionDeadlineUtc,
        m.Stage, m.Group, m.MatchNumber, m.Venue, m.City,
        m.HomeScore, m.AwayScore,
        m.Status.ToString(),
        DateTime.UtcNow >= m.PredictionDeadlineUtc,
        null);
}
