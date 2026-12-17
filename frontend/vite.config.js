import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname);
const partialsDir = path.join(root, "partials");
const IGNORE = new Set(["node_modules", "dist", "partials", "public", "scripts", "src"]);

// Every .html page in the project becomes a build entry (multi-page app).
function findPages(dir, out = {}) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      if (!IGNORE.has(name)) findPages(full, out);
    } else if (name.endsWith(".html")) {
      const key = path.relative(root, full).replace(/\\/g, "/").replace(/\.html$/, "");
      out[key] = full;
    }
  }
  return out;
}

// <!-- @include name.html --> pulls in partials/name.html (works like Blade's @include).
function includePartials(html, depth = 0) {
  if (depth > 5) return html;
  return html.replace(/<!--\s*@include\s+([\w./-]+)\s*-->/g, (_, file) =>
    includePartials(readFileSync(path.join(partialsDir, file), "utf8"), depth + 1)
  );
}

function htmlPartials() {
  return {
    name: "safailens-html-partials",
    transformIndexHtml: { order: "pre", handler: (html) => includePartials(html) },
    handleHotUpdate({ file, server }) {
      if (file.startsWith(partialsDir)) server.ws.send({ type: "full-reload" });
    },
  };
}

export default defineConfig({
  plugins: [htmlPartials(), tailwindcss()],
  server: { port: 5173, open: false },
  build: { rollupOptions: { input: findPages(root) } },
});
