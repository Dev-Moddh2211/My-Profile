import { getSettings } from './settings';

export function initScrollReveal(): void {
  const courseItems = Array.from(
    document.querySelectorAll<HTMLElement>('[data-course-reveal]')
  );
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (targets.length === 0 && courseItems.length === 0) return;

  if (getSettings().reducedEffects || !('IntersectionObserver' in window)) {
    targets.forEach((el) => {
      el.dataset.reveal = 'done';
    });
    courseItems.forEach((el) => (el.dataset.courseReveal = 'done'));
    return;
  }

  const vh = window.innerHeight || 900;
  const courseObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          el.dataset.courseReveal = 'done';
          courseObserver.unobserve(el);
        }
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
  );

  for (const el of courseItems) {
    if (el.getBoundingClientRect().top < vh * 0.92) {
      el.dataset.courseReveal = 'done';
    } else {
      el.dataset.courseReveal = 'pending';
      courseObserver.observe(el);
    }
  }

  const pending: HTMLElement[] = [];

  for (const el of targets) {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.92) {
      el.dataset.reveal = 'done';
    } else {
      el.dataset.reveal = 'pending';
      pending.push(el);
    }
  }

  if (pending.length === 0) return;

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          el.dataset.reveal = 'done';
          io.unobserve(el);
        }
      }
    },
    { threshold: 0.04, rootMargin: '0px 0px -20px 0px' }
  );

  pending.forEach((el) => io.observe(el));

  // Safety fallback: ensure no section can ever remain hidden
  window.setTimeout(() => {
    pending.forEach((el) => {
      if (el.dataset.reveal !== 'done') {
        el.dataset.reveal = 'done';
        io.unobserve(el);
      }
    });
  }, 1500);
}
