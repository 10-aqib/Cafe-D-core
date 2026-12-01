/**
 * Generates the layered sandwich ingredient images (transparent WebP).
 * Usage: node scripts/build-assets.js   (needs playwright + ffmpeg)
 * Sources are written to design-src/, final images to assets/img/layers/.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'design-src');
const OUT = path.join(ROOT, 'assets/img/layers');
fs.mkdirSync(SRC, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

// Deterministic random
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

// Crumbly fried texture: bumpy edge + diffuse-lit noise
const friedFilter = (id, seed, edge = 9, freq = 0.32) => `
<filter id="${id}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="${seed}" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="${edge}" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${seed + 11}" result="n2"/>
  <feDiffuseLighting in="n2" surfaceScale="1.7" diffuseConstant="1.18" lighting-color="#fff" result="l">
    <feDistantLight azimuth="235" elevation="62"/>
  </feDiffuseLighting>
  <feComposite in="l" in2="d" operator="in" result="lc"/>
  <feBlend in="d" in2="lc" mode="multiply" result="tex"/>
  <feComponentTransfer in="tex"><feFuncR type="linear" slope="1.18"/><feFuncG type="linear" slope="1.14"/><feFuncB type="linear" slope="1.05"/></feComponentTransfer>
</filter>`;

// Soft crumb / bread texture
const breadFilter = (id, seed, freq = 0.9, scale = 1.4) => `
<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${seed}" result="n"/>
  <feDiffuseLighting in="n" surfaceScale="${scale}" diffuseConstant="1.1" lighting-color="#fff" result="l">
    <feDistantLight azimuth="235" elevation="60"/>
  </feDiffuseLighting>
  <feComposite in="l" in2="SourceGraphic" operator="in" result="lc"/>
  <feBlend in="SourceGraphic" in2="lc" mode="multiply" result="t"/>
  <feComponentTransfer in="t"><feFuncR type="linear" slope="1.12"/><feFuncG type="linear" slope="1.1"/><feFuncB type="linear" slope="1.06"/></feComponentTransfer>
</filter>`;

/* ---------- Prawn (fried, crumbed) ---------- */
function prawn(seed) {
  const r = rng(seed);
  const cx = 82, cy = 76, R = 28;
  const segs = [31, 30, 28, 26, 23, 19, 14];
  const start = 200 + r() * 15, end = -25 - r() * 10;
  let circles = '';
  segs.forEach((rad, i) => {
    const a = ((start + (end - start) * (i / (segs.length - 1))) * Math.PI) / 180;
    const x = cx + R * Math.cos(a), y = cy - R * Math.sin(a);
    circles += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(rad * (0.95 + r() * 0.1)).toFixed(1)}"/>`;
  });
  const ea = (end * Math.PI) / 180;
  const tx = cx + R * Math.cos(ea) + 6, ty = cy - R * Math.sin(ea) + 4;
  const tail = `
    <g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${(10 + r() * 20).toFixed(0)}) scale(.62)">
      <path d="M0,0 C10,-4 22,-14 30,-26 C30,-12 32,-2 40,6 C30,8 22,12 12,22 C8,12 4,6 0,0Z" fill="url(#tail${seed})"/>
      <path d="M6,2 L28,-18 M8,4 L34,2 M6,6 L16,18" stroke="#8E2A10" stroke-width="1.4" stroke-opacity=".45" fill="none"/>
    </g>`;
  return svg(170, 150, `
  <defs>
    ${friedFilter('f' + seed, seed)}
    <radialGradient id="g${seed}" cx="38%" cy="30%" r="80%">
      <stop offset="0" stop-color="#FFD98A"/><stop offset=".35" stop-color="#F3AE45"/>
      <stop offset=".72" stop-color="#D47E24"/><stop offset="1" stop-color="#94480F"/>
    </radialGradient>
    <linearGradient id="tail${seed}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F59A4A"/><stop offset=".6" stop-color="#E0652A"/><stop offset="1" stop-color="#B8441A"/>
    </linearGradient>
  </defs>
  ${tail}
  <g fill="url(#g${seed})" filter="url(#f${seed})">${circles}</g>`);
}

/* ---------- Bottom bun (toasted cut face) ---------- */
const bunBottom = svg(600, 215, `
<defs>
  ${breadFilter('bt', 4, 0.75, 1.6)}
  ${breadFilter('bs', 9, 0.5, 1.2)}
  <linearGradient id="side" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#E6B068"/><stop offset=".55" stop-color="#C98839"/><stop offset="1" stop-color="#9C5D22"/>
  </linearGradient>
  <radialGradient id="top" cx="50%" cy="45%" r="62%">
    <stop offset="0" stop-color="#F7D58F"/><stop offset=".55" stop-color="#EDB75F"/>
    <stop offset=".85" stop-color="#D48A36"/><stop offset="1" stop-color="#A9601F"/>
  </radialGradient>
  <filter id="toast" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.018 0.05" numOctaves="3" seed="21"/>
    <feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.28  0 0 0 0 0.06  0 0 0 -2.4 1.35"/>
    <feComposite in2="SourceGraphic" operator="in"/>
  </filter>
</defs>
<path d="M8,78 C8,160 60,206 160,210 L440,210 C540,206 592,160 592,78 Z" fill="url(#side)" filter="url(#bs)"/>
<ellipse cx="300" cy="78" rx="292" ry="66" fill="url(#top)" filter="url(#bt)"/>
<ellipse cx="300" cy="78" rx="292" ry="66" fill="#000" filter="url(#toast)" opacity=".55"/>
<ellipse cx="300" cy="78" rx="291" ry="65" fill="none" stroke="#8A4A16" stroke-opacity=".35" stroke-width="3"/>
<ellipse cx="250" cy="62" rx="150" ry="22" fill="#fff" opacity=".12"/>`);

/* ---------- Spread (garlic mayo on bottom bun) ---------- */
const spread = svg(600, 140, `
<defs>
  <linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF0D7"/><stop offset="1" stop-color="#E4C48E"/></linearGradient>
</defs>
<path d="M40,60 C80,26 200,14 300,14 C410,14 520,26 560,58 C572,70 560,82 548,84 C546,104 534,112 528,90 C470,104 400,110 330,110 C320,126 306,132 300,110 C220,110 160,104 110,92 C104,112 90,116 88,90 C60,84 30,78 40,60Z" fill="url(#sp)"/>
<path d="M90,50 C170,30 260,26 330,28" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6" fill="none"/>`);

/* ---------- Sauce blob (top) ---------- */
const sauce = svg(380, 190, `
<defs>
  <linearGradient id="sa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBEF"/><stop offset=".6" stop-color="#F3E2BF"/><stop offset="1" stop-color="#D9BB86"/></linearGradient>
  <filter id="gl" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="5" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b"/>
    <feSpecularLighting in="b" surfaceScale="5" specularConstant=".9" specularExponent="22" lighting-color="#fff" result="s">
      <feDistantLight azimuth="225" elevation="48"/>
    </feSpecularLighting>
    <feComposite in="s" in2="d" operator="in" result="sc"/>
    <feComposite in="d" in2="sc" operator="arithmetic" k1="0" k2="1" k3=".7" k4="0"/>
  </filter>
</defs>
<path filter="url(#gl)" fill="url(#sa)" d="M40,96 C30,64 70,34 120,40 C140,14 200,8 230,30 C270,18 330,34 336,70 C362,80 362,112 334,120 C330,140 322,170 312,150 C306,130 290,128 270,130 C262,150 256,182 244,176 C236,166 238,140 220,134 C180,140 150,136 130,130 C122,150 116,166 106,160 C98,150 104,132 90,126 C60,126 30,120 40,96Z"/>`);

/* ---------- Sauce stream ---------- */
const stream = svg(48, 720, `
<defs><linearGradient id="st" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="#DCC290"/><stop offset=".35" stop-color="#FFFCF2"/><stop offset=".7" stop-color="#F2E0BB"/><stop offset="1" stop-color="#CFB27C"/>
</linearGradient></defs>
<path d="M10,0 L38,0 L36,640 C36,660 44,680 40,698 C36,716 12,716 8,698 C4,680 12,660 12,640 Z" fill="url(#st)"/>`);

/* ---------- Shredded lettuce ---------- */
function lettuce() {
  const r = rng(42);
  const cols = ['#D6EA9E', '#BFDD78', '#E8F3BF', '#A8CF5C', '#C9E38A', '#F1F7D6', '#94BF4C'];
  let paths = '';
  for (let i = 0; i < 260; i++) {
    const x = 14 + r() * 470, y = 46 + Math.pow(r(), 0.8) * 84;
    const len = 30 + r() * 60, ang = (r() - 0.5) * 1.4;
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len * 0.5;
    const mx = (x + x2) / 2 + (r() - 0.5) * 24, my = (y + y2) / 2 + (r() - 0.5) * 26;
    const w = (3 + r() * 5).toFixed(1);
    const c = cols[Math.floor(r() * cols.length)];
    if (i % 5 === 0) paths += `<path d="M${x.toFixed(1)},${(y + 4).toFixed(1)} Q${mx.toFixed(1)},${(my + 4).toFixed(1)} ${x2.toFixed(1)},${(y2 + 4).toFixed(1)}" stroke="#4F6E22" stroke-opacity=".28" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
    paths += `<path d="M${x.toFixed(1)},${y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  }
  return svg(580, 170, `<defs><filter id="cr"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#cr)">${paths}</g>`);
}

/* ---------- Pickle (green chilli / cucumber slice) ---------- */
function pickle(seed) {
  const r = rng(seed);
  let seeds = '';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.3;
    seeds += `<ellipse cx="${(60 + Math.cos(a) * 20).toFixed(1)}" cy="${(60 + Math.sin(a) * 20).toFixed(1)}" rx="4" ry="2.4" transform="rotate(${((a * 180) / Math.PI).toFixed(0)} ${(60 + Math.cos(a) * 20).toFixed(1)} ${(60 + Math.sin(a) * 20).toFixed(1)})" fill="#EEF0C2" opacity=".85"/>`;
  }
  return svg(120, 120, `
  <defs>${breadFilter('pt' + seed, seed, 0.5, 1)}
    <radialGradient id="pk${seed}" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#D9E39A"/><stop offset=".6" stop-color="#A8BC55"/><stop offset="1" stop-color="#6F8A2E"/></radialGradient></defs>
  <g transform="rotate(${(r() * 360).toFixed(0)} 60 60)">
    <ellipse cx="60" cy="60" rx="52" ry="50" fill="#4C6A1F"/>
    <ellipse cx="60" cy="60" rx="46" ry="44" fill="url(#pk${seed})" filter="url(#pt${seed})"/>
    ${seeds}
    <ellipse cx="48" cy="44" rx="18" ry="8" fill="#fff" opacity=".22"/>
  </g>`);
}

/* ---------- Top bun ---------- */
const bunTop = svg(600, 270, `
<defs>
  ${breadFilter('tb', 14, 0.7, 1.1)}
  <radialGradient id="dome" cx="40%" cy="22%" r="85%">
    <stop offset="0" stop-color="#F8CF85"/><stop offset=".3" stop-color="#E9A24B"/>
    <stop offset=".62" stop-color="#C7712A"/><stop offset=".9" stop-color="#94481A"/><stop offset="1" stop-color="#7A3812"/>
  </radialGradient>
  <linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3D9A6"/><stop offset="1" stop-color="#D9B176"/></linearGradient>
  <filter id="soft"><feGaussianBlur stdDeviation="10"/></filter>
</defs>
<path d="M14,222 C20,232 120,262 300,262 C480,262 580,232 586,222 C560,250 450,266 300,266 C150,266 40,250 14,222Z" fill="url(#under)"/>
<path d="M12,222 C6,96 140,16 300,12 C460,16 594,96 588,222 C560,246 450,258 300,258 C150,258 40,246 12,222Z" fill="url(#dome)" filter="url(#tb)"/>
<path d="M150,60 C230,40 330,38 420,58" stroke="#A65A1E" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>
<ellipse cx="225" cy="70" rx="130" ry="28" fill="#fff" opacity=".28" filter="url(#soft)" transform="rotate(-8 225 70)"/>
<ellipse cx="200" cy="62" rx="50" ry="9" fill="#fff" opacity=".35" filter="url(#soft)"/>`);

/* ---------- Basil leaf ---------- */
const leaf = svg(140, 90, `
<defs><linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7DBA55"/><stop offset=".6" stop-color="#4B8A33"/><stop offset="1" stop-color="#2D5E22"/></linearGradient></defs>
<path d="M6,46 C30,8 92,0 134,40 C96,84 34,86 6,46Z" fill="url(#lf)"/>
<path d="M8,46 C50,40 90,40 132,40" stroke="#B5DE95" stroke-opacity=".6" stroke-width="2" fill="none"/>
<path d="M40,44 L56,24 M60,42 L78,20 M82,41 L100,22 M44,46 L60,66 M66,44 L84,66 M90,42 L104,60" stroke="#B5DE95" stroke-opacity=".35" stroke-width="1.4" fill="none"/>`);

/* ---------- Onion rings (red onion) ---------- */
const onion = svg(200, 130, `
<g fill="none" stroke-linecap="round">
  <ellipse cx="70" cy="66" rx="54" ry="34" stroke="#A86AB4" stroke-width="12"/>
  <ellipse cx="70" cy="66" rx="54" ry="34" stroke="#EAD3EE" stroke-width="4"/>
  <ellipse cx="132" cy="62" rx="50" ry="32" stroke="#B57BC0" stroke-width="11" transform="rotate(-12 132 62)"/>
  <ellipse cx="132" cy="62" rx="50" ry="32" stroke="#F1DFF3" stroke-width="3.5" transform="rotate(-12 132 62)"/>
</g>`);

/* ---------- Plate ---------- */
const plate = svg(860, 220, `
<defs>
  <radialGradient id="pl" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#2E3850"/><stop offset=".8" stop-color="#1A2134"/><stop offset="1" stop-color="#0F1422"/></radialGradient>
  <radialGradient id="pi" cx="50%" cy="45%" r="55%"><stop offset="0" stop-color="#28324A"/><stop offset="1" stop-color="#171E30"/></radialGradient>
</defs>
<ellipse cx="430" cy="112" rx="420" ry="96" fill="url(#pl)"/>
<ellipse cx="430" cy="106" rx="312" ry="66" fill="url(#pi)"/>
<path d="M30,100 C120,40 740,40 830,100" stroke="#5A6886" stroke-opacity=".55" stroke-width="3" fill="none"/>`);

/* ---------- Crumbs ---------- */
function crumbs() {
  const r = rng(77);
  let s = '';
  for (let i = 0; i < 26; i++) {
    const x = 10 + r() * 280, y = 10 + r() * 60, k = 3 + r() * 6;
    s += `<path d="M${x},${y} l${k},-${k * 0.6} l${k * 0.8},${k} l-${k * 1.2},${k * 0.7}Z" fill="${['#E7A445', '#C77A28', '#F4C06A'][i % 3]}"/>`;
  }
  return svg(300, 80, s);
}

const assets = {
  'prawn-1': [prawn(3), 2],
  'prawn-2': [prawn(17), 2],
  'prawn-3': [prawn(29), 2],
  'bun-bottom': [bunBottom, 2],
  spread: [spread, 2],
  sauce: [sauce, 2],
  stream: [stream, 2],
  lettuce: [lettuce(), 2],
  'pickle-1': [pickle(5), 2],
  'pickle-2': [pickle(8), 2],
  'bun-top': [bunTop, 2],
  leaf: [leaf, 2],
  onion: [onion, 2],
  plate: [plate, 1.5],
  crumbs: [crumbs(), 2],
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [name, [markup, scale]] of Object.entries(assets)) {
    fs.writeFileSync(path.join(SRC, `${name}.svg`), markup);
    await page.setViewportSize({ width: 1800, height: 1500 });
    await page.setContent(`<html><body style="margin:0;background:transparent"><div id="w" style="display:inline-block;transform-origin:0 0;zoom:${scale}">${markup}</div></body></html>`);
    const png = path.join(SRC, `${name}.png`);
    await page.locator('#w svg').screenshot({ path: png, omitBackground: true });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-lossless', '0', '-q:v', '86', '-pix_fmt', 'yuva420p', path.join(OUT, `${name}.webp`)]);
    fs.unlinkSync(png);
    console.log('built', name);
  }
  await browser.close();
})();
