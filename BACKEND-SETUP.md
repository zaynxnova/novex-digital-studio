# NOVEX Backend Setup — Email + AI Chat

The code is ready. It only needs your own API keys added as environment
variables where the site is hosted (Vercel). **Never paste API keys in chat,
WhatsApp, or commit them to the project.** Add them only in the hosting
dashboard.

## What you need

| Variable | Where to get it | Notes |
| --- | --- | --- |
| `OPENAI_API_KEY` | platform.openai.com → API keys | Powers the AI assistant |
| `OPENAI_MODEL` | Your OpenAI project | The exact model name your project can use |
| `RESEND_API_KEY` | resend.com → API Keys | Sends inquiry emails |
| `INQUIRY_FROM_EMAIL` | Your verified domain in Resend | e.g. `hello@yourdomain.com` |
| `INQUIRY_TO_EMAIL` | Your inbox | Where project inquiries arrive |
| `WHATSAPP_NUMBER` | Your WhatsApp | Digits only, with country code |

## Step 1 — Resend (email)
1. Create a free account at resend.com.
2. Add and verify your domain (Resend shows the DNS records to add).
   Without a verified domain you can only test sending to your own email.
3. Create an API key and copy it once.

## Step 2 — OpenAI (AI chat)
1. Create an account at platform.openai.com and add billing/credits.
2. Create an API key.
3. Note the exact model name available to your project.
4. Set a monthly spending limit in the OpenAI dashboard so chat costs
   can never surprise you.

## Step 3 — Add variables in Vercel
1. Open your project in Vercel → Settings → Environment Variables.
2. Add all six variables above for Production (and Preview if you want).
3. Redeploy the site. Environment changes only apply to new deployments.

## Step 4 — Verify
Open these on your live site:
- `/api/health` → should show `"aiEnabled": true, "inquiryEnabled": true`
- Submit a test inquiry → it should arrive in `INQUIRY_TO_EMAIL`
- Open the chat and ask “What is your first-project offer?” →
  it should answer with the $99 / $79 founding offer

## Local testing
```sh
cp .env.example .env   # fill in your keys locally, never commit .env
npm run build
node --env-file=.env dev-server.cjs
npm test
```

## Built-in protections
- Rate limits on chat and inquiry endpoints
- Hidden honeypot field that silently drops spam bots
- Input length limits and validation on every field
- AI instructed never to invent prices, clients or commitments
- Graceful fallback: without keys, visitors get the guided inquiry
  flow and a prefilled WhatsApp brief instead of an error
