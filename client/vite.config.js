import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

// https://vitejs.dev/config/
export default defineConfig({
    server: {
        proxy: {
            "/api": {
                target: "http://localhost:8000/",
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api/, ""),
            },
        },
    },
    plugins: [react()],
    resolve: {
        alias: {
            "@pages": "/src/pages",
            "@components": "/src/components",
            "@utils": "/src/utils",
            "@assets": "/src/assets",
            "@constants": "/src/constants",
            "@config": "/src/config",
        },
    },
});
