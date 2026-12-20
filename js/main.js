/* TERMOCOOL — site behaviour (vanilla JS, no dependencies) */
(() => {
  'use strict';
  const CFG = window.TERMOCOOL_CONFIG || { tracking: {}, form: {} };
  const T = CFG.tracking || {}, FORM = CFG.form || {};
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} } };

  /* ---------- tracking (only active when IDs are configured) ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  const loadScript = (src) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); };
  if (T.gtmId) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' }); loadScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(T.gtmId));
  } else if (T.ga4Id || T.googleAdsId) {
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(T.ga4Id || T.googleAdsId));
    gtag('js', new Date()); if (T.ga4Id) gtag('config', T.ga4Id); if (T.googleAdsId) gtag('config', T.googleAdsId);
  }
  function track(event, params = {}) {
    window.dataLayer.push(Object.assign({ event }, params));
    if (!T.gtmId && T.ga4Id) gtag('event', event, params);
    const key = event === 'phone_click' ? 'phone_click' : event === 'form_submit_success' ? 'form_submit' : '';
    const label = key && T.adsConversionLabels && T.adsConversionLabels[key];
    if (label && !T.gtmId) gtag('event', 'conversion', { send_to: label });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-track]'); if (!a) return;
    track(a.dataset.track, { link_url: a.getAttribute('href') || '', link_text: (a.textContent || '').trim().slice(0, 60) });
    if (a.dataset.problem) { document.documentElement.dataset.problem = a.dataset.problem; const m = $('#q-msg'); if (m && !m.value) m.value = a.dataset.problem + ' — '; }
  });

  /* ---------- page load ---------- */
  store.set('tc_seen', '1');

  /* ---------- header ---------- */
  const hdr = $('.hdr'), burger = $('.hdr__burger'), nav = $('#nav');
  const onScroll = () => hdr && hdr.classList.toggle('is-solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (burger) {
    const set = (o) => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); document.body.style.overflow = o ? 'hidden' : ''; };
    burger.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => e.target.closest('a') && set(false));
    addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
    matchMedia('(min-width:900px)').addEventListener('change', () => set(false));
  }
  const links = $$('.hdr__nav a[href*="#"]');
  if ('IntersectionObserver' in window && links.length) {
    const map = new Map(links.map((l) => [l.getAttribute('href').split('#')[1], l]));
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { links.forEach((l) => l.classList.remove('is-on')); const l = map.get(en.target.id); l && l.classList.add('is-on'); } }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); s && io.observe(s); });
  }

  /* ---------- reveal on scroll ---------- */
  const rv = $$('[data-reveal]');
  if (!('IntersectionObserver' in window) || reduce) rv.forEach((n) => n.classList.add('in'));
  else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); rv.forEach((n) => io.observe(n)); }

  /* ---------- rotating offers ---------- */
  $$('[data-offers]').forEach((box) => {
    const items = $$('.offers__item', box), dots = $$('.offers__count i', box), btn = $('.offers__pause', box);
    let i = 0, timer = null, paused = reduce;
    const show = (n) => { items[i].classList.remove('is-on'); items[i].classList.add('was'); items[i].setAttribute('aria-hidden', 'true'); dots[i].classList.remove('is-on'); const prev = items[i]; setTimeout(() => prev.classList.remove('was'), 600); i = n; items[i].classList.add('is-on'); items[i].removeAttribute('aria-hidden'); dots[i].classList.add('is-on'); };
    const start = () => { stop(); if (!paused) timer = setInterval(() => show((i + 1) % items.length), 3800); };
    const stop = () => clearInterval(timer);
    btn.addEventListener('click', () => { paused = !paused; btn.setAttribute('aria-label', paused ? 'Play offer rotation' : 'Pause offer rotation'); btn.innerHTML = paused ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5v13l11-6.5z"/></svg>' : '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6v12M15 6v12"/></svg>'; paused ? stop() : start(); });
    box.addEventListener('mouseenter', stop); box.addEventListener('mouseleave', start); box.addEventListener('focusin', stop); box.addEventListener('focusout', start);
    start();
  });

  /* ---------- problems slider ---------- */
  $$('[data-slider]').forEach((sl) => {
    const track = $('.slider__track', sl), cards = $$('.pcard', sl), sec = sl.closest('section');
    const cur = $('[data-cur]', sec), bar = $('[data-bar]', sec), prev = $('[data-prev]', sec), next = $('[data-next]', sec);
    const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth * .8);
    const idx = () => Math.min(cards.length - 1, Math.round(track.scrollLeft / step()));
    const update = () => { const max = track.scrollWidth - track.clientWidth, n = idx(); if (cur) cur.textContent = String(n + 1).padStart(2, '0'); if (bar) bar.style.width = (10 + 90 * (max > 0 ? track.scrollLeft / max : 1)) + '%'; };
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true }); addEventListener('resize', update);
    const go = (d) => { const max = track.scrollWidth - track.clientWidth; let t = track.scrollLeft + d * step(); if (d > 0 && track.scrollLeft >= max - 4) t = 0; if (d < 0 && track.scrollLeft <= 4) t = max; track.scrollTo({ left: t, behavior: reduce ? 'auto' : 'smooth' }); };
    prev.addEventListener('click', () => { stopAuto(true); go(-1); }); next.addEventListener('click', () => { stopAuto(true); go(1); });
    sl.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    let auto = null, off = reduce, visible = false;
    const startAuto = () => { clearInterval(auto); if (!off && visible) auto = setInterval(() => go(1), 6000); };
    function stopAuto(perm) { clearInterval(auto); if (perm) off = true; }
    ['pointerdown', 'touchstart', 'wheel', 'focusin'].forEach((ev) => sl.addEventListener(ev, () => stopAuto(true), { passive: true }));
    sl.addEventListener('mouseenter', () => stopAuto()); sl.addEventListener('mouseleave', startAuto);
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; visible ? startAuto() : stopAuto(); }, { threshold: .35 }).observe(sl);
    update();
  });

  /* ---------- brand tabs ---------- */
  $$('[data-tabs]').forEach((box) => {
    const tabs = $$('[role=tab]', box), panels = $$('[role=tabpanel]', box);
    const sel = (t, focus) => { tabs.forEach((x, k) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; panels[k].hidden = !on; }); if (focus) t.focus(); };
    tabs.forEach((t, i) => { t.addEventListener('click', () => sel(t)); t.addEventListener('keydown', (e) => { const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); sel(tabs[(i + k + tabs.length) % tabs.length], true); } if (e.key === 'Home') { e.preventDefault(); sel(tabs[0], true); } if (e.key === 'End') { e.preventDefault(); sel(tabs[tabs.length - 1], true); } }); });
  });

  /* ---------- FAQ: one open at a time ---------- */
  $$('.faq details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) $$('.faq details').forEach((o) => o !== d && (o.open = false)); }));

  /* ---------- lightbox ---------- */
  const dlg = $('.lb'), data = $('#lb-data');
  if (dlg && data && dlg.showModal) {
    const list = JSON.parse(data.textContent), img = $('img', dlg), cap = $('figcaption', dlg); let n = 0;
    const show = (k) => { n = (k + list.length) % list.length; img.src = list[n].src; img.alt = list[n].alt; cap.textContent = `${n + 1} / ${list.length} — ${list[n].alt}`; };
    $$('[data-lb]').forEach((b) => b.addEventListener('click', () => { show(+b.dataset.lb); dlg.showModal(); }));
    $('[data-close]', dlg).addEventListener('click', () => dlg.close());
    $('[data-lbprev]', dlg).addEventListener('click', () => show(n - 1)); $('[data-lbnext]', dlg).addEventListener('click', () => show(n + 1));
    dlg.addEventListener('click', (e) => e.target === dlg && dlg.close());
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(n + 1); if (e.key === 'ArrowLeft') show(n - 1); });
  }

  /* ---------- service request forms ---------- */
  const digits = (v) => v.replace(/\D/g, '');
  const fmtPhone = (v) => { let d = digits(v); if (d.length > 10 && d[0] === '1') d = d.slice(1); d = d.slice(0, 10); if (d.length > 6) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`; if (d.length > 3) return `(${d.slice(0, 3)}) ${d.slice(3)}`; return d; };
  $$('[data-service-form]').forEach((f) => {
    const ph = f.elements.phone; ph.addEventListener('input', () => { ph.value = fmtPhone(ph.value); });
    const status = $('.rf__status', f), fields = { name: f.elements.name, phone: f.elements.phone, appliance_type: f.elements.appliance_type };
    const msgs = { name: 'Please enter your full name.', phone: 'Please enter a valid 10-digit US phone number.', appliance_type: 'Please choose an appliance type.' };
    const setErr = (el, text) => { const out = document.getElementById(el.id.replace(/-(name|phone|type)$/, '-$1') + '-e'); el.setAttribute('aria-invalid', !!text); if (out) { out.textContent = text || ''; el.setAttribute('aria-describedby', text ? out.id : ''); } };
    const valid = () => { let first = null; for (const k in fields) { const el = fields[k]; let ok = el.value.trim().length > 1; if (k === 'phone') ok = digits(el.value).length === 10; if (k === 'appliance_type') ok = !!el.value; setErr(el, ok ? '' : msgs[k]); if (!ok && !first) first = el; } if (first) first.focus(); return !first; };
    Object.values(fields).forEach((el) => el.addEventListener('blur', () => el.value && (el.getAttribute('aria-invalid') === 'true') && valid()));
    const say = (t, c) => { status.hidden = false; status.className = 'rf__status ' + (c || ''); status.textContent = t; };
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); if (f.elements.company_website.value) return; if (!valid()) return;
      const payload = Object.assign({ name: f.elements.name.value.trim(), phone: f.elements.phone.value, appliance_type: f.elements.appliance_type.value, appliance_brand: f.elements.appliance_brand.value.trim(), message: f.elements.message.value.trim(), page: location.href }, FORM.extraFields || {});
      if (!FORM.endpoint) { say('Online requests are not connected yet. Please call ' + '(305) 954-9925' + ' and we will help you right away.', 'is-err'); track('form_not_connected'); return; }
      const btn = $('button[type=submit]', f); btn.disabled = true; say('Sending your request…');
      try {
        const isJson = (FORM.format || 'json') === 'json';
        const res = await fetch(FORM.endpoint, { method: 'POST', headers: isJson ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' }, body: isJson ? JSON.stringify(payload) : Object.entries(payload).reduce((fd, [k, v]) => (fd.append(k, v), fd), new FormData()) });
        if (!res.ok) throw new Error(res.status);
        say('Thank you! Your request has been sent. We will contact you shortly to schedule your visit.', 'is-ok'); f.reset(); track('form_submit_success', { appliance_type: payload.appliance_type });
      } catch (x) { say('Sorry — we could not send your request. Please call (305) 954-9925.', 'is-err'); track('form_submit_error'); }
      btn.disabled = false;
    });
  });
})();
