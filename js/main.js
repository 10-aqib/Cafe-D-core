/* Cafe D — scroll-built sandwich + site interactions */
(() => {
  'use strict';

  // Edit contact details here; links marked data-contact are updated automatically.
  const CONTACT = {
    phoneDisplay: '+92 300 0000000',
    phoneTel: '+923000000000',
    whatsapp: '923000000000',
  };

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Contact links ---------- */
  $$('[data-contact="phone"]').forEach((a) => {
    a.href = `tel:${CONTACT.phoneTel}`;
    if (a.textContent.trim().startsWith('+')) a.textContent = CONTACT.phoneDisplay;
  });
  $$('[data-contact="wa"]').forEach((a) => (a.href = `https://wa.me/${CONTACT.whatsapp}`));
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Smooth scroll ---------- */
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (!reduceMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const scrollToEl = (el) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.4 });
    else el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  /* ---------- Nav, mobile menu, dropdown ---------- */
  const body = document.body;
  const burger = $('.nav__burger');
  const mobileMenu = $('.mobile-menu');
  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    mobileMenu.setAttribute('aria-hidden', !open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  burger.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));

  const drop = $('.nav__drop');
  const dropBtn = $('.nav__drop-btn');
  dropBtn.addEventListener('click', () => {
    const open = !drop.classList.contains('is-open');
    drop.classList.toggle('is-open', open);
    dropBtn.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', (e) => {
    if (!drop.contains(e.target)) { drop.classList.remove('is-open'); dropBtn.setAttribute('aria-expanded', false); }
  });

  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      drop.classList.remove('is-open');
      scrollToEl(target);
    });
  });

  /* ---------- Chat ---------- */
  const chat = $('.chat');
  const panel = $('.chat-panel');
  chat.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    chat.setAttribute('aria-expanded', !panel.hidden);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { panel.hidden = true; chat.setAttribute('aria-expanded', false); setMenu(false); }
  });

  /* ---------- Build the prawn layer ---------- */
  // [left %, top %, rotation, mirrored, variant]
  const PRAWNS = [
    [8, 33, 80, false, 2], [26, 31, -95, true, 1], [44, 30, 100, false, 3], [61, 32, -80, true, 2],
    [-1, 40, -70, true, 3], [16, 41, 95, false, 1], [34, 39, -100, true, 2], [52, 40, 75, false, 1], [69, 41, -85, true, 3],
    [3, 49, 105, false, 1], [22, 51, -75, true, 3], [41, 51, 85, false, 2], [60, 50, -105, true, 1], [76, 47, 70, false, 2],
  ];
  const prawnWrap = $('.prawns');
  const prawnEls = PRAWNS.map(([l, t, , , v]) => {
    const img = new Image();
    img.src = `assets/img/layers/prawn-${v}.webp`;
    img.alt = '';
    img.className = 'prawn';
    img.style.left = `${l}%`;
    img.style.top = `${t}%`;
    prawnWrap.appendChild(img);
    return img;
  });

  /* ---------- Scroll timeline ---------- */
  const sandwich = $('.sandwich');
  const sections = $$('.build > .sec');
  const units = sections.length - 1;
  const vh = () => window.innerHeight;
  const isMobile = () => window.innerWidth <= 860;

  // Hero position: the bun sits on the right-hand linen card
  const heroX = () => (isMobile() ? 0 : window.innerWidth * 0.395);
  const heroY = () => {
    if (isMobile()) return 0;
    const h = sandwich.offsetWidth * (520 / 600);
    return vh() * 0.49 - (vh() * 0.52 + (0.79 - 0.5) * h * 0.62);
  };

  gsap.set(sandwich, { xPercent: -50, yPercent: -50 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '#build',
      start: 'top top',
      end: 'bottom bottom',
      scrub: reduceMotion ? true : 0.8,
      invalidateOnRefresh: true,
    },
  });

  // Unit 0 — hero → golden: bun moves in, prawns rain down
  tl.fromTo(sandwich,
    { x: heroX, y: heroY, scale: () => (isMobile() ? 0.9 : 0.62), rotation: -9 },
    { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.8, ease: 'power2.inOut' }, 0);
  tl.to('.hero__cards', { yPercent: -10, duration: 1 }, 0);
  tl.fromTo('.spread', { opacity: 0, scaleX: 0.6 }, { opacity: 1, scaleX: 1, duration: 0.15 }, 0.5);
  prawnEls.forEach((el, i) => {
    const [, , rot, flip] = PRAWNS[i];
    gsap.set(el, { scaleX: flip ? -1 : 1 });
    tl.fromTo(el,
      { y: () => -vh() * 1.25, rotation: rot - 50 },
      { y: 0, rotation: rot, duration: 0.34, ease: 'power2.in' }, 0.44 + i * 0.016);
  });
  tl.fromTo('.crumbs--l', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.12 }, 0.86);
  tl.fromTo('.crumbs--r', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.12 }, 0.88);

  // Unit 1 — golden → sauced: sauce pours
  tl.fromTo('.stream-wrap', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.25 }, 1.2);
  tl.fromTo('.sauce', { opacity: 0, scale: 0.15 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power1.out' }, 1.38);
  tl.to('.stream-wrap', { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.25 }, 1.72);

  // Unit 2 — sauced → fresh: lettuce + pickles
  tl.fromTo('.lettuce', { opacity: 1, y: () => -vh() * 1.15 }, { y: 0, duration: 0.42, ease: 'power2.in' }, 2.34);
  $$('.pickle').forEach((p, i) => {
    tl.fromTo(p, { opacity: 1, y: () => -vh() * 1.2, rotation: -120 + i * 60 }, { y: 0, rotation: i * 25, duration: 0.4, ease: 'power2.in' }, 2.48 + i * 0.07);
  });

  // Unit 3 — fresh → stacked: top bun
  tl.fromTo('.bun-top', { opacity: 1, y: () => -vh() * 1.1, rotation: -6 }, { y: 0, rotation: 0, duration: 0.55, ease: 'power2.in' }, 3.3);
  tl.fromTo(sandwich, { scaleY: 1 }, { scaleY: 0.97, duration: 0.05, yoyo: true, repeat: 1 }, 3.85);

  // Unit 4 — stacked → story
  tl.to(sandwich, { scale: () => (isMobile() ? 0.8 : 0.82), y: () => (isMobile() ? vh() * 0.04 : -vh() * 0.06), duration: 0.6, ease: 'power1.inOut' }, 4.25);

  // Unit 5 — story → final: plate slides in
  tl.to(sandwich, { scale: 1, y: () => vh() * 0.02, duration: 0.6, ease: 'power1.inOut' }, 5.25);
  tl.fromTo('.plate', { opacity: 0, y: () => vh() * 0.25 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, 5.3);
  tl.to('.crumbs', { opacity: 0, duration: 0.2 }, 5.3);

  // Floating leaves
  $$('.leaf').forEach((leaf, i) => {
    tl.fromTo(leaf,
      { y: () => vh() * (0.25 + i * 0.08), rotation: -30 + i * 40 },
      { y: () => -vh() * (0.5 + i * 0.12), rotation: 60 + i * 50, duration: units }, 0);
  });
  tl.fromTo('.leaf', { opacity: 0 }, { opacity: 0.95, duration: 0.3 }, 0.65);
  tl.to('.leaf', { opacity: 0, duration: 0.3 }, 4.2);
  tl.to('.leaf', { opacity: 0.9, duration: 0.3 }, 5.4);
  tl.set({}, {}, units); // keep timeline length exact

  /* ---------- Section reveals, nav theme, dots ---------- */
  const nav = $('.nav');
  const dots = $('.dots');
  const dotEls = $$('span', dots);

  sections.forEach((sec, i) => {
    ScrollTrigger.create({ trigger: sec, start: 'top 65%', end: 'bottom 35%', toggleClass: { targets: sec, className: 'is-in' } });
    ScrollTrigger.create({
      trigger: sec, start: 'top center', end: 'bottom center',
      onToggle: (s) => {
        if (!s.isActive) return;
        dotEls.forEach((d, k) => d.classList.toggle('is-active', k === i));
        dots.dataset.theme = sec.dataset.theme;
      },
    });
  });

  $$('[data-theme]').forEach((el) => {
    if (el === nav || el === dots) return;
    ScrollTrigger.create({
      trigger: el, start: 'top 40px', end: 'bottom 40px',
      onToggle: (s) => { if (s.isActive) nav.dataset.theme = el.dataset.theme; },
    });
  });

  ScrollTrigger.create({
    trigger: '#menu', start: 'top 85%',
    onEnter: () => dots.classList.add('is-hidden'),
    onLeaveBack: () => dots.classList.remove('is-hidden'),
  });

  /* ---------- Snap to sections inside the build ---------- */
  if (lenis) {
    let timer;
    let snapping = false;
    lenis.on('scroll', () => {
      if (snapping) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const y = window.scrollY;
        const tops = sections.map((s) => s.offsetTop + $('#build').offsetTop);
        const last = tops[tops.length - 1];
        if (y < -2 || y > last + 4) return;
        const nearest = tops.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
        if (Math.abs(nearest - y) < 3) return;
        snapping = true;
        lenis.scrollTo(nearest, { duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 3), onComplete: () => (snapping = false) });
        setTimeout(() => (snapping = false), 1200);
      }, 160);
    });
  }

  /* ---------- Menu filter ---------- */
  const tabs = $$('.tab');
  const dishes = $$('.dish');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => { t.classList.toggle('is-active', t === tab); t.setAttribute('aria-selected', t === tab); });
      const f = tab.dataset.filter;
      dishes.forEach((d) => d.classList.toggle('is-hidden', f !== 'all' && d.dataset.cat !== f));
      ScrollTrigger.refresh();
    });
  });

  gsap.utils.toArray('.dish').forEach((d, i) => {
    gsap.from(d, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', delay: (i % 4) * 0.08, scrollTrigger: { trigger: d, start: 'top 90%', once: true } });
  });

  /* ---------- Reservation → WhatsApp ---------- */
  const form = $('#reserve');
  const msg = $('.reserve__msg', form);
  const dateInput = form.elements.date;
  const today = new Date();
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = iso(today);
  dateInput.value = iso(today);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    [...form.elements].forEach((el) => {
      if (!el.name) return;
      const valid = el.checkValidity();
      el.classList.toggle('is-invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { msg.textContent = 'Please fill in all fields with a valid Pakistani mobile number.'; return; }
    const d = Object.fromEntries(new FormData(form));
    const text = `Assalam-o-Alaikum Cafe D! I'd like to reserve a table.\nName: ${d.name}\nPhone: ${d.phone}\nDate: ${d.date}\nTime: ${d.time}\nGuests: ${d.guests}`;
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    msg.textContent = 'Opening WhatsApp… we will confirm your table shortly. JazakAllah!';
    form.reset();
    dateInput.value = iso(today);
  });

  /* ---------- Refresh once images are in ---------- */
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
