import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const fragment = fileURLToPath(new URL("./src/continuation.html", import.meta.url));

export default defineConfig({
  plugins: [{
    name: "lantern-continuation",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return html.replace("<!-- LANTERN_CONTINUATION -->", () => readFileSync(fragment, "utf8"));
      }
    },
    handleHotUpdate({ file, server }) {
      if (file !== fragment) return;
      server.ws.send({ type: "full-reload", path: "*" });
      return [];
    }
  }]
});
