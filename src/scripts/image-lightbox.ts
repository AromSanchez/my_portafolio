export interface LightboxImage {
  src: string;
  alt: string;
}

let activeClose: (() => void) | null = null;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function closeLightbox(): void {
  activeClose?.();
}

export function openLightbox(images: LightboxImage[], start = 0, onClose?: () => void): void {
  if (!images.length) return;
  activeClose?.();

  const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  let index = clamp(start, 0, images.length - 1);
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let panStartX = 0;
  let panStartY = 0;
  let pointerId = -1;

  const overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Visor de capturas');
  overlay.innerHTML = `
    <div class="lightbox__bar">
      <span class="lightbox__count" data-lb-count></span>
      <div class="lightbox__tools">
        <button class="lightbox__btn" type="button" data-lb-out aria-label="Alejar">−</button>
        <button class="lightbox__btn" type="button" data-lb-reset aria-label="Restablecer zoom">1×</button>
        <button class="lightbox__btn" type="button" data-lb-in aria-label="Acercar">+</button>
        <button class="lightbox__btn lightbox__btn--close" type="button" data-lb-close aria-label="Cerrar">×</button>
      </div>
    </div>
    <button class="lightbox__nav lightbox__nav--prev" type="button" data-lb-prev aria-label="Captura anterior">‹</button>
    <div class="lightbox__stage" data-lb-stage>
      <img class="lightbox__img" data-lb-img alt="" draggable="false" />
    </div>
    <button class="lightbox__nav lightbox__nav--next" type="button" data-lb-next aria-label="Captura siguiente">›</button>
    <p class="lightbox__hint">Rueda o doble clic para hacer zoom · Arrastra para mover</p>
  `;

  const count = overlay.querySelector<HTMLElement>('[data-lb-count]')!;
  const img = overlay.querySelector<HTMLImageElement>('[data-lb-img]')!;
  const stage = overlay.querySelector<HTMLElement>('[data-lb-stage]')!;
  const closeBtn = overlay.querySelector<HTMLButtonElement>('[data-lb-close]')!;
  const prevBtn = overlay.querySelector<HTMLButtonElement>('[data-lb-prev]')!;
  const nextBtn = overlay.querySelector<HTMLButtonElement>('[data-lb-next]')!;
  const zoomInBtn = overlay.querySelector<HTMLButtonElement>('[data-lb-in]')!;
  const zoomOutBtn = overlay.querySelector<HTMLButtonElement>('[data-lb-out]')!;
  const resetBtn = overlay.querySelector<HTMLButtonElement>('[data-lb-reset]')!;

  const applyTransform = (): void => {
    img.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    stage.classList.toggle('is-zoomed', zoom > 1);
  };

  const setZoom = (next: number): void => {
    zoom = clamp(next, 1, 5);
    if (zoom === 1) {
      panX = 0;
      panY = 0;
    }
    resetBtn.textContent = `${Math.round(zoom * 10) / 10}×`;
    applyTransform();
  };

  const render = (): void => {
    const image = images[index];
    img.src = image.src;
    img.alt = image.alt;
    count.textContent = `${index + 1} / ${images.length}`;
    const many = images.length > 1;
    prevBtn.hidden = !many;
    nextBtn.hidden = !many;
    setZoom(1);
  };

  const go = (delta: number): void => {
    index = (index + delta + images.length) % images.length;
    render();
  };

  const onPointerDown = (event: PointerEvent): void => {
    if (zoom <= 1 || event.button !== 0) return;
    dragging = true;
    pointerId = event.pointerId;
    stage.classList.add('is-dragging');
    stage.setPointerCapture(pointerId);
    dragStartX = event.clientX;
    dragStartY = event.clientY;
    panStartX = panX;
    panStartY = panY;
    event.preventDefault();
  };

  const onPointerMove = (event: PointerEvent): void => {
    if (!dragging) return;
    panX = panStartX + (event.clientX - dragStartX);
    panY = panStartY + (event.clientY - dragStartY);
    applyTransform();
  };

  const endDrag = (): void => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    if (pointerId !== -1) {
      try {
        stage.releasePointerCapture(pointerId);
      } catch {}
      pointerId = -1;
    }
  };

  const onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    setZoom(zoom - Math.sign(event.deltaY) * 0.25);
  };

  const onDoubleClick = (): void => {
    setZoom(zoom > 1 ? 1 : 2.5);
  };

  function close(): void {
    removeEventListener('keydown', onKey, true);
    overlay.remove();
    if (activeClose === close) activeClose = null;
    trigger?.focus({ preventScroll: true });
    onClose?.();
  }

  function onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      event.stopPropagation();
      go(event.key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (event.key === '+' || event.key === '=') {
      event.stopPropagation();
      setZoom(zoom + 0.25);
      return;
    }
    if (event.key === '-') {
      event.stopPropagation();
      setZoom(zoom - 0.25);
      return;
    }
    if (event.key !== 'Tab') return;

    event.stopPropagation();
    const focusable = Array.from(overlay.querySelectorAll<HTMLElement>('button:not([hidden])'));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !overlay.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !overlay.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => go(-1));
  nextBtn.addEventListener('click', () => go(1));
  zoomInBtn.addEventListener('click', () => setZoom(zoom + 0.5));
  zoomOutBtn.addEventListener('click', () => setZoom(zoom - 0.5));
  resetBtn.addEventListener('click', () => setZoom(1));
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  stage.addEventListener('wheel', onWheel, { passive: false });
  img.addEventListener('dblclick', onDoubleClick);
  addEventListener('keydown', onKey, true);

  document.body.appendChild(overlay);
  render();
  closeBtn.focus();
  activeClose = close;
}
