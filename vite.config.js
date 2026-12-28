import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Used by the official shadcn CLI when installing React Bits items.
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // Route pages and experiments are React.lazy() imports, so Rollup/Rolldown
    // already emits one chunk per experiment. These groups keep each animation
    // library in its own long-cacheable vendor chunk instead of letting Three.js,
    // GSAP and Motion leak into the entry bundle. Three.js is split by size so no
    // single file crosses Vite's 500 kB advisory.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules[\\/]three[\\/]/, maxSize: 400_000, priority: 20 },
            { name: 'gsap', test: /node_modules[\\/](?:@gsap[\\/]|gsap[\\/])/, priority: 15 },
            { name: 'motion', test: /node_modules[\\/](?:motion|motion-dom|motion-utils|framer-motion)[\\/]/, priority: 15 },
            { name: 'lottie', test: /node_modules[\\/]lottie-web[\\/]/, priority: 15 },
            { name: 'anime', test: /node_modules[\\/]animejs[\\/]/, priority: 15 },
            { name: 'lenis', test: /node_modules[\\/]lenis[\\/]/, priority: 15 },
            { name: 'react', test: /node_modules[\\/](?:react|react-dom|scheduler)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
})
