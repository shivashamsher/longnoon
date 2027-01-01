// Serves the built site from /out, the way GitHub Pages does. Usage: node scripts/serve.mjs [port]
import { createReadStream, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";

const root = join(import.meta.dirname, "../out"), base = process.env.NEXT_PUBLIC_BASE ?? "", port = +(process.argv[2] ?? 3000);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".mp4": "video/mp4", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };
const find = (path) => [path, `${path}.html`, join(path, "index.html")].find((f) => statSync(f, { throwIfNoEntry: false })?.isFile());

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const wanted = normalize(join(root, path.slice(base.length)));
  const hit = path.startsWith(base) && (wanted + sep).startsWith(root + sep) && find(wanted);
  const file = hit || join(root, "404.html"), size = statSync(file).size;
  const range = hit && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
  const from = range ? +range[1] : 0, to = range?.[2] ? Math.min(+range[2], size - 1) : size - 1;
  res.writeHead(hit ? (range ? 206 : 200) : 404, {
    "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Content-Length": to - from + 1, "Accept-Ranges": "bytes", "Cache-Control": "max-age=600",
    ...(range && { "Content-Range": `bytes ${from}-${to}/${size}` }),
  });
  createReadStream(file, { start: from, end: to }).on("error", () => res.destroy()).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}${base}/`));
