using BaseRepo.Repositories;
using Dapper;
using MFTech.Model.Entity;
using Microsoft.Extensions.Configuration;
using StoryManagement.Model.Entity;
using StoryManagement.Model.Interface;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Implement
{
    public class IplComic : Repository<Comic>, IComic
    {
        public IConfiguration _configuration { get; }
        internal string _cnnString;
        public StoryContext _context;
        public IplComic(StoryContext context, IConfiguration configuration) : base(context)
        {
            _context = context;
            _configuration = configuration;
            _cnnString = _configuration.GetConnectionString("DefaultConnection");
        }
        public List<Comic> GetComic(int pageIndex, int pageSize, string search, ref int Total)
        {
            List<Comic> List = new List<Comic>();
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            try
            {
                using (var u = unitOfWork.Create(false))
                {
                    var p = new DynamicParameters();

                    p.Add("@pageIndex", pageIndex);
                    p.Add("@pageSize", pageSize);
                    p.Add("@search", search);
                    p.Add("@totalRow", Total, DbType.Int32, ParameterDirection.Output);
                    List = u.GetIEnumerable<Comic>("Get_Comic", p).ToList();
                    Total = p.Get<int>("@totalRow");
                }
            }
            catch (Exception ex)
            {
                return List;
            }
            return List;
        }
        public int CreateOrUpdateComic(Comic comic)
        {
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            int list = 0;
            try
            {
                using (var u = unitOfWork.Create(true))
                {
                    var p = new DynamicParameters();
                    p.Add("@Id", comic.Id);
                    p.Add("@idstory", comic.IdStory);
                    p.Add("@path", comic.Path);
                    p.Add("@author", comic.Author);
                    p.Add("@name", comic.Name);

                    list = u.ProcedureExecute("CreateOrUpdate_Comic", p);
                }
                return list;
            }
            catch (Exception ex)
            {
                return list;
            }

        }
        public int DeleteComic(int id)
        {
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            int list = 0;
            try
            {
                using (var u = unitOfWork.Create(true))
                {
                    var p = new DynamicParameters();
                    p.Add("@id", id);

                    list = u.ProcedureExecute("Delete_Comic", p);
                }
                return list;
            }
            catch (Exception ex)
            {
                return list;
            }

        }
        public List<Story> SearchStory(string search)
        {
            List<Story> List = new List<Story>();
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            try
            {
                using (var u = unitOfWork.Create(false))
                {
                    var p = new DynamicParameters();
                    p.Add("@search", search);
                    List = u.GetIEnumerable<Story>("SearchTop10Story", p).ToList();
                }
            }
            catch (Exception ex)
            {
                return List;
            }
            return List;
        }
        public List<Comic_Episode> GetComicEpisodes(int idComic, ref int Total)
        {
            List<Comic_Episode> List = new List<Comic_Episode>();
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            try
            {
                using (var u = unitOfWork.Create(false))
                {
                    var p = new DynamicParameters();

                    p.Add("@idComic", idComic);
                    p.Add("@numberEps", Total, DbType.Int32, ParameterDirection.Output);
                    List = u.GetIEnumerable<Comic_Episode>("Get_ComicEpisode", p).ToList();
                    Total = p.Get<int>("@totalRow");
                }
            }
            catch (Exception ex)
            {
                return List;
            }
            return List;
        }
        public int CreateOrUpdateComicEpisode(Comic_Episode comic_Episode)
        {
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            int list = 0;
            try
            {
                using (var u = unitOfWork.Create(true))
                {
                    var p = new DynamicParameters();
                    p.Add("@Id", comic_Episode.Id);
                    p.Add("@idComic", comic_Episode.IdComic);
                    p.Add("@name", comic_Episode.Name);
                    p.Add("@path", comic_Episode.FolderName);
                    p.Add("@order", comic_Episode.Orders);

                    list = u.ProcedureExecute("CreateOrUpdate_ComicEpisode", p);
                }
                return list;
            }
            catch (Exception ex)
            {
                return list;
            }

        }
        public int DeleteComicEpisode(int id)
        {
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            int list = 0;
            try
            {
                using (var u = unitOfWork.Create(true))
                {
                    var p = new DynamicParameters();
                    p.Add("@id", id);

                    list = u.ProcedureExecute("Delete_ComicEpisode", p);
                }
                return list;
            }
            catch (Exception ex)
            {
                return list;
            }

        }
        public List<Comic_Images> GetComicImg(int idComic, ref string path, ref int storyId)
        {
            List<Comic_Images> List = new List<Comic_Images>();
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            try
            {
                using (var u = unitOfWork.Create(false))
                {
                    var p = new DynamicParameters();

                    p.Add("@idEp", idComic);
                    p.Add("@path", path, DbType.String, ParameterDirection.Output);
                    p.Add("@storyId", storyId, DbType.Int32, ParameterDirection.Output);
                    List = u.GetIEnumerable<Comic_Images>("Get_ComicImg_ByEpisode", p).ToList();
                    path = p.Get<string>("@path");
                    storyId = p.Get<int>("@storyId");
                }
            }
            catch (Exception ex)
            {
                return List;
            }
            return List;
        }
        public int CreateOrUpdateComicImg(Comic_Images comic_Images, string imgList)
        {
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            int list = 0;
            try
            {
                using (var u = unitOfWork.Create(true))
                {
                    var p = new DynamicParameters();
                    p.Add("@idEpisode", comic_Images.EpisodeId);
                    p.Add("@idChapter", comic_Images.ChapterId);
                    p.Add("@imgList", imgList);

                    list = u.ProcedureExecute("CreateOrUpdate_ComicImages", p);
                }
                return list;
            }
            catch (Exception ex)
            {
                return list;
            }

        }
        public int DeleteComicImg(string idList)
        {
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            int list = 0;
            try
            {
                using (var u = unitOfWork.Create(true))
                {
                    var p = new DynamicParameters();
                    p.Add("@imgList", idList);

                    list = u.ProcedureExecute("Delete_ComicImg", p);
                }
                return list;
            }
            catch (Exception ex)
            {
                return list;
            }

        }
        public Comic_Images GetComicImgPath(int idEpisode)
        {
            Comic_Images List = new Comic_Images();
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            try
            {
                using (var u = unitOfWork.Create(false))
                {
                    var p = new DynamicParameters();

                    p.Add("@idEp", idEpisode);

                    List = u.GetIEnumerable<Comic_Images>("Get_ComicImgPath", p).FirstOrDefault();
                }
            }
            catch (Exception ex)
            {
                return List;
            }
            return List;
        }
    }
}
