namespace ClarifiApi.Models;

public class Transaction
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public DateTime Date { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Category { get; set; } = "Uncategorized";
    public string Source { get; set; } = string.Empty; // e.g. "Chase Visa", "BofA Checking"
    public TransactionType Type { get; set; } = TransactionType.Debit;
}

public enum TransactionType
{
    Debit,
    Credit
}
