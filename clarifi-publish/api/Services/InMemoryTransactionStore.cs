using ClarifiApi.Models;

namespace ClarifiApi.Services;

public class InMemoryTransactionStore : ITransactionStore
{
    private readonly List<Transaction> _transactions = [];
    private readonly object _lock = new();

    public int Count
    {
        get { lock (_lock) return _transactions.Count; }
    }

    public void AddRange(IEnumerable<Transaction> transactions)
    {
        lock (_lock)
        {
            _transactions.AddRange(transactions);
        }
    }

    public List<Transaction> GetAll()
    {
        lock (_lock) return [.. _transactions.OrderByDescending(t => t.Date)];
    }

    public List<Transaction> GetByDateRange(DateTime from, DateTime to)
    {
        lock (_lock)
            return [.. _transactions
                .Where(t => t.Date >= from && t.Date <= to)
                .OrderByDescending(t => t.Date)];
    }

    public List<Transaction> GetByCategory(string category)
    {
        lock (_lock)
            return [.. _transactions
                .Where(t => t.Category.Equals(category, StringComparison.OrdinalIgnoreCase))
                .OrderByDescending(t => t.Date)];
    }
}
