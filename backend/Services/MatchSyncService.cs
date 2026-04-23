using FIFAWorldCup.API.Data;
using FIFAWorldCup.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FIFAWorldCup.API.Services;

public class MatchSyncService : BackgroundService
{
    private readonly IServiceProvider _services;
    private readonly ILogger<MatchSyncService> _logger;

    public MatchSyncService(IServiceProvider services, ILogger<MatchSyncService> logger)
    {
        _services = services;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Initial schedule sync on startup
        await SyncScheduleAsync();

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await SyncLiveResultsAsync();
                await Task.Delay(TimeSpan.FromMinutes(2), stoppingToken);
            }
            catch (OperationCanceledException)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in MatchSyncService");
                await Task.Delay(TimeSpan.FromMinutes(5), stoppingToken);
            }
        }
    }

    private async Task SyncScheduleAsync()
    {
        using var scope = _services.CreateScope();
        var sportsApi = scope.ServiceProvider.GetRequiredService<ISportsApiService>();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var matches = await sportsApi.FetchMatchScheduleAsync();

        foreach (var match in matches)
        {
            var existing = await db.Matches
                .FirstOrDefaultAsync(m => m.ExternalId == match.ExternalId);

            if (existing == null)
            {
                db.Matches.Add(match);
            }
            else
            {
                existing.HomeTeam = match.HomeTeam;
                existing.AwayTeam = match.AwayTeam;
                existing.KickoffUtc = match.KickoffUtc;
                existing.PredictionDeadlineUtc = match.PredictionDeadlineUtc;
                existing.Stage = match.Stage;
                existing.Venue = match.Venue;
                existing.City = match.City;
                existing.HomeTeamFlagUrl = match.HomeTeamFlagUrl;
                existing.AwayTeamFlagUrl = match.AwayTeamFlagUrl;
                existing.UpdatedAt = DateTime.UtcNow;
            }
        }

        await db.SaveChangesAsync();
        _logger.LogInformation("Synced {Count} matches from Sports API", matches.Count());
    }

    private async Task SyncLiveResultsAsync()
    {
        using var scope = _services.CreateScope();
        var sportsApi = scope.ServiceProvider.GetRequiredService<ISportsApiService>();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var predictionService = scope.ServiceProvider.GetRequiredService<PredictionService>();

        var liveMatches = await sportsApi.FetchLiveMatchResultsAsync();

        foreach (var liveMatch in liveMatches)
        {
            var existing = await db.Matches
                .FirstOrDefaultAsync(m => m.ExternalId == liveMatch.ExternalId);

            if (existing == null) continue;

            var wasFinished = existing.Status == MatchStatus.Finished;
            existing.Status = liveMatch.Status;
            existing.HomeScore = liveMatch.HomeScore;
            existing.AwayScore = liveMatch.AwayScore;
            existing.UpdatedAt = DateTime.UtcNow;

            await db.SaveChangesAsync();

            // Score predictions when match just finished
            if (!wasFinished && liveMatch.Status == MatchStatus.Finished)
            {
                await predictionService.ScoreMatchPredictionsAsync(existing.Id);
                _logger.LogInformation("Scored predictions for match {MatchId}", existing.Id);
            }
        }
    }
}
