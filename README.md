# Conner Backend

A lightweight serverless backend that exposes a single chat completion endpoint powered by Google Generative AI (Gemini).

This backend is structured as a serverless function (e.g., Vercel/Netlify/Cloudflare). The primary entrypoint is `api/chat.js`.

## Stack

- Runtime: Node.js (ES Modules)
- AI SDK: `@google/generative-ai`
- Hosting: Designed for serverless platforms (verified with Vercel).
- System Prompts: Integrated mental health-focused prompts with personality modes

## Directory

- `api/chat.js` — HTTP handler for `POST /api/chat`
- `utils/prompts.js` — System prompt utilities and personality modes
- `package.json` — Backend dependencies

## Requirements

- Node.js 18+ (recommended 20+)
- NPM 9+
- A Google Generative AI API key with access to `gemini-2.5-flash`

## Environment Variables

- `CONNER_API_KEY` — Required. Google Generative AI API key.

You can obtain an API key from Google AI Studio. Keep this secret; never commit it to version control.

## Local Development

Install dependencies:

```bash
cd backend
npm install
```

### Option A: Run with Vercel (recommended)

This project follows the Vercel serverless convention (`api/` directory).

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```
2. Create a local `.env` file (or set env in Vercel):
   ```bash
   # backend/.env.local (Vercel automatically loads this in vercel dev)
   CONNER_API_KEY=your_google_generative_ai_key
   ```
3. Start the dev server:
   ```bash
   vercel dev
   ```
4. Test the endpoint:
   ```bash
   curl -X POST http://localhost:3000/api/chat \
     -H "Content-Type: application/json" \
     -d '{
       "message": "Hello!",
       "contextWindow": [
         {"role": "user", "content": "You are Conner."}
       ]
     }'
   ```

### Option B: Other serverless platforms

Copy the `api/chat.js` handler into your platform’s function format:

- Ensure the request body is parsed as JSON.
- Forward `POST` requests to the handler.
- Configure `CONNER_API_KEY` in your platform’s environment settings.

Note: The handler sets restrictive CORS headers for security, allowing only specific domains and localhost. Supports `OPTIONS` preflight.

## API Reference

### POST `/api/chat`

- **Description**: Generates a model response for the provided user message. Supports optional short-term history via `contextWindow`.
- **Content-Type**: `application/json`

#### Request Body

```json
{
  "message": "Your prompt to the assistant",
  "contextWindow": [
    { "role": "user", "content": "previous message" },
    { "role": "assistant", "content": "previous reply" }
  ],
  "personality": "supportive"
}
```

- **message** (string, required): Current user input.
- **contextWindow** (array, optional): Minimal history to provide context. Items must have `role` in {`user`, `assistant`} and `content` string. Internally mapped to the Gemini chat history format.
- **personality** (string, optional): AI personality mode. Options: `supportive`, `reflective`, `logical`. Defaults to `supportive`.

### Personality Modes

The backend supports three distinct AI personality modes:

- **Supportive**: Warm, encouraging, and validating responses. Focuses on emotional support and gentle guidance.
- **Reflective**: Thoughtful questions and deep insights. Helps users reflect on their feelings and thoughts.
- **Logical**: Structured, analytical approach. Helps users think through situations systematically and rationally.

The system automatically applies appropriate system prompts based on the selected personality mode to ensure consistent, contextually appropriate responses.

#### Successful Response

```json
{
  "success": true,
  "message": "Model-generated text",
  "timestamp": "2025-01-01T12:00:00.000Z",
  "personality": "supportive"
}
```

#### Error Responses

- `400 { error: "Missing 'message' in body" }`
- `405 { error: "Method not allowed" }`
- `500 { error: "Server not configured" }` (if `CONNER_API_KEY` is missing)
- `500 { success: false, error: "Upstream error" }` (unexpected failure)

## Security Notes

- Do not expose `CONNER_API_KEY` to the client. Keep it server-side only.
- CORS is configured to only allow specific domains and localhost for security.
- Consider adding rate limiting in production.
- PII: Avoid sending sensitive personal data in prompts where possible.

### CORS Configuration

The API is configured to only accept requests from:

- `http://localhost:3000` (Vite dev server)
- `http://localhost:5173` (Vite dev server alternative)
- `http://127.0.0.1:3000` (Local development)
- `http://127.0.0.1:5173` (Local development)
- Your production domains (update the `allowedOrigins` array)

To add your domain, update the `allowedOrigins` array in `api/chat.js`:

```javascript
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://your-actual-domain.com", // Add your domain here
  // ... other domains
];
```

## Model & Cost Considerations

- Default model: `gemini-2.5-flash` (fast, cost-effective). You may switch models in `api/chat.js`.
- Add basic truncation of `contextWindow` on the client to control token usage.

## Deployment (Vercel)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel.
3. Set `CONNER_API_KEY` in Project Settings → Environment Variables.
4. Deploy. Your endpoint will be available at `https://<your-app>.vercel.app/api/chat`.

## Troubleshooting

- 500: "Server not configured" → Ensure `CONNER_API_KEY` is set in your environment.
- 405: Ensure you are using `POST`.
- CORS errors locally → Use `vercel dev` (it sets headers correctly) or ensure your dev runner forwards `OPTIONS` and includes the CORS headers.
