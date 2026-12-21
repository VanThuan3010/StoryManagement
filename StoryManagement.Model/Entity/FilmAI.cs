using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Entity
{
    public class FilmAI
    {
        public int Id { get; set; }
        public int IdStory { get; set; }
        public string Avatar { get; set; }
        public string? Name { get; set; }
        public string? TransName { get; set; }
        public string Manufacturer { get; set; }
        public string? Description { get; set; }
        public string? Path { get; set; }
        public string? Episodes { get; set; }
    }
}
