export function initContactReceipt(): void {
  const form = document.querySelector<HTMLFormElement>('[data-receipt-form]');
  if (!form) return;

  const orderEl = form.querySelector<HTMLElement>('[data-receipt-order]');
  const dateEl = form.querySelector<HTMLElement>('[data-receipt-date]');
  const msgEl = form.querySelector<HTMLTextAreaElement>('[data-receipt-msg]');
  const countEl = form.querySelector<HTMLElement>('[data-receipt-count]');
  const replyEl = form.querySelector<HTMLInputElement>('[data-receipt-reply]');
  const statusEl = form.querySelector<HTMLElement>('[data-receipt-status]');
  const submitBtn = form.querySelector<HTMLButtonElement>('[data-receipt-submit]');
  const paper = form.closest<HTMLElement>('.receipt-paper');

  if (orderEl) {
    orderEl.textContent = `DM-${Math.floor(1000000 + Math.random() * 8999999)}`;
  }
  if (dateEl) {
    dateEl.textContent = new Date().toISOString().slice(0, 10);
  }

  const mountTime = Date.now();

  msgEl?.addEventListener('input', () => {
    if (countEl) countEl.textContent = `${msgEl.value.length}/1000`;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!statusEl || !msgEl || !submitBtn) return;

    const hp = form.querySelector<HTMLInputElement>('input[name="botcheck"]');
    if (hp?.checked) return;

    if (Date.now() - mountTime < 3000) {
      statusEl.textContent = 'Please take a moment before sending.';
      return;
    }

    const message = msgEl.value.trim();
    if (!message) {
      statusEl.textContent = 'Please enter a message.';
      msgEl.focus();
      return;
    }

    submitBtn.disabled = true;
    statusEl.textContent = 'Printing...';

    try {
      const data = new FormData(form);
      const res = await fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Request failed');

      paper?.classList.add('is-printed');
      statusEl.textContent = 'Message received ✓';
      form.reset();
      if (countEl) countEl.textContent = '0/1000';
    } catch {
      const email = form.dataset.fallbackEmail ?? '';
      const subject = encodeURIComponent('Portfolio Contact');
      const body = encodeURIComponent(
        `${message}\n\nReply-to: ${replyEl?.value.trim() || 'N/A'}`
      );
      statusEl.innerHTML = `Could not send online. <a class="inline-link" href="mailto:${email}?subject=${subject}&body=${body}">Send via email &rarr;</a>`;
    } finally {
      submitBtn.disabled = false;
    }
  });
}
