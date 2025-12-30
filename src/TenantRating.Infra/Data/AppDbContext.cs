
using Microsoft.EntityFrameworkCore;
using TenantRating.Core.Entities;

namespace TenantRating.Infra.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<Request> Requests { get; set; }
    public DbSet<SavedRequest> SavedRequests { get; set; }
    public DbSet<RequestCity> RequestCities { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User -> Requests (One-to-Many)
        modelBuilder.Entity<Request>()
            .HasOne(r => r.User)
            .WithMany(u => u.TenantRequests)
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // User -> SavedRequests (One-to-Many)
        modelBuilder.Entity<SavedRequest>()
            .HasOne(sr => sr.Landlord)
            .WithMany(u => u.SavedRequests)
            .HasForeignKey(sr => sr.LandlordId)
            .OnDelete(DeleteBehavior.Cascade);

        // Request -> RequestCities (One-to-Many)
        modelBuilder.Entity<RequestCity>()
            .HasOne(rc => rc.Request)
            .WithMany(r => r.DesiredCities)
            .HasForeignKey(rc => rc.RequestId)
            .OnDelete(DeleteBehavior.Cascade);
            
        // Unique Index on User Email
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();
    }
}
