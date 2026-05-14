namespace Vantage.API.Models
{
    public class Job
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Company { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string RequiredSkills { get; set; } = string.Empty;
        public string SalaryRange { get; set; } = string.Empty;
        public string ApplyLink { get; set; } = string.Empty;
        public DateTime PostedDate { get; set; } = DateTime.Now;
    }
}