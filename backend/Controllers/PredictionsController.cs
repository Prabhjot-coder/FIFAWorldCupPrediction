using System.Security.Claims;
using FIFAWorldCup.API.DTOs;
using FIFAWorldCup.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FIFAWorldCup.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PredictionsController : ControllerBase
{
    private readonly PredictionService _predictionService;

    public PredictionsController(PredictionService predictionService)
        => _predictionService = predictionService;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PredictionDto>>> GetMyPredictions()
    {
        var userId = GetUserId();
        var predictions = await _predictionService.GetUserPredictionsAsync(userId);
        return Ok(predictions);
    }

    [HttpPut("{matchId:guid}")]
    public async Task<ActionResult<PredictionDto>> UpsertPrediction(
        Guid matchId, [FromBody] UpsertPredictionRequest request)
    {
        if (request.MatchId != matchId)
            return BadRequest(new { message = "MatchId mismatch." });

        try
        {
            var userId = GetUserId();
            var result = await _predictionService.UpsertPredictionAsync(userId, request);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("bulk")]
    public async Task<ActionResult<IEnumerable<PredictionDto>>> BulkUpsert(
        [FromBody] BulkPredictionRequest request)
    {
        var userId = GetUserId();
        var results = new List<PredictionDto>();
        var errors = new List<string>();

        foreach (var pred in request.Predictions)
        {
            try
            {
                var result = await _predictionService.UpsertPredictionAsync(userId, pred);
                results.Add(result);
            }
            catch (InvalidOperationException ex)
            {
                errors.Add($"Match {pred.MatchId}: {ex.Message}");
            }
        }

        return Ok(new { saved = results, errors });
    }

    private Guid GetUserId() =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
}
