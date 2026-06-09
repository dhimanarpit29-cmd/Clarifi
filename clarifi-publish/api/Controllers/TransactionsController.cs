using ClarifiApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace ClarifiApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TransactionsController(ITransactionStore store) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll([FromQuery] string? category, [FromQuery] DateTime? from, [FromQuery] DateTime? to)
    {
        if (from.HasValue && to.HasValue)
            return Ok(store.GetByDateRange(from.Value, to.Value));

        if (!string.IsNullOrEmpty(category))
            return Ok(store.GetByCategory(category));

        return Ok(store.GetAll());
    }
}
