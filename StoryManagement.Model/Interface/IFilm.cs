using BaseRepo.Interfaces;
using StoryManagement.Model.Entity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryManagement.Model.Interface
{
    public interface IFilm : IRepository<FilmAI>
    {
        List<Movies> GetMovies(int page, int pageSize, string search, string type, ref int Total);
        int CreateOrUpdateMovie(Movies movies, bool updateAvt);
        Movies GetMovieDetail(int id);
        int DeleteMovie(int id);
    }
}
