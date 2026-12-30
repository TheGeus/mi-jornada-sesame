import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import vm from 'node:vm';

const manifest = JSON.parse(await readFile('manifest.json', 'utf8'));
const popupPath = manifest.action.default_popup || 'src/popup/widget.html';
const html = await readFile(popupPath, 'utf8');
const css = await readFile('src/popup/widget.css', 'utf8');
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
assert.ok(!manifest.action.default_popup, 'El icono debe abrir el panel amplio en una ventana independiente');

const declaredFiles = [
  popupPath,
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
assert.ok(ids.has('setupSchedule') && ids.has('vacationLink'), 'Faltan accesos principales para configurar la jornada o abrir vacaciones');
assert.ok(ids.has('language'), 'Falta el selector de idioma');
assert.match(html, /role="tablist"/, 'La navegación debe exponer un conjunto accesible de pestañas');
assert.equal([...html.matchAll(/role="tab"/g)].length, 3, 'Cada vista debe tener una pestaña semántica');
assert.match(widget, /ArrowRight[\s\S]*ArrowLeft[\s\S]*event\.preventDefault\(\)/, 'Las pestañas deben poder recorrerse con las flechas');
assert.match(css, /button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible\{outline:2px solid var\(--green\)/, 'El indicador de foco debe seguir el tema activo');
assert.match(widget, /aria-valuetext/);
assert.match(widget, /removeAttribute\('aria-valuenow'\)/, 'No debe anunciarse un 0 % si no hay objetivo');
function luminance(hex) {
  const rgb = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255).map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function contrast(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
assert.ok(contrast('#10785f','#f4f6f7') >= 3, 'El foco debe distinguirse en tema claro');
assert.ok(contrast('#82dcb9','#111b1c') >= 3, 'El foco debe distinguirse en tema oscuro');
assert.match(html, /Iniciar contador/, 'El descanso local debe identificarse como un contador');
assert.ok(['earlyStart','earlyEnd','earlyMinutes','recoverBy','simulatePlan','planResult','yearPositive','yearNegative'].every(id=>ids.has(id)), 'Faltan controles del planificador o del saldo anual');
for (const day of ['1', '2', '3', '4', '5', '6', '7']) {
  assert.ok(ids.has(`schedule-${day}`), `Falta el horario del día ${day}`);
}

assert.match(html, /Horas de trabajo por d[íi]a[\s\S]*El viernes puede tener un horario distinto[\s\S]*Pausa prevista/, 'El horario diario debe quedar separado y explicado frente a la pausa');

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

const dailyWorkedSource = widget.match(/function dailyWorked\([^]*?\}\r?\n/);
assert.ok(dailyWorkedSource, 'La interfaz debe reutilizar las horas registradas de la jornada abierta');
const dailyWorkedContext = {};
vm.runInNewContext(`${dailyWorkedSource[0]}\nthis.dailyWorked = dailyWorked;`, dailyWorkedContext);
assert.equal(dailyWorkedContext.dailyWorked({ status: 'open', registeredMinutes: 312 }, null, false), 312, 'Una jornada abierta debe mostrar el total diario aunque falte el contador oficial');
assert.equal(dailyWorkedContext.dailyWorked({ status: 'open', registeredMinutes: 312 }, { minutes: 318 }, true), 318, 'El contador actual de Sesame debe tener prioridad sobre el total del mes');
assert.equal(dailyWorkedContext.dailyWorked({ status: 'closed', registeredMinutes: 480 }, { minutes: 470 }, true), 480, 'Una jornada cerrada debe conservar el total del día');
assert.equal(dailyWorkedContext.dailyWorked({ status: 'open', registeredMinutes: null }, null, false), null, 'No se deben inventar minutos si Sesame no los ha registrado');
assert.ok(html.includes('id="completeBalanceHistory"'), 'El saldo sin jornadas cerradas debe ofrecer cargar el historial desde el panel');
assert.ok(html.includes('id="refreshProgress"'), 'La jornada sin lectura debe ofrecer actualizar los fichajes desde el indicador diario');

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
assert.deepEqual(
  JSON.parse(JSON.stringify(historyContext.MJHistory.eligiblePeriods(['2026-10','2026-11','2026-12'], '2026-12-09', '2026-12-24'))),
  ['2026-12'],
  'El selector debe ocultar meses anteriores a la incorporación'
);
assert.deepEqual(
  JSON.parse(JSON.stringify(historyContext.MJHistory.eligiblePeriods(['2026-11','2026-12'], '', '2026-12-24'))),
  ['2026-12'],
  'Sin fecha de incorporación, el historial no debe empezar por meses anteriores'
);

assert.deepEqual(JSON.parse(JSON.stringify(historyContext.MJHistory.monthsBefore('2026-12-01', '2026-12'))),{months:[],limited:false,valid:true},'La fecha de incorporaciÃ³n dentro del mes actual no debe inventar meses anteriores');
assert.deepEqual(JSON.parse(JSON.stringify(historyContext.MJHistory.eligiblePeriods([], '2025-01-15', '2026-12-24'))),[],'El selector debe permanecer vacío si no hay meses guardados ni consultados');
const breakContext = {};
vm.runInNewContext(await readFile('src/shared/break-timer.js', 'utf8'), breakContext);
const session = { startedAt: 1000, durationSeconds: 75 };
assert.deepEqual(
  JSON.parse(JSON.stringify(breakContext.MJBreakTimer.remaining(session, 61000))),
  { remainingSeconds: 15, remainingMinutes: 1, complete: false }
);
assert.equal(breakContext.MJBreakTimer.remaining(session, 76000).complete, true);
assert.equal(breakContext.MJBreakTimer.remaining(null, 76000), null);
assert.deepEqual(
  JSON.parse(JSON.stringify(breakContext.MJBreakTimer.forDate({'2026-12-23':session,'2026-12-24':session},'2026-12-24'))),
  {'2026-12-24':session},
  'El contador solo debe conservar la sesión del día actual'
);
assert.deepEqual(JSON.parse(JSON.stringify(breakContext.MJBreakTimer.forDate({'2026-12-23':session},'2026-12-24'))),{});

const parserContext = { URL };
vm.runInNewContext(await readFile('src/content/parser.js', 'utf8'), parserContext);
assert.equal(parserContext.SesameParser.dayStatus({ incident: false, open: false, holiday: true, registeredMinutes: 0, total: true }), 'holiday', 'Un festivo con cero horas no debe generar déficit');
assert.equal(parserContext.SesameParser.dayStatus({ incident: false, open: false, holiday: true, registeredMinutes: 180, total: true }), 'closed', 'Un festivo trabajado debe contar como jornada cerrada');
assert.equal(parserContext.SesameParser.dayStatus({ incident: true, open: false, holiday: true, registeredMinutes: 0, total: true }), 'pending', 'Las incidencias tienen prioridad sobre festivos');
const timeline=parserContext.SesameParser.timeline([{start:'09:00',end:'12:00',minutes:180},{start:'12:45',end:'17:00',minutes:255}]);
assert.equal(timeline.pauseMinutes,45,'El intervalo entre tramos debe calcularse por separado');
assert.equal(timeline.workMinutes,435,'El trabajo acumulado no debe incluir intervalos');
assert.equal(timeline.items[1].type,'interval');
assert.equal(parserContext.SesameParser.timeline([{start:'09:00',end:null,minutes:null}]).pauseMinutes,0,'Un fichaje abierto no debe inventar una pausa');

const fakeClassList = (...values) => ({ contains: value => values.includes(value) });
const fakeDays = Array.from({length:31},(_,index)=>{
  const day=index+1, numbered=String(day).padStart(2,'0');
  const summary=day===9?'Horas registradas 8:34':day===10?'Incidencia':'';
  const bar={tagName:'UL',classList:fakeClassList('bar'),getAttribute:name=>name==='_title'?'':null,
    querySelector:selector=>selector==='.checks-text'?{textContent:summary}:null,
    querySelectorAll:selector=>selector==='li.working[_title]'&&day===9?[{getAttribute:()=> '08:11 - 12:00 (3:49h)'}]:[]};
  const heading={tagName:'LI',textContent:`lunes, ${day} de diciembre`};
  const detail=day===10?{classList:fakeClassList('hidden','ssm-checks-day-checks'),querySelector:()=>null,querySelectorAll:selector=>selector==='td.details'?[{textContent:'Solicitud pendiente'}]:[]}:{classList:fakeClassList('hidden'),querySelector:()=>null,querySelectorAll:()=>[]};
  return [heading,bar,detail];
}).flat();
const checksId='12345678-1234-1234-1234-123456789012';
const fakeDocument={
  body:{textContent:'Fichajes de Persona de prueba 97:02 / 128:00 Diciembre 2026 Hoy llevas registrado: 5:31'},
  querySelector:selector=>selector==='.ssm-checks-list-days'?{children:fakeDays}:null,
  querySelectorAll:selector=>selector==='a[href]'?[
    {getAttribute:()=>`/admin/users/checks/${checksId}/2026-11`},
    {getAttribute:()=>`/admin/users/checks/${checksId}/2027-01`}
  ]:[]
};
const parsedLiveShape=parserContext.SesameParser.read(fakeDocument,'https://panel.sesametime.com/admin/users/checks/0');
assert.equal(parsedLiveShape?.period,'2026-12','Debe inferir el mes de la cabecera de Sesame');
assert.equal(parsedLiveShape?.days[8].status,'closed','Debe leer un día con fichaje desde su barra');
assert.equal(parsedLiveShape?.days[8].registeredMinutes,514);
assert.equal(parsedLiveShape?.days[9].status,'pending','Debe leer incidencias y su bloque de detalle actual');

assert.doesNotMatch(widget,/requestUpdateCheck|checkUpdate/, 'No se debe ofrecer un botón de actualización que no funciona en instalaciones locales');
assert.match(widget,/privacyConsentVersion/,'La interfaz debe conservar la aceptación local');
const worker=await readFile('src/background/worker.js','utf8');
const capture=await readFile('src/content/capture.js','utf8');
assert.match(worker,/chrome\.action\.onClicked/, 'El icono debe abrir el panel en una ventana amplia');
assert.match(worker,/if \(dashboardOpening\) return dashboardOpening/, 'Los clics simultáneos no deben crear varias ventanas del panel');
assert.match(worker,/async function consented/);assert.match(capture,/async function consented/);
assert.match(worker,/function isChecksUrl\(url\)[\s\S]*url\.origin === origin/, 'El worker debe limitar cada lectura al origen de Sesame');
assert.match(capture,/target\.origin !== location\.origin/, 'La captura de historial debe rechazar destinos de otro origen');
assert.doesNotMatch(`${worker}\n${capture}`,/chrome\.cookies|XMLHttpRequest|sendBeacon|new WebSocket/, 'No se deben leer cookies ni habilitar canales de envío alternativos');
assert.match(widget,/records=profileId\?Object\.fromEntries\(Object\.entries\(data\)\.filter\(\(\[key,value\]\)=>key\.startsWith\(`\$\{profilePrefix\}period:`\)/, 'El historial visible debe pertenecer al perfil activo');
assert.match(widget,/\[\`\$\{profilePrefix\}settings\`\]:settingsValue/, 'Los ajustes deben guardarse bajo la clave del perfil activo');
assert.match(widget,/Object\.keys\(data\)\.filter\(key=>key\.startsWith\(profilePrefix\)\)/, 'El borrado debe limitarse a las claves del perfil activo');
assert.match(widget,/key\.startsWith\('period:'\)&&Array\.isArray\(value\?\.days\)/, 'La migraciÃ³n solo debe seleccionar historiales heredados sin perfil');
assert.match(widget,/patch\[\`\$\{profilePrefix\}\$\{key\}\`\]=value;remove\.push\(key\)/, 'La migraciÃ³n debe mover el historial a la cuenta actual y retirar la clave heredada');
assert.match(widget,/JSON\.stringify\(\{\.\.\.selected,settings:settingsValue\}/, 'La exportaciÃ³n debe incluir solo el periodo seleccionado y los ajustes del perfil actual');
const plannerContext={};
vm.runInNewContext(await readFile('src/shared/planner.js','utf8'),plannerContext);
const plan=plannerContext.MJPlanner.simulate({earlyStart:'2026-08-03',earlyEnd:'2026-08-07',minutesEarly:30,recoverBy:'2026-08-14',startDate:'2026-01-01',schedule:{'1':'08:00','2':'08:00','3':'08:00','4':'08:00','5':'08:00','6':'','7':''},holidayDates:['2026-08-05']});
assert.equal(plan.earlyDays,4);assert.equal(plan.minutesToRecover,120);assert.equal(plan.recoveryDays,5);assert.equal(plan.minutesExtraPerDay,24);
assert.equal(plannerContext.MJPlanner.simulate({earlyStart:'2026-08-03',earlyEnd:'2026-08-07',minutesEarly:30,recoverBy:'2026-08-14',startDate:'2026-01-01',schedule:{},holidayDates:[]}).earlyDays,0);
const balanceContext = {};
vm.runInNewContext(await readFile('src/shared/balance.js','utf8'),balanceContext);
const schedule={'1':'08:00','2':'08:00','3':'08:00','4':'08:00','5':'08:00','6':'','7':''};
const balance=balanceContext.MJBalance.summarize([
  {date:'2026-12-08',status:'closed',registeredMinutes:0},
  {date:'2026-12-09',status:'closed',registeredMinutes:450},
  {date:'2026-12-10',status:'closed',registeredMinutes:510},
  {date:'2026-12-11',status:'holiday',registeredMinutes:0},
  {date:'2026-12-12',status:'empty',registeredMinutes:null},
  {date:'2026-12-14',status:'pending',registeredMinutes:null},
  {date:'2026-12-15',status:'open',registeredMinutes:null},
  {date:'2026-12-16',status:'closed',registeredMinutes:120},
  {date:'2026-12-17',status:'closed',registeredMinutes:480}
],{start:'2026-12-09',schedule},'2026-12-16');
assert.deepEqual(JSON.parse(JSON.stringify(balance)),{done:960,expected:960,count:2,unresolved:2,favourable:30,deficit:30,delta:0},'El saldo debe excluir festivos, incorporación anterior y días desde hoy, y dejar incidencias/jornadas abiertas sin cerrar');
assert.equal(balanceContext.MJBalance.target('2026-02-31',schedule),0,'Una fecha de calendario inválida no puede tener objetivo');
const irregularSettings={start:'2026-11-01',schedule:{'1':'08:00','2':'07:30','3':'08:00','4':'06:00','5':'04:00','6':'02:00','7':''}};
const irregularDays=[
  {date:'2026-11-02',status:'closed',registeredMinutes:500},
  {date:'2026-11-03',status:'closed',registeredMinutes:420},
  {date:'2026-11-04',status:'closed',registeredMinutes:480},
  {date:'2026-11-05',status:'closed',registeredMinutes:300},
  {date:'2026-11-06',status:'closed',registeredMinutes:260},
  {date:'2026-11-07',status:'closed',registeredMinutes:90},
  {date:'2026-12-01',status:'closed',registeredMinutes:460},
  {date:'2026-12-02',status:'closed',registeredMinutes:500},
  {date:'2026-12-03',status:'closed',registeredMinutes:300},
  {date:'2026-12-04',status:'closed',registeredMinutes:240},
  {date:'2026-12-05',status:'closed',registeredMinutes:120},
  {date:'2026-12-06',status:'holiday',registeredMinutes:0},
  {date:'2026-12-07',status:'closed',registeredMinutes:390},
  {date:'2026-12-08',status:'holiday',registeredMinutes:0},
  {date:'2026-12-09',status:'pending',registeredMinutes:null},
  {date:'2026-12-10',status:'open',registeredMinutes:240},
  {date:'2026-12-11',status:'empty',registeredMinutes:null},
  {date:'2026-12-15',status:'closed',registeredMinutes:480},
  {date:'2026-10-30',status:'closed',registeredMinutes:600}
];
const novemberBalance=balanceContext.MJBalance.summarize(irregularDays.filter(day=>day.date.startsWith('2026-11')),irregularSettings,'2026-12-15');
assert.deepEqual(JSON.parse(JSON.stringify(novemberBalance)),{done:2050,expected:2130,count:6,unresolved:0,favourable:40,deficit:120,delta:-80},'El saldo mensual debe respetar objetivos distintos por dÃ­a de la semana');
const decemberBalance=balanceContext.MJBalance.summarize(irregularDays.filter(day=>day.date.startsWith('2026-12')),irregularSettings,'2026-12-15');
assert.deepEqual(JSON.parse(JSON.stringify(decemberBalance)),{done:2010,expected:2130,count:6,unresolved:3,favourable:30,deficit:150,delta:-120},'El saldo mensual debe excluir festivos e incluir jornadas pendientes y dÃ­as incompletos');
const annualBalance=balanceContext.MJBalance.summarize(irregularDays,irregularSettings,'2026-12-15');
assert.deepEqual(JSON.parse(JSON.stringify(annualBalance)),{done:4060,expected:4260,count:12,unresolved:3,favourable:70,deficit:270,delta:-200},'El saldo anual debe acumular meses y excluir el dÃ­a actual y fechas anteriores a la incorporaciÃ³n');
const localeContext={window:{},navigator:{language:'es-ES'},document:{documentElement:{}},NodeFilter:{SHOW_TEXT:4}};
vm.runInNewContext(await readFile('src/shared/i18n.js','utf8'),localeContext);
localeContext.window.MJI18n.setLanguage('en');
assert.equal(localeContext.window.MJI18n.t('Configurar jornada'),'Set up work schedule');
assert.equal(localeContext.window.MJI18n.format('{count} días cerrados · saldo estimado local (no oficial)',{count:14}),'14 closed days · local estimated balance (unofficial)');
assert.equal(localeContext.window.MJI18n.t('esta cuenta'),'this account');
assert.equal(localeContext.window.MJI18n.resolveDefaultValue('Workday','Jornada'),'Jornada');
assert.equal(localeContext.window.MJI18n.displayDefaultValue('Jornada','Jornada'),'Workday');
assert.equal(localeContext.window.MJI18n.resolveDefaultValue('Team hours','Jornada'),'Team hours');
assert.equal(localeContext.window.MJI18n.t('Terminar contador'),'Stop timer', 'El botón del contador debe cambiar de idioma mientras está activo');
assert.equal(localeContext.window.MJI18n.t('No se pudieron leer los datos locales.'),'Could not read local data.');
assert.equal(localeContext.window.MJI18n.t('Añade la incorporación y el horario en Ajustes'),'Add your start date and schedule in Settings');
localeContext.window.MJI18n.setLanguage('pt');
assert.equal(localeContext.window.MJI18n.t('Saldo acumulado'),'Saldo acumulado');
assert.equal(localeContext.window.MJI18n.format('{count} días cerrados · saldo estimado local (no oficial)',{count:14}),'14 dias fechados · saldo estimado local (não oficial)');
assert.equal(localeContext.window.MJI18n.t('esta cuenta'),'esta conta');
assert.equal(localeContext.window.MJI18n.t('Terminar contador'),'Terminar contador');
assert.equal(localeContext.window.MJI18n.t('Conecta una cuenta Sesame para guardar esta preferencia.'),'Ligue uma conta Sesame para guardar esta preferência.');
assert.equal(localeContext.window.MJI18n.t('Contador terminado · quedan 00:25 por hacer. El fichaje de Sesame no cambia.'),'Contador terminado · faltam 00:25. O registo do Sesame não foi alterado.');
const staticText=[...html.matchAll(/>([^<>]+)</g)].map(match=>match[1].replace(/\s+/g,' ').trim()).filter(text=>text&&!['↗','×','—','☀','◈','.'].includes(text));
const untranslatedText=staticText.filter(text=>!localeContext.window.MJI18n.has(text));
assert.deepEqual(untranslatedText,[],`Hay textos fijos sin entrada de traducción: ${untranslatedText.join(' | ')}`);
const staticAttributes=[...html.matchAll(/\b(?:aria-label|title|placeholder)="([^"]+)"/g)].map(match=>match[1]);
const untranslatedAttributes=staticAttributes.filter(text=>!localeContext.window.MJI18n.has(text));
assert.deepEqual(untranslatedAttributes,[],`Hay atributos accesibles sin entrada de traducción: ${untranslatedAttributes.join(' | ')}`);
const localeSource=await readFile('src/shared/i18n.js','utf8');
const localeKeys=[...localeSource.matchAll(/^\s*\['((?:\\.|[^'])*)',/gm)].map(match=>match[1]);
assert.equal(new Set(localeKeys).size,localeKeys.length,'El catálogo no debe tener claves duplicadas');
console.log(`Validación correcta: ${manifest.version}, carpetas, permisos, pausas, saldos anuales, simulación y actualizaciones.`);
