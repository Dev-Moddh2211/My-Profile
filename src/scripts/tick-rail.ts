export function initTickRail(): void {
  const rail = document.querySelector<HTMLElement>('[data-tick-rail]');
  if (!rail) return;

  const links = Array.from(
    rail.querySelectorAll<HTMLAnchorElement>('[data-tick-target]')
  );
  if (links.length === 0) return;

  const setActive = (id: string) => {
    for (const link of links) {
      const isMatch = link.dataset.tickTarget === id;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  };

  const sections = links
    .map((l) => document.getElementById(l.dataset.tickTarget ?? ''))
    .filter((el): el is HTMLElement => el !== null);

  if (sections.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      }
    },
    { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
  );

  for (const sec of sections) observer.observe(sec);

  rail.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('a') : null;
    if (!target) return;
    const id = target.dataset.tickTarget;
    const section = id ? document.getElementById(id) : null;
    if (!section) return;

    event.preventDefault();
    const reduced =
      document.documentElement.dataset.motion === 'reduced' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    setActive(id!);
  });
}
