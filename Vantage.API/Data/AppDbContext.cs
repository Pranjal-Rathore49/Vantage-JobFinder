using Microsoft.EntityFrameworkCore;
using Vantage.API.Models;

namespace Vantage.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Job> Jobs { get; set; }
        //public DbSet<User> Users { get; set; }
    }
}
