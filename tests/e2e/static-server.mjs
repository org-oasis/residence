import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const root = resolve(process.env.E2E_BUILD_DIR ?? "build/client");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".data": "text/x-script",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".json": "application/json",
};

// Fail immediately with a clear message if the production build is missing.
await readFile(resolve(root, "fr/index.html"));

createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://127.0.0.1:43128");
    const path = decodeURIComponent(pathname);
    const file = resolve(root, `.${path}${extname(path) ? "" : "/index.html"}`);
    if (!file.startsWith(root + sep)) {
      response.writeHead(404).end();
      return;
    }
    const content = await readFile(file);
    response.writeHead(200, { "Content-Type": mime[extname(file)] ?? "application/octet-stream" });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch {
    // Mirror GitHub Pages' custom error page without turning missing URLs into 200s.
    const content = await readFile(resolve(root, "404.html")).catch(() => Buffer.from("Not found"));
    response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    response.end(request.method === "HEAD" ? undefined : content);
  }
}).listen(43128, "127.0.0.1");
