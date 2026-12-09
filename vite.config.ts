import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    publicDir: "public",

    build: {
        outDir: "dist",
        emptyOutDir: true,

        rollupOptions: {
            input: {
                popup: resolve(__dirname, "src/popup/index.html")
            },

            output: {
                entryFileNames: "assets/[name].js",
                assetFileNames: "assets/[name][extname]"
            }
        }
    }
});