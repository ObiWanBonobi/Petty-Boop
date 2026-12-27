import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so the built app also works from a sub-folder
  // such as https://<name>.github.io/Petty-Boop/.
  base: './',
})
