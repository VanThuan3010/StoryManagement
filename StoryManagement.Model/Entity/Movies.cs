using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Entity
{
    public class Movies
    {
        public int Id { get; set; }
        public string Code { get; set; }
        public string Title { get; set; }
        public string Avatar { get; set; }
        public string? Duration { get; set; }
        public DateTime? ReleaseDate { get; set; }
        public string? Studio { get; set; }
        public string? Genres { get; set; }
        public string? Scene { get; set; }
    }
}
