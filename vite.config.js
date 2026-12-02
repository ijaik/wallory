import { copyFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
function ghPagesSpaFallback() {
  let outDir = "dist";
  return {
    name: "gh-pages-spa-fallback",
    apply: "build",
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle: {
      sequential: true,
      order: "post",
      handler() {
        const indexHtml = resolve(outDir, "index.html");
        const notFoundHtml = resolve(outDir, "404.html");
        if (existsSync(indexHtml)) copyFileSync(indexHtml, notFoundHtml);
      },
    },
  };
}
export default defineConfig({
  base: "/wallory/",
  plugins: [react(), tailwindcss(), ghPagesSpaFallback()],
});
