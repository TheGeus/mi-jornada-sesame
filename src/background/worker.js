'use strict';

importScripts('../content/history.js');

const base = 'https://panel.sesametime.com/admin/users/checks/0';
const origin = new URL(base).origin;
const profilePrefix = id => `profile:${id}:`;
const consentVersion = '1';
const dashboardWindowKey = 'dashboardWindowId';
let dashboardOpening = null;

async function openDashboard() {
  if (dashboardOpening) return dashboardOpening;
  dashboardOpening = (async () => {
  const { [dashboardWindowKey]: existingId } = await chrome.storage.session.get(dashboardWindowKey);
  if (Number.isInteger(existingId)) {
    try {
      await chrome.windows.update(existingId, { focused: true });
      return;
    } catch {
      await chrome.storage.session.remove(dashboardWindowKey);
    }
  }
  const opened = await chrome.windows.create({
    url: chrome.runtime.getURL('src/popup/widget.html?window=1'),
    type: 'popup',
    width: 620,
    height: 840,
    focused: true
  });
  if (Number.isInteger(opened.id)) await chrome.storage.session.set({ [dashboardWindowKey]: opened.id });
  })().finally(() => {
    dashboardOpening = null;
  });
  return dashboardOpening;
}

chrome.action.onClicked.addListener(() => openDashboard().catch(() => {}));
chrome.windows.onRemoved.addListener(async id => {
  const { [dashboardWindowKey]: currentId } = await chrome.storage.session.get(dashboardWindowKey);
  if (id === currentId) await chrome.storage.session.remove(dashboardWindowKey);
});

async function consented() {
  const { privacyConsentVersion } = await chrome.storage.local.get('privacyConsentVersion');
  return privacyConsentVersion === consentVersion;
}

let activeSync = null;
let offscreenCreation = null;
let writeQueue = Promise.resolve();

async function ensureOffscreenDocument() {
  if (await chrome.offscreen.hasDocument()) return;
  if (!offscreenCreation) {
    offscreenCreation = chrome.offscreen.createDocument({
      url: 'src/offscreen/offscreen.html',
      reasons: ['DOM_PARSER'],
      justification: 'Interpretar la página HTML de Sesame sin ejecutar sus scripts.'
    }).finally(() => {
      offscreenCreation = null;
    });
  }
  await offscreenCreation;
}

function isChecksUrl(url) {
  return url.origin === origin && (
    url.pathname === new URL(base).pathname ||
    /^\/admin\/users\/checks\/[a-zA-Z0-9-]{8,80}\/20\d{2}-(0[1-9]|1[0-2])\/?$/.test(url.pathname)
  ) && !url.search && !url.hash;
}

async function parsePage(url) {
  const target = new URL(url);
  if (!isChecksUrl(target)) throw new Error('Ruta de Sesame no válida');

  const response = await fetch(target.href, {
    credentials: 'include',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) {
    throw new Error('Respuesta de Sesame no válida');
  }

  await ensureOffscreenDocument();
  const result = await chrome.runtime.sendMessage({
    type: 'parse-offscreen',
    html: await response.text(),
    url: target.href
  });
  if (!result?.data) throw new Error('No se pudo interpretar la página de Sesame');
  return result.data;
}

function save(data, isCurrent) {
  const job = writeQueue.catch(() => {}).then(() => saveRecord(data, isCurrent));
  writeQueue = job;
  return job;
}

async function saveRecord(data, isCurrent) {
  if (!await consented()) throw new Error('Falta el consentimiento local');
  const id = data?.identity?.id;
  if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(id)) {
    throw new Error('No se pudo confirmar la cuenta Sesame');
  }
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(data.period || '') || !Array.isArray(data.days)) {
    throw new Error('El mes de Sesame no tiene un formato válido');
  }
  if (!Number.isFinite(Date.parse(data.observedAt)) || data.days.length > 31) {
    throw new Error('La lectura de Sesame está incompleta');
  }
  const expectedDays = new Date(Date.UTC(Number(data.period.slice(0, 4)), Number(data.period.slice(5, 7)), 0)).getUTCDate();
  for (let index = 0; index < data.days.length; index++) {
    const day = data.days[index];
    const expectedDate = `${data.period}-${String(index + 1).padStart(2, '0')}`;
    if (!day || day.date !== expectedDate) {
      throw new Error('El mes de Sesame contiene días inválidos');
    }
  }
  if (data.days.length !== expectedDays) throw new Error('Faltan días en la lectura de Sesame');
  const prefix = profilePrefix(id);
  const periodKey = `${prefix}period:${data.period}`;
  const old = (await chrome.storage.local.get(periodKey))[periodKey];
  if (old?.observedAt && old.observedAt > data.observedAt) return;

  const { identity, links, todayRegisteredMinutes, ...period } = data;
  const update = {
    [periodKey]: period,
    [`${prefix}meta`]: {
      id,
      name: String(identity.name || 'Perfil Sesame').slice(0, 100),
      lastSeen: data.observedAt
    }
  };

  if (isCurrent) {
    update.activeProfileId = id;
    update[`${prefix}latestPeriod`] = data.period;
    update[`${prefix}todayOfficial`] = {
      minutes: todayRegisteredMinutes,
      observedAt: data.observedAt
    };
    update[`${prefix}pollStatus`] = {
      ok: true,
      at: data.observedAt,
      source: 'sesame'
    };
  }

  await chrome.storage.local.set(update);
}

async function storeHistory(current) {
  const id = current.identity.id;
  const prefix = profilePrefix(id);
  const settingsKey = `${prefix}settings`;
  const settings = (await chrome.storage.local.get(settingsKey))[settingsKey] || {};
  const range = MJHistory.monthsBefore(settings.start, current.period);
  let urls;
  let message;

  if (range.valid) {
    urls = range.months.map(period => `${origin}/admin/users/checks/${id}/${period}`);
    message = range.limited
      ? 'Se consultaron como máximo los 120 meses más recientes.'
      : `Historial consultado desde ${settings.start}.`;
    if (!range.months.length) message = 'No hay meses anteriores a la fecha de incorporación dentro del periodo actual.';
  } else {
    urls = current.links.filter(link => {
      const period = new URL(link).pathname.match(/\/(\d{4}-\d{2})\/?$/)?.[1];
      return period && period < current.period;
    });
    message = 'Para cargar todos los meses, configura primero la fecha de incorporación.';
  }

  let next = 0;
  let completed = 1;
  let failed = 0;
  const workers = Array.from({ length: Math.min(3, urls.length) }, async () => {
    while (next < urls.length) {
      const url = urls[next++];
      try {
        const month = await parsePage(url);
        if (month.identity?.id !== id) throw new Error('La cuenta no coincide');
        await save(month, false);
        completed++;
      } catch {
        failed++;
      }
    }
  });

  await Promise.all(workers);
  return { completed, failed, message };
}

async function sync(history = false) {
  if (activeSync) return activeSync;
  activeSync = (async () => {
    try {
      if (!await consented()) return { ok: false, requiresConsent: true };
      const current = await parsePage(base);
      if (!current.identity?.id) throw new Error('No se pudo identificar la cuenta Sesame');
      await save(current, true);

      const historyResult = history
        ? await storeHistory(current)
        : { completed: 1, failed: 0, message: '' };
      const prefix = profilePrefix(current.identity.id);
      await chrome.storage.local.set({
        [`${prefix}pollStatus`]: {
          ok: true,
          at: new Date().toISOString(),
          completed: historyResult.completed,
          failed: historyResult.failed,
          source: 'direct'
        }
      });

      const failureNote = historyResult.failed
        ? `${historyResult.failed} mes(es) no se pudieron consultar.`
        : '';
      return {
        ok: true,
        completed: historyResult.completed,
        failed: historyResult.failed,
        message: [historyResult.message, failureNote].filter(Boolean).join(' ')
      };
    } catch {
      const { activeProfileId } = await chrome.storage.local.get('activeProfileId');
      if (activeProfileId) {
        await chrome.storage.local.set({
          [`${profilePrefix(activeProfileId)}pollStatus`]: {
            ok: false,
            at: new Date().toISOString(),
            message: 'Sin acceso. Abre Mis fichajes o revisa tu sesión de Sesame.'
          }
        });
      }
      return { ok: false };
    }
  })().finally(() => {
    activeSync = null;
  });
  return activeSync;
}

function isPersonalChecksPage(senderUrl) {
  try {
    const url = new URL(senderUrl);
    return url.origin === origin && /^\/admin\/users\/checks(?:\/0|\/[a-zA-Z0-9-]{8,80}\/20\d{2}-(0[1-9]|1[0-2]))?\/?$/.test(url.pathname);
  } catch {
    return false;
  }
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return;
  if (message?.type === 'sync-direct') {
    sync(message.history === true).then(reply);
    return true;
  }
  if (message?.type === 'store-capture' && isPersonalChecksPage(sender.url)) {
    save(message.data, message.isCurrent === true)
      .then(() => reply({ ok: true }))
      .catch(() => reply({ ok: false }));
    return true;
  }
});

async function configureRefreshAlarm() {
  if (!await consented()) { await chrome.alarms.clear('sesame-refresh'); return; }
  const { activeProfileId } = await chrome.storage.local.get('activeProfileId');
  const key = activeProfileId ? `${profilePrefix(activeProfileId)}settings` : null;
  const settings = key ? (await chrome.storage.local.get(key))[key] : null;
  if (settings?.autoPoll) await chrome.alarms.create('sesame-refresh', { periodInMinutes: 5 });
  else await chrome.alarms.clear('sesame-refresh');
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.activeProfileId || Object.keys(changes).some(key => key.endsWith(':settings')))) {
    configureRefreshAlarm();
  }
});

chrome.runtime.onInstalled.addListener(configureRefreshAlarm);
chrome.runtime.onStartup.addListener(configureRefreshAlarm);
chrome.alarms.onAlarm.addListener(async alarm => {
  if (alarm.name !== 'sesame-refresh') return;
  const result = await sync(false);
  if (result.ok) return;

  for (const tab of await chrome.tabs.query({})) {
    if (!tab.id) continue;
    try {
      const response = await chrome.tabs.sendMessage(tab.id, { type: 'poll', history: false });
      if (response?.ok) break;
    } catch {}
  }
});
