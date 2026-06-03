# Semantic Kernel + SignalR — Streaming AI Chat

A real-time, AI-powered chat application built with **Microsoft Semantic Kernel**, **SignalR**, and **Angular**. AI responses are streamed token-by-token to the browser in real time, and Semantic Kernel automatically invokes custom plugins (function calling) to answer questions — e.g. doing math or fetching best-selling products from a separate API.

> _Add a screenshot or GIF here once you have one:_
> `![Chat UI](docs/screenshot.png)`

## Features

- **Real-time streaming** — AI responses stream live to the UI over SignalR.
- **Semantic Kernel function calling** — the model decides when to call plugins:
  - `CalculatorPlugin` — performs addition.
  - `ProductPlugin` — fetches best-selling products from a separate Web API.
- **Conversation memory** — chat history is kept per connection, so the model can reason over previous answers.
- **Angular front-end** — modern, responsive chat UI with message bubbles, Markdown rendering, and live connection status.

## Architecture

| Project | Description | Default URL |
|---|---|---|
| `SemanticKernel_SignalR` | Main API: SignalR hub (`/ai-hub`), `/chat` endpoint, Semantic Kernel + plugins | `http://localhost:5047` |
| `BestSelling.API` | Minimal API exposing `/best-selling-products` (called by `ProductPlugin`) | `http://localhost:5152` |
| `chat-ui` | Angular single-page chat client | `http://localhost:4200` |

```
SemanticKernel_SignalR/   → main backend (Semantic Kernel, SignalR, plugins)
BestSelling.API/          → products API
chat-ui/                  → Angular front-end
```

## Prerequisites

- [.NET 9.0 SDK](https://dotnet.microsoft.com/)
- [Node.js](https://nodejs.org/) (18+)
- [Angular CLI](https://angular.dev/tools/cli) — `npm install -g @angular/cli`
- An API key from [OpenRouter](https://openrouter.ai/keys) (or any OpenAI-compatible endpoint)

## Setup

### 1. Configure the AI provider

In `SemanticKernel_SignalR/appsettings.Development.json`, fill in your credentials:

```json
{
  "OpenAI": {
    "ModelId": "model",
    "ApiKey": "<your-api-key>",
    "Endpoint": "https://openrouter.ai/api/v1"
  }
}
```

> The endpoint defaults to OpenRouter. You can point `Endpoint`/`ModelId` at any OpenAI-compatible service.

### 2. Run the backend

Both APIs must be running. In two separate terminals:

```bash
dotnet run --project BestSelling.API
dotnet run --project SemanticKernel_SignalR
```

### 3. Run the front-end

```bash
cd chat-ui
npm install
ng serve -o
```

The app opens at `http://localhost:4200`.

## Usage

Try prompts that show off the different capabilities:

- **Streaming chat:** `Hi! Explain what Semantic Kernel is in 2 sentences.`
- **Function calling (math):** `What is 1453 plus 2071?`
- **Plugin + API call:** `List the best-selling products with their prices and units sold.`
- **Memory + reasoning:** `Which of those products generated the most revenue?`

## Key Components

### Backend
- **`AIService`** — generates AI responses and streams them to clients via SignalR.
- **`AIHub`** — SignalR hub for real-time communication.
- **`HistoryService`** — keeps chat history per connection.
- **Plugins** — `CalculatorPlugin`, `ProductPlugin`.

### Front-end (`chat-ui`)
- **`SignalrService`** — manages the hub connection and streams incoming message chunks.
- **`ChatService`** — sends prompts to the `/chat` endpoint.
- **`ChatComponent`** — renders the chat, groups streamed tokens into a single bubble, and renders Markdown.

## Extending the Application

### Add a new plugin
1. Create a plugin class in `SemanticKernel_SignalR/Plugins`.
2. Annotate methods with `[KernelFunction]` and a `[Description]`.
3. Register it in `Program.cs`:
   ```csharp
   builder.Services.AddKernel()
       .Plugins.AddFromType<YourPlugin>();
   ```
