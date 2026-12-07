// ASMAT AI backend. The secret API key lives ONLY in this file's environment,
// so visitors can never see it. The browser talks to us, and we talk to the AI.

require('dotenv').config();                       // loads the key from the .env file
const express = require('express');
const rateLimit = require('express-rate-limit');
const path = require('path');

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const PORT = process.env.PORT || 3000;

if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.');
  process.exit(1);
}

// Instructions that tell the AI how to behave (also handles Urdu + English).
const SYSTEM_PROMPT =
  'You are ASMAT AI, a friendly and helpful assistant. Always reply in the language ' +
  'the user writes in (Urdu in Urdu script, or English). Keep answers clear and fairly ' +
  'short. Use plain text, no markdown symbols.';

const app = express();
app.use(express.json({ limit: '50kb' }));         // refuse huge requests
app.use(express.static(path.join(__dirname, 'public'))); // serves the website

app.get('/api/health', (req, res) => res.json({ ok: true })); // lets the page detect this backend

// Rate limit: max 15 chat requests per minute per visitor (protects your free quota).
app.use('/api/chat', rateLimit({
  windowMs: 60 * 1000, max: 15, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a minute.' }
}));

// Never trust data from the browser: check it before using it.
function validMessages(m) {
  return Array.isArray(m) && m.length > 0 && m.length <= 30 &&
    m.every(x => x && (x.role === 'user' || x.role === 'assistant') &&
      typeof x.content === 'string' && x.content.length > 0 && x.content.length <= 2000) &&
    m[m.length - 1].role === 'user';
}

app.post('/api/chat', async (req, res) => {
  const messages = req.body && req.body.messages;
  if (!validMessages(messages)) return res.status(400).json({ error: 'Invalid messages.' });

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
    const aiRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: messages.map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
        generationConfig: { maxOutputTokens: 1024, temperature: 0.7 }
      })
    });

    if (!aiRes.ok) {
      console.error('AI provider error:', aiRes.status, await aiRes.text()); // logged on YOUR server only
      return res.status(502).json({ error: 'AI service error.' });
    }
    const data = await aiRes.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    const reply = parts.map(p => p.text || '').join('').trim();
    if (!reply) return res.status(502).json({ error: 'Empty answer.' });
    res.json({ reply });
  } catch (err) {
    console.error('Server error:', err.message);
    res.status(500).json({ error: 'Something went wrong.' });
  }
});

app.listen(PORT, () => console.log(`ASMAT AI running at http://localhost:${PORT}`));
