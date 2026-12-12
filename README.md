# fyk-site

Public site for Find Your King (FYK) — a dating app for gay men, launching in
Madrid. Spanish first, with an EN switch.

Static files. No build step. GitHub Pages serves this folder from `main`, so a
push to `main` is the deploy.

| Path | What it is |
| --- | --- |
| `index.html` | The landing page. Markup only — every sentence comes from `content/`. |
| `legal.html` | Privacy, terms and safety. Same shell, same dictionaries. |
| `content/es.json` | All Spanish copy. |
| `content/en.json` | All English copy. Same keys, same order. |
| `config.js` | **The only settings file**: app sign-up URL (`APP_URL`), launch date, launch city, contact email. |
| `app.js` | Language switch, rendering, sign-up form, screens loader. |
| `styles.css` | Dark theme, one ruby accent, mobile first. |
| `screens/` | Real app screenshots + `screens.json`. Empty means the section is hidden. |

## Before launch

1. Set `APP_URL` in `config.js` to the app's sign-up endpoint. Until then the
   button reads "Únete a la lista" / "Join the list" and opens an email to the
   founder — it never claims the address was saved.
2. Set `LAUNCH_DATE` in `config.js` (`YYYY-MM-DD`). Until then the launch block
   says "Otoño 2026 — Madrid primero".
3. Drop three real screens in `screens/` and list them in `screens/screens.json`
   (see `screens/README.md`).
4. Replace the draft privacy and terms text with reviewed copy.

## Checks

- Both dictionaries must have the same keys: `node scripts/check-content.mjs`.
- No analytics, no cookies, no third-party requests. Fonts are the system stack.
