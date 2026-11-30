/** Header behaviour: mega menus, mobile drawer, hide-on-scroll. */
export function initNav() {
  const root = document.documentElement;
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;

  const items = Array.from(header.querySelectorAll<HTMLElement>('[data-mega-item]'));
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  let openItem: HTMLElement | null = null;
  let hoverTimer = 0;
  /** When the open menu was opened by hover; a click right after hovering should not close it. */
  let hoverOpenedAt = 0;

  const setOpen = (item: HTMLElement | null) => {
    if (openItem === item) return;
    if (openItem) {
      openItem.classList.remove('is-open');
      openItem.querySelector('[data-mega-trigger]')?.setAttribute('aria-expanded', 'false');
    }
    openItem = item;
    if (item) {
      item.classList.add('is-open');
      item.querySelector('[data-mega-trigger]')?.setAttribute('aria-expanded', 'true');
    }
    root.classList.toggle('mega-open', !!item);
  };

  items.forEach((item) => {
    const trigger = item.querySelector<HTMLButtonElement>('[data-mega-trigger]')!;
    trigger.addEventListener('click', () => {
      clearTimeout(hoverTimer);
      if (openItem === item && performance.now() - hoverOpenedAt < 600) return; // just opened by hover: keep it open
      hoverOpenedAt = 0;
      setOpen(openItem === item ? null : item);
    });
    if (finePointer) {
      item.addEventListener('pointerenter', () => {
        clearTimeout(hoverTimer);
        hoverTimer = window.setTimeout(() => {
          if (openItem !== item) hoverOpenedAt = performance.now();
          setOpen(item);
        }, openItem ? 0 : 120);
      });
      item.addEventListener('pointerleave', () => {
        clearTimeout(hoverTimer);
        hoverTimer = window.setTimeout(() => setOpen(null), 220);
      });
    }
    item.addEventListener('focusout', (e) => {
      const next = (e as FocusEvent).relatedTarget as Node | null;
      if (next && !item.contains(next)) setOpen(null);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (openItem) {
      const t = openItem.querySelector<HTMLButtonElement>('[data-mega-trigger]');
      setOpen(null);
      t?.focus();
    }
    if (root.classList.contains('menu-open')) toggleMenu(false);
  });
  header.querySelector('[data-mega-scrim]')?.addEventListener('click', () => setOpen(null));

  // Mobile drawer
  const toggle = header.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const drawer = header.querySelector<HTMLElement>('[data-mobile-nav]');
  const toggleMenu = (force?: boolean) => {
    const open = force ?? !root.classList.contains('menu-open');
    root.classList.toggle('menu-open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (drawer) drawer.inert = !open;
  };
  if (drawer) drawer.inert = true;
  toggle?.addEventListener('click', () => toggleMenu());
  matchMedia('(min-width: 1100px)').addEventListener('change', (e) => e.matches && toggleMenu(false));

  // Hide on scroll down, reveal on scroll up
  let lastY = scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = scrollY;
    root.classList.toggle('header-scrolled', y > 8);
    const hide = y > 400 && y > lastY + 4 && !openItem && !root.classList.contains('menu-open');
    if (hide) root.classList.add('header-hidden');
    else if (y < lastY - 4 || y < 400) root.classList.remove('header-hidden');
    lastY = y;
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();
}
