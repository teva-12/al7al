using System.Net.Http.Json;
using System.Text.Json;

var app = WebApplication.CreateBuilder(args).Build();
var ollama = new HttpClient { BaseAddress = new Uri("http://localhost:11434"), Timeout = TimeSpan.FromMinutes(5) };

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapPost("/api/chat", async (Msg[] messages) =>
{
    try
    {
        var res = await ollama.PostAsJsonAsync("/api/chat",
            new { model = "al7al", messages, stream = false, think = false });
        res.EnsureSuccessStatusCode();
        var json = await res.Content.ReadFromJsonAsync<JsonElement>();
        return Results.Ok(new { reply = json.GetProperty("message").GetProperty("content").GetString() });
    }
    catch (Exception e) when (e is HttpRequestException or TaskCanceledException)
    {
        return Results.Problem("Ollama is not responding", statusCode: 502);
    }
});

app.Run("http://localhost:5000");

record Msg(string role, string content);
