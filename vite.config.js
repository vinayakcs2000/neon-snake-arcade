import { defineConfig } from 'vite';

export default defineConfig({
  // Change this if your GitHub repository has a different name.
  // For a GitHub user-site repository, use '/'.
  base: '/neon-snake-arcade/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    emptyOutDir: true
  }
});
