import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist/client");
const oldAnchors = new Set([
  "/#agentes",
  "/en/#agentes",
  "/#para-quien",
  "/en/#para-quien",
]);
const failures = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(fullPath));
    else if (entry.isFile() && entry.name.endsWith(".html")) files.push(fullPath);
  }
  return files;
}

function decode(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

try {
  for (const file of await walk(root)) {
    const html = await readFile(file, "utf8");
    const relative = path.relative(root, file);
    const links = [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];

    for (const [, attributes] of links) {
      const href = attributes.match(/\bhref\s*=\s*(["'])(.*?)\1/i)?.[2];
      if (href && oldAnchors.has(decode(href))) {
        failures.push(`${relative}: old navigation href ${decode(href)}`);
      }
    }

    const footers = [...html.matchAll(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi)].map(([footer]) => footer);
    const siteFooters = footers.filter((footer) => /footer-inner|logo-lockup-light\.webp/i.test(footer));
    for (const footer of siteFooters) {
      const footerLinks = [...footer.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(([, attributes, inner]) => {
        const href = decode(attributes.match(/\bhref\s*=\s*(["'])(.*?)\1/i)?.[2] ?? "");
        const text = decode(inner.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
        return { href, text };
      });
      const hasLink = (href, text) => footerLinks.some((link) => link.href === href && link.text === text);
      const isEnglishPage = relative === "en" || relative.startsWith(`en${path.sep}`);
      const clientLoginText = isEnglishPage ? "Client login" : "Acceso de clientes";
      for (const required of [
        ["tel:+14074049495", "(407) 404-9495"],
        ["mailto:automateit@yourbizupgraded.com", "automateit@yourbizupgraded.com"],
        ["https://smarttap.yourbizupgraded.com/inicio", "Smart Tap"],
      ]) {
        if (!hasLink(...required)) failures.push(`${relative}: footer missing link ${required[0]} (“${required[1]}”)`);
      }
      if (!hasLink("/portal/login", clientLoginText)) {
        failures.push(`${relative}: footer missing link /portal/login (“${clientLoginText}”)`);
      }

      for (const { href, text } of footerLinks) {
        if (/^\/(?:automatizacion\/(?:hvac-orlando|plomeria-orlando))\/?$/i.test(href)) {
          failures.push(`${relative}: prohibited industry link in footer (${href})`);
        }
        if (/^(?:\/(?:en\/)?#(?:agentes|agents|para-quien|who-its-for)|\/(?:en\/)?#(?:como-funciona|how-it-works))$/i.test(href)
          || /^(?:agentes|agents|para quién|para quien|who it's for)$/i.test(text)) {
          failures.push(`${relative}: old footer link “${text}” (${href})`);
        }
      }

      if (/<h[1-6]\b[^>]*>\s*(?:Producto|Product)\s*<\/h[1-6]>/i.test(footer)) {
        failures.push(`${relative}: old footer heading “Producto”/“Product”`);
      }
    }
  }
} catch (error) {
  if (error?.code === "ENOENT") {
    console.error(`Missing ${root}; run the site build before this check.`);
    process.exit(2);
  }
  throw error;
}

if (failures.length) {
  console.error(`Navigation/footer check failed:\n${failures.map((failure) => `- ${failure}`).join("\n")}`);
  process.exit(1);
}

console.log("Navigation/footer check passed.");
