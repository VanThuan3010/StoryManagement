using BaseRepo.Interfaces;
using StoryManagement.Model.Entity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Interface
{
    public interface IScene : IRepository<Scenes>
    {
        List<Scenes> GetAll(int pageIndex, int pageSize, int idStory, string search, ref int Total);
        int DeleteScene(int id);
        int CreateOrUpdate(Scenes scenes);
    }
}
