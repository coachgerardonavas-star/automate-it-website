import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import puppeteer from 'puppeteer';

const pixelId = '1488061776612654';
const pages = [
  'dist/client/diagnostico/index.html',
  'dist/client/en/diagnostic/index.html',
  'dist/client/privacy-policy/index.html',
  'dist/client/en/privacy-policy/index.html',
  'dist/client/index.html',
  'dist/client/en/index.html',
];
const html = new Map(await Promise.all(pages.map(async (path) => [path, await readFile(path, 'utf8')])));
for (const [path, source] of html) {
  assert(source.includes(pixelId), `${path}: Meta Pixel ID missing`);
  assert(source.includes('connect.facebook.net/en_US/fbevents.js'), `${path}: official library missing`);
  assert(/t\.async\s*=\s*(?:true|!0)/.test(source), `${path}: library is not async`);
  assert(source.includes("'set', 'autoConfig', false, META_PIXEL_ID"), `${path}: automatic advanced matching not disabled before init`);
  assert(source.includes("'init', META_PIXEL_ID)"), `${path}: init must not include user data`);
  assert(source.includes("'track', 'PageView')"), `${path}: PageView missing or parameterized`);
  assert(!/<script[^>]+src=["']https:\/\/connect\.facebook\.net\/[^"']+["'][^>]*>\s*<\/script>/i.test(source), `${path}: render blocking external script tag found`);
}
for (const path of ['dist/client/diagnostico/index.html', 'dist/client/en/diagnostic/index.html']) {
  const source = html.get(path);
  assert(/window\.fbq\?\.\([`'\"]track[`'\"]\s*,\s*[`'\"]Lead[`'\"]\)/.test(source), `${path}: Lead call missing`);
  assert(/window\.trackEvent\?\.\([`'\"]generate_lead[`'\"]/.test(source), `${path}: existing GA call missing`);
  assert(!/fbq\([^)]*(?:urgency|friction|email|phone|name)/i.test(source), `${path}: personal or lead data passed to fbq`);
}
for (const path of ['dist/client/index.html', 'dist/client/en/index.html']) {
  const source = html.get(path);
  assert(/window\.fbq\?\.\([`'\"]track[`'\"]\s*,\s*[`'\"]Contact[`'\"]\)/.test(source), `${path}: Contact call missing`);
  assert(source.includes('window.trackEvent?.("contact_whatsapp"'), `${path}: GA contact call missing`);
  assert(!/if\s*\(!window\.trackEvent\)\s*return/.test(source), `${path}: Contact gated by trackEvent`);
  assert(source.includes(path.includes('/en/') ? 'We use Google Analytics cookies and the Meta Pixel to measure visits and improve the site.' : 'Usamos cookies de Google Analytics y del píxel de Meta para medir visitas y mejorar el sitio.'), `${path}: cookie notice copy missing`);
}
const es = html.get('dist/client/privacy-policy/index.html');
const en = html.get('dist/client/en/privacy-policy/index.html');
for (const phrase of ['diciembre de 2026', 'Cookies y herramientas de medición', 'Cómo limitar o desactivar estas herramientas', 'Si escribes tu correo o tu teléfono en el formulario, el píxel de Meta los envía cifrados (hash) para medir y mostrar anuncios.', 'Si no quieres que el píxel de Meta envíe tu correo o tu teléfono cifrados']) assert(es.includes(phrase), `ES privacy missing: ${phrase}`);
for (const phrase of ['No mandamos al píxel de Meta el contenido de tus respuestas del formulario', 'No les enviamos el contenido de lo que escribes en el formulario', 'No usamos el contenido de tus respuestas del formulario para crear esos anuncios.']) assert(!es.includes(phrase), `ES privacy still has outdated claim: ${phrase}`);
for (const phrase of ['December 2026', 'Cookies and measurement tools', 'How to limit or turn these tools off', 'If you enter your email or phone number in the form, the Meta Pixel sends them hashed (encrypted) to measure activity and show ads.', 'If you do not want the Meta Pixel to send your email or phone number in hashed form']) assert(en.includes(phrase), `EN privacy missing: ${phrase}`);
for (const phrase of ['We do not send the Meta Pixel the content of your form answers', 'We do not send them the content of what you write in the form', 'We do not use the content of your form answers to build those ads.']) assert(!en.includes(phrase), `EN privacy still has outdated claim: ${phrase}`);
console.log('Meta Pixel, privacy copy, and cookie notice checks passed.');

let browser;
try {
  try {
    browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-crash-reporter', '--disable-breakpad', '--disable-dev-shm-usage', '--no-zygote'] });
  } catch (error) {
    console.log(`Headless check skipped: Chrome cannot launch in this sandbox (${error.message.split('\n')[0]}).`);
    process.exitCode = 0;
    process.exit();
  }
  const page = await browser.newPage();
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().includes('connect.facebook.net')) request.respond({ status: 200, contentType: 'application/javascript', body: '' });
    else request.continue();
  });
  await page.setContent(html.get('dist/client/index.html'), { waitUntil: 'load' });
  const queuedEvents = await page.evaluate(() => window.fbq?.queue?.map((args) => Array.from(args)) ?? null);
  assert(queuedEvents, 'headless: window.fbq queue was not installed');
  assert(queuedEvents.some((args) => args[0] === 'track' && args[1] === 'PageView'), 'headless: PageView was not queued');
  console.log('Headless check passed: window.fbq exists and PageView was queued.');
} finally {
  await browser?.close();
}
