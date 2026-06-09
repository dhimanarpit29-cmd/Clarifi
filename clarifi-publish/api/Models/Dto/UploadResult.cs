namespace ClarifiApi.Models.Dto;

public class UploadResult
{
    public int TransactionsImported { get; set; }
    public int TransactionsDuplicate { get; set; }
    public int TransactionsFailed { get; set; }
    public string Source { get; set; } = string.Empty;
    public List<string> Warnings { get; set; } = [];
}

public class DashboardResponse
{
    public SpendingSummary CurrentMonth { get; set; } = new();
    public List<TrendPoint> MonthlyTrends { get; set; } = [];
    public List<WasteFlag> WasteFlags { get; set; } = [];
    public List<SubscriptionInfo> Subscriptions { get; set; } = [];
    public int TotalTransactions { get; set; }
}

public class CategoryBreakdownResponse
{
    public string Period { get; set; } = string.Empty;
    public Dictionary<string, decimal> Categories { get; set; } = [];
    public decimal Total { get; set; }
}
