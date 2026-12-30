'use strict';
const $=id=>document.getElementById(id),put=(id,t)=>{$(id).textContent=MJI18n.t(t);};
const PRIVACY_CONSENT_VERSION='1';
const dateNow=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const clock=n=>Number.isFinite(n)?`${String(Math.floor(Math.abs(n)/60)).padStart(2,'0')}:${String(Math.abs(n)%60).padStart(2,'0')}`:'—';
const signed=n=>`${n<0?'−':'+'}${clock(n)}`;
const dateObj=d=>new Date(d+'T12:00:00Z');
const shift=(d,n)=>{const x=dateObj(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
let records={},data={},profileId=null,profilePrefix='',selected=null,settingsValue={};
const defaults={panelName:'Jornada',theme:'system',language:'auto',start:'',schedule:{'1':'','2':'','3':'','4':'','5':'','6':'','7':''},plannedPause:'00:00',autoPoll:false,showIntervals:true};
const scheduleDays=['1','2','3','4','5','6','7'];
const settings=()=>({panelName:MJI18n.resolveDefaultValue($('panelName').value,defaults.panelName),theme:$('theme').value,language:$('language').value,start:$('start').value,schedule:Object.fromEntries(scheduleDays.map(day=>[day,$(`schedule-${day}`).value])),plannedPause:$('plannedPause').value||'00:00',autoPoll:$('autoPoll').checked,showIntervals:$('showIntervals').checked});
function target(d,s){const day=dateObj(d).getUTCDay()||7,value=s.schedule?.[String(day)]||'';return value?SesameParser.minutes(value)||0:0;}
function totals(days,s){return MJBalance.summarize(days,s,dateNow());}
function balance(id,note,t,valid){const calculated=valid&&t.count>0;put(id,calculated?signed(t.delta):valid?'Sin cierres':'Configurar jornada');$(id).classList.toggle('positive',calculated&&t.delta>=0);$(id).classList.toggle('negative',calculated&&t.delta<0);$(id).classList.toggle('data-unavailable',!calculated);put(note,valid?MJI18n.format('{count} días cerrados · saldo estimado local (no oficial)',{count:t.count}):'Añade la incorporación y el horario en Ajustes');}
function label(d){return d.status==='pending'?'Incidencia':d.status==='holiday'?'Descanso / festivo':d.status==='open'?'En curso':d.status==='closed'?'Cerrado':'Sin fichaje';}
function localDate(iso){return new Intl.DateTimeFormat(MJI18n.dateLocale,{dateStyle:'medium',timeZone:'Europe/Madrid'}).format(dateObj(iso));}
function freshDate(iso){try{return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(iso));}catch{return '';}}
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=MJI18n.t(text);return e;}
function scope(){return profileId?`profile:${profileId}:`:'';}
function eligiblePeriods(){return MJHistory.eligiblePeriods(Object.keys(records),settingsValue.start,dateNow());}
function refreshPeriodOptions(){const prior=$('period').value,periods=eligiblePeriods();$('period').replaceChildren();for(const key of periods){const option=element('option','',new Intl.DateTimeFormat(MJI18n.dateLocale,{month:'short',year:'numeric',timeZone:'UTC'}).format(dateObj(key+'-01')));option.value=key;$('period').append(option);}const current=dateNow().slice(0,7),latest=data[`${profilePrefix}latestPeriod`],preferred=periods.includes(current)?current:periods.includes(prior)?prior:periods.includes(latest)?latest:periods[0];if(preferred)$('period').value=preferred;}
function currentPause(){const session=data[`${profilePrefix}pauseSessions`]?.[dateNow()];if(!profileId)return null;const remaining=MJBreakTimer.remaining(session);return remaining?{...session,...remaining}:null;}
function dailyWorked(current,counter,counterValid){const minutes=Number.isInteger(current?.registeredMinutes)&&current.registeredMinutes>=0?current.registeredMinutes:null;if(current?.status==='closed'&&minutes!==null)return minutes;if(counterValid&&Number.isInteger(counter?.minutes)&&counter.minutes>=0)return counter.minutes;if(current?.status==='open'&&minutes!==null)return minutes;return null;}
function countdown(seconds){const minutes=Math.floor(seconds/60),rest=seconds%60;return `${String(minutes).padStart(2,'0')}:${String(rest).padStart(2,'0')}`;}
function setTheme(theme){document.documentElement.dataset.theme=['light','dark'].includes(theme)?theme:'system';}
function renderTimeline(segments,enabled){
 const card=$('timelineCard'),bar=$('timelineBar'),list=$('timelineItems');
 bar.replaceChildren();list.replaceChildren();
 const result=SesameParser.timeline(segments||[]);
 card.hidden=!enabled||result.items.length===0;
 if(card.hidden)return;
 const clockLabel=value=>value?`${value.start||MJI18n.t('Sin dato')}–${value.end||MJI18n.t('En curso')}`:MJI18n.t('Sin dato');
 for(const item of result.items){
  const work=item.type==='work',label=work?'Trabajo':'Pausa / intervalo sin fichaje',amount=item.minutes===null?'duración sin cerrar':clock(item.minutes),range=clockLabel(item);
  const piece=element('span',`timeline-piece ${work?'work':'interval'}`);
  piece.style.flexGrow=String(Math.max(1,item.minutes||1));piece.title=MJI18n.format('{label}: {range} · {amount}',{label:MJI18n.t(label),range,amount});piece.setAttribute('aria-hidden','true');bar.append(piece);
  const row=element('div',`timeline-row ${work?'work-row':'interval-row'}`);
  row.append(element('span','timeline-swatch '+(work?'work':'interval')),element('span','timeline-label',MJI18n.format('{label} · {range}',{label:MJI18n.t(label),range})),element('strong','timeline-duration',amount));
  list.append(row);
 }
 put('intervalSummary',result.pauseMinutes?`Pausas estimadas ${clock(result.pauseMinutes)}`:'Sin intervalos');
}
function render(){const t=dateNow(),s=settingsValue,days=Object.values(records).flatMap(p=>p.days||[]),current=days.find(d=>d.date===t),valid=!!s.start&&scheduleDays.some(day=>SesameParser.minutes(s.schedule?.[day]||'00:00')>0),all=totals(days,s),monday=shift(t,-((dateObj(t).getUTCDay()+6)%7)),weekDays=days.filter(d=>d.date>=monday&&d.date<=shift(monday,6)),weekly=totals(weekDays,s);put('date',new Intl.DateTimeFormat(MJI18n.dateLocale,{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Madrid'}).format(dateObj(t)));const panelName=s.panelName||defaults.panelName,displayName=panelName===defaults.panelName?MJI18n.t(defaults.panelName):panelName;$('brandTitle').textContent=displayName;document.title=`${displayName} · Sesame`;put('profileName',data[`${profilePrefix}meta`]?.name||'');$('profileName').hidden=!profileId;
 const latestEligible=eligiblePeriods()[0],last=records[latestEligible]?.observedAt,poll=data[`${profilePrefix}pollStatus`],newer=last&&(!poll?.at||Date.parse(last)>=Date.parse(poll.at)),good=!!last&&(newer||poll?.ok)&&freshDate(last)===t&&MJForecast.fresh(last);$('dot').className='dot '+(good?'good':last||poll?'bad':'');put('status',last?`${good?'Actualizado':'Datos guardados'} · ${new Date(last).toLocaleString(MJI18n.dateLocale,{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Madrid'})}`:profileId?'Sin lectura reciente':'Conecta Sesame para cargar tus fichajes');
 const counter=data[`${profilePrefix}todayOfficial`],counterValid=counter&&Number.isInteger(counter.minutes)&&freshDate(counter.observedAt)===t,worked=dailyWorked(current,counter,counterValid),dailyTarget=valid&&t>=s.start&&current?.status!=='holiday'?target(t,s):null,goal=dailyTarget>0?dailyTarget:null,activePause=currentPause(),pause=activePause?activePause.remainingMinutes:SesameParser.minutes((data[`${profilePrefix}pauseOverrides`]||{})[t]??s.plannedPause);if(document.activeElement!==$('pauseToday'))$('pauseToday').value=pause??'';$('pauseToday').disabled=!!activePause;$('pauseStart').textContent=MJI18n.t(activePause?'Terminar contador':'Iniciar contador');$('pauseDone').hidden=!!activePause;$('pauseCountdown').hidden=!activePause;put('pauseCountdown',activePause?`Quedan ${countdown(activePause.remainingSeconds)} de descanso`:'');renderTimeline(current?.segments, s.showIntervals!==false);put('worked',worked===null?'Sin dato':clock(worked));const setupNeeded=!s.start||!scheduleDays.some(day=>SesameParser.minutes(s.schedule?.[day]||'00:00')>0);put('target',goal!==null?`Objetivo ${clock(goal)} h`:current?.status==='holiday'?'Día no laborable':!s.start?'Configura la fecha de incorporación':setupNeeded?'Configura las horas de tu horario':'Sin objetivo para hoy');const pct=goal>0&&worked!==null?Math.round(worked/goal*100):null;put('percent',pct!==null?`${pct}%`:setupNeeded?'Config.':current?.status==='holiday'?'Libre':'N/D');$('setupSchedule').hidden=!setupNeeded;$('setupSchedule').textContent=MJI18n.t(!s.start?'Configurar incorporación y horario':'Configurar horario');const progress=Math.max(0,Math.min(pct||0,100));$('ring').style.setProperty('--p',progress+'%');$('bar').style.width=progress+'%';if(pct!==null){$('progress').setAttribute('aria-valuenow',progress);$('progress').setAttribute('aria-valuetext',`${pct}%`);}else{$('progress').removeAttribute('aria-valuenow');$('progress').setAttribute('aria-valuetext',MJI18n.t(current?.status==='holiday'?'Libre':setupNeeded?'Configurar':'Sin objetivo'));}put('remaining',goal!==null&&worked!==null?clock(Math.max(0,goal-worked)):goal!==null?'Sin dato':setupNeeded?'Configurar':'Sin objetivo');put('entry',`Entrada ${current?.segments?.[0]?.start||'Sin fichajes'}`);put('state',current?label(current):'Sin datos');$('state').classList.toggle('warn',current?.status==='pending');balance('balance','balanceNote',all,valid);$('completeBalanceHistory').hidden=!(profileId&&valid&&s.start<t&&all.count===0);
 put('exit','Sin previsión');put('noPauseExit','Sin previsión');$('noPauseOption').hidden=true;put('adjustedExit','Sin previsión');$('compensation').hidden=true;put('exitNote',current?.status==='pending'?'Incidencia pendiente':current?.status==='closed'?'Jornada cerrada':'Sin previsión');const notes=[];if(current?.status==='pending')notes.push(MJI18n.t(`${current.pendingRequests||0} solicitudes pendientes. Previsión suspendida hasta resolverlas.`));else if(current?.status==='open'&&!activePause&&goal>0&&worked!==null&&counterValid&&good&&MJForecast.fresh(counter.observedAt)){const observed=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(counter.observedAt)),f=MJForecast.forecast({observed:SesameParser.minutes(observed),worked,goal,pause,delta:all.delta,eligible:all.count>0&&all.unresolved===0});if(f){put('exit',clock(f.planned));put('exitNote',pause>0?`Incluye ${clock(pause)} de pausa prevista`:'Sin más pausas · estimación');if(f.noPause!==null){put('noPauseExit',clock(f.noPause));$('noPauseOption').hidden=false;}if(all.delta>0&&f.adjusted!==null){put('adjustedExit',clock(f.adjusted));put('compensationLabel',pause>0?'Si compensas (con pausa)':'Si compensas saldo');$('compensation').hidden=false;}}}else if(current?.status==='open'&&activePause)put('exitNote','Descanso en curso · actualiza al terminar');else if(current?.status==='open'&&!good)put('exitNote','Lectura antigua · actualiza');if(poll&&!poll.ok&&!newer)notes.push(MJI18n.t('Consulta fallida. Abre Sesame y actualiza; conservamos los datos anteriores.'));if(last&&(!MJForecast.fresh(last)||freshDate(last)!==t))notes.push(MJI18n.t('Lectura antigua: actualiza antes de usar la previsión.'));$('notice').hidden=!notes.length;put('notice',notes.join(' '));put('weekBalance',weekly.count&&valid?`${signed(weekly.delta)} · provisional`:'Sin cierres');$('week').replaceChildren();for(let i=0;i<7;i++){const iso=shift(monday,i),d=days.find(x=>x.date===iso),el=element('div','day'+(iso===t?' current':''));el.title=d?`${iso}: ${MJI18n.t(label(d))}`:iso;el.append(element('span','',MJI18n.weekdays[i]),element('b','',iso.slice(-2)));const n=d?.status==='closed'?d.registeredMinutes:iso===t?worked:null;el.append(element('i',d?.status==='closed'&&valid?(n-target(iso,s)>=0?'positive':'negative'):'',n!=null?clock(n):d?.status==='holiday'?'Libre':d?.status==='pending'?'!':'Sin dato'));$('week').append(el);}put('coverage',`${Object.keys(records).length} meses guardados · ${all.unresolved} días laborables previos sin cerrar. Los meses no consultados no cuentan.`);
 const selectedKey=$('period').value;selected=records[selectedKey]||null;const ms=totals(selected?.days||[],s);balance('monthBalance','monthNote',ms,valid);put('officialTarget',Number.isInteger(selected?.official?.targetMinutes)?clock(selected.official.targetMinutes):'No disponible');put('officialDone',`Registrado ${Number.isInteger(selected?.official?.registeredMinutes)?clock(selected.official.registeredMinutes):'Sin dato'}`);put('historyCoverage',`${ms.unresolved} días laborables sin cerrar · objetivo oficial ≠ saldo vencido.`);$('rows').replaceChildren();for(const d of [...(selected?.days||[])].reverse()){if(s.start&&d.date<s.start||d.date>t)continue;const row=element('div','record'),n=d.registeredMinutes,delta=d.status==='closed'&&d.date<t&&valid&&n!==null?n-target(d.date,s):null,seg=d.segments||[];row.append(element('b','',localDate(d.date)),element('span','amount',Number.isInteger(n)?clock(n):'Sin dato'),element('small','',seg.length?`${seg[0].start} — ${seg.at(-1).end||'En curso'}`:label(d)),element('span','delta '+(delta!==null?delta>=0?'positive':'negative':''),delta!==null?signed(delta):label(d)));$('rows').append(row);}if(!$('rows').children.length)$('rows').append(element('div','empty','Sin registros para mostrar'));$('export').disabled=!selected;
 const year=(selectedKey||t.slice(0,7)).slice(0,4),annual=totals(days.filter(d=>d.date.startsWith(year)),s),emptyAnnual=valid?'Sin cierres':'Configurar horario';for(const [id,value] of [['yearBalance',annual.count?signed(annual.delta):emptyAnnual],['yearPositive',annual.count?clock(annual.favourable):emptyAnnual],['yearNegative',annual.count?clock(annual.deficit):emptyAnnual]]){put(id,value);$(id).classList.toggle('data-unavailable',!annual.count);}put('yearDetail',`${annual.count} cierres · ${clock(annual.done)} trabajadas · ${Object.keys(records).filter(k=>k.startsWith(year+'-')).length} meses guardados`);put('vacationProfileNote',profileId?`Vas a consultar las vacaciones de ${data[`${profilePrefix}meta`]?.name||MJI18n.t('esta cuenta')} en Sesame.`:'Conecta Sesame para abrir el calendario de tu perfil.');$('vacationLink').setAttribute('aria-disabled',String(!profileId));$('vacationLink').classList.toggle('disabled',!profileId);
 $('refreshProgress').hidden=!(goal!==null&&worked===null);
}
async function load(){
 data=await chrome.storage.local.get(null);
 if(data.privacyConsentVersion!==PRIVACY_CONSENT_VERSION){
  profileId=null;profilePrefix='';records={};settingsValue={...defaults};
  MJI18n.setLanguage(settingsValue.language);MJI18n.apply(document.body);
  setTheme(settingsValue.theme);render();
  if(!$('privacyConsent').open)$('privacyConsent').showModal();
  return;
 }
 profileId=data.activeProfileId||null;
 profilePrefix=scope();
 const pauseSessionKey=`${profilePrefix}pauseSessions`,savedPauseSessions=data[pauseSessionKey];
 if(profileId&&savedPauseSessions&&typeof savedPauseSessions==='object'){const todaySessions=MJBreakTimer.forDate(savedPauseSessions,dateNow());if(JSON.stringify(todaySessions)!==JSON.stringify(savedPauseSessions)){data[pauseSessionKey]=todaySessions;await chrome.storage.local.set({[pauseSessionKey]:todaySessions});}}
 const legacy=Object.entries(data).filter(([key,value])=>key.startsWith('period:')&&Array.isArray(value?.days));
 records=profileId?Object.fromEntries(Object.entries(data).filter(([key,value])=>key.startsWith(`${profilePrefix}period:`)&&Array.isArray(value?.days)).map(([key,value])=>[key.slice(profilePrefix.length+7),value])):{};
 const stored=profileId?data[`${profilePrefix}settings`]||{}:{};
 const oldSchedule=stored.schedule||{
  '1':stored.weekday||'', '2':stored.weekday||'', '3':stored.weekday||'', '4':stored.weekday||'',
  '5':stored.friday||'', '6':'', '7':''
 };
 settingsValue={...defaults,...stored,schedule:{...defaults.schedule,...oldSchedule}};
 MJI18n.setLanguage(settingsValue.language);MJI18n.apply(document.body);
 $('panelName').value=MJI18n.displayDefaultValue(settingsValue.panelName,defaults.panelName);
 for(const key of ['theme','language','start','plannedPause'])$(key).value=settingsValue[key]??'';
 for(const day of scheduleDays)$(`schedule-${day}`).value=settingsValue.schedule[day]||'';
 $('autoPoll').checked=settingsValue.autoPoll===true;
 $('showIntervals').checked=settingsValue.showIntervals!==false;
 const plannerData=profileId?data[`${profilePrefix}planner`]||{}:{};
 for(const field of ['earlyStart','earlyEnd','earlyMinutes','recoverBy'])$(field).value=plannerData[field]||'';
 const meta=data[`${profilePrefix}meta`];
 $('accountName').value=meta?.name||MJI18n.t('Conecta Sesame para identificar el perfil');
 $('migrateLegacy').hidden=!profileId||legacy.length===0||Object.keys(records).length>0;
 refreshPeriodOptions();
 setTheme(settingsValue.theme);
 render();
}
function message(t){put('message',t);$('message').hidden=!t;}
let refreshing=false;async function refresh(history=false){if(data.privacyConsentVersion!==PRIVACY_CONSENT_VERSION){if(!$('privacyConsent').open)$('privacyConsent').showModal();return;}if(refreshing)return;refreshing=true;$('refresh').disabled=$('historySync').disabled=$('completeBalanceHistory').disabled=true;message('Consultando Sesame…');try{let r=await chrome.runtime.sendMessage({type:'sync-direct',history});if(!r?.ok){for(const tab of await chrome.tabs.query({})){if(!tab.id)continue;try{r=await chrome.tabs.sendMessage(tab.id,{type:'poll',history});if(r?.ok)break;}catch{}}}await load();message(r?.ok?(r.message||`Actualizado · ${r.completed||1} mes(es)${r.failed?` · ${r.failed} sin consultar`:''}`):'No se pudo consultar. Abre o recarga Mis fichajes de Sesame.');}catch{message('No se pudo actualizar.');}finally{refreshing=false;$('refresh').disabled=$('historySync').disabled=$('completeBalanceHistory').disabled=false;}}
const tabs=[...document.querySelectorAll('[role=tab]')];function activateTab(tab,focus=false){for(const other of tabs){const active=other===tab;other.setAttribute('aria-selected',String(active));other.tabIndex=active?0:-1;$(other.dataset.tab).hidden=!active;}if(focus)tab.focus();}
for(const tab of tabs){tab.onclick=()=>activateTab(tab);tab.onkeydown=event=>{const index=tabs.indexOf(tab);let next=null;if(event.key==='ArrowRight')next=tabs[(index+1)%tabs.length];else if(event.key==='ArrowLeft')next=tabs[(index+tabs.length-1)%tabs.length];else if(event.key==='Home')next=tabs[0];else if(event.key==='End')next=tabs.at(-1);if(next){event.preventDefault();activateTab(next,true);}};}
$('acceptPrivacy').onclick=async()=>{await chrome.storage.local.set({privacyConsentVersion:PRIVACY_CONSENT_VERSION});$('privacyConsent').close();await load();if(profileId)refresh();};
$('openSettings').onclick=()=>$('settingsModal').showModal();$('closeSettings').onclick=()=>$('settingsModal').close();$('settingsModal').addEventListener('click',e=>{if(e.target===$('settingsModal'))$('settingsModal').close();});$('settingsModal').addEventListener('close',()=>load().catch(()=>{}));
for(const key of ['panelName','theme','language','start','plannedPause','showIntervals',...scheduleDays.map(day=>`schedule-${day}`)])$(key).onchange=async()=>{settingsValue=settings();if(profileId)await chrome.storage.local.set({[`${profilePrefix}settings`]:settingsValue});setTheme(settingsValue.theme);if(key==='language'){MJI18n.setLanguage(settingsValue.language);MJI18n.apply(document.body);$('panelName').value=MJI18n.displayDefaultValue(settingsValue.panelName,defaults.panelName);$('accountName').value=data[`${profilePrefix}meta`]?.name||MJI18n.t('Conecta Sesame para identificar el perfil');refreshPeriodOptions();}if(key==='start')refreshPeriodOptions();render();};
$('autoPoll').onchange=async()=>{settingsValue=settings();if(profileId)await chrome.storage.local.set({[`${profilePrefix}settings`]:settingsValue});else message('Conecta una cuenta Sesame para guardar esta preferencia.');};
$('vacationLink').onclick=e=>{if(!profileId){e.preventDefault();message('Conecta una cuenta Sesame para abrir las vacaciones de ese perfil.');}};
$('period').onchange=render;$('refresh').onclick=()=>refresh();$('historySync').onclick=()=>refresh(true);$('completeBalanceHistory').onclick=()=>refresh(true);
$('simulatePlan').onclick=async()=>{if(!profileId){put('planResult','Conecta una cuenta Sesame y configura la jornada antes de simular.');return;}const savedValues={earlyStart:$('earlyStart').value,earlyEnd:$('earlyEnd').value,minutesEarly:$('earlyMinutes').value,recoverBy:$('recoverBy').value};await chrome.storage.local.set({[`${profilePrefix}planner`]:savedValues});const values={...savedValues,minutesEarly:Number(savedValues.minutesEarly)};const holidayDates=Object.values(records).flatMap(period=>period.days||[]).filter(day=>day.status==='holiday').map(day=>day.date);const result=MJPlanner.simulate({...values,startDate:settingsValue.start,schedule:settingsValue.schedule,holidayDates});if(!result.valid){put('planResult',result.reason);return;}if(!result.earlyDays){put('planResult','No hay días laborables configurados en ese periodo.');return;}if(!result.recoverable){put('planResult',`El plan suma ${clock(result.minutesToRecover)} para recuperar, pero no quedan días laborables configurados antes de esa fecha.`);return;}put('planResult',`${result.earlyDays} días adelantando ${clock(values.minutesEarly)} · ${clock(result.minutesToRecover)} por recuperar. Repartido en ${result.recoveryDays} días laborables: añade ${clock(result.minutesExtraPerDay)} al día.`);};
if(new URLSearchParams(location.search).has('window'))document.body.classList.add('window');
$('setupSchedule').onclick=()=>{$('settingsModal').showModal();setTimeout(()=>$('start').focus(),0);};$('refreshProgress').onclick=()=>refresh();
$('export').onclick=()=>{if(!selected)return;const u=URL.createObjectURL(new Blob([JSON.stringify({...selected,settings:settingsValue},null,2)],{type:'application/json'}));const a=element('a');a.href=u;a.download=`jornada-${selected.period}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);};
$('clear').onclick=async()=>{if(!profileId){message('Primero conecta una cuenta Sesame.');return;}const name=data[`${profilePrefix}meta`]?.name||MJI18n.t('esta cuenta');if(!confirm(MJI18n.format('¿Borrar todos los datos locales de {name}?',{name})))return;const keys=Object.keys(data).filter(key=>key.startsWith(profilePrefix));if(data.activeProfileId===profileId)keys.push('activeProfileId');await chrome.storage.local.remove(keys);await load();message('Datos locales de esta cuenta borrados.');};
$('migrateLegacy').onclick=async()=>{const name=data[`${profilePrefix}meta`]?.name||MJI18n.t('esta cuenta');if(!profileId||!confirm(MJI18n.format('¿Mover el historial anterior a {name}? Comprueba que pertenecía a este perfil Sesame.',{name})))return;const old=await chrome.storage.local.get(null),patch={},remove=[];for(const [key,value] of Object.entries(old)){if(key.startsWith('period:')&&Array.isArray(value?.days)){patch[`${profilePrefix}${key}`]=value;remove.push(key);}}if(old.settings&&!old[`${profilePrefix}settings`])patch[`${profilePrefix}settings`]=old.settings;if(old.latestPeriod)patch[`${profilePrefix}latestPeriod`]=old.latestPeriod;if(old.todayOfficial)patch[`${profilePrefix}todayOfficial`]=old.todayOfficial;await chrome.storage.local.set(patch);remove.push(...['settings','latestPeriod','todayOfficial'].filter(key=>key in old));await chrome.storage.local.remove(remove);await load();message('Historial movido a este perfil local.');};
$('reloadApp').onclick=()=>{if(confirm(MJI18n.t('¿Recargar el código de la extensión? Los perfiles locales se conservan.')))chrome.runtime.reload();};
async function savePause(value){if(!profileId||SesameParser.minutes(value)===null)return;const key=`${profilePrefix}pauseOverrides`,stored=(await chrome.storage.local.get(key))[key]||{};await chrome.storage.local.set({[key]:{...stored,[dateNow()]:value}});}
async function startPause(){
 if(!profileId){message('Conecta Sesame para guardar el contador en tu cuenta.');return;}
 const minutes=$('pauseToday').valueAsNumber;
 if(!Number.isInteger(minutes)||minutes<=0||minutes>=1440){message('Indica primero cuántos minutos quieres descansar.');return;}
 const key=`${profilePrefix}pauseSessions`,sessions=(await chrome.storage.local.get(key))[key]||{};
 await chrome.storage.local.set({[key]:{...sessions,[dateNow()]:{startedAt:Date.now(),durationSeconds:minutes*60}}});
 await load();
 message('Contador iniciado. Sesame seguirá con tu fichaje habitual.');
}
let pauseFinishing=false;
async function finishPause(automatic=false){
 if(pauseFinishing||!profileId)return;
 const state=currentPause();
 if(!state)return;
 pauseFinishing=true;
 try{
  const day=dateNow(),sessionKey=`${profilePrefix}pauseSessions`,overrideKey=`${profilePrefix}pauseOverrides`,stored=await chrome.storage.local.get([sessionKey,overrideKey]),sessions=stored[sessionKey]||{},overrides=stored[overrideKey]||{};
  const remaining=MJBreakTimer.remaining(state)?.remainingMinutes??0;
  delete sessions[day];
  await chrome.storage.local.set({[sessionKey]:sessions,[overrideKey]:{...overrides,[day]:clock(remaining)}});
  await load();
  message(automatic?'Contador completado. El fichaje de Sesame no cambia.':`Contador terminado · quedan ${clock(remaining)} por hacer. El fichaje de Sesame no cambia.`);
 }finally{pauseFinishing=false;}
}
$('pauseToday').onchange=()=>{const value=$('pauseToday').valueAsNumber;if(Number.isInteger(value)&&value>=0&&value<1440)savePause(clock(value));else render();};
$('pauseStart').onclick=()=>currentPause()?finishPause():startPause();
$('pauseDone').onclick=async()=>{if(!profileId){message('Conecta Sesame para guardar este ajuste.');return;}const key=`${profilePrefix}pauseSessions`,sessions=(await chrome.storage.local.get(key))[key]||{};delete sessions[dateNow()];await chrome.storage.local.set({[key]:sessions});await savePause('00:00');await load();};
$('appVersion').textContent='v'+chrome.runtime.getManifest().version;chrome.storage.onChanged.addListener((c,a)=>{if(a==='local')load().catch(()=>{});});
load().then(()=>{if(data.privacyConsentVersion===PRIVACY_CONSENT_VERSION&&profileId&&!MJForecast.fresh(data[`${profilePrefix}todayOfficial`]?.observedAt,Date.now(),60000))refresh();}).catch(()=>message('No se pudieron leer los datos locales.'));setInterval(()=>{if(document.visibilityState!=='visible')return;const session=currentPause();if(session?.complete)finishPause(true);render();},1000);
