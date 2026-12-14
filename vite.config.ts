import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

// https://vite.dev/config/
export default defineConfig({
  // Relative, so the built site works under GitHub Pages' /items-for-scale/ path.
  base: './',
  plugins: [svelte()],
})
