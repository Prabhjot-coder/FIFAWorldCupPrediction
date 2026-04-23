using FIFAWorldCup.API.Models;

namespace FIFAWorldCup.API.Services;

public interface ISportsApiService
{
    Task<IEnumerable<Match>> FetchMatchScheduleAsync();
    Task<IEnumerable<Match>> FetchLiveMatchResultsAsync();
    Task<Match?> FetchMatchResultAsync(string externalId);
}
