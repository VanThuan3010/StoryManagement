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
        public string Type { get; set; }
        public string Avatar { get; set; }
        public string? Description { get; set; }
        public string? Scene { get; set; }
    }
}
