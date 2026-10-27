using BaseRepo.Interfaces;
using StoryManagement.Model.Entity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Interface
{
    public interface IComic : IRepository<Comic>
    {
        List<Comic> GetComic(int pageIndex, int pageSize, string search, ref int Total);
        int CreateOrUpdateComic(Comic comic);
        int DeleteComic(int id);
        List<Story> SearchStory(string search);
    }
}
