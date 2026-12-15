// Optional browser verification (not part of npm test): needs playwright-core +
// a Chromium binary. Set PLAYWRIGHT_CORE and CHROMIUM_PATH, or use defaults below.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs");
const server = http.createServer(async (req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  try {
    const body = await readFile(path.join(root, file));
    res.writeHead(200, { "content-type": file.endsWith(".mjs") ? "text/javascript" : "text/html" });
    res.end(body);
  } catch { res.writeHead(404); res.end("not found"); }
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const { chromium } = await import(process.env.PLAYWRIGHT_CORE || "playwright-core");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
const logs = [];
page.on("console", (m) => logs.push(m.type() + ": " + m.text()));
page.on("pageerror", (e) => logs.push("pageerror: " + e.message));
// Replay a saved live snapshot: headless Chromium in some sandboxes cannot tunnel out,
// while the dashboard itself calls the same URL in a real browser.
const fixture = await readFile(new URL("../examples/sn64-metagraph.json", import.meta.url), "utf8");
await page.route("https://api.taoswap.org/metagraph/**", (route) =>
  route.fulfill({ contentType: "application/json", body: fixture }));
await page.goto(`http://127.0.0.1:${port}/`);
try {
  await page.waitForFunction(() => document.querySelector("#status").textContent.startsWith("Done"), null, { timeout: 30000 });
} catch (e) {
  console.log("STATUS:", await page.locator("#status").innerText());
  console.log("LOGS:", logs);
  await page.screenshot({ path: "docs/dashboard-debug.png", fullPage: true });
  throw e;
}
const heading = await page.locator("#out h2").innerText();
const scenarioRows = await page.locator("#out table").nth(1).locator("tr").count();
await page.screenshot({ path: "docs/dashboard.png", fullPage: true });
await page.getByRole("button", { name: "Offline synthetic demo" }).click();
await page.waitForFunction(() => document.querySelector("#status").textContent.includes("Synthetic"), null, { timeout: 10000 });
const demoHeading = await page.locator("#out h2").innerText();
await page.fill("#netuid", "64");
await page.getByRole("button", { name: "Run stress test" }).click();
await page.waitForFunction(() => document.querySelector("#status").textContent.includes("SN64"), null, { timeout: 30000 });
const heading2 = await page.locator("#out h2").innerText();
await browser.close(); server.close();
console.log(JSON.stringify({ heading, demoHeading, heading2, scenarioRows, logs }, null, 2));
if (scenarioRows !== 6) process.exit(1);
