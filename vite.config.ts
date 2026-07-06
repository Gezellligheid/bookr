import vike from "vike/plugin";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { vercel } from "vite-plugin-vercel/vite";
import vue from "@vitejs/plugin-vue";
import basicSsl from "@vitejs/plugin-basic-ssl";

export default defineConfig({
  plugins: [vike(), tailwindcss(), vercel(), vue(), basicSsl()],
  server: {
    https: true,
    host: true, // expose on local network so your phone can reach it
  },
});
