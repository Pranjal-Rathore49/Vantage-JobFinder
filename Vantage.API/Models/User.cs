using System.ComponentModel.DataAnnotations;

namespace Vantage.API.Models
{
    public class User
    {
        public int Id { get; set; }

        [Required]
        public string FullName { get; set; }

        [Required]
        [EmailAddress]
        public string Email { get; set; }

        [Required]
        public string Password { get; set; }

        // 🧠 Ye naye fields hain jo pehle nahi the
        public string? GitHubUsername { get; set; }
        public string? Skills { get; set; }
    }
}
