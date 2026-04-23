using FIFAWorldCup.API.Data;
using FIFAWorldCup.API.DTOs;
using Microsoft.EntityFrameworkCore;

namespace FIFAWorldCup.API.Services;

public class LeaderboardService
{
    private readonly AppDbContext _db;

    public LeaderboardService(AppDbContext db) => _db = db;

    public async Task<LeaderboardResponse<IndividualLeaderboardEntry>> GetIndividualLeaderboardAsync(
        int page, int pageSize, Guid? currentUserId)
    {
        var total = await _db.Users.CountAsync(u => u.IsActive);

        var entries = await _db.Users
            .Where(u => u.IsActive)
            .OrderByDescending(u => u.TotalPoints)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new
            {
                u.Id, u.FullName, u.Company, u.AvatarUrl, u.TotalPoints,
                PredictionsCount = u.Predictions.Count(p => p.PointsAwarded.HasValue),
                ExactScores = u.Predictions.Count(p => p.PointsAwarded == 5),
                CorrectResults = u.Predictions.Count(p => p.PointsAwarded > 0)
            })
            .ToListAsync();

        var ranked = entries.Select((e, i) => new IndividualLeaderboardEntry(
            (page - 1) * pageSize + i + 1,
            e.Id, e.FullName, e.Company, e.AvatarUrl, e.TotalPoints,
            e.PredictionsCount, e.ExactScores, e.CorrectResults
        )).ToList();

        int? currentUserRank = null;
        if (currentUserId.HasValue)
        {
            var userPoints = await _db.Users
                .Where(x => x.Id == currentUserId.Value)
                .Select(x => x.TotalPoints)
                .FirstOrDefaultAsync();

            var ahead = await _db.Users
                .CountAsync(u => u.IsActive && u.TotalPoints > userPoints);

            currentUserRank = ahead + 1;
        }

        return new LeaderboardResponse<IndividualLeaderboardEntry>(ranked, total, currentUserRank);
    }

    public async Task<LeaderboardResponse<CompanyLeaderboardEntry>> GetCompanyLeaderboardAsync(
        int page, int pageSize)
    {
        var companyGroups = await _db.Users
            .Where(u => u.IsActive && u.NormalizedCompany != null && u.NormalizedCompany != "")
            .GroupBy(u => u.NormalizedCompany!)
            .Select(g => new
            {
                NormalizedName = g.Key,
                DisplayName = g.OrderByDescending(u => u.TotalPoints).First().Company!,
                TotalPoints = g.Sum(u => u.TotalPoints),
                MemberCount = g.Count(),
                AveragePoints = g.Average(u => (double)u.TotalPoints)
            })
            .OrderByDescending(g => g.TotalPoints)
            .ToListAsync();

        var total = companyGroups.Count;
        var paged = companyGroups
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select((g, i) => new CompanyLeaderboardEntry(
                (page - 1) * pageSize + i + 1,
                g.DisplayName, g.TotalPoints, g.MemberCount, Math.Round(g.AveragePoints, 1)
            )).ToList();

        return new LeaderboardResponse<CompanyLeaderboardEntry>(paged, total, null);
    }

    // Called after every batch of predictions is scored to keep GlobalRank in sync
    public async Task RecalculateGlobalRanksAsync()
    {
        var users = await _db.Users
            .Where(u => u.IsActive)
            .OrderByDescending(u => u.TotalPoints)
            .ThenBy(u => u.CreatedAt)
            .ToListAsync();

        for (int i = 0; i < users.Count; i++)
        {
            users[i].GlobalRank = i + 1;
        }

        await _db.SaveChangesAsync();
    }
}
