using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore; // Scalar UI ke liye
using Vantage.API.Data;

var builder = WebApplication.CreateBuilder(args);

// 1. Database Connection Logic
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. CORS Policy (Frontend React ko allow karne ke liye)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173") // React ka default port
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// 3. Controllers Service Add Karo
builder.Services.AddControllers();
// 🕵️ Hunter Service Activate (Internet se Jobs layega)
builder.Services.AddHostedService<Vantage.API.Services.JobFetcherService>();

// 4. Swagger/OpenAPI setup
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(); // Scalar UI enable
}

app.UseHttpsRedirection();

// 5. CORS ko Use Karo (Order important hai: Redirection ke baad, Authorization se pehle)
app.UseCors("AllowReactApp");

app.UseAuthorization();

// 6. Controllers ko Map karo
app.MapControllers();

app.Run();