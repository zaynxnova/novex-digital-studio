# NOVEX Digital Studio

A product-focused studio website with six service showcases, a project inquiry flow and a configurable assistant.

## Run locally

Use Node.js 24. From the project folder, run

```sh
npm run build
npm run dev
```

Open `http://127.0.0.1:4173`. The project has no third-party runtime dependencies. Run `npm test` for the endpoint tests.

## Configure integrations

Copy `.env.example` to `.env` for local use. Set the values you need, then run

```sh
node --env-file=.env dev-server.cjs
```

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | OpenAI API key used by the server-side assistant |
| `OPENAI_MODEL` | Responses API model available to your OpenAI project |
| `RESEND_API_KEY` | Resend key for inquiry email delivery |
| `INQUIRY_FROM_EMAIL` | Sender address on a domain verified with Resend |
| `INQUIRY_TO_EMAIL` | Inbox that receives project inquiries |
| `WHATSAPP_NUMBER` | Optional international number, including country code, using digits only |

The assistant uses the OpenAI Responses API when both OpenAI variables are present. Without them, the interface labels itself as a guided inquiry and collects project details locally. If the provider is unavailable, the interface switches to that guided flow.

The inquiry endpoint sends an email through Resend when all three email variables are present. The interface confirms submission after Resend accepts the message. When delivery is unavailable, visitors can copy or download the brief and open a prefilled WhatsApp draft. Visitors must send that draft themselves.

The default WhatsApp number comes from the previous public NOVEX source. Confirm it before launch or replace it with `WHATSAPP_NUMBER`. Instagram remains available as a direct contact link.

## Edit the site

- Edit service copy in `lib/catalog.cjs`.
- Edit the offer, eligible service IDs, terms and public contact links in `lib/site-config.cjs`.
- Edit page content in `templates/home.html`.
- Edit the original interface illustrations in `lib/visuals.cjs`.
- Run `npm run build` after content changes. The generated page and public data are written to `src/`.

The initial offer configuration selects new Web Development projects. Confirm the eligibility and terms with the studio before publishing. Set `offer.enabled` to `false` to hide the offer. The build only shows it when eligible services and terms are present.

## Deploy on Vercel

Import the project folder or repository into Vercel. The included `vercel.json` selects `src/` as the static output and runs the build. The `api/` directory contains the Node.js functions.

A [Vercel preview](https://novex-digital-studio-lg4tnx0ej-zaynyx-tech.vercel.app/) was built for review. The existing production domain was left unchanged.

Add the integration variables to the desired Vercel environment. Deploy a preview and verify the form and assistant with your own test inquiry before promoting it. Existing deployment settings and production domains remain separate from the source package.

Reference documentation

- [Vercel Node.js functions](https://vercel.com/docs/functions/runtimes/node-js)
- [OpenAI Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses)
- [Resend email API](https://resend.com/docs/api-reference/emails/send-email)

## Assets and accessibility

The logo, interface studies, campaign illustration and terrain graphic were created for NOVEX. The portfolio screenshot records the previous live studio website. Manrope and Space Grotesk are bundled with their license files in `src/assets/`.

The site includes keyboard focus indicators, a skip link, mobile navigation, reduced-motion support and an ambient-motion toggle. Chat history is held in browser session storage for the current session.

See [the implementation report](docs/IMPLEMENTATION-REPORT.md) and the [desktop](docs/desktop-preview.jpg), [tablet](docs/tablet-preview.jpg) and [mobile](docs/mobile-preview.jpg) previews.