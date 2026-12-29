import { defineConfig } from "@playwright/test";
export default defineConfig({testDir:"e2e",use:{baseURL:"http://127.0.0.1:4179", ...(process.env.CHROMIUM_PATH?{launchOptions:{executablePath:process.env.CHROMIUM_PATH}}:{})},webServer:{command:"npx vite preview --host 127.0.0.1 --port 4179",url:"http://127.0.0.1:4179",reuseExistingServer:false},workers:1});
