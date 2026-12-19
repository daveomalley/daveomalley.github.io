import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync } from 'node:fs';

// The dev server doesn't serve public/<folder>/index.html for /<folder>/ URLs
// (GitHub Pages does), so map them here to make /writing/ work in `npm run dev`.
const publicFolderIndex = {
  name: 'public-folder-index',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const path = req.url.split('?')[0];
      if (!/\.[a-z0-9]+$/i.test(path) && path !== '/') {
        const dir = path.endsWith('/') ? path : `${path}/`;
        if (existsSync(`public${dir}index.html`)) req.url = `${dir}index.html`;
      }
      next();
    });
  },
};

export default defineConfig({ plugins: [react(), publicFolderIndex] });
