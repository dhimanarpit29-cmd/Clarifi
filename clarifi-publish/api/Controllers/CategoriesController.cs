using ClarifiApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace ClarifiApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController(ICategorizer categorizer) : ControllerBase
{
    [HttpGet]
    public IActionResult GetAll() => Ok(categorizer.GetCategories());
}
