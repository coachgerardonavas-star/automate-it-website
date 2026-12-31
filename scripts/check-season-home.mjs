/** Check the rendered Spanish home, including both conditional decoration loaders. */
export function checkSeasonHome(html) {
  const header = html.search(/<header\b[^>]*class="[^"]*\bsite-nav\b/);
  const before = header < 0 ? "" : html.slice(0, header);
  for (const marker of ['data-season-ribbon', 'data-season-ribbon-navidad', '/assets/smart-tap/fall/otono-decor.js', '/assets/smart-tap/navidad/navidad-decor.js']) {
    if (!before.includes(marker)) throw new Error(`Spanish home missing ${marker} before its header`);
  }
}
