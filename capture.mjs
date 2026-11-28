import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "/opt/muse/assets/spaces/ts-runtime/dist/node_modules/playwright/index.mjs";

const shots = JSON.parse(await readFile(new URL("./shots.json", import.meta.url), "utf8"));
const assetRoot = new URL("./app/", import.meta.url);
const address = new URL("index.html", assetRoot).href;
const args = ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"];

const policyPath = "/var/lib/hatch-browser/rootfs-base/usr/share/hatch/chromium/webgl-allowed-domains.txt";
try {
  const digest = createHash("sha256").update(await readFile(policyPath)).digest("hex");
  args.push("--hatch-webgl-allowed-domains-file=" + policyPath, "--hatch-webgl-allowed-domains-sha256=" + digest);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const browser = await chromium.launch({ executablePath: "/opt/meta-chromium/chrome", args });

async function openLocalPage(route, viewport) {
  const page = await browser.newPage({ viewport, offline: true });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    if (request.url() !== "data:," && !request.url().startsWith(assetRoot.href)) {
      errors.push("Unexpected request to " + request.url());
    }
  });
  await page.goto(address + route);
  await page.waitForFunction(() => window.__shotReady === true);
  return { page, errors };
}

async function checkBudget() {
  const { page, errors } = await openLocalPage("#/", { width: 1280, height: 800 });
  assert.equal(await page.locator("#income").textContent(), "$5,350.00");
  assert.equal(await page.locator("#spending").textContent(), "$3,490.37");
  await page.getByRole("button", { name: "Add transaction" }).click();
  await page.getByLabel("Description").fill("Browser check groceries");
  await page.getByLabel("Amount ($)").fill("12.34");
  await page.getByRole("button", { name: "Save transaction" }).click();
  assert.equal(await page.locator("#spending").textContent(), "$3,502.71");
  assert.equal(await page.locator("#remaining").textContent(), "$1,847.29");
  assert.match(await page.locator(".envelope").filter({ hasText: "Groceries" }).textContent(), /\$614\.62/);
  await page.reload();
  assert.equal(await page.locator("#spending").textContent(), "$3,502.71");
  await page.getByRole("link", { name: "Transactions" }).click();
  await page.getByLabel("Search transactions").fill("browser check");
  await page.locator("#category-filter").selectOption("groceries");
  assert.equal(await page.locator("#result-count").textContent(), "1 transaction");
  await page.getByRole("button", { name: "Previous month" }).click();
  assert.equal(await page.locator("#result-count").textContent(), "0 transactions");
  await page.getByRole("button", { name: "Next month" }).click();
  assert.equal(await page.locator("#result-count").textContent(), "1 transaction");

  await page.getByRole("link", { name: "Bills", exact: true }).click();
  await page.getByRole("button", { name: "Mark as paid: After-school club" }).click();
  assert.match(await page.locator(".summary-strip").textContent(), /\$115\.00/);
  await page.getByRole("button", { name: "Undo payment for After-school club" }).click();
  await page.getByRole("link", { name: "Savings", exact: true }).click();
  await page.getByRole("spinbutton", { name: "Contribution to Emergency cushion in dollars" }).fill("50");
  await page.locator(".goal-card").first().getByRole("button", { name: "Add to goal" }).click();
  assert.match(await page.locator(".goal-card").first().textContent(), /\$3,650\.00/);
  assert.deepEqual(errors, []);
  await page.context().close();
}

try {
  await checkBudget();
  console.log("Browser budget checks passed.");
  await mkdir(new URL("./screenshots/", import.meta.url), { recursive: true });
  for (const { file, route, viewport } of shots) {
    const { page, errors } = await openLocalPage(route, viewport);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), viewport.width);
    const jpeg = await page.screenshot({
      path: fileURLToPath(new URL(file, import.meta.url)),
      type: "jpeg",
      quality: 85
    });
    assert.ok(jpeg.length <= 256 * 1024, file + " exceeds 256 KiB");
    assert.deepEqual(errors, []);
    console.log(file + " " + viewport.width + "×" + viewport.height + " " + jpeg.length + " bytes");
    await page.context().close();
  }
} finally {
  await browser.close();
}
