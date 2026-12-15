/**
 * Long pages (`ContentLayout.astro`): the reading-progress bar, the table of contents that
 * marks the section in view (`aria-current="true"`), and a copy-link button on each heading.
 * Without this file the contents are plain in-page links.
 */
const prose = document.querySelector<HTMLElement>('[data-prose]');
const progress = document.querySelector<HTMLElement>('[data-progress]');

if (prose && progress) {
  const update = () => {
    const box = prose.getBoundingClientRect();
    const total = box.height - window.innerHeight;
    const read = total > 0 ? Math.min(1, Math.max(0, -box.top / total)) : 1;
    progress.style.setProperty('--progress', read.toFixed(3));
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

const links = new Map<string, HTMLAnchorElement>();
for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-toc] a[href^="#"]')) {
  links.set(decodeURIComponent(link.hash.slice(1)), link);
}
if (links.size > 0) {
  const visible = new Set<string>();
  const headings = [...links.keys()].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
  const mark = () => {
    // The first heading in view, else the last one scrolled past.
    const current =
      headings.find((heading) => visible.has(heading.id)) ??
      [...headings].reverse().find((heading) => heading.getBoundingClientRect().top < 0);
    for (const [id, link] of links) link.setAttribute('aria-current', String(id === current?.id));
  };
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      }
      mark();
    },
    { rootMargin: '-64px 0px -60% 0px' },
  );
  headings.forEach((heading) => observer.observe(heading));
}

const copyStatus = document.querySelector<HTMLElement>('[data-copy-status]');
if (prose && navigator.clipboard) {
  for (const heading of prose.querySelectorAll<HTMLElement>('h2[id], h3[id]')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'arodoo-anchor';
    button.textContent = '#';
    button.setAttribute('aria-label', `${prose.dataset.copyLabel ?? ''}: ${heading.textContent ?? ''}`);
    button.addEventListener('click', async () => {
      const url = new URL(window.location.href);
      url.hash = heading.id;
      await navigator.clipboard.writeText(url.toString());
      if (copyStatus) copyStatus.textContent = prose.dataset.copiedLabel ?? '';
    });
    heading.append(button);
  }
}

export {};
