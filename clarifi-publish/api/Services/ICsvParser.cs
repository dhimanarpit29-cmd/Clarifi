using ClarifiApi.Models;

namespace ClarifiApi.Services;

public interface ICsvParser
{
    Task<List<Transaction>> ParseAsync(Stream csvStream, string source);
}
