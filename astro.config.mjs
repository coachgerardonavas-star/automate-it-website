import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import markdoc from "@astrojs/markdoc";
import keystatic from "@keystatic/astro";
import sitemap from "@astrojs/sitemap";
import cloudflare from "@astrojs/cloudflare";

// Páginas con noindex que igual salían en el sitemap. El portal, el demo y
// pulso ya se excluyen abajo por prefijo.
const SITEMAP_NOINDEX = new Set([
  "/gracias",
  "/error",
  "/en/thanks",
  "/en/error",
  "/consultoria",
  "/acuerdo-colaboracion",
]);

function sitemapPath(page) {
  const path = new URL(page).pathname;
  if (path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

/** lastmod solo donde hay fecha real en el frontmatter (artículos y el índice). */
function blogLastmodByPath() {
  const dir = join(process.cwd(), "src/content/blog");
  const byPath = new Map();
  let newestEs = "";
  let newestEn = "";
  for (const file of readdirSync(dir)) {
    if (!/\.mdx?$/.test(file)) continue;
    const raw = readFileSync(join(dir, file), "utf8");
    const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
    if (/^draft:\s*true\s*$/m.test(fm)) continue;
    const pub = fm.match(/^pubDate:\s*(\d{4}-\d{2}-\d{2})/m)?.[1];
    if (!pub) continue;
    const modified = fm.match(/^dateModified:\s*(\d{4}-\d{2}-\d{2})/m)?.[1] ?? pub;
    const lang = fm.match(/^lang:\s*([a-z]+)/m)?.[1] ?? "es";
    const slug = file.replace(/\.mdx?$/, "");
    const path = lang === "en" ? `/en/blog/${slug}/` : `/blog/${slug}/`;
    byPath.set(path, modified);
    if (lang === "en") {
      if (modified > newestEn) newestEn = modified;
    } else if (modified > newestEs) newestEs = modified;
  }
  if (newestEs) byPath.set("/blog/", newestEs);
  if (newestEn) byPath.set("/en/blog/", newestEn);
  return byPath;
}

const blogLastmod = blogLastmodByPath();

export default defineConfig({
  site: "https://yourbizupgraded.com",
  output: "static",
  adapter: cloudflare({
    imageService: "passthrough",
    prerenderEnvironment: "node",
  }),
  session: false,
  integrations: [
    react(),
    markdoc(),
    keystatic(),
    sitemap({
      // El portal es privado: no entra al sitemap. Hoy tampoco entraría por ser
      // SSR, pero dejarlo explícito evita que un cambio de `prerender` lo cuele.
      // Las páginas noindex (gracias, error, consultoría, acuerdo) tampoco:
      // pedir que se indexen y a la vez marcarlas noindex se contradice.
      filter: (page) => {
        const path = sitemapPath(page);
        if (
          path.includes("/keystatic") ||
          path.includes("/demo") ||
          path.includes("/portal") ||
          path.includes("/pulso") ||
          path.startsWith("/r/") ||
          path.includes("/r/")
        ) {
          return false;
        }
        const bare = path === "/" ? "/" : path.replace(/\/$/, "");
        return !SITEMAP_NOINDEX.has(bare);
      },
      serialize(item) {
        const lastmod = blogLastmod.get(sitemapPath(item.url));
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
  ],
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  // Legal pages moved to canonical /privacy-policy and /terms URLs.
  // Old paths 301-redirect so existing links and SEO equity are preserved.
  redirects: {
    "/privacidad": "/privacy-policy/",
    "/terminos": "/terms/",
    "/en/privacy": "/en/privacy-policy/",
    // `/empresas` publicaba "La Memoria Operativa". Se retiró el 20-sep-2026
    // por decisión del CEO: el Manual de Pricing §5 la define como catálogo
    // cerrado y el Perfil de Cliente Ideal §7 dice que su canal es LinkedIn y
    // referidos, nunca la web. Se redirige en vez de borrarla a secas para que
    // quien tenga el enlace guardado llegue a algún lado y no a un error.
    "/empresas": "/",
    // La "Radiografía de tu Operación" por $1 se retiró el 25-oct-2026 por
    // decisión del CEO (nunca tuvo cobros; su Payment Link quedó desactivado en
    // Stripe). Quien tenga guardado el enlace de /ia llega al diagnóstico
    // gratis, que es la puerta vigente. Sus términos (archivados fuera del
    // repo) se redirigen a los términos generales.
    "/ia": "/diagnostico/",
    "/terminos-consulta": "/terms/",
    // Slugs del blog renombrados el 18-nov-2026 al quitar el posicionamiento
    // de agentes de voz. 301 para conservar enlaces y SEO.
    "/blog/5-senales-de-que-necesitas-un-agente-inbound": "/blog/5-senales-de-que-tu-negocio-depende-demasiado-de-ti/",
    "/blog/cuanto-te-cuesta-cada-llamada-perdida": "/blog/cuanto-te-cuesta-que-el-cliente-llame-para-preguntar/",
    "/blog/labor-day-2026-llamadas-fines-semana-negocios-servicios-florida": "/blog/labor-day-2026-negocio-que-descansa-contigo-orlando/",
    "/blog/recepcionista-vs-automatizacion-costo-real-florida-2026": "/blog/antes-de-contratar-que-revisar-en-tu-operacion/",
  },
});
