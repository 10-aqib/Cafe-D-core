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

  /* ---------- Shrimp layer (individual pieces, as in the video) ---------- */
  // [left %, top %, rotation, mirrored, variant]
  const SHRIMP = [
    [4, 35, -10, false, 1], [26, 33, 12, true, 2], [48, 34, -6, false, 3], [68, 36, 15, true, 4],
    [-4, 46, 8, true, 5], [17, 48, -12, false, 6], [39, 49, 6, true, 7], [60, 48, -8, false, 8], [77, 45, 12, true, 1],
  ];
  const fillShrimp = (wrap) => SHRIMP.map(([l, t, rot, flip, v]) => {
    const img = new Image();
    img.src = `assets/img/food/shrimp-${v}.webp`;
    img.alt = '';
    img.className = 'shrimp';
    img.style.left = `${l}%`;
    img.style.top = `${t}%`;
    img.style.transform = `rotate(${rot}deg) scaleX(${flip ? -1 : 1})`;
    wrap.appendChild(img);
    return img;
  });
  const shrimpEls = fillShrimp($('.sandwich .shrimps'));
  fillShrimp($('.final__sandwich .shrimps'));

  /* ---------- Scroll timeline ---------- */
  const sandwich = $('.sandwich');
  const sections = $$('.build > .sec');
  const allSecs = $$('.sec');
  const units = sections.length - 1;
  const vh = () => window.innerHeight;
  const isMobile = () => window.innerWidth <= 860;

  // Hero: the bottom roll rests on the right-hand linen card
  const HERO_SCALE = () => (isMobile() ? 0.9 : 0.82);
  const heroX = () => {
    if (isMobile()) return 0;
    const card = $('.card--linen').getBoundingClientRect();
    return card.left + card.width * 0.55 - window.innerWidth / 2;
  };
  const heroY = () => {
    if (isMobile()) return 0;
    const card = $('.card--linen').getBoundingClientRect();
    const rb = $('.sandwich .roll-bottom');
    const rollCenter = (rb.offsetTop + rb.offsetHeight / 2 - sandwich.offsetHeight / 2) * HERO_SCALE();
    return card.top + window.scrollY + card.height * 0.58 - sandwich.offsetTop - rollCenter;
  };

  gsap.set(sandwich, { xPercent: -50, yPercent: -50 });
  gsap.set('.sandwich .shrimp', { opacity: 0 });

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

  // 0 → 1  hero → golden: roll slides in, shrimp drop on it
  tl.fromTo(sandwich,
    { x: heroX, y: heroY, scale: HERO_SCALE, rotation: -7 },
    { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.75, ease: 'power2.inOut' }, 0);
  tl.to('.hero__cards', { yPercent: -12, duration: 1 }, 0);
  shrimpEls.forEach((el, i) => {
    const [, , rot, flip] = SHRIMP[i];
    gsap.set(el, { scaleX: flip ? -1 : 1, rotation: rot });
    tl.fromTo(el,
      { opacity: 1, y: () => -vh() * (1.15 + (i % 3) * 0.12), rotation: rot - 70 + i * 15 },
      { y: 0, rotation: rot, duration: 0.34, ease: 'power2.in' }, 0.48 + i * 0.022);
  });
  tl.fromTo('.crumbs--l', { opacity: 0, x: 50, y: -10 }, { opacity: 1, x: 0, y: 0, duration: 0.1 }, 0.88);
  tl.fromTo('.crumbs--r', { opacity: 0, x: -50, y: -10 }, { opacity: 1, x: 0, y: 0, duration: 0.1 }, 0.9);

  // 1 → 2  golden → sauced: sauce pours from above
  tl.fromTo('.pour-wrap', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.25 }, 1.15);
  tl.fromTo('.sandwich .sauce', { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power1.out' }, 1.33);
  tl.to('.pour-wrap', { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.25 }, 1.7);

  // 2 → 3  sauced → fresh: lettuce + pickles
  tl.fromTo('.sandwich .lettuce', { opacity: 1, y: () => -vh() * 1.15 }, { y: 0, duration: 0.42, ease: 'power2.in' }, 2.32);
  $$('.sandwich .pickle').forEach((p, i) => {
    tl.fromTo(p, { opacity: 1, y: () => -vh() * 1.2, rotation: -140 + i * 80 }, { y: 0, rotation: -12 + i * 20, duration: 0.4, ease: 'power2.in' }, 2.5 + i * 0.08);
  });

  // 3 → 4  fresh → stacked: top bun lands
  tl.fromTo('.sandwich .bun-top', { opacity: 1, y: () => -vh() * 1.1, rotation: -5 }, { y: 0, rotation: 0, duration: 0.55, ease: 'power2.in' }, 3.3);

  // Floating basil leaves
  $$('.leaf').forEach((leaf, i) => {
    tl.fromTo(leaf,
      { y: () => vh() * (0.3 + i * 0.08), rotation: -30 + i * 40 },
      { y: () => -vh() * (0.4 + i * 0.12), rotation: 60 + i * 50, duration: units }, 0);
  });
  tl.fromTo('.leaf', { opacity: 0 }, { opacity: 0.95, duration: 0.25 }, 0.7);
  tl.set({}, {}, units);

  // Final section: plated sandwich rises in
  gsap.fromTo('.final__dish', { y: () => vh() * 0.22, scale: 0.88 }, {
    y: 0, scale: 1, ease: 'none',
    scrollTrigger: { trigger: '#final', start: 'top bottom', end: 'top top', scrub: reduceMotion ? true : 0.8, invalidateOnRefresh: true },
  });
  gsap.fromTo('.story__side .photo', { y: () => vh() * 0.12 }, {
    y: () => -vh() * 0.06, ease: 'none', stagger: 0.1,
    scrollTrigger: { trigger: '#story', start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
  });

  /* ---------- Section reveals, nav theme, dots ---------- */
  const nav = $('.nav');
  const dots = $('.dots');
  const dotEls = $$('span', dots);

  allSecs.forEach((sec) => {
    ScrollTrigger.create({ trigger: sec, start: 'top 65%', end: 'bottom 35%', toggleClass: { targets: sec, className: 'is-in' } });
    if (sec.dataset.index === undefined) return;
    const i = +sec.dataset.index;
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
        const tops = allSecs.map((s) => s.getBoundingClientRect().top + window.scrollY);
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
