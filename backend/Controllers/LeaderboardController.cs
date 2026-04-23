using System.Security.Claims;
using FIFAWorldCup.API.DTOs;
using FIFAWorldCup.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FIFAWorldCup.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LeaderboardController : ControllerBase
{
    private readonly LeaderboardService _leaderboardService;

    public LeaderboardController(LeaderboardService leaderboardService)
        => _leaderboardService = leaderboardService;

    [HttpGet("individual")]
    public async Task<ActionResult<LeaderboardResponse<IndividualLeaderboardEntry>>> GetIndividual(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        var userId = GetUserId();
        var result = await _leaderboardService.GetIndividualLeaderboardAsync(page, pageSize, userId);
        return Ok(result);
    }

    [HttpGet("company")]
    public async Task<ActionResult<LeaderboardResponse<CompanyLeaderboardEntry>>> GetCompany(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        var result = await _leaderboardService.GetCompanyLeaderboardAsync(page, pageSize);
        return Ok(result);
    }

    private Guid? GetUserId()
    {
        var value = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return value != null ? Guid.Parse(value) : null;
    }
}
