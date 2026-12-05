export function initBayesWidget(root: HTMLElement): void {
  const sensRange = root.querySelector<HTMLInputElement>('[data-bayes="sens-range"]');
  const sensNum = root.querySelector<HTMLInputElement>('[data-bayes="sens-num"]');
  const specRange = root.querySelector<HTMLInputElement>('[data-bayes="spec-range"]');
  const specNum = root.querySelector<HTMLInputElement>('[data-bayes="spec-num"]');
  const prevRange = root.querySelector<HTMLInputElement>('[data-bayes="prev-range"]');
  const prevNum = root.querySelector<HTMLInputElement>('[data-bayes="prev-num"]');
  const presetBtn = root.querySelector<HTMLButtonElement>('[data-bayes="preset"]');
  const outputEl = root.querySelector<HTMLElement>('[data-bayes="output"]');
  const canvas = root.querySelector<HTMLCanvasElement>('[data-bayes="canvas"]');

  if (
    !sensRange ||
    !sensNum ||
    !specRange ||
    !specNum ||
    !prevRange ||
    !prevNum ||
    !outputEl ||
    !canvas
  ) {
    return;
  }

  const ctx = canvas.getContext('2d');

  const draw = () => {
    const sens = Math.min(100, Math.max(1, Number(sensNum.value) || 90)) / 100;
    const spec = Math.min(100, Math.max(1, Number(specNum.value) || 90)) / 100;
    const oneIn = Math.min(1000, Math.max(2, Number(prevNum.value) || 100));

    const total = 1000;
    const sick = Math.max(1, Math.round(total / oneIn));
    const healthy = total - sick;

    const tp = Math.round(sick * sens);
    const fn = sick - tp;
    const tn = Math.round(healthy * spec);
    const fp = healthy - tn;

    const totalPos = tp + fp;
    const exactPct = totalPos > 0 ? ((tp / totalPos) * 100).toFixed(2) : '0.00';

    outputEl.textContent = `Of ${totalPos} positive results, ${tp} are real: ${exactPct}%`;

    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const cols = 40;
    const rows = 25;
    const cellW = w / cols;
    const cellH = h / rows;
    const r = Math.min(cellW, cellH) * 0.34;
    const isDark = document.documentElement.dataset.theme === 'dark';

    const colors: string[] = [];
    for (let i = 0; i < tp; i++) colors.push('#2563EB');
    for (let i = 0; i < fp; i++) colors.push('#F59E0B');
    for (let i = 0; i < fn; i++) colors.push('#EF4444');
    while (colors.length < total) colors.push(isDark ? '#333333' : '#D6D6D2');

    for (let idx = 0; idx < total; idx++) {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      ctx.beginPath();
      ctx.arc(col * cellW + cellW / 2, row * cellH + cellH / 2, r, 0, Math.PI * 2);
      ctx.fillStyle = colors[idx];
      ctx.fill();
    }
  };

  const syncPair = (range: HTMLInputElement, num: HTMLInputElement) => {
    range.addEventListener('input', () => {
      num.value = range.value;
      draw();
    });
    num.addEventListener('input', () => {
      range.value = num.value;
      draw();
    });
  };

  syncPair(sensRange, sensNum);
  syncPair(specRange, specNum);
  syncPair(prevRange, prevNum);

  presetBtn?.addEventListener('click', () => {
    sensRange.value = sensNum.value = '90';
    specRange.value = specNum.value = '90';
    prevRange.value = prevNum.value = '100';
    draw();
  });

  draw();
}
