using Microsoft.AspNetCore.Mvc;
using StoryManagement.Model;
using System.Collections.Concurrent;
using System.Net.Http;
using System.Text;

namespace Admin.Controllers
{
    public class TranslateController : Controller
    {
        protected IBase _ibase;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IWebHostEnvironment _env;

        private const string Separator = "⍜⍜";
        private const int MaxLength = 14000;
        private static readonly ConcurrentDictionary<string, (string Input, string Output)>
        PendingFiles = new();

        public TranslateController(IBase ibase, IHttpClientFactory httpClientFactory, IWebHostEnvironment env)
        {
            _ibase = ibase;
            _httpClientFactory = httpClientFactory;
            _env = env;
        }
        private string InputDir =>
        Path.Combine(_env.WebRootPath, "Translate", "Input");

        private string OutputDir =>
            Path.Combine(_env.WebRootPath, "Translate", "Output");
        public IActionResult Index()
        {
            ViewBag.CheckStatus = false;
            ViewBag.CheckMessage = "Không thể kết nối server dịch.";

            try
            {
                string result = TranslateText("你好世界");

                if (!string.IsNullOrWhiteSpace(result))
                {
                    ViewBag.CheckStatus = true;
                    ViewBag.CheckMessage = "Server dịch hoạt động.";
                }
                else
                {
                    ViewBag.CheckMessage = "Server dịch không trả về kết quả.";
                }
            }
            catch (OperationCanceledException)
            {
                ViewBag.CheckMessage = "Server dịch timeout sau 10 giây.";
            }
            catch (Exception ex)
            {
                ViewBag.CheckMessage = $"Lỗi kết nối: {ex.Message}";
            }

            return View();
        }


        [HttpPost]
        [RequestSizeLimit(50_000_000)]
        public JsonResult StartTranslate(IFormFile? file, string? outputFileName)
        {
            string? inputPath = null;
            string? outputPath = null;

            try
            {
                if (file == null || file.Length == 0)
                {
                    return Json(new
                    {
                        status = false,
                        message = "Vui lòng chọn file TXT."
                    });
                }

                if (!string.Equals(
                    Path.GetExtension(file.FileName),
                    ".txt",
                    StringComparison.OrdinalIgnoreCase))
                {
                    return Json(new
                    {
                        status = false,
                        message = "Chỉ chấp nhận file TXT."
                    });
                }

                string testResult = TranslateText("你好世界");

                if (string.IsNullOrWhiteSpace(testResult))
                {
                    return Json(new
                    {
                        status = false,
                        message = "Server dịch không trả về kết quả."
                    });
                }

                Directory.CreateDirectory(InputDir);
                Directory.CreateDirectory(OutputDir);

                string originalName = Path.GetFileName(file.FileName);

                string resultName = string.IsNullOrWhiteSpace(outputFileName)
                    ? originalName
                    : Path.GetFileName(outputFileName.Trim());

                if (!resultName.EndsWith(".txt", StringComparison.OrdinalIgnoreCase))
                    resultName += ".txt";

                if (string.IsNullOrWhiteSpace(
                    Path.GetFileNameWithoutExtension(resultName)))
                {
                    return Json(new
                    {
                        status = false,
                        message = "Tên file kết quả không hợp lệ."
                    });
                }

                inputPath = Path.Combine(InputDir, originalName);
                outputPath = Path.Combine(OutputDir, resultName);

                // Lưu file upload vào Input, ghi đè nếu đã tồn tại.
                using (var stream = new FileStream(inputPath, FileMode.Create))
                {
                    file.CopyTo(stream);
                }

                // Dịch nội dung file và ghi kết quả vào Output.
                TranslateFileContent(inputPath, outputPath);

                // Trả URL trực tiếp để downloadURI sử dụng.
                string downloadUrl =
                    Url.Content("~/Translate/Output/" +
                                Uri.EscapeDataString(resultName));

                return Json(new
                {
                    status = true,
                    message = "Dịch file thành công.",
                    data = downloadUrl,
                    fileName = resultName
                });
            }
            catch (Exception ex)
            {
                if (inputPath != null)
                    TryDelete(inputPath);

                if (outputPath != null)
                    TryDelete(outputPath);

                return Json(new
                {
                    status = false,
                    message = "Lỗi khi dịch file: " + ex.Message
                });
            }
        }

        [HttpPost]
        public IActionResult Cleanup(string id)
        {
            try
            {
                // Xóa toàn bộ file trong thư mục Input.
                if (Directory.Exists(InputDir))
                {
                    foreach (string file in Directory.GetFiles(InputDir))
                    {
                        TryDelete(file);
                    }
                }

                // Xóa toàn bộ file trong thư mục Output.
                if (Directory.Exists(OutputDir))
                {
                    foreach (string file in Directory.GetFiles(OutputDir))
                    {
                        TryDelete(file);
                    }
                }

                // Xóa các thông tin file đang chờ tải.
                PendingFiles.Clear();

                return Json(new
                {
                    success = true,
                    message = "Đã dọn sạch file trong Input và Output."
                });
            }
            catch (Exception ex)
            {
                return Json(new
                {
                    success = false,
                    message = "Lỗi khi dọn file: " + ex.Message
                });
            }
        }

        private void TranslateFileContent(string inputPath, string outputPath)
        {
            var lines = System.IO.File.ReadAllLines(inputPath, Encoding.UTF8);
            var resultLines = new string[lines.Length];

            var buffer = new List<string>();
            var indexes = new List<int>();
            int currentLength = 0;

            void FlushBuffer()
            {
                if (buffer.Count == 0)
                    return;

                string translated = TranslateText(string.Join(Separator, buffer));
                string[] parts = translated.Split(
                    new[] { Separator }, StringSplitOptions.None);

                if (parts.Length != buffer.Count)
                {
                    for (int j = 0; j < buffer.Count; j++)
                        resultLines[indexes[j]] = buffer[j];
                }
                else
                {
                    for (int j = 0; j < parts.Length; j++)
                        resultLines[indexes[j]] = parts[j].Trim();
                }

                buffer.Clear();
                indexes.Clear();
                currentLength = 0;
            }

            for (int i = 0; i < lines.Length; i++)
            {
                string line = lines[i];

                if (string.IsNullOrWhiteSpace(line))
                {
                    resultLines[i] = "";
                    continue;
                }

                int need = line.Length + (buffer.Count > 0 ? Separator.Length : 0);

                if (currentLength + need > MaxLength)
                    FlushBuffer();

                if (buffer.Count > 0)
                    currentLength += Separator.Length;

                buffer.Add(line);
                indexes.Add(i);
                currentLength += line.Length;
            }

            FlushBuffer();

            System.IO.File.WriteAllLines(
                outputPath, resultLines, new UTF8Encoding(false));
        }

        private string TranslateText(string text)
        {
            const string url =
                "http://14.225.254.182/index.php?ngmar=trans&langhint=chinese";

            using var client = _httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromSeconds(30);

            using var content = new FormUrlEncodedContent(
                new Dictionary<string, string>
                {
                    ["ajax"] = "trans",
                    ["content"] = text
                });

            using var request = new HttpRequestMessage(HttpMethod.Post, url)
            {
                Content = content
            };

            request.Headers.TryAddWithoutValidation("Accept", "*/*");
            request.Headers.TryAddWithoutValidation(
                "Origin", "http://14.225.254.182");
            request.Headers.TryAddWithoutValidation(
                "Referer", "http://14.225.254.182/trans/");

            using var response = client.Send(request);
            response.EnsureSuccessStatusCode();

            return response.Content.ReadAsStringAsync()
                .GetAwaiter().GetResult().Trim();
        }

        private static void TryDelete(string path)
        {
            try
            {
                if (System.IO.File.Exists(path))
                    System.IO.File.Delete(path);
            }
            catch
            {
                // Bỏ qua lỗi xóa file tạm.
            }
        }
    }
}
