/**
 * Carrusel del detalle de proyecto.
 * Se monta sobre el contenido clonado por el modal (scripts/project-dialog.ts), por eso
 * recibe el contenedor y devuelve una función para limpiar listeners e intervalos al cerrar.
 */

import { closeLightbox, openLightbox } from './image-lightbox';

const AUTOPLAY_MS = 5200;

export function setupProjectCarousel(root: HTMLElement): () => void {
  // Diagrama de despliegue (independiente del carrusel): se abre en el visor con zoom.
  const deploymentZoom = root.querySelector<HTMLButtonElement>('[data-deployment-zoom]');
  const deploymentImg = deploymentZoom?.querySelector('img');
  let stopDeployment = (): void => {};
  if (deploymentZoom && deploymentImg) {
    const image = { src: deploymentImg.getAttribute('src') ?? '', alt: deploymentImg.getAttribute('alt') ?? '' };
    const onDeploymentZoom = (): void => openLightbox([image], 0);
    deploymentZoom.addEventListener('click', onDeploymentZoom);
    stopDeployment = () => {
      deploymentZoom.removeEventListener('click', onDeploymentZoom);
      closeLightbox();
    };
  }

  const carousel = root.querySelector<HTMLElement>('[data-carousel]');
  const track = carousel?.querySelector<HTMLElement>('[data-carousel-track]');
  if (!carousel || !track) return stopDeployment;

  const slides = Array.from(track.querySelectorAll<HTMLElement>('[data-carousel-slide]'));
  const prev = carousel.querySelector<HTMLButtonElement>('[data-carousel-prev]');
  const next = carousel.querySelector<HTMLButtonElement>('[data-carousel-next]');
  const dots = Array.from(carousel.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]'));
  const zoomButtons = Array.from(carousel.querySelectorAll<HTMLButtonElement>('[data-carousel-zoom]'));
  const images = slides.map((slide) => {
    const img = slide.querySelector('img');
    return { src: img?.getAttribute('src') ?? '', alt: img?.getAttribute('alt') ?? '' };
  });
  if (slides.length < 2) return stopDeployment;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let timer: number | undefined;
  let current = 0;

  const indexFromScroll = (): number => {
    if (!track.clientWidth) return current;
    const raw = Math.round(track.scrollLeft / track.clientWidth);
    return Math.min(slides.length - 1, Math.max(0, raw));
  };

  const paint = (index: number): void => {
    current = index;
    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-current', active ? 'true' : 'false');
    });
  };

  const goTo = (index: number): void => {
    const target = (index + slides.length) % slides.length;
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: reduce.matches ? 'auto' : 'smooth',
    });
    paint(target);
  };

  const stop = (): void => {
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  };

  const start = (): void => {
    stop();
    if (reduce.matches || document.hidden) return;
    timer = window.setInterval(() => {
      if (!carousel.isConnected) return;
      goTo(current + 1);
    }, AUTOPLAY_MS);
  };

  const onScroll = (): void => paint(indexFromScroll());
  const onPrev = (): void => {
    goTo(current - 1);
    start();
  };
  const onNext = (): void => {
    goTo(current + 1);
    start();
  };
  const onDot = (event: Event): void => {
    goTo(Number((event.currentTarget as HTMLButtonElement).dataset.index ?? 0));
    start();
  };
  const onFocusOut = (event: FocusEvent): void => {
    if (!carousel.contains(event.relatedTarget as Node | null)) start();
  };
  const onVisibility = (): void => {
    if (document.hidden) stop();
    else start();
  };
  const onZoom = (event: Event): void => {
    const button = event.currentTarget as HTMLButtonElement;
    stop();
    openLightbox(images, Number(button.dataset.index ?? current), start);
  };

  track.addEventListener('scroll', onScroll, { passive: true });
  prev?.addEventListener('click', onPrev);
  next?.addEventListener('click', onNext);
  dots.forEach((dot) => dot.addEventListener('click', onDot));
  zoomButtons.forEach((button) => button.addEventListener('click', onZoom));

  carousel.addEventListener('pointerenter', stop);
  carousel.addEventListener('pointerleave', start);
  carousel.addEventListener('focusin', stop);
  carousel.addEventListener('focusout', onFocusOut);
  document.addEventListener('visibilitychange', onVisibility);

  paint(0);
  start();

  return () => {
    closeLightbox();
    stopDeployment();
    stop();
    track.removeEventListener('scroll', onScroll);
    prev?.removeEventListener('click', onPrev);
    next?.removeEventListener('click', onNext);
    dots.forEach((dot) => dot.removeEventListener('click', onDot));
    zoomButtons.forEach((button) => button.removeEventListener('click', onZoom));
    carousel.removeEventListener('pointerenter', stop);
    carousel.removeEventListener('pointerleave', start);
    carousel.removeEventListener('focusin', stop);
    carousel.removeEventListener('focusout', onFocusOut);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
