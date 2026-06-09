using ClarifiApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace ClarifiApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UploadController(ICsvParser csvParser, ICategorizer categorizer, ITransactionStore store) : ControllerBase
{
    [HttpPost]
    [RequestSizeLimit(10 * 1024 * 1024)] // 10 MB
    public async Task<IActionResult> Upload(IFormFile file, [FromQuery] string? source)
    {
        if (file is null || file.Length == 0)
            return BadRequest(new { error = "No file provided." });

        if (!file.FileName.EndsWith(".csv", StringComparison.OrdinalIgnoreCase))
            return BadRequest(new { error = "Only CSV files are accepted." });

        var sourceName = source ?? Path.GetFileNameWithoutExtension(file.FileName);

        await using var stream = file.OpenReadStream();
        var transactions = await csvParser.ParseAsync(stream, sourceName);

        foreach (var tx in transactions)
        {
            tx.Category = categorizer.Categorize(tx.Description);
        }

        store.AddRange(transactions);

        return Ok(new Models.Dto.UploadResult
        {
            TransactionsImported = transactions.Count,
            Source = sourceName
        });
    }
}
