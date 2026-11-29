/**
 * Swypro motion runtime. One small module, no dependencies.
 * Every effect is progressive: content is fully readable without it, and
 * visitors who prefer reduced motion get the final state immediately.
 * See MOTION_GUIDELINES.md.
 */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Reveals: [data-reveal], .split, [data-draw], [data-curtain] ---------- */
function reveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal], .kinetic, [data-draw], [data-curtain]');
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  els.forEach((el) => {
    // Anything already on screen at load reveals right away.
    io.observe(el);
  });
}

/* ---------- Magnetic buttons: [data-magnetic] ---------- */
function magnetic() {
  if (reduced || !fine) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = Number(el.dataset.magnetic) || 0.22;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * strength;
      const y = (e.clientY - r.top - r.height / 2) * strength;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.animate([{ transform: el.style.transform || 'none' }, { transform: 'translate3d(0,0,0)' }], {
        duration: 600,
        easing: 'cubic-bezier(.16,1,.3,1)',
      });
      el.style.transform = '';
    });
  });
}

/* ---------- Pointer field: [data-pointer-field] exposes --mx/--my (-1..1) ---------- */
function pointerFields() {
  if (reduced || !fine) return;
  document.querySelectorAll<HTMLElement>('[data-pointer-field]').forEach((field) => {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const step = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      field.style.setProperty('--mx', x.toFixed(4));
      field.style.setProperty('--my', y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    field.addEventListener('pointermove', (e) => {
      const r = field.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(step);
    });
    field.addEventListener('pointerleave', () => {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(step);
    });
  });
}

/* ---------- Word rotator: [data-rotator] > span ---------- */
function rotators() {
  document.querySelectorAll<HTMLElement>('[data-rotator]').forEach((rot) => {
    const words = Array.from(rot.querySelectorAll<HTMLElement>('[data-word]'));
    if (words.length < 2) return;
    words.forEach((w, i) => w.classList.toggle('is-current', i === 0));
    if (reduced) return;
    // The slot glides to the width of the current word, so the sentence reflows smoothly.
    let i = 0;
    const fit = () => (rot.style.width = `${Math.ceil(words[i].getBoundingClientRect().width)}px`);
    fit();
    document.fonts?.ready.then(fit);
    addEventListener('resize', fit, { passive: true });
    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(rot);
    setInterval(() => {
      if (!visible || document.hidden) return;
      const prev = words[i];
      i = (i + 1) % words.length;
      prev.classList.remove('is-current');
      prev.classList.add('is-leaving');
      setTimeout(() => prev.classList.remove('is-leaving'), 900);
      words[i].classList.add('is-current');
      fit();
    }, 2600);
  });
}

/* ---------- Scroll progress: [data-progress] gets --p (0..1) ---------- */
function scrollProgress() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-progress], [data-highlight], [data-parallax]'));
  if (!els.length) return;
  const highlightWords = new Map<HTMLElement, HTMLElement[]>();
  els.filter((el) => el.hasAttribute('data-highlight')).forEach((el) => {
    highlightWords.set(el, Array.from(el.querySelectorAll<HTMLElement>('.hw')));
  });
  if (reduced) {
    els.forEach((el) => el.style.setProperty('--p', '1'));
    highlightWords.forEach((ws) => ws.forEach((w) => w.classList.add('on')));
    return;
  }
  let ticking = false;
  const update = () => {
    const vh = innerHeight;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      if (el.hasAttribute('data-parallax')) {
        const speed = Number(el.dataset.parallax) || 0.1;
        const center = r.top + r.height / 2 - vh / 2;
        el.style.transform = `translate3d(0, ${(-center * speed).toFixed(1)}px, 0)`;
        continue;
      }
      // 0 when the element's top hits 85% of viewport, 1 when its bottom reaches 45%.
      const start = vh * 0.85;
      const end = vh * 0.45;
      const total = r.height + (start - end);
      const p = Math.min(1, Math.max(0, (start - r.top) / total));
      el.style.setProperty('--p', p.toFixed(3));
      const ws = highlightWords.get(el);
      if (ws) {
        const lit = Math.round(p * 1.25 * ws.length);
        ws.forEach((w, i) => w.classList.toggle('on', i < lit));
      }
    }
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  addEventListener('resize', update, { passive: true });
  update();
}

/* ---------- Accessible tabs: [data-tabs] ---------- */
function tabs() {
  document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((root) => {
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')!)!);
    const select = (i: number, focus = false) => {
      tabs.forEach((t, j) => {
        const on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
        panels[j].classList.toggle('is-active', on);
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      if (fine && root.hasAttribute('data-tabs-hover')) t.addEventListener('pointerenter', () => select(i));
      t.addEventListener('keydown', (e) => {
        const horizontal = root.querySelector('[role="tablist"]')?.getAttribute('aria-orientation') !== 'vertical';
        const next = horizontal ? 'ArrowRight' : 'ArrowDown';
        const prev = horizontal ? 'ArrowLeft' : 'ArrowUp';
        let n = -1;
        if (e.key === next) n = (i + 1) % tabs.length;
        if (e.key === prev) n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n >= 0) { e.preventDefault(); select(n, true); }
      });
    });
    select(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')));
  });
}

/* ---------- Header reveals itself when focused while hidden ---------- */
function headerFocus() {
  document.querySelector('[data-header]')?.addEventListener('focusin', () =>
    document.documentElement.classList.remove('header-hidden'),
  );
}

export function initMotion() {
  reveals();
  magnetic();
  pointerFields();
  rotators();
  scrollProgress();
  tabs();
  headerFocus();
}
