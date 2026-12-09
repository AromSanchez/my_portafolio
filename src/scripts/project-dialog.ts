/**
 * Ventana de detalle de proyecto.
 * La tarjeta se "maximiza" hasta el centro (animando posición y tamaño reales, sin deformar el
 * texto), el resto de la página se desenfoca y todo se cierra con la X, Esc o clic afuera.
 *
 * Contenido: cada proyecto tiene un <template id="project-detail-<id>"> generado por Astro
 * (components/ProjectDialog.astro) a partir de src/data/projects.json.
 */

import { setupProjectCarousel } from './project-carousel';

const SHADOW = '0 30px 80px rgba(0,0,0,.28)';
const NO_SHADOW = '0 0 0 rgba(0,0,0,0)';

const toTransparent = (rgb: string) => rgb.replace(/^rgb\(/, 'rgba(').replace(/\)$/, ', 0)');
const frame = (r: DOMRect) => ({
  top: `${r.top}px`,
  left: `${r.left}px`,
  width: `${r.width}px`,
  height: `${r.height}px`,
  margin: '0px',
  right: 'auto',
  bottom: 'auto',
});

export function initProjectDialog(): void {
  const dialog = document.getElementById('dialog');
  const box = dialog?.querySelector<HTMLElement>('.dialog__box');
  const body = document.getElementById('dialog-body');
  const closeBtn = dialog?.querySelector<HTMLButtonElement>('.dialog__close');
  const backdrop = dialog?.querySelector<HTMLElement>('.dialog__backdrop');
  if (!dialog || !box || !body || !closeBtn || !backdrop) return;

  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const inertTargets = [document.getElementById('site-header'), document.getElementById('page')];
  const setInert = (v: boolean) => inertTargets.forEach((el) => el && (el.inert = v));

  let current: HTMLElement | null = null;
  let busy = false;
  let openedWithKeyboard = false;
  let stopCarousel: (() => void) | null = null;

  function open(card: HTMLElement, viaKeyboard: boolean) {
    const template = document.getElementById(`project-detail-${card.dataset.project}`) as HTMLTemplateElement | null;
    if (busy || current || !template) return;
    busy = true;
    current = card;
    openedWithKeyboard = viaKeyboard;

    const from = card.getBoundingClientRect();
    const scrollbar = innerWidth - root.clientWidth;

    body!.replaceChildren(template.content.cloneNode(true));
    root.classList.add('dialog-open');
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    setInert(true);
    dialog!.classList.add('is-mounted');
    dialog!.setAttribute('aria-hidden', 'false');
    body!.scrollTop = 0;

    stopCarousel?.();
    stopCarousel = setupProjectCarousel(body!);

    const to = box!.getBoundingClientRect();
    body!.style.width = `${to.width}px`; // evita que el texto se reacomode mientras crece

    const surface = getComputedStyle(box!).backgroundColor;
    const clear = toTransparent(surface);

    const grow = box!.animate(
      [
        { ...frame(from), borderRadius: '16px', backgroundColor: clear, boxShadow: NO_SHADOW },
        { offset: 0.4, backgroundColor: surface, boxShadow: SHADOW },
        { ...frame(to), borderRadius: '20px', backgroundColor: surface, boxShadow: SHADOW },
      ],
      { duration: reduce ? 1 : 640, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
    body!.animate(
      [
        { opacity: 0, transform: 'translateY(14px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: reduce ? 1 : 420, delay: reduce ? 0 : 240, easing: 'ease-out', fill: 'backwards' },
    );
    closeBtn!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduce ? 1 : 300, delay: reduce ? 0 : 300, fill: 'backwards' });

    requestAnimationFrame(() => dialog!.classList.add('is-visible'));
    grow.onfinish = () => {
      body!.style.width = '';
      busy = false;
      closeBtn!.focus({ preventScroll: true });
    };
  }

  function close() {
    if (busy || !current) return;
    busy = true;
    const card = current;

    body!.scrollTop = 0;
    const from = box!.getBoundingClientRect();
    const to = card.getBoundingClientRect();
    body!.style.width = `${from.width}px`;

    const surface = getComputedStyle(box!).backgroundColor;
    const clear = toTransparent(surface);

    // La ventana se vuelve transparente mientras se encoge: al llegar es idéntica a la tarjeta.
    const shrink = box!.animate(
      [
        { ...frame(from), borderRadius: '20px', backgroundColor: surface, boxShadow: SHADOW },
        { offset: 0.55, backgroundColor: clear, boxShadow: NO_SHADOW },
        { ...frame(to), borderRadius: '16px', backgroundColor: clear, boxShadow: NO_SHADOW },
      ],
      { duration: reduce ? 1 : 520, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' },
    );
    const fadeBody = body!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 1 : 160, fill: 'forwards' });
    const fadeClose = closeBtn!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 1 : 120, fill: 'forwards' });
    dialog!.classList.remove('is-visible');

    shrink.onfinish = () => {
      shrink.cancel();
      fadeBody.cancel();
      fadeClose.cancel();
      body!.style.width = '';
      dialog!.classList.remove('is-mounted');
      dialog!.setAttribute('aria-hidden', 'true');
      root.classList.remove('dialog-open');
      root.style.paddingRight = '';
      setInert(false);
      current = null;
      busy = false;
      stopCarousel?.();
      stopCarousel = null;

      // Solo devolvemos el foco si se abrió con teclado (así el hover no queda "pegado").
      const trigger = card.querySelector<HTMLElement>('.project-card__open');
      if (openedWithKeyboard && trigger) trigger.focus({ preventScroll: true });
      else (document.activeElement as HTMLElement | null)?.blur?.();
    };
  }

  document.querySelectorAll<HTMLElement>('.project-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if ((e.target as Element).closest('a')) return;
      open(card, e.detail === 0);
    });
  });

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });

  addEventListener('keydown', (e) => {
    if (!current) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;

    // Mantiene el foco dentro del modal.
    const focusable = [...box.querySelectorAll<HTMLElement>('button, a[href]')].filter((n) => n.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    } else if (!box.contains(active)) {
      e.preventDefault();
      first.focus();
    }
  });
}
