using StoryManagement.Model.Enum;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Entity
{
    public class Scenes
    {
        public int Id { get; set; }
        public int StoryId { get; set; }
        public string? Name { get; set; }
        public string? Position { get; set; }
        public string? Description { get; set; }
    }
}
