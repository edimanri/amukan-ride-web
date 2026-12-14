import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// Dominio primario unico (debe coincidir con el dominio primario en Vercel > Domains).
const SITE = 'https://www.ciclismourbano.cl';

// Paginas apagadas temporalmente (sin enlace en el menu): fuera del sitemap y con noindex.
// Para reactivarlas: quitar de esta lista y quitar `noindex` en la pagina.
const HIDDEN_PAGES = ['/academia/', '/corporativo/'];

export default defineConfig({
  site: SITE,
  // Formato unico de URL: siempre con barra final (/blog/, /rutas/el-toyo/).
  // Vercel redirige /ruta -> /ruta/ via vercel.json ("trailingSlash": true).
  trailingSlash: 'always',
  build: {
    format: 'directory'
  },
  integrations: [
    tailwind(),
    react(),
    sitemap({
      filter: (page) => !HIDDEN_PAGES.some((p) => page === SITE + p)
    })
  ]
});
