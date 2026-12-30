'use strict';
const $=s=>document.querySelector(s);
const KEY='fitcoach-v1';
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const SV=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const IC={edit:SV('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>'),
 trash:SV('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
 grip:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
 plus:SV('<path d="M12 5v14M5 12h14"/>'),back:SV('<path d="M15 5l-7 7 7 7"/>'),
 dumb:SV('<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>'),home:SV('<path d="M4 11l8-7 8 7v9H4z"/>'),list:SV('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),chart:SV('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'),gear:SV('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.9.3h.1a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9v.1a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>'),
 copy:SV('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>'),
 undo:SV('<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>'),play:'<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>'};

/* ---------- Daten ---------- */
const SAY={squats:'Knih-beugen'};
function seed(){
  const E=(id,name,mode,v,sets,pause)=>({id,name,say:SAY[id]||'',mode,reps:mode==='reps'?v:10,seconds:mode==='timed'?v:30,sets,pause,note:'',readNote:true});
  const ex=[E('squats','Kniebeugen','reps',15,2,30),E('pushups','Liegestütze','reps',6,2,60),
   E('inverse-boat','Inverses Boot','timed',20,2,30),E('seated-leg-lifts','Beine heben im Sitzen','timed',30,3,30),
   E('pike-slides','Pike Slides','reps',5,3,30),E('pike-holds','Pike Holds','timed',15,3,30),
   E('pike-walks','Pike Walks mit Sofa','reps',10,3,30),E('pike-tabs','Pike Shoulder Taps mit Sofa','reps',10,3,30),
   E('crow','Crow-Pose','timed',15,3,30)];
  return {exercises:ex,plans:[{id:'p1',name:'Standard Training',items:ex.map(e=>({id:uid(),ex:e.id,reps:e.reps,seconds:e.seconds,sets:e.sets,pause:e.pause}))}],
    history:[],trash:[],settings:{rate:1.0,countdown:3,beep:3,sound:true,voice:''},lastBackup:Date.now()};
}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.exercises){d.trash=d.trash||[];d.exercises.forEach(e=>{if(e.say===undefined)e.say=SAY[e.id]||''});return d}}catch(e){}return seed()}
let db=load();reconcile();
function reconcile(){
  const seen=new Set();db.exercises=db.exercises.filter(e=>!seen.has(e.id)&&seen.add(e.id));
  db.trash=db.trash.filter(t=>!(t.type==='exercise'&&seen.has(t.data.ex.id)));
  const ex=new Set();db.trash=[...db.trash].sort((a,b)=>b.at-a.at).filter(t=>{if(t.type!=='exercise')return true;const k=t.data.ex.id;if(ex.has(k))return false;ex.add(k);return true});
}
const save=()=>{reconcile();try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('Speichern fehlgeschlagen: '+e)}};
const exById=id=>db.exercises.find(e=>e.id===id);
const planById=id=>db.plans.find(p=>p.id===id);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

/* ---------- Hilfen ---------- */
const fmtT=s=>{s=Math.round(s);return s>=60?Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' min':s+' s'};
const fmtDate=t=>new Date(t).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'});
const itemVal=it=>{const e=exById(it.ex);return e&&e.mode==='timed'?it.seconds+' s':it.reps+' Wdh.'};
function estSecs(p){let t=0;p.items.forEach(it=>{const e=exById(it.ex);if(!e)return;const w=e.mode==='timed'?it.seconds+db.settings.countdown:it.reps*3+8;t+=it.sets*(w+it.pause)});return t}
function stepper(act,id,val,unit=''){return `<div class="step"><button data-act="${act}" data-id="${id}" data-d="-1">−</button><span>${val}${unit}</span><button data-act="${act}" data-id="${id}" data-d="1">+</button></div>`}

/* ---------- Navigation / Views ---------- */
let view='home',viewArg=null,statEx='';
function go(v,a=null){view=v;viewArg=a;render();window.scrollTo(0,0);if(pendingNew&&v==='ex'){pendingNew=false;exForm({id:uid(),name:'',say:'',mode:'reps',reps:10,seconds:30,sets:3,pause:30,note:'',readNote:true,_new:true})}}
function render(){
  const tabs=[['home',IC.home,'Training'],['ex',IC.list,'Übungen'],['stats',IC.chart,'Verlauf'],['set',IC.gear,'Einstellungen']];
  const top=view==='plan'?'home':view==='trash'?(window._from||'set'):view;
  $('#nav').innerHTML=tabs.map(t=>`<button class="${top===t[0]?'on':''}" data-act="nav" data-v="${t[0]}">${t[1]}<span>${t[2]}</span></button>`).join('');
  $('#app').innerHTML=({home:vHome,plan:vPlan,ex:vEx,stats:vStats,set:vSet,trash:vTrash})[view]();
  if(view==='stats')drawChart();
}
function vHome(){
  const days=(Date.now()-db.lastBackup)/864e5;
  const hr=new Date().getHours(),gr=hr<11?'Guten Morgen':hr<18?'Hallo':'Guten Abend';
  const banner=db.history.length&&days>14?`<div class="banner">Letztes Backup vor ${Math.floor(days)} Tagen. <a href="#" data-act="nav" data-v="set" style="color:inherit">Jetzt sichern</a></div>`:'';
  const n7=db.history.filter(h=>Date.now()-h.date<7*864e5).length;
  return `<div class="greet">${gr}</div><h1>Bereit fürs Training?</h1>${banner}`+
  `<div class="grid" style="margin-bottom:18px"><div class="stat"><b>${n7}</b>diese Woche</div><div class="stat"><b>${db.history.length}</b>gesamt</div><div class="stat"><b>${db.plans.length}</b>Pläne</div></div>
  <h2>Deine Pläne</h2>`+db.plans.map(p=>`<div class="card"><div class="row sp"><div class="row"><div class="tile">${IC.dumb}</div><div><b style="font-size:18px">${esc(p.name)}</b><div class="mut">${p.items.length} Übungen · ca. ${Math.round(estSecs(p)/60)} min</div></div></div>
   <div class="row"><button class="ic" title="Bearbeiten" data-act="editplan" data-id="${p.id}">${IC.edit}</button><button class="play" title="Start" data-act="start" data-id="${p.id}">${IC.play}</button></div></div>
   <div style="margin-top:12px">${p.items.slice(0,6).map(i=>`<span class="chip">${esc(exById(i.ex)?.name)}</span>`).join('')}${p.items.length>6?`<span class="chip">+${p.items.length-6}</span>`:''}</div></div>`).join('')+
   `<div class="row sp"><button class="link" data-act="newplan">+ Neuer Plan</button><button class="link" style="color:var(--mut)" data-act="nav" data-v="trash">Papierkorb (${db.trash.length})</button></div>`;
}
let pick=false,pendingNew=false;
function vPlan(){
  const p=planById(viewArg);if(!p)return vHome();
  return `<div class="row sp"><button class="ic" data-act="nav" data-v="home" title="Zurück">${IC.back}</button><button class="ic dng" title="Plan löschen" data-act="delplan" data-id="${p.id}">${IC.trash}</button></div>
  <h1>Plan bearbeiten</h1><label>Name</label><input data-bind="planname" value="${esc(p.name)}">
  <h2>Ablauf (${p.items.length})</h2><div data-sort="items">`+p.items.map((it,i)=>{const e=exById(it.ex);if(!e)return'';const t=e.mode==='timed';
   return `<div class="card" data-sid="${it.id}"><div class="row sp"><div class="row" style="min-width:0"><span class="grip">${IC.grip}</span><span class="tag">${i+1}</span><b>${esc(e.name)}</b></div>
   <div class="row" style="gap:0"><button class="ic" data-act="dupitem" data-id="${it.id}" title="Duplizieren">${IC.copy}</button><button class="ic dng" data-act="rmitem" data-id="${it.id}" title="Aus Plan entfernen">${IC.trash}</button></div></div>
   <div class="row sp wrap" style="margin-top:8px"><div><div class="mut small">Sätze</div>${stepper('it_sets',it.id,it.sets)}</div>
   <div><div class="mut small">${t?'Dauer':'Wiederholungen'}</div>${stepper(t?'it_sec':'it_reps',it.id,t?it.seconds:it.reps,t?' s':'')}</div>
   <div><div class="mut small">Pause</div>${stepper('it_pause',it.id,it.pause,' s')}</div></div></div>`}).join('')+`</div>`+
  (p.items.length?'':'<div class="mut small" style="margin-bottom:10px">Noch keine Übungen im Plan.</div>')+
  `<button class="pri" style="width:100%;padding:14px" data-act="openpick">+ Übung hinzufügen</button>`+(pick?vPicker(p):'');
}
function vPicker(p){
  const pos={};p.items.forEach((it,i)=>(pos[it.ex]=pos[it.ex]||[]).push(i+1));
  const del=db.trash.filter(t=>t.type==='exercise').sort((a,b)=>b.at-a.at);
  const row=e=>{const ps=pos[e.id];return `<div class="card" style="margin-bottom:8px"><div class="row sp"><div style="min-width:0"><b>${esc(e.name)}</b> <span class="tag">${e.mode==='timed'?e.seconds+' s':e.reps+' Wdh.'}</span>
   <div class="small" style="margin-top:2px;color:${ps?'var(--hi)':'var(--mut)'}">${ps?'Im Plan an Position '+ps.join(', '):'Noch nicht im Plan'}</div></div>
   <button class="${ps?'':'pri'}" data-act="additem" data-id="${e.id}">${ps?'Nochmal':'Hinzufügen'}</button></div></div>`};
  return `<div style="position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:30;display:flex;align-items:flex-end;justify-content:center" data-act="closepick" data-bg="1">
  <div style="background:var(--bg);width:100%;max-width:620px;max-height:85vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column;border:1px solid var(--line)">
   <div class="row sp" style="padding:16px 16px 8px"><b style="font-size:18px">Übung hinzufügen</b><button data-act="closepick">Fertig</button></div>
   <div style="overflow:auto;padding:0 16px 20px">`+
   db.exercises.map(row).join('')+
   (del.length?`<h2>Gelöscht</h2>`+del.map(t=>`<div class="card" style="margin-bottom:8px"><div class="row sp"><div><b>${esc(t.label)}</b><div class="small mut">gelöscht ${fmtDate(t.at)}</div></div>
    <div class="row"><button data-act="restoreex" data-id="${t.id}">Wiederherstellen</button><button class="pri" data-act="restoreadd" data-id="${t.id}">Hinzufügen</button></div></div></div>`).join(''):'')+
   `<div class="row sp" style="margin-top:8px"><button class="link" data-act="newexpick">+ Neue Übung anlegen</button></div></div></div></div>`;
}
function vEx(){
  const del=db.trash.filter(t=>t.type==='exercise').sort((a,b)=>b.at-a.at);
  return `<div class="row sp"><h1 style="margin:0">Übungen</h1><button class="pri" data-act="newex">+ Neue Übung</button></div><div id="exform" style="margin-top:12px"></div>`+
  (del.length?`<h2>Gelöscht (${del.length})</h2>`+del.map(t=>`<div class="card" style="padding:10px 14px"><div class="row sp"><div><b>${esc(t.label)}</b><div class="mut small">gelöscht ${fmtDate(t.at)}</div></div>
   <div class="row" style="gap:0"><button data-act="restore" data-id="${t.id}">Wiederherstellen</button><button class="ic dng" title="Endgültig löschen" data-act="purge" data-id="${t.id}">${IC.trash}</button></div></div></div>`).join(''):'')+
  `<h2>Alle Übungen (${db.exercises.length})</h2><div data-sort="exercises">`+db.exercises.map(e=>`<div class="card" data-sid="${e.id}"><div class="row sp"><div class="row" style="min-width:0"><span class="grip">${IC.grip}</span><div><b>${esc(e.name)}</b> <span class="tag">${e.mode==='timed'?'Zeit':'Wdh.'}</span>
  <div class="mut small">${e.sets} × ${e.mode==='timed'?e.seconds+' s':e.reps+' Wdh.'} · Pause ${e.pause} s</div>${e.note?`<div class="small" style="color:var(--warn);margin-top:4px">${esc(e.note)}</div>`:''}</div></div>
  <button class="ic" title="Bearbeiten" data-act="editex" data-id="${e.id}">${IC.edit}</button></div></div>`).join('')+`</div>`;
}
function exForm(e){
  $('#exform').innerHTML=`<div class="card" style="border-color:var(--ink)"><b>${e._new?'Neue Übung':'Übung bearbeiten'}</b>
  <label>Name</label><input id="f_name" value="${esc(e.name)}">
  <label>Aussprache (optional, so wie es klingen soll)</label><div class="row"><input id="f_say" value="${esc(e.say||'')}" placeholder="z. B. Knih-beugen"><button data-act="sayex">Anhören</button></div>
  <label>Art</label><select id="f_mode"><option value="reps" ${e.mode==='reps'?'selected':''}>Wiederholungen</option><option value="timed" ${e.mode==='timed'?'selected':''}>Zeit</option></select>
  <div class="row"><div class="grow"><label>Wdh. (Standard)</label><input id="f_reps" type="number" min="1" value="${e.reps}"></div><div class="grow"><label>Sekunden</label><input id="f_sec" type="number" min="1" value="${e.seconds}"></div></div>
  <div class="row"><div class="grow"><label>Sätze</label><input id="f_sets" type="number" min="1" value="${e.sets}"></div><div class="grow"><label>Pause (s)</label><input id="f_pause" type="number" min="0" value="${e.pause}"></div></div>
  <label>Notiz (worauf achten?)</label><textarea id="f_note">${esc(e.note)}</textarea>
  <label class="row"><input id="f_read" type="checkbox" ${e.readNote?'checked':''}> Notiz beim ersten Satz vorlesen</label>
  <div class="row" style="margin-top:14px"><button class="pri grow" data-act="saveex" data-id="${e.id}" data-new="${e._new?1:''}">Speichern</button><button data-act="cancelex">Abbrechen</button>${e._new?'':`<button class="ic dng" title="Löschen" data-act="delex" data-id="${e.id}">${IC.trash}</button>`}</div></div>`;
  $('#exform').scrollIntoView({behavior:'smooth',block:'start'});
}
function vTrash(){
  const T=[...db.trash].sort((a,b)=>b.at-a.at),L={plan:'Plan',item:'Aus Plan entfernt (Übung bleibt erhalten)',exercise:'Übung',hist:'Einheit'};
  return `<div class="row sp"><button class="ic" data-act="nav" data-v="set" title="Zurück">${IC.back}</button>${T.length?`<button class="link dng" data-act="emptytrash">Alles endgültig löschen</button>`:''}</div>
  <h1>Papierkorb</h1>`+(T.length?T.map(t=>`<div class="card"><div class="row sp"><div><b>${esc(t.label)}</b><div class="mut small">${L[t.type]} · gelöscht ${fmtDate(t.at)}</div></div>
  <div class="row"><button data-act="restore" data-id="${t.id}">Wiederherstellen</button><button class="ic dng" title="Endgültig löschen" data-act="purge" data-id="${t.id}">${IC.trash}</button></div></div></div>`).join(''):'<div class="mut">Der Papierkorb ist leer.</div>');
}
function vSet(){
  const s=db.settings;
  const voices=deVoices();
  return `<h1>Einstellungen</h1><div class="card">
  <label>Sprechtempo: ${s.rate.toFixed(2)}×</label><input type="range" min="0.7" max="1.6" step="0.05" value="${s.rate}" data-bind="rate">
  <label>Stimme</label>${voices.length?'':'<div class="banner" style="margin:0 0 8px">Keine deutsche Stimme gefunden. Die Ansagen werden dann mit einer falschen Sprache gelesen. Installiere auf dem Handy eine deutsche Stimme: Android-Einstellungen › System › Sprachen › Sprachausgabe › Text-to-Speech von Google › Einstellungen › Sprache › Deutsch (Deutschland) › Sprachdaten installieren. Danach die App neu starten.</div>'}<select data-bind="voice"><option value="">Automatisch (Deutsch)</option>${voices.map(v=>`<option value="${esc(v.name)}" ${s.voice===v.name?'selected':''}>${esc(v.name)}</option>`).join('')}</select>
  <label>Countdown vor Zeitübungen (s)</label><input type="number" min="0" max="10" value="${s.countdown}" data-bind="countdown">
  <label>Pieptöne in den letzten … Sekunden</label><input type="number" min="0" max="10" value="${s.beep}" data-bind="beep">
  <label class="row"><input type="checkbox" ${s.sound?'checked':''} data-bind="sound"> Töne und Stimme an</label>
  <button style="margin-top:12px" data-act="testvoice">Stimme testen</button>
  <div class="mut small" style="margin-top:8px">Aktive Stimme: ${(()=>{const v=curVoice();return v?esc(v.name+' ('+v.lang+')'):'keine deutsche gefunden'})()}</div><div class="mut small" style="margin-top:8px">Tipp: Bessere Stimmen gibt es in Android unter Einstellungen › Sprachausgabe (Google) › Stimme herunterladen. Hier erscheinen sie dann automatisch.</div></div>
  <h2>Daten</h2><div class="card"><div class="row sp"><span>Papierkorb</span><button data-act="nav" data-v="trash">${db.trash.length} Einträge ›</button></div>
  <div class="row sp" style="margin-top:10px"><span>Standard-Übungen ergänzen</span><button data-act="reseed">Ergänzen</button></div></div>
  <h2>Backup</h2><div class="card"><div class="mut small">Letztes Backup: ${fmtDate(db.lastBackup)}. Die Daten liegen nur in diesem Browser – sichere sie regelmäßig.</div>
  <div class="row wrap" style="margin-top:10px"><button class="pri" data-act="export">Backup (JSON)</button><button data-act="csv">Verlauf (CSV)</button><button data-act="import">Wiederherstellen</button></div>
  <input type="file" id="impfile" accept=".json,application/json" style="display:none"></div>`;
}

/* ---------- Statistik ---------- */
function exHist(id){const r=[];db.history.forEach(h=>h.entries.forEach(en=>{if(en.exId===id&&en.sets.length)r.push({t:h.date,mode:en.mode,sets:en.sets,total:en.sets.reduce((a,b)=>a+b,0),best:Math.max(...en.sets)})}));return r.sort((a,b)=>a.t-b.t)}
function vStats(){
  const H=db.history,now=Date.now();
  const n7=H.filter(h=>now-h.date<7*864e5).length,n30=H.filter(h=>now-h.date<30*864e5).length;
  if(!statEx)statEx=db.exercises[0]?.id||'';
  const rows=exHist(statEx),u=exById(statEx)?.mode==='timed'?'s':'Wdh.';
  return `<h1>Verlauf</h1><div class="grid"><div class="stat"><b>${H.length}</b>Einheiten</div><div class="stat"><b>${n7}</b>7 Tage</div><div class="stat"><b>${n30}</b>30 Tage</div></div>
  <h2>Fortschritt</h2><div class="card"><select data-bind="statex">${db.exercises.map(e=>`<option value="${e.id}" ${e.id===statEx?'selected':''}>${esc(e.name)}</option>`).join('')}</select>
  <div id="chart" style="margin-top:10px"></div><div class="mut small">Summe pro Einheit (${u}) · Letzte: ${rows.slice(-5).reverse().map(r=>`${new Date(r.t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})}: ${r.sets.join('/')}`).join(' · ')||'–'}</div></div>
  <h2>Einheiten</h2>`+(H.length?[...H].sort((a,b)=>b.date-a.date).map(h=>`<div class="card"><div class="row sp"><div><b>${esc(h.plan)}</b><div class="mut small">${fmtDate(h.date)} · ${fmtT(h.dur)}</div></div><button class="ic dng" title="Löschen" data-act="delhist" data-id="${h.id}">${IC.trash}</button></div>
   <div class="small" style="margin-top:8px">${h.entries.filter(e=>e.sets.length).map(e=>`${esc(e.name)}: ${e.sets.join(' / ')} ${e.mode==='timed'?'s':'Wdh.'}`).join('<br>')}</div>${h.note?`<div class="small" style="color:var(--warn);margin-top:6px">📝 ${esc(h.note)}</div>`:''}</div>`).join(''):'<div class="mut">Noch kein Training gespeichert.</div>');
}
function drawChart(){
  const el=$('#chart');if(!el)return;const r=exHist(statEx);
  if(r.length<2){el.innerHTML='<div class="mut small">Ab zwei Einheiten erscheint hier ein Diagramm.</div>';return}
  const W=320,H=130,p=26,mx=Math.max(...r.map(x=>x.total)),mn=Math.min(...r.map(x=>x.total)),sp=(mx-mn)||1;
  const pt=r.map((x,i)=>[p+i*(W-2*p)/(r.length-1),H-p-(x.total-mn)/sp*(H-2*p)]);
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%"><polyline fill="none" stroke="#27d3a2" stroke-width="2.5" points="${pt.map(q=>q.join(',')).join(' ')}"/>
  ${pt.map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="#7c5cff"/><text x="${q[0]}" y="${q[1]-8}" text-anchor="middle">${r[i].total}</text>`).join('')}
  <text x="${p}" y="${H-6}">${new Date(r[0].t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})}</text><text x="${W-p}" y="${H-6}" text-anchor="end">${new Date(r[r.length-1].t).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})}</text></svg>`;
}

/* ---------- Events ---------- */
function planItem(id){for(const p of db.plans){const i=p.items.find(x=>x.id===id);if(i)return[p,i]}return[]}
const trashPut=(type,label,data)=>db.trash.push({id:uid(),type,label,data,at:Date.now()});
const ask=m=>confirm(m+'\n\nEr landet im Papierkorb und kann wiederhergestellt werden.');
function restore(t){
  const D=t.data;
  if(t.type==='plan')db.plans.push(D);
  else if(t.type==='hist')db.history.push(D);
  else if(t.type==='item'){const p=planById(D.planId);if(!p){alert('Der Plan existiert nicht mehr. Stelle zuerst den Plan wieder her.');return false}
    if(!exById(D.item.ex)){const te=db.trash.find(x=>x.type==='exercise'&&x.data.ex.id===D.item.ex);if(te)db.exercises.push(te.data.ex);else{alert('Die Übung existiert nicht mehr.');return false}}p.items.splice(Math.min(D.index,p.items.length),0,D.item)}
  else if(t.type==='exercise'){if(!exById(D.ex.id))db.exercises.push(D.ex);D.items.sort((a,b)=>a.index-b.index).forEach(x=>{const p=planById(x.planId);if(p)p.items.splice(Math.min(x.index,p.items.length),0,x.item)})}
  db.trash=db.trash.filter(x=>x!==t);return true;
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
document.addEventListener('click',async ev=>{
  const b=ev.target.closest('[data-act]');if(!b)return;ev.preventDefault();
  const a=b.dataset.act,id=b.dataset.id,d=+b.dataset.d;
  const [p,it]=planItem(id);
  switch(a){
   case'nav':pick=false;return go(b.dataset.v);
   case'start':return startTraining(id);
   case'editplan':pick=false;return go('plan',id);
   case'newplan':{const n={id:uid(),name:'Neuer Plan',items:[]};db.plans.push(n);save();return go('plan',n.id)}
   case'delplan':{const pl=planById(id);if(!ask(`Plan „${pl.name}" löschen?`))return;trashPut('plan',pl.name,pl);db.plans=db.plans.filter(x=>x!==pl);save();return go('home')}
   case'it_sets':it.sets=clamp(it.sets+d,1,30);break;
   case'it_reps':it.reps=clamp(it.reps+d,1,500);break;
   case'it_sec':it.seconds=clamp(it.seconds+d*5,5,3600);break;
   case'it_pause':it.pause=clamp(it.pause+d*5,0,600);break;
   case'rmitem':{const e=exById(it.ex);if(!ask(`„${e?e.name:'Übung'}" aus dem Plan entfernen?`))return;trashPut('item',(e?e.name:'Übung')+' (aus '+p.name+')',{planId:p.id,index:p.items.indexOf(it),item:it});p.items=p.items.filter(x=>x!==it);break}
   case'additem':{const e=exById(id),pl=planById(viewArg);if(e)pl.items.push({id:uid(),ex:e.id,reps:e.reps,seconds:e.seconds,sets:e.sets,pause:e.pause});break}
   case'openpick':pick=true;break;
   case'closepick':if(b.dataset.bg&&ev.target!==b)return;pick=false;break;
   case'dupitem':{const i=p.items.indexOf(it);p.items.splice(i+1,0,{...it,id:uid()});break}
   case'restoreex':case'restoreadd':{const t=db.trash.find(x=>x.id===id);const D=t.data;
     if(a==='restoreex'){restore(t)}else{if(!exById(D.ex.id))db.exercises.push(D.ex);db.trash=db.trash.filter(x=>x!==t);
       const e=D.ex;planById(viewArg).items.push({id:uid(),ex:e.id,reps:e.reps,seconds:e.seconds,sets:e.sets,pause:e.pause})}break}
   case'newexpick':pick=false;pendingNew=true;return go('ex');
   case'editex':return exForm(exById(id));
   case'sayex':initAudio();return speak($('#f_say').value||$('#f_name').value,true);
   case'newex':return exForm({id:uid(),name:'',say:'',mode:'reps',reps:10,seconds:30,sets:3,pause:30,note:'',readNote:true,_new:true});
   case'cancelex':$('#exform').innerHTML='';return;
   case'saveex':{const n=$('#f_name').value.trim();if(!n)return alert('Bitte einen Namen eingeben.');
     let e=b.dataset.new?{id}:exById(id);
     Object.assign(e,{name:n,say:$('#f_say').value.trim(),mode:$('#f_mode').value,reps:+$('#f_reps').value||1,seconds:+$('#f_sec').value||1,sets:+$('#f_sets').value||1,pause:+$('#f_pause').value||0,note:$('#f_note').value.trim(),readNote:$('#f_read').checked});
     if(b.dataset.new)db.exercises.push(e);break}
   case'delex':{const e=exById(id);if(!ask(`Übung „${e.name}" löschen? Sie wird auch aus allen Plänen entfernt (der Verlauf bleibt).`))return;
     const items=[];db.plans.forEach(pl=>{pl.items.forEach((x,i)=>{if(x.ex===id)items.push({planId:pl.id,index:i,item:x})});pl.items=pl.items.filter(x=>x.ex!==id)});
     trashPut('exercise',e.name,{ex:e,items});db.exercises=db.exercises.filter(x=>x!==e);break}
   case'delhist':{const h=db.history.find(x=>x.id===id);if(!ask('Diese Einheit löschen?'))return;trashPut('hist',h.plan+', '+fmtDate(h.date),h);db.history=db.history.filter(x=>x!==h);break}
   case'restore':{const t=db.trash.find(x=>x.id===id);if(!restore(t))return;break}
   case'purge':{const t=db.trash.find(x=>x.id===id);if(!confirm(`„${t.label}" endgültig löschen?`)||!confirm('Wirklich? Das kann NICHT rückgängig gemacht werden.'))return;db.trash=db.trash.filter(x=>x!==t);break}
   case'emptytrash':if(!confirm('Den gesamten Papierkorb endgültig leeren?')||!confirm('Wirklich? Das kann NICHT rückgängig gemacht werden.'))return;db.trash=[];break;
   case'reseed':{const sd=seed();let n=0;sd.exercises.forEach(e=>{if(!exById(e.id)&&!db.trash.some(t=>t.type==='exercise'&&t.data.ex.id===e.id)){db.exercises.push(e);n++}});
     if(!db.plans.length){db.plans=sd.plans;n++}alert(n?n+' Eintrag/Einträge ergänzt.':'Nichts zu ergänzen (gelöschte Übungen liegen im Papierkorb).');break}
   case'testvoice':initAudio();return speak('Jetzt zwanzig Knih-beugen. Los geht\'s!',true);
   case'export':return download('fitcoach-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(db),'application/json',true);
   case'csv':{const L=['Datum;Plan;Übung;Art;Satz;Wert;Einheit'];db.history.forEach(h=>h.entries.forEach(e=>e.sets.forEach((v,i)=>L.push([new Date(h.date).toISOString().slice(0,10),h.plan,e.name,e.mode==='timed'?'Zeit':'Wdh.',i+1,v,e.mode==='timed'?'s':'Wdh.'].join(';')))));
     return download('fitcoach-verlauf.csv','\ufeff'+L.join('\n'),'text/csv',false)}
   case'import':return $('#impfile').click();
  }
  save();render();
});
document.addEventListener('input',ev=>{
  const t=ev.target,k=t.dataset.bind;if(!k)return;const s=db.settings;
  if(k==='planname'){planById(viewArg).name=t.value;save();return}
  if(k==='rate'){s.rate=+t.value;save();t.previousElementSibling.textContent='Sprechtempo: '+(+t.value).toFixed(2)+'×';return}
  if(k==='countdown'||k==='beep'){s[k]=clamp(+t.value||0,0,10)}
  if(k==='sound')s.sound=t.checked;
  if(k==='voice')s.voice=t.value;
  if(k==='statex'){statEx=t.value;render();return}
  save();
});
document.addEventListener('change',async ev=>{
  if(ev.target.id!=='impfile')return;const f=ev.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());if(!d.exercises||!d.plans)throw 0;if(!confirm('Alle aktuellen Daten durch das Backup ersetzen?'))return;db=d;save();render();alert('Backup eingelesen.')}catch(e){alert('Das ist keine gültige Backup-Datei.')}
});
function download(name,text,type,isBackup){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();
  if(isBackup){db.lastBackup=Date.now();save();setTimeout(render,300)}
}

/* ---------- Audio ---------- */
let actx=null;
function initAudio(){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}}
function beep(f=880,dur=0.15,vol=0.35){
  if(!db.settings.sound||!actx)return;
  const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.type='sine';
  g.gain.setValueAtTime(vol,actx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,actx.currentTime+dur);
  o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+dur+0.02);
}
const isDe=v=>/^de([-_]|$)/i.test(v.lang||'')||/german|deutsch/i.test(v.name||'');
function allVoices(){return window.speechSynthesis?speechSynthesis.getVoices():[]}
function deVoices(){
  const score=v=>(/natural|neural|online|enhanced|premium/i.test(v.name)?4:0)+(/google/i.test(v.name)?2:0)+(!v.localService?1:0)-(/compact/i.test(v.name)?3:0);
  return allVoices().filter(isDe).sort((a,b)=>score(b)-score(a));
}
function curVoice(){const vs=deVoices();return vs.find(x=>x.name===db.settings.voice)||vs[0]||null}
const _U=['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'];
const _T=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig'];
function numW(n){n=+n;if(n<20)return _U[n];if(n<100){const u=n%10,t=Math.floor(n/10);return(u?(u===1?'ein':_U[u])+'und':'')+_T[t]}
  if(n<1000){const h=Math.floor(n/100),r=n%100;return(h===1?'ein':_U[h])+'hundert'+(r?numW(r):'')}return String(n)}
// Zahlen als Wörter (damit "2." nicht als "zweiter" gelesen wird); Punkte zwischen Sätzen lassen die Stimme nach unten gehen
const spoken=t=>String(t).replace(/\d+/g,m=>numW(m)).replace(/\s+/g,' ').replace(/([a-zäöüß])\.\s+([a-zäöüß])/g,(m,a,b)=>a+'. '+b.toUpperCase());
function speakNow(text){text=spoken(text);
  if(!db.settings.sound||!window.speechSynthesis)return null;
  const u=new SpeechSynthesisUtterance(text);u.lang='de-DE';u.rate=db.settings.rate;
  const v=curVoice();if(v){u.voice=v;u.lang=v.lang}
  speechSynthesis.speak(u);return u;
}
function speak(text,quick){ // wartet bis zu Ende gesprochen (mit Abbruch durch Aktionen)
  const u=speakNow(text);if(!u)return Promise.resolve();
  let fin=false;u.onend=u.onerror=()=>fin=true;
  const t0=Date.now();
  return (async()=>{while(!fin&&Date.now()-t0<15000){await delay(80);if(!quick&&sig)check()}})();
}
let wl=null;
async function lock(){try{if(navigator.wakeLock)wl=await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&sig)lock()});

/* ---------- Training ---------- */
let sig=null,steps=[],cur=0,rec=null,plan=null,t0=0;
const P=$('#player');
function check(){if(sig&&sig.act&&sig.act!=='done')throw sig.act}
async function wait(ms,o={}){
  let left=ms,last=performance.now(),lastSec=Math.ceil(left/1000);
  while(left>0){
    await delay(100);check();
    const now=performance.now(),dt=now-last;last=now;
    if(sig.extra){left+=sig.extra;sig.extra=0}
    if(sig.paused)continue;
    if(o.done&&sig.act==='done'){sig.act=null;return{early:true,left}}
    left-=dt;
    const s=Math.max(0,Math.ceil(left/1000));
    if(s!==lastSec){lastSec=s;if(s>0&&s<=db.settings.beep)beep(880,0.12);}
    o.tick&&o.tick(Math.max(0,left));
  }
  return{early:false,left:0};
}
async function waitDone(){while(true){await delay(80);check();if(sig.act==='done'){sig.act=null;return}}}
function buildSteps(p){
  const s=[];
  p.items.forEach((it,ix)=>{const e=exById(it.ex);if(!e)return;
    for(let n=1;n<=it.sets;n++){
      s.push({t:'work',it,e,n,of:it.sets});
      const last=ix===p.items.length-1&&n===it.sets;
      if(!last&&it.pause>0)s.push({t:'rest',secs:it.pause});
    }});
  return s;
}
function startTraining(id){
  plan=planById(id);steps=buildSteps(plan);if(!steps.length)return alert('Der Plan hat noch keine Übungen.');
  initAudio();lock();
  sig={act:null,paused:false,extra:0};t0=Date.now();
  rec=plan.items.map(it=>{const e=exById(it.ex);return{exId:it.ex,name:e?e.name:'?',mode:e?e.mode:'reps',sets:[]}});
  P.className='show';runAll();
}
function nextWork(i){for(let j=i+1;j<steps.length;j++)if(steps[j].t==='work')return steps[j];return null}
function ui(o){
  P.className='show '+(o.kind||'');
  const pct=Math.round(cur/steps.length*100);
  P.innerHTML=`<div class="bar"><i style="width:${pct}%"></i></div>
  <div class="pname">${esc(o.title)}</div><div class="psub">${esc(o.sub||'')}</div>
  <div class="ringwrap"><svg viewBox="0 0 100 100"><circle class="rbg" cx="50" cy="50" r="45"/><circle class="rfg" id="rfg" cx="50" cy="50" r="45" stroke-dasharray="282.74" stroke-dashoffset="${282.74*(1-(o.ring??1))}"/></svg><div class="pbig" id="pbig">${esc(o.big)}</div></div><div class="pnote">${esc(o.note||'')}</div>
  ${o.btn?`<button class="pri pmain" data-p="done">${o.btn}</button>`:''}
  <div class="ptools"><button data-p="prev">Zurück</button><button data-p="pause">${sig.paused?'Weiter':'Pause'}</button>${o.plus?'<button data-p="plus">+10 s</button>':''}<button data-p="next">Weiter ›</button><button class="dng" data-p="abort">Ende</button></div>`;
}
const setBig=t=>{const e=$('#pbig');if(e)e.textContent=t};
const setRing=f=>{const e=$('#rfg');if(e)e.setAttribute('stroke-dashoffset',282.74*(1-Math.max(0,Math.min(1,f))))};
P.addEventListener('click',e=>{
  const b=e.target.closest('[data-p]');if(!b||!sig)return;const a=b.dataset.p;
  if(a==='pause'){sig.paused=!sig.paused;b.textContent=sig.paused?'Fortsetzen':'Pause';if(window.speechSynthesis)sig.paused?speechSynthesis.pause():speechSynthesis.resume()}
  else if(a==='plus')sig.extra+=10000;
  else if(a==='abort'){if(confirm('Training beenden?'))sig.act='abort'}
  else{sig.act=a;if(window.speechSynthesis)speechSynthesis.cancel()}
});
async function runAll(){
  let i=0;
  while(i<steps.length){
    cur=i;sig.act=null;sig.paused=false;
    try{await doStep(steps[i]);i++}
    catch(a){
      if(window.speechSynthesis)speechSynthesis.cancel();
      if(a==='abort'){return finish(false)}
      if(a==='next')i++;
      else if(a==='prev'){let j=i-1;if(j>=0&&steps[j].t==='rest')j--;i=Math.max(0,j)}
      else{console.error(a);i++}
    }
  }
  finish(true);
}
async function doStep(s){
  if(s.t==='rest'){
    const nw=nextWork(cur),total=s.secs;
    ui({kind:'rest',title:'Pause',sub:nw?'Als Nächstes: '+nw.e.name:'',big:total,btn:'Pause überspringen',plus:true,note:''});
    speakNow('Pause. '+s.secs+' Sekunden. Als Nächstes: '+(nw?(nw.e.say||nw.e.name):'Ende'));
    await wait(total*1000,{done:true,tick:l=>{setBig(Math.ceil(l/1000));setRing(l/(total*1000))}});
    beep(660,0.3);return;
  }
  const {it,e,n,of}=s,timed=e.mode==='timed';
  const target=timed?it.seconds:it.reps;
  const r=rec.find(x=>x.exId===e.id);
  const sub=`Satz ${n} von ${of}`;
  ui({kind:'work',ring:timed?1:n/of,title:e.name,sub,big:timed?it.seconds+' s':it.reps+' ×',note:(n===1&&e.note)?e.note:'',btn:null});
  let intro=`${e.say||e.name}. Satz ${n} von ${of}. ${timed?it.seconds+' Sekunden':it.reps+' Wiederholungen'}.`;
  if(n===1&&e.note&&e.readNote)intro+=' '+e.note;
  await speak(intro);
  if(!timed){
    ui({kind:'work',ring:n/of,title:e.name,sub,big:it.reps+' ×',note:(n===1&&e.note)?e.note:'',btn:'Fertig'});
    await waitDone();beep(1000,0.12);r.sets.push(target);return;
  }
  // Zeitübung: Countdown
  ui({kind:'work',ring:1,title:e.name,sub,big:'',note:(n===1&&e.note)?e.note:'',btn:null});
  for(let c=db.settings.countdown;c>0;c--){setBig(c);beep(700,0.12);speakNow(String(c));await wait(1000,{});}
  beep(1320,0.45);speakNow('Los!');setBig(it.seconds);
  const start=Date.now();
  const res=await wait(it.seconds*1000,{done:true,tick:l=>{setBig(Math.ceil(l/1000));setRing(l/(it.seconds*1000))}});
  beep(520,0.7);speakNow(res.early?'Fertig':'Stopp');
  r.sets.push(Math.round(Math.min(target,(Date.now()-start)/1000)));
}
function finish(ok){
  if(window.speechSynthesis)speechSynthesis.cancel();
  try{wl&&wl.release()}catch(e){}
  const done=rec.some(r=>r.sets.length);const dur=(Date.now()-t0)/1000;sig=null;
  if(ok){beep(880,0.2);setTimeout(()=>beep(1175,0.4),220);setTimeout(()=>speakNow('Geschafft! Gutes Training.'),300)}
  if(!done){P.className='';P.innerHTML='';return}
  P.className='show';
  P.innerHTML=`<div class="pname">${ok?'Geschafft':'Training beendet'}</div><div class="psub">${fmtT(dur)} · ${rec.reduce((a,r)=>a+r.sets.length,0)} Sätze</div>
  <div style="margin:20px 0;overflow:auto" class="card small">${rec.filter(r=>r.sets.length).map(r=>`<div>${esc(r.name)}: ${r.sets.join(' / ')} ${r.mode==='timed'?'s':'Wdh.'}</div>`).join('')}</div>
  <label>Notiz zur Einheit</label><textarea id="sumnote" placeholder="Wie war's?"></textarea>
  <div style="margin-top:auto"><button class="pri" style="width:100%;padding:16px" id="sumsave">Speichern</button><button style="width:100%;margin-top:8px;padding:14px" id="sumdisc">Verwerfen</button></div>`;
  $('#sumsave').onclick=()=>{db.history.push({id:uid(),date:Date.now(),plan:plan.name,dur,entries:rec,note:$('#sumnote').value.trim()});save();P.className='';P.innerHTML='';go('stats')};
  $('#sumdisc').onclick=()=>{P.className='';P.innerHTML=''};
}
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>{if(view==='set')render()};
render();

/* ---------- Sortieren per Drag & Drop ---------- */
document.addEventListener('pointerdown',ev=>{
  const g=ev.target.closest('.grip');if(!g)return;
  const list=g.closest('[data-sort]'),card=g.closest('[data-sid]');if(!list||!card)return;
  ev.preventDefault();g.setPointerCapture(ev.pointerId);
  const cards=[...list.children],from=cards.indexOf(card),n=cards.length;
  const tops=cards.map(c=>c.getBoundingClientRect().top+scrollY),hs=cards.map(c=>c.offsetHeight);
  const step=hs[from]+10;
  const startY=ev.clientY,startScroll=scrollY;let y=startY,to=from,raf=0,alive=true;
  cards.forEach(c=>{if(c!==card)c.style.transition='transform .18s ease'});
  card.classList.add('dragging');card.style.transition='none';card.style.userSelect='none';
  const apply=()=>{
    const dy=y-startY+(scrollY-startScroll);
    card.style.transform=`translateY(${dy}px) scale(1.02)`;
    const center=tops[from]+hs[from]/2+dy;
    let t=from;
    for(let i=0;i<n;i++){if(i===from)continue;const c=tops[i]+hs[i]/2;if(i<from&&center<c)t=Math.min(t,i);if(i>from&&center>c)t=Math.max(t,i)}
    to=t;
    cards.forEach((c,i)=>{if(c===card)return;let o=0;if(from<to&&i>from&&i<=to)o=-step;if(from>to&&i<from&&i>=to)o=step;c.style.transform=o?`translateY(${o}px)`:''});
  };
  const loop=()=>{if(!alive)return;
    if(y<100)scrollBy(0,-10);else if(y>innerHeight-120)scrollBy(0,10);
    apply();raf=requestAnimationFrame(loop)};
  const move=e=>{y=e.clientY};
  const up=()=>{
    alive=false;cancelAnimationFrame(raf);
    g.removeEventListener('pointermove',move);g.removeEventListener('pointerup',up);g.removeEventListener('pointercancel',up);
    // sanft einrasten, dann speichern
    const settle=(to-from)*step-(0);
    card.style.transition='transform .15s ease';card.style.transform=`translateY(${(to===from?0:(to>from?cards.slice(from+1,to+1).reduce((a,c)=>a+c.offsetHeight+10,0):-cards.slice(to,from).reduce((a,c)=>a+c.offsetHeight+10,0)))}px)`;
    setTimeout(()=>{
      const ids=cards.map(c=>c.dataset.sid);const id=ids.splice(from,1)[0];ids.splice(to,0,id);
      const arr=list.dataset.sort==='items'?planById(viewArg).items:db.exercises;
      const sorted=ids.map(i=>arr.find(x=>x.id===i)).filter(Boolean);
      arr.splice(0,arr.length,...sorted);save();render();
    },160);
  };
  g.addEventListener('pointermove',move);g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up);
  raf=requestAnimationFrame(loop);
});
