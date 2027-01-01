using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

var app = WebApplication.CreateBuilder(args).Build();
var root = app.Environment.ContentRootPath;
var key = Environment.GetEnvironmentVariable("GROQ_API_KEY")
    ?? (File.Exists(Path.Combine(root, "groq.key")) ? File.ReadAllText(Path.Combine(root, "groq.key")) : "");
var url = Environment.GetEnvironmentVariable("GROQ_URL") ?? "https://api.groq.com/openai/v1/chat/completions";
var prompt = File.ReadAllText(Path.Combine(root, "prompt.txt"));
var http = new HttpClient { Timeout = TimeSpan.FromMinutes(2) };
http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", key.Trim());

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapPost("/api/chat", async (Msg[] history) =>
{
    var messages = history.Where(m => m.role is "user" or "assistant").TakeLast(20)
        .Prepend(new Msg("system", prompt));
    try
    {
        var res = await http.PostAsJsonAsync(url, new { model = "openai/gpt-oss-120b", messages });
        if (!res.IsSuccessStatusCode) return Results.Problem(statusCode: (int)res.StatusCode);
        var json = await res.Content.ReadFromJsonAsync<JsonElement>();
        return Results.Ok(new { reply = json.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString() });
    }
    catch (Exception e) when (e is HttpRequestException or TaskCanceledException)
    {
        return Results.Problem(statusCode: 502);
    }
});

app.Run("http://localhost:5000");

record Msg(string role, string content);
