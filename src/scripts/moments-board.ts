import { registerRaf } from './raf';
import { getSettings } from './settings';
import { playSound } from './sound';

export function initMomentsBoard(): void {
  const runway = document.querySelector<HTMLElement>('[data-cork-runway]');
  const exitEl = document.querySelector<HTMLElement>('[data-cork-exit]');
  const frame = document.querySelector<HTMLElement>('[data-cork-frame]');
  const board = document.querySelector<HTMLElement>('[data-moments-board]');
  const canvas = document.querySelector<HTMLElement>('[data-moments-canvas]');
  const blurOverlay = document.querySelector<HTMLElement>('[data-breakout-blur]');
  if (!board || !canvas || !frame || !runway) return;

  let restScale = 0.6;

  // Compute --rest scale (columnWidth / expandedWidth) via ResizeObserver
  const updateRestScale = () => {
    const colEl = document.querySelector<HTMLElement>('.hero-content');
    const colW = colEl ? colEl.getBoundingClientRect().width : 800;
    const expW = frame.offsetWidth || 1200;
    restScale = Math.min(1, Math.max(0.45, colW / expW));
    frame.style.setProperty('--rest', restScale.toFixed(4));
    exitEl?.style.setProperty('--rest', restScale.toFixed(4));
  };

  updateRestScale();
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(updateRestScale);
    ro.observe(document.documentElement);
  }

  // Lightbox with prev/next & arrow-key navigation + focus return
  const cards = Array.from(board.querySelectorAll<HTMLButtonElement>('.board-card'));
  const dialog = document.querySelector<HTMLDialogElement>('[data-board-lightbox]');
  const lbImg = dialog?.querySelector<HTMLImageElement>('[data-lightbox-img]');
  const lbCap = dialog?.querySelector<HTMLElement>('[data-lightbox-cap]');
  let activeIdx = 0;
  let lastTrigger: HTMLElement | null = null;

  const showSlide = (idx: number) => {
    if (!lbImg || !lbCap || cards.length === 0) return;
    activeIdx = (idx + cards.length) % cards.length;
    const card = cards[activeIdx];
    lbImg.src = card.dataset.fullSrc ?? '';
    lbImg.alt = card.dataset.caption ?? '';
    lbCap.textContent = card.dataset.caption ?? '';
  };

  const openLightbox = (idx: number, trigger: HTMLElement) => {
    if (!dialog) return;
    lastTrigger = trigger;
    showSlide(idx);
    playSound('pop');
    dialog.showModal();
  };

  dialog?.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => {
    showSlide(activeIdx - 1);
  });
  dialog?.querySelector('[data-lightbox-next]')?.addEventListener('click', () => {
    showSlide(activeIdx + 1);
  });
  dialog?.querySelector('[data-lightbox-close]')?.addEventListener('click', () => {
    dialog.close();
  });
  dialog?.addEventListener('close', () => {
    lastTrigger?.focus();
  });
  dialog?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      showSlide(activeIdx - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      showSlide(activeIdx + 1);
    }
  });

  if (getSettings().reducedEffects) {
    cards.forEach((c, i) => c.addEventListener('click', () => openLightbox(i, c)));
    return;
  }

  let nudgeStarted = false;
  let nudgeCancelled = false;
  let triggerSlideNudge: (() => void) | null = null;

  // Scroll-driven breakout runway progress via IntersectionObserver + shared rAF
  if (window.innerWidth >= 800 && 'IntersectionObserver' in window) {
    let unregBreakout: (() => void) | null = null;
    let curScale = restScale;
    let curTy = 28;
    let curRot = 1.2;
    let curBlur = 0;

    const smoothstep = (x: number) => x * x * (3 - 2 * x);

    const updateBreakout = () => {
      const r = runway.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const rawEntry = Math.max(0, Math.min(1, (vh * 0.92 - r.top) / (vh * 0.78)));
      const entryP = smoothstep(rawEntry);

      const scrolledPast = Math.max(0, -r.top);
      const exitTravel = vh * 0.26;
      const exitRatio = scrolledPast / exitTravel;
      const rawExit = Math.min(1, exitRatio);
      const exitP = smoothstep(rawExit);

      const exitTargetScale = restScale;
      const targetScale =
        exitP > 0
          ? 1 - (1 - exitTargetScale) * exitP
          : restScale + (1 - restScale) * entryP;
      const targetTy = exitP > 0 ? 0 : (1 - entryP) * 28;
      const targetRot = exitP > 0 ? -0.9 * exitP : (1 - entryP) * 1.2;
      const targetBlur = Math.max(0, entryP * (1 - exitP) * 0.92);

      curScale += (targetScale - curScale) * 0.22;
      curTy += (targetTy - curTy) * 0.22;
      curRot += (targetRot - curRot) * 0.22;
      curBlur += (targetBlur - curBlur) * 0.22;

      frame.style.setProperty('--scale', curScale.toFixed(4));
      frame.style.setProperty('--ty', `${curTy.toFixed(2)}px`);
      frame.style.setProperty('--rot', `${curRot.toFixed(3)}deg`);
      frame.style.setProperty('--p', entryP.toFixed(3));
      runway.style.setProperty('--slot-scale', (exitP > 0 ? curScale : 1).toFixed(4));
      exitEl?.style.setProperty('--exit', exitP.toFixed(3));
      exitEl?.style.setProperty('--board-opacity', (1 - exitP * 0.12).toFixed(3));

      const expanded = entryP > 0.35 && exitP < 0.65;
      document.documentElement.dataset.boardExpanded = expanded ? 'true' : 'false';

      if (entryP > 0.75) {
        triggerSlideNudge?.();
      }

      if (blurOverlay) {
        blurOverlay.style.opacity = curBlur < 0.01 ? '0' : curBlur.toFixed(3);
      }
    };

    const bio = new IntersectionObserver((entries) => {
      const visible = entries.some((e) => e.isIntersecting);
      if (visible && !unregBreakout) {
        unregBreakout = registerRaf(updateBreakout);
      } else if (!visible && unregBreakout) {
        unregBreakout();
        unregBreakout = null;
        document.documentElement.dataset.boardExpanded = 'false';
        if (blurOverlay) blurOverlay.style.opacity = '0';
      }
    });
    bio.observe(runway);
  }

  // Pan & zoom (plain wheel scrolls page; Ctrl/Cmd + wheel zooms)
  const hint = board.querySelector<HTMLElement>('[data-board-hint]');
  let tx = 0;
  let ty = 0;
  let scale = 1;
  let vx = 0;
  let vy = 0;
  let dragging = false;
  let moved = false;
  let lastX = 0;
  let lastY = 0;
  let unregInertia: (() => void) | null = null;
  const pointers = new Map<number, { x: number; y: number }>();
  let pinchDist = 0;

  const markInteracted = () => {
    nudgeCancelled = true;
    if (hint && hint.style.opacity !== '0') hint.style.opacity = '0';
  };

  const applyTransform = () => {
    scale = Math.min(2.2, Math.max(0.6, scale));
    tx = Math.min(360, Math.max(-520, tx));
    ty = Math.min(220, Math.max(-340, ty));
    canvas.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${scale.toFixed(3)})`;
  };

  triggerSlideNudge = () => {
    if (nudgeStarted || nudgeCancelled || getSettings().reducedEffects) return;
    nudgeStarted = true;
    const t0 = performance.now();
    const dur = 1150;
    const unregNudge = registerRaf((now) => {
      if (nudgeCancelled || dragging) {
        unregNudge();
        return;
      }
      const u = Math.min(1, (now - t0) / dur);
      const wave = Math.sin(u * Math.PI);
      tx = -42 * wave;
      ty = -8 * wave;
      applyTransform();
      if (u >= 1) {
        tx = 0;
        ty = 0;
        applyTransform();
        unregNudge();
      }
    });
  };

  const stopInertia = () => {
    if (unregInertia) {
      unregInertia();
      unregInertia = null;
    }
  };

  const startInertia = () => {
    stopInertia();
    unregInertia = registerRaf(() => {
      if (dragging || (Math.abs(vx) < 0.15 && Math.abs(vy) < 0.15)) {
        stopInertia();
        return;
      }
      tx += vx;
      ty += vy;
      vx *= 0.91;
      vy *= 0.91;
      applyTransform();
    });
  };

  board.querySelector('[data-board-reset]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    scale = 1;
    tx = 0;
    ty = 0;
    stopInertia();
    applyTransform();
  });

  board.querySelectorAll<HTMLButtonElement>('[data-board-zoom]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      markInteracted();
      scale *= btn.dataset.boardZoom === 'in' ? 1.18 : 0.85;
      applyTransform();
    });
  });

  board.querySelector('[data-board-fullscreen]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!document.fullscreenElement) {
      void frame.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  });

  board.addEventListener('pointerdown', (e) => {
    if (e.target instanceof Element && e.target.closest('.board-controls')) return;
    markInteracted();
    stopInertia();
    moved = false;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      vx = 0;
      vy = 0;
      board.setPointerCapture(e.pointerId);
    } else if (pointers.size === 2) {
      dragging = false;
      const [a, b] = Array.from(pointers.values());
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });

  board.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2) {
      const [a, b] = Array.from(pointers.values());
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0) {
        scale *= dist / pinchDist;
        applyTransform();
      }
      pinchDist = dist;
      return;
    }

    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
    lastX = e.clientX;
    lastY = e.clientY;
    tx += dx;
    ty += dy;
    vx = dx * 0.85;
    vy = dy * 0.85;
    applyTransform();
  });

  const endPointer = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (dragging && pointers.size === 0) {
      dragging = false;
      if (!moved) {
        const card =
          e.target instanceof Element
            ? e.target.closest<HTMLButtonElement>('.board-card')
            : null;
        if (card) {
          openLightbox(Number(card.dataset.idx ?? 0), card);
          return;
        }
      }
      startInertia();
    }
  };

  board.addEventListener('pointerup', endPointer);
  board.addEventListener('pointercancel', endPointer);

  board.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      markInteracted();
      scale *= e.deltaY < 0 ? 1.08 : 0.92;
      applyTransform();
    },
    { passive: false }
  );

  board.addEventListener('keydown', (e) => {
    const step = 36;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      tx += step;
      markInteracted();
      applyTransform();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      tx -= step;
      markInteracted();
      applyTransform();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      ty += step;
      markInteracted();
      applyTransform();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      ty -= step;
      markInteracted();
      applyTransform();
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      scale *= 1.15;
      markInteracted();
      applyTransform();
    } else if (e.key === '-') {
      e.preventDefault();
      scale *= 0.87;
      markInteracted();
      applyTransform();
    }
  });
}
