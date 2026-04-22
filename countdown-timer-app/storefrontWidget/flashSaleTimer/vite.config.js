import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [preact()],
	 build: {
    lib: {
      entry: "src/index.jsx", 
      formats: ["iife"],     // 👈 required for Shopify (browser-ready)
      name: "TimerWidget",
      fileName: () => "timer.js", // 👈 final output name
    },
    outDir: "../../extensions/product-countdown-timer/assets", // 👈 VERY IMPORTANT
    emptyOutDir: false,
  },
});
