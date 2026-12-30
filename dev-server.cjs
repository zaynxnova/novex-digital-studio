const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { config, chat, inquiry, health } = require("./lib/handlers.cjs");
const root = path.join(__dirname, "src");
const routes = { "/api/config": config, "/api/chat": chat, "/api/inquiry": inquiry, "/api/health": health };
const types = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8",
  ".svg":"image/svg+xml", ".jpg":"image/jpeg", ".png":"image/png", ".woff2":"font/woff2", ".xml":"application/xml", ".txt":"text/plain; charset=utf-8", ".webmanifest":"application/manifest+json" };
http.createServer(async (req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (routes[pathname]) {
    try { await routes[pathname](req, res); } catch { res.statusCode = 500; res.end("Request failed"); }
    return;
  }
  const file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
  if (!file.startsWith(root + path.sep)) { res.statusCode = 404; res.end(); return; }
  fs.readFile(file, (error, data) => {
    if (error) {
      fs.readFile(path.join(root, "404.html"), (e2, page) => {
        res.statusCode = 404;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(e2 ? "Not found" : page);
      });
      return;
    }
    res.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
    res.end(data);
  });
}).listen(Number(process.env.PORT || 4173), "127.0.0.1", () => {
  process.stdout.write(`NOVEX development server on http://127.0.0.1:${process.env.PORT || 4173}\n`);
});