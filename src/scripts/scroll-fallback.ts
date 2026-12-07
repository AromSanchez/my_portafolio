/**
 * Respaldo para navegadores sin `animation-timeline` (Firefox, Safari < 26):
 * reproduce con JS el efecto del header y la aparición/desaparición de bloques.
 * En navegadores compatibles no hace nada (lo resuelve effects.css).
 */
export function initScrollFallback(): void {
  if (window.CSS?.supports?.('animation-timeline: scroll()')) return;

  const root = document.documentElement;
  const header = document.querySelector<HTMLElement>('.site-header');
  root.classList.add('js-fallback');

  if (header) {
    const update = () => {
      header.classList.toggle('is-scrolled', scrollY > 20);
      header.classList.toggle('has-name', scrollY > 200);
    };
    addEventListener('scroll', update, { passive: true });
    update();
  }

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.target.classList.toggle('is-visible', e.isIntersecting)),
    { threshold: 0.15, rootMargin: '-60px 0px -40px 0px' },
  );
  root.classList.add('js-reveal');
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}
