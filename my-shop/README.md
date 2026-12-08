# Boutique Storefront (zero monthly fee)

Static site + one free Cloudflare Worker. Edit `config.js` to rebrand: name, theme (`atelier`, `obsidian`, `botanical`, `editorial`), WhatsApp number, UPI ID, reviews, concierge copy. `links.html` reads the same file.

## Setup
1. `npm install && npm run vendor` (copies the QR encoder to `vendor/qrcode.js`; CSP forbids loading it from a CDN).
2. Put product photos in `images/` (use `images/name.jpg` in `products.json`) or use `https://` URLs.
3. Test locally: `npx serve .` (not file://, the catalog fetch needs http).
4. Deploy `dist/` (after `npm run build`) to Cloudflare Pages, Netlify or GitHub Pages.

## Google Sheet catalog
Columns (row 1): `id, name, category, price, description, image, instock, featured`. `id` is lowercase letters, digits, hyphens. `instock`/`featured`: yes or no.
- Publish the sheet as CSV (File > Share > Publish to web > CSV). Treat that URL as a secret.
- Lock editing: share the sheet with only the owner as Editor; everyone else none. Protect row 1 and the `id`/`price` columns (Data > Protect sheets and ranges).
- Worker: `npx wrangler deploy worker.js --name catalog`, then `wrangler secret put SHEET_CSV_URL` and set var `ALLOWED_ORIGIN` to your exact site origin (no trailing slash). Put the worker URL in `CONFIG.catalogApiUrl`. If the worker is not on `*.workers.dev`, add its host to `connect-src` in both HTML files.
- If the worker is down or empty, the site falls back to `products.json`.

## Security notes
- No `innerHTML` anywhere; all DOM is built with `createElement` and `textContent`. CSP is `script-src 'self'`, no inline scripts or styles, events are delegated.
- `CONFIG` and the catalog are deep-frozen. Totals are computed from the in-memory catalog, never from the DOM.
- The worker strips leading `= + - @`, requires `https://` images, finite non-negative prices, and answers only the configured origin. CORS stops other websites in browsers; it is not authentication, so the catalog is public data.
- Order reference `#ZY-XXXX` uses `crypto.getRandomValues`, appears in the UPI note (`tn`) and the WhatsApp message. Always match amount and reference in your bank app before dispatching: the site cannot confirm payment.
- No customer data touches any server of ours; the only hand-off is `wa.me` opened with `noopener,noreferrer`. No analytics are included.
- `npm run build` obfuscates JS without source maps. This raises the effort to copy the code; it is not a security boundary, so never put secrets in client files. Do not enable obfuscator self-defending or debug protection: they conflict with strict CSP.
- Add headers at your host too: `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `frame-ancestors 'none'` (cannot be set through a meta tag).
