import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Dominio primario unico (debe coincidir con el dominio primario en Vercel > Domains).
const SITE = 'https://www.ciclismourbano.cl';

// Paginas apagadas temporalmente (sin enlace en el menu): fuera del sitemap y con noindex.
// Academia ya esta activa; solo Corporativo permanece oculto hasta su lanzamiento.
const HIDDEN_PAGES = ['/corporativo/'];

export default defineConfig({
  site: SITE,
  // Formato unico de URL: siempre con barra final (/blog/, /sobre-mi/, /academia/).
  // Vercel redirige /ruta -> /ruta/ via vercel.json ("trailingSlash": true).
  trailingSlash: 'always',
  build: {
    format: 'directory'
  },
  integrations: [
    tailwind(),
    react(),
    mdx(),
    sitemap({
      filter: (page) => !HIDDEN_PAGES.some((p) => page === SITE + p)
    })
  ]
});
