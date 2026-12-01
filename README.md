# Cafe D — Built to Crunch

One-page website for **Cafe D, F-7 Markaz, Islamabad**. Its centrepiece is a scroll-driven
"sandwich build": the signature prawn bun kabab assembles layer by layer as you scroll
through the sections.

## Sections
1. **Built to Crunch** (hero, cream): the bun sits on a linen card next to a Faisal Mosque / Margalla Hills illustration
2. **Golden to Perfection** (navy): crumbed masala prawns fall onto the bun
3. **Sauced to Perfection** (orange): garlic mayo and imli pour from above
4. **Layered with Freshness** (mint): cabbage and pickles drop in
5. **Stacked to Finish** (deep navy): the top bun lands
6. **Story** (cream): premium menu stamp and photo cards
7. **Final — Built to Crunch** (navy): the sandwich is served on a plate
8. Menu with category filter, Visit (map, hours, WhatsApp reservation form) and footer

## Run locally
It is a static site, so any local server will do:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Structure
```
index.html
css/style.css
js/main.js               # Lenis smooth scroll, GSAP ScrollTrigger timeline, snapping, UI
assets/vendor/           # gsap 3.12.5, ScrollTrigger, lenis 1.1.13 (vendored, no CDN needed)
assets/img/food/         # photographic ingredient cut-outs (transparent WebP) + scene photos
assets/img/              # menu photos (Unsplash), Faisal Mosque photo, favicon
```

## Image credits
- Faisal Mosque photo: Kabeer Khusroo, Wikimedia Commons, CC BY-SA 3.0 (edited: contrast/saturation). Credited in the footer.
- Menu photos: Unsplash.
- Ingredient cut-outs and the linen, bowl and sandwich scenes were generated with SDXL-Turbo (Stability AI Community License) and background-removed with rembg.

## Before going live
- Set the real phone and WhatsApp numbers in the `CONTACT` object at the top of `js/main.js`, and replace `923000000000` / `+92 300 0000000` in `index.html`.
- Check the address, hours and prices in `index.html`.
- Add the social links in the footer.
