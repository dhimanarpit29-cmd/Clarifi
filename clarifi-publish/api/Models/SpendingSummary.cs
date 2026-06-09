namespace ClarifiApi.Models;

public class SpendingSummary
{
    public string Period { get; set; } = string.Empty; // "2026-04", "2026-W16"
    public decimal TotalSpent { get; set; }
    public decimal TotalIncome { get; set; }
    public Dictionary<string, decimal> ByCategory { get; set; } = [];
}

public class TrendPoint
{
    public string Period { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal ChangePercent { get; set; }
}

public class WasteFlag
{
    public string Type { get; set; } = string.Empty; // "duplicate", "subscription", "micro-spend"
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public List<Transaction> RelatedTransactions { get; set; } = [];
}

public class SubscriptionInfo
{
    public string Name { get; set; } = string.Empty;
    public decimal MonthlyAmount { get; set; }
    public decimal AnnualizedCost { get; set; }
    public DateTime LastCharge { get; set; }
    public int OccurrenceCount { get; set; }
}
