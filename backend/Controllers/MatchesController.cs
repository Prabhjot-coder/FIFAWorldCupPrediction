using System.Security.Claims;
using FIFAWorldCup.API.Data;
using FIFAWorldCup.API.DTOs;
using FIFAWorldCup.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FIFAWorldCup.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MatchesController : ControllerBase
{
    private readonly AppDbContext _db;

    public MatchesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<MatchListResponse>> GetMatches(
        [FromQuery] string? stage,
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var userId = GetUserId();

        var query = _db.Matches.AsQueryable();

        if (!string.IsNullOrEmpty(stage))
            query = query.Where(m => m.Stage.Contains(stage));

        if (!string.IsNullOrEmpty(status) && Enum.TryParse<MatchStatus>(status, true, out var matchStatus))
            query = query.Where(m => m.Status == matchStatus);

        var total = await query.CountAsync();

        var matches = await query
            .OrderBy(m => m.KickoffUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var predictions = userId.HasValue
            ? await _db.Predictions
                .Where(p => p.UserId == userId.Value &&
                            matches.Select(m => m.Id).Contains(p.MatchId))
                .ToListAsync()
            : new List<Prediction>();

        var dtos = matches.Select(m =>
        {
            var pred = predictions.FirstOrDefault(p => p.MatchId == m.Id);
            return MapToDto(m, pred);
        });

        return Ok(new MatchListResponse(dtos, total));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<MatchDto>> GetMatch(Guid id)
    {
        var userId = GetUserId();
        var match = await _db.Matches.FindAsync(id);
        if (match == null) return NotFound();

        Prediction? pred = null;
        if (userId.HasValue)
            pred = await _db.Predictions
                .FirstOrDefaultAsync(p => p.UserId == userId.Value && p.MatchId == id);

        return Ok(MapToDto(match, pred));
    }

    private Guid? GetUserId()
    {
        var value = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return value != null ? Guid.Parse(value) : null;
    }

    private static MatchDto MapToDto(Match m, Prediction? pred) => new(
        m.Id, m.HomeTeam, m.AwayTeam, m.HomeTeamCode, m.AwayTeamCode,
        m.HomeTeamFlagUrl, m.AwayTeamFlagUrl,
        m.KickoffUtc, m.PredictionDeadlineUtc,
        m.Stage, m.Group, m.MatchNumber, m.Venue, m.City,
        m.HomeScore, m.AwayScore,
        m.Status.ToString(),
        DateTime.UtcNow >= m.PredictionDeadlineUtc,
        pred == null ? null : new PredictionSummaryDto(
            pred.Id, pred.PredictedHomeScore, pred.PredictedAwayScore,
            pred.PointsAwarded, pred.IsLocked)
    );
}
