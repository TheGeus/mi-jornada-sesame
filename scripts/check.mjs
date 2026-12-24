import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import vm from 'node:vm';

const manifest = JSON.parse(await readFile('manifest.json', 'utf8'));
const popupPath = manifest.action.default_popup;
const html = await readFile(popupPath, 'utf8');
const widget = await readFile('src/popup/widget.js', 'utf8');

async function sourceFiles(directory = '.') {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) found.push(...await sourceFiles(path));
    else if (!entry.name.endsWith('.png')) found.push(path);
  }
  return found;
}

assert.equal(manifest.manifest_version, 3, 'La extensión debe usar Manifest V3');
assert.ok(!existsSync('Actualizar-desde-Git.cmd'), 'No se distribuyen scripts de instalación que ejecuten cambios locales');
assert.ok(existsSync('LICENSE') && existsSync('PRIVACY.md') && existsSync('CONTRIBUTING.md'), 'Faltan licencia o guías públicas');
assert.ok(existsSync('.github/workflows/release.yml'), 'Falta el flujo de paquetes por versión');
assert.match(manifest.version, /^\d+\.\d+\.\d+$/, 'La versión debe seguir SemVer');

const declaredFiles = [
  manifest.action.default_popup,
  manifest.background.service_worker,
  ...Object.values(manifest.icons),
  ...manifest.content_scripts.flatMap(script => script.js)
];
for (const file of declaredFiles) assert.ok(existsSync(file), `Falta el archivo declarado en manifest.json: ${file}`);
for (const [, file] of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)) {
  assert.ok(existsSync(`src/popup/${file}`), `Falta un recurso cargado por la interfaz: ${file}`);
}
const offscreen = await readFile('src/offscreen/offscreen.html', 'utf8');
for (const [, file] of offscreen.matchAll(/<script\s+src="([^"]+)"/g)) {
  assert.ok(existsSync(`src/offscreen/${file}`), `Falta un recurso del lector HTML: ${file}`);
}

const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
for (const [, id] of widget.matchAll(/\$\('([^']+)'\)/g)) {
  assert.ok(ids.has(id), `widget.js referencia un control que no existe: ${id}`);
}
assert.ok(ids.has('timelineCard') && ids.has('showIntervals'), 'La vista de intervalos debe poder ocultarse desde Ajustes');
assert.ok(ids.has('privacyConsent') && ids.has('acceptPrivacy'), 'Se necesita consentimiento antes de leer Sesame');
assert.ok(['earlyStart','earlyEnd','earlyMinutes','recoverBy','simulatePlan','planResult','yearPositive','yearNegative'].every(id=>ids.has(id)), 'Faltan controles del planificador o del saldo anual');
for (const day of ['1', '2', '3', '4', '5', '6', '7']) {
  assert.ok(ids.has(`schedule-${day}`), `Falta el horario del día ${day}`);
}

const permissions = manifest.host_permissions || [];
assert.deepEqual(permissions, ['https://panel.sesametime.com/*'], 'Limita el acceso de red al dominio de Sesame');
assert.doesNotMatch(html, /id="start"[^>]*\bvalue=/i, 'La fecha de incorporación no debe venir preconfigurada');
assert.doesNotMatch(html, /id="schedule-[1-7]"[^>]*\bvalue=/i, 'El horario no debe venir preconfigurado');
for (const file of await sourceFiles()) {
  const contents = await readFile(file, 'utf8');
  assert.doesNotMatch(contents, /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i, `No añadas direcciones personales al repositorio: ${file}`);
}

const forecastContext = {};
vm.runInNewContext(await readFile('src/shared/forecast.js', 'utf8'), forecastContext);
assert.deepEqual(
  JSON.parse(JSON.stringify(forecastContext.MJForecast.forecast({ observed: 480, worked: 240, goal: 480, pause: 60 }))),
  { remaining: 240, noPause: 720, planned: 780, adjusted: null },
  'La previsión debe sumar el descanso restante y mostrar la salida sin descanso por separado'
);

const historyContext = {};
vm.runInNewContext(await readFile('src/content/history.js', 'utf8'), historyContext);
const recentHistory = historyContext.MJHistory.monthsBefore('2025-01-15', '2026-03');
assert.equal(recentHistory.valid, true);
assert.equal(recentHistory.months.length, 14);
assert.equal(recentHistory.months[0], '2025-01');
assert.equal(recentHistory.months.at(-1), '2026-02');
const cappedHistory = historyContext.MJHistory.monthsBefore('2010-01-01', '2026-12');
assert.equal(cappedHistory.limited, true);
assert.equal(cappedHistory.months.length, 120);
assert.equal(cappedHistory.months[0], '2016-12');
assert.equal(cappedHistory.months.at(-1), '2026-11');
assert.equal(historyContext.MJHistory.monthsBefore('2027-01-01', '2026-12').valid, false);
assert.equal(historyContext.MJHistory.monthsBefore('2026-02-31', '2026-12').valid, false);

const breakContext = {};
vm.runInNewContext(await readFile('src/shared/break-timer.js', 'utf8'), breakContext);
const session = { startedAt: 1000, durationSeconds: 75 };
assert.deepEqual(
  JSON.parse(JSON.stringify(breakContext.MJBreakTimer.remaining(session, 61000))),
  { remainingSeconds: 15, remainingMinutes: 1, complete: false }
);
assert.equal(breakContext.MJBreakTimer.remaining(session, 76000).complete, true);
assert.equal(breakContext.MJBreakTimer.remaining(null, 76000), null);

const parserContext = {};
vm.runInNewContext(await readFile('src/content/parser.js', 'utf8'), parserContext);
assert.equal(parserContext.SesameParser.dayStatus({ incident: false, open: false, holiday: true, registeredMinutes: 0, total: true }), 'holiday', 'Un festivo con cero horas no debe generar déficit');
assert.equal(parserContext.SesameParser.dayStatus({ incident: false, open: false, holiday: true, registeredMinutes: 180, total: true }), 'closed', 'Un festivo trabajado debe contar como jornada cerrada');
assert.equal(parserContext.SesameParser.dayStatus({ incident: true, open: false, holiday: true, registeredMinutes: 0, total: true }), 'pending', 'Las incidencias tienen prioridad sobre festivos');
const timeline=parserContext.SesameParser.timeline([{start:'09:00',end:'12:00',minutes:180},{start:'12:45',end:'17:00',minutes:255}]);
assert.equal(timeline.pauseMinutes,45,'El intervalo entre tramos debe calcularse por separado');
assert.equal(timeline.workMinutes,435,'El trabajo acumulado no debe incluir intervalos');
assert.equal(timeline.items[1].type,'interval');
assert.equal(parserContext.SesameParser.timeline([{start:'09:00',end:null,minutes:null}]).pauseMinutes,0,'Un fichaje abierto no debe inventar una pausa');

assert.doesNotMatch(widget,/requestUpdateCheck|checkUpdate/, 'No se debe ofrecer un botón de actualización que no funciona en instalaciones locales');
assert.match(widget,/privacyConsentVersion/,'La interfaz debe conservar la aceptación local');
const worker=await readFile('src/background/worker.js','utf8');
const capture=await readFile('src/content/capture.js','utf8');
assert.match(worker,/async function consented/);assert.match(capture,/async function consented/);
const plannerContext={};
vm.runInNewContext(await readFile('src/shared/planner.js','utf8'),plannerContext);
const plan=plannerContext.MJPlanner.simulate({earlyStart:'2026-08-03',earlyEnd:'2026-08-07',minutesEarly:30,recoverBy:'2026-08-14',startDate:'2026-01-01',schedule:{'1':'08:00','2':'08:00','3':'08:00','4':'08:00','5':'08:00','6':'','7':''},holidayDates:['2026-08-05']});
assert.equal(plan.earlyDays,4);assert.equal(plan.minutesToRecover,120);assert.equal(plan.recoveryDays,5);assert.equal(plan.minutesExtraPerDay,24);
assert.equal(plannerContext.MJPlanner.simulate({earlyStart:'2026-08-03',earlyEnd:'2026-08-07',minutesEarly:30,recoverBy:'2026-08-14',startDate:'2026-01-01',schedule:{},holidayDates:[]}).earlyDays,0);
console.log(`Validación correcta: ${manifest.version}, carpetas, permisos, pausas, saldos anuales, simulación y actualizaciones.`);
