# screens/

The landing page has a screens section that stays **out of the page** until
this folder holds real capturas of the app.

## How to add the three screens

1. Put the image files here, for example `home.webp`, `feed.webp`, `profile.webp`
   (PNG or WebP, phone-shaped, no watermark, Madrid — not the owner's prototype
   mock-ups and not another city).
2. Fill `screens.json` with the three entries. Use relative paths from the repo
   root:

```json
[
  {
    "src": "screens/home.webp",
    "alt_es": "Pantalla de inicio con los Up For de tres hombres",
    "alt_en": "Home screen with three men's Up For"
  },
  {
    "src": "screens/feed.webp",
    "alt_es": "El Feed con dos publicaciones",
    "alt_en": "The Feed with two posts"
  },
  {
    "src": "screens/profile.webp",
    "alt_es": "Un perfil con su Up For y su insignia de verificación",
    "alt_en": "A profile with its Up For and verification badge"
  }
]
```

3. Commit and push to `main`. The section appears with up to three screens and
disappears again if the list is empty.

`screens.json` is `[]` today, so the section is hidden.
