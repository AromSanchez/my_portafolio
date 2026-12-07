// @ts-check
import { defineConfig } from 'astro/config';

// Sitio 100 % estático: `npm run build` genera la carpeta /dist lista para
// subir a Netlify, Vercel, Cloudflare Pages, GitHub Pages, etc.
// Si ya tienes dominio, descomenta `site` para que las URLs canónicas sean correctas.
export default defineConfig({
  // site: 'https://tu-dominio.com',
});
