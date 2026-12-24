(function(root){
'use strict';
const months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const origin='https://panel.sesametime.com', base=origin+'/admin/users/checks/0';
const minutes=s=>{const m=String(s||'').trim().match(/^(\d+):(\d{2})$/);return m&&+m[2]<60 ? +m[1]*60 + +m[2] : null;};
function links(doc){return [...new Set([...doc.querySelectorAll('a[href]')].flatMap(a=>{try{const u=new URL(a.getAttribute('href'),base);return u.origin===origin&&/^\/admin\/users\/checks\/[^/]+\/\d{4}-(0[1-9]|1[0-2])\/?$/.test(u.pathname)&&!u.search&&!u.hash?[u.href]:[];}catch{return [];}}))];}
function timeline(segments){
 const toMinute=value=>{const parsed=minutes(value);return parsed===null?null:parsed;};
 const items=[];let workMinutes=0,pauseMinutes=0,unknown=0;
 for(let i=0;i<segments.length;i++){
  const segment=segments[i],start=toMinute(segment.start),end=toMinute(segment.end);
  if(i>0){
   const previousEnd=toMinute(segments[i-1].end),gap=previousEnd!==null&&start!==null?start-previousEnd:null;
   if(gap!==null&&gap>0&&gap<1440){items.push({type:'interval',start:segments[i-1].end,end:segment.start,minutes:gap});pauseMinutes+=gap;}
  }
  let duration=Number.isInteger(segment.minutes)?segment.minutes:end!==null&&start!==null&&end>=start?end-start:null;
  if(duration!==null&&duration>=0)workMinutes+=duration;else unknown++;
  items.push({type:'work',start:segment.start,end:segment.end,minutes:duration});
 }
 return {items,workMinutes,pauseMinutes,unknown};
}
function dayStatus({incident,open,holiday,registeredMinutes,total}){
 if(incident)return 'pending';
 if(open)return 'open';
 if(holiday&&(registeredMinutes===null||registeredMinutes===0))return 'holiday';
 if(total)return 'closed';
 return 'empty';
}
function read(doc,url=base){
 const list=doc.querySelector('.ssm-checks-list-days');if(!list)return null;
 const text=(doc.body?.textContent||doc.textContent||'').replace(/\s+/g,' ');
 const adjacent=links(doc), headingPeriods=[...text.matchAll(/\b(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\s+(20\d{2})\b/gi)].map(m=>`${m[2]}-${String(months.indexOf(m[1].toLowerCase())+1).padStart(2,'0')}`);
 const children=Array.from(list.children), days=[];
 for(let i=0;i<children.length;i++){
  const heading=children[i],bar=children[i+1];if(heading.tagName!=='LI'||!bar?.classList.contains('bar'))continue;
  const label=heading.textContent.trim().match(/,\s*(\d{1,2})\s+de\s+([a-záéíóú]+)/i);if(!label)continue;
  const detail=children[i+2]?.classList.contains('ssm-checks-day-checks')?children[i+2]:null;
  const dateText=detail?.querySelector('td.details')?.textContent.match(/\b(\d{2})-(\d{2})-(\d{4})\b/);
  const summary=bar.querySelector('.checks-text')?.textContent.trim()||'';
  const total=summary.match(/Horas registradas\s+(\d+:\d{2})/i);
  const pending=Array.from(detail?.querySelectorAll('td.details')||[]).filter(td=>/solicitud pendiente/i.test(td.textContent)).length;
  const segments=Array.from(bar.querySelectorAll('li.working[_title]')).flatMap(el=>{const m=el.getAttribute('_title').match(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})?\s*(?:\((\d+:\d{2})h\))?/);return m?[{start:m[1],end:m[2]||null,minutes:minutes(m[3])}]:[];});
  const open=segments.some(s=>s.end===null),holiday=bar.classList.contains('holiday'),incident=/incidencia/i.test(summary)||pending>0;
  const registeredMinutes=total?minutes(total[1]):null;
  const status=dayStatus({incident,open,holiday,registeredMinutes,total:!!total});
  days.push({day:+label[1],month:months.indexOf(label[2].toLowerCase())+1,year:dateText?+dateText[3]:null,status,open,pendingRequests:pending,registeredMinutes,segments,holiday:holiday?(bar.getAttribute('_title')||'Festivo'):null});
 }
 const monthSet=new Set(days.map(d=>d.month)),years=new Set(days.filter(d=>d.year).map(d=>d.year));if(!days.length||monthSet.size!==1||monthSet.has(0)||years.size>1)return null;
 const month=[...monthSet][0],mm=String(month).padStart(2,'0');
 const urlPeriod=new URL(url,base).pathname.match(/\/(\d{4}-\d{2})\/?$/)?.[1];
 const year=years.size?[...years][0]:null;
 const inferred=year?`${year}-${mm}`:null;
 const headings=[...new Set(headingPeriods.filter(p=>p.endsWith('-'+mm)))];
 const prefix=urlPeriod||inferred||(headings.length===1?headings[0]:null);
 if(!prefix||!prefix.endsWith('-'+mm)||(inferred&&prefix!==inferred)||(headings.length===1&&prefix!==headings[0]))return null;
 const length=new Date(Date.UTC(+prefix.slice(0,4),month,0)).getUTCDate();if(days.length!==length||days.some((d,i)=>d.day!==i+1))return null;
 const official=text.match(/(?:Fichajes de[^\d]{0,180})\s*(\d+:\d{2})\s*\/\s*(\d+:\d{2})/i)||text.match(/\b(\d+:\d{2})\s*\/\s*(\d+:\d{2})\b/);
 const current=text.match(/Hoy llevas registrado:\s*(\d+:\d{2})/i);
 const ids=[...new Set(adjacent.map(href=>new URL(href).pathname.match(/\/admin\/users\/checks\/([^/]+)\/\d{4}-\d{2}/)?.[1]).filter(x=>x&&x!=='0'))];
 const nameMatch=text.match(/Fichajes de\s+(.+?)\s+\d+:\d{2}\s*\/\s*\d+:\d{2}/i);
 const identity=ids.length===1?{id:ids[0],name:nameMatch?.[1]?.trim()||'Perfil Sesame'}:null;
 return {schemaVersion:3,source:'sesame-visible-personal-checks',period:prefix,observedAt:new Date().toISOString(),identity,official:official?{registeredMinutes:minutes(official[1]),targetMinutes:minutes(official[2])}:null,todayRegisteredMinutes:current?minutes(current[1]):null,links:adjacent,days:days.map(({day,month,year,...rest})=>({date:`${prefix}-${String(day).padStart(2,'0')}`,...rest}))};
}
root.SesameParser={read,minutes,links,dayStatus,timeline,base};
})(globalThis);
