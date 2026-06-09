using ClarifiApi.Models;
using ClarifiApi.Models.Dto;

namespace ClarifiApi.Services;

public interface IAnalyticsService
{
    SpendingSummary GetSummary(DateTime from, DateTime to);
    List<TrendPoint> GetMonthlyTrends(int monthsBack = 6);
    List<WasteFlag> DetectWaste();
    List<SubscriptionInfo> DetectSubscriptions();
    DashboardResponse GetDashboard();
}
