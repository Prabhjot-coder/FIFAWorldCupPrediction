using System.Text.Json;
using FIFAWorldCup.API.Models;

namespace FIFAWorldCup.API.Services;

// Integrates with API-Football (https://www.api-football.com/)
// Season: 2026, League ID: 1 (World Cup)
public class SportsApiService : ISportsApiService
{
    private const int WorldCupLeagueId = 1;
    private const int Season = 2026;

    private readonly HttpClient _httpClient;
    private readonly ILogger<SportsApiService> _logger;

    public SportsApiService(IHttpClientFactory httpClientFactory, ILogger<SportsApiService> logger)
    {
        _httpClient = httpClientFactory.CreateClient("SportsApi");
        _logger = logger;
    }

    public async Task<IEnumerable<Match>> FetchMatchScheduleAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync(
                $"fixtures?league={WorldCupLeagueId}&season={Season}");
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadFromJsonAsync<JsonElement>();
            return ParseFixtures(json);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to fetch match schedule from Sports API");
            return Enumerable.Empty<Match>();
        }
    }

    public async Task<IEnumerable<Match>> FetchLiveMatchResultsAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync(
                $"fixtures?league={WorldCupLeagueId}&season={Season}&live=all");
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadFromJsonAsync<JsonElement>();
            return ParseFixtures(json);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to fetch live results from Sports API");
            return Enumerable.Empty<Match>();
        }
    }

    public async Task<Match?> FetchMatchResultAsync(string externalId)
    {
        try
        {
            var response = await _httpClient.GetAsync($"fixtures?id={externalId}");
            response.EnsureSuccessStatusCode();

            var json = await response.Content.ReadFromJsonAsync<JsonElement>();
            return ParseFixtures(json).FirstOrDefault();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to fetch match {ExternalId} from Sports API", externalId);
            return null;
        }
    }

    private IEnumerable<Match> ParseFixtures(JsonElement json)
    {
        if (!json.TryGetProperty("response", out var fixtures))
        {
            _logger.LogWarning("Sports API response missing 'response' property");
            yield break;
        }

        foreach (var fixture in fixtures.EnumerateArray())
        {
            Match? parsed = null;
            try
            {
                parsed = ParseSingleFixture(fixture);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Skipping fixture due to parse error");
            }

            if (parsed != null)
                yield return parsed;
        }
    }

    private static Match? ParseSingleFixture(JsonElement fixture)
    {
        if (!fixture.TryGetProperty("fixture", out var fix)) return null;
        if (!fixture.TryGetProperty("teams", out var teams)) return null;
        if (!fixture.TryGetProperty("goals", out var goals)) return null;
        if (!fixture.TryGetProperty("league", out var league)) return null;

        // External ID
        if (!fix.TryGetProperty("id", out var idEl)) return null;
        var externalId = idEl.GetInt32().ToString();

        // Kickoff
        DateTime kickoff = DateTime.UtcNow;
        if (fix.TryGetProperty("date", out var dateEl) && dateEl.ValueKind == JsonValueKind.String)
            kickoff = DateTime.Parse(dateEl.GetString()!).ToUniversalTime();

        // Status
        var statusShort = fix.TryGetProperty("status", out var statusEl) &&
                          statusEl.TryGetProperty("short", out var shortEl)
            ? shortEl.GetString()
            : null;

        // Teams
        var homeTeam = GetStringProp(teams, "home", "name") ?? "TBD";
        var awayTeam = GetStringProp(teams, "away", "name") ?? "TBD";

        // Scores (regular time)
        int? homeScore = GetNullableInt(goals, "home");
        int? awayScore = GetNullableInt(goals, "away");

        // Penalty scores
        int? homePenalty = null;
        int? awayPenalty = null;
        if (fixture.TryGetProperty("score", out var score))
        {
            if (score.TryGetProperty("penalty", out var penalty))
            {
                homePenalty = GetNullableInt(penalty, "home");
                awayPenalty = GetNullableInt(penalty, "away");
            }
        }

        // Venue
        string? venue = null, city = null;
        if (fix.TryGetProperty("venue", out var venueEl))
        {
            venue = venueEl.TryGetProperty("name", out var vn) ? vn.GetString() : null;
            city = venueEl.TryGetProperty("city", out var vc) ? vc.GetString() : null;
        }

        return new Match
        {
            ExternalId = externalId,
            HomeTeam = homeTeam,
            AwayTeam = awayTeam,
            HomeTeamCode = GetStringProp(teams, "home", "code"),
            AwayTeamCode = GetStringProp(teams, "away", "code"),
            HomeTeamFlagUrl = GetStringProp(teams, "home", "logo"),
            AwayTeamFlagUrl = GetStringProp(teams, "away", "logo"),
            KickoffUtc = kickoff,
            PredictionDeadlineUtc = kickoff.AddMinutes(-15),
            Stage = (league.TryGetProperty("round", out var round) ? round.GetString() : null)
                    ?? "Group Stage",
            Venue = venue,
            City = city,
            HomeScore = homeScore,
            AwayScore = awayScore,
            HomePenaltyScore = homePenalty,
            AwayPenaltyScore = awayPenalty,
            Status = ParseStatus(statusShort),
            UpdatedAt = DateTime.UtcNow
        };
    }

    // Safe: reads obj["section"]["field"] as string, returns null if either missing/null
    private static string? GetStringProp(JsonElement obj, string section, string field)
    {
        if (!obj.TryGetProperty(section, out var sec)) return null;
        if (!sec.TryGetProperty(field, out var val)) return null;
        return val.ValueKind == JsonValueKind.String ? val.GetString() : null;
    }

    // Safe: reads obj["field"] as nullable int
    private static int? GetNullableInt(JsonElement obj, string field)
    {
        if (!obj.TryGetProperty(field, out var val)) return null;
        if (val.ValueKind == JsonValueKind.Null) return null;
        if (val.ValueKind == JsonValueKind.Number) return val.GetInt32();
        return null;
    }

    private static MatchStatus ParseStatus(string? shortStatus) => shortStatus switch
    {
        "NS" or "TBD" => MatchStatus.Scheduled,
        "1H" or "HT" or "2H" or "ET" or "BT" or "P" or "LIVE" => MatchStatus.Live,
        "FT" or "AET" or "PEN" => MatchStatus.Finished,
        "PST" => MatchStatus.Postponed,
        "CANC" or "ABD" => MatchStatus.Cancelled,
        _ => MatchStatus.Scheduled
    };
}
