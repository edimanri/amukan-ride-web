# Reglas Editoriales y Técnicas — ciclismourbano.cl (Amukan Ride)

## 1. Entorno y Compilación
- **Copia principal (edición y Git):** `g:\Mi unidad\Emprendimiento\EdiURbanride canal\Website\amukan-ride-web`
- **Copia de compilación (fuera de Drive, con `node_modules`):** `C:\Users\Edison\Proyectos\amukan-ride-web`
- Nunca instalar `node_modules` ni ejecutar `astro build` dentro de Google Drive. Sincronizar con `robocopy ... /MIR /XD .git node_modules dist .astro /XF desktop.ini` hacia la copia local y compilar ahí.
- Todas las rutas internas deben terminar en `/` (`trailingSlash: 'always'`). Cada página debe tener `<title>` y `<meta name="description">` únicos y URL canónica limpia.

## 2. Estándar Editorial y Captura de Newsletter Estilo Substack (Obligatorio en todo Post)
- **Voz:** Edison Manríquez (Ingeniero Civil Mecánico, fundador de Amukan Ride). Tono directo, pragmático, datos verificables y **cero emojis** en títulos o cuerpo.
- **Prohibición estricta del guion largo (`—`):** Nunca usar la raya o guion largo `"—"` en artículos del blog, títulos, metadatos ni componentes web (se asocia a redacción artificial con IA). Usar siempre guion corto `"-"`, dos puntos, comas o paréntesis según corresponda.
- **Doble captura de Newsletter Brevo (`Newsletter Blog ciclismourbano.cl`):**
  1. **Tras el primer párrafo gancho (`variant="inline"`):**
     - En artículos `.mdx`, importar `NewsletterSubstack` desde `../../../components/NewsletterSubstack.astro` e insertar `<NewsletterSubstack variant="inline" slug="<slug-del-post>" />` inmediatamente después del primer párrafo de enganche.
     - En artículos `.md` planos (o creados desde Keystatic), `src/pages/blog/[slug].astro` inyecta automáticamente la misma barra tras el primer párrafo si no detecta `[data-newsletter-inline]`.
  2. **Al cierre del artículo (`variant="footer"`):**
     - `src/pages/blog/[slug].astro` renderiza automáticamente `<NewsletterSubstack variant="footer" slug={cleanSlug} />` al pie de todos los artículos presentes y futuros.
- **Endpoint oficial Brevo del Newsletter:** centralizado exclusivamente en `src/components/NewsletterSubstack.astro` (Lista `#11`: `Newsletter Blog ciclismourbano.cl`).

## 3. Desarrollo Local Astro
Para levantar servidor de desarrollo en la copia de compilación:
```
astro dev --background
```
Documentación oficial de Astro: https://docs.astro.build
