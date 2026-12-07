# ASMAT AI: real AI chatbot (beginner guide)

## How it works
```
Browser (public/index.html)  --->  YOUR server (server.js)  --->  AI provider (Gemini)
   no secrets here                 secret key lives here
```
The browser never sees the API key. It only talks to your server at `/api/chat`.

## Step 1. Install Node.js
Download the LTS version from https://nodejs.org and install it. Check with `node --version` (needs 18 or newer).

## Step 2. Get a free API key
1. Open https://aistudio.google.com and sign in with a Google account.
2. Click **Get API key** and create one. Copy it.
Google offers a free tier for the Gemini API. Limits and models change, so check the current limits at https://ai.google.dev/gemini-api/docs/rate-limits . Free-tier data may be used to improve Google products, so don't type private information.

## Step 3. Add the key safely
1. Copy `.env.example` to a new file named `.env`.
2. Open `.env` and replace `paste-your-key-here` with your key.
3. Never upload `.env` anywhere (`.gitignore` already protects it from Git).

## Step 4. Install and run
Open a terminal in this folder and run:
```
npm install
npm start
```
Open http://localhost:3000 and chat in Urdu or English.

## What each file does
- `server.js`: the backend. Checks messages, adds the secret key, calls the AI, returns the answer.
- `public/index.html`: the ASMAT AI website (same design, now using `/api/chat`).
- `.env`: your secret key. `.env.example`: a safe template.
- `package.json`: lists the libraries (express, dotenv, express-rate-limit).

## Security built in
- Key stays on the server (never in frontend code).
- Rate limit: 15 requests per minute per visitor.
- Input checks: message count, length and roles are validated.
- Errors shown to visitors are generic; details stay in your server log.

## Going online
Deploy the folder to a Node host (Render, Railway, Fly.io, a VPS). Add `GEMINI_API_KEY` in the host's **Environment Variables** settings instead of uploading `.env`.

## Other free options
- Groq (https://console.groq.com) and OpenRouter (https://openrouter.ai) also offer free usage on some models. Check their current limits. To switch, only change the `fetch` call in `server.js`.

## Troubleshooting
- "Missing GEMINI_API_KEY": the `.env` file is missing or misnamed.
- Replies show an error: look at the terminal where the server runs. A 429 means the free limit was hit, wait and retry. A 404 means the model name in `.env` is not available, pick another in AI Studio.
