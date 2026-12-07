/**
 * "Linterna" que ilumina los puntos del fondo siguiendo al mouse.
 * Se apaga sobre bloques con texto (para no molestar la lectura) y mientras hay un modal abierto.
 */

/** Elementos sobre los que la linterna se apaga. Agrega aquí nuevos bloques de contenido. */
const NO_GLOW = '.site-header, .hero__text, .code-window, .project-card, .stack-group, .experience-item, .contact, .section__title, .section__sub';

export function initSpotlight(): void {
  const el = document.querySelector<HTMLElement>('.spotlight');
  if (!el || matchMedia('(hover: none)').matches) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  let tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    raf = 0,
    seen = false;

  const syncScroll = () => {
    // Mantiene los puntos de la linterna alineados con los del fondo al hacer scroll.
    el.style.backgroundPosition = `0 ${-scrollY}px, 0 0`;
  };

  const draw = () => {
    if (reduce) {
      x = tx;
      y = ty;
    } else {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
    }
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    raf = Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5 ? requestAnimationFrame(draw) : 0;
  };

  addEventListener(
    'mousemove',
    (e) => {
      if (!seen) {
        x = e.clientX;
        y = e.clientY;
        seen = true;
      }
      const overContent = (e.target as Element | null)?.closest?.(NO_GLOW);
      el.classList.toggle('is-on', !overContent && !root.classList.contains('dialog-open'));
      tx = e.clientX;
      ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(draw);
    },
    { passive: true },
  );

  root.addEventListener('mouseleave', () => el.classList.remove('is-on'));
  addEventListener('scroll', syncScroll, { passive: true });
  syncScroll();
}
