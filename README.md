# al7al (الحل)

**Find out why you get distracted, then act on it.**

al7al is an experimental Chrome extension and local AI coach that helps students and knowledge workers cut down on compulsive scrolling. Instead of only asking *what* to block, it also asks *why* you open it.

> Early version. It is not a medical tool, and its effectiveness has not been validated yet.

## Features

- **Strict lock:** block chosen sites from one hour to one month, with no "open anyway" button.
- **Five-minute start:** the block page nudges you to begin your task instead of just stopping you.
- **Weekly experiment:** try one method for 7 days, check in daily, then keep it or switch.
- **Daily wins:** count the five-minute starts you complete.
- **AI coach (optional):** chat in Egyptian Arabic; it identifies a likely cause and proposes a plan you can apply in one click.

## Quick start (extension only)

1. Download this repository (**Code → Download ZIP**) and extract it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the `extension` folder.
4. Click the al7al icon.

The extension interface is currently in Arabic.

## Running the AI coach

Requires the .NET SDK 9 or later and a free [Groq API key](https://console.groq.com/keys).

1. Save your key in a file named `groq.key` in the project root (it is git-ignored).
2. Run `dotnet run`.
3. Open http://localhost:5000/chat.html with the extension installed.

## Architecture

| Part | Technology | Role |
|---|---|---|
| `extension/` | Chrome Manifest V3 | Blocking, block page, weekly experiment |
| `Program.cs` | ASP.NET Core Minimal API | Relays the chat to the model |
| `prompt.txt` | System prompt (`openai/gpt-oss-120b`) | Coaching rules |
| `wwwroot/` | HTML and JavaScript | Chat and quick self-check |

## Ideas behind it

Inspired by *Indistractable* (Nir Eyal), *Atomic Habits* (James Clear), *Deep Work* and *Digital Minimalism* (Cal Newport). This project is not affiliated with the authors.

## Privacy

- Extension data stays in your browser.
- Chat messages are sent to Groq to generate replies. The chat history is also kept in your browser.

## Limitations

- A lock can be bypassed by removing the extension, or by using another browser or device.
- For Incognito windows, enable **Allow in Incognito** in the extension details.
- Desktop Chrome only for now.

## Roadmap

- [ ] Pilot with 20 users
- [ ] English interface
- [ ] Chrome Web Store release
- [ ] Hosted AI coach
- [ ] Android app

## Feedback

Bug reports and ideas are welcome through [GitHub Issues](https://github.com/teva-12/al7al/issues).
