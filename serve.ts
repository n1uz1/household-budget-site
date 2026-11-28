import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("./app", import.meta.url));
const mime = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"]
]);

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname);
    const path = resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!path.startsWith(root + sep)) {
      response.writeHead(404).end("Page not found");
      return;
    }
    const bytes = await readFile(path);
    response.writeHead(200, {
      "Content-Type": mime.get(extname(path)) || "application/octet-stream",
      "Content-Length": bytes.byteLength
    });
    response.end(bytes);
  } catch {
    response.writeHead(404).end("Page not found");
  }
});

server.on("error", error => {
  console.error("Could not start the local server. " + error.message);
  process.exitCode = 1;
});
server.listen(8080, "localhost", () => console.log("Hearth & Ledger at http://localhost:8080"));
