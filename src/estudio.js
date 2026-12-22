// =====================================================================
// Herramientas de estudio (se incrusta dentro de app.js):
// preguntas, repaso espaciado, tests, simulacros, tarjetas, formulario,
// progreso y ajustes.
// =====================================================================
const mtx=s=>String(s).replace(/\$([^$]+)\$/g,(m,f)=>'\\('+f.replace(/</g,'\\lt ')+'\\)');
const DAY=864e5,RSTEP=[0,1,3,7,14];// días hasta el siguiente repaso según los aciertos seguidos
const day0=()=>{const d=new Date();d.setHours(0,0,0,0);return +d;};
const plural=(n,s,p)=>n+' '+(n===1?s:p||s+'s');

// ---------- banco de preguntas ----------
const BANK={},OWN={},REAL={};
for(const t of TEMAS){OWN[t.id]=((window.QUIZ||{})[t.id]||{q:[]}).q.map((q,i)=>{const id=t.id+':'+i;return BANK[id]={id,t:t.id,q:'<p>'+q.q+'</p>',o:q.o,ok:0,s:'<p>'+q.s+'</p>',mix:true};});REAL[t.id]=[];}
for(const e of EXAMS)if(TESTMAP[e.id])e.items.forEach((it,i)=>{const n=i+1,t=TESTMAP[e.id][i],c=TESTCTX[e.id][n];const id=e.id+':'+n;
  BANK[id]={id,t,q:(c?'<div class="ctx"><small>Enunciado común</small>'+e.items[c-1].q+'</div>':'')+it.q,q0:it.q,o:it.opts,ok:it.ans,s:it.sol||'',src:e.title,real:true};if(!TESTNO[e.id].includes(n))REAL[t].push(BANK[id]);});
const qsOf=t=>[...OWN[t],...REAL[t]];

// ---------- memoria de respuestas y repaso ----------
let QM=store.get('riog-q',{});
const saveQ=()=>store.set('riog-q',QM);
// b: aciertos seguidos desde el último fallo (9 = aprendida) · d: próximo repaso · ok: última respuesta
function record(id,ok){const m=QM[id]||{b:9,n:0};m.n++;if(!ok){m.b=0;m.d=Date.now();}else if(m.b<9){m.b++;if(m.b>=RSTEP.length){m.b=9;delete m.d;}else m.d=day0()+RSTEP[m.b]*DAY;}m.ok=ok?1:0;m.t=Date.now();QM[id]=m;saveQ();}
const isDue=id=>{const m=QM[id];return m&&m.b<9&&m.d<=Date.now();};
const dueIds=()=>Object.keys(QM).filter(isDue);
const dueQ=()=>dueIds().filter(i=>BANK[i]).map(i=>BANK[i]);
const mastery=t=>{const q=OWN[t],n=q.filter(x=>QM[x.id]&&QM[x.id].ok).length,a=q.filter(x=>QM[x.id]).length;return {n,a,N:q.length,p:q.length?n/q.length:0};};
const PM=()=>store.get('riog-p',{});// problemas: 2 bien · 1 a medias · 0 mal
const setPM=(id,v)=>{const p=PM();p[id]=v;store.set('riog-p',p);};
let HIST=store.get('riog-hist',[]);

// ---------- tarjeta de pregunta contestable ----------
const LT='ABCD';
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function quizCard(Q,o={}){// o.exam: no corrige · o.num · o.on(ok,k) · o.sel
  const ord=o.ord||(Q.mix?shuffle([0,1,2,3]):Q.o.map((_,i)=>i));let done=false,sel=o.sel===undefined?null:o.sel;
  const card=h('section',{class:'qz','aria-label':o.num?'Pregunta '+o.num:'Pregunta'});
  card.append(h('div',{class:'qh'},h('span',{class:'qn'},o.num?'Pregunta '+o.num:''),Q.src&&!o.nosrc?h('span',{class:'tag'},Q.src):null));
  card.append(h('div',{class:'qq',html:o.own?Q.q0||Q.q:Q.q}));
  const list=h('div',{class:'qo',role:'group','aria-label':'Respuestas'}),fb=h('div',{class:'qf',role:'status'});
  const bs=ord.map((k,i)=>{const b=h('button',{type:'button','aria-pressed':'false',html:`<span class="ql">${LT[i]}</span><span>${Q.o[k]}</span><span class="qs"></span>`});b.onclick=()=>pick(i);list.append(b);return b;});
  const paint=()=>bs.forEach((b,i)=>{b.setAttribute('aria-pressed',String(sel===i));});
  function pick(i){if(done||!bs[i])return;if(o.exam){sel=sel===i?null:i;paint();o.on&&o.on(sel===null?null:ord[sel]===Q.ok,sel);return;}
    sel=i;reveal();const ok=ord[i]===Q.ok;record(Q.id,ok);o.on&&o.on(ok,i);}
  function reveal(){done=true;const ok=sel!==null&&ord[sel]===Q.ok;paint();
    bs.forEach((b,i)=>{b.disabled=true;const r=ord[i]===Q.ok,w=sel===i&&!r;b.classList.toggle('ok',r);b.classList.toggle('no',w);b.lastChild.innerHTML=r?ic('check')+'<span class="sr">Correcta</span>':w?ic('x')+'<span class="sr">Tu respuesta</span>':'';});
    fb.innerHTML=`<b>${sel===null?'Sin contestar':ok?'Correcto':'No es esa'}</b><div>${Q.s}</div>${o.link===false?'':`<a href="#t/${Q.t}">Repasar en ${esc(apRef(T[Q.t]))} · ${esc(T[Q.t].title)}</a>`}`;fb.className='qf on '+(ok?'ok':'no');typeset(fb);}
  card.append(list,fb);if(sel!==null)paint();typeset(card);
  return {el:card,pick,reveal,ord,get done(){return done;}};}

// ---------- sesión de preguntas (test, repaso o simulacro) ----------
let keyH=null;// atajos de la pantalla actual
function session({title,items,exam,mins,penal=1/3,back,kind}){
  const N=items.length,S={i:0,a:items.map(()=>({sel:null,ok:null,c:null})),t0:Date.now(),end:mins?Date.now()+mins*6e4:0};
  const page=h('div',{class:'page gut sess'});
  const bar=h('div',{class:'sbar'}),prog=h('div',{class:'bar',role:'progressbar','aria-label':'Avance del test','aria-valuemin':'0','aria-valuemax':String(N)},h('i')),clock=h('span',{class:'clk',role:'timer'});
  const quit=h('button',{type:'button',class:'btn plain sm'},'Salir');quit.onclick=()=>{location.hash===back?route():location.hash=back;};
  bar.append(quit,prog,...(exam?[clock]:[]),h('span',{class:'cnt2'}));
  const body=h('div'),nav=h('div',{class:'snav'});page.append(h('h1',{class:'sr',tabindex:'-1'},title),bar,body,nav);mount(page);
  let tm=0;const stop=()=>clearInterval(tm);
  if(exam&&S.end){const tick=()=>{if(!clock.isConnected){stop();return;}const r=Math.max(0,S.end-Date.now()),m=Math.floor(r/6e4),s=Math.floor(r%6e4/1e3);clock.textContent=(m>=60?Math.floor(m/60)+':'+String(m%60).padStart(2,'0'):m)+':'+String(s).padStart(2,'0');clock.classList.toggle('low',r<3e5);if(!r)finish();};tick();tm=setInterval(tick,1000);}
  function show(){const A=S.a[S.i],Q=items[S.i];body.innerHTML='';
    if(!A.c){A.c=quizCard(Q,{exam,num:(S.i+1)+' de '+N,link:!exam,on:(ok,k)=>{A.ok=ok;A.sel=k;if(!exam)foot();up();}});}
    body.append(A.c.el);foot();up();window.scrollTo(0,0);}
  function up(){const n=S.a.filter(x=>x.sel!==null).length;prog.firstChild.style.width=(100*(exam?n:S.i+(S.a[S.i].c&&S.a[S.i].c.done?1:0))/N)+'%';prog.setAttribute('aria-valuenow',String(n));bar.lastChild.textContent=(S.i+1)+'/'+N;}
  function foot(){nav.innerHTML='';const last=S.i===N-1,A=S.a[S.i];
    if(S.i>0)nav.append(h('button',{type:'button',class:'btn plain',onclick:()=>{S.i--;show();}},'Anterior'));
    nav.append(h('span',{class:'hsp'}));
    if(exam){if(!last)nav.append(h('button',{type:'button',class:'btn plain',onclick:finish},'Terminar'));nav.append(h('button',{type:'button',class:'btn fill',onclick:next},last?'Terminar y corregir':'Siguiente'));}
    else{const b=h('button',{type:'button',class:'btn fill',onclick:next},last?'Ver resultado':'Siguiente');b.disabled=!A.c.done;nav.append(b);}}
  function next(){if(!exam&&!S.a[S.i].c.done)return;if(S.i<N-1){S.i++;show();}else finish();}
  function finish(){stop();keyH=null;const good=S.a.filter(x=>x.ok===true).length,bad=S.a.filter(x=>x.ok===false).length,blank=N-good-bad,score=exam?Math.max(0,(good-bad*penal)/N*10):good/N*10;
    if(exam)items.forEach((Q,i)=>{if(S.a[i].ok!==null)record(Q.id,S.a[i].ok);});
    if(kind!=='repaso'){HIST.push({t:Date.now(),title,good,bad,N,score:+score.toFixed(2),exam:exam?1:0});HIST=HIST.slice(-60);store.set('riog-hist',HIST);}
    const by={};items.forEach((Q,i)=>{const b=by[Q.t]=by[Q.t]||[0,0];b[1]++;if(S.a[i].ok)b[0]++;});
    page.innerHTML='';page.append(h('header',{class:'thead'},h('div',{class:'eyebrow'},title),h('h1',{class:'h-xl',tabindex:'-1',style:'margin-top:10px'},exam?score.toFixed(1).replace('.',',')+' sobre 10':good+' de '+N),
      h('p',{class:'lead'},(exam?`${plural(good,'acierto')}, ${plural(bad,'fallo')} y ${blank} en blanco. Cada fallo resta ${Math.abs(penal-1/3)<.01?'1/3':String(penal).replace('.',',')}. `:'')+(bad?'Las que has fallado aparecerán en tu repaso.':good===N?'Todo bien. Puedes pasar al siguiente apartado.':''))));
    const act=h('div',{class:'cta'});const wrong=items.filter((Q,i)=>S.a[i].ok!==true);
    if(wrong.length)act.append(h('button',{type:'button',class:'btn fill',onclick:()=>session({title:'Preguntas falladas',items:wrong,back,kind:'repaso'})},'Repetir las falladas'));
    act.append(h('a',{class:'btn plain',href:back,onclick:e=>{if(location.hash===back){e.preventDefault();route();}}},'Volver'));page.append(act);
    const L=Object.entries(by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]);
    if(L.length>1)page.append(h('h2',{class:'h-m',style:'margin:44px 0 14px'},'Por apartados'),h('div',{class:'list'},...L.map(([t,[a,b]])=>h('a',{class:'mrow',href:'#t/'+t,html:`<span><b>${esc(T[t].title)}</b><small>${esc(apRef(T[t]))}</small></span><span class="bar"><i style="width:${100*a/b}%"></i></span><span class="mv">${a}/${b}</span>`}))));
    if(exam){const rv=h('div',{class:'exlist',style:'margin-top:16px'});items.forEach((Q,i)=>{const A=S.a[i];const c=quizCard(Q,{num:i+1,ord:A.c?A.c.ord:undefined,sel:A.sel===null?undefined:A.sel});c.reveal();rv.append(c.el);});page.append(h('h2',{class:'h-m',style:'margin:44px 0 0'},'Corrección'),rv);}
    window.scrollTo(0,0);page.querySelector('h1').focus({preventScroll:true});}
  keyH=e=>{const k='1234'.indexOf(e.key)>=0?'1234'.indexOf(e.key):'abcd'.indexOf(e.key.toLowerCase());if(k>=0&&e.key.length===1){e.preventDefault();S.a[S.i].c.pick(k);}else if(e.key==='Enter'&&(!e.target.closest||!e.target.closest('button,a'))){e.preventDefault();next();}else if(e.key==='ArrowRight'){next();}else if(e.key==='ArrowLeft'&&S.i>0){S.i--;show();}};
  show();return null;}
const poolOf=(b,src)=>TEMAS.filter(t=>!b||t.b===b).flatMap(t=>src==='real'?REAL[t.id]:src==='own'?OWN[t.id]:qsOf(t.id));
// reparte las preguntas entre apartados para no repetir siempre los mismos
function pickQ(pool,n){const g={};for(const q of shuffle(pool))(g[q.t]=g[q.t]||[]).push(q);const ks=shuffle(Object.keys(g)),out=[];while(out.length<n&&ks.some(k=>g[k].length))for(const k of ks)if(g[k].length&&out.length<n)out.push(g[k].pop());return shuffle(out);}

const segOf=(label,opts,val,set)=>{const g=h('div',{class:'segc',role:'group','aria-label':label});for(const [k,l] of opts){const b=h('button',{type:'button','aria-pressed':String(k===val()),html:l});b.onclick=()=>{set(k);[...g.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};g.append(b);}return g;};
const field=(l,c,d)=>h('div',{class:'frow2'},h('div',null,h('b',null,l),d?h('small',null,d):null),c);

// ---------- preparar un test ----------
const TC=Object.assign({b:1,n:10,src:'all',m:'est'},store.get('riog-tc',{}));
function testPage(sub){setCurrent('practicar');if(sub==='b1')TC.b=1;if(sub==='b2')TC.b=2;
  const page=h('div',{class:'page gut narrow'}),info=h('p',{class:'note',role:'status'});
  const up=()=>{store.set('riog-tc',TC);const N=poolOf(TC.b,TC.src).length,n=Math.min(TC.n,N);info.textContent=TC.m==='exa'?`${n} preguntas en ${Math.round(n*3)} minutos. Cada fallo resta 1/3 y la corrección llega al final.`:`${n} preguntas de ${N} disponibles. La explicación aparece al contestar.`;};
  const go=h('button',{type:'button',class:'btn fill big',onclick:()=>{const it=pickQ(poolOf(TC.b,TC.src),TC.n);session({title:TC.b?'Test del parcial '+TC.b:'Test de los dos parciales',items:it,exam:TC.m==='exa',mins:it.length*3,back:'#test'});}},'Empezar');
  page.append(h('header',{class:'thead'},crumbs([['Practicar','#practicar'],['Test',null]]),h('h1',{class:'h-l'},'Hacer un test')),
    h('div',{class:'form'},field('Parcial',segOf('Parcial',[[1,'Parcial 1'],[2,'Parcial 2'],[0,'Los dos']],()=>TC.b,v=>{TC.b=v;up();})),
      field('Preguntas',segOf('Número de preguntas',[[5,'5'],[10,'10'],[20,'20'],[40,'40']],()=>TC.n,v=>{TC.n=v;up();})),
      field('Origen',segOf('Origen de las preguntas',[['all','Todas'],['own','De concepto'],['real','De examen']],()=>TC.src,v=>{TC.src=v;up();})),
      field('Modo',segOf('Modo',[['est','Aprender'],['exa','Examen']],()=>TC.m,v=>{TC.m=v;up();}))),info,go);
  up();mount(page);return null;}

// ---------- repaso ----------
function repasoPage(){setCurrent('practicar');const q=dueQ(),fc=CARDS().filter(c=>isDue(c.id)),pm=PM(),pr=Object.keys(pm).filter(k=>pm[k]<2);
  const later=Object.values(QM).filter(m=>m.b<9&&m.d>Date.now()),nx=later.length?Math.min(...later.map(m=>m.d)):0;
  const page=h('div',{class:'page gut narrow'});page.append(h('header',{class:'thead'},crumbs([['Practicar','#practicar'],['Repaso',null]]),h('h1',{class:'h-l'},q.length+fc.length?'Repaso de hoy':'Nada que repasar hoy'),
    h('p',{class:'lead'},q.length+fc.length?'Lo que has fallado vuelve al día siguiente, a los 3, a los 7 y a los 14 días, hasta que lo aciertes siempre.':later.length?`Tienes ${plural(later.length,'elemento')} en cola. El siguiente, el ${new Date(nx).toLocaleDateString('es-ES',{day:'numeric',month:'long'})}.`:'Cuando falles una pregunta o una tarjeta, la encontrarás aquí.')));
  const L=h('div',{class:'list'});const row=(t,d,b,f)=>L.append(h('div',{class:'arow'},h('span',null,h('b',null,t),h('small',null,d)),h('button',{type:'button',class:'btn fill sm',onclick:f},b)));
  if(q.length)row(plural(q.length,'pregunta'),'Preguntas de test falladas','Repasar',()=>session({title:'Repaso de hoy',items:shuffle(q).slice(0,30),back:'#repaso',kind:'repaso'}));
  if(fc.length)row(plural(fc.length,'fórmula'),'Tarjetas que no recordabas','Repasar',()=>cardRun(fc,'#repaso'));
  if(L.children.length)page.append(L);
  if(pr.length)page.append(h('h2',{class:'h-m',style:'margin:40px 0 14px'},'Problemas por repetir'),h('div',{class:'list'},...pr.map(k=>{const [e,i]=k.split(/-(?=\d+$)/),E=EXBY[e];if(!E||!E.items[i-1])return null;const it=E.items[i-1];return h('a',{class:'mrow two',href:'#'+k,html:`<span><b>${esc(e==='problemas'?(it.t||it.n):E.title+' · '+it.n)}</b><small>${pm[k]===1?'A medias':'No te salió'}</small></span>${I(IC.chev,' class="chev"')}`});})));
  if(!q.length&&!fc.length)page.append(h('div',{class:'cta'},h('a',{class:'btn fill',href:'#test'},'Hacer un test'),h('a',{class:'btn plain',href:'#tarjetas'},'Tarjetas de fórmulas')));
  mount(page);return null;}

// ---------- fórmulas: formulario y tarjetas ----------
let FORM=null;
function formulas(){if(FORM)return FORM;FORM=[];const d=document.createElement('template');d.innerHTML=(byId.formulario||{}).html||'';let g='';
  for(const e of d.content.querySelectorAll('h2,tr')){if(e.tagName==='H2'){g=e.textContent;continue;}const c=e.querySelectorAll('td');if(c.length<2)continue;FORM.push({g,b:/Líneas|Guías/.test(g)?2:1,t:c[0].innerHTML,f:c[1].innerHTML,id:'f:'+norm(c[0].textContent).replace(/[^a-z0-9]+/g,'-').slice(0,40)+(/Guías|Líneas/.test(g)?'2':'')});}
  return FORM;}
const CARDS=()=>formulas();
const dispF=f=>f.replace(/\\\(/g,'\\(\\displaystyle ');
function formularioPage(sub){setCurrent('');let tab=['b1','b2','simbolos'].includes(sub)?sub:store.get('riog-ft','b1');
  const page=h('div',{class:'page gut fpage'}),body=h('div'),inp=h('input',{type:'search',class:'ffil',placeholder:'Filtrar fórmulas','aria-label':'Filtrar fórmulas',autocomplete:'off'});
  const pr=h('button',{type:'button',class:'btn plain sm',onclick:()=>window.print()},'Imprimir'),mem=h('a',{class:'btn fill sm'},'Memorizar con tarjetas');
  page.append(h('header',{class:'thead'},h('h1',{class:'h-l'},'Formulario'),h('p',{class:'lead'},'Las fórmulas de cada parcial, los símbolos y las constantes.')),
    h('div',{class:'filters nop'},segOf('Contenido',[['b1','Parcial 1'],['b2','Parcial 2'],['simbolos','Símbolos']],()=>tab,v=>{tab=v;store.set('riog-ft',v);inp.value='';draw();}),inp,h('span',{class:'hsp'}),mem,pr),body);
  function draw(){body.innerHTML='';mem.hidden=tab==='simbolos';mem.href='#tarjetas/'+tab;const q=norm(inp.value.trim());
    if(tab==='simbolos'){const S=SIMBOLOS.filter(s=>!q||norm(s[1]).includes(q));body.append(h('div',{class:'fgrp'},h('h2',null,'Constantes'),h('div',{class:'list'},...CONSTANTES.filter(s=>!q||norm(s[1]).includes(q)).map(([s,n,v])=>h('div',{class:'fr'},h('b',null,n),h('div',{html:'\\('+s+'='+v+'\\)'}))))));
      for(const [b,t] of [[0,'En los dos parciales'],[1,'Parcial 1'],[2,'Parcial 2']]){const L=S.filter(s=>s[3]===b);if(L.length)body.append(h('div',{class:'fgrp'},h('h2',null,t),h('div',{class:'list'},...L.map(([s,n,u])=>h('div',{class:'fr sy'},h('div',{html:'\\('+s+'\\)'}),h('b',{html:mtx(n)}),h('small',null,u))))));}}
    else{const L=formulas().filter(f=>f.b===(tab==='b1'?1:2)&&(!q||norm(f.t+' '+f.g).includes(q)));let g=null,box=null;for(const f of L){if(f.g!==g){g=f.g;box=h('div',{class:'list'});body.append(h('div',{class:'fgrp'},h('h2',null,g),box));}box.append(h('div',{class:'fr'},h('b',{html:f.t}),h('div',{html:dispF(f.f)})));}}
    if(!body.children.length||!body.querySelector('.fr'))body.innerHTML='<p class="empty">Ninguna fórmula coincide. Prueba con otra palabra.</p>';typeset(body);scrollables(body);}
  inp.addEventListener('input',draw);draw();mount(page);return null;}
function cardRun(cards,back){let i=0,open=false,known=0;const N=cards.length,page=h('div',{class:'page gut sess'}),prog=h('div',{class:'bar'},h('i')),cnt=h('span',{class:'cnt2'});
  page.append(h('h1',{class:'sr',tabindex:'-1'},'Tarjetas de fórmulas'),h('div',{class:'sbar'},h('button',{type:'button',class:'btn plain sm',onclick:()=>{location.hash===back?route():location.hash=back;}},'Salir'),prog,cnt));
  const card=h('button',{type:'button',class:'fcard'}),nav=h('div',{class:'snav ctr'});page.append(card,nav);mount(page);
  const flip=()=>{open=!open;draw();};card.onclick=flip;
  const ans=ok=>{if(!open){flip();return;}record(cards[i].id,ok);if(ok)known++;i++;open=false;i<N?draw():fin();};
  function draw(){const c=cards[i];cnt.textContent=(i+1)+'/'+N;prog.firstChild.style.width=100*i/N+'%';card.className='fcard'+(open?' open':'');card.setAttribute('aria-label',open?'':'Mostrar la fórmula');card.innerHTML=`<small>${esc(c.g)}</small><b>${c.t}</b>${open?'<div class="ff">'+dispF(c.f)+'</div>':'<span class="fhint">Escríbela en un papel y toca para comprobarla</span>'}`;typeset(card);nav.innerHTML='';
    if(open)nav.append(h('button',{type:'button',class:'btn plain',onclick:()=>ans(false)},'No la recordaba'),h('button',{type:'button',class:'btn fill',onclick:()=>ans(true)},'La sabía'));else nav.append(h('button',{type:'button',class:'btn fill',onclick:flip},'Mostrar fórmula'));}
  function fin(){keyH=null;page.innerHTML='';page.append(h('header',{class:'thead'},h('div',{class:'eyebrow'},'Tarjetas de fórmulas'),h('h1',{class:'h-xl',tabindex:'-1',style:'margin-top:10px'},known+' de '+N),h('p',{class:'lead'},known<N?'Las que no recordabas volverán a aparecer en tu repaso.':'Te las sabes todas.')),h('div',{class:'cta'},h('button',{type:'button',class:'btn fill',onclick:()=>cardRun(shuffle(cards),back)},'Otra vuelta'),h('a',{class:'btn plain',href:back,onclick:e=>{if(location.hash===back){e.preventDefault();route();}}},'Volver')));page.querySelector('h1').focus();}
  keyH=e=>{if(e.key===' '||e.key==='Enter'){if(e.target.closest&&e.target.closest('button,a')&&e.target!==card)return;e.preventDefault();flip();}else if(e.key==='ArrowRight')ans(true);else if(e.key==='ArrowLeft')ans(false);};draw();}
function tarjetasPage(sub){setCurrent('practicar');const page=h('div',{class:'page gut narrow'});page.append(h('header',{class:'thead'},crumbs([['Practicar','#practicar'],['Tarjetas',null]]),h('h1',{class:'h-l'},'Tarjetas de fórmulas'),h('p',{class:'lead'},'Lee el concepto, escribe la fórmula y compruébala.')));
  for(const b of sub==='b1'?[1]:sub==='b2'?[2]:[1,2]){const gs=[...new Set(formulas().filter(f=>f.b===b).map(f=>f.g))];const L=h('div',{class:'list'});const add=(t,cs)=>{const k=cs.filter(c=>QM[c.id]&&QM[c.id].ok).length;L.append(h('button',{type:'button',class:'mrow',onclick:()=>cardRun(shuffle(cs),'#tarjetas'+(sub?'/'+sub:'')),html:`<span><b>${esc(t)}</b><small>${plural(cs.length,'tarjeta')}</small></span><span class="bar"><i style="width:${100*k/cs.length}%"></i></span><span class="mv">${k}/${cs.length}</span>`}));};
    add('Todas las del parcial '+b,formulas().filter(f=>f.b===b));for(const g of gs)add(g,formulas().filter(f=>f.g===g&&f.b===b));page.append(h('h2',{class:'h-m',style:'margin:32px 0 12px'},'Parcial '+b),L);}
  mount(page);return null;}

// ---------- fechas de examen ----------
function daysTo(b){const s=SET['d'+b];if(!s)return null;const [y,m,d]=s.split('-').map(Number);return Math.round((+new Date(y,m-1,d)-day0())/DAY);}
function dateText(b){const n=daysTo(b);return n===null||n<0?'':n===0?'Es hoy':n===1?'Es mañana':'Faltan '+n+' días';}
function paceText(b){const n=daysTo(b);if(n===null||n<0)return '';const p=blockProg(b),r=p.N-p.n;if(!r)return 'Has estudiado todos los apartados: dedica el tiempo a practicar.';if(n<2)return 'Repasa el formulario y tus fallos.';const u=Math.max(1,n-Math.min(3,Math.floor(n/4)));return r<=u?`Te ${r===1?'queda':'quedan'} ${plural(r,'apartado')}: uno cada ${u/r>=2?Math.floor(u/r)+' días':'día'} y te sobra tiempo para repasar.`:`Te quedan ${r} apartados: necesitas unos ${Math.ceil(r/u)} al día.`;}

// ---------- progreso ----------
function progresoPage(){setCurrent('');const page=h('div',{class:'page gut'});page.append(h('header',{class:'thead'},h('h1',{class:'h-l'},'Tu progreso'),h('p',{class:'lead'},'Se guarda solo en este navegador. Puedes hacer una copia desde Ajustes.')));
  const an=Object.keys(QM).filter(k=>BANK[k]),good=an.filter(k=>QM[k].ok).length;
  const nt=TEMAS.filter(t=>!t.extra).length,dn=blockProg(1).n+blockProg(2).n;
  page.append(h('div',{class:'stats',html:`<div><b>${dn}<small> de ${nt}</small></b><span>apartados estudiados</span></div><div><b>${an.length?Math.round(100*good/an.length)+' %':'—'}</b><span>aciertos en ${plural(an.length,'pregunta')}</span></div><div><b>${dueIds().length}</b><span>para repasar hoy</span></div>`}));
  for(const b of [1,2]){const B=BLOQUES[b],L=temasOf(b).filter(t=>!t.extra);page.append(h('h2',{class:'h-m',style:'margin:44px 0 6px'},B.exam+' · '+B.title),...(dateText(b)?[h('p',{class:'note'},dateText(b)+'. '+paceText(b))]:[]),
    h('div',{class:'list',style:'margin-top:12px'},...L.map(t=>{const m=mastery(t.id),d=DONE.has(t.id);const st=m.p>=.75?'Dominado':m.a?'Test '+m.n+' de '+m.N:d?'Leído, falta el test':'Sin empezar';return h('a',{class:'mrow',href:'#t/'+t.id+(d&&m.p<.75?'/practica':''),html:`<span><b>${esc(apTitle(t))}</b><small>${st}</small></span><span class="bar"><i style="width:${50*(d?1:0)+50*m.p}%"></i></span><span class="mv">${d&&m.p>=.75?ic('check')+'<span class="sr">Completo</span>':''}</span>`});})));}
  const notes=store.get('riog-notes',{}),nk=Object.keys(notes).filter(k=>T[k]&&notes[k].trim());
  if(nk.length)page.append(h('h2',{class:'h-m',style:'margin:44px 0 14px'},'Tus notas'),h('div',{class:'list'},...nk.map(k=>h('a',{class:'mrow two',href:'#t/'+k,html:`<span><b>${esc(T[k].title)}</b><small>${esc(notes[k].slice(0,140))}</small></span>`}))));
  if(HIST.length)page.append(h('h2',{class:'h-m',style:'margin:44px 0 14px'},'Últimos tests'),h('div',{class:'list'},...HIST.slice(-12).reverse().map(x=>h('div',{class:'mrow two',html:`<span><b>${esc(x.title)}</b><small>${new Date(x.t).toLocaleDateString('es-ES',{day:'numeric',month:'long'})} · ${plural(x.good,'acierto')} de ${x.N}</small></span><span class="mv">${x.score.toFixed(1).replace('.',',')}</span>`}))));
  mount(page);return null;}

// ---------- ajustes ----------
function ajustesPage(){setCurrent('');const page=h('div',{class:'page gut narrow'});const sg=(k,opts)=>segOf(k,opts,()=>SET[k],v=>setS(k,v));
  const sw=(k)=>{const b=h('button',{type:'button',role:'switch',class:'sw','aria-checked':String(!!SET[k]),'aria-label':SWL[k]});b.onclick=()=>{setS(k,!SET[k]);b.setAttribute('aria-checked',String(!!SET[k]));};return b;};
  const SWL={contrast:'Más contraste',still:'Reducir movimiento',ul:'Subrayar enlaces',focus:'Modo concentración',eq:'Fórmulas más grandes'};
  const dt=b=>{const i=h('input',{type:'date',class:'dt',value:SET['d'+b]||'','aria-label':'Fecha del parcial '+b});i.onchange=()=>{setS('d'+b,i.value);};return i;};
  const grp=(t,...r)=>page.append(h('section',{class:'sgr'},h('h2',null,t),h('div',{class:'form'},...r)));
  page.append(h('header',{class:'thead'},h('h1',{class:'h-l'},'Ajustes')));
  grp('Exámenes',field('Parcial 1 · Radiación',dt(1),'Para calcular tu ritmo de estudio'),field('Parcial 2 · Ondas guiadas',dt(2)));
  grp('Apariencia',field('Tema',sg('theme',[['system','Auto'],['light','Claro'],['dark','Oscuro']])),field('Tamaño del texto',sg('size',[['s','Pequeño'],['m','Normal'],['l','Grande'],['xl','Máximo']])));
  grp('Lectura',field('Tipo de letra',sg('font',[['sys','Sistema'],['serif','Con serifa'],['easy','Fácil lectura']]),'Se aplica a los apuntes'),field('Espacio entre líneas',sg('lh',[['c','Compacto'],['n','Normal'],['a','Amplio']])),field('Ancho de la columna',sg('w',[['s','Estrecho'],['n','Normal'],['l','Ancho']])),field('Fórmulas más grandes',sw('eq')),field('Modo concentración',sw('focus'),'Oculta el índice y deja solo el texto'));
  grp('Accesibilidad',field('Más contraste',sw('contrast')),field('Reducir movimiento',sw('still'),'Detiene transiciones y animaciones automáticas'),field('Subrayar enlaces',sw('ul')));
  grp('Laboratorios',field('Calidad 3D',sg('q3',[['auto','Alta'],['low','Ahorro']]),'Ahorro consume menos batería'),field('Velocidad inicial',sg('spd',[[.25,'0,25×'],[.5,'0,5×'],[1,'1×'],[2,'2×']])));
  const off=h('button',{type:'button',class:'btn plain sm'},'Guardar todo');const offT=h('small',{role:'status'},'Apuntes, figuras y laboratorios en este dispositivo');
  const can=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);off.disabled=!can;if(!can)offT.textContent='Disponible al abrir la web publicada en GitHub Pages';
  off.onclick=()=>{const c=new MessageChannel();c.port1.onmessage=e=>{offT.textContent=e.data.fin?'Guardado: ya puedes estudiar sin conexión':`Guardando figuras: ${e.data.n} de ${e.data.N}`;};navigator.serviceWorker.controller.postMessage('guardar-todo',[c.port2]);};
  const exp=h('button',{type:'button',class:'btn plain sm',onclick:()=>{const d={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('riog-'))d[k]=localStorage.getItem(k);}}catch(e){}const u=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'})),a=h('a',{href:u,download:'mi-progreso-riog.json'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);}},'Exportar');
  const fi=h('input',{type:'file',accept:'.json,application/json',hidden:true});const imp=h('button',{type:'button',class:'btn plain sm',onclick:()=>fi.click()},'Importar');
  fi.onchange=async()=>{try{const d=JSON.parse(await fi.files[0].text());let n=0;for(const k in d)if(/^riog-[a-z]+$/.test(k)&&typeof d[k]==='string'){JSON.parse(d[k]);localStorage.setItem(k,d[k]);n++;}if(!n)throw 0;location.reload();}catch(e){toast('Ese archivo no es una copia de tu progreso');}};
  let arm=0;const rs=h('button',{type:'button',class:'btn plain sm warn'},'Borrar');rs.onclick=()=>{if(!arm){arm=1;rs.textContent='Confirmar borrado';setTimeout(()=>{arm=0;rs.textContent='Borrar';},4000);return;}QM={};saveQ();HIST=[];store.set('riog-hist',[]);store.set('riog-p',{});DONE=new Set();saveDone();store.set('riog-last',null);toast('Progreso borrado');route();};
  grp('Datos',h('div',{class:'frow2'},h('div',null,h('b',null,'Usar sin conexión'),offT),off),field('Copia de tu progreso',h('div',{class:'row'},exp,imp,fi),'Para pasarlo a otro dispositivo'),field('Borrar el progreso',rs,'Tests, repaso y apartados estudiados. Tus notas se conservan'));
  grp('Atajos de teclado',h('div',{class:'keys',html:'<div><kbd>/</kbd> Buscar</div><div><kbd>A</kbd>–<kbd>D</kbd> Contestar una pregunta</div><div><kbd>↵</kbd> Siguiente pregunta</div><div><kbd>espacio</kbd> Girar una tarjeta</div><div><kbd>←</kbd> <kbd>→</kbd> Girar un modelo 3D seleccionado</div><div><kbd>F</kbd> Modo concentración</div>'}));
  mount(page);return null;}

// ---------- figuras a pantalla completa ----------
function zoomFigs(root){for(const p of $$('.fig .pic',root)){const im=$('img',p);if(!im)continue;p.setAttribute('role','button');p.tabIndex=0;p.setAttribute('aria-label','Ampliar figura: '+(im.alt||'').slice(0,120));const open=()=>{const d=h('dialog',{class:'lbox','aria-label':'Figura ampliada'},h('button',{type:'button',class:'ico','aria-label':'Cerrar',html:ic('x'),onclick:()=>d.close()}),h('div',{class:'lin'},h('img',{src:im.src,alt:im.alt})));d.addEventListener('click',e=>{if(e.target===d||e.target.className==='lin')d.close();});d.addEventListener('close',()=>{d.remove();p.focus();});document.body.append(d);d.showModal();};p.onclick=open;p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};}}
