using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;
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

        public IActionResult Images(int idEpisode)
        {
            string path = "";
            int storyId = 0;
            // 1. Lấy dữ liệu DB và đường dẫn từ SP
            var dbImages = _ibase.comicRespository.GetComicImg(idEpisode, ref path, ref storyId);
            ViewBag.path = path;
            ViewBag.storyId = storyId;
            ViewBag.idEpisode = idEpisode;

            // 2. Kiểm tra thư mục
            if (string.IsNullOrWhiteSpace(path) || !Directory.Exists(path))
            {
                ViewBag.Error = "Image folder does not exist: " + path;
                // Đảm bảo tất cả ảnh mặc định IsExist = false
                ViewBag.table = dbImages ?? new List<Comic_Images>();
                return View();
            }

            try
            {
                // 3. Lấy danh sách ảnh thực tế trên máy
                var extensions = new[]
                {
            ".jpg", ".jpeg", ".png", ".gif",
            ".bmp", ".webp", ".tif", ".tiff"
        };

                var diskImages = Directory.GetFiles(path)
                    .Where(f => extensions.Contains(
                        Path.GetExtension(f),
                        StringComparer.OrdinalIgnoreCase))
                    .Select(Path.GetFileName)
                    .ToList();

                // Map dữ liệu DB
                var dbLookup = (dbImages ?? new List<Comic_Images>())
                    .Where(x => !string.IsNullOrWhiteSpace(x.Name))
                    .GroupBy(x => x.Name!, StringComparer.OrdinalIgnoreCase)
                    .ToDictionary(
                        g => g.Key,
                        g => g.First(),
                        StringComparer.OrdinalIgnoreCase
                    );

                // Merge danh sách ảnh
                var allNames = diskImages
                    .Concat(dbLookup.Keys)
                    .Distinct(StringComparer.OrdinalIgnoreCase);

                var table = allNames.Select(name =>
                {
                    dbLookup.TryGetValue(name, out var db);

                    return new Comic_Images
                    {
                        Id = db?.Id ?? 0,
                        EpisodeId = idEpisode,
                        Name = name,
                        EpisodeOrder = db?.EpisodeOrder ?? 0,
                        IsExist = diskImages.Contains(
                            name, StringComparer.OrdinalIgnoreCase),
                        ChapterId = db?.ChapterId ?? 0,
                        ChapterOrder = db?.ChapterOrder ?? 0
                    };
                }).ToList();

                ViewBag.table = table;
            }
            catch (IOException ex)
            {
                ViewBag.Error = ex.Message;
                ViewBag.table = new List<Comic_Images>();
            }

            return View();
        }
        public IActionResult GetComicImage(int idEpisode, string fileName)
        {
            if (string.IsNullOrWhiteSpace(fileName) ||
                Path.GetFileName(fileName) != fileName)
                return BadRequest();

            // Get path from cache
            string path = "";
            path = _ibase.comicRespository.GetComicImgPath(idEpisode)?.Path;

            if (string.IsNullOrWhiteSpace(path) ||
                !Directory.Exists(path))
                return NotFound("Folder not found!");

            string ext = Path.GetExtension(fileName).ToLowerInvariant();

            string contentType = ext switch
            {
                ".jpg" or ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                ".gif" => "image/gif",
                ".bmp" => "image/bmp",
                ".webp" => "image/webp",
                ".tif" or ".tiff" => "image/tiff",
                _ => ""
            };

            if (string.IsNullOrEmpty(contentType))
                return BadRequest("Invalid image format!");

            string filePath = Path.GetFullPath(
                Path.Combine(path, fileName));

            string rootPath = Path.GetFullPath(path)
                .TrimEnd(Path.DirectorySeparatorChar,
                         Path.AltDirectorySeparatorChar)
                + Path.DirectorySeparatorChar;

            if (!filePath.StartsWith(
                rootPath, StringComparison.OrdinalIgnoreCase))
                return BadRequest();

            if (!System.IO.File.Exists(filePath))
                return NotFound("Image not found!");

            return PhysicalFile(filePath, contentType);
        }
        [HttpPost]
        public JsonResult CreateOrUpdateComicImg(Comic_Images comic_Images, string imgList)
        {
            try
            {
                _ibase.comicRespository.CreateOrUpdateComicImg(comic_Images, imgList);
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
        public JsonResult DeleteComicImg(string idList)
        {
            try
            {
                if (string.IsNullOrEmpty(idList))
                {
                    return new JsonResult(new
                    {
                        status = false,
                        message = "Có lỗi xảy ra"
                    });
                }
                _ibase.comicRespository.DeleteComicImg(idList);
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
    }
}
