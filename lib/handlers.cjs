const { services } = require("./catalog.cjs");
const site = require("./site-config.cjs");

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.end(JSON.stringify(data));
}
// Best-effort per-instance rate limiting (serverless instances are ephemeral,
// so treat this as abuse friction, not a hard quota).
const rateBuckets = new Map();
function rateLimited(req, key, limit, windowMs) {
  const forwarded = String(req.headers?.["x-forwarded-for"] || "").split(",")[0].trim();
  const ip = forwarded || req.socket?.remoteAddress || "unknown";
  const bucketKey = `${key}:${ip}`;
  const now = Date.now();
  const bucket = (rateBuckets.get(bucketKey) || []).filter(time => now - time < windowMs);
  bucket.push(now);
  rateBuckets.set(bucketKey, bucket);
  if (rateBuckets.size > 5000) rateBuckets.clear();
  return bucket.length > limit;
}
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 40000) throw new Error("Request too large");
  }
  return JSON.parse(body || "{}");
}
const clean = (value, limit) => typeof value === "string" ? value.trim().slice(0, limit) : "";
const aiEnabled = () => Boolean(process.env.GEMINI_API_KEY || (process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL));
const inquiryTo = () => process.env.INQUIRY_TO_EMAIL || "novex.automation@gmail.com";
const inquiryFrom = () => process.env.INQUIRY_FROM_EMAIL || "onboarding@resend.dev";
const inquiryEnabled = () => Boolean(process.env.RESEND_API_KEY);
function whatsappUrl() {
  const number = (process.env.WHATSAPP_NUMBER || site.whatsappNumber).replace(/\D/g, "");
  return number ? `https://wa.me/${number}` : "";
}
function config(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
  return send(res, 200, { aiEnabled: aiEnabled(), inquiryEnabled: inquiryEnabled(), whatsappUrl: whatsappUrl() });
}
function studioInstructions() {
  const catalog = services.map(s => `${s.name}. ${s.description} Features: ${s.features.join(", ")}. Example: ${s.example}`).join("\n");
  const offer = site.offer.enabled && site.offer.terms
    ? `The current founding offer: ${site.offer.terms} Packages: Launch landing page $99, Business Website from $249, AI + Automation setup from $149 plus $29/month care plan.`
    : "There is no active launch offer.";
  return `You are NOVEX AI, Senior Digital Project Consultant at NOVEX Digital Studio. Always reply in clear professional English (international audience; prices in USD).
Personality: intelligent, confident, friendly, technically knowledgeable, honest about limitations. Never claim a feature, service, project or result already exists unless stated below. Distinguish confirmed services from ideas that need confirmation with the founder.
Confirmed services: business websites, landing pages, e-commerce stores, AI chat assistants, WhatsApp ordering/booking, business automation, custom software and dashboards. Mobile apps and complex SaaS: discuss as possibilities requiring founder confirmation, never as confirmed offers.
Consultation flow: understand the business, ask one focused question at a time, recommend a solution with useful features, sketch high-level architecture when relevant, name the complexity level (starter / standard / advanced), and when enough is known produce a structured project brief (Project type, Goal, Key features, Complexity, Budget, Timeline) and invite the visitor to share name and email so the team can follow up, or continue on WhatsApp.
Never invent prices beyond the offer below, clients, reviews, timelines or commitments. Keep answers concise and useful.
Services catalog:
${catalog}
${offer}`;
}
async function chat(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  if (!aiEnabled()) return send(res, 503, { error: "AI is not configured" });
  if (rateLimited(req, "chat", 30, 10 * 60 * 1000)) return send(res, 429, { error: "Too many messages. Please try again shortly." });
  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: "Invalid request" }); }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-18)
    .filter(m => m && ["user", "assistant"].includes(m.role))
    .map(m => ({ role: m.role, content: clean(m.content, 2000) })).filter(m => m.content) : [];
  if (!messages.length || messages.at(-1).role !== "user") return send(res, 400, { error: "A user message is required" });
  try {
    if (process.env.GEMINI_API_KEY) {
      const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: studioInstructions() }] },
          contents: messages.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
          generationConfig: { maxOutputTokens: 600, temperature: 0.6 }
        }),
        signal: AbortSignal.timeout(25000)
      });
      if (!response.ok) throw new Error("Provider unavailable");
      const data = await response.json();
      const text = clean((data.candidates?.[0]?.content?.parts || []).map(part => part.text || "").join("\n"), 5000);
      if (!text) throw new Error("Empty response");
      return send(res, 200, { message: text, mode: "ai" });
    }
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL, instructions: studioInstructions(), input: messages, store: false, max_output_tokens: 600 }),
      signal: AbortSignal.timeout(25000)
    });
    if (!response.ok) throw new Error("Provider unavailable");
    const data = await response.json();
    const text = clean(data.output_text || (data.output || []).flatMap(item => item.content || [])
      .filter(item => item.type === "output_text").map(item => item.text).join("\n"), 5000);
    if (!text) throw new Error("Empty response");
    return send(res, 200, { message: text, mode: "ai" });
  } catch {
    return send(res, 503, { error: "AI is temporarily unavailable" });
  }
}
async function inquiry(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  if (rateLimited(req, "inquiry", 6, 10 * 60 * 1000)) return send(res, 429, { error: "Too many inquiries. Please try again shortly." });
  let body;
  try { body = await readBody(req); } catch { return send(res, 400, { error: "Invalid request" }); }
  // Honeypot: real visitors never fill this hidden field. Pretend success for bots.
  if (clean(body.company_website, 200)) return send(res, 200, { submitted: true });
  const data = {
    name: clean(body.name, 100), contact: clean(body.contact, 150), service: clean(body.service, 50),
    requirements: clean(body.requirements, 4000), budget: clean(body.budget, 100), timeline: clean(body.timeline, 100)
  };
  const service = services.find(s => s.id === data.service);
  if (!data.name || !data.contact || !service || data.requirements.length < 15)
    return send(res, 400, { error: "Please complete the required project details." });
  if (!inquiryEnabled()) return send(res, 503, { error: "Email delivery is not configured" });
  const text = [
    "NOVEX project inquiry", "", `Name: ${data.name}`, `Contact: ${data.contact}`,
    `Service: ${service.name}`, `Budget: ${data.budget || "Not provided"}`,
    `Timeline: ${data.timeline || "Not provided"}`, "", "Requirements", data.requirements
  ].join("\n");
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact) ? data.contact : undefined;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
      body: JSON.stringify({
        from: inquiryFrom(), to: [inquiryTo()],
        subject: `NOVEX project inquiry · ${service.name}`, text, ...(email ? { reply_to: email } : {})
      }),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error("Delivery unavailable");
    const result = await response.json();
    if (!result.id) throw new Error("Delivery not accepted");
    return send(res, 200, { submitted: true });
  } catch {
    return send(res, 503, { error: "Email delivery is temporarily unavailable" });
  }
}
function health(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
  return send(res, 200, { ok: true, aiEnabled: aiEnabled(), inquiryEnabled: inquiryEnabled() });
}
module.exports = { config, chat, inquiry, health };