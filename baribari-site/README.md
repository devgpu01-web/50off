# Bari Bari website

Five pages: `index.html` (home), `menu.html`, `ambiance.html`, `reserve.html`, `contact.html`. Plain HTML, CSS and JavaScript, no build step. Open `index.html` (a local server such as VS Code Live Server is best).

## Adding your photos
No photos are included. Each photo slot is a coloured placeholder that shows its expected file name.
Drop a file with that exact name into `assets/images/` and it replaces the placeholder automatically:

- `hero-arch.webp`: big arch that opens as you scroll (portrait or square works best, min 1600 px wide)
- `dining-allday.webp`, `dining-brunch.webp`, `dining-dinner.webp`: the three mood tiles
- `gallery-1.webp` to `gallery-5.webp`: ambiance shapes (portrait, about 3:4). Click opens a lightbox.

Different names or formats: edit the `data-img` attribute in the page that uses it (hero and dining tiles in `index.html`, gallery in `ambiance.html`).

## Menu and prices
Edit `js/menu-data.js`. Each dish is `["Name", price, "note", true]`; `true` marks a Jain option.

## Colours and fonts
`:root` at the top of `css/styles.css`. Fonts: Instrument Serif and Inter Tight (Google Fonts link in `index.html`).

## Logo animation
`js/logo-data.js` holds the traced logo, one path per letter. Used by the preloader, hero and nav.

## Still to fill in
Opening hours (`contact.html`) and social links.

## Deploy
Upload the folder to Netlify, Vercel, GitHub Pages or any host.

## Features worth knowing
- Mobile: side drawer (menu button), bottom Call / Reserve / Map bar, nav hides while scrolling down.
- Menu page: sticky category tabs and a "Jain options only" switch (uses the `true` flag in `js/menu-data.js`).
- Credit line in the footer: edit the `credit` link in each page's footer.
