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
        List<Comic_Episode> GetComicEpisodes(int idComic, ref int Total);
        int CreateOrUpdateComicEpisode(Comic_Episode comic_Episode);
        int DeleteComicEpisode(int id);
        List<Comic_Images> GetComicImg(int idComic, ref string path, ref int storyId);
        int CreateOrUpdateComicImg(Comic_Images comic_Images, string imgList);
        int DeleteComicImg(string idList);
        Comic_Images GetComicImgPath(int idEpisode);
    }
}
