using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using StoryManagement.Model.Entity;

namespace MFTech.Model.Entity
{
    public partial class StoryContext : DbContext
    {
        public StoryContext()
        {
        }

        public StoryContext(DbContextOptions<StoryContext> options)
            : base(options)
        {
        }
        public virtual DbSet<Actors> Actors { get; set; } = null!;
        public virtual DbSet<Authors> Authors { get; set; } = null!;
        public virtual DbSet<ChapterPatch> ChapterPatches { get; set; } = null!;
        public virtual DbSet<Chapters> Chapters { get; set; } = null!;
        public virtual DbSet<Comic> Comics { get; set; } = null!;
        public virtual DbSet<Comic_Episode> Comic_Episodes { get; set; } = null!;
        public virtual DbSet<Comic_Images> Comic_Images { get; set; } = null!;
        public virtual DbSet<FilmAI> FilmAIs { get; set; } = null!;
        public virtual DbSet<Movies> Movies { get; set; } = null!;
        public virtual DbSet<My_Compose> My_Composes { get; set; } = null!;
        public virtual DbSet<Part_Chapter> Part_Chapters { get; set; } = null!;
        public virtual DbSet<Reviews> Reviews { get; set; } = null!;
        public virtual DbSet<Scenes> Scenes { get; set; } = null!;
        public virtual DbSet<Seri_Story> Seri_Stories { get; set; } = null!;
        public virtual DbSet<Series> Series { get; set; } = null!;
        public virtual DbSet<Story> Stories { get; set; } = null!;
        public virtual DbSet<Story_Comic> Story_Comics { get; set; } = null!;
        public virtual DbSet<Story_Search> Story_Searches { get; set; } = null!;
        public virtual DbSet<Tags> Tags { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Actors>(entity =>
            {
                entity.ToTable("Actors");

                entity.Property(e => e.Name);
                entity.Property(e => e.OtherNames);
                entity.Property(e => e.Avatar);
                entity.Property(e => e.Gender);
                entity.Property(e => e.Description);
                entity.Property(e => e.Note);
            });
            modelBuilder.Entity<Authors>(entity =>
            {
                entity.ToTable("Authors");

                entity.Property(e => e.Pseudonym).HasMaxLength(4000);
                entity.Property(e => e.Style);
            });
            modelBuilder.Entity<ChapterPatch>(entity =>
            {
                entity.ToTable("ChapterPatch");

                entity.Property(e => e.VerName).HasMaxLength(150);
                entity.Property(e => e.Title).HasMaxLength(1000);
                entity.Property(e => e.Patch);
            });
            modelBuilder.Entity<Chapters>(entity =>
            {
                entity.ToTable("Chapters");

                entity.Property(e => e.StoryId);
                entity.Property(e => e.Title).HasMaxLength(1000);
                entity.Property(e => e.TitleRaw).HasMaxLength(1000);
                entity.Property(e => e.RawContent);
                entity.Property(e => e.Content);
                entity.Property(e => e.Belong);
                entity.Property(e => e.Orders);
            });
            modelBuilder.Entity<Comic>(entity =>
            {
                entity.ToTable("Comics");

                entity.Property(e => e.IdStory);
                entity.Property(e => e.Name).HasMaxLength(1000);
                entity.Property(e => e.Path).HasMaxLength(500);
                entity.Property(e => e.Author).HasMaxLength(500);
            });
            modelBuilder.Entity<Comic_Episode>(entity =>
            {
                entity.ToTable("Comic_Episode");

                entity.Property(e => e.IdComic);
                entity.Property(e => e.FolderName).HasMaxLength(255);
                entity.Property(e => e.Name).HasMaxLength(255);
                entity.Property(e => e.Orders);
            });
            modelBuilder.Entity<Comic_Images>(entity =>
            {
                entity.ToTable("Comic_Images");

                entity.Property(e => e.EpisodeId);
                entity.Property(e => e.Name).HasMaxLength(1000);
                entity.Property(e => e.EpisodeOrder);
                entity.Property(e => e.ChapterId);
                entity.Property(e => e.ChapterOrder);
            });
            modelBuilder.Entity<FilmAI>(entity =>
            {
                entity.ToTable("FilmAI");

                entity.Property(e => e.IdStory);
                entity.Property(e => e.Name);
                entity.Property(e => e.Avatar);
                entity.Property(e => e.TransName);
                entity.Property(e => e.Manufacturer);
                entity.Property(e => e.Description);
                entity.Property(e => e.Path);
                entity.Property(e => e.Episodes);
            });
            modelBuilder.Entity<Movies>(entity =>
            {
                entity.ToTable("Movies");

                entity.Property(e => e.Code);
                entity.Property(e => e.Title);
                entity.Property(e => e.Avatar);
                entity.Property(e => e.Duration);
                entity.Property(e => e.ReleaseDate);
                entity.Property(e => e.Studio);
                entity.Property(e => e.Genres);
                entity.Property(e => e.Scene);
            });
            modelBuilder.Entity<My_Compose>(entity =>
            {
                entity.ToTable("My_Compose");

                entity.Property(e => e.Name);
                entity.Property(e => e.Contents);
                entity.Property(e => e.ParentId);
                entity.Property(e => e.Level);
                entity.Property(e => e.Contents);
                entity.Property(e => e.SortOrder);
            });
            modelBuilder.Entity<Part_Chapter>(entity =>
            {
                entity.ToTable("Part_Chapter");

                entity.Property(e => e.Name).HasMaxLength(1000);

                entity.Property(e => e.IdStory);
            });
            modelBuilder.Entity<Reviews>(entity =>
            {
                entity.ToTable("Review");

                entity.Property(e => e.IdStory);

                entity.Property(e => e.Review);
                entity.Property(e => e.Opening);
            });
            modelBuilder.Entity<Scenes>(entity =>
            {
                entity.ToTable("Scene");

                entity.Property(e => e.Name).HasMaxLength(500);
                entity.Property(e => e.Position).HasMaxLength(500);
                entity.Property(e => e.Description).HasMaxLength(4000);
            });
            modelBuilder.Entity<Seri_Story>(entity =>
            {
                entity.ToTable("Seri_Story");

                entity.Property(e => e.Position);
            });
            modelBuilder.Entity<Series>(entity =>
            {
                entity.ToTable("Series");

                entity.Property(e => e.SeriName).HasMaxLength(2000).HasColumnName("SeriName");
            });
            modelBuilder.Entity<Story>(entity =>
            {
                entity.ToTable("Story");

                entity.Property(e => e.Name).HasMaxLength(3000);
                entity.Property(e => e.NumberChapter).HasMaxLength(4000);
                entity.Property(e => e.IsRead);
                entity.Property(e => e.TagsName);
                entity.Property(e => e.Source);
                entity.Property(e => e.ReadOrder);
                entity.Property(e => e.Type).HasMaxLength(10);
                entity.Property(e => e.BaseStory);
            });
            modelBuilder.Entity<Story_Comic>(entity =>
            {
                entity.ToTable("Story_Comic");

                entity.Property(e => e.IdStory);
                entity.Property(e => e.ChapterName);
                entity.Property(e => e.OrderChapter);
                entity.Property(e => e.Description);
            });
            modelBuilder.Entity<Story_Search>(entity =>
            {
                entity.ToTable("Story_Search");

                entity.Property(e => e.Request);
                entity.Property(e => e.Result);
                entity.Property(e => e.SearchBy);
            });
            modelBuilder.Entity<Tags>(entity =>
            {
                entity.ToTable("Tags");

                entity.Property(e => e.Name).HasMaxLength(2000);
                entity.Property(e => e.Definition).HasMaxLength(4000);
            });
            OnModelCreatingPartial(modelBuilder);
        }

        partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
    }
}
