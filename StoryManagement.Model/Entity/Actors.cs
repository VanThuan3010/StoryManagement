using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Entity
{
    public class Actors
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string? OtherNames { get; set; }
        public string Avatar { get; set; }
        public string Gender { get; set; }
        public string? Description { get; set; }
        public string? Note { get; set; }
    }
}
