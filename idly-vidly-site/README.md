# Idly Vidly website

Open `index.html` in a browser. No build step needed.

```
index.html        page structure (Home, Menu, Branches, About, Contact sections)
css/style.css     all styling; colours, fonts and spacing are variables in :root
js/main.js        preloader, page navigation, menu data, animations, form
images/           logo.png, favicon.png and the 16 dish photos
```

## Common edits
- **Menu items and prices:** edit the `M` array at the top of `js/main.js`.
- **Dish photos:** replace files in `images/` (keep the same names) or edit the `IM` list.
- **Colours:** change the variables at the top of `css/style.css` (`--g`, `--red`, `--ye`, `--gd`).
- **Phone, address, hours:** search for `88669 61888` and `Megha House` in `index.html`.
- **Add a branch:** copy the "Main branch" card in the Branches section of `index.html`.
- **Contact form:** currently shows a success message only. Connect it to Formspree or your backend in `js/main.js`.

Pages use hash links (`#menu`, `#about`...), so it works on any static host (Netlify, GitHub Pages, Vercel, or shared hosting) by uploading the folder.
