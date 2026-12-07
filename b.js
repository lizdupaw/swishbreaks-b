/* Swish Breaks — Option B homepage interactions */
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* scroll reveals */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal, .reveal-line, .bband__line').forEach((el) => io.observe(el));
  } else $$('.reveal, .reveal-line, .bband__line').forEach((el) => el.classList.add('is-in'));

  /* nav (from Option A): solid on scroll, hides while scrolling down, letter-roll hover, active section */
  const nav = document.querySelector('[data-nav]');
  let lastY = scrollY;
  const onNavScroll = () => {
    const y = scrollY;
    nav.classList.toggle('is-scrolled', y > 20);
    nav.classList.toggle('is-hidden', y > lastY && y > 400 && !nav.classList.contains('is-open'));
    lastY = y;
  };
  addEventListener('scroll', onNavScroll, { passive: true }); onNavScroll();
  const burger = document.querySelector('[data-burger]');
  burger.addEventListener('click', () => { const open = nav.classList.toggle('is-open'); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); });
  $$('.nav__links a').forEach((a) => a.addEventListener('click', () => { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }));
  $$('.nav__links a').forEach((a) => {
    const label = a.textContent.trim();
    a.setAttribute('aria-label', label);
    const roll = document.createElement('span');
    roll.className = 'roll'; roll.setAttribute('aria-hidden', 'true');
    [...label].forEach((ch) => { const s = document.createElement('span'); s.textContent = ch; s.dataset.c = ch; roll.appendChild(s); });
    a.replaceChildren(roll);
    if (a.dataset.count) {
      const badge = document.createElement('span');
      badge.className = 'nav__count'; badge.textContent = a.dataset.count; badge.setAttribute('aria-hidden', 'true');
      a.appendChild(badge);
      a.setAttribute('aria-label', label + ', ' + a.dataset.count + ' channels');
    }
  });
  // highlight the menu item for the section on screen (same as Option A)
  const links = new Map([...document.querySelectorAll('.nav__links a')].map((a) => [a.getAttribute('href').slice(1), a]));
  const sectionIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const link = links.get(e.target.id);
      if (link && e.isIntersecting) { links.forEach((l) => l.classList.remove('is-active')); link.classList.add('is-active'); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((_, id) => { const sec = document.getElementById(id); if (sec) sectionIO.observe(sec); });

  /* FAQ accordion: one open at a time */
  $$('[data-accordion] .bfaq__item').forEach((item, _, all) => {
    const btn = item.querySelector('button');
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      all.forEach((o) => { o.classList.remove('is-open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); });
      if (open) { item.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* rare find: 3D tilt + holo sheen follow the pointer */
  const zone = document.querySelector('[data-tilt-zone]'), card = document.querySelector('[data-tilt]');
  if (zone && card && !reduce && matchMedia('(hover: hover)').matches) {
    zone.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      card.classList.add('is-tilting');
      card.style.setProperty('--ry', ((px - 0.5) * 16) + 'deg'); card.style.setProperty('--rx', ((0.5 - py) * 12) + 'deg');
      card.style.setProperty('--hx', (px * 100) + '%'); card.style.setProperty('--hy', (py * 100) + '%');
    });
    zone.addEventListener('pointerleave', () => { card.classList.remove('is-tilting'); card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  }
})();

/* generic popups: every <button data-pop-open="name"> opens <dialog data-pop="name"> */
(() => {
  document.querySelectorAll('dialog[data-pop]').forEach((pop) => {
    if (typeof pop.showModal !== 'function') return;
    let last = null;
    document.querySelectorAll('[data-pop-open="' + pop.dataset.pop + '"]').forEach((opener) => opener.addEventListener('click', () => { last = opener; pop.showModal(); window.swishScroll && window.swishScroll.stop(); }));
    pop.addEventListener('close', () => { window.swishScroll && window.swishScroll.start(); last && last.focus(); });
    pop.querySelectorAll('[data-pop-close]').forEach((b) => b.addEventListener('click', () => pop.close()));
    pop.addEventListener('click', (e) => {
      if (e.target !== pop) return;
      const r = pop.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) pop.close();
    });
  });
})();

/* smooth "glide" scrolling for mouse / trackpad (phones keep their native scroll) */
(() => {
  if (!window.Lenis || matchMedia('(prefers-reduced-motion: reduce)').matches || !matchMedia('(pointer: fine)').matches) return;
  const nav = document.querySelector('[data-nav]');
  const lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    prevent: (node) => !!(node.closest && node.closest('[data-lenis-prevent]')),
  });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -((nav && nav.offsetHeight) || 0), duration: 1.1 });
    history.replaceState(null, '', a.getAttribute('href'));
  });
  window.swishScroll = lenis;
})();

/* (unused here) who we are: hype reel plays only while on screen, and stays still for people who turn off motion */
(() => {
  const v = document.querySelector('[data-who-video]');
  if (!v) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); return; }
  const play = () => { const p = v.play(); if (p) p.catch(() => {}); };
  if (!('IntersectionObserver' in window)) return play();
  new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()), { threshold: 0.25 }).observe(v);
})();

/* featured pulls popup */
(() => {
  const pop = document.querySelector('[data-pulls-pop]'), open = document.querySelector('[data-pulls-open]');
  if (!pop || !open || typeof pop.showModal !== 'function') return;
  const track = pop.querySelector('[data-pulls]');
  const step = () => ((track.querySelector('.pull') || {}).offsetWidth || 280) * 2;
  open.addEventListener('click', () => { pop.showModal(); track.scrollLeft = 0; window.swishScroll && window.swishScroll.stop(); });
  pop.addEventListener('close', () => { window.swishScroll && window.swishScroll.start(); open.focus(); });
  pop.querySelector('[data-pulls-close]').addEventListener('click', () => pop.close());
  pop.addEventListener('click', (e) => {   // click on the dimmed area outside the panel
    if (e.target !== pop) return;
    const r = pop.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) pop.close();
  });
  pop.querySelector('[data-pulls-prev]').addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  pop.querySelector('[data-pulls-next]').addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
})();

/* featured pulls: 3D tilt + holo sheen track the pointer (same as Rare Finds) */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.pull__card').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      c.classList.add('is-tilting');
      c.style.setProperty('--ry', ((px - 0.5) * 16) + 'deg');
      c.style.setProperty('--rx', ((0.5 - py) * 12) + 'deg');
      c.style.setProperty('--hx', (px * 100) + '%');
      c.style.setProperty('--hy', (py * 100) + '%');
    });
    c.addEventListener('pointerleave', () => {
      c.classList.remove('is-tilting');
      c.style.setProperty('--rx', '0deg');
      c.style.setProperty('--ry', '0deg');
    });
  });
}


/* footer sign-up (design preview: nothing is saved yet) */
(() => {
  const form = document.querySelector('[data-signup]');
  if (!form) return;
  const input = form.querySelector('input'), note = form.querySelector('[data-signup-note]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    note.classList.toggle('is-err', !ok);
    note.classList.toggle('is-ok', ok);
    note.textContent = ok ? 'Looks good. Sign-ups go live soon.' : 'Enter a valid email address.';
  });
})();

/* FAQ card fan (from Option A): deal out on scroll, and "Rip a new pack" swaps in three cards */
(() => {
  const fan = document.querySelector('.fan');
  if (!fan) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    fan.classList.add('is-stacked');
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) { setTimeout(() => fan.classList.remove('is-stacked'), 150); obs.disconnect(); }
    }, { threshold: 0.45 }).observe(fan);
  }
  const btn = document.querySelector('[data-rip]');
  if (!btn) return;
  const status = document.querySelector('[data-rip-status]');
  const deck = [
    { src: 'assets/imgRectangle15.webp', alt: 'Tim Duncan autograph card' },
    { src: 'assets/imgRectangle13.webp', alt: 'Jalen Brunson card' },
    { src: 'assets/imgRectangle18.webp', alt: 'Jaxson Dart Freshman autograph card' },
    { src: 'assets/breakCard.jpg', alt: 'Jared McCain Flawless autograph patch card' },
    { src: 'assets/card-curry.jpg', alt: 'Stephen Curry Eminence Curtain Call autograph 1 of 1' },
    { src: 'assets/card-giannis.jpg', alt: 'Giannis Antetokounmpo Flawless All-Star Ink autograph 1 of 1' },
    { src: 'assets/card-kareem.jpg', alt: 'Kareem Abdul-Jabbar Flawless Legends 1 of 1' },
    { src: 'assets/card-cade.jpg', alt: 'Cade Cunningham Flawless All-Stars 1 of 1' },
    { src: 'assets/card-bronny.jpg', alt: 'Bronny James Jr. Flawless rookie patch 1 of 1' },
    { src: 'assets/card-haliburton.jpg', alt: 'Tyrese Haliburton Flawless logoman 1 of 1' },
    { src: 'assets/card-reaves.jpg', alt: 'Austin Reaves Flawless Championship Tag 1 of 1' },
  ];
  deck.forEach((c) => { const i = new Image(); i.src = c.src; });
  const imgs = [...fan.querySelectorAll('.fan__card img')];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let busy = false;
  btn.addEventListener('click', () => {
    if (busy) return; busy = true;
    const current = imgs.map((i) => i.getAttribute('src'));
    const fresh = shuffle(deck.filter((c) => !current.includes(c.src)));
    const old = shuffle(deck.filter((c) => current.includes(c.src)));
    const pack = shuffle([...fresh, ...old].slice(0, 3));
    fan.classList.add('is-stacked', 'is-ripping');
    setTimeout(() => {
      pack.forEach((c, k) => { imgs[k].src = c.src; imgs[k].alt = c.alt; });
      fan.classList.remove('is-ripping');
      setTimeout(() => { fan.classList.remove('is-stacked'); busy = false; }, reduce ? 0 : 250);
      if (status) status.textContent = 'New pack: ' + pack.map((c) => c.alt).join(', ');
    }, reduce ? 0 : 550);
  });
})();

/* Break now reveal: the loop only runs while it's on screen */
(() => {
  const bn = document.querySelector('[data-breaknow]');
  if (!bn || !('IntersectionObserver' in window)) { if (bn) bn.classList.add('is-inview'); return; }
  new IntersectionObserver(([e]) => bn.classList.toggle('is-inview', e.isIntersecting), { threshold: 0.2 }).observe(bn);
})();

/* trust bar (from Option A): count up once when it scrolls into view */
(() => {
  const nums = document.querySelectorAll('[data-count-to]');
  if (!nums.length || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const fmt = (el, v) => { el.textContent = v.toFixed(+(el.dataset.dec || 0)) + el.dataset.suffix; };
  const io = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target: el }) => {
      if (!isIntersecting) return;
      io.unobserve(el);
      const end = +el.dataset.countTo, t0 = performance.now(), dur = 1400;
      const tick = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); fmt(el, end * e); if (k < 1) requestAnimationFrame(tick); else fmt(el, end); };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  nums.forEach((el) => io.observe(el));
})();

/* streamer cards flip open (like Option A): "Read bio" slides the photo down and the stats panel fades in.
   Click the card again, the Close button, or press Escape to flip back. Info comes from the STREAMER INFO sheet; unknown fields are left off. */
(() => {
  const STATS = {
    'T ROSE': { img: 'assets/imgHeadshotWellHD.webp', line: 'Swish Poke on TikTok', handle: '@troseswish',
      tiles: [['Yonkers, NY', 'Hometown'], ['Mercy', 'Alum'], ['2026', 'Joined']],
      favLabel: 'Fav Pokémon', favs: ['Pikachu', 'Mewtwo', 'Gengar', 'Umbreon'],
      bio: 'Non-stop energy on the Swish Poke team, pulling the biggest hits people have ever seen. Talking fatherhood, pop culture and hoops along the way. KNICKS IN 5!' },
    'SMALLS': { img: 'assets/imgHeadshotSmallsHD.webp', line: 'Swish Breaks on Whatnot', handle: '@stephiesmalls',
      favLabel: 'Fav Teams', favs: ['Giants', 'Knicks', 'Yankees', 'Arizona'] },
    'COOP': { img: 'assets/imgHeadshotCoopHD.webp', line: 'Swish Breaks on Whatnot', handle: '@swish_coop',
      tiles: [['Birmingham, MI', 'Hometown'], ['Indiana', 'Alum']],
      favLabel: 'Fav Teams', favs: ['Pistons', 'Lions', 'Hoosiers', 'Tigers', 'Red Wings'],
      bio: 'Swish intern turned full-timer this summer. Diehard Detroit sports and Indiana fan. Catch me on Whatnot talking sports and pulling the best cards!' },
    'LESE': { img: 'assets/imgHeadshotLeseHD.webp', line: 'Swish Breaks on Whatnot', handle: '@swishlese',
      tiles: [['Egg Harbor, NJ', 'Hometown'], ['2 Years', 'At Swish']],
      favLabel: 'Fav Teams', favs: ['Eagles', 'Sixers', 'Phillies', 'Flyers'], pull: 'Wemby Manga',
      bio: 'The funniest (and maybe most handsome) guy alive. Went from signaling plays at Rutgers football to calling the action on Whatnot night streams.' },
    'ZUCK': { img: 'assets/imgHeadshotZuckHD.webp', line: 'Swish Breaks on Whatnot', handle: '@swish_zucky',
      tiles: [['Rye Brook, NY', 'Hometown'], ['Maryland', 'Alum'], ['2022', 'Joined']],
      favLabel: 'Fav Teams', favs: ['Yankees', 'Knicks', 'Cowboys', 'Terps'], pull: 'LeBron / Kyrie Flawless Dual Logoman',
      bio: 'Here since the basement days. Catch me on Whatnot chasing the biggest moments in the hobby.' },
  };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const cards = [];
  document.querySelectorAll('[data-bio-open]').forEach((btn) => {
    const card = btn.closest('.bcard'), name = btn.dataset.bioOpen, d = STATS[name];
    if (!card || !d) return;
    const p = el('div', 'bcard__panel'); p.id = 'bio-' + cards.length;
    p.append(el('p', 'bcard__pname', name));
    const line = el('p', 'bcard__line', d.line + ' · '); line.append(el('b', null, d.handle)); p.append(line);
    if (d.tiles) { const t = el('div', 'bcard__tiles'); d.tiles.forEach(([v, l]) => { const b = el('div', 'bcard__tile'); b.append(el('b', null, v), el('small', null, l)); t.append(b); }); p.append(t); }
    if (d.favs) { const w = el('div', 'bcard__favs'); w.append(el('span', 'bcard__label', d.favLabel)); d.favs.forEach((f) => w.append(el('span', 'bcard__chip', f))); p.append(w); }
    if (d.pull) { const w = el('div', 'bcard__pull'); w.append(el('span', 'bcard__label', 'Best Pull'), el('span', null, d.pull)); p.append(w); }
    if (d.bio) p.append(el('p', 'bcard__text', d.bio));
    card.insertBefore(p, btn);
    btn.removeAttribute('aria-haspopup'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', p.id);
    const label = btn.firstChild;
    const set = (on) => {
      card.classList.toggle('is-open', on); btn.setAttribute('aria-expanded', String(on));
      label.textContent = on ? 'Close ' : 'Read Bio '; btn.lastChild.textContent = on ? '×' : '→';
    };
    btn.addEventListener('click', () => { const on = !card.classList.contains('is-open'); cards.forEach((c) => c.set(false)); set(on); });
    cards.push({ card, set });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cards.forEach((c) => c.set(false)); });
})();

/* menu pages aren't built yet: in this preview the links stay put instead of opening a missing page.
   When a page goes live, remove data-soon from its link. */
document.querySelectorAll('[data-soon]').forEach((a) => {
  a.title = 'Page coming soon';
  a.addEventListener('click', (e) => e.preventDefault());
});

/* closer: hype reel plays only while on screen, and stays still for people who turn off motion */
(() => {
  const v = document.querySelector('[data-reel]');
  if (!v) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.removeAttribute('autoplay'); v.pause(); return; }
  const play = () => { const p = v.play(); if (p) p.catch(() => {}); };
  if (!('IntersectionObserver' in window)) return play();
  new IntersectionObserver(([e]) => (e.isIntersecting ? play() : v.pause()), { threshold: 0.25 }).observe(v);
})();

/* streamer row: sideways scroller with arrows, a progress bar and a count, built for the full roster (~50) */
(() => {
  const list = document.querySelector('[data-crew-list]'), nav = document.querySelector('[data-crew-nav]');
  if (!list || !nav) return;
  const prev = nav.querySelector('[data-crew-prev]'), next = nav.querySelector('[data-crew-next]');
  const thumb = nav.querySelector('[data-crew-thumb]'), count = nav.querySelector('[data-crew-count]');
  const items = [...list.children];
  const pad = (n) => String(n).padStart(2, '0');
  const step = () => { const a = items[0], b = items[1]; return b ? b.offsetLeft - a.offsetLeft : list.clientWidth; };
  const update = () => {
    const max = list.scrollWidth - list.clientWidth, s = step();
    const vis = Math.max(1, Math.round(list.clientWidth / s));
    const first = Math.min(items.length - vis, Math.round(list.scrollLeft / s));
    const frac = list.clientWidth / list.scrollWidth;
    thumb.style.width = (frac * 100) + '%';
    thumb.style.transform = 'translateX(' + (max > 0 ? (list.scrollLeft / max) * (1 / frac - 1) * 100 : 0) + '%)';
    const last = Math.min(items.length, first + vis);
    count.textContent = (last > first + 1 ? pad(first + 1) + '–' + pad(last) : pad(first + 1)) + ' / ' + pad(items.length);
    prev.disabled = list.scrollLeft <= 2; next.disabled = list.scrollLeft >= max - 2;
    nav.hidden = max <= 2;
  };
  const go = (dir) => {
    const s = step(), vis = Math.max(1, Math.round(list.clientWidth / s));
    list.scrollBy({ left: dir * s * vis, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  list.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
  list.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
})();

/* card-pull parallax: as you scroll, photos slide up out of a "sleeve" like a card being pulled.
   inner: the image rises inside its own frame. slot: the whole piece rises out of a line at its bottom edge. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = [];
  const add = (sel, mode, stagger) => document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add('pull', 'pull--' + mode);
    items.push({ el, mode, lag: stagger ? (i % 5) * 0.09 : 0, anchor: mode === 'inner' ? el.parentElement : el });
  });
  add('.bch__thumb img', 'inner', true);
  add('.bcard__well img', 'inner', true);
  add('.bfaq__reel video', 'inner', false);
  add('.bera__photo', 'slot', false);
  add('.bwho__media', 'slot', false);
  if (!items.length) return;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  let ticking = false;
  const frame = () => {
    ticking = false;
    const vh = innerHeight;
    for (const it of items) {
      const r = it.anchor.getBoundingClientRect();
      const top = r.top - (it.t || 0); // where it sits without our own offset
      if (r.bottom < -200 || top > vh + 200) continue;
      // 0 when the frame's top reaches the bottom of the screen, 1 once it's ~55% of the way up
      let p = (vh - top) / (vh * 0.55) - it.lag;
      p = ease(Math.min(1, Math.max(0, p)));
      if (it.mode === 'inner') {
        it.el.style.translate = p >= 1 ? '' : '0 ' + ((1 - p) * 70).toFixed(2) + '%';
      } else {
        const t = (1 - p) * r.height * 0.45; // px the piece is still tucked below its slot
        it.t = t;
        if (p >= 1) { it.el.style.translate = ''; it.el.style.clipPath = ''; }
        else { it.el.style.translate = '0 ' + t.toFixed(1) + 'px'; it.el.style.clipPath = 'inset(-40px -40px ' + t.toFixed(1) + 'px -40px)'; }
      }
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  if (window.swishScroll && window.swishScroll.on) window.swishScroll.on('scroll', req);
  frame();
})();
