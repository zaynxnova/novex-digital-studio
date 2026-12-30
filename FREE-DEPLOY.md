# NOVEX — 100% Free Deploy Guide ($0 stack)

Goal: live website + inquiry email + AI chat, without paying anything.

| Part | Free service | Cost |
| --- | --- | --- |
| Hosting + backend | Vercel Hobby | $0 |
| Inquiry email | Resend free plan (3,000/month, 100/day) | $0 |
| AI chat | Google Gemini free tier (AI Studio key) | $0 |
| Domain | Vercel subdomain for now | $0 |

## Important email trick
Resend's free test sender `onboarding@resend.dev` can only send to the
email address on your Resend account. So create your Resend account with
**novex.automation@gmail.com** — then inquiry emails to that same inbox
work for free, no domain needed. Buy/verify a domain later from client income.

## Step 1 — Gemini AI key (free, no card)
1. Go to aistudio.google.com and sign in with novex.automation@gmail.com
2. Click "Get API key" → "Create API key"
3. Copy the key (you will paste it only into Vercel, never in chat)

## Step 2 — Resend email key (free)
1. Go to resend.com and sign up with novex.automation@gmail.com
2. API Keys → Create API key → copy it

## Step 3 — Deploy on Vercel (free)
1. Go to vercel.com and sign up (GitHub or email) — Hobby plan is free
2. Add New → Project → import/upload this project
   (or push the project to a free GitHub repo and import that — easier updates later)
3. Framework preset: Other. Build command: `npm run build`. Output: `src`
4. Before deploying, open Environment Variables and add:
   - `GEMINI_API_KEY` = your Gemini key
   - `GEMINI_MODEL` = `gemini-3.8-flash`
   - `RESEND_API_KEY` = your Resend key
   - `INQUIRY_FROM_EMAIL` = `onboarding@resend.dev`
   - `INQUIRY_TO_EMAIL` = `novex.automation@gmail.com`
   - `WHATSAPP_NUMBER` = your number, digits only with country code
5. Click Deploy. You get a free `*.vercel.app` link.

## Step 4 — Test everything
- Open `https://your-link.vercel.app/api/health`
  → `"aiEnabled": true, "inquiryEnabled": true`
- Submit a test inquiry → check novex.automation@gmail.com inbox
- Ask the chat: "What is your first-project offer?"
  → it should answer $99 / $79 founding offer

## Later, from first client income
1. Buy a domain (one-time yearly cost) and verify it in Resend
2. Change `INQUIRY_FROM_EMAIL` to `hello@yourdomain.com`
3. Keep everything else free until traffic outgrows the free tiers
