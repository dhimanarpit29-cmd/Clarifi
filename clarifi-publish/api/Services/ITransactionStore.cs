using ClarifiApi.Models;

namespace ClarifiApi.Services;

public interface ITransactionStore
{
    void AddRange(IEnumerable<Transaction> transactions);
    List<Transaction> GetAll();
    List<Transaction> GetByDateRange(DateTime from, DateTime to);
    List<Transaction> GetByCategory(string category);
    int Count { get; }
}
