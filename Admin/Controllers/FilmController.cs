using Microsoft.AspNetCore.Mvc;
using StoryManagement.Model;

namespace Admin.Controllers
{
    public class FilmController : Controller
    {
        protected IBase _ibase;
        public FilmController(IBase ibase)
        {
            _ibase = ibase;
        }
        public IActionResult AI_Film()
        {
            return View();
        }
        public JsonResult GetFilm(string search, int offset, int limit, string manufacturer)
        {
            int total = 0;
            var data = _ibase.comicRespository.GetComic(offset, limit, search, ref total);
            return Json(new { rows = data, total = total });
        }
        public IActionResult AV_Film()
        {
            return View();
        }
        public IActionResult Actors()
        {
            return View();
        }
    }
}
