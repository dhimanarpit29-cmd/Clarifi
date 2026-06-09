using ClarifiApi.Models;

namespace ClarifiApi.Services;

public interface ICategorizer
{
    string Categorize(string description);
    List<Category> GetCategories();
}
