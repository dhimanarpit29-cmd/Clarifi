using ClarifiApi.Models;
using ClarifiApi.Models.Dto;

namespace ClarifiApi.Services;

public class AnalyticsService(ITransactionStore store) : IAnalyticsService
{
    public SpendingSummary GetSummary(DateTime from, DateTime to)
    {
        var transactions = store.GetByDateRange(from, to);
        var debits = transactions.Where(t => t.Type == TransactionType.Debit).ToList();
        var credits = transactions.Where(t => t.Type == TransactionType.Credit).ToList();

        return new SpendingSummary
        {
            Period = $"{from:yyyy-MM-dd} to {to:yyyy-MM-dd}",
            TotalSpent = debits.Sum(t => t.Amount),
            TotalIncome = credits.Sum(t => t.Amount),
            ByCategory = debits
                .GroupBy(t => t.Category)
                .ToDictionary(g => g.Key, g => g.Sum(t => t.Amount))
        };
    }

    public List<TrendPoint> GetMonthlyTrends(int monthsBack = 6)
    {
        var all = store.GetAll();
        if (all.Count == 0) return [];

        var now = DateTime.UtcNow;
        var trends = new List<TrendPoint>();

        for (int i = monthsBack - 1; i >= 0; i--)
        {
            var monthStart = new DateTime(now.Year, now.Month, 1).AddMonths(-i);
            var monthEnd = monthStart.AddMonths(1).AddTicks(-1);
            var spent = all
                .Where(t => t.Date >= monthStart && t.Date <= monthEnd && t.Type == TransactionType.Debit)
                .Sum(t => t.Amount);

            var prev = trends.LastOrDefault();
            var change = prev is not null && prev.Amount > 0
                ? ((spent - prev.Amount) / prev.Amount) * 100
                : 0;

            trends.Add(new TrendPoint
            {
                Period = monthStart.ToString("yyyy-MM"),
                Amount = spent,
                ChangePercent = Math.Round(change, 1)
            });
        }

        return trends;
    }

    public List<WasteFlag> DetectWaste()
    {
        var flags = new List<WasteFlag>();
        var all = store.GetAll().Where(t => t.Type == TransactionType.Debit).ToList();

        // Duplicate charges: same amount + similar description within 3 days
        var dupes = all
            .GroupBy(t => new { Amount = Math.Round(t.Amount, 2), Desc = t.Description.ToLowerInvariant().Trim() })
            .Where(g => g.Count() > 1)
            .SelectMany(g =>
            {
                var sorted = g.OrderBy(t => t.Date).ToList();
                var results = new List<WasteFlag>();
                for (int i = 1; i < sorted.Count; i++)
                {
                    if ((sorted[i].Date - sorted[i - 1].Date).TotalDays <= 3)
                    {
                        results.Add(new WasteFlag
                        {
                            Type = "duplicate",
                            Description = $"Possible duplicate: {sorted[i].Description} (${sorted[i].Amount})",
                            Amount = sorted[i].Amount,
                            RelatedTransactions = [sorted[i - 1], sorted[i]]
                        });
                    }
                }
                return results;
            });
        flags.AddRange(dupes);

        // Micro-spend: many small purchases <$5 from the same vendor
        var microSpend = all
            .Where(t => t.Amount < 5)
            .GroupBy(t => t.Description.ToLowerInvariant().Trim())
            .Where(g => g.Count() >= 5)
            .Select(g => new WasteFlag
            {
                Type = "micro-spend",
                Description = $"Frequent small charges at {g.First().Description}: {g.Count()} transactions totaling ${g.Sum(t => t.Amount):F2}",
                Amount = g.Sum(t => t.Amount),
                RelatedTransactions = g.ToList()
            });
        flags.AddRange(microSpend);

        // Spending spikes: single transactions >3x the average for that category
        var byCategory = all.GroupBy(t => t.Category);
        foreach (var group in byCategory)
        {
            if (group.Count() < 3) continue;
            var avg = group.Average(t => t.Amount);
            var spikes = group.Where(t => t.Amount > avg * 3 && t.Amount > 20);
            foreach (var spike in spikes)
            {
                flags.Add(new WasteFlag
                {
                    Type = "spike",
                    Description = $"Unusual charge: {spike.Description} (${spike.Amount:F2}) — category avg is ${avg:F2}",
                    Amount = spike.Amount,
                    RelatedTransactions = [spike]
                });
            }
        }

        return flags;
    }

    public List<SubscriptionInfo> DetectSubscriptions()
    {
        var all = store.GetAll().Where(t => t.Type == TransactionType.Debit).ToList();

        // Find recurring charges: same description + similar amount appearing monthly
        return all
            .GroupBy(t => t.Description.ToLowerInvariant().Trim())
            .Where(g =>
            {
                if (g.Count() < 2) return false;
                var amounts = g.Select(t => t.Amount).Distinct().ToList();
                // All charges within 10% of each other = likely subscription
                if (amounts.Count == 0) return false;
                var avg = amounts.Average();
                return amounts.All(a => Math.Abs(a - avg) / avg < 0.1m);
            })
            .Select(g =>
            {
                var sorted = g.OrderBy(t => t.Date).ToList();
                return new SubscriptionInfo
                {
                    Name = sorted.First().Description,
                    MonthlyAmount = Math.Round(sorted.Average(t => t.Amount), 2),
                    AnnualizedCost = Math.Round(sorted.Average(t => t.Amount) * 12, 2),
                    LastCharge = sorted.Last().Date,
                    OccurrenceCount = sorted.Count
                };
            })
            .OrderByDescending(s => s.AnnualizedCost)
            .ToList();
    }

    public DashboardResponse GetDashboard()
    {
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1);
        var monthEnd = monthStart.AddMonths(1).AddTicks(-1);

        return new DashboardResponse
        {
            CurrentMonth = GetSummary(monthStart, monthEnd),
            MonthlyTrends = GetMonthlyTrends(),
            WasteFlags = DetectWaste(),
            Subscriptions = DetectSubscriptions(),
            TotalTransactions = store.Count
        };
    }
}
