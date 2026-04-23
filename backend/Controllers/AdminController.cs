using FIFAWorldCup.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace FIFAWorldCup.API.Controllers;

// Development-only endpoint for manually triggering match scoring
[ApiController]
[Route("api/admin")]
public class AdminController : ControllerBase
{
    private readonly PredictionService _predictionService;
    private readonly IWebHostEnvironment _env;

    public AdminController(PredictionService predictionService, IWebHostEnvironment env)
    {
        _predictionService = predictionService;
        _env = env;
    }

    [HttpPost("score-match/{matchId:guid}")]
    public async Task<IActionResult> ScoreMatch(Guid matchId)
    {
        if (!_env.IsDevelopment())
            return NotFound();

        await _predictionService.ScoreMatchPredictionsAsync(matchId);
        return Ok(new { message = $"Scored predictions for match {matchId}" });
    }
}
