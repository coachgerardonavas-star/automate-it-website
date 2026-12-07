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

    const hasSiteNavOrFooter = /logo-lockup-light\.webp|class=["'][^"']*\bsite-nav\b|\bfooter-inner\b/i.test(html);
    if (!hasSiteNavOrFooter) continue;

    for (const [, attributes, inner] of links) {
      const href = decode(attributes.match(/\bhref\s*=\s*(["'])(.*?)\1/i)?.[2] ?? "");
      const text = decode(inner.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
      if (/^(agentes|agents)$/i.test(text)) failures.push(`${relative}: old menu/footer link “${text}” (${href})`);
      if (/^(acceso de clientes|client login)$/i.test(text)) failures.push(`${relative}: old client login link`);
    }

    if (/<h[1-6]\b[^>]*>\s*(?:Producto|Product)\s*<\/h[1-6]>/i.test(html)) {
      failures.push(`${relative}: old footer heading “Producto”/“Product”`);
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
