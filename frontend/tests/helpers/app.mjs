import { createServer } from "vite";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
let serverPromise;

/** Load one of the app's own source modules, e.g. load("/src/content/dishes.ts"). */
export async function load(path) {
  serverPromise ??= createServer({ root, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true } });
  const server = await serverPromise;
  return server.ssrLoadModule(path);
}

export async function close() {
  const pending = serverPromise;
  serverPromise = undefined;
  await (await pending)?.close();
}
