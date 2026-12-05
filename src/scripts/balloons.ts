import { getSettings } from './settings';

const COLORS = ['#2563EB', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

export function showVerdictToast(text: string, isOk = true): void {
  let toast = document.getElementById('verdict-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'verdict-toast';
    toast.setAttribute('aria-live', 'polite');
    toast.className = 'mono';
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '56px',
      right: '20px',
      zIndex: '80',
      padding: '6px 12px',
      borderRadius: '9999px',
      border: '1px solid var(--border-strong)',
      backgroundColor: 'var(--bg-elevated)',
      color: 'var(--text)',
      fontSize: '12px',
      boxShadow: 'var(--shadow-md)',
      transition: 'opacity 180ms ease, transform 180ms ease',
      pointerEvents: 'none',
    });
    document.body.appendChild(toast);
  }
  toast.textContent = text;
  toast.style.borderColor = isOk ? 'var(--accent)' : '#ef4444';
  toast.style.opacity = '1';
  toast.style.transform = 'translateY(0)';
  window.clearTimeout(Number(toast.dataset.tid ?? 0));
  const tid = window.setTimeout(() => {
    if (toast) toast.style.opacity = '0';
  }, 2400);
  toast.dataset.tid = String(tid);
}

export function releaseBalloons(): void {
  if (getSettings().reducedEffects) {
    showVerdictToast('Accepted ✓', true);
    return;
  }

  const wrap = document.createElement('div');
  wrap.setAttribute('aria-hidden', 'true');
  Object.assign(wrap.style, {
    position: 'fixed',
    inset: '0',
    pointerEvents: 'none',
    overflow: 'hidden',
    zIndex: '90',
  });

  const count = 12;
  for (let i = 0; i < count; i++) {
    const b = document.createElement('div');
    const left = 8 + ((i * 83) % 84);
    const delay = (i % 5) * 90;
    const dur = 2400 + (i % 4) * 200;
    const color = COLORS[i % COLORS.length];
    Object.assign(b.style, {
      position: 'absolute',
      left: `${left}%`,
      bottom: '-48px',
      width: '22px',
      height: '28px',
      borderRadius: '50% 50% 45% 45%',
      backgroundColor: color,
      opacity: '0.9',
      transform: 'translate3d(0,0,0)',
      transition: `transform ${dur}ms cubic-bezier(0.2,0.8,0.2,1) ${delay}ms, opacity 400ms ease ${dur - 400}ms`,
    });
    wrap.appendChild(b);
    requestAnimationFrame(() => {
      b.style.transform = `translate3d(${((i % 2 ? 1 : -1) * 24).toFixed(0)}px, -110vh, 0)`;
      b.style.opacity = '0';
    });
  }

  document.body.appendChild(wrap);
  showVerdictToast('Accepted ✓', true);
  window.setTimeout(() => wrap.remove(), 3100);
}
