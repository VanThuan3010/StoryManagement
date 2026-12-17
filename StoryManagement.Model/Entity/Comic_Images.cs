using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Entity
{
    public class Comic_Images
    {
        public int Id { get; set; }
        public int EpisodeId { get; set; }
        public string? Name { get; set; }
        public Int16 EpisodeOrder { get; set; }
        public long ChapterId { get; set; }
        public Int16 ChapterOrder { get; set; }
        [NotMapped]
        public string? SortOrder { get; set; }
        [NotMapped]
        public bool IsExist { get; set; } = false;
        [NotMapped]
        public string? Path { get; set; }
    }
}
