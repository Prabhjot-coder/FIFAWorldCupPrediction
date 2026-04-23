using FIFAWorldCup.API.Models;
using Microsoft.EntityFrameworkCore;

namespace FIFAWorldCup.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Match> Matches => Set<Match>();
    public DbSet<Prediction> Predictions => Set<Prediction>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
            entity.HasIndex(u => u.LinkedInId);
            entity.HasIndex(u => u.NormalizedCompany);
        });

        modelBuilder.Entity<Match>(entity =>
        {
            entity.HasIndex(m => m.ExternalId).IsUnique();
            entity.HasIndex(m => m.KickoffUtc);
            entity.HasIndex(m => m.Status);
        });

        modelBuilder.Entity<Prediction>(entity =>
        {
            entity.HasIndex(p => new { p.UserId, p.MatchId }).IsUnique();

            entity.HasOne(p => p.User)
                  .WithMany(u => u.Predictions)
                  .HasForeignKey(p => p.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.Match)
                  .WithMany(m => m.Predictions)
                  .HasForeignKey(p => p.MatchId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

    }
}
