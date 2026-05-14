using System.ServiceModel.Syndication; // RSS padhne ke liye
using System.Xml;
using Vantage.API.Data;
using Vantage.API.Models;

namespace Vantage.API.Services
{
    // BackgroundService .NET ka feature hai jo app ke peeche chalta rehta hai
    public class JobFetcherService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        // Logger hata diya taaki code simple rahe

        public JobFetcherService(IServiceProvider serviceProvider)
        {
            _serviceProvider = serviceProvider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await FetchJobs();
                }
                catch (Exception ex)
                {
                    // Agar error aaye toh chupchap ignore karo abhi ke liye
                    Console.WriteLine($"Hunter Error: {ex.Message}");
                }

                // 1 Ghanta so jao (Testing ke liye hum 5 minute kar rahe hain)
                await Task.Delay(TimeSpan.FromMinutes(5), stoppingToken);
            }
        }

        private async Task FetchJobs()
        {
            // WeWorkRemotely RSS Feed (Ye active hai)
            string rssUrl = "https://weworkremotely.com/categories/remote-programming-jobs.rss";

            using var reader = XmlReader.Create(rssUrl);
            var feed = SyndicationFeed.Load(reader);

            // Database ka scope banana padega
            using (var scope = _serviceProvider.CreateScope())
            {
                var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                foreach (var item in feed.Items)
                {
                    // Check: Kya ye link pehle se database mein hai?
                    // (Hum link ko unique ID maan rahe hain)
                    bool exists = context.Jobs.Any(j => j.ApplyLink == item.Links[0].Uri.ToString());

                    if (!exists)
                    {
                        var newJob = new Job
                        {
                            Title = item.Title.Text,
                            Company = "Remote Opportunity", // RSS mein company name alag format mein hota hai, abhi simple rakhte hain
                            Description = item.Summary.Text.Length > 200 ? item.Summary.Text.Substring(0, 200) + "..." : item.Summary.Text,
                            ApplyLink = item.Links[0].Uri.ToString(),
                            SalaryRange = "Best in Industry", // RSS mein salary nahi hoti
                            RequiredSkills = "Remote, Tech",
                            PostedDate = item.PublishDate.DateTime
                        };

                        context.Jobs.Add(newJob);
                        Console.WriteLine($"✅ New Job Found: {newJob.Title}");
                    }
                }
                await context.SaveChangesAsync();
            }
        }
    }
}