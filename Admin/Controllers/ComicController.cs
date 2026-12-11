using Microsoft.AspNetCore.Mvc;
using StoryManagement.Model;
using StoryManagement.Model.Entity;

namespace Admin.Controllers
{
    public class ComicController : Controller
    {
        protected IBase _ibase;
        private readonly IWebHostEnvironment _env;
        private readonly IConfiguration _config;
        public ComicController(IBase ibase, IWebHostEnvironment env, IConfiguration config)
        {
            _ibase = ibase;
            _env = env;
            _config = config;
        }
        public IActionResult Index()
        {
            return View();
        }
        public JsonResult GetComic(string search, int offset, int limit)
        {
            int total = 0;
            var data = _ibase.comicRespository.GetComic(offset, limit, search, ref total);
            return Json(new { rows = data, total = total });
        }
        [HttpPost]
        public JsonResult CreateOrUpdateComic(Comic comic)
        {
            try
            {
                _ibase.comicRespository.CreateOrUpdateComic(comic);
                return new JsonResult(new
                {
                    status = true,
                    message = "Lưu thành công"
                });
            }
            catch (Exception ex)
            {
                return new JsonResult(new
                {
                    status = false,
                    message = ex.Message,
                });
            }
        }
        [HttpPost]
        public JsonResult DeleteComic(int id)
        {
            try
            {
                if (id <= 0)
                {
                    return new JsonResult(new
                    {
                        status = false,
                        message = "Có lỗi xảy ra"
                    });
                }
                _ibase.comicRespository.DeleteComic(id);
                return new JsonResult(new
                {
                    status = true,
                    message = "Xóa truyện tranh thành công"
                });
            }
            catch (Exception ex)
            {
                return new JsonResult(new
                {
                    status = false,
                    message = ex.Message,
                });
            }

        }
        public IActionResult Episodes(int idComic)
        {
            ViewBag.idComic = idComic;
            return View();
        }
        public JsonResult GetEpisodes(int idComic)
        {
            int total = 0;
            var data = _ibase.comicRespository.GetComicEpisodes(idComic, ref total);
            return Json(new { rows = data, total = total });
        }
        [HttpPost]
        public JsonResult CreateOrUpdateComicEpisode(Comic_Episode comic_Episode)
        {
            try
            {
                _ibase.comicRespository.CreateOrUpdateComicEpisode(comic_Episode);
                return new JsonResult(new
                {
                    status = true,
                    message = "Lưu thành công"
                });
            }
            catch (Exception ex)
            {
                return new JsonResult(new
                {
                    status = false,
                    message = ex.Message,
                });
            }
        }
        [HttpPost]
        public JsonResult DeleteComicEpisode(int id)
        {
            try
            {
                if (id <= 0)
                {
                    return new JsonResult(new
                    {
                        status = false,
                        message = "Có lỗi xảy ra"
                    });
                }
                _ibase.comicRespository.DeleteComicEpisode(id);
                return new JsonResult(new
                {
                    status = true,
                    message = "Xóa thành công"
                });
            }
            catch (Exception ex)
            {
                return new JsonResult(new
                {
                    status = false,
                    message = ex.Message,
                });
            }

        }
        public IActionResult Images(int idComic, int idEpisode)
        {
            return View();
        }
    }
}
