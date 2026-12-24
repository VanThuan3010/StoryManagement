using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using StoryManagement.Model;
using StoryManagement.Model.Entity;

namespace Admin.Controllers
{
    public class FilmController : Controller
    {
        protected IBase _ibase;
        private readonly IConfiguration _config;
        public FilmController(IBase ibase, IConfiguration config)
        {
            _ibase = ibase;
            _config = config;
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
        public IActionResult Movies()
        {
            return View();
        }
        public JsonResult GetMovies(int page, int pageSize, string searchType, string keyword)
        {
            int total = 0;
            var data = _ibase.filmRespository.GetMovies(page, pageSize, keyword, searchType, ref total);
            return Json(new { rows = data, total = total });
        }
        [HttpPost]
        public JsonResult CreateOrUpdateMovie(Movies movies, bool changeAvt, IFormFile? imageFile = null)
        {
            try
            {
                if (movies == null || string.IsNullOrWhiteSpace(movies.Title))
                {
                    return new JsonResult(new { status = false, message = "Tên phim không được để trống." });
                }

                // 1. Lấy avatar thật đang nằm trong DB trước khi ghi đè
                string? oldAvatar = null;
                if (movies.Id > 0)
                {
                    var existing = _ibase.filmRespository.GetMovieDetail(movies.Id);
                    oldAvatar = existing?.Avatar;
                }
                oldAvatar ??= movies.Avatar;

                if (changeAvt)
                {
                    if (imageFile is { Length: > 0 })
                    {
                        const long maxBytes = 5 * 1024 * 1024;
                        if (imageFile.Length > maxBytes)
                        {
                            return new JsonResult(new { status = false, message = "Ảnh bìa tối đa 5MB." });
                        }

                        var allowedExt = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
                        {
                            ".jpg", ".jpeg", ".png", ".webp", ".gif"
                        };
                        var ext = Path.GetExtension(imageFile.FileName);
                        if (!allowedExt.Contains(ext))
                        {
                            return new JsonResult(new { status = false, message = "Định dạng ảnh không hợp lệ." });
                        }

                        var uploadRoot = _config["UploadImage:Movies"];
                        if (string.IsNullOrWhiteSpace(uploadRoot))
                        {
                            return new JsonResult(new { status = false, message = "Chưa cấu hình UploadImage:Movies." });
                        }

                        Directory.CreateDirectory(uploadRoot);

                        var fileName = $"{Guid.NewGuid():N}{ext.ToLowerInvariant()}";
                        var fullPath = Path.Combine(uploadRoot, fileName);

                        using (var stream = new FileStream(fullPath, FileMode.Create))
                        {
                            imageFile.CopyTo(stream);
                        }

                        // Đường dẫn/tên file lưu vào DB (xem lưu ý StaticFiles bên dưới)
                        movies.Avatar = $"/movie-avatars/{fileName}";
                    }
                    else
                    {
                        // changeAvt = true nhưng không có file => xóa avatar
                        movies.Avatar = null;
                    }
                }

                var result = _ibase.filmRespository.CreateOrUpdateMovie(movies, changeAvt);

                // 4. Chỉ xóa file cũ nếu thực sự đổi sang file khác (tránh tự xóa file vừa upload)
                if (changeAvt && !string.IsNullOrWhiteSpace(oldAvatar))
                {
                   TryDeleteOldMovieAvatar(oldAvatar);
                }

                return new JsonResult(new
                {
                    status = true,
                    message = "Thao tác thành công",
                    id = result,
                    avatar = movies.Avatar
                });
            }
            catch (Exception ex)
            {
                return new JsonResult(new { status = false, message = "Lỗi server: " + ex.Message });
            }
        }

        private void TryDeleteOldMovieAvatar(string? oldAvatar)
        {
            var uploadRoot = _config["UploadImage:Movies"];
            if (string.IsNullOrWhiteSpace(uploadRoot) || string.IsNullOrWhiteSpace(oldAvatar)) return;

            var fileName = Path.GetFileName(oldAvatar.Split("?file=")[1]);
            if (string.IsNullOrWhiteSpace(fileName)) return;

            var fullPath = Path.Combine(uploadRoot.Trim(), fileName);

            if (!System.IO.File.Exists(fullPath))
            {
                // Tạm bật khi debug để biết file cũ có thực sự nằm ở UploadImage:Movies không
                System.Diagnostics.Debug.WriteLine($"Avatar cũ không tồn tại: {fullPath}");
                return;
            }

            try
            {
                System.IO.File.Delete(fullPath);
            }
            catch (Exception ex)
            {
                throw new Exception($"Không thể xóa file cũ: {fullPath}. Lỗi: {ex.Message}");
            }
        }
        [HttpGet]
        public IActionResult Avatar(string? file)
        {
            var root = _config["UploadImage:Movies"];
            if (string.IsNullOrWhiteSpace(root) || string.IsNullOrWhiteSpace(file))
                return NotFound();

            var fileName = Path.GetFileName(file);
            var fullPath = Path.Combine(root, fileName);
            if (!System.IO.File.Exists(fullPath))
                return NotFound();

            var provider = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider();
            if (!provider.TryGetContentType(fullPath, out var contentType))
                contentType = "application/octet-stream";

            return PhysicalFile(fullPath, contentType);
        }
        public JsonResult GetMovieDetail(int id)
        {
            var data = _ibase.filmRespository.GetMovieDetail(id);
            return Json(data);
        }
        [HttpPost]
        public JsonResult DeleteMovie(int id)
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
                string? oldAvatar = null;
                var movies = _ibase.filmRespository.GetMovieDetail(id);
                oldAvatar ??= movies.Avatar;
                TryDeleteOldMovieAvatar(oldAvatar);
                _ibase.filmRespository.DeleteMovie(id);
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
        public IActionResult Actors()
        {
            return View();
        }
    }
}
