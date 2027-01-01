const fs = require("node:fs");
const path = require("node:path");
const { services } = require("./lib/catalog.cjs");
const config = require("./lib/site-config.cjs");
const { terrain, productVisual } = require("./lib/visuals.cjs");
const root = __dirname;
const write = (file, value) => fs.writeFileSync(path.join(root, file), value);
const esc = value => String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const icons = {
  up: '<path d="M6 18 18 6M8 6h10v10"/>',
  down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
  web: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 6.5h.1m3 0h.1"/>',
  spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
  flow: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><path d="M10 6.5h5a3 3 0 0 1 3 3V14m-4 3.5H9a3 3 0 0 1-3-3V10"/>',
  chat: '<path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.9-.9L3 21l1.9-4.6A8.5 8.5 0 1 1 20.5 11.5Z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 16"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="14" y="3" width="7" height="8" rx="2"/><rect x="3" y="14" width="8" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  send: '<path d="m3 3 18 9-18 9 4-9-4-9Zm4 9h14"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.1"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  refresh: '<path d="M20 8a8 8 0 0 0-14-2L3 9m0-5v5h5m-4 7a8 8 0 0 0 14 2l3-3m0 5v-5h-5"/>',
  motion: '<path d="M3 12h4l3-7 4 14 3-7h4"/>'
};
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const sprite = `<svg class="symbol-library" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${Object.entries(icons).map(([name, body]) => `<symbol id="i-${name}" viewBox="0 0 24 24">${body}</symbol>`).join("")}</svg>`;
const brand = `<a class="brand" href="#home" aria-label="NOVEX Digital Studio home"><img class="brand-mark" src="/assets/mark.svg?v=nx2" alt="" width="44" height="44"><span class="brand-type">NOVEX<small>DIGITAL STUDIO</small></span></a>`;
const index = services.map(s => `<a class="index-item" href="#service-${s.id}"><span class="index-icon">${icon(s.icon)}</span><span>${esc(s.name)}</span><small>${s.number}</small></a>`).join("");
const showcase = services.map((s, i) => `
  <article id="service-${s.id}" class="service-block ${i % 2 ? "reverse" : ""} accent-${s.accent}">
    <div class="service-copy reveal">
      <div class="service-kicker"><span>${s.number} / 06</span><span class="kicker-rule"></span>${esc(s.name)}</div>
      <h3>${esc(s.headline)}</h3>
      <p class="service-description">${esc(s.description)}</p>
      <ul class="feature-list">${s.features.map(f => `<li>${icon("check")}${esc(f)}</li>`).join("")}</ul>
      <div class="service-benefit"><strong>What you gain</strong><p>${esc(s.benefit)}</p></div>
      <div class="service-example"><strong>Example use case</strong><p>${esc(s.example)}</p></div>
      <a class="text-link" data-service="${s.id}" href="#inquiry">Discuss this service ${icon("up")}</a>
    </div>
    <div class="service-visual reveal" aria-hidden="true">
      <div class="visual-grid"></div>
      <div class="visual-top"><span><i></i> NOVEX / INTERFACE STUDY</span><b>${s.number}</b></div>
      ${productVisual(s.id)}
      <div class="visual-bottom"><span>${esc(s.preview)}</span><span>Concept preview</span></div>
    </div>
  </article>`).join("");
let announcement = "";
let offerSection = "";
const offer = config.offer;
const eligible = services.filter(s => offer.serviceIds.includes(s.id));
if (offer.enabled && eligible.length && offer.terms && Number.isFinite(offer.percentage)) {
  announcement = `<div class="announcement"><div class="announcement-inner"><span class="announce-spark">${icon("spark")}</span><strong>$99 FIRST PROJECT + 1 MONTH MAINTENANCE — FIRST 50 CLIENTS</strong><a href="#offer">Explore offer ${icon("up")}</a></div></div>`;
  offerSection = `<section id="offer" class="offer-section"><div class="wrap"><div class="offer-panel"><div><div class="eyebrow"><span class="eyebrow-line"></span> Launch offer</div><h2>Your first project for $99.</h2><p><strong>Eligible services</strong> · ${eligible.map(s => esc(s.name)).join(", ")}</p><p>${esc(offer.terms)}</p></div><a class="button button-secondary" href="#inquiry" data-service="${eligible[0].id}">Claim a founding slot ${icon("up")}</a></div></div></section>`;
}
const whatsappUrl = `https://wa.me/${config.whatsappNumber}`;
let html = fs.readFileSync(path.join(root, "templates/home.html"), "utf8");
for (const [marker, value] of Object.entries({
  "<!-- ICONS -->": sprite, "<!-- BRAND -->": brand, "<!-- ARROW -->": icon("up"),
  "<!-- ANNOUNCEMENT -->": announcement, "<!-- OFFER -->": offerSection,
  "<!-- INDEX -->": index, "<!-- SERVICES -->": showcase,
  "<!-- OPTIONS -->": services.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join("")
})) html = html.split(marker).join(value);
html = html.replaceAll("https://wa.me/923710305077", whatsappUrl).replaceAll("https://www.instagram.com/novex.automation/", config.instagramUrl);
write("src/index.html", html);
write("src/assets/terrain.svg", terrain());
write("src/site-data.js", "window.NOVEX_DATA = " + JSON.stringify({
  services: services.map(({id,name,headline,description,features,benefit,example}) => ({id,name,headline,description,features,benefit,example})),
  instagramUrl: config.instagramUrl, whatsappUrl
}) + ";\n");
write("src/robots.txt", "User-agent: *\nAllow: /\nSitemap: https://novex-digital-studio.vercel.app/sitemap.xml\n");
write("src/sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://novex-digital-studio.vercel.app/</loc></url></urlset>\n');
process.stdout.write("NOVEX site built in src/\n");