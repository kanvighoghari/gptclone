# AI Chatbot with Tool Calling

A simple AI chatbot built using Node.js, Express, Groq API, OpenAI SDK, and Tavily Search. The chatbot can answer general questions using the LLM and automatically search the internet whenever real-time information is required.

## Features

- AI chatbot powered by Groq
- Function Calling (Tool Calling)
- Real-time web search using Tavily
- Conversation memory using NodeCache
- Simple HTML, CSS and JavaScript frontend
- Express.js backend API
- Automatic tool selection by the LLM
- Plain English responses
- Point-wise formatted answers

---

## Tech Stack

### Backend

- Node.js
- Express.js
- OpenAI SDK
- Groq API
- Tavily Search API
- NodeCache

### Frontend

- HTML
- CSS
- Vanilla JavaScript

---

## Project Structure

```
.
├── server.js
├── chatbot.js
├── public/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── package.json
└── README.md
```

---

## API

### POST `/chat`

Request

```json
{
  "threadId": "abc123",
  "message": "Latest AI news"
}
```

Response

```json
{
  "message": "1. OpenAI released..."
}
```

---

## How It Works

1. User enters a message.
2. The frontend sends the message and thread ID to the Express server.
3. The server calls the Groq LLM using the OpenAI SDK.
4. The model decides whether it needs internet access.
5. If needed, it calls the `webSearch()` tool.
6. Tavily searches the web.
7. Search results are returned to the model.
8. The model generates the final response.
9. The response is displayed in the chat interface.

## How NodeCache is Used

`NodeCache` provides temporary in-memory conversation storage, allowing the chatbot to remember previous messages without using a database.

### Workflow

1. A unique `threadId` is generated on the frontend for every new chat.
2. This `threadId` is sent with every request.
3. The backend uses the `threadId` as the cache key.
4. If cached messages exist, they are loaded and sent to the LLM along with the new user message.
5. After the LLM generates a response, the updated conversation history is stored back in the cache.
6. Each conversation automatically expires after **24 hours** (`stdTTL: 60 * 60 * 24`).

---

## Tool Calling Flow

```
User
  │
  ▼
Frontend
  │
  ▼
Express Server
  │
  ▼
Groq LLM
  │
  ├───────────────► Knows Answer
  │                     │
  │                     ▼
  │              Return Response
  │
  └───────────────► Calls webSearch()
                        │
                        ▼
                  Tavily Search API
                        │
                        ▼
                  Search Results
                        │
                        ▼
                    Groq LLM
                        │
                        ▼
                 Final Response
```

---

## Conversation Memory

Conversation history is stored using **NodeCache**.

- Each conversation is identified by a unique `threadId`.
- Messages remain cached for **24 hours**.
- Previous messages are automatically included in future requests.

---


## Dependencies

- express
- cors
- openai
- @tavily/core
- node-cache

---

## Learning Concepts

This project demonstrates:

- LLM Integration
- Function Calling
- Tool Calling
- Prompt Engineering
- Context Management
- Conversation Memory
- REST APIs
- Express.js Backend
- Fetch API
- Environment Variables
- Async/Await



