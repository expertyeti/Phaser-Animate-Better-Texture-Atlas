import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: './plugin/webmaps.js',
      name: 'WebMaps',
      formats: ['es', 'umd'],
      fileName: (format) => `webmaps.${format}.js`
    },
    rollupOptions: {
      external: ['phaser'],
      output: {
        globals: {
          phaser: 'Phaser'
        }
      }
    }
    // Borramos la línea de minify: 'terser'
  }
});