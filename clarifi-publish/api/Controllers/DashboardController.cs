using ClarifiApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace ClarifiApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController(IAnalyticsService analytics) : ControllerBase
{
    [HttpGet]
    public IActionResult GetDashboard() => Ok(analytics.GetDashboard());

    [HttpGet("summary")]
    public IActionResult GetSummary([FromQuery] DateTime from, [FromQuery] DateTime to)
    {
        if (from > to)
            return BadRequest(new { error = "'from' date must be before 'to' date." });
        return Ok(analytics.GetSummary(from, to));
    }

    [HttpGet("trends")]
    public IActionResult GetTrends([FromQuery] int months = 6)
    {
        if (months < 1 || months > 24)
            return BadRequest(new { error = "Months must be between 1 and 24." });
        return Ok(analytics.GetMonthlyTrends(months));
    }

    [HttpGet("waste")]
    public IActionResult GetWaste() => Ok(analytics.DetectWaste());

    [HttpGet("subscriptions")]
    public IActionResult GetSubscriptions() => Ok(analytics.DetectSubscriptions());
}
