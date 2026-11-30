/**
 * The Swypro Talent Journey: a five-stage, autoplaying, pausable and
 * keyboard-operable demonstration. Each stage runs a short timeline of
 * steps (classes s1..sN on the panel) and simulated pointer moves.
 * Without JS or with reduced motion, every panel shows its final state.
 */
type Step = { at: number; step?: number; move?: string; click?: string };

const TIMELINES: { duration: number; steps: Step[] }[] = [
  { duration: 7600, steps: [
    { at: 0, step: 1 }, { at: 1100, step: 2 }, { at: 1500, move: 'must' },
    { at: 3600, move: 'confirm' }, { at: 4500, click: 'confirm', step: 3 },
  ] },
  { duration: 8200, steps: [
    { at: 0, step: 1 }, { at: 900, move: 'f1' }, { at: 1800, click: 'f1', step: 2 },
    { at: 3200, move: 'f2' }, { at: 4100, click: 'f2', step: 3 }, { at: 5200, step: 4 },
  ] },
  { duration: 8000, steps: [
    { at: 0, step: 1 }, { at: 700, step: 2 }, { at: 2400, move: 'align' }, { at: 3000, step: 3 },
    { at: 5000, move: 'add' }, { at: 5900, click: 'add', step: 4 },
  ] },
  { duration: 7800, steps: [
    { at: 0, step: 1 }, { at: 1600, step: 2 }, { at: 2800, step: 3 },
    { at: 4200, move: 'share' }, { at: 5100, click: 'share', step: 4 },
  ] },
  { duration: 8600, steps: [
    { at: 0, step: 1 }, { at: 700, step: 2 }, { at: 1500, step: 3 }, { at: 2300, step: 4 },
    { at: 3100, step: 5 }, { at: 3900, step: 6 }, { at: 4300, move: 'start' }, { at: 5200, click: 'start' },
  ] },
];
const FINAL = 9;

export function initJourney() {
  const root = document.querySelector<HTMLElement>('[data-journey]');
  if (!root) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-journey-tab]'));
  const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-journey-panel]'));
  const win = root.querySelector<HTMLElement>('.journey__window')!;
  const pointer = root.querySelector<HTMLElement>('[data-journey-pointer]')!;
  const playBtn = root.querySelector<HTMLButtonElement>('[data-journey-play]')!;
  const live = root.querySelector<HTMLElement>('[data-journey-live]')!;
  const mtitle = root.querySelector<HTMLElement>('[data-journey-mtitle]');

  let current = 0;
  let elapsed = 0;
  let nextStep = 0;
  let playing = !reduced;
  let visible = false;
  let last = 0;
  let raf = 0;
  let pos = { x: 40, y: 40 };
  /** True after Reset: the visitor is exploring stages by hand. */
  let handsOn = false;

  const setStep = (panel: HTMLElement, n: number) => {
    panel.dataset.step = String(n);
    for (let i = 1; i <= FINAL; i++) panel.classList.toggle(`s${i}`, i <= n);
    panel.querySelectorAll<HTMLElement>('[data-on]').forEach((el) => el.classList.toggle('is-on', Number(el.dataset.on) <= n));
    panel.querySelectorAll<HTMLElement>('[data-done]').forEach((el) => el.classList.toggle('is-done', Number(el.dataset.done) <= n));
  };

  const movePointer = (name: string) => {
    const target = panels[current].querySelector<HTMLElement>(`[data-pt="${name}"]`);
    if (!target || reduced) return;
    const w = win.getBoundingClientRect();
    const t = target.getBoundingClientRect();
    const to = { x: t.left - w.left + Math.min(t.width * 0.55, 90), y: t.top - w.top + t.height * 0.6 };
    pointer.animate(
      [{ transform: `translate(${pos.x}px, ${pos.y}px)` }, { transform: `translate(${to.x}px, ${to.y}px)` }],
      { duration: 850, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' },
    );
    pos = to;
  };

  const click = (name: string) => {
    const target = panels[current].querySelector<HTMLElement>(`[data-pt="${name}"]`);
    pointer.classList.remove('click');
    void pointer.offsetWidth;
    pointer.classList.add('click');
    if (target?.classList.contains('jp-btn')) {
      target.classList.add('is-pressed');
      setTimeout(() => target.classList.remove('is-pressed'), 220);
    }
  };

  const show = (i: number, announce = false) => {
    current = (i + panels.length) % panels.length;
    tabs.forEach((t, j) => {
      const on = j === current;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      t.style.setProperty('--prog', on ? '0' : '0');
      panels[j].hidden = !on;
    });
    if (mtitle) mtitle.textContent = tabs[current].querySelector('.journey__tab-title')?.textContent ?? '';
    elapsed = 0;
    nextStep = 0;
    if (reduced || !playing) {
      // After Reset, stages open at their current hands-on step; otherwise show them complete.
      setStep(panels[current], handsOn && !reduced ? Math.max(Number(panels[current].dataset.step || 1), 1) : FINAL);
      tabs[current].style.setProperty('--prog', handsOn ? '0' : '1');
    } else {
      setStep(panels[current], 0);
    }
    if (announce) live.textContent = `Stage ${current + 1} of ${panels.length}: ${tabs[current].querySelector('.journey__tab-title')?.textContent ?? ''}`;
  };

  const tick = (now: number) => {
    raf = 0;
    if (!playing || !visible) return;
    const dt = last ? Math.min(now - last, 100) : 16;
    last = now;
    elapsed += dt;
    const tl = TIMELINES[current];
    while (nextStep < tl.steps.length && tl.steps[nextStep].at <= elapsed) {
      const s = tl.steps[nextStep++];
      if (s.move) movePointer(s.move);
      if (s.click) click(s.click);
      if (s.step !== undefined) setStep(panels[current], s.step);
    }
    tabs[current].style.setProperty('--prog', String(Math.min(1, elapsed / tl.duration)));
    if (elapsed >= tl.duration) {
      show(current + 1);
    }
    raf = requestAnimationFrame(tick);
  };
  const run = () => {
    if (!raf && playing && visible) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };

  const setPlaying = (p: boolean) => {
    playing = p;
    playBtn.classList.toggle('is-paused', !p);
    playBtn.setAttribute('aria-label', p ? 'Pause the demonstration' : 'Play the demonstration');
    win.classList.toggle('has-pointer', p && !reduced);
    if (!p) {
      // Paused: settle the current stage in its complete state.
      setStep(panels[current], FINAL);
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      handsOn = false;
      show(current);
      run();
    }
  };

  // Enable animated states
  if (!reduced) panels.forEach((p) => p.classList.add('anim'));
  else {
    playBtn.hidden = true;
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { show(i, true); run(); });
    t.addEventListener('keydown', (e) => {
      const keys: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      let n: number | null = null;
      if (e.key in keys) n = i + keys[e.key];
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault();
      show(n, true);
      tabs[current].focus();
      run();
    });
  });
  root.querySelector('[data-journey-prev]')?.addEventListener('click', () => { show(current - 1, true); run(); });
  root.querySelector('[data-journey-next]')?.addEventListener('click', () => { show(current + 1, true); run(); });
  playBtn.addEventListener('click', () => setPlaying(!playing));

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) run();
  }, { threshold: 0.35 }).observe(win);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });

  /* ---------- Hands-on demo controls (fictional data, nothing is sent) ---------- */
  const stepOf = (p: HTMLElement) => Number(p.dataset.step || 0);
  const announce = (msg: string) => (live.textContent = msg);
  // A visitor interacting with the demo takes over from autoplay without skipping ahead.
  const takeOver = () => {
    if (!playing) return;
    playing = false;
    cancelAnimationFrame(raf);
    raf = 0;
    playBtn.classList.add('is-paused');
    playBtn.setAttribute('aria-label', 'Play the demonstration');
    win.classList.remove('has-pointer');
    tabs[current].style.setProperty('--prog', '1');
  };
  const press = (b: HTMLElement) => {
    b.classList.add('is-pressed');
    setTimeout(() => b.classList.remove('is-pressed'), 220);
  };

  root.querySelectorAll<HTMLButtonElement>('[data-act]').forEach((b) =>
    b.addEventListener('click', () => {
      takeOver();
      const panel = b.closest<HTMLElement>('[data-journey-panel]')!;
      setStep(panel, Math.max(stepOf(panel), Number(b.dataset.act)));
      press(b);
      announce(`${b.textContent?.trim()}: done. This is a demonstration with fictional data; nothing is sent.`);
    }),
  );

  const picks = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-pick]'));
  picks.forEach((b) =>
    b.addEventListener('click', () => {
      takeOver();
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      b.closest('.jp-profile')?.classList.toggle('is-picked', on);
      announce(`Fictional candidate ${b.dataset.pick} ${on ? 'selected' : 'deselected'}.`);
    }),
  );

  const advance = root.querySelector<HTMLButtonElement>('[data-advance]');
  advance?.addEventListener('click', () => {
    takeOver();
    const panel = advance.closest<HTMLElement>('[data-journey-panel]')!;
    const next = Math.min(Math.max(stepOf(panel), 1) + 1, 6);
    setStep(panel, next);
    press(advance);
    const done = panel.querySelectorAll('.is-done');
    const label = done[done.length - 1]?.textContent?.trim();
    if (next >= 6) {
      advance.disabled = true;
      advance.textContent = 'Onboarding complete';
      announce('Day one confirmed. Onboarding complete in this demonstration.');
    } else if (label) announce(`${label}: complete.`);
  });

  const clearHandsOn = () => {
    picks.forEach((b) => {
      b.setAttribute('aria-pressed', 'false');
      b.closest('.jp-profile')?.classList.remove('is-picked');
    });
    if (advance) {
      advance.disabled = false;
      advance.textContent = 'Advance onboarding';
    }
  };

  root.querySelector('[data-journey-replay]')?.addEventListener('click', () => {
    clearHandsOn();
    handsOn = false;
    show(0, true);
    if (!reduced) setPlaying(true);
    run();
  });
  root.querySelector('[data-journey-reset]')?.addEventListener('click', () => {
    takeOver();
    clearHandsOn();
    handsOn = true;
    // Every stage starts again from its first step.
    panels.forEach((p) => setStep(p, reduced ? FINAL : 1));
    show(0);
    // Every stage starts again from its first step, ready to be explored by hand.
    panels.forEach((p) => setStep(p, reduced ? FINAL : 1));
    tabs.forEach((t) => t.style.setProperty('--prog', '0'));
    announce('Demonstration reset to stage 1.');
  });

  show(0);
  setPlaying(playing);
}
