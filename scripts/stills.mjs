// Photographs the six 3D dials for visitors without motion or 3D. Needs Chrome or Edge and the site running.
// Usage: npm run dev, then: node scripts/stills.mjs [address]
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const IDS = ["table", "wall", "ring", "bands", "hand", "slot"];
const exe = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(existsSync);
const home = mkdtempSync(join(tmpdir(), "stills-")), port = 9244, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn(exe, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${home}`, "--window-size=1440,810", process.argv[2] ?? "http://localhost:3200/"], { stdio: "ignore" });
let page;
for (let i = 0; i < 50 && !page; i++) { await wait(200); page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null); }
const ws = new WebSocket(page.webSocketDebuggerUrl), waiting = {};
await new Promise((r) => { ws.onopen = r; });
ws.onmessage = (m) => { const d = JSON.parse(m.data); waiting[d.id]?.(d.result); };
let n = 0;
const run = (expression) => new Promise((r) => { waiting[++n] = (x) => r(x.result.value); ws.send(JSON.stringify({ id: n, method: "Runtime.evaluate", params: { expression, returnByValue: true } })); });
await wait(3000);
await run(`document.getElementById("dials").scrollIntoView()`);
for (let i = 0; i < 40 && !(await run(`!!document.querySelector(".dials canvas").still`)); i++) await wait(250);
for (const [i, id] of IDS.entries()) {
  const url = await run(`document.querySelector(".dials canvas").still(${i}, 1600, 1200)`);
  await sharp(Buffer.from(url.split(",")[1], "base64")).flatten({ background: "#f0f0f0" }).resize(960).webp({ quality: 82 }).toFile(`public/dials/${id}.webp`);
}
ws.close();
chrome.kill();
await wait(600);
rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log("Saved", IDS.length, "pictures to public/dials");
