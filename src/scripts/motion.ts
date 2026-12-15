/**
 * Page motion, loaded on every page from `Base.astro`. Each effect only decorates: the page is
 * complete without this file, and under `prefers-reduced-motion: reduce` it does nothing that
 * moves (reveals are shown at once, counters show their final value).
 *
 * - `[data-reveal]`       fades up when it scrolls into view (CSS in global.css).
 * - `[data-flow]`         the business-flow card: lights one `[data-flow-step]` at a time.
 * - `[data-tilt]`         tilts toward a fine pointer, with a glow where the pointer is.
 * - `[data-count]`        counts up to its own text once in view.
 * - `.arodoo-cursor-glow`  follows the pointer.
 */
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function onceVisible(elements: Iterable<Element>, callback: (element: Element) => void): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        callback(entry.target);
      }
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  for (const element of elements) observer.observe(element);
}

const reveals = document.querySelectorAll('[data-reveal]');
if (still) reveals.forEach((element) => element.classList.add('is-visible'));
else onceVisible(reveals, (element) => element.classList.add('is-visible'));

for (const flow of document.querySelectorAll<HTMLElement>('[data-flow]')) {
  const steps = [...flow.querySelectorAll<HTMLElement>('[data-flow-step]')];
  if (steps.length === 0) continue;
  let active = 0;
  const show = () => steps.forEach((step, index) => step.toggleAttribute('data-active', index === active));
  show();
  if (still) continue;
  let timer: number | undefined;
  const start = () => {
    timer ??= window.setInterval(() => {
      active = (active + 1) % steps.length;
      show();
    }, 1600);
  };
  const stop = () => {
    window.clearInterval(timer);
    timer = undefined;
  };
  // Runs only while the card is on screen, so a background tab or a scrolled page costs nothing.
  new IntersectionObserver(([entry]) => (entry?.isIntersecting ? start() : stop())).observe(flow);
}

if (finePointer && !still) {
  for (const card of document.querySelectorAll<HTMLElement>('[data-tilt]')) {
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width;
      const y = (event.clientY - box.top) / box.height;
      card.style.setProperty('--tilt-x', `${(0.5 - y) * 6}deg`);
      card.style.setProperty('--tilt-y', `${(x - 0.5) * 6}deg`);
      card.style.setProperty('--glow-x', `${x * 100}%`);
      card.style.setProperty('--glow-y', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  }

  const glow = document.querySelector<HTMLElement>('.arodoo-cursor-glow');
  if (glow) {
    window.addEventListener(
      'pointermove',
      (event) => {
        glow.style.setProperty('--cursor-x', `${event.clientX}px`);
        glow.style.setProperty('--cursor-y', `${event.clientY}px`);
      },
      { passive: true },
    );
  }
}

const counters = document.querySelectorAll<HTMLElement>('[data-count]');
if (!still) {
  onceVisible(counters, (element) => {
    const el = element as HTMLElement;
    const final = el.textContent ?? '';
    const target = Number(final.replace(/[^\d.]/g, ''));
    if (!Number.isFinite(target) || target === 0) return;
    const format = (value: number) => final.replace(/[\d,.]+/, Math.round(value).toLocaleString('en'));
    const started = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 1200);
      el.textContent = format(target * (1 - (1 - progress) ** 3));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = final;
    };
    requestAnimationFrame(tick);
  });
}

export {};
