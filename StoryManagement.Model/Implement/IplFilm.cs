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
    public class IplFilm : Repository<FilmAI>, IFilm
    {
        public IConfiguration _configuration { get; }
        internal string _cnnString;
        public StoryContext _context;
        public IplFilm(StoryContext context, IConfiguration configuration) : base(context)
        {
            _context = context;
            _configuration = configuration;
            _cnnString = _configuration.GetConnectionString("DefaultConnection");
        }
        public List<Movies> GetMovies(int page, int pageSize, string search, string type, ref int Total)
        {
            List<Movies> List = new List<Movies>();
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            try
            {
                using (var u = unitOfWork.Create(false))
                {
                    var p = new DynamicParameters();

                    p.Add("@page", page);
                    p.Add("@pageSize", pageSize);
                    p.Add("@search", search);
                    p.Add("@type", type);
                    p.Add("@totalRow", Total, DbType.Int32, ParameterDirection.Output);
                    List = u.GetIEnumerable<Movies>("Get_Movies", p).ToList();
                    Total = p.Get<int>("@totalRow");
                }
            }
            catch (Exception ex)
            {
                return List;
            }
            return List;
        }
        public int CreateOrUpdateMovie(Movies movies, bool updateAvt)
        {
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            int list = 0;
            try
            {
                using (var u = unitOfWork.Create(true))
                {
                    var p = new DynamicParameters();
                    p.Add("@Id", movies.Id);
                    p.Add("@code", movies.Code);
                    p.Add("@title", movies.Title);
                    p.Add("@avt", movies.Avatar);
                    p.Add("@duration", movies.Duration);
                    p.Add("@releaseD", movies.ReleaseDate);
                    p.Add("@studio", movies.Studio);
                    p.Add("@genres", movies.Genres);
                    p.Add("@scenes", movies.Scene);
                    p.Add("@updateAvt", updateAvt);
                    list = u.ProcedureExecute("CreateOrUpdate_Movie", p);
                }
                return list;
            }
            catch (Exception ex)
            {
                return list;
            }

        }
        public Movies GetMovieDetail(int id)
        {
            Movies List = new Movies();
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            try
            {
                using (var u = unitOfWork.Create(false))
                {
                    var p = new DynamicParameters();

                    p.Add("@id", id);
                    List = u.GetIEnumerable<Movies>("Get_MovieDetail", p).FirstOrDefault();
                }
            }
            catch (Exception ex)
            {
                return List;
            }
            return List;
        }
        public int DeleteMovie(int id)
        {
            var unitOfWork = new UnitOfWorkFactory(_cnnString);
            int list = 0;
            try
            {
                using (var u = unitOfWork.Create(true))
                {
                    var p = new DynamicParameters();
                    p.Add("@id", id);

                    list = u.ProcedureExecute("Delete_Movie", p);
                }
                return list;
            }
            catch (Exception ex)
            {
                return list;
            }

        }
    }
}
