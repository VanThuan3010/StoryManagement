using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Entity
{
    public class Comic
    {
        public int Id { get; set; }
        public int IdStory { get; set; }
        public string? Path { get; set; }
        public string? Name { get; set; }
        public string? Author { get; set; }
        [NotMapped]
        public string? StoryName { get; set; }
    }
}
