import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({root:"web",base:"./",plugins:[react()],build:{outDir:"../web-dist",emptyOutDir:true,rollupOptions:{output:{entryFileNames:"assets/app.js",assetFileNames:"assets/[name][extname]"}}}});
