(() => {
  'use strict';

  const base = SesameParser.base;
  const isCurrent = /^\/admin\/users\/checks(?:\/0)?\/?$/.test(location.pathname);
  let lastSignature = '';
  const consentVersion = '1';

  async function consented() {
    const { privacyConsentVersion } = await chrome.storage.local.get('privacyConsentVersion');
    return privacyConsentVersion === consentVersion;
  }

  if (!isCurrent && !/^\/admin\/users\/checks\/[^/]+\/\d{4}-\d{2}\/?$/.test(location.pathname)) return;

  async function sendRecord(data, current) {
    const response = await chrome.runtime.sendMessage({ type: 'store-capture', data, isCurrent: current });
    return response?.ok === true;
  }

  async function captureVisiblePage() {
    if (!await consented()) return false;
    const data = SesameParser.read(document, location.href);
    if (!data) return false;
    const signature = JSON.stringify([data.period, data.identity?.id, data.days, data.official, data.todayRegisteredMinutes]);
    if (signature === lastSignature) return true;
    const saved = await sendRecord(data, isCurrent);
    if (saved) lastSignature = signature;
    return saved;
  }

  async function fetchMonth(url, currentId, current) {
    const target = new URL(url, location.origin);
    if (target.origin !== location.origin || !/^\/admin\/users\/checks\/[^/]+\/\d{4}-\d{2}\/?$/.test(target.pathname)) {
      throw new Error('Ruta de Sesame no válida');
    }
    const response = await fetch(target.href, {
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('Sesame no ha devuelto el mes');
    const html = await response.text();
    const page = new DOMParser().parseFromString(html, 'text/html');
    const data = SesameParser.read(page, target.href);
    if (!data || data.identity?.id !== currentId) throw new Error('No se pudo confirmar la cuenta Sesame');
    if (!await sendRecord(data, current)) throw new Error('No se pudo guardar el mes localmente');
  }

  async function poll(history) {
    if (!await consented()) return { ok: false, requiresConsent: true };
    try {
      const response = await fetch(base, {
        credentials: 'same-origin',
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(15000)
      });
      if (!response.ok) throw new Error('No se pudo abrir Mis fichajes');
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const current = SesameParser.read(page, base);
      if (!current?.identity?.id) throw new Error('No se pudo identificar la cuenta Sesame');
      if (!await sendRecord(current, true)) throw new Error('No se pudo guardar el mes actual');

      let completed = 1;
      let failed = 0;
      let historyNote = '';
      if (history) {
        const settingsKey = `profile:${current.identity.id}:settings`;
        const settings = (await chrome.storage.local.get(settingsKey))[settingsKey] || {};
        const start = typeof settings.start === 'string' && /^(19|20)\d{2}-\d{2}-\d{2}$/.test(settings.start)
          ? settings.start.slice(0, 7)
          : null;
        const range = start ? MJHistory.monthsBefore(start, current.period) : null;
        const months = range?.valid
          ? range.months
          : current.links
            .map(link => ({ link, period: new URL(link).pathname.match(/\/(\d{4}-\d{2})\/?$/)?.[1] }))
            .filter(item => item.period && item.period < current.period)
            .map(item => item.period);
        const uniqueMonths = [...new Set(months)];
        const urls = range?.valid
          ? uniqueMonths.map(period => `${location.origin}/admin/users/checks/${current.identity.id}/${period}`)
          : current.links.filter(link => new URL(link).pathname.match(/\/(\d{4}-\d{2})\/?$/)?.[1] < current.period);

        historyNote = range?.valid
          ? range.limited
            ? 'Se consultaron como máximo los 120 meses más recientes.'
            : uniqueMonths.length
              ? `Historial consultado desde ${start}.`
              : 'No hay meses anteriores a la fecha de incorporación dentro del periodo actual.'
          : 'Para completar desde la incorporación, indica la fecha en Ajustes.';

        let next = 0;
        const workers = Array.from({ length: Math.min(3, urls.length) }, async () => {
          while (next < urls.length) {
            const url = urls[next++];
            try {
              await fetchMonth(url, current.identity.id, false);
              completed++;
            } catch {
              failed++;
            }
          }
        });
        await Promise.all(workers);
      }

      const key = `profile:${current.identity.id}:pollStatus`;
      await chrome.storage.local.set({
        [key]: {
          ok: true,
          at: new Date().toISOString(),
          completed,
          failed,
          message: failed ? 'Algunos meses no se pudieron consultar.' : ''
        }
      });
      return {
        ok: true,
        completed,
        failed,
        message: history ? `${historyNote} ${failed ? `${failed} mes(es) no se pudieron consultar.` : ''}`.trim() : ''
      };
    } catch {
      return { ok: false };
    }
  }

  if (isCurrent) poll(false).catch(() => {});
  else captureVisiblePage().catch(() => {});

  chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (sender.id !== chrome.runtime.id) return;
    if (message?.type === 'capture') {
      captureVisiblePage().then(ok => reply({ ok })).catch(() => reply({ ok: false }));
      return true;
    }
    if (message?.type === 'poll') {
      poll(message.history === true).then(reply);
      return true;
    }
  });
})();
