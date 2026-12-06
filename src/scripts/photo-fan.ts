import { registerRaf } from './raf';

export function initPhotoFan(): void {
  const fan = document.querySelector<HTMLElement>('[data-photo-fan]');
  if (!fan) return;
  const items = Array.from(fan.querySelectorAll<HTMLButtonElement>('[data-fan-item]'));
  const reduced =
    document.documentElement.dataset.motion === 'reduced' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const images = Array.from(
    fan.querySelectorAll<HTMLImageElement>('.fan-image[data-src]')
  );
  const revealPhotos = () => {
    for (const image of images) {
      const src = image.dataset.src;
      if (!src || image.dataset.requested) continue;
      image.dataset.requested = 'true';
      image.addEventListener('load', () => (image.dataset.loaded = 'true'), {
        once: true,
      });
      image.src = src;
    }
  };
  if (document.readyState === 'complete') revealPhotos();
  else window.addEventListener('load', revealPhotos, { once: true });

  let visible = true;
  const observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    fan.dataset.paused = String(!visible);
  });
  observer.observe(document.querySelector('.hero') ?? fan);
  document.addEventListener('visibilitychange', () => {
    fan.dataset.paused = String(document.hidden || !visible);
  });

  const maxStagger = Math.max(
    ...items.map((item) => parseFloat(item.dataset.stagger ?? '0'))
  );
  const introDone = () => {
    items.forEach((item) => (item.dataset.landed = 'true'));
    fan.classList.add('landed');
    document.documentElement.dataset.introDone = 'true';
  };
  if (reduced || document.documentElement.dataset.intro !== 'play') introDone();
  else {
    const speed =
      Number.parseFloat(document.documentElement.dataset.introSpeed ?? '1') || 1;
    window.setTimeout(introDone, (380 + 640 + maxStagger) * speed);
  }

  fan.addEventListener('portfolio:intro-replay', () => {
    fan.classList.remove('landed');
    items.forEach((item) => delete item.dataset.landed);
    const speed =
      Number.parseFloat(document.documentElement.dataset.introSpeed ?? '1') || 1;
    window.setTimeout(introDone, (380 + 640 + maxStagger) * speed);
  });

  if (!CSS.supports('animation-timeline: scroll()') && !reduced) {
    let progress = 0;
    let lastScroll = 0;
    let unregisterScroll: (() => void) | null = null;
    const readScroll = () => {
      const hero = document.querySelector('.hero');
      progress = Math.max(
        0,
        Math.min(1, window.scrollY / Math.max(1, hero?.clientHeight ?? innerHeight * 0.6))
      );
      lastScroll = performance.now();
      if (unregisterScroll) return;
      unregisterScroll = registerRaf((now) => {
        items.forEach((item) => {
          const depth = Number(item.dataset.fanDepth ?? 1);
          const t = Number(item.dataset.fanT ?? 0);
          const scroll = item.querySelector<HTMLElement>('.fan-scroll');
          if (!scroll) return;
          scroll.style.setProperty('--fan-scroll-y', `${-170 * depth * progress}px`);
          scroll.style.setProperty(
            '--fan-scroll-r',
            `${(1 - progress) * Number(item.dataset.fanT) * 8}deg`
          );
          scroll.style.setProperty('--fan-scroll-opacity', String(1 - progress));
          item.style.setProperty('--fan-scroll-x', `${t * 6 * progress}vw`);
        });
        if (now - lastScroll > 120) {
          unregisterScroll?.();
          unregisterScroll = null;
        }
      });
    };
    window.addEventListener('scroll', readScroll, { passive: true });
  }

  if (reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let active = -1;
  let pointerX = 0.5;
  let current = 0;
  let lastMove = 0;
  let unregister: (() => void) | null = null;

  const pointerMove = (event: PointerEvent) => {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>(
      '[data-fan-item]'
    );
    const next = target ? items.indexOf(target) : -1;
    if (next !== active) {
      active = next;
      items.forEach((item, index) => {
        const distance = index - active;
        const spread =
          Math.abs(distance) <= 2
            ? Math.sign(distance) * (Math.abs(distance) === 1 ? 12 : 6)
            : 0;
        item.style.setProperty('--fan-dx', `${spread}px`);
        item.style.zIndex =
          index === active ? '20' : item.style.getPropertyValue('--fan-layer');
      });
    }
    pointerX = event.clientX / Math.max(1, window.innerWidth) - 0.5;
    lastMove = performance.now();
    if (!unregister)
      unregister = registerRaf((now) => {
        current += (pointerX * 28 - current) * 0.12;
        items.forEach((item) => {
          item.style.setProperty(
            '--fan-parallax',
            `${current * Number(item.style.getPropertyValue('--fan-depth') || 1)}px`
          );
        });
        if (now - lastMove > 400) {
          unregister?.();
          unregister = null;
        }
      });
  };
  fan.addEventListener('pointermove', pointerMove, { passive: true });
  fan.addEventListener('pointerleave', () => {
    active = -1;
    items.forEach((item) => {
      item.style.setProperty('--fan-dx', '0px');
      item.style.zIndex = item.style.getPropertyValue('--fan-layer');
    });
  });

  fan.addEventListener('click', (event) => {
    const trigger = (event.target as HTMLElement).closest<HTMLButtonElement>(
      '[data-fan-item]'
    );
    if (!trigger) return;
    const boardCard = document.querySelector<HTMLButtonElement>(
      `.board-card[data-idx="${items.indexOf(trigger)}"]`
    );
    const dialog = document.querySelector<HTMLDialogElement>('[data-board-lightbox]');
    const image = dialog?.querySelector<HTMLImageElement>('[data-lightbox-img]');
    const caption = dialog?.querySelector<HTMLElement>('[data-lightbox-cap]');
    if (!dialog || !image || !caption || !boardCard) return;
    const open = () => {
      image.src = boardCard.dataset.fullSrc ?? '';
      image.alt = boardCard.dataset.caption ?? '';
      caption.textContent = boardCard.dataset.caption ?? '';
      dialog.showModal();
      dialog.addEventListener(
        'close',
        () => {
          window.setTimeout(() => trigger.focus(), 0);
        },
        { once: true }
      );
    };
    const transitionDocument = document as Document & {
      startViewTransition?: (callback: () => void) => void;
    };
    if (transitionDocument.startViewTransition) {
      trigger.style.viewTransitionName = 'fan-photo';
      image.style.viewTransitionName = 'fan-photo';
      transitionDocument.startViewTransition(open).finished.finally(() => {
        trigger.style.viewTransitionName = '';
        image.style.viewTransitionName = '';
      });
    } else open();
  });
}
