namespace ClarifiApi.Models;

public class Category
{
    public string Name { get; set; } = string.Empty;
    public CategoryType Type { get; set; } = CategoryType.Expense;
    public List<string> Keywords { get; set; } = [];
}

public enum CategoryType
{
    Expense,
    Income,
    Transfer
}
