import { fileURLToPath } from "node:url";

import { createServer } from "vite";

/** Loads TypeScript modules through Vite, so the tests need no extra packages. */
export async function load(...paths) {
  const server = await createServer({
    root: fileURLToPath(new URL("..", import.meta.url)),
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    appType: "custom",
    logLevel: "error",
  });
  try {
    const modules = [];
    for (const path of paths) modules.push(await server.ssrLoadModule(path));
    return modules;
  } finally {
    await server.close();
  }
}
