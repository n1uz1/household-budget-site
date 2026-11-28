import { cpSync, lstatSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repository = fileURLToPath(new URL(".", import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
const required = [
  "app/index.html",
  "app/style.css",
  "app/data.js",
  "app/views.js",
  "app/main.js",
  "screenshots/1-dashboard.jpg",
  "screenshots/2-transactions.jpg",
  "screenshots/3-bills.jpg",
  "screenshots/4-dashboard-phone.jpg"
];

function prepareOutput() {
  const missing = required.filter(path => !lstatSync(join(repository, path), { throwIfNoEntry: false })?.isFile());
  if (missing.length) {
    console.error("Required files missing: " + missing.join(", "));
    process.exitCode = 1;
    return;
  }

  const dossier = buildDossier(repository, {
    text_max_bytes: 160 * 1024,
    screenshots: { max: 4, max_bytes: 256 * 1024 },
    app_max_files: 993,
    app_max_bytes: 16 * 1024 * 1024,
    app_path_max_bytes: 1000
  });
  if (dossier.byteLength > 1.5 * 1024 * 1024) {
    throw new Error("Dossier is larger than the 1.5 MiB bounty limit.");
  }

  mkdirSync(destination, { recursive: true });
  for (const directory of ["app", "screenshots"]) {
    cpSync(join(repository, directory), join(destination, directory), { recursive: true });
  }
  writeFileSync(join(destination, "dossier.json"), dossier);
}

try {
  prepareOutput();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 2;
}
