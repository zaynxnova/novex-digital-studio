const test = require("node:test");
const assert = require("node:assert/strict");
delete process.env.OPENAI_API_KEY; delete process.env.OPENAI_MODEL;
delete process.env.RESEND_API_KEY; delete process.env.INQUIRY_FROM_EMAIL; delete process.env.INQUIRY_TO_EMAIL;
const { config, chat, inquiry, health } = require("../lib/handlers.cjs");

function mockRes() {
  return { statusCode: 0, headers: {}, body: "",
    setHeader(k, v) { this.headers[k] = v; },
    end(data) { this.body = data; } };
}
const req = (method, body) => ({ method, body, headers: {}, socket: { remoteAddress: "127.0.0.1" } });

test("config reports disabled integrations without env keys", () => {
  const res = mockRes(); config(req("GET"), res);
  assert.equal(res.statusCode, 200);
  const data = JSON.parse(res.body);
  assert.equal(data.aiEnabled, false);
  assert.equal(data.inquiryEnabled, false);
  assert.match(data.whatsappUrl, /^https:\/\/wa\.me\/\d+$/);
});
test("health endpoint responds", () => {
  const res = mockRes(); health(req("GET"), res);
  assert.equal(JSON.parse(res.body).ok, true);
});
test("chat returns 503 when AI is not configured", async () => {
  const res = mockRes(); await chat(req("POST", { messages: [{ role: "user", content: "Hi" }] }), res);
  assert.equal(res.statusCode, 503);
});
test("inquiry validates required fields", async () => {
  const res = mockRes(); await inquiry(req("POST", { name: "A" }), res);
  assert.equal(res.statusCode, 400);
});
test("inquiry honeypot silently accepts bots", async () => {
  const res = mockRes();
  await inquiry(req("POST", { company_website: "http://spam.example" }), res);
  assert.equal(res.statusCode, 200);
  assert.equal(JSON.parse(res.body).submitted, true);
});
test("valid inquiry returns 503 when email is not configured", async () => {
  const res = mockRes();
  await inquiry(req("POST", { name: "Test", contact: "test@example.com", service: "web", requirements: "I need a landing page for my shop." }), res);
  assert.equal(res.statusCode, 503);
});
