// =====================================================================
// RiOG · portal de estudio (cabecera, portada, bloques, temas, practicar,
// buscador, ajustes y progreso). Usa el motor de laboratorios de engine.js.
// =====================================================================
(function(){
'use strict';
// lienzos: un radio negativo (lienzo aún sin tamaño) no debe detener un laboratorio
{const P=CanvasRenderingContext2D.prototype,arc=P.arc,ell=P.ellipse;P.arc=function(x,y,r,a,b,c){return arc.call(this,x,y,Math.max(0,r||0),a,b,c);};if(ell)P.ellipse=function(x,y,rx,ry,...o){return ell.call(this,x,y,Math.max(0,rx||0),Math.max(0,ry||0),...o);};}
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plain=html=>String(html||'').replace(/<[^>]+>/g,' ').replace(/\\[a-zA-Z]+/g,' ').replace(/[{}^_$\\]/g,' ').replace(/&[a-z]+;/g,' ').replace(/\s+/g,' ').trim();
const I=(d,extra='')=>`<svg viewBox="0 0 24 24" aria-hidden="true"${extra}>${d}</svg>`;
const IC={
  home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>',
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  wave:'<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 3.5-4 5-3"/>',
  guide:'<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 12h10"/>',
  flask:'<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7 15h10"/>',
  pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sigma:'<path d="M18 7V4H6l6 8-6 8h12v-3"/>',
  check:'<path d="M5 12.5 10 17.5 19 7"/>',
  chev:'<path d="m9 6 6 6-6 6"/>',
  left:'<path d="m15 6-6 6 6 6"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
  play:'<path d="M8 5.5v13l11-6.5z"/>',
  sliders:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  aa:'<path d="M3 19 8 5l5 14M4.8 14h6.4"/><path d="M14.5 19l3.5-9 3.5 9M15.6 16h4.8"/>',
  cube:'<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M12 12 20 7.5M12 12v9M12 12 4 7.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  cards:'<rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3"/>',
  repeat:'<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  smith:'<circle cx="12" cy="12" r="9"/><circle cx="15" cy="12" r="6"/><path d="M3 12h18"/>',
  file:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>'
};
const ic=k=>I(IC[k]);

// ---------- datos del motor ----------
const secKey=m=>{const p=String(m.sec).replace('§','').split('.');const a=+p[0];return isNaN(a)?9000:a*100+(+(p[1]||0));};
MODS.sort((a,b)=>a.tema-b.tema||secKey(a)-secKey(b));
for(const m of MODS)m.kind='lab';for(const n of NOTES)n.kind='nota';
const byId={};for(const p of [...MODS,...NOTES])byId[p.id]=p;
const T={};TEMAS.forEach((t,i)=>{T[t.id]=t;t.i=i;});
const labTema={},oldTema={};
for(const t of TEMAS){for(const l of t.labs)labTema[l]=t.id;for(const o of (t.old||[]))oldTema[o]=t.id;}
const temasOf=b=>TEMAS.filter(t=>t.b===b);
// numeración del libro: «Apartado 6», «Líneas 1.5», «Guías 2.2»
const apRef=t=>t.extra?'Complemento':!t.n?'Introducción':(t.part?t.part+' '+t.n:'Apartado '+t.n);
const apTitle=t=>(t.extra||!t.n?'':t.n+'. ')+t.title;
const PROB=EXAMS[0],EXL=EXAMS.filter(e=>e.exam),EXR=EXL.slice().reverse();
const EXBY={};for(const e of EXAMS)EXBY[e.id]=e;
const APU=window.APUNTES||{};
// a qué temas (y bloques) toca cada pregunta
const itemLinks=it=>[...(it.links||[]),...((it.parts||[]).flatMap(p=>p.links||[]))];
for(const e of EXAMS)if(TESTMAP[e.id])e.items.forEach((it,i)=>{it.tm=TESTMAP[e.id][i];});
const itemTemas=it=>[...new Set((it.tm?[it.tm]:[]).concat(itemLinks(it).map(l=>labTema[l]||oldTema[l]).filter(Boolean)))];
const itemBlocks=it=>[...new Set(itemTemas(it).map(t=>T[t].b))].sort();
const examBlocks=e=>[...new Set(e.items.flatMap(itemBlocks))].sort();
const TEMA_Q={};for(const e of EXAMS)e.items.forEach((it,i)=>{if(!it.opts)for(const t of itemTemas(it))(TEMA_Q[t]=TEMA_Q[t]||[]).push([e,it,i]);});
const minutes=html=>Math.max(2,Math.round(plain(html).split(' ').length/170));

// ---------- ajustes ----------
const root=document.documentElement;
const SET=Object.assign({theme:store.get('riog-theme','system'),size:store.get('riog-size','m'),font:'sys',lh:'n',w:'n',q3:'auto',spd:1},store.get('riog-set',{}));
function applySet(){const A=(k,v)=>v?root.setAttribute('data-'+k,v):root.removeAttribute('data-'+k);
  A('theme',SET.theme==='system'?'':SET.theme);A('size',SET.size==='m'?'':SET.size);A('font',SET.font==='sys'?'':SET.font);A('lh',SET.lh==='n'?'':SET.lh);A('w',SET.w==='n'?'':SET.w);for(const k of ['contrast','still','ul','focus','eq'])A(k,SET[k]?'on':'');
  root.style.colorScheme=SET.theme==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):'';
  REDUCE=!!SET.still||matchMedia('(prefers-reduced-motion: reduce)').matches;LOWQ=SET.q3==='low';
  const mt=$('meta[name="theme-color"]');if(mt)mt.content=getComputedStyle(root).getPropertyValue('--bg').trim()||'#f5f5f7';try{readColors();}catch(e){}}
function setS(k,v){SET[k]=v;store.set('riog-set',SET);if(k==='theme'||k==='size')store.set('riog-'+k,v);applySet();window.dispatchEvent(new Event('resize'));}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(SET.theme==='system')applySet();});

// ---------- progreso ----------
let DONE=new Set(store.get('riog-done',[]).filter(id=>T[id]));
const saveDone=()=>store.set('riog-done',[...DONE]);
const blockProg=b=>{const l=temasOf(b).filter(t=>!t.extra);const n=l.filter(t=>DONE.has(t.id)).length;return {n,N:l.length,p:l.length?n/l.length:0};};
function ring(p,label){const C=2*Math.PI*26;return `<div class="ring" role="img" aria-label="${esc(label)}"><svg viewBox="0 0 64 64"><circle class="tr" cx="32" cy="32" r="26"/><circle class="va" cx="32" cy="32" r="26" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-p)).toFixed(1)}"/></svg><span>${Math.round(p*100)}%</span></div>`;}

// ---------- marco: cabecera, barra inferior ----------
const view=$('#view'),hdr=$('#hdr');
const nav=$('#mainnav');
nav.innerHTML=`<a href="#inicio" data-r="inicio">Inicio</a><a href="#b1" data-r="b1">Parcial 1</a><a href="#b2" data-r="b2">Parcial 2</a><a href="#practicar" data-r="practicar">Practicar</a>`;
const tabbar=$('#tabbar');
tabbar.innerHTML=`<a href="#inicio" data-r="inicio">${ic('home')}<span>Inicio</span></a>
<a href="#b1" data-r="b1">${ic('wave')}<span>Parcial 1</span></a>
<a href="#b2" data-r="b2">${ic('guide')}<span>Parcial 2</span></a>
<a href="#practicar" data-r="practicar">${ic('pen')}<span>Practicar</span></a>
<button type="button" id="tsearch">${ic('search')}<span>Buscar</span></button>`;

// ---------- utilidades de vista ----------
let SPEED=1;
let cur=null,curLabs=[],tocObs=null;
function setCurrent(r){for(const a of $$('[data-r]'))a.dataset.r===r?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');}
function mount(...nodes){view.innerHTML='';const w=h('div',{class:'enter'},...nodes);view.append(w);return w;}
// las fórmulas anchas se pueden desplazar con el teclado
function scrollables(root){const run=()=>{for(const e of $$('.eq, .tb, .exq-q, .exsol, figure.dia, .tex',root||view)){if(e.scrollWidth>e.clientWidth){e.tabIndex=0;if(!e.getAttribute('role'))e.setAttribute('role','group');if(!e.getAttribute('aria-label'))e.setAttribute('aria-label','Contenido desplazable horizontalmente');}}};requestAnimationFrame(run);setTimeout(run,500);}
function crumbs(parts){return h('div',{class:'eyebrow',html:parts.map((p,i)=>(i?'<span class="sep" aria-hidden="true">›</span>':'')+(p[1]?`<a href="${p[1]}">${esc(p[0])}</a>`:`<span>${esc(p[0])}</span>`)).join('')});}

// ---------- portada ----------
function home(){
  setCurrent('inicio');
  const page=h('div',{class:'page gut home'}),due=dueIds().length;
  page.append(h('header',{class:'hhead',html:`<h1 class="h-xl" id="hh">Radiación y Ondas Guiadas</h1><p class="lead">Elige el parcial que estás preparando.</p>`}));
  const last=store.get('riog-last',null),top_=h('div',{class:'hnow'});
  if(last&&T[last.t]){const t=T[last.t];top_.append(h('a',{class:'resume',href:'#t/'+t.id+(last.tab&&last.tab!=='apuntes'?'/'+last.tab:''),html:`<span class="ic">${ic('book')}</span><span><small>Continuar</small><b>${esc(apTitle(t))}</b></span>${I(IC.chev,' class="arr" width="18" height="18"')}`}));}
  if(due)top_.append(h('a',{class:'resume',href:'#repaso',html:`<span class="ic">${ic('repeat')}</span><span><small>Repaso de hoy</small><b>${plural(due,'pregunta','elementos').replace(/^1 pregunta/,'1 elemento')}</b></span>${I(IC.chev,' class="arr" width="18" height="18"')}`}));
  if(top_.children.length)page.append(top_);
  const bl=h('nav',{class:'hblocks','aria-label':'Parciales'});
  for(const b of [1,2]){const B=BLOQUES[b],pr=blockProg(b),dt=dateText(b);
    bl.append(h('a',{class:'hb '+B.cls,href:'#'+B.id,html:`<span class="hb1"><span class="tag ${B.id}">${B.exam}</span>${dt?`<span class="when">${dt}</span>`:''}</span><b>${esc(B.title)}</b><small>${b===1?'Maxwell, onda plana, reflexión y fibra óptica':'Líneas de transmisión y guías de onda'}</small><span class="bar" aria-hidden="true"><i style="width:${Math.round(pr.p*100)}%"></i></span><small class="hn">${pr.n} de ${pr.N} apartados</small>`}));}
  page.append(bl);
  const more=h('nav',{class:'hmore','aria-label':'Otros accesos'});
  more.innerHTML=`<a href="#practicar">${ic('pen')}<span>Practicar</span></a><a href="#formulario">${ic('sigma')}<span>Formulario</span></a><a href="#progreso">${ic('chart')}<span>Progreso</span></a><a href="#ajustes">${ic('gear')}<span>Ajustes</span></a>`;
  page.append(more);
  mount(page);return null;
}

// ---------- página de bloque ----------
function blockPage(b){
  const B=BLOQUES[b];setCurrent(B.id);
  const pr=blockProg(b);
  const page=h('div',{class:'page gut '+B.cls});
  page.append(h('header',{class:'bhead',html:`<div class="eyebrow"><span class="tag ${B.id}">${B.exam}</span><span>Bloque ${b}</span></div>
<div class="row1"><div><h1 class="h-xl" style="margin-top:12px">${esc(B.title)}</h1><p class="lead">${esc(B.short)}</p></div>
<div class="bstats">${ring(pr.p,`Progreso: ${pr.n} de ${pr.N} apartados`)}<div><b>${pr.n} de ${pr.N}</b><small>apartados estudiados</small></div></div></div>`}));
  {const d=dateText(b),pt=paceText(b);page.append(h('div',{class:'pace'},h('span',{html:d?`<b>${d}</b> ${esc(pt)}`:'Pon la fecha del examen y calcularé tu ritmo de estudio.'}),h('a',{href:'#ajustes'},d?'Cambiar fecha':'Poner fecha')));}
  for(const [g,ids] of B.groups){
    const list=h('div',{class:'list'});
    for(const id of ids){const t=T[id];const q=(TEMA_Q[id]||[]).length,done=DONE.has(id);
      const meta=[];if(APU[id])meta.push(`<span class="mini">${ic('book')}${minutes(APU[id])} min</span>`);else if(t.extra)meta.push(`<span class="mini">${ic('book')}complemento</span>`);
      if(t.labs.length)meta.push(`<span class="mini">${ic('flask')}${t.labs.length===1?'1 laboratorio':t.labs.length+' laboratorios'}</span>`);
      if(q)meta.push(`<span class="mini">${ic('pen')}${q} ${q===1?'problema':'problemas'}</span>`);{const m=mastery(id);if(m.a)meta.push(`<span class="mini${m.p>=.75?' good':''}">${m.p>=.75?ic('check')+'dominado':'test '+m.n+'/'+m.N}</span>`);}
      list.append(h('a',{class:'trow'+(done?' done':''),href:'#t/'+id,html:`<span class="n" aria-hidden="true">${done?ic('check'):esc(t.extra?'S':(t.n||'·'))}</span><span><b>${esc(t.title)}</b><small>${esc(t.short)}</small><span class="meta">${meta.join('')}</span></span>${I(IC.chev,' class="chev"')}<span class="sr">${done?'(estudiado)':''}</span>`}));}
    page.append(h('section',{class:'group'},h('h2',null,g),list));}
  page.append(h('div',{class:'callout',html:`<div><b>¿Listo para el ${B.exam.toLowerCase()}?</b><p>Compruébalo con un test o ve directo a los problemas y exámenes.</p></div><span class="cta2"><a class="btn fill" href="#test/${B.id}">Hacer un test</a><a class="btn plain" href="#practicar/${B.id}">Problemas y exámenes</a></span>`}));
  mount(page);return null;
}

// ---------- renderizado de preguntas (problemas y exámenes) ----------
const LET='abcdefgh';
function questionCard(e,it,i,opt={}){
  const card=h('section',{class:'exq',id:opt.noId?null:e.id+'-'+(i+1)});
  const bl=itemBlocks(it);
  const tags=bl.map(b=>`<span class="tag b${b}">Parcial ${b}</span>`).join('');
  const where=opt.showSrc?`<p class="src"><a href="#${e.id}-${i+1}">${esc(e.exam?e.title:'Problemas resueltos')}</a></p>`:'';
  card.append(h('div',{class:'exh',html:`<h3>${esc(it.t&&!e.exam?it.n+' · '+it.t:it.n)}</h3><div class="chips" style="align-items:center">${tags}</div>`}));
  if(where)card.append(h('div',{html:where}));
  card.append(h('div',{class:'exq-q',html:it.q}));
  const reveal=[];let ol=null;
  const mkSol=(html)=>{const sol=h('div',{class:'exsol',html,hidden:true});const btn=h('button',{type:'button',class:'solbtn','aria-expanded':'false'},'Ver solución');
    const set=v=>{if(v&&card._lock)return;sol.hidden=!v;if(v&&!it.opts&&card._self)card._self();btn.setAttribute('aria-expanded',String(v));btn.textContent=v?'Ocultar solución':'Ver solución';if(v&&!sol._t){typeset(sol);sol._t=1;scrollables(sol.parentNode);}};
    btn.onclick=()=>{set(sol.hidden);if(ol)ol.classList.toggle('show',!sol.hidden);};reveal.push(set);return [btn,sol];};
  if(it.opts){ol=h('ol',{class:'opts'});it.opts.forEach((o,k)=>ol.append(h('li',{class:k===it.ans?'ok':''},h('b',null,LET[k]+')'),h('span',{html:o}))));card.append(ol);}
  if(it.parts){for(const p of it.parts){const [btn,sol]=mkSol(p.sol);card.append(h('div',{class:'expart'},h('div',{class:'exq-q'},h('b',{class:'pl'},p.l+' '),h('span',{html:p.q})),btn,sol));}}
  else if(it.sol){const [btn,sol]=mkSol((it.opts?'<p class="res">Respuesta correcta: '+LET[it.ans]+')</p>':'')+it.sol);card.append(btn,sol);}
  const lk=itemTemas(it);
  if(lk.length&&!opt.noLinks)card.append(h('div',{class:'chips',style:'margin-top:14px',html:lk.map(id=>`<a href="#t/${id}">${esc(apRef(T[id]))} · ${esc(T[id].title)}</a>`).join('')}));
  // «¿Te ha salido?»: guarda el resultado y alimenta el repaso
  if(!it.opts){const pid=e.id+'-'+(i+1);let box=null;card._self=()=>{if(box)return;box=h('div',{class:'self',role:'group','aria-label':'¿Te ha salido?'},h('span',null,'¿Te ha salido?'));const cur0=PM()[pid];for(const [v,l] of [[2,'Sí'],[1,'A medias'],[0,'No']]){const b=h('button',{type:'button',class:'btn plain sm','aria-pressed':String(cur0===v)},l);b.onclick=()=>{setPM(pid,v);[...box.querySelectorAll('button')].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));toast(v===2?'Guardado':'Lo tendrás en tu repaso');};box.append(b);}card.append(box);};if(PM()[pid]!==undefined)card._self();}
  card._reveal=reveal;card._ol=()=>ol;return card;}
function revealToggle(list){let on=false;const b=h('button',{type:'button',class:'btn plain sm','aria-pressed':'false'},'Mostrar todas las soluciones');
  b.onclick=()=>{on=!on;b.setAttribute('aria-pressed',String(on));b.textContent=on?'Ocultar todas las soluciones':'Mostrar todas las soluciones';
    for(const c of list.children){(c._reveal||[]).forEach(f=>f(on));const o=c._ol&&c._ol();if(o)o.classList.toggle('show',on);}};return b;}

// ---------- página de tema ----------
const TABS=[['apuntes','Apuntes','book'],['lab','Laboratorio','flask'],['practica','Practicar','pen']];
function temaPage(id,tab,labId){
  const t=T[id],B=BLOQUES[t.b];setCurrent(B.id);
  const qs=TEMA_Q[id]||[];
  const avail=TABS.filter(([k])=>k==='apuntes'||(k==='lab'&&t.labs.length)||(k==='practica'&&(qs.length||qsOf(id).length)));
  if(!avail.some(([k])=>k===tab))tab='apuntes';
  store.set('riog-last',{t:id,tab});
  const ts=temasOf(t.b),idx=ts.indexOf(t);
  const page=h('div',{class:'page gut '+B.cls});
  // barra lateral con el temario del bloque
  const side=h('nav',{class:'side','aria-label':'Apartados del '+B.exam});
  side.append(h('h2',null,'Bloque '+t.b+' · '+B.title));
  for(const [g,ids] of B.groups){side.append(h('div',{class:'gh'},g));for(const tid of ids){const x=T[tid];side.append(h('a',{href:'#t/'+tid,class:DONE.has(tid)?'done':'','aria-current':tid===id?'page':false},h('span',null,x.extra?'':x.n),x.title));}}
  const main=h('div',{class:'tmain',style:'min-width:0'});
  main.append(h('header',{class:'thead'},crumbs([[B.exam+' · '+B.title,'#'+B.id],[apRef(t),null]]),
    h('h1',{class:'h-l',tabindex:'-1',id:'ttl'},t.title),h('p',{class:'lead'},t.short),
    h('div',{class:'tmeta',html:(APU[id]?`<span class="mini">${ic('book')}${minutes(APU[id])} min de lectura</span>`:'')+(t.pdf?`<span class="mini">${ic('file')}PDF, págs. ${t.pdf[0]}–${t.pdf[1]}</span>`:`<span class="mini">${ic('file')}Complemento: no está en el PDF</span>`)+(DONE.has(id)?`<span class="tag ok">${ic('check')}Estudiado</span>`:'')})));
  const nq=qsOf(id).length;
  // control segmentado (pestañas)
  const seg=h('div',{class:'segc',role:'tablist','aria-label':'Secciones del apartado'});
  const panel=h('div',{class:'tabpanel',role:'tabpanel',id:'tp',tabindex:'-1'});
  const btns={};
  for(const [k,l,i] of avail){const cnt=k==='lab'?t.labs.length:k==='practica'?qs.length+nq:0;
    const b=h('button',{type:'button',role:'tab',id:'tab-'+k,'aria-controls':'tp','aria-selected':String(k===tab),tabindex:k===tab?'0':'-1',html:ic(i)+esc(l)+(cnt>1||k==='practica'?`<span class="cnt">${cnt}</span>`:'')});
    b.onclick=()=>{if(k!==tab)location.hash='#t/'+id+(k==='apuntes'?'':'/'+k);};btns[k]=b;seg.append(b);}
  seg.addEventListener('keydown',e=>{const ks=avail.map(a=>a[0]),i=ks.indexOf(tab);let j=-1;
    if(e.key==='ArrowRight')j=(i+1)%ks.length;else if(e.key==='ArrowLeft')j=(i-1+ks.length)%ks.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=ks.length-1;
    if(j>=0){e.preventDefault();location.hash='#t/'+id+(ks[j]==='apuntes'?'':'/'+ks[j]);}});
  panel.setAttribute('aria-labelledby','tab-'+tab);
  const ix=h('button',{type:'button',class:'btn plain sm ixb','aria-haspopup':'dialog',html:ic('list')+'<span>Índice</span>'});ix.onclick=()=>indexSheet(side,toc);
  main.append(h('div',{class:'lnav'},h('span',{class:'lt','aria-hidden':'true'},apTitle(t)),seg,ix),panel);
  let toc=null,ret=null;
  if(tab==='apuntes'){
    const QZ=(window.QUIZ||{})[id];if(QZ&&QZ.g.length){const g=h('section',{class:'goals',html:`<h2>Al terminar sabrás</h2><ul>${QZ.g.map(x=>`<li>${x}</li>`).join('')}</ul>`});panel.append(g);typeset(g);}
    const art=h('article',{class:'prose',html:APU[id]||fallbackApuntes(t)});panel.append(art);zoomFigs(art);
    // botones "pruébalo en el laboratorio"
    for(const b of $$('[data-lab]',art))b.addEventListener('click',()=>{const l=b.dataset.lab;location.hash='#t/'+(t.labs.includes(l)?id:(labTema[l]||id))+'/lab/'+l;});
    typeset(art);
    for(const n of NOTES)if((t.old||[]).includes(n.id)&&n.mount&&!APU[id]){try{const r=n.mount(art);if(r&&r.frame)ret=r;}catch(e){console.error(e);}}
    const hs=$$('h2[id],h3[id]',art);
    if(hs.length>2){toc=h('nav',{class:'toc','aria-label':'En esta página'},h('h2',null,'En esta página'),...hs.map(x=>h('a',{href:'#t/'+id,class:x.tagName==='H3'?'l3':'','data-to':x.id,onclick:ev=>{ev.preventDefault();x.scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'start'});}},x.textContent)));
      tocObs=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){for(const a of $$('a',toc))a.classList.toggle('on',a.dataset.to===e.target.id);}},{rootMargin:'-80px 0px -70% 0px'});hs.forEach(x=>tocObs.observe(x));}
  }else if(tab==='lab'){
    const lid=t.labs.includes(labId)?labId:t.labs[0];const L=byId[lid];
    if(t.labs.length>1){const sub=h('div',{class:'segc sub',role:'group','aria-label':'Laboratorios del apartado'});
      for(const l of t.labs){const b=h('button',{type:'button','aria-pressed':String(l===lid),onclick:()=>{location.hash='#t/'+id+'/lab/'+l;}},byId[l]?byId[l].title:l);sub.append(b);}panel.append(sub);}
    if(L){SPEED=+SET.spd||1;panel.append(h('div',{class:'labh'},h('div',null,h('h2',{class:'h-m'},L.title),h('p',{class:'note'},L.short||''))));
      const stage=h('div',{class:'col'}),pnl=h('div',{class:'panel',role:'region','aria-label':'Controles del laboratorio'}),app=h('div',{class:'app'},stage,pnl);
      const tools=h('div',{class:'ltools'},segOf('Velocidad de la animación',[[.25,'0,25×'],[.5,'0,5×'],[1,'1×'],[2,'2×']],()=>SPEED,v=>{SPEED=v;}),h('span',{class:'hsp'}),h('button',{type:'button',class:'btn plain sm',onclick:()=>{const y=scrollY;route();window.scrollTo(0,y);}},'Restablecer'));
      if(document.fullscreenEnabled)tools.append(h('button',{type:'button',class:'btn plain sm','data-fs':true,onclick:()=>{document.fullscreenElement?document.exitFullscreen():box.requestFullscreen();}},'Pantalla completa'));
      const box=h('div',{class:'labbox'},tools,app);panel.append(box);
      const RT=RETOS[lid];if(RT){const d=h('details',{class:'reto',html:`<summary><small>Reto</small><b>${mtx(RT[0])}</b><span class="rv">Ver respuesta</span></summary><p>${mtx(RT[1])}</p>`});panel.append(d);}
      if(L.observe)panel.append(h('div',{class:'obs'},h('h2',null,'Qué observar'),h('ul',null,L.observe.map(s=>h('li',{html:s})))));
      if(L.theory)panel.append(h('details',{class:'teo'},h('summary',null,'Teoría de este laboratorio'),h('div',{class:'labintro theory prose',html:L.theory})));
      typeset(panel);
      try{ret=L.mount({stage,panel:pnl});}catch(e){console.error(e);panel.append(h('p',{class:'note'},'Este laboratorio no ha podido cargarse.'));}
      for(const a of $$('a[href^="#"]',panel))fixLink(a);}
  }else{
    const Q=qsOf(id);if(Q.length){const m=mastery(id);panel.append(h('div',{class:'qstart'},h('div',{html:`<h2 class="h-m">¿Lo has entendido?</h2><p>${plural(Q.length,'pregunta')} con explicación${m.a?`. La última vez acertaste ${m.n} de ${m.N} de concepto`:''}.</p>`}),h('button',{type:'button',class:'btn fill',onclick:()=>session({title:apTitle(t),items:[...OWN[id],...shuffle(REAL[id])],back:'#t/'+id+'/practica'})},m.a?'Repetir el test':'Empezar el test')));}
    if(qs.length)panel.append(h('h2',{class:'h-m',style:'margin:36px 0 0'},'Problemas y exámenes'));
    const list=h('div',{class:'exlist'});
    for(const [e,it,i] of qs)list.append(questionCard(e,it,i,{showSrc:true,noId:true,noLinks:true}));
    if(qs.length)panel.append(h('div',{class:'exbar'},h('p',{class:'note'},'Problemas y preguntas de examen que se resuelven con lo que se ve en este apartado. Intenta cada uno antes de abrir la solución.'),revealToggle(list)),list);
    typeset(list);
  }
  // marcar como estudiado y paginación
  const db=h('button',{type:'button',class:'btn donebtn '+(DONE.has(id)?'':'fill'),'aria-pressed':String(DONE.has(id))});
  const setDB=()=>{const d=DONE.has(id);db.setAttribute('aria-pressed',String(d));db.className='btn donebtn plain';db.innerHTML=d?ic('check')+'Estudiado':'Marcar como estudiado';};setDB();
  db.onclick=()=>{DONE.has(id)?DONE.delete(id):DONE.add(id);saveDone();setDB();const a=$('.side a[aria-current="page"]');if(a)a.classList.toggle('done',DONE.has(id));toast(DONE.has(id)?'Apartado marcado como estudiado':'Marca quitada');};
  if(tab==='apuntes'){const N0=store.get('riog-notes',{}),ta=h('textarea',{rows:'5',placeholder:'Escribe aquí lo que quieras recordar de este apartado','aria-label':'Tus notas de este apartado'});ta.value=N0[id]||'';let tm=0;ta.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{const n=store.get('riog-notes',{});if(ta.value.trim())n[id]=ta.value;else delete n[id];store.set('riog-notes',n);},300);};
    main.append(h('details',{class:'notes',open:!!ta.value},h('summary',null,'Mis notas'),ta));
    if(nq)main.append(h('div',{class:'donebar'},h('div',null,h('b',null,'Comprueba si lo has entendido'),h('small',null,plural(nq,'pregunta')+' con explicación')),h('a',{class:'btn fill',href:'#t/'+id+'/practica'},'Ir al test')));}
  main.append(h('div',{class:'donebar'},h('div',null,h('b',null,'¿Has terminado este apartado?'),h('small',null,'Tu progreso se guarda en este navegador.')),db));
  const pg=h('div',{class:'pager'});
  if(idx>0){const p=ts[idx-1];pg.append(h('a',{href:'#t/'+p.id},h('small',null,'← Anterior'),h('b',null,apTitle(p))));}
  if(idx<ts.length-1){const n=ts[idx+1];pg.append(h('a',{href:'#t/'+n.id,class:'nx'},h('small',null,'Siguiente →'),h('b',null,apTitle(n))));}
  else pg.append(h('a',{href:'#practicar/'+B.id,class:'nx'},h('small',null,'Siguiente →'),h('b',null,'Practicar el '+B.exam.toLowerCase())));
  main.append(pg);
  page.append(h('div',{class:'tlayout'+(toc?' wide':'')},side,main,toc));
  mount(page);
  for(const a of $$('.prose a[href^="#"], .exq a[href^="#"]',view))fixLink(a);
  requestAnimationFrame(()=>{const a=$('.side a[aria-current="page"]');if(a&&a.scrollIntoViewIfNeeded)a.scrollIntoViewIfNeeded(false);});
  return ret;
}
function indexSheet(side,toc){const d=h('dialog',{class:'isheet','aria-label':'Índice'});const s2=side.cloneNode(true);s2.className='side in';const close=()=>d.close();
  d.append(h('div',{class:'ish'},h('b',null,'Índice'),h('button',{type:'button',class:'ico','aria-label':'Cerrar',html:ic('x'),onclick:close})));const b=h('div',{class:'isb'});
  if(toc){const t2=toc.cloneNode(true);t2.className='toc in';b.append(t2);$$('a',t2).forEach((a,i)=>{a.onclick=e=>{e.preventDefault();close();$$('a',toc)[i].click();};});}
  b.append(s2);$$('a',s2).forEach(a=>a.addEventListener('click',close));d.append(b);d.addEventListener('click',e=>{if(e.target===d)close();});d.addEventListener('close',()=>d.remove());document.body.append(d);d.showModal();}
function fallbackApuntes(t){
  let s='';for(const o of (t.old||[])){const n=byId[o];if(n&&n.html)s+=n.html;}
  for(const l of t.labs){const L=byId[l];if(L&&L.theory)s+=`<h2 id="lab-${l}">${esc(L.title)}</h2>`+L.theory+`<button class="try" type="button" data-lab="${l}"><span class="ic">${ic('flask')}</span><span><small>Pruébalo</small><b>Abrir el laboratorio: ${esc(L.title)}</b></span>${I(IC.chev,' class="arr"')}</button>`;}
  return s||'<p>Contenido en preparación.</p>';}
// convierte enlaces antiguos (#ondaplana, #maxwell...) en rutas del nuevo portal
function mapOld(id){
  if(labTema[id])return 't/'+labTema[id]+'/lab/'+id;
  if(oldTema[id])return 't/'+oldTema[id];
  if(id==='precisiones')return 'erratas';
  if(id==='examenes')return 'practicar/examenes';
  if(id==='bloque1')return 'b1';if(id==='bloque2'||id==='bloque3')return 'b2';
  if(id==='indice'||id==='todos'||id==='en3d')return 'inicio';
  return null;}
function fixLink(a){const id=a.getAttribute('href').slice(1);const m=mapOld(id);if(m)a.setAttribute('href','#'+m);}

// ---------- recursos (formulario, erratas) ----------
function recurso(r){
  setCurrent(r.id==='formulario'?'formulario':'');
  const n=byId[r.old];const page=h('div',{class:'page gut'});
  const art=h('article',{class:'prose',html:n?n.html:''});
  page.append(h('header',{class:'thead'},crumbs([['Recursos',null]]),h('h1',{class:'h-l',tabindex:'-1'},r.title),h('p',{class:'lead'},r.short)),h('div',{class:'tabpanel'},art));
  mount(page);typeset(art);for(const a of $$('a[href^="#"]',art))fixLink(a);
  let ret=null;if(n&&n.mount){try{ret=n.mount(art);}catch(e){console.error(e);}}return ret;}

// ---------- practicar ----------
function practice(sub){
  setCurrent('practicar');
  let kind=['problemas','examenes','tests'].includes(sub)?sub:'todo',blk=sub==='b1'?1:sub==='b2'?2:0;
  const page=h('div',{class:'page gut'});
  page.append(h('header',{class:'thead'},h('h1',{class:'h-xl',tabindex:'-1'},'Practicar'),h('p',{class:'lead'},'Comprueba lo que sabes, repasa lo que falla y ensaya el examen.')));
  const nd=dueIds().length,ti=(hr,i,t,d,c='')=>`<a class="ptile ${c}" href="${hr}"><span class="ic">${ic(i)}</span><b>${t}</b><small>${d}</small></a>`;
  page.append(h('nav',{class:'ptiles','aria-label':'Formas de practicar',html:ti('#test'+(blk?'/b'+blk:''),'check','Test',plural(Object.keys(BANK).length,'pregunta')+' con explicación')+ti('#repaso','repeat','Repaso',nd?plural(nd,'elemento')+' para hoy':'Vuelve a lo que has fallado',nd?'on':'')+ti('#tarjetas','cards','Tarjetas','Memoriza '+formulas().length+' fórmulas')+ti('#practicar/examenes','clock','Simulacro','Un examen real con cronómetro')}));
  const f1=h('div',{class:'segc',role:'group','aria-label':'Parcial'}),f2=h('div',{class:'segc',role:'group','aria-label':'Tipo'});
  const body=h('div');
  const mk=(g,opts,get,set)=>{for(const [k,l] of opts){const b=h('button',{type:'button',html:l});b.onclick=()=>{set(k);draw();};g.append(b);}};
  mk(f1,[[0,'Ambos parciales'],[1,'Parcial 1<span class="lg"> · Radiación</span>'],[2,'Parcial 2<span class="lg"> · Ondas guiadas</span>']],()=>blk,v=>blk=v);
  mk(f2,[['todo','Todo'],['problemas','Problemas'],['examenes','Exámenes'],['tests','Tests']],()=>kind,v=>kind=v);
  page.append(h('div',{class:'filters'},f1,f2),body);
  function draw(){
    [...f1.children].forEach((b,i)=>{b.setAttribute('aria-pressed',String([0,1,2][i]===blk));});
    [...f2.children].forEach((b,i)=>{const on=['todo','problemas','examenes','tests'][i]===kind;b.setAttribute('aria-pressed',String(on));});
    body.innerHTML='';
    if(kind==='todo'||kind==='problemas'){
      const items=PROB.items.map((it,i)=>[it,i]).filter(([it])=>!blk||itemBlocks(it).includes(blk));
      if(items.length){body.append(h('div',{class:'secth',html:`<div><h2 class="h-m">Problemas resueltos</h2><p>Problemas tipo, uno por idea, con la solución desarrollada.</p></div><a class="btn plain sm" href="#problemas">Abrir todos en una página</a>`}));
        body.append(h('div',{class:'cards'},...items.map(([it,i])=>h('a',{class:'pcard',href:'#problemas-'+(i+1),html:`<div class="top"><span class="k">P${i+1}${PM()['problemas-'+(i+1)]===2?' · hecho':PM()['problemas-'+(i+1)]!==undefined?' · repetir':''}</span><span class="chips">${itemBlocks(it).map(b=>`<span class="tag b${b}">Parcial ${b}</span>`).join('')}</span></div><b>${esc(it.t||it.n)}</b><small>${esc(it.sum||'')}</small><div class="chips">${itemTemas(it).slice(0,2).map(id=>`<span>${esc(apRef(T[id]))}</span>`).join('')}</div>`}))));}}
    for(const [k,lab,flt] of [['examenes','Exámenes',e=>e.kind!=='Test'],['tests','Tests',e=>e.kind==='Test']]){
      if(kind!=='todo'&&kind!==k)continue;
      const ex=EXR.filter(flt).filter(e=>!blk||examBlocks(e).includes(blk)||(!examBlocks(e).length));
      if(!ex.length)continue;
      body.append(h('div',{class:'secth',html:`<div><h2 class="h-m">${lab}</h2><p>${k==='tests'?'Preguntas tipo test con la respuesta correcta y su justificación.':'Convocatorias reales con la solución de cada apartado. Los exámenes finales mezclan los dos bloques.'}</p></div>`}));
      const yrs=[...new Set(ex.map(e=>e.year))];
      for(const y of yrs){body.append(h('h3',{class:'yr'},y),h('div',{class:'cards'},...ex.filter(e=>e.year===y).map(e=>{const bl=examBlocks(e);
        return h('a',{class:'pcard',href:'#'+e.id,html:`<div class="top"><span class="k">${esc(e.short)}</span><span class="chips">${bl.map(b=>`<span class="tag b${b}">Parcial ${b}</span>`).join('')}</span></div><b>${esc(e.title)}</b><small>${esc(e.meta)}</small><div class="chips">${e.topics.slice(0,3).map(x=>`<span>${esc(x)}</span>`).join('')}</div>`});})));}}
    if(!body.children.length)body.append(h('div',{class:'empty'},'No hay nada con este filtro.'));
  }
  draw();mount(page);if(['problemas','examenes','tests'].includes(sub))requestAnimationFrame(()=>{const y=f1.getBoundingClientRect().top+scrollY-90;window.scrollTo(0,y);});return null;
}
function examPage(e,qi){
  setCurrent('practicar');
  const page=h('div',{class:'page gut'});
  const bl=examBlocks(e);
  page.append(h('header',{class:'thead'},crumbs([['Practicar','#practicar'],[e.exam?(e.kind==='Test'?'Tests':'Exámenes'):'Problemas','#practicar/'+(e.exam?(e.kind==='Test'?'tests':'examenes'):'problemas')]]),
    h('h1',{class:'h-l',tabindex:'-1'},e.exam?e.title:'Problemas resueltos'),
    h('p',{class:'lead'},e.exam?(e.date+' · '+e.meta):'Problemas tipo de los dos bloques, con la solución desarrollada y enlazados a su apartado.'),
    h('div',{class:'tmeta',html:bl.map(b=>`<span class="tag b${b}">${BLOQUES[b].exam} · ${BLOQUES[b].title}</span>`).join('')})));
  const isT=!!TESTMAP[e.id],list=h('div',{class:'exlist'});
  // duración real de la convocatoria
  const dm=/(\d+) h(?: (\d+))?/.exec(e.meta||'')||/(\d+) h(?:oras?)?(?: (\d+))?/.exec(e.intro||''),mins=dm?+dm[1]*60+(+dm[2]||0):isT?e.items.length*3:120;
  if(isT)e.items.forEach((it,i)=>{const c=quizCard(BANK[e.id+':'+(i+1)],{num:i+1,own:true,nosrc:true});c.el.id=e.id+'-'+(i+1);list.append(c.el);});
  else e.items.forEach((it,i)=>list.append(questionCard(e,it,i)));
  const pen=/0\.2/.test(e.intro||'')?.2:1/3;
  const sim=e.exam?h('button',{type:'button',class:'btn fill'},'Hacer simulacro'):null;
  if(sim)sim.onclick=()=>{if(isT){session({title:e.title,items:e.items.map((_,i)=>Object.assign({},BANK[e.id+':'+(i+1)],{q:BANK[e.id+':'+(i+1)].q0,src:null})),exam:true,mins,penal:pen,back:'#'+e.id});return;}simExam();};
  function simExam(){const end=Date.now()+mins*6e4;for(const c of list.children){(c._reveal||[]).forEach(f=>f(false));c._lock=true;c.classList.add('locked');}
    const clk=h('span',{class:'clk',role:'timer'}),fin=h('button',{type:'button',class:'btn fill sm'},'Terminar y ver soluciones'),b=h('div',{class:'simbar'},h('b',null,'Simulacro en curso'),clk,fin);page.insertBefore(b,idx);exb.hidden=true;sim.hidden=true;
    const tick=()=>{if(!clk.isConnected){clearInterval(tm);return;}const r=Math.max(0,end-Date.now()),s=Math.floor(r/1e3);clk.textContent=Math.floor(s/3600)+':'+String(Math.floor(s/60)%60).padStart(2,'0')+':'+String(s%60).padStart(2,'0');clk.classList.toggle('low',r<6e5);if(!r)done();};
    const done=()=>{clearInterval(tm);b.remove();exb.hidden=false;for(const c of list.children){c._lock=false;c.classList.remove('locked');(c._reveal||[]).forEach(f=>f(true));}toast('Compara tu examen y marca qué te ha salido');window.scrollTo({top:0,behavior:REDUCE?'auto':'smooth'});};
    const tm=setInterval(tick,1000);tick();fin.onclick=done;window.scrollTo(0,0);}
  const idx=h('nav',{class:'exidx','aria-label':'Preguntas'},...e.items.map((it,i)=>h('a',{href:'#'+e.id+'-'+(i+1),onclick:ev=>{ev.preventDefault();history.replaceState(null,'','#'+e.id+'-'+(i+1));document.getElementById(e.id+'-'+(i+1)).scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'start'});}},it.n.replace('Pregunta ','P').replace('Problema ','P').replace('Cuestión ','C').replace(/ \(.*\)$/,''))));
  const exb=h('div',{class:'exbar'},h('p',{class:'note'},sim?`Duración: ${mins>=60?Math.floor(mins/60)+' h'+(mins%60?' '+mins%60+' min':''):mins+' min'}. `:'',e.intro||''),isT?null:revealToggle(list),sim);
  page.append(exb,idx,list);
  const pg=h('div',{class:'pager',style:'max-width:900px'});
  if(e.exam){const j=EXR.indexOf(e);if(j>0)pg.append(h('a',{href:'#'+EXR[j-1].id},h('small',null,'← Más reciente'),h('b',null,EXR[j-1].title)));
    if(j<EXR.length-1)pg.append(h('a',{href:'#'+EXR[j+1].id,class:'nx'},h('small',null,'Más antiguo →'),h('b',null,EXR[j+1].title)));}
  page.append(pg);
  mount(page);if(!isT)typeset(list);for(const a of $$('a[href^="#"]',list))fixLink(a);
  if(qi){const el=document.getElementById(e.id+'-'+qi);if(el)requestAnimationFrame(()=>el.scrollIntoView({block:'start'}));}
  return null;
}

/*ESTUDIO*/

// ---------- enrutador ----------
function route(){
  let id=decodeURIComponent((location.hash||'').slice(1))||'inicio';
  const m0=mapOld(id);if(m0){history.replaceState(null,'','#'+m0);id=m0;}
  if(tocObs){tocObs.disconnect();tocObs=null;}
  untrackAll();cur=null;keyH=null;closeS();closePop();if(document.fullscreenElement)document.exitFullscreen();for(const d of $$('dialog[open]'))d.close();
  readColors();
  const parts=id.split('/');let r=null,title='RiOG · Radiación y Ondas Guiadas',scrollTo=null;
  const pm=/^(.+)-(\d+)$/.exec(id);
  if(id==='inicio'){r=home();}
  else if(id==='b1'||id==='b2'){r=blockPage(+id[1]);title=BLOQUES[+id[1]].title+' · RiOG';}
  else if(parts[0]==='t'&&T[parts[1]]){r=temaPage(parts[1],parts[2]||'apuntes',parts[3]);title=T[parts[1]].title+' · RiOG';}
  else if(parts[0]==='practicar'){r=practice(parts[1]);title='Practicar · RiOG';}
  else if(EXBY[id]){r=examPage(EXBY[id]);title=(EXBY[id].exam?EXBY[id].title:'Problemas resueltos')+' · RiOG';}
  else if(pm&&EXBY[pm[1]]){r=examPage(EXBY[pm[1]],pm[2]);title=EXBY[pm[1]].title+' · RiOG';scrollTo=true;}
  else if(parts[0]==='test'){r=testPage(parts[1]);title='Test · RiOG';}
  else if(id==='repaso'){r=repasoPage();title='Repaso · RiOG';}
  else if(parts[0]==='tarjetas'){r=tarjetasPage(parts[1]);title='Tarjetas · RiOG';}
  else if(parts[0]==='formulario'){r=formularioPage(parts[1]);title='Formulario · RiOG';}
  else if(id==='progreso'){r=progresoPage();title='Progreso · RiOG';}
  else if(id==='ajustes'){r=ajustesPage();title='Ajustes · RiOG';}
  else if(RECURSOS.some(x=>x.id===id)){const x=RECURSOS.find(x=>x.id===id);r=recurso(x);title=x.title+' · RiOG';}
  else{history.replaceState(null,'','#inicio');r=home();}
  cur=r;document.title=title;scrollables();
  if(!scrollTo)window.scrollTo(0,0);
  // foco al título para lectores de pantalla (sin mover la vista)
  const h1=view.querySelector('h1');if(h1&&route._n++){h1.setAttribute('tabindex','-1');try{h1.focus({preventScroll:true});}catch(e){}}
  onSc();
}
route._n=0;
window.addEventListener('hashchange',route);
let last=performance.now();
function loop(now){const dt=Math.min(0.05,(now-last)/1000);last=now;
  if(cur&&cur.frame&&!document.hidden){readColors();try{cur.frame(dt*SPEED);for(const g of STAGES)g.end();for(const g of PLOTS)g.end();cur._e=0;}catch(e){if(!cur._e)console.error(e);cur._e=(cur._e||0)+1;if(cur._e>120)cur=null;}}
  requestAnimationFrame(loop);}

// ---------- aviso breve ----------
let toastEl=null,toastT=0;
function toast(msg){if(!toastEl){toastEl=h('div',{class:'toast',role:'status','aria-live':'polite'});document.body.append(toastEl);}
  toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),1800);}

// ---------- ajustes rápidos ----------
applySet();
let pop=null;
function closePop(){if(pop){pop.remove();pop=null;$('#setbtn').setAttribute('aria-expanded','false');}}
function openPop(){if(pop){closePop();return;}
  pop=h('div',{class:'pop',role:'dialog','aria-label':'Ajustes rápidos'});
  pop.append(h('h3',null,'Tema'),segOf('Tema de color',[['system','Auto'],['light','Claro'],['dark','Oscuro']],()=>SET.theme,k=>setS('theme',k)),
    h('h3',null,'Tamaño del texto'),segOf('Tamaño del texto',[['s','<span style="font-size:12px">A</span>'],['m','<span style="font-size:14px">A</span>'],['l','<span style="font-size:17px">A</span>'],['xl','<span style="font-size:20px">A</span>']],()=>SET.size,k=>setS('size',k)),
    h('nav',{class:'plinks','aria-label':'Más',html:`<a href="#progreso">${ic('chart')}Tu progreso</a><a href="#formulario">${ic('sigma')}Formulario</a><a href="#ajustes">${ic('gear')}Todos los ajustes</a>`}));
  $('#setwrap').append(pop);$('#setbtn').setAttribute('aria-expanded','true');pop.querySelector('button').focus();}
$('#setbtn').innerHTML=ic('aa');
$('#setbtn').addEventListener('click',e=>{e.stopPropagation();openPop();});
document.addEventListener('click',e=>{if(pop&&!pop.contains(e.target))closePop();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pop){closePop();$('#setbtn').focus();}});

// ---------- buscador ----------
let INDEX=null;
const ALIAS=[['poynting','potencia densidad flujo'],['polarizacion','circular lineal eliptica'],['brewster','angulo cancelacion'],['critico','reflexion total'],['fresnel','coeficiente reflexion transmision'],['pelicular','skin delta penetracion'],['onda plana','tem'],['maxwell','gauss faraday ampere'],['fibra','apertura numerica'],['doppler','movimiento frecuencia'],['perdidas','atenuacion alfa tangente'],['estacionaria','roe vswr'],['fasor','fasorial sinusoidal'],['contorno','tangencial normal'],['linea','transmision cable telegrafista'],['stub','cortocircuito circuito abierto'],['coaxial','coax rg58'],['microstrip','pista pcb stripline'],['adaptacion','cuarto de onda transformador stub smith'],['smith','carta abaco impedancia admitancia'],['examen','convocatoria parcial final test'],['guia','waveguide modo te tm corte'],['bessel','circular'],['corte','frecuencia de corte evanescente']];
const alias=t=>ALIAS.filter(([a])=>t.includes(a)).map(([,b])=>b).join(' ');
function buildIndex(){INDEX=[];
  for(const t of TEMAS){const body=plain(APU[t.id]||fallbackApuntes(t));const B=BLOQUES[t.b];
    INDEX.push({href:'#t/'+t.id,num:t.n,t:t.title,s:t.short,k:apRef(t)+' · '+B.exam,body,nt:norm(t.title)+' '+alias(norm(t.title)),ns:norm(t.short+' '+B.title)+' '+alias(norm(t.short)),nb:norm(body)});
    for(const l of t.labs){const L=byId[l];if(!L)continue;INDEX.push({href:'#t/'+t.id+'/lab/'+l,num:'Lab',t:L.title,s:L.short||'',k:'Laboratorio'+(L.is3d?' 3D':'')+' · '+apRef(t),body:'',nt:norm(L.title)+' '+alias(norm(L.title)),ns:norm(L.short||''),nb:norm(plain(L.theory))});}}
  for(const r of RECURSOS)INDEX.push({href:'#'+r.id,num:'·',t:r.title,s:r.short,k:'Recurso',body:'',nt:norm(r.title),ns:norm(r.short),nb:norm(plain((byId[r.old]||{}).html))});
  for(const e of EXAMS){if(e.exam)INDEX.push({href:'#'+e.id,num:e.year,t:e.title,s:e.meta+' · '+e.topics.join(', '),k:e.kind==='Test'?'Test':'Examen',body:'',nt:norm(e.title+' examen '+e.short),ns:norm(e.topics.join(' ')+' '+(e.date||'')),nb:''});
    e.items.forEach((it,i)=>{const body=plain((it.q||'')+' '+(it.parts||[]).map(p=>p.q).join(' '));
      INDEX.push({href:'#'+e.id+'-'+(i+1),num:e.exam?e.short:'P'+(i+1),t:e.exam?it.n+' · '+e.title:(it.t||it.n),s:it.sum||'',k:e.exam?'Pregunta de examen':'Problema resuelto',body,nt:norm((it.t||'')+' '+it.n+(e.exam?' examen '+e.short:' problema')),ns:norm((it.sum||'')+' '+(it.topics||e.topics||[]).join(' ')),nb:norm(body)});});}}
function search(q){if(!INDEX)buildIndex();const toks=norm(q).split(/\s+/).filter(Boolean);if(!toks.length)return [];
  const out=[];for(const it of INDEX){let sc=0,ok=true,hitBody=false;
    for(const tk of toks){let s=0;const iT=it.nt.indexOf(tk);if(iT>=0)s+=iT===0||it.nt[iT-1]===' '?14:9;if(it.num&&norm(it.num)===tk)s+=20;
      if(it.ns.includes(tk))s+=4;if(!s&&it.nb.includes(tk)){s+=1;hitBody=true;}if(!s){ok=false;break;}sc+=s;}
    if(ok)out.push({it,sc,hitBody});}
  out.sort((a,b)=>b.sc-a.sc||a.it.t.localeCompare(b.it.t));return out.slice(0,16).map(r=>Object.assign({snip:r.hitBody?snippet(r.it,toks):''},r));}
function snippet(it,toks){const src=it.body||'';const i=norm(src).indexOf(toks[0]);if(i<0)return '';const a=Math.max(0,i-50),b=Math.min(src.length,i+90);return (a>0?'…':'')+src.slice(a,b)+(b<src.length?'…':'');}
function hl(text,q){const toks=norm(q).split(/\s+/).filter(t=>t.length>1);let s=esc(text);if(!toks.length)return s;
  const n=norm(text);const marks=[];for(const t of toks){let i=n.indexOf(t);while(i>=0){marks.push([i,i+t.length]);i=n.indexOf(t,i+t.length);}}
  if(!marks.length)return s;marks.sort((a,b)=>a[0]-b[0]);let r='',p=0;for(const [a,b] of marks){if(a<p)continue;r+=esc(text.slice(p,a))+'<mark>'+esc(text.slice(a,b))+'</mark>';p=b;}return r+esc(text.slice(p));}
const dlg=h('div',{class:'sdlg',id:'sdlg',hidden:true,role:'dialog','aria-modal':'true','aria-label':'Buscar'});
const inp=h('input',{type:'search',class:'sq',placeholder:'Buscar apartados, fórmulas, laboratorios, exámenes…',autocomplete:'off',spellcheck:'false','aria-controls':'sres','aria-label':'Buscar',role:'combobox','aria-expanded':'true','aria-autocomplete':'list'});
const res=h('ul',{class:'sres',id:'sres',role:'listbox','aria-label':'Resultados'});
dlg.append(h('div',{class:'sbox'},h('div',{class:'shead'},h('span',{'aria-hidden':'true',html:'<svg class="smag" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'}),inp,h('button',{type:'button',class:'sx',onclick:()=>closeS()},'Cerrar')),res,
  h('div',{class:'shint',html:'<span><kbd>↑</kbd><kbd>↓</kbd> moverse</span><span><kbd>↵</kbd> abrir</span><span><kbd>esc</kbd> cerrar</span>'})));
document.body.append(dlg);
let sel=0,items=[],lastFocus=null;
const SUG=['#test','#t/onda-plana','#t/polarizacion','#t/paralela','#t/cargada','#t/guia-rectangular','#formulario','#practicar'];
function render(){const q=inp.value.trim();res.innerHTML='';
  if(!q){if(!INDEX)buildIndex();items=SUG.map(hr=>INDEX.find(x=>x.href===hr)||(hr==='#test'?{href:'#test',num:'·',t:'Hacer un test',s:'Elige parcial y número de preguntas',k:'Practicar'}:hr==='#practicar'?{href:'#practicar',num:'·',t:'Practicar',s:'Problemas y exámenes resueltos',k:'Sección'}:null)).filter(Boolean).map(it=>({it,snip:''}));
    res.append(h('li',{class:'sgrp',role:'presentation'},'Sugerencias'));}
  else items=search(q);
  if(q&&!items.length)res.append(h('li',{class:'sempty',role:'presentation'},'Nada coincide con «'+q+'». Prueba con otra palabra, por ejemplo «Brewster», «Poynting» o «microstrip».'));
  items.forEach((r,i)=>{const it=r.it;const li=h('li',{role:'option',id:'so'+i,class:'sopt','aria-selected':String(i===sel)});
    li.innerHTML=`<span class="snum">${esc(it.num)}</span><span class="sbody"><span class="stt">${hl(it.t,q)}</span><span class="smeta">${esc(it.k)}</span><span class="ssub">${r.snip?hl(r.snip,q):hl(it.s,q)}</span></span>`;
    li.addEventListener('mousemove',()=>{if(sel!==i){sel=i;mark();}});li.addEventListener('click',()=>go(i));res.append(li);});
  sel=Math.min(sel,Math.max(0,items.length-1));mark();}
function mark(){$$('.sopt',res).forEach((li,i)=>{li.setAttribute('aria-selected',String(i===sel));if(i===sel){inp.setAttribute('aria-activedescendant',li.id);li.scrollIntoView({block:'nearest'});}});}
function go(i){const r=items[i];if(!r)return;closeS();if(location.hash===r.it.href)route();else location.hash=r.it.href;}
function openS(){if(!dlg.hidden)return;lastFocus=document.activeElement;dlg.hidden=false;document.body.classList.add('noscroll');inp.value='';sel=0;render();setTimeout(()=>inp.focus(),0);}
function closeS(){if(dlg.hidden)return;dlg.hidden=true;document.body.classList.remove('noscroll');if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true});}catch(e){}}
inp.addEventListener('input',()=>{sel=0;render();});
inp.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(items.length-1,sel+1);mark();}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(0,sel-1);mark();}
  else if(e.key==='Enter'){e.preventDefault();go(sel);}else if(e.key==='Escape'){e.preventDefault();closeS();}else if(e.key==='Tab'){e.preventDefault();}});
dlg.addEventListener('mousedown',e=>{if(e.target===dlg)closeS();});
$('#sbtn').addEventListener('click',openS);$('#tsearch').addEventListener('click',openS);
if(/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent)){const k=$('#sbtn kbd');if(k)k.textContent='⌘K';}
document.addEventListener('keydown',e=>{const t=e.target,typing=t&&(t.tagName==='INPUT'&&t.type!=='range'&&t.type!=='checkbox'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable);
  if((e.ctrlKey||e.metaKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();dlg.hidden?openS():closeS();}
  else if(e.key==='/'&&!typing&&dlg.hidden){e.preventDefault();openS();}
  else if(!typing&&dlg.hidden&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('dialog[open]')){if(keyH)keyH(e);else if((e.key==='f'||e.key==='F')&&$('.tlayout')){setS('focus',!SET.focus);toast(SET.focus?'Modo concentración: pulsa F para salir':'Modo concentración desactivado');}}});
// copia sin conexión (solo en la web publicada)
if('serviceWorker' in navigator&&location.protocol==='https:'&&$('link[rel=manifest]'))navigator.serviceWorker.register('sw.js').catch(()=>{});

// ---------- saltar al contenido, volver arriba y barra de lectura ----------
$('#skip').addEventListener('click',e=>{e.preventDefault();const t=view.querySelector('h1')||view;t.setAttribute('tabindex','-1');t.focus();});
const top=h('button',{type:'button',class:'totop','aria-label':'Volver arriba',hidden:true,onclick:()=>window.scrollTo({top:0,behavior:REDUCE?'auto':'smooth'}),html:I(IC.up)});
const rbar=h('div',{class:'rbar','aria-hidden':'true'},h('i'));
document.body.append(top,rbar);
function onSc(){const y=window.scrollY,ln=view.querySelector('.lnav');if(ln)ln.classList.toggle('stuck',ln.getBoundingClientRect().top<=62);const H=document.documentElement.scrollHeight-innerHeight;top.hidden=y<900;
  const pr=view.querySelector('.prose,.exlist');rbar.hidden=!pr;const pg=view.querySelector('.page');rbar.className='rbar '+(pg?[...pg.classList].find(c=>/^b\dc$/.test(c))||'':'');
  if(pr)rbar.firstChild.style.transform='scaleX('+(H>0?Math.min(1,y/H):0)+')';}
window.addEventListener('scroll',onSc,{passive:true});

window.RIOG={TEMAS,T,byId,DONE};
route();requestAnimationFrame(loop);
})();
