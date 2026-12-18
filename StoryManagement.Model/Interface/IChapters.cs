using BaseRepo.Interfaces;
using StoryManagement.Model.Entity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Interface
{
    public interface IChapters : IRepository<Chapters>
    {
        List<Chapters> GetAll(int pageIndex, int pageSize, int idStory, string searchStr, ref int Total);
        int CreateOrUpdate(Chapters chapters, int OrderTo, bool InsertOrExchange, ref int Total);
        Chapters GetDetail(long idChapter);
        int ResetPosition(string idStory);
        Chapters GetChapterToRead(long ChapterId, int StoryId, ref long CurrentChaterId, ref long PrevChaterId, ref string PrevChaterTitle, ref long NextChaterId, ref string NextChaterTitle);
        Chapters SearchByOrder(int Id, int Order);
        int DeleteChapter(long id);
        List<Comic_Images> GetChapterComic(int idChapter);
    }
}
