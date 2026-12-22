

// ================= núcleo común =================
const PI=Math.PI, TAU=2*Math.PI;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function h(tag,props,...kids){
  const e=document.createElement(tag);
  if(props)for(const k in props){const v=props[k];
    if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;
    else if(k.startsWith('on')&&typeof v==='function')e.addEventListener(k.slice(2),v);
    else if(v!==false&&v!=null)e.setAttribute(k,v===true?'':v);}
  for(const c of kids.flat()){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(c));}
  return e;
}
function setHTML(el,s){if(el._s!==s){el._s=s;el.innerHTML=s;}}
let COL={};
function readColors(){const cs=getComputedStyle(document.documentElement);const g=k=>cs.getPropertyValue(k).trim();
  COL={bg:g('--panel'),ink:g('--ink'),mu:g('--muted'),acc:g('--acc'),line:g('--line'),grid:g('--grid'),re:g('--re'),im:g('--im'),pt:g('--pt'),hl:g('--hl'),c3:g('--c3'),bad:g('--bad'),sp:g('--spiral')};}
function alpha(c,a){if(c&&c[0]==='#'){let s=c.slice(1);if(s.length===3)s=s.split('').map(x=>x+x).join('');const n=parseInt(s,16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;}return c;}
const RO=new ResizeObserver(es=>{for(const e of es){const f=e.target._resize;f&&f();}});
let LIVE=[];
function track(cv){LIVE.push(cv);RO.observe(cv);}
function untrackAll(){for(const c of LIVE)RO.unobserve(c);LIVE=[];STAGES=[];PLOTS=[];}
let LOWQ=false;let REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fx=(v,d=3)=>{if(!isFinite(v))return v>0?'∞':'−∞';if(Math.abs(v)>=1e5)return v.toExponential(2).replace('-','−');const s=Math.abs(v).toFixed(d);return (v<0&&+s!==0?'−':'')+s;};
const fc=(re,im,d=3)=>fx(re,d)+(im<0?' − j':' + j')+Math.abs(im).toFixed(d);
function piFrac(w){const k=w/PI;for(const d of [1,2,3,4,6,8,12]){const n=Math.round(k*d);if(Math.abs(k*d-n)<1e-6){if(n===0)return '0';const num=n===1?'':n===-1?'−':String(n).replace('-','−');return num+'π'+(d>1?'/'+d:'');}}return k.toFixed(3)+'π';}
function ratApprox(f,maxD=64,tol=4e-4){f=((f%1)+1)%1;for(let d=1;d<=maxD;d++){const k=Math.round(f*d);if(Math.abs(f-k/d)<tol)return [k%d,d];}return null;}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}

// ---- gráfica 2D
function niceStep(span,count){const raw=span/count;const p=10**Math.floor(Math.log10(raw));const m=raw/p;return (m<1.5?1:m<3.5?2:m<7.5?5:10)*p;}
function numLabel(v,step){const d=step>=1?0:Math.min(4,Math.ceil(-Math.log10(step)));return fx(v,d);}
function piLabel(k2){ // k2 = número de medios π
  if(k2===0)return '0';if(k2%2===0){const m=k2/2;return m===1?'π':m===-1?'−π':String(m).replace('-','−')+'π';}
  return (k2===1?'':k2===-1?'−':String(k2).replace('-','−'))+'π/2';}
let PLOTS=[];
const CHIP={azul:'--re',naranja:'--im',turquesa:'--hl',gris:'--muted'};
// «E (azul) y H (naranja)» → etiquetas con su color; el nombre queda para lectores de pantalla
const chipTitle=t=>String(t).replace(/</g,'&lt;').replace(/\^\{([^}]*)\}/g,'<sup>$1</sup>').replace(/log₁₀ ?\(([^)]*)\)/,'$1').replace(/\s*\((azul|naranja|turquesa|gris)([^)]*)\)/g,(m,c,r)=>`<i class="chip" style="background:var(${CHIP[c]})"></i><span class="sr"> (${c})</span>${r.replace(/^,?\s*/,' ').trim()?' <small>'+r.replace(/^,?\s*/,'')+'</small>':''}`);
class Plot2D{
  constructor(parent,o={}){
    this.o=Object.assign({height:'170px',x:[-10,10],y:[-1,1],xt:'int',title:'',xl:'n',equal:false},o);
    if(/^log₁₀ f/.test(this.o.xl)){this.o.dec='Hz';this.o.xl='frecuencia';}else if(/^log₁₀/.test(this.o.xl)){this.o.dec='';this.o.xl=this.o.xl.replace(/^log₁₀ ?/,'').replace(/^\((.*)\)$/,'$1');}
    this.wrap=h('div',{class:'plot'});this.tt=h('div',{class:'ptt'});this.cv=h('canvas',{style:'height:'+(this.o.equal?'min(calc('+this.o.height+' + 6px),94vw)':'calc('+this.o.height+' + 6px)'),role:'img','aria-label':this.o.title||'Gráfica'});
    this.wrap.append(this.tt,this.cv);parent.append(this.wrap);this.ctx=this.cv.getContext('2d');this.W=1;this.H=1;this.dpr=1;this.cs=[];PLOTS.push(this);
    this.cv.addEventListener('pointermove',e=>{const b=this.cv.getBoundingClientRect();this.mx=e.clientX-b.left;this.my=e.clientY-b.top;});this.cv.addEventListener('pointerleave',()=>{this.mx=null;});
    this.cv._resize=()=>this.resize();track(this.cv);this.resize();}
  resize(){const b=this.cv.getBoundingClientRect();this.dpr=window.devicePixelRatio||1;this.W=Math.max(1,b.width);this.H=Math.max(1,b.height);this.cv.width=Math.round(this.W*this.dpr);this.cv.height=Math.round(this.H*this.dpr);}
  X(v){return this.l+(v-this.xr[0])/(this.xr[1]-this.xr[0])*this.pw;}
  Y(v){return this.t+(1-(v-this.yr[0])/(this.yr[1]-this.yr[0]))*this.ph;}
  begin(){const x=this.ctx,o=this.o;x.setTransform(this.dpr,0,0,this.dpr,0,0);x.fillStyle=COL.bg;x.fillRect(0,0,this.W,this.H);x.lineCap='round';
    if(this._tt!==o.title){this._tt=o.title;this.tt.innerHTML=chipTitle(o.title||'');this.tt.hidden=!o.title;this.cv.setAttribute('aria-label',o.title||'Gráfica');}this.cs=[];
    this.l=52;this.r=18;this.t=12;this.b=o.xl?40:24;this.pw=this.W-this.l-this.r;this.ph=this.H-this.t-this.b;
    this.yr=o.y.slice();this.xr=o.x.slice();
    if(o.equal){const cx=(o.x[0]+o.x[1])/2,half=(o.y[1]-o.y[0])/2*this.pw/this.ph;this.xr=[cx-half,cx+half];
      const need=(o.x[1]-o.x[0])/2;if(half<need){const cy=(o.y[0]+o.y[1])/2,hy=need*this.ph/this.pw;this.xr=o.x.slice();this.yr=[cy-hy,cy+hy];}}
    x.font='500 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';x.textBaseline='middle';
    // eje y
    const ys=niceStep(this.yr[1]-this.yr[0],4);x.textAlign='right';
    for(let v=Math.ceil(this.yr[0]/ys)*ys;v<=this.yr[1]+1e-9;v+=ys){const Y=this.Y(v);x.strokeStyle=COL.grid;x.lineWidth=1;x.beginPath();x.moveTo(this.l,Y);x.lineTo(this.l+this.pw,Y);x.stroke();x.fillStyle=COL.mu;x.fillText(o.ydec!==undefined?fu(10**v,o.ydec,0):numLabel(Math.abs(v)<1e-12?0:v,ys),this.l-8,Y);}
    // eje x
    x.textAlign='center';const span=this.xr[1]-this.xr[0];let ticks=[];
    if(o.dec!==undefined){const a=Math.floor(this.xr[0]),b=Math.ceil(this.xr[1]);x.strokeStyle=alpha(COL.mu,.12);if(span<=5)for(let e=a;e<b;e++)for(let m=2;m<10;m++){const v=e+Math.log10(m);if(v<=this.xr[0]||v>=this.xr[1])continue;x.beginPath();x.moveTo(this.X(v),this.t);x.lineTo(this.X(v),this.t+this.ph);x.stroke();}
      const w=this.pw/span,ev=w<34?3:w<58?2:1;for(let e=a;e<=b;e++)for(const m of span<=2.6?[1,2,5]:[1]){const v=e+Math.log10(m);if(v<this.xr[0]-1e-9||v>this.xr[1]+1e-9||(m===1&&e%ev))continue;ticks.push([v,o.dec?fu(10**v,o.dec,0):String(+(10**v).toPrecision(2))]);}}
    else if(o.xt==='pi'){const st=span>5*PI?2:1;for(let k=Math.ceil(this.xr[0]/(PI/2)/st)*st;k*PI/2<=this.xr[1]+1e-9;k+=st)ticks.push([k*PI/2,piLabel(k)]);}
    else{let st=niceStep(span,o.xt==='int'?9:6);if(o.xt==='int')st=Math.max(1,Math.round(st));for(let v=Math.ceil(this.xr[0]/st)*st;v<=this.xr[1]+1e-9;v+=st)ticks.push([v,numLabel(v,st)]);}
    for(const [v,s] of ticks){const X=this.X(v);x.strokeStyle=COL.grid;x.beginPath();x.moveTo(X,this.t);x.lineTo(X,this.t+this.ph);x.stroke();x.fillStyle=COL.mu;x.fillText(s,X,this.t+this.ph+12);}
    if(this.yr[0]<0&&this.yr[1]>0){x.strokeStyle=alpha(COL.mu,.6);x.beginPath();x.moveTo(this.l,this.Y(0));x.lineTo(this.l+this.pw,this.Y(0));x.stroke();}
    if(o.xl){x.textAlign='center';x.fillStyle=COL.mu;x.fillText(o.xl,this.l+this.pw/2,this.t+this.ph+29);}
  }
  // lectura bajo el cursor: valor de x y de cada curva
  end(){if(this.mx==null)return;const x=this.ctx,mx=this.mx;if(mx<this.l||mx>this.l+this.pw||this.my<this.t||this.my>this.t+this.ph)return;const xv=this.xr[0]+(mx-this.l)/this.pw*(this.xr[1]-this.xr[0]),o=this.o;
    const nf=v=>fx(v,Math.abs(v)>=100?1:Math.abs(v)>=1?2:3);let rows=[];
    if(o.equal){const yv=this.yr[1]-(this.my-this.t)/this.ph*(this.yr[1]-this.yr[0]);rows=[[nf(xv)+' , '+nf(yv),COL.ink]];}
    else{x.strokeStyle=alpha(COL.ink,.35);x.lineWidth=1;x.setLineDash([]);x.beginPath();x.moveTo(mx,this.t);x.lineTo(mx,this.t+this.ph);x.stroke();
      rows.push([(o.xl||'x')+' = '+(o.dec!==undefined?(o.dec?fu(10**xv,o.dec,2):nf(10**xv)):o.xt==='pi'?nf(xv/PI)+'π':nf(xv)),COL.ink]);
      for(const [p,c] of this.cs){let y=null;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if(a&&b&&isFinite(a[1])&&isFinite(b[1])&&(a[0]-xv)*(b[0]-xv)<=0&&a[0]!==b[0]){y=a[1]+(b[1]-a[1])*(xv-a[0])/(b[0]-a[0]);break;}}
        if(y!==null&&y>=this.yr[0]&&y<=this.yr[1]&&rows.length<6){x.beginPath();x.arc(mx,this.Y(y),4,0,TAU);x.fillStyle=c;x.fill();x.strokeStyle=COL.bg;x.lineWidth=1.5;x.stroke();rows.push([o.ydec!==undefined?fu(10**y,o.ydec,2):nf(y),c]);}}}
    x.font='600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';const w=Math.max(...rows.map(r=>x.measureText(r[0]).width))+20,hh=rows.length*17+10;let bx=mx+12,by=clamp(this.my-hh-6,2,this.H-hh-2);if(bx+w>this.W)bx=mx-w-12;
    x.fillStyle=alpha(COL.bg,.95);x.strokeStyle=COL.line;x.lineWidth=1;x.beginPath();x.roundRect?x.roundRect(bx,by,w,hh,8):x.rect(bx,by,w,hh);x.fill();x.stroke();x.textAlign='left';rows.forEach((r,i)=>{x.fillStyle=r[1];x.fillText(r[0],bx+10,by+14+i*17);});}
  clip(){const x=this.ctx;x.save();x.beginPath();x.rect(this.l,this.t-2,this.pw,this.ph+4);x.clip();}
  unclip(){this.ctx.restore();}
  stem(xv,yv,col,r=3,w=1.4){if(xv<this.xr[0]-1e-9||xv>this.xr[1]+1e-9)return;const x=this.ctx,X=this.X(xv),y0=this.Y(clamp(0,this.yr[0],this.yr[1])),Y=this.Y(clamp(yv,this.yr[0],this.yr[1]));
    x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(X,y0);x.lineTo(X,Y);x.stroke();x.beginPath();x.arc(X,Y,r,0,TAU);x.fillStyle=col;x.fill();}
  ring(xv,yv,col,r=4.5,w=1.5){if(xv<this.xr[0]-1e-9||xv>this.xr[1]+1e-9)return;const x=this.ctx;x.beginPath();x.arc(this.X(xv),this.Y(clamp(yv,this.yr[0],this.yr[1])),r,0,TAU);x.strokeStyle=col;x.lineWidth=w;x.stroke();}
  dot(xv,yv,col,r=4){const x=this.ctx;x.beginPath();x.arc(this.X(xv),this.Y(yv),r,0,TAU);x.fillStyle=col;x.fill();}
  curve(pts,col,w=1.6,dash){if(pts.length<2)return;if(this.mx!=null&&w>=1.5)this.cs.push([pts,col]);this.clip();const x=this.ctx;x.beginPath();let pen=false;
    for(const p of pts){if(p==null||!isFinite(p[1])){pen=false;continue;}const X=this.X(p[0]),Y=this.Y(clamp(p[1],this.yr[0]-10*(this.yr[1]-this.yr[0]),this.yr[1]+10*(this.yr[1]-this.yr[0])));pen?x.lineTo(X,Y):x.moveTo(X,Y);pen=true;}
    x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash||[]);x.stroke();x.setLineDash([]);this.unclip();}
  fill(pts,col,base=0){if(pts.length<2)return;this.clip();const x=this.ctx;x.beginPath();x.moveTo(this.X(pts[0][0]),this.Y(base));for(const p of pts)x.lineTo(this.X(p[0]),this.Y(clamp(p[1],this.yr[0]-1,this.yr[1]+1)));x.lineTo(this.X(pts[pts.length-1][0]),this.Y(base));x.closePath();x.fillStyle=col;x.fill();this.unclip();}
  vline(xv,col,dash,w=1){const x=this.ctx,X=this.X(xv);x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash||[]);x.beginPath();x.moveTo(X,this.t);x.lineTo(X,this.t+this.ph);x.stroke();x.setLineDash([]);}
  hline(yv,col,dash,w=1){if(yv<this.yr[0]||yv>this.yr[1])return;const x=this.ctx,Y=this.Y(yv);x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash||[]);x.beginPath();x.moveTo(this.l,Y);x.lineTo(this.l+this.pw,Y);x.stroke();x.setLineDash([]);}
  band(x0,x1,col){const x=this.ctx;const a=this.X(Math.max(x0,this.xr[0])),b=this.X(Math.min(x1,this.xr[1]));if(b<=a)return;x.fillStyle=col;x.fillRect(a,this.t,b-a,this.ph);}
  label(xv,yv,s,col,align='left',font){const x=this.ctx;if(font)x.font=font;x.fillStyle=col;x.textAlign=align;x.fillText(s,this.X(xv),this.Y(yv));if(font)x.font='500 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';}
  labelPx(px,py,s,col,align='left'){const x=this.ctx;x.fillStyle=col;x.textAlign=align;x.fillText(s,px,py);}
}
function autoY(vals,pad=1.15,minSpan=1){let lo=0,hi=0;for(const v of vals){if(!isFinite(v))continue;if(v<lo)lo=v;if(v>hi)hi=v;}
  if(hi-lo<1e-9){hi=minSpan;}const m=Math.max(hi,-lo);if(lo<0&&hi>0&&false)return [-m*pad,m*pad];return [lo<0?lo*pad:0,hi>0?hi*pad:0.1];}

// ---- controles del panel
let UID=0;
function Sec(panel,title){const s=h('div',{class:'sec'});if(title)s.append(h('h2',null,title));panel.append(s);return s;}
// interpreta lo que se escribe en un control: «2.4 GHz», «50», «1.3e-5», «−35°»
const UNITS=['Hz','V/m','A/m','H/m','F/m','S/m','Ω/m','W/m²','W','V','A','H','F','S','s','m','bit/s','Ω','C'];const PRE={E:1e18,P:1e15,T:1e12,G:1e9,M:1e6,k:1e3,m:1e-3,'µ':1e-6,u:1e-6,n:1e-9,p:1e-12,f:1e-15};
function parseNum(t,unit){t=String(t).trim().replace(/−/g,'-').replace(/,/g,'.');if(/^-?∞/.test(t))return t[0]==='-'?-Infinity:Infinity;
  t=t.replace(/·10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/,(m,e)=>'e'+[...e].map(c=>c==='⁻'?'-':'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
  const m=/^(-?\d*\.?\d+(?:e[+-]?\d+)?)\s*(.*)$/i.exec(t);if(!m)return NaN;const u=m[2]||unit||'';const f=u.length>1&&PRE[u[0]]&&UNITS.includes(u.slice(1))?PRE[u[0]]:1;return +m[1]*f;}
function Slider(parent,{label,min,max,step,value,fmt=v=>String(v),on}){
  const id='c'+(++UID);const num=h('input',{type:'text',class:'num',inputmode:'text',autocomplete:'off',spellcheck:'false','aria-label':label+': escribe un valor',title:'Escribe un valor exacto'});const inp=h('input',{type:'range',id,min,max,step});
  const w=h('div',{class:'ctl'},h('label',{for:id},label),num,inp);parent.append(w);
  const show=v=>{const t=fmt(+v);if(document.activeElement!==num||num._k){num.value=t;num.size=Math.max(4,t.length);}inp.setAttribute('aria-valuetext',t);inp.style.setProperty('--p',(100*(clamp(+v,min,max)-min)/((max-min)||1))+'%');};
  const api={el:w,input:inp,v:+value,set(v){api.v=+v;inp.value=v;show(v);},show(b){w.hidden=!b;}};
  inp.addEventListener('input',()=>{api.v=+inp.value;show(api.v);on&&on(api.v);});
  const unit=()=>fmt(api.v).replace(/^[−-]?[\d.]+(·10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?\s*/,'');
  const commit=()=>{const u=unit(),t=parseNum(num.value,u);num._k=1;if(isNaN(t)){show(api.v);num._k=0;return;}
    const g=v=>parseNum(fmt(v),'');let lo=+min,hi=+max;if(!(g(hi)>=g(lo))){show(api.v);num._k=0;return;}
    if(t<=g(lo))hi=lo;else if(t>=g(hi))lo=hi;else{let a=lo,b=hi;for(let i=0;i<60;i++){const m=(lo+hi)/2;g(m)<t?lo=m:hi=m;}for(let i=0;i<60;i++){const m=(a+b)/2;g(m)<=t?a=m:b=m;}lo=Math.min(lo,a);hi=Math.max(hi,b);}
    const st=+step||0;let v=(lo+hi)/2;if(st>=.5)v=Math.round(v/st)*st;v=+v.toPrecision(10);api.v=v;inp.value=v;on&&on(v);show(api.v);num._k=0;};
  num.addEventListener('focus',()=>num.select());num.addEventListener('change',commit);
  num.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commit();num.select();}else if(e.key==='Escape'){num._k=1;show(api.v);num._k=0;num.blur();}});
  api.set(value);return api;}
function Seg(parent,{opts,value,on,label}){
  const g=h('div',{class:'seg',role:'group','aria-label':label||'Opciones'});const bs={};
  const api={v:String(value),el:g,bs,set(k){k=String(k);api.v=k;for(const kk in bs)bs[kk].setAttribute('aria-pressed',String(kk===k));},hide(k,hd){bs[k].hidden=hd;}};
  for(const [k,t] of opts){const b=h('button',{type:'button',onclick:()=>{api.set(k);on&&on(String(k));}},t);bs[String(k)]=b;g.append(b);}
  parent.append(g);api.set(value);return api;}
function Check(parent,label,checked,on){const id='c'+(++UID);const i=h('input',{type:'checkbox',id});i.checked=checked;i.addEventListener('change',()=>on&&on(i.checked));parent.append(h('label',{class:'chk',for:id},i,label));return i;}
function Btns(parent,list){const r=h('div',{class:'row'});for(const [t,f] of list)r.append(h('button',{type:'button',onclick:f},t));parent.append(r);return r;}
function Player(parent,{on,label='▶ Reproducir'}={}){const b=h('button',{type:'button'});const api={btn:b,playing:false,set(v){api.playing=v;b.textContent=v?'❚❚ Pausa':label;}};
  b.addEventListener('click',()=>{const v=!api.playing;api.set(v);on&&on(v);});api.set(false);parent.append(b);return api;}
function Pill(parent){const p=h('span',{class:'pill'});parent.append(p);return {el:p,set(cls,t){p.className='pill '+cls;if(p.textContent!==t)p.textContent=t;}};}
function Read(parent){const d=h('div',{class:'read'});parent.append(d);return {el:d,set(s){if(d._r===s)return;d._r=s;setHTML(d,s.split(/<br>/).map(x=>`<div class="rl">${x}</div>`).join(''));}};}
function Legend(parent,items){const d=h('div',{class:'legend'});for(const [c,t] of items)d.append(h('span',null,h('i',{style:'background:var('+c+')'}),t));parent.append(d);return d;}
function Note(parent,html){const d=h('div',{class:'note',html});parent.append(d);return d;}
function Select(parent,{opts,value,on,label}){const id='c'+(++UID);const s=h('select',{class:'sel',id,'aria-label':label||'Elegir'});for(const [k,t] of opts)s.append(h('option',{value:k},t));s.value=value;s.addEventListener('change',()=>on&&on(s.value));parent.append(s);return s;}
// ida y vuelta para animaciones de parámetros
function pingpong(o,key,lo,hi,rate,dt){o._d=o._d||{};const d=o._d[key]||1;let v=o[key]+d*rate*dt;if(v>hi){v=hi;o._d[key]=-1;}else if(v<lo){v=lo;o._d[key]=1;}else o._d[key]=d;o[key]=v;}

// ---- utilidades de señales
const delta=n=>n===0?1:0;
const step=n=>n>=0?1:0;
function seqFrom(arr,n0=0){return n=>{const i=n-n0;return i>=0&&i<arr.length?arr[i]:0;};}
function convArr(a,b){const r=new Array(a.length+b.length-1).fill(0);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)r[i+j]+=a[i]*b[j];return r;}
// DTFT de una secuencia finita {n0, vals} en ω
function dtftFinite(vals,n0,w){let re=0,im=0;for(let i=0;i<vals.length;i++){const n=n0+i,a=-w*n;re+=vals[i]*Math.cos(a);im+=vals[i]*Math.sin(a);}return [re,im];}
// semilla pseudoaleatoria reproducible
function rng(seed){let s=seed>>>0;return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function gauss(r){let u=0,v=0;while(u===0)u=r();while(v===0)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(TAU*v);}

const MODS=[];function mod(m){MODS.push(m);}

// ---- LaTeX con KaTeX (incrustado en el archivo: funciona sin conexión)
const KX={throwOnError:false,strict:false,trust:false,output:'htmlAndMathml'};
const KDELIM=[{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}];
function typeset(el){if(!el||!window.renderMathInElement)return;try{renderMathInElement(el,Object.assign({delimiters:KDELIM,ignoredTags:['script','noscript','style','textarea','pre','code','option']},KX));}catch(e){console.warn(e);}}
function TexBox(el){let shown=null;
  return {set(t){if(t===shown)return;shown=t;if(!t){el.textContent='';return;}try{katex.render(t,el,Object.assign({displayMode:true},KX));}catch(e){el.textContent=t;}}};}
function FTCard(parent,title='Transformada de Fourier'){const f=h('div',{class:'tex'}),r=h('div',{class:'tex'});
  const c=h('div',{class:'ftc'},h('div',{class:'fth'},title),h('div',{class:'ftg'},h('div',{class:'ftcol'},h('small',null,'Fórmula'),f),h('div',{class:'ftcol'},h('small',null,'Resultado'),r)));
  parent.append(c);const A=TexBox(f),B=TexBox(r);return {el:c,set(a,b){A.set(a);B.set(b);}};}

// ================= utilidades comunes: TeX, notas y diagramas =================
const TX=String.raw;
const NOTES=[];function note(n){NOTES.push(n);}
// ---- diagramas de bloques en SVG (heredan el color del texto)
let DGN=0;
const DG={
  ar:(x1,y1,x2,y2)=>`<line class="ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ah)"/>`,
  ln:(pts)=>`<polyline class="ln" points="${pts}"/>`,
  box:(x,y,w,hh,t)=>`<rect class="bx" x="${x}" y="${y}" width="${w}" height="${hh}" rx="6"/><text x="${x+w/2}" y="${y+hh/2+5}" text-anchor="middle">${t}</text>`,
  sum:(x,y)=>`<circle class="bx" cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y+5}" text-anchor="middle" class="up">+</text>`,
  dot:(x,y)=>`<circle cx="${x}" cy="${y}" r="3.5" class="nd"/>`,
  t:(x,y,s,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}">${s}</text>`,
  svg:(w,hh,body,lab)=>{const id='ah'+(++DGN);return `<figure class="dia"><svg viewBox="0 0 ${w} ${hh}" role="img" aria-label="${lab}"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ahd"/></marker></defs>${body.replace(/url\(#ah\)/g,'url(#'+id+')')}</svg><figcaption>${lab}</figcaption></figure>`;}};

// ---- números en TeX
const tn=(v,d=3)=>{if(!isFinite(v))return v>0?'\\infty':'-\\infty';const s=Math.abs(v).toFixed(d);return (v<0&&+s!==0?'-':'')+s;};
const tnz=(v,d=3)=>{let s=tn(v,d);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');return s==='-0'?'0':s;};
const tc=(re,im,d=3)=>{if(Math.abs(re)<5e-4)re=0;if(Math.abs(im)<5e-4)im=0;return tn(re,d)+(im<0?'-':'+')+'j\,'+Math.abs(im).toFixed(d);};
// notación científica legible en TeX y en texto
const tsci=(v,d=2)=>{if(v===0)return '0';const e=Math.floor(Math.log10(Math.abs(v)));if(e>=-2&&e<4)return tnz(v,d);const m=v/10**e;return tnz(m,d)+'\\cdot10^{'+e+'}';};
const fsci=(v,d=2)=>{if(v===0)return '0';const e=Math.floor(Math.log10(Math.abs(v)));if(e>=-2&&e<4)return fx(v,d);const m=v/10**e;return fx(m,d)+'·10'+String(e).replace('-','⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);};
// unidades con prefijo
const fu=(v,u,d=3)=>{const P=[[1e18,'E'],[1e15,'P'],[1e12,'T'],[1e9,'G'],[1e6,'M'],[1e3,'k'],[1,''],[1e-3,'m'],[1e-6,'µ'],[1e-9,'n'],[1e-12,'p'],[1e-15,'f']];const a=Math.abs(v);for(const [f,p] of P)if(a>=f*0.9999||f===1e-15)return fx(v/f,d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'')+' '+p+u;return fx(v,d)+' '+u;};
// ---- constantes físicas
const C0=2.998e8,MU0=4*Math.PI*1e-7,EPS0=8.854e-12,ETA0=376.73;
const v3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),unit:a=>{const L=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/L,a[1]/L,a[2]/L];}};
// ejes cartesianos etiquetados (x, y, z) en una escena
function axes3(st,L=1.6,lab=['x','y','z'],col){const c=col||alpha(COL.ink,.55);arrow3(st,[0,0,0],[L,0,0],c,1.2,7);arrow3(st,[0,0,0],[0,L,0],c,1.2,7);arrow3(st,[0,0,0],[0,0,L],c,1.2,7);
  st.text([L+0.14,0,0],lab[0],COL.ink);st.text([0,L+0.14,0],lab[1],COL.ink);st.text([0,0,L+0.16],lab[2],COL.ink);}

// ================= BLOQUE 1 · RADIACIÓN · páginas de apuntes =================
note({id:'ingenieria',tema:1,sec:'§0.1',title:'Ingeniería electromagnética',short:'Por qué estudiamos la onda electromagnética, de Maxwell a Hertz, y qué se ve en el bloque de Radiación.',img:'osc',
html:TX`<p>Las <b>leyes de Maxwell</b> describen los fenómenos eléctricos y magnéticos a nivel macroscópico. Históricamente se obtuvieron de forma deductiva, a partir de los trabajos empíricos de Gauss, Ampère, Faraday y otros; aquí las tomaremos como punto de partida, de forma axiomática.</p>
<p>En 1873 James Clerk Maxwell formuló las bases de la teoría electromagnética moderna e introdujo, por consideraciones teóricas, la <b>corriente de desplazamiento</b>. De sus ecuaciones se deduce que existen distribuciones de campo que se propagan: las <b>ondas electromagnéticas</b>. Hertz las verificó experimentalmente en 1888 y, poco después, Marconi las usó para comunicarse a distancia.</p>
<h2>Las ondas electromagnéticas en la ingeniería</h2>
<p>La luz y el calor del Sol son ondas electromagnéticas. En ingeniería ocupan un lugar central porque la potencia que llevan asociada sirve de vehículo para transmitir información: radio, televisión, comunicaciones por satélite o telefonía móvil. Pero no solo se propagan por el espacio libre:</p>
<ul><li>en las líneas telefónicas largas hay que tener en cuenta los fenómenos ondulatorios;</li>
<li>en las estaciones de satélite, guías de onda conductoras huecas llevan la energía hasta la antena;</li>
<li>el cable coaxial de la antena de televisión es también una guía de onda;</li>
<li>las comunicaciones terrestres modernas conducen la luz por fibras ópticas.</li></ul>
<h2>Plan del bloque</h2>
<ol><li>El espectro electromagnético y su regulación.</li>
<li>Las ecuaciones de Maxwell, el régimen permanente sinusoidal y la notación fasorial.</li>
<li>Los campos en medios materiales y las condiciones de contorno entre dos medios.</li>
<li>La ecuación de onda y su solución más sencilla, la <b>onda plana</b>: parámetros, efecto Doppler, medios con pérdidas y conductores.</li>
<li>La onda plana en cualquier dirección, el flujo de potencia (vector de Poynting) y la polarización.</li>
<li>La reflexión y la transmisión en el cambio de medio: incidencia normal y oblicua, leyes de Snell, coeficientes de Fresnel y la fibra óptica.</li></ol>
<p>Recordad que las fuentes de los campos son las cargas y las corrientes, y que si las fuentes varían en el tiempo los campos que crean lo hacen de la misma forma. Trabajaremos en <b>régimen permanente sinusoidal</b>, lo que permite pasar al dominio fasorial y eliminar la dependencia temporal.</p>
<p class="go">Empieza por el <a href="#espectro">laboratorio del espectro electromagnético</a>.</p>`});

note({id:'maxwell',tema:1,sec:'§1',title:'Ecuaciones de Maxwell en forma diferencial e integral',short:'Gauss, Faraday, Ampère–Maxwell y la conservación de la carga, con los teoremas de la divergencia y de Stokes que pasan de una forma a otra.',img:'pins',
html:TX`<p>Las señales que queremos transmitir viajan como ondas electromagnéticas, así que su estudio empieza por las leyes de Maxwell. Para distinguir los campos con variación temporal de los estáticos se escriben como \(\vec{\mathcal E}(\vec r,t)\), \(\vec{\mathcal H}(\vec r,t)\).</p>
<table class="tb"><tr><th>Magnitud</th><th>Nombre</th><th>Unidades</th></tr>
<tr><td>\(\vec E\)</td><td>Intensidad de campo eléctrico</td><td>V/m</td></tr>
<tr><td>\(\vec D\)</td><td>Densidad de flujo eléctrico</td><td>C/m²</td></tr>
<tr><td>\(\vec H\)</td><td>Intensidad de campo magnético</td><td>A/m</td></tr>
<tr><td>\(\vec B\)</td><td>Densidad de flujo magnético</td><td>Wb/m² (tesla)</td></tr>
<tr><td>\(\mu_0\)</td><td>Permeabilidad del vacío</td><td>\(4\pi\cdot10^{-7}\) H/m</td></tr>
<tr><td>\(\varepsilon_0\)</td><td>Permitividad del vacío</td><td>\(8.854\cdot10^{-12}\) F/m</td></tr></table>
<h2>1.1 Ley de Gauss para el campo eléctrico</h2>
<p>El flujo de campo eléctrico a través de una superficie cerrada es la carga encerrada dividida por \(\varepsilon_0\). Identifica las fuentes del campo: las líneas nacen o mueren solo donde hay carga.</p>
<div class="eq">\[ \oint_S\vec E\cdot d\vec s=\frac{1}{\varepsilon_0}\int_V\rho\,dV=\frac{Q}{\varepsilon_0} \]</div>
<h2>1.2 Ley de Gauss para el campo magnético</h2>
<p>No existen monopolos magnéticos aislados: el flujo que sale de una superficie cerrada es igual al que entra. Es el carácter <b>solenoidal</b> del campo magnético.</p>
<div class="eq">\[ \oint_S\vec B\cdot d\vec s=0 \]</div>
<h2>1.3 Ley de Faraday</h2>
<p>Si varía el flujo magnético a través de una superficie limitada por un contorno \(C\), aparece una f.e.m. inducida en el contorno, cuyo sentido se opone a la variación que la produce. Un imán en reposo no induce nada: hace falta la variación.</p>
<div class="eq">\[ \oint_C\vec E\cdot d\vec l=-\frac{d}{dt}\int_S\vec B\cdot d\vec s \]</div>
<h2>1.4 Ley de Ampère</h2>
<p>La circulación del campo magnético por un contorno cerrado es proporcional a la corriente que atraviesa cualquier superficie apoyada en él:</p>
<div class="eq">\[ \oint_C\vec B\cdot d\vec l=\mu_0\int_S\vec J\cdot d\vec s \]</div>
<h2>1.5 Ecuación de continuidad</h2>
<p>La ley de Ampère falla con campos variables: no respeta la conservación de la carga. Si la carga de una región cambia es porque sale por corrientes:</p>
<div class="eq">\[ I=\oint_S\vec J\cdot d\vec s=\int_V\nabla\cdot\vec J\,dV=-\frac{dQ}{dt}=-\frac{d}{dt}\int_V\rho\,dV\;\Longrightarrow\;\nabla\cdot\vec J=-\frac{\partial\rho}{\partial t} \]</div>
<p>Maxwell lo corrigió añadiendo a la ley de Ampère la <b>corriente de desplazamiento</b> \(\partial\vec D/\partial t\): un campo eléctrico variable también genera campo magnético, igual que en Faraday un campo magnético variable genera campo eléctrico.</p>
<h2>1.6 Teorema de la divergencia</h2>
<div class="eq">\[ \nabla\cdot\vec A=\frac{\partial A_x}{\partial x}+\frac{\partial A_y}{\partial y}+\frac{\partial A_z}{\partial z},\qquad \oint_S\vec A\cdot d\vec s=\int_V\nabla\cdot\vec A\,dV,\qquad \nabla\cdot\vec A=\lim_{\Delta V\to0}\frac{\oint_{\Delta S}\vec A\cdot d\vec s}{\Delta V} \]</div>
<p>La divergencia es el flujo que sale de un volumen infinitesimal por unidad de volumen: indica si en un punto nacen o mueren líneas de campo. Aplicado a la ley de Gauss da su forma diferencial, \(\nabla\cdot\vec E=\rho/\varepsilon_0\).</p>
<h2>1.7 Teorema de Stokes</h2>
<div class="eq">\[ \oint_C\vec A\cdot d\vec l=\int_S(\nabla\times\vec A)\cdot d\vec S,\qquad (\nabla\times\vec A)_n=\lim_{\Delta s\to0}\frac{\oint_C\vec A\cdot d\vec l}{\Delta s} \]</div>
<p>El rotacional es una densidad de circulación: la cantidad de campo que gira alrededor de un punto. Pensad en una rueda con aspas en un canal: en el centro, donde la velocidad es la misma a ambos lados, no gira; cerca de las paredes, donde un lado va más rápido que el otro, sí. El rotacional detecta la <b>no uniformidad</b> transversal del campo. Al sumar las pequeñas circulaciones de una superficie, las interiores se cancelan entre vecinas y solo queda la del contorno. Como el campo electrostático es irrotacional, \(\nabla\times\vec E=0\) y existe un potencial con \(\vec E=-\nabla\phi\).</p>
<h2>Resumen: forma integral y diferencial</h2>
<table class="tb"><tr><th>Ley</th><th>Forma integral</th><th>Forma diferencial</th></tr>
<tr><td>Faraday</td><td>\(\oint_C\vec{\mathcal E}\cdot d\vec l=-\frac{\partial}{\partial t}\int_S\vec{\mathcal B}\cdot d\vec s\)</td><td>\(\nabla\times\vec{\mathcal E}=-\frac{\partial\vec{\mathcal B}}{\partial t}\)</td></tr>
<tr><td>Ampère–Maxwell</td><td>\(\oint_C\vec{\mathcal H}\cdot d\vec l=\int_S\vec{\mathcal J}\cdot d\vec s+\frac{\partial}{\partial t}\int_S\vec{\mathcal D}\cdot d\vec s\)</td><td>\(\nabla\times\vec{\mathcal H}=\vec{\mathcal J}+\frac{\partial\vec{\mathcal D}}{\partial t}\)</td></tr>
<tr><td>Gauss (E)</td><td>\(\oint_S\vec{\mathcal D}\cdot d\vec s=\int_V\rho\,dV\)</td><td>\(\nabla\cdot\vec{\mathcal D}=\rho\)</td></tr>
<tr><td>Gauss (B)</td><td>\(\oint_S\vec{\mathcal B}\cdot d\vec s=0\)</td><td>\(\nabla\cdot\vec{\mathcal B}=0\)</td></tr>
<tr><td>Conservación de la carga</td><td>\(\oint_S\vec{\mathcal J}\cdot d\vec s=-\frac{\partial}{\partial t}\int_V\rho\,dV\)</td><td>\(\nabla\cdot\vec{\mathcal J}=-\frac{\partial\rho}{\partial t}\)</td></tr></table>
<p>Faraday y Ampère–Maxwell unen electricidad y magnetismo: cada campo variable genera el otro. Las ecuaciones están acopladas, pero en un medio lineal, isótropo y homogéneo se cierran con las <b>relaciones constitutivas</b>; en el espacio libre:</p>
<div class="eq">\[ \vec D=\varepsilon_0\vec E,\qquad \vec B=\mu_0\vec H \]</div>
<p>La linealidad permite aplicar el principio de superposición: el campo de muchas fuentes es la suma de los campos de cada una.</p>
<p class="go">Mira las cuatro leyes en acción en el <a href="#maxwell3d">laboratorio 3D de las leyes de Maxwell</a>.</p>`});

note({id:'medios',tema:1,sec:'§3',title:'Campos en medios materiales: conductores',short:'Conductividad, buenos conductores y conductores perfectos: por qué el campo eléctrico es nulo en su interior.',img:'spec',
html:TX`<p>La materia modifica los campos: un campo electromagnético separa cargas positivas y negativas y altera las pequeñas corrientes atómicas, y esa nueva disposición modifica a su vez los campos. El vacío es un caso particular de medio material. Repasamos lo imprescindible para entender cómo se propagan las ondas en la materia: primero los conductores y después los dieléctricos.</p>
<h2>3.1 Materiales conductores</h2>
<p>Los conductores tienen <b>electrones libres</b> (de conducción) que forman una nube sin ubicación fija. Un campo eléctrico externo los mueve y aparece la <b>corriente de conducción</b>, proporcional al campo:</p>
<div class="eq">\[ \vec J=\sigma\vec E \]</div>
<p>La conductividad \(\sigma\) se mide en S/m \(=(\Omega\cdot\text{m})^{-1}\) y en general depende de la frecuencia; su inversa es la resistividad (\(\Omega\cdot\)m).</p>
<table class="tb"><tr><th>Material</th><th>Conductividad (S/m)</th><th>Tipo</th></tr>
<tr><td>Cobre (Cu)</td><td>\(5.7\cdot10^{7}\)</td><td>conductor</td></tr>
<tr><td>Oro (Au)</td><td>\(4.1\cdot10^{7}\)</td><td>conductor</td></tr>
<tr><td>Aluminio (Al)</td><td>\(3.5\cdot10^{7}\)</td><td>conductor</td></tr>
<tr><td>Grafito</td><td>\(3\cdot10^{4}\)</td><td>conductor</td></tr>
<tr><td>Agua de mar</td><td>\(4\)</td><td>semiconductor</td></tr>
<tr><td>Arseniuro de galio</td><td>\(8\cdot10^{-3}\)</td><td>semiconductor</td></tr>
<tr><td>Silicio</td><td>\(3.9\cdot10^{-4}\)</td><td>semiconductor</td></tr>
<tr><td>Agua destilada</td><td>\(10^{-4}\)</td><td>aislante</td></tr>
<tr><td>Porcelana</td><td>\(10^{-14}\)</td><td>aislante</td></tr></table>
<p>Se distingue entre <b>buenos conductores</b> (conductividad elevada) y <b>conductores perfectos</b> (\(\sigma\to\infty\)): conductividad infinita equivale a que no haya colisiones entre electrones y átomos. Para evitar un campo magnético infinito, el campo eléctrico en el interior de un conductor perfecto tiene que ser <b>nulo</b>. De ahí:</p>
<ul><li>por Faraday, si \(\vec E=0\) en el interior, el campo magnético no depende del tiempo: dentro de un conductor perfecto solo puede haber campos magnetostáticos;</li>
<li>no puede haber densidad neta de carga en el interior: si la hay, está en la superficie como densidad superficial \(\rho_s\);</li>
<li>un campo exterior induce una distribución superficial de carga que anula el campo en el interior.</li></ul>
<p>Un conductor real, de conductividad alta pero finita, deja penetrar algo el campo: es el <a href="#pelicular">efecto pelicular</a>.</p>
<p class="go">Los materiales dieléctricos, la permitividad y la tangente de pérdidas están en el <a href="#dielectrico">laboratorio 3D de polarización de un dieléctrico</a>.</p>`});

note({id:'ondas',tema:1,sec:'§5',title:'Fenómenos ondulatorios y ecuación de onda',short:'Ondas que transportan energía sin materia, la ecuación de onda unidimensional y por qué una onda electromagnética se propaga en el vacío.',img:'osc',
html:TX`<p>Al tirar una piedra a un estanque se forman ondulaciones que viajan hasta la orilla, pero una pelota que flota solo sube y baja: no se desplaza con la onda. Las ondas <b>transportan energía, no materia</b>. Las electromagnéticas van más allá: ni siquiera necesitan un medio para propagarse.</p>
<div class="def"><b>Fenómeno ondulatorio.</b> Aquel en el que se transporta energía de un punto a otro (de un emisor a un receptor) sin transferencia de materia entre ambos.</div>
<h2>Clasificación de las ondas</h2>
<ul><li>Por su <b>naturaleza</b>: mecánicas (necesitan un medio: las partículas oscilan alrededor de un punto fijo) y electromagnéticas (se propagan en el vacío, porque son oscilaciones de campos eléctrico y magnético asociados; hasta principios del siglo XX se buscó en vano el «éter»).</li>
<li>Por la <b>dirección de propagación</b>: unidimensionales (cuerdas, muelles), bidimensionales o superficiales (el estanque) y tridimensionales o esféricas (sonido, ondas electromagnéticas).</li>
<li>Por la <b>forma de propagación</b>: longitudinales (la vibración va en la dirección de propagación, como el sonido: ondas de presión) y transversales (vibración perpendicular, como una cuerda tensa). La onda electromagnética es <b>transversal</b>.</li></ul>
<p>La <b>longitud de onda</b> es la distancia entre dos puntos idénticos de la onda (dos máximos, dos mínimos o dos cruces por cero): juega en el espacio el papel del periodo en el tiempo. La <b>velocidad de fase</b> es la velocidad con que avanza un punto fijo de la onda, como la cresta de una ola, aunque el agua no se desplace. Dos puntos desfasados \(\pi\) están en <b>oposición de fase</b>.</p>
<h2>5.1.1 Ecuación de onda unidimensional</h2>
<p>Una función \(\psi(z,t)\) es una onda que se propaga en la dirección \(z\) si cumple la ecuación de onda, con \(v\) la velocidad de propagación:</p>
<div class="eq">\[ \frac{\partial^2\psi(z,t)}{\partial z^2}=\frac{1}{v^2}\frac{\partial^2\psi(z,t)}{\partial t^2} \]</div>
<p>Su solución general es \(\psi(z,t)=f_1(z-vt)+f_2(z+vt)\), con \(f_1,f_2\) arbitrarias (la forma de onda que excita la fuente). \(f_1\) es la <b>onda progresiva</b>: para mantener \(z-vt=\text{cte}\) al crecer \(t\), \(z\) debe crecer. \(f_2\) es la <b>onda regresiva</b>, que viaja hacia \(z\) negativas. En la gráfica de abajo un pulso de cada tipo viaja sin deformarse.</p>
<h2>5.1.2 Por qué se propaga en el espacio libre</h2>
<p>Partimos de un hilo con corriente: por Ampère crea un campo magnético, que por Gauss (\(\nabla\cdot\vec B=0\)) es rotatorio. Por Ampère–Maxwell, ese campo magnético rotatorio variable produce un flujo eléctrico variable; sin cargas libres, \(\nabla\cdot\vec D=0\) y las líneas de \(\vec D\) son cerradas: un campo eléctrico rotatorio. Por Faraday, este crea a su vez un flujo magnético variable, también rotatorio, y volvemos al principio. Cada campo regenera al otro un poco más allá: la onda avanza.</p>
<p>El campo eléctrico, el magnético y la dirección de propagación forman una <b>tríada a derechas</b>: girando \(\vec E\) sobre \(\vec H\) como un tornillo, este avanza en el sentido de propagación. En el vacío (\(\vec J=\rho=0\)) el campo cumple</p>
<div class="eq">\[ \frac{\partial^2\vec{\mathcal E}(z,t)}{\partial z^2}-\mu_0\varepsilon_0\frac{\partial^2\vec{\mathcal E}(z,t)}{\partial t^2}=0\;\Longrightarrow\;v_p=c=\frac{1}{\sqrt{\mu_0\varepsilon_0}},\qquad\text{en un medio }v_p=\frac{1}{\sqrt{\mu\varepsilon}} \]</div>
<p>En régimen sinusoidal las derivadas temporales se sustituyen por \(j\omega\) (al cuadrado, \(-\omega^2\)) y quedan las ecuaciones de onda fasoriales:</p>
<div class="eq">\[ \frac{\partial^2\vec E(z)}{\partial z^2}+\omega^2\mu\varepsilon\,\vec E(z)=0,\qquad \frac{\partial^2\vec H(z)}{\partial z^2}+\omega^2\mu\varepsilon\,\vec H(z)=0 \]</div>
<p class="go">La solución de onda plana está en el <a href="#ondaplana">laboratorio 3D de la onda plana</a>.</p>`,
mount(prose){
  const box=h('div',{class:'notelab'});const go=prose.querySelector('.go');prose.insertBefore(box,go);
  const p=new Plot2D(box,{height:'180px',x:[-6,6],y:[-0.2,1.2],xt:'num',xl:'z',title:'ψ(z,t) = f₁(z − vt) + f₂(z + vt): pulso progresivo (azul) y regresivo (naranja)'});
  let t=0;const f=u=>Math.exp(-u*u*1.2);
  return {frame(dt){t+=dt;const T=(t*1.2)%12-6;const a=[],b=[],s=[];for(let z=-6;z<=6;z+=0.03){const u=f(z-T),v=f(z+T)*0.8;a.push([z,u]);b.push([z,v]);s.push([z,u+v]);}
    p.begin();p.curve(s,alpha(COL.ink,.35),1.2,[4,3]);p.fill(a,alpha(COL.re,.12));p.curve(a,COL.re,2);p.curve(b,COL.im,2);}};
}});

note({id:'energia',tema:1,sec:'§10.1',title:'Energía, potencia y teorema de Poynting',short:'Energía eléctrica y magnética almacenada y el balance de potencia entre fuentes, radiación, pérdidas y energía reactiva.',img:'pins',
html:TX`<p>Una fuente de energía electromagnética crea campos que <b>almacenan</b> energía eléctrica y magnética y que <b>transportan</b> potencia, que se transmite o se disipa en pérdidas. En régimen permanente sinusoidal, el valor medio de la energía eléctrica almacenada en un volumen \(V\) es</p>
<div class="eq">\[ W_e=\frac14\,\mathrm{Re}\left[\int_V\vec E\cdot\vec D^{*}\,dv\right]\;\xrightarrow{\text{homogéneo, sin pérdidas, isótropo}}\;W_e=\frac{\varepsilon}{4}\,\mathrm{Re}\int_V\vec E\cdot\vec E^{*}\,dv \]</div>
<p>y, de forma análoga, la energía magnética:</p>
<div class="eq">\[ W_m=\frac14\,\mathrm{Re}\left[\int_V\vec H\cdot\vec B^{*}\,dv\right]\;\longrightarrow\;W_m=\frac{\mu}{4}\,\mathrm{Re}\int_V\vec H\cdot\vec H^{*}\,dv \]</div>
<h2>Teorema de Poynting</h2>
<p>Partimos de una fuente de corriente \(\vec J_s\) más la corriente de conducción \(\sigma\vec E\), \(\vec J=\vec J_s+\sigma\vec E\), y de las ecuaciones de Maxwell en forma fasorial (con una corriente magnética ficticia \(\vec M_s\) para completar el conjunto):</p>
<div class="eq">\[ \nabla\times\vec E=-j\omega\mu\vec H-\vec M_s,\qquad \nabla\times\vec H=j\omega\varepsilon\vec E+\vec J \]</div>
<p>Multiplicando la primera por \(\vec H^*\), la conjugada de la segunda por \(\vec E\), restando y usando \(\nabla\cdot(\vec E\times\vec H^*)=\vec H^*\cdot\nabla\times\vec E-\vec E\cdot\nabla\times\vec H^*\):</p>
<div class="eq">\[ \nabla\cdot(\vec E\times\vec H^{*})=-\sigma|\vec E|^2+j\omega\left(\varepsilon^{*}|\vec E|^2-\mu|\vec H|^2\right)-\left(\vec E\cdot\vec J_s^{*}+\vec H^{*}\cdot\vec M_s\right) \]</div>
<p>Integrando en un volumen y aplicando el teorema de la divergencia se obtiene el <b>balance de potencia</b>, con \(\varepsilon=\varepsilon'-j\varepsilon''\) y \(\mu=\mu'-j\mu''\):</p>
<div class="eq">\[ \begin{aligned}\underbrace{-\frac12\int_V\left(\vec E\cdot\vec J_s^{*}+\vec H^{*}\cdot\vec M_s\right)dV}_{P_s}&=\underbrace{\frac12\oint_S\vec E\times\vec H^{*}\cdot d\vec S}_{P_o}\\&\quad+\underbrace{\frac{\sigma}{2}\int_V|\vec E|^2dV+\frac{\omega}{2}\int_V\left(\varepsilon''|\vec E|^2+\mu''|\vec H|^2\right)dV}_{P_{\text{loss}}}+\underbrace{j2\omega(W_m-W_e)}_{\text{reactiva}}\end{aligned} \]</div>
<ul><li>\(P_s\): potencia compleja que entregan las fuentes dentro de \(S\).</li>
<li>\(P_o\): flujo de potencia que sale a través de \(S\); \(\vec S=\vec E\times\vec H^{*}\) es el <b>vector de Poynting</b> (densidad de flujo de potencia).</li>
<li>\(P_{\text{loss}}\): potencia disipada en calor por la conductividad finita y por las pérdidas dieléctricas y magnéticas.</li>
<li>El término imaginario es la energía reactiva almacenada: \(j2\omega(W_m-W_e)\).</li></ul>
<p>En resumen: la potencia entregada por las fuentes es igual a la que se transmite a través de la superficie, más la que se disipa en el volumen, más la energía reactiva almacenada.</p>
<div class="def"><b>Precisión.</b> Al reordenar el balance, el término de energía almacenada vale \(-j\omega\int_V(\varepsilon'|\vec E|^2-\mu'|\vec H|^2)dV\); multiplicado por \(\tfrac12\) es \(j2\omega(W_m-W_e)\). En los apuntes aparece como \(j2\omega(W_e-W_m)\), con el signo cambiado. El resultado físico no cambia: si domina la energía magnética la potencia reactiva es inductiva (positiva) y si domina la eléctrica, capacitiva.</div>
<p class="go">El vector de Poynting de una onda plana, instante a instante, está en el <a href="#poynting">laboratorio 3D de Poynting</a>.</p>`});

// ================= BLOQUE 1 · RADIACIÓN · laboratorios (1/2) =================
// ---- complejos [re, im]
const cx={add:(a,b)=>[a[0]+b[0],a[1]+b[1]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1]],mul:(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],
  div:(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];},abs:a=>Math.hypot(a[0],a[1]),arg:a=>Math.atan2(a[1],a[0]),
  sqrt:a=>{const r=Math.hypot(a[0],a[1]);const re=Math.sqrt((r+a[0])/2),im=Math.sign(a[1]||1)*Math.sqrt(Math.max(0,(r-a[0])/2));return [re,im];},
  exp:a=>{const m=Math.exp(a[0]);return [m*Math.cos(a[1]),m*Math.sin(a[1])];},sc:(a,s)=>[a[0]*s,a[1]*s]};
// constante de propagación y de impedancia de un medio: γ = jω√(με_c), η = √(μ/ε_c)
function medio(f,er,mr,sigma,tand=0){const w=TAU*f,eps=EPS0*er,mu=MU0*mr;const tl=tand+sigma/(w*eps);const ec=[eps,-eps*tl];
  const g=cx.mul([0,w],cx.sqrt(cx.sc(ec,mu)));const eta=cx.sqrt(cx.div([mu,0],ec));return {a:g[0],b:g[1],eta,tl,w};}
// color aproximado de una longitud de onda visible (nm)
function lambdaRGB(nm){let r=0,g=0,b=0;if(nm>=380&&nm<440){r=-(nm-440)/60;b=1;}else if(nm<490){g=(nm-440)/50;b=1;}else if(nm<510){g=1;b=-(nm-510)/20;}else if(nm<580){r=(nm-510)/70;g=1;}else if(nm<645){r=1;g=-(nm-645)/65;}else if(nm<=780){r=1;}
  const f=nm<420?0.3+0.7*(nm-380)/40:nm>700?0.3+0.7*(780-nm)/80:1;return `rgb(${Math.round(255*Math.pow(r*f,0.8))},${Math.round(255*Math.pow(g*f,0.8))},${Math.round(255*Math.pow(b*f,0.8))})`;}

// ---------- espectro electromagnético
const BANDS=[['radiofrecuencia',3e3,3e8],['microondas',3e8,3e11],['infrarrojo',3e11,3.85e14],['visible',3.85e14,7.5e14],['ultravioleta',7.5e14,3e16],['rayos X',3e16,3e19],['rayos γ',3e19,1e22]];
const SUBB=[['VLF',3e3,3e4,'muy baja frecuencia'],['LF',3e4,3e5,'frecuencia baja'],['MF',3e5,3e6,'frecuencia media'],['HF',3e6,3e7,'alta frecuencia'],['VHF',3e7,3e8,'muy alta frecuencia'],['UHF',3e8,3e9,'ultra alta frecuencia'],['SHF',3e9,3e10,'super alta frecuencia'],['EHF',3e10,3e11,'extremadamente alta frecuencia']];
const SERV=[[1e5,'radionavegación, radio de onda larga'],[1e6,'radio AM (onda media)'],[1e7,'radioaficionados, onda corta'],[1e8,'radio FM, TV analógica'],[1e9,'TDT, telefonía móvil 2G–4G, GPS'],[1e10,'wifi, 5G, radar, satélite (bandas C, X, Ku)'],[1e11,'radioenlaces, radar de automóvil (77 GHz), 5G mmWave'],[3.85e14,'fibra óptica (1310 y 1550 nm), cámaras térmicas'],[7.5e14,'luz visible'],[3e16,'esterilización, fotolitografía'],[3e19,'radiografía médica'],[1e22,'medicina nuclear, astrofísica']];
mod({id:'espectro',tema:1,sec:'§0.2',title:'Espectro electromagnético',is3d:false,
short:'Frecuencia y longitud de onda en una misma escala logarítmica: bandas, sub-bandas de radiofrecuencia y los servicios que las ocupan.',
theory:TX`<p>Las señales de telecomunicación se describen en el tiempo o, de forma equivalente, en frecuencia (su espectro, relacionado por la transformada de Fourier). Al sintonizar una emisora seleccionamos una parte del espectro: todos los locutores hablan a la vez, pero escuchamos solo uno.</p>
<p>El <b>espectro electromagnético</b> es el conjunto de todas las ondas electromagnéticas, ordenadas por frecuencia o por longitud de onda, \(\lambda=c/f\): de los rayos gamma y X, pasando por el ultravioleta, el visible y el infrarrojo, hasta las ondas de radio. El <b>espectro radioeléctrico</b> es el subconjunto entre 3 kHz y 3000 GHz. En radiofrecuencia y microondas se habla en frecuencia; en el visible y el ultravioleta, en longitud de onda.</p>
<table class="tb"><tr><th>Radiación</th><th>Frecuencia</th><th>Longitud de onda</th></tr>
<tr><td>Ultravioleta</td><td>750–3000 THz</td><td>100–400 nm</td></tr><tr><td>Visible</td><td>385–750 THz</td><td>780–400 nm</td></tr>
<tr><td>Infrarrojo (IR-A, B, C)</td><td>0.3–385 THz</td><td>1000–0.78 µm</td></tr><tr><td>Microondas</td><td>0.3–300 GHz</td><td>1000–1 mm</td></tr><tr><td>Radiofrecuencia</td><td>0.1–300 MHz</td><td>3000–1 m</td></tr></table>
<table class="tb"><tr><th>Sub-banda</th><th>Frecuencia</th><th>Longitud de onda</th></tr>
<tr><td>EHF</td><td>30–300 GHz</td><td>10–1 mm</td></tr><tr><td>SHF</td><td>3–30 GHz</td><td>10–1 cm</td></tr><tr><td>UHF</td><td>300 MHz–3 GHz</td><td>100–10 cm</td></tr><tr><td>VHF</td><td>30–300 MHz</td><td>10–1 m</td></tr>
<tr><td>HF</td><td>3–30 MHz</td><td>100–10 m</td></tr><tr><td>MF</td><td>300 kHz–3 MHz</td><td>1 km–100 m</td></tr><tr><td>LF</td><td>30–300 kHz</td><td>10–1 km</td></tr><tr><td>VLF</td><td>3–30 kHz</td><td>100–10 km</td></tr></table>
<h2>Organismos reguladores</h2>
<p>El espectro radioeléctrico es un bien limitado: señales a la misma frecuencia o muy cercanas se interfieren. Por eso es un <b>bien de dominio público</b> y las administraciones regulan su uso, asignando frecuencias y potencias a cada servicio. La <b>Unión Internacional de Telecomunicaciones</b> (UIT), agencia de la ONU, coordina la reglamentación y divide el mundo en tres regiones (I: Europa, África y la parte asiática de la CEI; II: América y Groenlandia; III: Asia y Australia). Sus recomendaciones UIT-R (radio) y UIT-T (telecomunicación), herederas del CCIR y el CCITT, adquieren carácter de tratado. En España la asignación se recoge en el <b>CNAF</b> (Cuadro Nacional de Atribución de Frecuencias).</p>`,
observe:[TX`Cada década de frecuencia es una década menos de longitud de onda: \(\lambda\,f=c\).`,'Las sub-bandas de radiofrecuencia van de 3 en 3 (3 kHz, 30 kHz…) y sus longitudes de onda son potencias de 10 exactas.','La fibra óptica trabaja en el infrarrojo, cerca de 193 THz (1550 nm), no en el visible.'],
mount({stage,panel}){
  const S={lf:9.4};
  const p=new Plot2D(stage,{height:'250px',x:[3.2,21.5],y:[0,4],xt:'num',xl:'log₁₀ f (Hz)',title:'Espectro electromagnético (escala logarítmica)'});
  const pw=new Plot2D(stage,{height:'170px',x:[0,3],y:[-1.3,1.3],xt:'num',xl:'distancia (en longitudes de onda de la escala)',title:''});
  const ft=FTCard(stage,'Frecuencia y longitud de onda');
  let sec=Sec(panel,'Frecuencia');
  const sf=Slider(sec,{label:'Frecuencia',min:3.5,max:21,step:0.01,value:S.lf,fmt:v=>fu(10**v,'Hz'),on:v=>S.lf=v});
  sec=Sec(panel,'Ejemplos');
  const go=v=>{S.lf=Math.log10(v);sf.set(S.lf);};
  Btns(sec,[['Radio FM 100 MHz',()=>go(1e8)],['Wifi 2.4 GHz',()=>go(2.4e9)],['Satélite 12 GHz',()=>go(1.2e10)],['Fibra 1550 nm',()=>go(C0/1550e-9)],['Luz verde 550 nm',()=>go(C0/550e-9)],['Rayos X 1 nm',()=>go(C0/1e-9)]]);
  const pl=Player(sec,{label:'▶ Recorrer el espectro'});
  const rd=Read(sec);
  const vis=[];for(let nm=380;nm<=780;nm+=2)vis.push([Math.log10(C0/(nm*1e-9)),lambdaRGB(nm)]);
  return {frame(dt){
    if(pl.playing){S.lf+=dt*0.9;if(S.lf>21)S.lf=3.5;sf.set(S.lf);}
    const f=10**S.lf,lam=C0/f,x=p.ctx;p.begin();
    const R=(a,b,y0,y1,fill,stroke)=>{const X0=p.X(Math.log10(a)),X1=p.X(Math.min(Math.log10(b),21.5));const Y0=p.Y(y1),Y1=p.Y(y0);x.fillStyle=fill;x.fillRect(X0,Y0,X1-X0,Y1-Y0);if(stroke){x.strokeStyle=stroke;x.lineWidth=1;x.strokeRect(X0+0.5,Y0+0.5,X1-X0-1,Y1-Y0-1);}};
    p.clip();
    BANDS.forEach(([n,a,b],i)=>{const on=f>=a&&f<b;R(a,b,2.3,3.6,alpha(COL.acc,on?.32:.08+0.04*(i%2)),alpha(COL.acc,.5));p.label((Math.log10(a)+Math.min(Math.log10(b),21.5))/2,2.95,n,on?COL.ink:COL.mu,'center');});
    for(const [lf,c] of vis){const X=p.X(lf);x.fillStyle=c;x.fillRect(X-1,p.Y(3.6),2.4,p.Y(2.3)-p.Y(3.6));}
    SUBB.forEach(([n,a,b],i)=>{const on=f>=a&&f<b;R(a,b,1.1,2.0,alpha(COL.im,on?.3:.07+0.04*(i%2)),alpha(COL.im,.45));p.label((Math.log10(a)+Math.log10(b))/2,1.55,n,on?COL.ink:COL.mu,'center');});
    R(3e3,3e12,0.45,0.75,alpha(COL.hl,.25),alpha(COL.hl,.6));p.label(7.5,0.6,'espectro radioeléctrico: 3 kHz – 3000 GHz',COL.ink,'center');
    p.unclip();p.vline(S.lf,COL.ink,null,2);
    for(let e=-12;e<=4;e+=4){const lfe=Math.log10(C0/10**e);if(lfe>3.2&&lfe<21.5){x.fillStyle=COL.mu;x.textAlign='center';x.font='500 10.5px -apple-system, "Segoe UI", system-ui, sans-serif';x.fillText('λ=10'+(e<0?'⁻':'')+String(Math.abs(e)).replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c])+' m',p.X(lfe),p.Y(3.85));}}
    // onda a escala: cuántas longitudes de onda caben en un metro de referencia
    const band=BANDS.find(([n,a,b])=>f>=a&&f<b),sb=SUBB.find(([n,a,b])=>f>=a&&f<b),serv=SERV.find(([lim])=>f<lim);
    const nm=lam*1e9,isVis=nm>=380&&nm<=780;
    pw.o.title='Tres longitudes de onda: λ = '+fu(lam,'m');pw.begin();const pts=[];for(let u=0;u<=3;u+=0.005)pts.push([u,Math.cos(TAU*u)]);pw.curve(pts,isVis?lambdaRGB(nm):COL.re,2.4);
    for(let k=0;k<=3;k++)pw.vline(k,alpha(COL.mu,.5),[3,3]);
    rd.set(`f = <span class="h">${fu(f,'Hz')}</span><br>λ = c/f = <span class="h">${fu(lam,'m')}</span><br>banda: <span>${band?band[0]:'—'}</span>${sb?' · sub-banda <span>'+sb[0]+'</span> ('+sb[3]+')':''}<br>usos típicos: <span>${serv?serv[1]:'—'}</span>`);
    ft.set(TX`\lambda=\frac{c}{f}=\frac{3\cdot10^{8}\ \text{m/s}}{${tsci(f,3)}\ \text{Hz}}`,TX`\lambda=${tsci(lam,3)}\ \text{m}`);
  }};
}});

// ---------- leyes de Maxwell en 3D
mod({id:'maxwell3d',tema:1,sec:'§1.1',title:'Las leyes de Maxwell en 3D',is3d:true,
short:'Gauss para E y para B, Faraday y Ampère–Maxwell como escenas que se giran: flujo a través de superficies cerradas y circulación por contornos.',
theory:TX`<p>Cada ley de Maxwell relaciona una integral sobre una superficie o un contorno con sus fuentes:</p>
<div class="eq">\[ \begin{gathered}\oint_S\vec D\cdot d\vec s=Q,\qquad \oint_S\vec B\cdot d\vec s=0,\\ \oint_C\vec E\cdot d\vec l=-\frac{d}{dt}\int_S\vec B\cdot d\vec s,\qquad \oint_C\vec H\cdot d\vec l=\int_S\left(\vec J+\frac{\partial\vec D}{\partial t}\right)\cdot d\vec s\end{gathered} \]</div>
<ul><li><b>Gauss (E)</b>: el flujo saliente de una superficie cerrada solo depende de la carga encerrada, no de su tamaño ni de su forma. Una carga exterior aporta flujo nulo: sus líneas entran y salen.</li>
<li><b>Gauss (B)</b>: las líneas de \(\vec B\) son cerradas; todo el flujo que entra sale. No hay cargas magnéticas.</li>
<li><b>Faraday</b>: la f.e.m. inducida en una espira es \(-d\Phi_B/dt\); el signo menos (Lenz) indica que la corriente inducida se opone a la variación.</li>
<li><b>Ampère–Maxwell</b>: la circulación de \(\vec H\) es la corriente que atraviesa la superficie, incluida la de desplazamiento. Entre las placas de un condensador no hay corriente de conducción, pero \(\partial\vec D/\partial t\) la sustituye y el campo magnético sigue rodeando el hueco.</li></ul>`,
observe:['Gauss (E): cambia el radio de la esfera y el flujo no cambia; saca la carga fuera y el flujo se anula.','Faraday: la f.e.m. es máxima cuando el flujo cambia más deprisa (el imán cruza la espira), no cuando el flujo es máximo.','Ampère–Maxwell: en el hueco del condensador el campo magnético existe igual, gracias a la corriente de desplazamiento.'],
mount({stage,panel}){
  const S={m:'gaussE',q:1,r:1.1,off:0,t:0,I:1,rh:5,N:100,fr:2,B0:.2};// Q en nC, r en m; I en A, rh en cm; N espiras, imán a fr Hz
  const st=new Stage3D(stage,{scale:1,views:{'3d':['3D',-0.6,-0.35,1],front:['De frente',0,0,0],top:['Desde arriba',0,-PI/2,0]},label:'Leyes de Maxwell en 3D'});
  const pt=new Plot2D(stage,{height:'170px',x:[0,4*PI],y:[-1.2,1.2],xt:'pi',xl:'ωt',title:''});
  const ft=FTCard(stage,'Ley de Maxwell');
  let sec=Sec(panel,'Ley');
  Seg(sec,{opts:[['gaussE','Gauss E'],['gaussB','Gauss B'],['faraday','Faraday'],['ampere','Ampère–Maxwell']],value:S.m,on:v=>{S.m=v;vis();}});
  sec=Sec(panel,'Parámetros');
  const sq=Slider(sec,{label:'Carga Q',min:-2,max:2,step:0.1,value:S.q,fmt:v=>fx(v,1)+' nC',on:v=>S.q=v});
  const sr=Slider(sec,{label:'Radio de la superficie',min:0.4,max:1.8,step:0.01,value:S.r,fmt:v=>v.toFixed(2)+' m',on:v=>S.r=v});
  const so=Slider(sec,{label:'Posición de la carga (x)',min:0,max:2.6,step:0.01,value:S.off,fmt:v=>v.toFixed(2)+' m',on:v=>S.off=v});
  const sN=Slider(sec,{label:'Espiras de la bobina N',min:1,max:500,step:1,value:S.N,on:v=>S.N=v});
  const sFr=Slider(sec,{label:'Vaivén del imán',min:0.5,max:10,step:0.1,value:S.fr,fmt:v=>v.toFixed(1)+' Hz',on:v=>S.fr=v});
  const sB=Slider(sec,{label:'Campo del imán B₀',min:0.01,max:1.2,step:0.01,value:S.B0,fmt:v=>v.toFixed(2)+' T',on:v=>S.B0=v});
  const sI=Slider(sec,{label:'Amplitud de la corriente I₀',min:0.1,max:20,step:0.1,value:S.I,fmt:v=>v.toFixed(1)+' A',on:v=>S.I=v});
  const pl=Player(sec,{label:'▶ Animar en el tiempo'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);
  Legend(sec,[['--re','campo E / D'],['--im','campo B / H'],['--hl','superficie, contorno o corriente']]);
  function vis(){sq.show(S.m==='gaussE');so.show(S.m==='gaussE');sr.show(S.m!=='faraday');sN.show(S.m==='faraday');sFr.show(S.m==='faraday');sB.show(S.m==='faraday');sI.show(S.m==='ampere');pt.wrap.hidden=!(S.m==='faraday'||S.m==='ampere');}vis();
  const sph=(r,c)=>{for(let a=0;a<PI;a+=PI/8){const q=[];for(let b=0;b<=TAU+0.01;b+=0.12)q.push([r*Math.cos(b)*Math.sin(a),r*Math.cos(a),r*Math.sin(b)*Math.sin(a)]);st.poly(q,c,1);}
    for(let b=0;b<TAU;b+=PI/6){const q=[];for(let a=0;a<=PI+0.01;a+=0.12)q.push([r*Math.sin(a)*Math.cos(b),r*Math.cos(a),r*Math.sin(a)*Math.sin(b)]);st.poly(q,c,1);}};
  const fib=n=>{const out=[];const g=PI*(3-Math.sqrt(5));for(let i=0;i<n;i++){const y=1-2*(i+0.5)/n,r=Math.sqrt(1-y*y),t=g*i;out.push([r*Math.cos(t),y,r*Math.sin(t)]);}return out;};
  const DIRS=fib(42);
  return {frame(dt){
    if(pl.playing)S.t+=dt*1.6;
    st.begin(dt);const m=S.m;
    if(m==='gaussE'){
      const c=[S.off,0,0],Q=S.q,inside=Math.abs(S.off)<S.r;
      st.ball([0,0,0],S.r,COL.hl,{a:.13});sph(S.r,alpha(COL.hl,.22));
      // líneas radiales desde la carga
      for(const d of DIRS.slice(0,26)){const a=v3.add(c,v3.mul(d,0.18)),b=v3.add(c,v3.mul(d,2.4));st.line(Q>=0?a:b,Q>=0?b:a,alpha(COL.re,.22+0.1*Math.abs(Q)),1);}
      // vectores E sobre la superficie
      for(const d of DIRS){const pnt=v3.mul(d,S.r),rv=v3.sub(pnt,c),R=v3.len(rv);const E=v3.mul(v3.unit(rv),Q*0.22/Math.max(R*R,0.12));const out=v3.dot(E,d)>=0;arrow3(st,pnt,v3.add(pnt,E),out?COL.re:alpha(COL.im,.9),1.6,6);}
      st.dot(c,12,Q>=0?COL.re:COL.im);st.text(v3.add(c,[0,0.26,0]),Q>=0?'+Q':'−Q',COL.ink);const Es=8.988*Math.abs(Q)/(S.r*S.r);
      const flux=inside?Q:0;pill.set(inside?'ok':'info',inside?'Carga dentro: Φ = Q/ε₀':'Carga fuera: lo que entra sale, Φ = 0');
      rd.set(`flujo Φ<sub>E</sub> = Q<sub>int</sub>/ε₀ = <span class="h">${fx(flux*112.94,1)} V·m</span><br>área 4πr² = <span>${(4*PI*S.r*S.r).toFixed(2)} m²</span>${S.off===0?`<br>E en la superficie = <span>${fx(Es,2)} V/m</span>`:''}<br>si r se duplica, E cae a la cuarta parte y el área se multiplica por 4: el flujo no cambia`);
      ft.set(TX`\oint_S\vec E\cdot d\vec s=\frac{Q_{\text{int}}}{\varepsilon_0}\quad\Longleftrightarrow\quad\nabla\cdot\vec E=\frac{\rho}{\varepsilon_0}`,TX`\Phi_E=${inside?tnz(Q,1)+'\\,\\frac{1}{\\varepsilon_0}':'0'}\quad\text{(${inside?'carga encerrada':'carga exterior'})}`);
    }else if(m==='gaussB'){
      st.ball([0,0,0],S.r,COL.hl,{a:.12});sph(S.r,alpha(COL.hl,.2));
      // dipolo magnético (espira pequeña) en el origen: líneas r = L sin²θ en varios planos
      for(let ph=0;ph<TAU;ph+=TAU/8)for(const L of [0.7,1.3,2.1]){const q=[];for(let th=0.05;th<PI-0.05;th+=0.03){const r=L*Math.sin(th)**2;q.push([r*Math.sin(th)*Math.cos(ph),r*Math.cos(th),r*Math.sin(th)*Math.sin(ph)]);}st.poly(q,alpha(COL.im,.5),1.3);
        const th=PI/2,r=L;const pm=[r*Math.cos(ph),0,r*Math.sin(ph)];arrow3(st,pm,v3.add(pm,[0,-0.18,0]),COL.im,1.6,6);}
      const ring=[];for(let a=0;a<=TAU+0.01;a+=0.1)ring.push([0.15*Math.cos(a),0,0.15*Math.sin(a)]);st.poly(ring,MAT.cobre,6,null,null,1);
      // flechas de B sobre la esfera
      for(const d of DIRS){const pnt=v3.mul(d,S.r);const r=S.r,ct=d[1];const Br=2*ct/r**3,Bt=Math.sqrt(Math.max(0,1-ct*ct))/r**3;const th=v3.unit(v3.sub([0,-1,0],v3.mul(d,-ct)));// dirección θ̂ (hacia abajo)
        const B=v3.add(v3.mul(d,Br*0.12),v3.mul(v3.unit([d[0]*ct,-(1-ct*ct),d[2]*ct]),Bt*0.12));arrow3(st,pnt,v3.add(pnt,B),v3.dot(B,d)>=0?COL.im:alpha(COL.re,.8),1.4,5);}
      pill.set('ok','Flujo neto nulo: ∮B·ds = 0');
      rd.set(`flujo saliente (hemisferio norte) = flujo entrante (hemisferio sur)<br>Φ<sub>B</sub> neto = <span class="h">0</span> para cualquier radio`);
      ft.set(TX`\oint_S\vec B\cdot d\vec s=0\quad\Longleftrightarrow\quad\nabla\cdot\vec B=0`,TX`\text{no existen monopolos magnéticos: las líneas de }\vec B\text{ son cerradas}`);
    }else if(m==='faraday'){
      const R=1,zm=1.6*Math.cos(S.t*0.6);// posición del imán sobre el eje de la espira
      const flux=z=>1/Math.pow(1+z*z/(R*R),1.5);const ph=flux(zm),dph=-3*zm/(R*R)*Math.pow(1+zm*zm/(R*R),-2.5)*(-1.6*0.6*Math.sin(S.t*0.6));const emf=-dph;
      const loop=[];for(let a=0;a<=TAU+0.01;a+=0.06)loop.push([R*Math.cos(a),0,R*Math.sin(a)]);for(const o of [-.09,-.03,.03,.09])st.poly(loop.map(q=>[q[0],o,q[2]]),MAT.cobre,6,null,null,1);
      // imán
      st.box(-.16,zm,-.16,.16,zm+.45,.16,COL.re);st.box(-.16,zm-.45,-.16,.16,zm,.16,MAT.acero,{metal:1});st.text([0.34,zm+0.3,0],'N',COL.ink);st.text([0.34,zm-0.3,0],'S',COL.ink);const Aesp=PI*.05*.05,PhiM=S.B0*Aesp,w0=TAU*S.fr,emfV=S.N*PhiM*emf/.6*w0;
      for(let ph2=0;ph2<TAU;ph2+=TAU/6)for(const L of [0.6,1.1]){const q=[];for(let th=0.08;th<PI-0.08;th+=0.04){const r=L*Math.sin(th)**2;q.push([r*Math.sin(th)*Math.cos(ph2),zm+r*Math.cos(th),r*Math.sin(th)*Math.sin(ph2)]);}st.poly(q,alpha(COL.im,.4),1.1);}
      // E inducido tangente a la espira
      const sgn=Math.sign(emf),mag=Math.min(1,Math.abs(emf)*0.9);for(let a=0;a<TAU;a+=TAU/12){const p0=[R*Math.cos(a),0,R*Math.sin(a)],tg=[-Math.sin(a),0,Math.cos(a)];arrow3(st,p0,v3.add(p0,v3.mul(tg,sgn*0.45*mag+0.0001)),COL.re,2,7);}
      pt.o.title='Φ_B(t) (naranja) y f.e.m. = −dΦ/dt (azul)';pt.begin();const a=[],b=[];for(let u=0;u<=4*PI;u+=0.02){const t=u/0.6,z=1.6*Math.cos(u);a.push([u,flux(z)]);const dz=-1.6*Math.sin(u)*0.6;b.push([u,3*z*Math.pow(1+z*z,-2.5)*dz*0.9]);}
      pt.curve(a,COL.im,2);pt.curve(b,COL.re,2);pt.vline((S.t*0.6)%(4*PI),COL.ink,[4,3]);
      pill.set(Math.abs(emf)>0.05?'ok':'info',Math.abs(emf)>0.05?'El flujo cambia: aparece f.e.m. inducida':'Flujo casi constante: f.e.m. casi nula');
      rd.set(`bobina de <span>${S.N}</span> espiras y 5 cm de radio<br>flujo por espira Φ = <span>${fu(PhiM*ph,'Wb',2)}</span><br>f.e.m. = −N dΦ/dt = <span class="h">${Math.abs(emfV)<1e-4?'0 V':(emfV<0?'−':'')+fu(Math.abs(emfV),'V',2)}</span><br>la corriente inducida se opone a la variación (Lenz)`);
      ft.set(TX`\oint_C\vec E\cdot d\vec l=-\frac{d}{dt}\int_S\vec B\cdot d\vec s\quad\Longleftrightarrow\quad\nabla\times\vec E=-\frac{\partial\vec B}{\partial t}`,TX`\mathcal{E}=-N\frac{d\Phi_B}{dt}=${tnz(emfV,2)}\ \text{V}`);
    }else{
      const I=Math.cos(S.t),q=Math.sin(S.t),gap=0.35;
      st.tube([0,-1.65,0],[0,-gap-.05,0],.055,MAT.cobre,{metal:1});st.tube([0,gap+.05,0],[0,2.1,0],.055,MAT.cobre,{metal:1});
      const plate=y=>st.tube([0,y-.03,0],[0,y+.03,0],.6,MAT.acero,{metal:1,n:44});plate(-gap);plate(gap);
      // corriente en el hilo
      for(const y of [-1.6,1.2]){arrow3(st,[.16,y,0],[.16,y+0.5*I+0.0001,0],COL.hl,3,9);}
      // E entre placas (desplazamiento)
      for(let a=0;a<TAU;a+=TAU/6)for(const rr of [0.18,0.4]){const x0=rr*Math.cos(a),z0=rr*Math.sin(a);arrow3(st,[x0,-gap*0.8*Math.sign(q||1),z0],[x0,gap*0.8*Math.sign(q||1)*Math.min(1,Math.abs(q)+0.05),z0],alpha(COL.re,.4+0.5*Math.abs(q)),1.4,5);}
      // anillos de H (también en el hueco)
      for(const y of [-1.4,-0.9,0,0.9,1.4])for(const rr of [S.r]){const c=[];for(let a=0;a<=TAU+0.01;a+=0.08)c.push([rr*Math.cos(a),y,rr*Math.sin(a)]);st.poly(c,alpha(COL.im,.55),1.4);
        for(let a=0;a<TAU;a+=TAU/6){const p0=[rr*Math.cos(a),y,rr*Math.sin(a)],tg=[-Math.sin(a),0,Math.cos(a)];arrow3(st,p0,v3.add(p0,v3.mul(tg,0.32*I/rr+0.0001)),COL.im,1.6,6);}}
      pt.o.title='I(t) de conducción (turquesa) y ε₀ dΦ_E/dt en el hueco (azul, discontinua)';pt.begin();const a=[],b=[];for(let u=0;u<=4*PI;u+=0.02){a.push([u,Math.cos(u)]);b.push([u,Math.cos(u)]);}pt.curve(a,COL.hl,2.4);pt.curve(b,COL.re,1.6,[6,4]);pt.vline(S.t%(4*PI),COL.ink,[4,3]);
      pill.set('ok','En el hueco: corriente de desplazamiento = corriente del hilo');
      const Hr=S.I*I/(TAU*S.r*.05);rd.set(`I(t) = <span>${fx(S.I*I,2)} A</span><br>radio del anillo r = <span>${(S.r*5).toFixed(1)} cm</span><br>H = I/2πr = <span class="h">${fx(Hr,2)} A/m</span> · B = <span>${fu(Math.abs(Hr)*MU0,'T',2)}</span><br>en el hueco no hay carga en movimiento, pero ε₀ dΦ<sub>E</sub>/dt vale lo mismo que I`);
      ft.set(TX`\oint_C\vec H\cdot d\vec l=\int_S\left(\vec J+\frac{\partial\vec D}{\partial t}\right)\cdot d\vec s\quad\Longleftrightarrow\quad\nabla\times\vec H=\vec J+\frac{\partial\vec D}{\partial t}`,TX`H_\phi=\frac{I(t)}{2\pi r}=\frac{${tnz(S.I*I,2)}}{2\pi\cdot${tnz(S.r*.05,3)}}\ \text{A/m}`);
    }
  }};
}});

// ---------- fasores
mod({id:'fasores',tema:1,sec:'§2',title:'Régimen sinusoidal y fasores',is3d:false,
short:'Un fasor es un vector que gira a la frecuencia de la onda: su proyección es la sinusoide. Suma de fasores y síntesis de Fourier de una señal cuadrada.',
theory:TX`<p>Las ecuaciones de Maxwell son lineales: si las fuentes varían sinusoidalmente, los campos también. Nos centramos en el <b>régimen permanente sinusoidal</b> (RPS) sin perder generalidad, porque por Fourier cualquier variación temporal es una suma de sinusoides (en la segunda gráfica, una señal cuadrada construida con armónicos impares).</p>
<p>Una sinusoide queda caracterizada por su amplitud \(A\), su frecuencia \(f_0\) y su fase inicial \(\phi\), con \(\omega=2\pi f_0=2\pi/T\) [rad/s]:</p>
<div class="eq">\[ a(t)=A\cos(2\pi f_0t+\phi)=\mathrm{Re}\left[Ae^{j(\omega t+\phi)}\right]=\mathrm{Re}\left[\underbrace{Ae^{j\phi}}_{\text{fasor}}\,e^{j\omega t}\right] \]</div>
<p>Un <b>fasor</b> es un vector de longitud \(A\) que gira a velocidad angular \(\omega\); su proyección sobre el eje real es la sinusoide. Con la frecuencia conocida basta el número complejo \(Ae^{j\phi}\). Para un campo orientado en \(\hat x\):</p>
<div class="eq">\[ \vec{\mathcal E}(t)=\hat xA\cos(\omega t+\phi)\;\longleftrightarrow\;\vec E=\hat xAe^{j\phi},\qquad \vec{\mathcal E}(t)=\mathrm{Re}\left[\vec Ee^{j\omega t}\right] \]</div>
<h2>Leyes de Maxwell en notación fasorial</h2>
<p>Con dependencia \(e^{j\omega t}\), cada derivada temporal se sustituye por \(j\omega\):</p>
<table class="tb"><tr><th>Ley</th><th>Forma diferencial fasorial</th></tr>
<tr><td>Faraday</td><td>\(\nabla\times\vec E=-j\omega\vec B\)</td></tr><tr><td>Ampère–Maxwell</td><td>\(\nabla\times\vec H=j\omega\vec D+\vec J\)</td></tr>
<tr><td>Gauss (E)</td><td>\(\nabla\cdot\vec D=\rho\)</td></tr><tr><td>Gauss (B)</td><td>\(\nabla\cdot\vec B=0\)</td></tr><tr><td>Conservación de la carga</td><td>\(\nabla\cdot\vec J=-j\omega\rho\)</td></tr></table>`,
observe:['La proyección del fasor sobre el eje real dibuja exactamente el coseno de la derecha.','Dos fasores de la misma frecuencia se suman como vectores y el resultado gira igual: la suma de sinusoides de igual frecuencia es otra sinusoide.','Con más armónicos la señal cuadrada se parece más a la ideal, aunque en los saltos queda una sobreoscilación (fenómeno de Gibbs).'],
mount({stage,panel}){
  const S={A:1,ph:0.5,A2:0,ph2:-1.2,t:0,N:5};
  const pc=new Plot2D(stage,{height:'280px',x:[-2.2,2.2],y:[-2.2,2.2],xt:'num',xl:'Re',title:'Plano complejo: fasores que giran',equal:true});pc.wrap.style.maxWidth='460px';pc.wrap.style.margin='0 auto 12px';
  const pt=new Plot2D(stage,{height:'190px',x:[0,4*PI],y:[-2.2,2.2],xt:'pi',xl:'ωt',title:'a(t) = Re[ fasor · e^{jωt} ]'});
  const pf=new Plot2D(stage,{height:'170px',x:[0,2],y:[-1.4,1.4],xt:'num',xl:'t / T',title:''});
  const ft=FTCard(stage,'Del tiempo al fasor');
  let sec=Sec(panel,'Fasor 1');
  Slider(sec,{label:'Amplitud A',min:0.2,max:1.8,step:0.01,value:S.A,fmt:v=>v.toFixed(2),on:v=>S.A=v});
  Slider(sec,{label:'Fase φ',min:-PI,max:PI,step:0.01,value:S.ph,fmt:v=>(v/PI).toFixed(2)+'π',on:v=>S.ph=v});
  sec=Sec(panel,'Fasor 2 (misma frecuencia)');
  Slider(sec,{label:'Amplitud A₂',min:0,max:1.5,step:0.01,value:S.A2,fmt:v=>v.toFixed(2),on:v=>S.A2=v});
  Slider(sec,{label:'Fase φ₂',min:-PI,max:PI,step:0.01,value:S.ph2,fmt:v=>(v/PI).toFixed(2)+'π',on:v=>S.ph2=v});
  const pl=Player(sec,{label:'▶ Girar'});pl.set(true);
  sec=Sec(panel,'Síntesis de Fourier');
  Slider(sec,{label:'Armónicos impares',min:1,max:41,step:2,value:S.N,on:v=>S.N=v});
  const rd=Read(sec);Legend(sec,[['--re','fasor 1'],['--im','fasor 2'],['--hl','suma']]);
  return {frame(dt){
    if(pl.playing)S.t=(S.t+dt*1.2)%(4*PI);
    const w=S.t,P1=[S.A*Math.cos(w+S.ph),S.A*Math.sin(w+S.ph)],P2=[S.A2*Math.cos(w+S.ph2),S.A2*Math.sin(w+S.ph2)],Ps=[P1[0]+P2[0],P1[1]+P2[1]];
    pc.begin();pc.vline(0,alpha(COL.mu,.6));const x=pc.ctx;pc.clip();x.strokeStyle=alpha(COL.mu,.5);x.setLineDash([3,3]);x.beginPath();x.arc(pc.X(0),pc.Y(0),Math.abs(pc.X(S.A)-pc.X(0)),0,TAU);x.stroke();x.setLineDash([]);pc.unclip();
    const ar=(a,b,c,w)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(pc.X(a[0]),pc.Y(a[1]));x.lineTo(pc.X(b[0]),pc.Y(b[1]));x.stroke();pc.dot(b[0],b[1],c,4);};
    ar([0,0],P1,COL.re,2.6);if(S.A2>0){ar(P1,Ps,COL.im,2.2);ar([0,0],Ps,COL.hl,2.6);}
    const tip=S.A2>0?Ps:P1;x.strokeStyle=alpha(COL.ink,.5);x.setLineDash([4,3]);x.beginPath();x.moveTo(pc.X(tip[0]),pc.Y(tip[1]));x.lineTo(pc.X(tip[0]),pc.Y(0));x.stroke();x.setLineDash([]);pc.dot(tip[0],0,COL.ink,4);
    pt.begin();const a=[],b=[],s=[];for(let u=0;u<=4*PI;u+=0.02){a.push([u,S.A*Math.cos(u+S.ph)]);b.push([u,S.A2*Math.cos(u+S.ph2)]);s.push([u,S.A*Math.cos(u+S.ph)+S.A2*Math.cos(u+S.ph2)]);}
    pt.curve(a,COL.re,S.A2>0?1.4:2.2);if(S.A2>0){pt.curve(b,COL.im,1.4);pt.curve(s,COL.hl,2.4);}pt.vline(w,COL.ink,[4,3]);pt.dot(w,tip[0],COL.ink,4);
    pf.o.title='Señal cuadrada con '+S.N+' armónico'+(S.N>1?'s':'')+' impar'+(S.N>1?'es':'');pf.begin();const q=[],sq=[];for(let u=0;u<=2;u+=0.002){let v=0;for(let k=1;k<=S.N;k+=2)v+=4/PI*Math.sin(TAU*k*u)/k;q.push([u,v]);sq.push([u,Math.sin(TAU*u)>=0?1:-1]);}pf.curve(sq,alpha(COL.mu,.6),1.2,[4,3]);pf.curve(q,COL.re,2);
    const R=cx.add([S.A*Math.cos(S.ph),S.A*Math.sin(S.ph)],[S.A2*Math.cos(S.ph2),S.A2*Math.sin(S.ph2)]);
    rd.set(`fasor 1 = <span>${S.A.toFixed(2)}·e<sup>j${(S.ph/PI).toFixed(2)}π</sup></span><br>${S.A2>0?'suma = <span class="h">'+cx.abs(R).toFixed(3)+'·e<sup>j'+(cx.arg(R)/PI).toFixed(2)+'π</sup></span>':'añade un segundo fasor para sumarlos'}`);
    ft.set(TX`a(t)=${tnz(S.A,2)}\cos(\omega t${S.ph>=0?'+':''}${tnz(S.ph/PI,2)}\pi)${S.A2>0?TX`+${tnz(S.A2,2)}\cos(\omega t${S.ph2>=0?'+':''}${tnz(S.ph2/PI,2)}\pi)`:''}`,
      TX`\text{fasor}=${S.A2>0?TX`${tnz(S.A,2)}e^{j${tnz(S.ph/PI,2)}\pi}+${tnz(S.A2,2)}e^{j${tnz(S.ph2/PI,2)}\pi}=`:''}${tnz(cx.abs(R),3)}\,e^{j${tnz(cx.arg(R)/PI,3)}\pi}`);
  }};
}});

// ---------- dieléctrico
const DIEL=[['Teflón',2.08,0.0004,'10 GHz'],['Pyrex',4.82,0.0054,'3 GHz'],['Cerámica',6.4,0.0003,'3 GHz'],['Alúmina',9.8,0.0003,'10 GHz'],['Arseniuro de galio',13,0.006,'10 GHz'],['Agua destilada',76.7,0.157,'3 GHz']];
mod({id:'dielectrico',tema:1,sec:'§3.2',title:'Materiales dieléctricos: polarización y pérdidas',is3d:true,
short:'Los dipolos de un dieléctrico se orientan con el campo: susceptibilidad, permitividad relativa y tangente de pérdidas de materiales reales.',
theory:TX`<p>Los dieléctricos son eléctricamente neutros y sus electrones están ligados a átomos o moléculas: no hay corriente de conducción, son <b>aislantes</b>. Microscópicamente son un continuo de dipolos. Pueden ser <b>no polares</b> (cargas compensadas, sin campo exterior) o <b>polares</b> (con momento dipolar permanente \(\vec p\ne0\), orientado al azar).</p>
<p>Un campo externo desplaza las cargas: es la <b>polarización</b>. Los no polares desarrollan dipolos inducidos y los polares orientan los suyos. El campo de los dipolos no se conoce, pero sí la polarización macroscópica, proporcional al campo total:</p>
<div class="eq">\[ \vec P=\varepsilon_0\chi_e\vec E,\qquad \vec D=\varepsilon_0\vec E+\vec P=\varepsilon_0(1+\chi_e)\vec E=\varepsilon_0\varepsilon_r\vec E=\varepsilon\vec E,\qquad \mu=\mu_0\mu_r \]</div>
<p>Un medio lineal, isótropo y homogéneo se trata igual que el vacío cambiando \(\varepsilon_0\) por \(\varepsilon\). La permitividad puede ser compleja, \(\varepsilon=\varepsilon'-j\varepsilon''\): la parte real mide la energía almacenada y la imaginaria las pérdidas por el rozamiento de los dipolos al reorientarse con el campo sinusoidal. Una conductividad no nula añade un segundo mecanismo de pérdidas:</p>
<div class="eq">\[ \nabla\times\vec H=j\omega\varepsilon\vec E+\sigma\vec E=j\omega\varepsilon'\left(1-j\,\frac{\omega\varepsilon''+\sigma}{\omega\varepsilon'}\right)\vec E \]</div>
<p>Como las dos pérdidas son indistinguibles se agrupan en la <b>tangente de pérdidas</b>; a frecuencias de microondas dominan las de desplazamiento:</p>
<div class="eq">\[ \tan\delta=\frac{\omega\varepsilon''+\sigma}{\omega\varepsilon'}=\frac{1}{Q}=\frac{\text{energía disipada por ciclo}}{\text{energía almacenada por ciclo}}\\ \varepsilon=\varepsilon'(1-j\tan\delta),\qquad \tan\delta\approx\frac{\varepsilon''}{\varepsilon'} \]</div>
<table class="tb"><tr><th>Material</th><th>Frecuencia</th><th>\(\varepsilon_r\)</th><th>\(\tan\delta\)</th></tr>${DIEL.map(([n,e,t,f])=>`<tr><td>${n}</td><td>${f}</td><td>${e}</td><td>${t}</td></tr>`).join('')}</table>`,
observe:['Con el campo apagado los dipolos polares apuntan al azar y la polarización media es nula.','En los polares la alineación nunca es completa: la agitación térmica compite con el campo.','Con pérdidas, D(t) va retrasado un ángulo δ respecto a E(t); en el agua destilada el retraso es visible a simple vista.'],
mount({stage,panel}){
  const S={E:0.6,pol:'polar',mat:0,t:0};
  const st=new Stage3D(stage,{scale:1.05,views:{'3d':['3D',-0.55,-0.32,1],front:['De frente',0,0,0]},label:'Dipolos en un dieléctrico'});
  const pt=new Plot2D(stage,{height:'170px',x:[0,4*PI],y:[-1.3,1.3],xt:'pi',xl:'ωt',title:'E(t) (azul) y D(t)/ε′ (naranja): el desfase δ son las pérdidas'});
  const ft=FTCard(stage,'Polarización');
  let sec=Sec(panel,'Campo y molécula');
  const sE=Slider(sec,{label:'Campo externo E',min:0,max:1,step:0.01,value:S.E,fmt:v=>v.toFixed(2),on:v=>S.E=v});
  Seg(sec,{opts:[['polar','polares'],['nopolar','no polares']],value:S.pol,on:v=>S.pol=v});
  sec=Sec(panel,'Material (tabla 6)');
  const sm=Seg(sec,{opts:DIEL.map((d,i)=>[String(i),d[0]]),value:'0',on:v=>S.mat=+v});
  const ex=Check(sec,' Exagerar el desfase ×50 para verlo',false,v=>S.ex=v);
  const pl=Player(sec,{label:'▶ Campo alterno'});
  const rd=Read(sec);Legend(sec,[['--re','carga + / campo E'],['--im','carga − / D'],['--hl','placas del condensador']]);
  // red de moléculas con orientaciones aleatorias fijas
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const M=[];for(let i=0;i<5;i++)for(let j=0;j<4;j++)for(let k=0;k<3;k++){const u=rnd()*2-1,a=rnd()*TAU,s=Math.sqrt(1-u*u);M.push({p:[-1.2+i*0.6,-0.75+j*0.5,-0.5+k*0.5],d:[s*Math.cos(a),u,s*Math.sin(a)]});}
  return {frame(dt){
    if(pl.playing)S.t+=dt*1.4;
    const [nm,er,td]=DIEL[S.mat];const chi=er-1;const Eac=pl.playing?S.E*Math.cos(S.t):S.E;
    st.begin(dt);
    // placas
    st.box(-1.5,-1,-.8,1.5,1,.8,[MAT.ptfe,MAT.vidrio,MAT.alumina,MAT.alumina,MAT.grafito,MAT.agua][S.mat],{a:.14,edge:alpha(COL.ink,.18)});
    for(const x0 of [-1.75,1.75]){st.box(x0-.05,-1.05,-.85,x0+.05,1.05,.85,MAT.cobre,{metal:1,a:x0<0?.42:1});
      for(let y=-0.8;y<=0.81;y+=0.4)st.text([x0+(x0<0?-0.12:0.12),y,0],(x0<0)===(Eac>=0)?'+':'−',(x0<0)===(Eac>=0)?COL.re:COL.im);}
    // flechas del campo externo
    for(let y=-0.9;y<=0.91;y+=0.6)for(let z=-0.6;z<=0.61;z+=0.6)arrow3(st,[-1.65,y,z],[-1.65+0.35*Eac*2+0.0001,y,z],alpha(COL.re,.35),1.2,6);
    // alineación media (Langevin aproximada) para polares; inducción para no polares
    const a=Math.abs(Eac)*4,Lg=a<1e-3?a/3:1/Math.tanh(a)-1/a;
    for(const m of M){let d,len;
      if(S.pol==='polar'){const tgt=[Math.sign(Eac||1),0,0];const k=Math.min(1,Lg*1.25);d=v3.unit(v3.add(v3.mul(m.d,1-k),v3.mul(tgt,k)));len=0.17;}
      else{d=[Math.sign(Eac||1),0,0];len=0.02+0.2*Math.abs(Eac);}
      const pp=v3.add(m.p,v3.mul(d,len)),pn=v3.sub(m.p,v3.mul(d,len));st.line(pn,pp,MAT.acero,3.4);st.dot(pp,7,COL.re);st.dot(pn,7,COL.im);}
    // gráfica temporal con desfase δ
    const del=Math.atan(td)*(S.ex?50:1);pt.begin();const e=[],dd=[];for(let u=0;u<=4*PI;u+=0.02){e.push([u,Math.cos(u)]);dd.push([u,Math.cos(u-del)]);}pt.curve(e,alpha(COL.re,.45),6);pt.curve(dd,COL.im,2);if(pl.playing)pt.vline(S.t%(4*PI),COL.ink,[4,3]);
    const P=chi*Math.abs(S.E);
    rd.set(`material: <span>${nm}</span><br>ε<sub>r</sub> = <span class="h">${er}</span> · χ<sub>e</sub> = ε<sub>r</sub> − 1 = <span>${fx(chi,2)}</span><br>tan δ = <span>${td}</span> → δ = <span>${(Math.atan(td)*180/PI).toFixed(3)}°</span><br>polarización media ${S.pol==='polar'?'⟨cos θ⟩ ≈ <span>'+Lg.toFixed(2)+'</span>':'inducida ∝ E'}`);
    ft.set(TX`\vec P=\varepsilon_0\chi_e\vec E=\varepsilon_0(${tnz(chi,2)})\vec E,\qquad \vec D=\varepsilon_0\varepsilon_r\vec E=${tnz(er,2)}\,\varepsilon_0\vec E`,TX`\varepsilon=\varepsilon_0\,${tnz(er,2)}\,(1-j\,${td}),\qquad Q=\frac{1}{\tan\delta}=${tnz(1/td,0)}`);
  }};
}});

// ---------- condiciones de contorno
mod({id:'contorno',tema:1,sec:'§4',title:'Condiciones de contorno entre dos medios',is3d:true,
short:'Qué componente del campo se conserva al cruzar una superficie: tangenciales de E y H, normales de D y B, y el caso del conductor perfecto.',
theory:TX`<p>Todo vector se descompone en una componente tangencial y otra normal a la superficie de separación, definida por su vector normal \(\hat n\). La tangencial es \(\hat n\times\vec A\) (se anula la parte paralela a \(\hat n\)) y la normal \(\hat n\cdot\vec A\). La superficie afecta de forma distinta a cada una.</p>
<h2>4.1 Interfaz entre medios generales</h2>
<p>Aplicando la forma integral de Gauss a un pequeño cilindro que atraviesa la superficie (con su altura \(h\to0\), la superficie lateral no cuenta) y la de Faraday y Ampère a un contorno rectangular infinitesimal:</p>
<div class="eq">\[ \begin{gathered}\hat n\cdot(\vec B_2-\vec B_1)=0,\qquad \hat n\cdot(\vec D_2-\vec D_1)=\rho_s,\\ \hat n\times(\vec E_2-\vec E_1)=0,\qquad \hat n\times(\vec H_2-\vec H_1)=\vec J_s\end{gathered} \]</div>
<h2>4.2 Entre dos dieléctricos</h2>
<p>Sin cargas ni corrientes superficiales, las componentes <b>tangenciales</b> de \(\vec E\) y \(\vec H\) y las <b>normales</b> de \(\vec D\) y \(\vec B\) son continuas:</p>
<div class="eq">\[ \begin{gathered}\hat n\times\vec E_2=\hat n\times\vec E_1,\qquad \hat n\times\vec H_2=\hat n\times\vec H_1,\\ \hat n\cdot\vec D_2=\hat n\cdot\vec D_1,\qquad \hat n\cdot\vec B_2=\hat n\cdot\vec B_1\end{gathered} \]</div>
<p>Como \(D_n=\varepsilon E_n\), la normal de \(\vec E\) salta: \(E_{n2}=\frac{\varepsilon_1}{\varepsilon_2}E_{n1}\), y el campo se «refracta»: \(\tan\theta_2/\tan\theta_1=\varepsilon_2/\varepsilon_1\).</p>
<h2>4.3 Entre un dieléctrico y un conductor perfecto</h2>
<p>Dentro del conductor los campos son nulos, así que en la superficie:</p>
<div class="eq">\[ \hat n\times\vec E=0,\qquad \hat n\times\vec H=\vec J_s,\qquad \hat n\cdot\vec D=\rho_s,\qquad \hat n\cdot\vec B=0 \]</div>
<p>El campo eléctrico llega <b>normal</b> a la superficie (si tuviera parte tangencial movería cargas) y su valor fija la densidad superficial de carga; el magnético llega <b>tangente</b> y lo sostiene una corriente superficial. Una componente normal de \(\vec B\) supondría polos magnéticos.</p>`,
observe:['Entre dieléctricos la componente tangencial (discontinua) es igual a ambos lados; la normal de E se reduce al pasar al medio de mayor ε.','Con ε₂ > ε₁ el campo se inclina más hacia la superficie en el medio 2.','En el conductor solo sobrevive la componente normal de E (que crea ρₛ) y la tangencial de H (que crea Jₛ).'],
mount({stage,panel}){
  const S={m:'diel',th:45,e1:1,e2:4,F:1};
  const st=new Stage3D(stage,{scale:1.05,views:{'3d':['3D',-0.5,-0.3,1],front:['De frente',0,0,0],side:['De canto',-PI/2,0,0]},label:'Condiciones de contorno'});
  const ft=FTCard(stage,'Condiciones en la superficie');
  let sec=Sec(panel,'Caso');
  Seg(sec,{opts:[['diel','E entre dieléctricos'],['mag','H entre medios magnéticos'],['condE','E sobre conductor'],['condH','H sobre conductor']],value:S.m,on:v=>{S.m=v;vis();}});
  sec=Sec(panel,'Campo en el medio 1');
  Slider(sec,{label:'Módulo',min:0.3,max:1.4,step:0.01,value:S.F,fmt:v=>v.toFixed(2),on:v=>S.F=v});
  Slider(sec,{label:'Ángulo con la normal θ₁',min:0,max:89,step:1,value:S.th,fmt:v=>v+'°',on:v=>S.th=v});
  sec=Sec(panel,'Medios');
  const s1=Slider(sec,{label:'ε₁ o μ₁ (relativa)',min:1,max:10,step:0.1,value:S.e1,fmt:v=>v.toFixed(1),on:v=>S.e1=v});
  const s2=Slider(sec,{label:'ε₂ o μ₂ (relativa)',min:1,max:10,step:0.1,value:S.e2,fmt:v=>v.toFixed(1),on:v=>S.e2=v});
  const sMe=Btns(sec,[['Aire → vidrio (4.8)',()=>{S.e1=1;S.e2=4.8;s1.set(1);s2.set(4.8);}],['Aire → alúmina (9.8)',()=>{S.e1=1;S.e2=9.8;s1.set(1);s2.set(9.8);}],['Teflón → aire',()=>{S.e1=2.1;S.e2=1;s1.set(2.1);s2.set(1);}]]);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','campo en el medio 1'],['--im','campo en el medio 2'],['--hl','ρₛ o Jₛ']]);
  function vis(){const c=S.m.startsWith('cond');s1.show(!c);s2.show(!c);sMe.hidden=c||S.m==='mag';}vis();
  return {frame(dt){
    st.begin(dt);const cond=S.m.startsWith('cond');
    // plano de separación x = 0 (normal n = +x, del medio 1 al 2)
    const pl=[[0,-1.3,-1.3],[0,1.3,-1.3],[0,1.3,1.3],[0,-1.3,1.3]];const c1=mixc(rgba(COL.bg),rgba(COL.re),.10+.03*S.e1),c2=mixc(rgba(COL.bg),rgba(S.m==='mag'?COL.im:COL.hl),.12+.05*S.e2);
    st.box(-1.7,-1.15,-1,0,1.15,1,cond?rgba(MAT.vidrio):c1,{a:cond?.08:.2,edge:alpha(COL.ink,.2)});if(cond)st.box(0,-1.15,-1,.9,1.15,1,MAT.acero,{metal:1});else st.box(0,-1.15,-1,1.7,1.15,1,c2,{a:.32,edge:alpha(COL.ink,.2)});
    st.text([-1,1.36,0],cond?'aire':'medio 1',COL.ink);st.text([cond?.5:1,1.36,0],cond?'conductor perfecto':'medio 2',COL.ink);arrow3(st,[0,0,0],[0.55,0,0],alpha(COL.ink,.7),1.4,7);st.text([0.68,0.08,0],'n̂',COL.ink);
    const th=S.th*PI/180,F=S.F;
    // campo 1 apunta hacia la superficie desde el medio 1: componentes normal (x) y tangencial (y)
    const n1=F*Math.cos(th),t1=F*Math.sin(th);let n2,t2,txt,ok;
    if(S.m==='diel'||S.m==='mag'){n2=n1*S.e1/S.e2;t2=t1;}
    else if(S.m==='condE'){n2=0;t2=0;}else{n2=0;t2=0;}
    let E1=[n1,t1,0];if(S.m==='condE')E1=[n1,0,0];if(S.m==='condH')E1=[0,t1,0];
    const o1=v3.sub([0,0,0],E1);arrow3(st,o1,[0,0,0],COL.re,3,10);st.line(o1,[o1[0],0,0],alpha(COL.re,.4),1,[4,3]);st.line([o1[0],0,0],[0,0,0],alpha(COL.re,.4),1,[4,3]);
    if(!cond){arrow3(st,[0,0,0],[n2,t2,0],COL.im,3,10);st.line([n2,0,0],[n2,t2,0],alpha(COL.im,.4),1,[4,3]);}
    if(S.m==='condE'){for(let y=-1;y<=1.01;y+=0.5)for(let z=-1;z<=1.01;z+=0.5)st.dot([-0.05,y*.95,z*.85],6,COL.hl);}
    if(S.m==='condH'){for(let y=-0.8;y<=0.81;y+=0.8)arrow3(st,[-0.05,y,-0.85],[-0.05,y,0.85],COL.hl,3,10);st.text([-.1,0.95,-.7],'Jₛ',COL.ink);}
    const th2=Math.atan2(t2,n2)*180/PI;
    if(S.m==='diel'){pill.set('ok','Eₜ continua · Dₙ continua → Eₙ₂ = (ε₁/ε₂)Eₙ₁');rd.set(`E<sub>t1</sub> = E<sub>t2</sub> = <span>${t1.toFixed(3)}</span><br>E<sub>n1</sub> = <span>${n1.toFixed(3)}</span> → E<sub>n2</sub> = <span class="h">${n2.toFixed(3)}</span><br>θ₂ = <span>${th2.toFixed(1)}°</span> (tan θ₂ / tan θ₁ = ε₂/ε₁ = ${(S.e2/S.e1).toFixed(2)})`);
      ft.set(TX`\hat n\times\vec E_2=\hat n\times\vec E_1,\qquad \hat n\cdot\varepsilon_2\vec E_2=\hat n\cdot\varepsilon_1\vec E_1`,TX`E_{n2}=\frac{\varepsilon_1}{\varepsilon_2}E_{n1}=\frac{${tnz(S.e1,1)}}{${tnz(S.e2,1)}}\cdot${tnz(n1,3)}=${tnz(n2,3)},\qquad \theta_2=${tnz(th2,1)}^\circ`);}
    else if(S.m==='mag'){pill.set('ok','Hₜ continua · Bₙ continua → Hₙ₂ = (μ₁/μ₂)Hₙ₁');rd.set(`H<sub>t1</sub> = H<sub>t2</sub> = <span>${t1.toFixed(3)}</span><br>H<sub>n2</sub> = (μ₁/μ₂)H<sub>n1</sub> = <span class="h">${n2.toFixed(3)}</span><br>θ₂ = <span>${th2.toFixed(1)}°</span>`);
      ft.set(TX`\hat n\times\vec H_2=\hat n\times\vec H_1,\qquad \hat n\cdot\mu_2\vec H_2=\hat n\cdot\mu_1\vec H_1`,TX`H_{n2}=\frac{\mu_1}{\mu_2}H_{n1}=${tnz(n2,3)}`);}
    else if(S.m==='condE'){pill.set('info','Solo la componente normal: Eₜ = 0, ρₛ = ε₀Eₙ');rd.set(`la componente tangencial se anula en la superficie<br>E<sub>n</sub> = <span>${n1.toFixed(3)}</span> → ρ<sub>s</sub> = ε₀E<sub>n</sub><br>dentro del conductor E = 0`);
      ft.set(TX`\hat n\times\vec E=0,\qquad \hat n\cdot\vec D=\rho_s`,TX`\rho_s=\varepsilon_0E_n=${tnz(n1,3)}\,\varepsilon_0`);}
    else{pill.set('info','Solo la componente tangencial: Bₙ = 0, Jₛ = n̂ × H');rd.set(`la componente normal de B se anula<br>H<sub>t</sub> = <span>${t1.toFixed(3)}</span> → |J<sub>s</sub>| = H<sub>t</sub><br>dentro del conductor H = 0`);
      ft.set(TX`\hat n\times\vec H=\vec J_s,\qquad \hat n\cdot\vec B=0`,TX`|\vec J_s|=H_t=${tnz(t1,3)}\ \text{A/m}`);}
  }};
}});

// ---------- onda plana TEM
mod({id:'ondaplana',tema:1,sec:'§6',title:'La onda plana: E, H y k',is3d:true,
short:'Solución de onda plana en 3D: el campo eléctrico, el magnético y la dirección de propagación forman una tríada que avanza a la velocidad de fase.',
theory:TX`<p>En una región homogénea, isótropa, lineal y sin cargas, las ecuaciones de Maxwell fasoriales \(\nabla\times\vec E=-j\omega\mu\vec H\) y \(\nabla\times\vec H=j\omega\varepsilon\vec E\) se desacoplan aplicando el rotacional y \(\nabla\times\nabla\times\vec A=\nabla(\nabla\cdot\vec A)-\nabla^2\vec A\) con \(\nabla\cdot\vec E=0\): es la <b>ecuación de Helmholtz</b>.</p>
<div class="eq">\[ \nabla^2\vec E+\omega^2\mu\varepsilon\vec E=0,\qquad k=\beta=\omega\sqrt{\mu\varepsilon}\ \ [\text{rad/m}] \]</div>
<p>La <b>onda plana</b> varía solo en la dirección de propagación y es uniforme en el plano normal. Cualquier onda se puede construir superponiendo ondas planas. Con propagación en \(\hat z\) y campo en \(\hat x\):</p>
<div class="eq">\[ \begin{gathered}\vec E(z)=\hat x\left(E^+e^{-jkz}+E^-e^{jkz}\right)\\ \vec{\mathcal E}(z,t)=\hat x\left[E^+\cos(\omega t-kz)+E^-\cos(\omega t+kz)\right]\end{gathered} \]</div>
<p>El término \(E^+\) es la onda progresiva y \(E^-\) la regresiva (que aparecerá con las reflexiones). El campo magnético sale de Faraday y se relaciona con el eléctrico por la <b>impedancia de onda</b>, como la tensión y la corriente por la resistencia:</p>
<div class="eq">\[ \begin{gathered}H_y(z)=\frac{1}{\eta}\left(E^+e^{-jkz}-E^-e^{jkz}\right)\\ \eta=\frac{\omega\mu}{k}=\sqrt{\frac{\mu}{\varepsilon}},\qquad \eta_0=\sqrt{\frac{\mu_0}{\varepsilon_0}}\approx120\pi\approx377\ \Omega\end{gathered} \]</div>
<h2>6.2.1 Parámetros de la onda plana</h2>
<p>La velocidad de fase es la de un punto de fase constante (\(\omega t-kz=\text{cte}\)) y la longitud de onda, la distancia en la que la fase cambia \(2\pi\):</p>
<div class="eq">\[ v_p=\frac{dz}{dt}=\frac{\omega}{k}=\frac{1}{\sqrt{\mu\varepsilon}}=\frac{c}{\sqrt{\mu_r\varepsilon_r}},\qquad \lambda=\frac{2\pi}{k}=\frac{v_p}{f} \]</div>
<p>\(\vec E\), \(\vec H\) y \(\hat k\) son perpendiculares entre sí: es una onda <b>TEM</b> (transversal eléctrica y magnética). <b>Ejemplo 1</b>: a 1 GHz con \(\varepsilon_r=9\), \(\mu_r=4\): \(v_p=c/6=0.5\cdot10^8\) m/s, \(\lambda=5\) cm y \(\eta=\eta_0\sqrt{4/9}=251.3\ \Omega\). <b>Ejemplo 2</b>: a 600 MHz en el vacío, \(\lambda=0.5\) m y \(k_0=4\pi\) rad/m.</p>`,
observe:['E y H están en fase y oscilan en planos perpendiculares; los dos son perpendiculares a la dirección de avance.','Al aumentar εr o μr la onda se comprime: más longitudes de onda caben en el mismo tramo y la cresta avanza más despacio.','Con la onda regresiva el sentido de H se invierte respecto a E: la tríada sigue siendo a derechas pero con k hacia −z.'],
mount({stage,panel}){
  const S={f:1e9,er:1,mr:1,E0:1,dir:1,t:0,showH:true,L:3,fr:true};
  const st=new Stage3D(stage,{scale:0.95,views:{'3d':['3D',-0.62,-0.32,1],ex:['Plano xz (E)',0,0,0],top:['Plano yz (H)',0,-PI/2,0]},label:'Onda plana TEM'});
  const pz=new Plot2D(stage,{height:'170px',x:[0,3],y:[-1.2,1.2],xt:'num',xl:'z / λ₀',title:'E(z,t) (azul) y η·H(z,t) (naranja) a lo largo de z: en fase'});
  const ft=FTCard(stage,'Onda plana');
  let sec=Sec(panel,'Onda');
  const sf=Slider(sec,{label:'Frecuencia',min:6,max:11,step:0.01,value:Math.log10(S.f),fmt:v=>fu(10**v,'Hz'),on:v=>S.f=10**v});
  Slider(sec,{label:'Amplitud E₀',min:-3,max:4,step:0.01,value:0,fmt:v=>fu(10**v,'V/m'),on:v=>S.E0=10**v});
  const sL=Slider(sec,{label:'Tramo visible (en λ₀)',min:0.5,max:4,step:0.1,value:3,fmt:v=>v.toFixed(1)+' λ₀',on:v=>S.L=v});
  sec=Sec(panel,'Medio');
  const se=Slider(sec,{label:'εr',min:1,max:81,step:0.1,value:S.er,fmt:v=>v.toFixed(1),on:v=>S.er=v});
  const mt=(e,m=1)=>()=>{S.er=e;S.mr=m;se.set(e);sm.set(m);};
  const sm=Slider(sec,{label:'μr',min:1,max:8,step:0.1,value:S.mr,fmt:v=>v.toFixed(1),on:v=>S.mr=v});
  Btns(sec,[['Vacío',mt(1)],['Teflón 2.1',mt(2.1)],['FR-4 4.4',mt(4.4)],['Vidrio 4.8',mt(4.8)],['Agua 77',mt(77)]]);
  sec=Sec(panel,'Representación');
  const sd=Seg(sec,{opts:[['1','progresiva (+z)'],['-1','regresiva (−z)']],value:'1',on:v=>S.dir=+v});
  Check(sec,' Campo magnético H',true,v=>S.showH=v);Check(sec,' Frentes de onda',true,v=>S.fr=v);
  sec=Sec(panel,'Ejemplos de los apuntes');
  Btns(sec,[['Ejemplo 1 (1 GHz, εr 9, μr 4)',()=>{S.f=1e9;S.er=9;S.mr=4;sf.set(9);se.set(9);sm.set(4);}],['Ejemplo 2 (600 MHz, vacío)',()=>{S.f=6e8;S.er=1;S.mr=1;sf.set(Math.log10(6e8));se.set(1);sm.set(1);}]]);
  const pl=Player(sec,{label:'▶ Propagar'});pl.set(true);
  const rd=Read(sec);Legend(sec,[['--re','campo E (en x)'],['--im','campo H (en y)'],['--hl','dirección k']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.45;
    const n=Math.sqrt(S.er*S.mr),lam0=C0/S.f,lam=lam0/n,vp=C0/n,eta=ETA0*Math.sqrt(S.mr/S.er),k=TAU/lam;
    pz.o.x=[0,S.L];st.begin(dt);const L=S.L,X=u=>-2.4+4.8*u/L;// u = z/λ0
    if(n>1.01)st.box(-2.4,-1.15,-.95,2.4,1.15,.95,mixc(rgba(COL.bg),rgba(MAT.agua),Math.min(.9,.15+n/9)),{a:.13,edge:alpha(COL.ink,.18)});
    // ejes: mundo x = z física, y = x física (E), z = y física (H)
    arrow3(st,[-2.6,0,0],[2.75,0,0],alpha(COL.ink,.6),1.3,8);st.text([2.92,0,0],'z',COL.ink);arrow3(st,[-2.4,0,0],[-2.4,1.25,0],alpha(COL.ink,.45),1,6);st.text([-2.4,1.38,0],'x',COL.ink);arrow3(st,[-2.4,0,0],[-2.4,0,1.15],alpha(COL.ink,.45),1,6);st.text([-2.4,0,1.3],'y',COL.ink);
    const pe=[],ph=[],bs=[],N=Math.round(clamp(26*L*n,120,620));const vs=Math.max(4,Math.round(N/34));
    for(let i=0;i<=N;i++){const u=L*i/N,ph0=S.t-S.dir*TAU*u*n;const e=Math.cos(ph0)*0.95,hv=S.dir*Math.cos(ph0)*0.75;pe.push([X(u),e,0]);ph.push([X(u),0,hv]);bs.push([X(u),0,0]);
      if(i%vs===0){if(Math.abs(e)>.08)st.arrow([X(u),0,0],[X(u),e,0],alpha(COL.re,.75),1.5,7);if(S.showH&&Math.abs(hv)>.08)st.arrow([X(u),0,0],[X(u),0,hv],alpha(COL.im,.7),1.4,6);}}
    wave3(st,pe,bs,COL.re,3,.16);if(S.showH)wave3(st,ph,bs,COL.im,2.7,.16);
    if(S.fr&&n*L<9)for(let m=-1;m<=n*L+1;m++){let u=(m+S.dir*S.t/TAU)/n;u=((u%((Math.ceil(n*L)+1)/n))+(Math.ceil(n*L)+1)/n)%((Math.ceil(n*L)+1)/n);if(u>L)continue;const x=X(u);st.quad([x,-1,-.85],[x,1,-.85],[x,1,.85],[x,-1,.85],COL.hl,{a:.07,flat:true},[1,0,0]);}
    // tríada en el origen visible
    const o=[S.dir>0?2.1:-2.1,0,0];const e0=Math.cos(S.t-S.dir*TAU*n*(S.dir>0?L*(2.1+2.4)/4.8:L*(-2.1+2.4)/4.8));
    arrow3(st,o,v3.add(o,[S.dir*0.6,0,0]),COL.hl,3,10);st.text(v3.add(o,[S.dir*0.75,0.1,0]),'k',COL.ink);
    // marca de una cresta (punto de fase constante)
    let uc=((S.t/(TAU*n))%(1/n)+1/n)%(1/n);if(S.dir<0)uc=L-uc;if(uc<=L)st.dot([X(uc),0.95,0],8,COL.hl);
    pz.begin();const a=[],b=[];for(let u=0;u<=L;u+=0.005){const ph0=S.t-S.dir*TAU*u*n;a.push([u,Math.cos(ph0)]);b.push([u,S.dir*Math.cos(ph0)]);}pz.curve(a,alpha(COL.re,.45),6);pz.curve(b,COL.im,2);for(let m=1;m*1/n<=L;m++)pz.vline(m/n,alpha(COL.mu,.4),[3,3]);
    rd.set(`n = √(εr μr) = <span>${n.toFixed(3)}</span><br>v<sub>p</sub> = c/n = <span class="h">${fsci(vp,3)} m/s</span><br>λ = <span class="h">${fu(lam,'m')}</span> (λ₀ = ${fu(lam0,'m')})<br>k = <span>${fsci(k,3)} rad/m</span> · η = <span class="h">${eta.toFixed(1)} Ω</span><br>H₀ = E₀/η = <span>${fu(S.E0/eta,'A/m')}</span> · densidad de potencia = <span>${fu(S.E0**2/(2*eta),'W/m²')}</span>`);
    ft.set(TX`\vec E(z)=\hat xE_0e^{${S.dir>0?'-':''}jkz},\quad \vec H(z)=${S.dir>0?'':'-'}\hat y\frac{E_0}{\eta}e^{${S.dir>0?'-':''}jkz}`,TX`k=\frac{2\pi f\sqrt{\varepsilon_r\mu_r}}{c}=${tsci(k,3)}\ \tfrac{\text{rad}}{\text{m}},\ \ \lambda=${tsci(lam,3)}\ \text{m},\ \ \eta=377\sqrt{\tfrac{${tnz(S.mr,1)}}{${tnz(S.er,1)}}}=${tnz(eta,1)}\ \Omega`);
  }};
}});

// ---------- efecto Doppler
mod({id:'doppler',tema:1,sec:'§6.1',title:'Efecto Doppler',is3d:false,
short:'Un receptor que se mueve respecto a la estación base ve cambiar la frecuencia: los frentes de onda le llegan más deprisa o más despacio.',
theory:TX`<p>Un terminal móvil recibe una onda plana de su estación base, polarizada en \(\hat x\) y que viaja en \(\hat z\): \(\vec E(z)=\hat xE_0e^{-jk_0z}\). Su valor instantáneo es \(\hat xE_0\cos\Theta(t)\) con la <b>fase instantánea</b> \(\Theta(t)=\omega_0t-k_0z\), y la <b>frecuencia instantánea</b> es su derivada:</p>
<div class="eq">\[ f_i(t)=\frac{1}{2\pi}\frac{d\Theta(t)}{dt}=\frac{1}{2\pi}\left(\omega_0-k_0\frac{dz}{dt}\right) \]</div>
<p>Si el receptor está en reposo, \(dz/dt=0\) y ve la frecuencia emitida, \(f_i=f_0\). Si se mueve, \(z\) depende del tiempo con \(dz/dt=\pm v\):</p>
<div class="eq">\[ f_i=f_0\mp\frac{k_0v}{2\pi}=f_0\mp\frac{v}{\lambda_0},\qquad f_d=\frac{v}{\lambda_0}=f_0\frac{v}{c} \]</div>
<p>Si se <b>aleja</b> del emisor (\(dz/dt=+v\), en el sentido de propagación) ve una frecuencia <b>menor</b>, \(f_0-v/\lambda_0\); si se <b>acerca</b> (\(dz/dt=-v\)), <b>mayor</b>, \(f_0+v/\lambda_0\). Solo importa la velocidad relativa. Este desplazamiento es la <b>frecuencia Doppler</b>.</p>
<div class="def"><b>Precisión.</b> En el texto de los apuntes se dice lo contrario (que al acercarse se ve una frecuencia inferior), pero la propia fórmula \(f_i=\frac{1}{2\pi}(\omega_0-k_0\,dz/dt)\) da una frecuencia mayor al acercarse: al ir al encuentro de los frentes de onda, el receptor los cruza más a menudo.</div>`,
observe:['Acercándose, los frentes de onda se cruzan más a menudo: la señal recibida tiene el periodo más corto.','Para un coche a 120 km/h con una portadora de 2 GHz el desplazamiento es de solo 222 Hz: hay que exagerar v/c para verlo.','La frecuencia Doppler crece con la frecuencia de la portadora: en 5G mmWave es mucho mayor que en 2G.'],
mount({stage,panel}){
  const S={f0:2e9,v:120,dir:1,ex:0.25,t:0};
  const pw=new Plot2D(stage,{height:'220px',x:[0,10],y:[-1.5,1.5],xt:'num',xl:'z (en λ, exagerado)',title:'Frentes de onda (vista lateral) y receptor en movimiento'});
  const ps=new Plot2D(stage,{height:'180px',x:[0,4],y:[-1.3,1.3],xt:'num',xl:'t (periodos de la portadora)',title:'Señal emitida (gris) y recibida (azul)'});
  const ft=FTCard(stage,'Frecuencia Doppler');
  let sec=Sec(panel,'Valores reales');
  const sf=Slider(sec,{label:'Frecuencia f₀',min:8,max:11,step:0.01,value:Math.log10(S.f0),fmt:v=>fu(10**v,'Hz'),on:v=>S.f0=10**v});
  const sv=Slider(sec,{label:'Velocidad del receptor',min:0,max:1000,step:1,value:S.v,fmt:v=>v+' km/h',on:v=>S.v=v});
  const sd=Seg(sec,{opts:[['1','se aleja'],['-1','se acerca']],value:'1',on:v=>S.dir=+v});
  Btns(sec,[['Coche 120 km/h · 2 GHz',()=>{S.f0=2e9;S.v=120;sf.set(Math.log10(2e9));sv.set(120);}],['Tren 300 km/h · 3.5 GHz',()=>{S.f0=3.5e9;S.v=300;sf.set(Math.log10(3.5e9));sv.set(300);}],['Avión 900 km/h · 1 GHz',()=>{S.f0=1e9;S.v=900;sf.set(9);sv.set(900);}]]);
  sec=Sec(panel,'Visualización');
  Slider(sec,{label:'v/c exagerada (solo para el dibujo)',min:0,max:0.5,step:0.01,value:S.ex,fmt:v=>v.toFixed(2),on:v=>S.ex=v});
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const rd=Read(sec);
  return {frame(dt){
    if(pl.playing)S.t+=dt*0.6;
    const v=S.v/3.6,lam0=C0/S.f0,fd=v/lam0,fobs=S.f0-S.dir*fd;
    // dibujo exagerado: ondas a velocidad 1 λ/periodo, receptor a ex·c
    const T=S.t,zr=((5+S.dir*S.ex*T*4)%10+10)%10;
    pw.begin();const x=pw.ctx;
    for(let k=-1;k<12;k++){const z=((T*4%1)+k);if(z<0||z>10)continue;pw.vline(z,alpha(COL.re,.55),null,2);}
    const a=[];for(let z=0;z<=10;z+=0.02)a.push([z,Math.cos(TAU*(z-T*4))*0.8]);pw.curve(a,alpha(COL.re,.35),1.2);
    x.fillStyle=COL.mu;pw.label(0.15,1.3,'estación base →',COL.ink);
    pw.dot(zr,0,COL.im,8);const arr=S.dir*0.9*Math.max(0.15,S.ex*2);x.strokeStyle=COL.im;x.lineWidth=2.4;x.beginPath();x.moveTo(pw.X(zr),pw.Y(-0.6));x.lineTo(pw.X(zr+arr),pw.Y(-0.6));x.stroke();pw.label(zr,-1.0,S.dir>0?'se aleja':'se acerca',COL.ink,'center');
    // señal recibida (exagerada) frente a emitida
    ps.begin();const e=[],r=[];const fr=1-S.dir*S.ex;for(let u=0;u<=4;u+=0.005){e.push([u,Math.cos(TAU*u)]);r.push([u,Math.cos(TAU*u*fr)]);}ps.curve(e,alpha(COL.mu,.7),1.3,[5,3]);ps.curve(r,COL.re,2.2);
    rd.set(`λ₀ = <span>${fu(lam0,'m')}</span> · v = <span>${(v).toFixed(2)} m/s</span><br>f<sub>d</sub> = v/λ₀ = <span class="h">${fu(fd,'Hz')}</span><br>f recibida = <span class="h">${(fobs/1e9).toFixed(9)} GHz</span><br>(dibujo: factor ${fr.toFixed(2)} sobre f₀)`);
    ft.set(TX`f_i=\frac{1}{2\pi}\left(\omega_0-k_0\frac{dz}{dt}\right)=f_0${S.dir>0?'-':'+'}\frac{v}{\lambda_0}`,TX`f_d=\frac{${tnz(v,2)}\ \text{m/s}}{${tsci(lam0,3)}\ \text{m}}=${tnz(fd,1)}\ \text{Hz}`);
  }};
}});

// ---------- medios con pérdidas
const LOSSY=[['Teflón (10 GHz)',2.08,0,0.0004,1e10],['Pyrex (3 GHz)',4.82,0,0.0054,3e9],['Agua destilada (3 GHz)',76.7,0,0.157,3e9],['Agua de mar (1 MHz)',81,4,0,1e6],['Agua de mar (1 GHz)',81,4,0,1e9],['Tierra seca (10 MHz)',4,1e-3,0,1e7]];
mod({id:'perdidas',tema:1,sec:'§7',title:'Ondas planas en medios con pérdidas',is3d:true,
short:'La constante de propagación compleja γ = α + jβ: la onda avanza y a la vez se atenúa exponencialmente. Agua de mar, nieve, teflón.',
theory:TX`<p>Un dieléctrico con un poco de conducción (\(\sigma\) finita) tiene permitividad compleja \(\varepsilon\left(1-j\frac{\sigma}{\omega\varepsilon}\right)\) y la ecuación de onda pasa a ser</p>
<div class="eq">\[ \frac{\partial^2\vec E(z)}{\partial z^2}+\tilde\beta^2\vec E(z)=0,\qquad \tilde\beta=\omega\sqrt{\mu\varepsilon}\sqrt{1-j\frac{\sigma}{\omega\varepsilon}} \]</div>
<p>Con pocas pérdidas (\(\sigma/\omega\varepsilon\ll1\)) se aproxima \(\sqrt{1-x}\approx1-x/2\) y aparece la <b>constante de propagación compleja</b>:</p>
<div class="eq">\[ \tilde\beta\approx\beta-j\frac{\sigma}{2}\sqrt{\frac{\mu}{\varepsilon}},\qquad \gamma=j\tilde\beta=\alpha+j\beta,\qquad \alpha=\frac{\sigma}{2}\sqrt{\frac{\mu}{\varepsilon}}=\frac{\beta\tan\delta}{2} \]</div>
<div class="eq">\[ E_x(z)=E^+e^{-\gamma z}=E^+e^{-\alpha z}e^{-j\beta z},\qquad \vec{\mathcal E}(z,t)=\hat xE^+e^{-\alpha z}\cos(\omega t-\beta z) \]</div>
<p>La onda viaja con \(v_p=\omega/\beta\) y \(\lambda=2\pi/\beta\), pero amortiguada por \(e^{-\alpha z}\) [Np/m; en dB/m, \(8.686\,\alpha\)]. Incluyendo también las pérdidas por desplazamiento, \(\tilde\beta=\omega\sqrt{\mu\varepsilon}\sqrt{1-j\tan\delta}\), y la impedancia de onda es compleja: \(\eta=j\omega\mu/\gamma\), con \(\vec E\) y \(\vec H\) desfasados.</p>
<p>A igualdad de material, las ondas de alta frecuencia se atenúan más. Por eso el agua de mar impide las comunicaciones submarinas de alta frecuencia y los submarinos usan sonar en vez de radar. El laboratorio calcula \(\gamma\) de forma exacta (sin la aproximación de bajas pérdidas).</p>`,
observe:['Teflón a 10 GHz: la onda casi no se atenúa en decenas de longitudes de onda.','Agua de mar: a 1 MHz la onda penetra decenas de centímetros; a 1 GHz, menos de un centímetro.','Con muchas pérdidas η se vuelve compleja: H se retrasa respecto a E (hasta 45° en un buen conductor).'],
mount({stage,panel}){
  const S={f:3e9,er:76.7,sig:0,td:0.157,t:0,mat:2};
  const st=new Stage3D(stage,{scale:0.95,views:{'3d':['3D',-0.62,-0.3,1],front:['De frente',0,0,0]},label:'Onda atenuada'});
  const pa=new Plot2D(stage,{height:'180px',x:[0,6],y:[-1.15,1.15],xt:'num',xl:'z / λ',title:'E(z,t) y envolvente ±e^{−αz}'});
  const ft=FTCard(stage,'Constante de propagación');
  let sec=Sec(panel,'Material');
  const sMat=Seg(sec,{opts:LOSSY.map((m,i)=>[String(i),m[0]]),value:'2',on:v=>{const m=LOSSY[+v];S.er=m[1];S.sig=m[2];S.td=m[3];S.f=m[4];se.set(S.er);ss.set(S.sig>0?Math.log10(S.sig):-8);st2.set(S.td);sf.set(Math.log10(S.f));}});
  sec=Sec(panel,'Parámetros');
  const sf=Slider(sec,{label:'Frecuencia',min:5,max:11,step:0.01,value:Math.log10(S.f),fmt:v=>fu(10**v,'Hz'),on:v=>S.f=10**v});
  const se=Slider(sec,{label:'εr',min:1,max:90,step:0.1,value:S.er,fmt:v=>v.toFixed(1),on:v=>S.er=v});
  const ss=Slider(sec,{label:'Conductividad σ',min:-8,max:2,step:0.01,value:-8,fmt:v=>v<=-7.99?'0':fsci(10**v,2)+' S/m',on:v=>S.sig=v<=-7.99?0:10**v});
  const st2=Slider(sec,{label:'tan δ del material',min:0,max:0.5,step:0.0001,value:S.td,fmt:v=>v.toFixed(4),on:v=>S.td=v});
  const pl=Player(sec,{label:'▶ Propagar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.4;
    const M=medio(S.f,S.er,1,S.sig,S.td),lam=TAU/M.b,al=M.a,ang=cx.arg(M.eta);
    const L=6,aN=al*lam;// atenuación por longitud de onda (Np)
    st.begin(dt);const X=u=>-2.4+4.8*u/L;
    axisZ(st,-2.6,2.75);const bs=[];const mc=[MAT.ptfe,MAT.vidrio,MAT.agua,MAT.agua,MAT.agua,MAT.tierra][sMat.v]||MAT.agua;
    st.box(-2.4,-1.1,-.95,2.4,1.1,.95,mc,{a:.16,edge:alpha(COL.ink,.2)});
    for(let i=0;i<24;i++){const u=L*i/24,q=Math.exp(-2*aN*u);if(q>.02)st.quad([X(u),-1.1,-.95],[X(u+L/24),-1.1,-.95],[X(u+L/24),-1.1,.95],[X(u),-1.1,.95],COL.re,{a:.5*q,flat:true},[0,1,0]);}
    {const ud=1/aN;if(ud<L){const x=X(ud);st.quad([x,-1.1,-.95],[x,1.1,-.95],[x,1.1,.95],[x,-1.1,.95],COL.hl,{a:.16,flat:true},[1,0,0]);st.text([x,1.28,0],'1/α: 37 %',COL.ink);}}
    const pe=[],ph=[],en=[],en2=[],env=[];
    for(let i=0;i<=240;i++){const u=L*i/240,amp=Math.exp(-aN*u),ph0=S.t-TAU*u;pe.push([X(u),amp*Math.cos(ph0),0]);ph.push([X(u),0,0.75*amp*Math.cos(ph0-ang)]);en.push([X(u),amp,0]);en2.push([X(u),-amp,0]);bs.push([X(u),0,0]);}
    st.poly(en,alpha(COL.re,.35),1,[4,3]);st.poly(en2,alpha(COL.re,.35),1,[4,3]);wave3(st,pe,bs,COL.re,3,.2);wave3(st,ph,bs,COL.im,2.6,.16);
    pa.begin();const a=[],e1=[],e2=[];for(let u=0;u<=L;u+=0.01){const amp=Math.exp(-aN*u);a.push([u,amp*Math.cos(S.t-TAU*u)]);e1.push([u,amp]);e2.push([u,-amp]);}pa.fill(e1,alpha(COL.re,.06));pa.curve(e1,alpha(COL.re,.5),1.2,[4,3]);pa.curve(e2,alpha(COL.re,.5),1.2,[4,3]);pa.curve(a,COL.re,2);
    const regime=M.tl<0.1?'dieléctrico de bajas pérdidas':M.tl<10?'pérdidas intermedias':'buen conductor';
    pill.set(M.tl<0.1?'ok':M.tl<10?'info':'no','tan δ total = '+fsci(M.tl,3)+' → '+regime);
    rd.set(`α = <span class="h">${fsci(al,3)} Np/m</span> = ${fsci(8.686*al,3)} dB/m<br>β = <span>${fsci(M.b,3)} rad/m</span> · λ = <span>${fu(lam,'m')}</span><br>profundidad 1/α = <span class="h">${fu(1/al,'m')}</span><br>η = <span>${cx.abs(M.eta).toFixed(2)}∠${(ang*180/PI).toFixed(1)}° Ω</span>`);
    ft.set(TX`\gamma=j\omega\sqrt{\mu\varepsilon}\sqrt{1-j\tan\delta},\quad \tan\delta=\tan\delta_m+\frac{\sigma}{\omega\varepsilon}=${tsci(M.tl,3)}`,TX`\gamma=${tsci(al,3)}+j\,${tsci(M.b,3)}\ \text{m}^{-1},\quad \eta=${tnz(cx.abs(M.eta),2)}\,e^{j${tnz(ang*180/PI,1)}^\circ}\ \Omega`);
  }};
}});

// ---------- conductor y efecto pelicular
const METALS=[['Cobre',5.7e7,'--re'],['Oro',4.1e7,'--hl'],['Aluminio',3.5e7,'--im'],['Grafito',3e4,'--c3'],['Agua de mar',4,'--mu']];
mod({id:'pelicular',tema:1,sec:'§8',title:'Conductores de conductividad finita: efecto pelicular',is3d:true,
short:'En un buen conductor la onda muere en unas pocas micras: profundidad de penetración δ, decaimiento del campo y la corriente agolpada en la superficie de un hilo.',
theory:TX`<p>El conductor perfecto no existe: los reales tienen conductividad alta pero finita. En un <b>buen conductor</b> la corriente de conducción domina sobre la de desplazamiento, \(\sigma\gg\omega\varepsilon\), y la constante de fase compleja se simplifica con \(\sqrt{-j}=e^{-j\pi/4}=(1-j)/\sqrt2\):</p>
<div class="eq">\[ \tilde\beta=\omega\sqrt{\mu\varepsilon}\sqrt{1-j\frac{\sigma}{\omega\varepsilon}}\approx\omega\sqrt{\mu\varepsilon}\sqrt{-j\frac{\sigma}{\omega\varepsilon}}=(1-j)\sqrt{\frac{\omega\mu\sigma}{2}} \]</div>
<div class="eq">\[ \begin{gathered}\vec E(z)=\hat xE^+e^{-z/\delta}e^{-jz/\delta},\qquad \vec{\mathcal E}(z,t)=\hat xE^+e^{-z/\delta}\cos\left(\omega t-\frac{z}{\delta}\right)\\ \delta=\frac1\alpha=\sqrt{\frac{2}{\omega\mu\sigma}}\end{gathered} \]</div>
<p>\(\delta\) es la <b>profundidad de penetración</b> (efecto pelicular): tras recorrer \(\delta\) el campo cae a \(e^{-1}\approx37\%\). Es inversamente proporcional a \(\sqrt f\): a más frecuencia, menos penetra la onda y más se concentra la corriente en la superficie. Para oro, plata, aluminio o cobre a 10 GHz, \(\delta\approx0.7\ \mu\)m.</p>
<p>Consecuencias: basta una capa fina de buen conductor para que una pieza se comporte como tal a alta frecuencia (no hace falta que todo el bloque sea de metal de calidad), y por la misma razón la capa de óxido del cobre degrada sus prestaciones frente al oro aunque el cobre conduzca mejor. En el límite \(\sigma\to\infty\), \(\delta\to0\): la onda no penetra nada y se recupera el conductor perfecto.</p>`,
observe:['Cobre: δ ≈ 66 µm a 1 MHz y ≈ 0.66 µm a 10 GHz; por cada factor 100 de frecuencia, δ se divide por 10.','En el hilo, a baja frecuencia la corriente es uniforme; cuando δ es mucho menor que el radio solo trabaja una corona exterior.','La fase del campo también gira dentro del conductor: avanza un radián por cada δ.'],
mount({stage,panel}){
  const S={lf:6,met:0,a:1,t:0,I:1,l:1};
  const st=new Stage3D(stage,{height:'min(46vh,380px)',scale:1.05,views:{'3d':['3D',-0.85,-0.3,1],front:['Sección',-PI/2,0,0]},label:'Corriente en un hilo'});
  const pd=new Plot2D(stage,{height:'220px',x:[1,12],y:[-9,2],xt:'num',xl:'log₁₀ f (Hz)',ydec:'m',title:'Profundidad de penetración δ'});
  const pe=new Plot2D(stage,{height:'170px',x:[0,5],y:[-1.1,1.1],xt:'num',xl:'z / δ',title:'Campo dentro del conductor: e^{−z/δ} cos(ωt − z/δ)'});
  const ft=FTCard(stage,'Efecto pelicular');
  let sec=Sec(panel,'Material y frecuencia');
  Seg(sec,{opts:METALS.map((m,i)=>[String(i),m[0]]),value:'0',on:v=>S.met=+v});
  const sf=Slider(sec,{label:'Frecuencia',min:1,max:12,step:0.01,value:S.lf,fmt:v=>fu(10**v,'Hz'),on:v=>S.lf=v});
  Btns(sec,[['50 Hz',()=>{S.lf=Math.log10(50);sf.set(S.lf);}],['1 MHz',()=>{S.lf=6;sf.set(6);}],['10 GHz',()=>{S.lf=10;sf.set(10);}]]);
  sec=Sec(panel,'Hilo');
  Slider(sec,{label:'Radio del hilo',min:0.05,max:10,step:0.01,value:1,fmt:v=>v.toFixed(2)+' mm',on:v=>S.a=v});
  Slider(sec,{label:'Longitud',min:0.1,max:100,step:0.1,value:1,fmt:v=>v.toFixed(1)+' m',on:v=>S.l=v});
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const rd=Read(sec);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.4;
    const f=10**S.lf,[nm,sig]=METALS[S.met],d=Math.sqrt(2/(TAU*f*MU0*sig)),Rs=1/(sig*d);
    pd.begin();for(const [n,s,c] of METALS){const q=[];for(let lf=1;lf<=12;lf+=0.05)q.push([lf,Math.log10(Math.sqrt(2/(TAU*10**lf*MU0*s)))]);const col=getComputedStyle(document.documentElement).getPropertyValue(c).trim();pd.curve(q,n===nm?col:alpha(col,.45),n===nm?2.6:1.3);if(n===nm||s<1e5)pd.label(11.95,Math.log10(Math.sqrt(2/(TAU*1e12*MU0*s)))+(n===nm&&s>1e5?-.45:.45),n,n===nm?COL.ink:alpha(COL.ink,.6),'right');}
    pd.vline(S.lf,COL.ink,[4,3]);pd.dot(S.lf,Math.log10(d),COL.ink,5);pd.hline(Math.log10(S.a*1e-3),alpha(COL.mu,.6),[2,3]);pd.label(1.1,Math.log10(S.a*1e-3)+.35,'radio del hilo',COL.mu);
    pe.begin();const a=[],e1=[],e2=[];for(let u=0;u<=5;u+=0.01){const A=Math.exp(-u);a.push([u,A*Math.cos(S.t-u)]);e1.push([u,A]);e2.push([u,-A]);}pe.fill(e1,alpha(COL.re,.07));pe.curve(e1,alpha(COL.re,.5),1.2,[4,3]);pe.curve(e2,alpha(COL.re,.5),1.2,[4,3]);pe.curve(a,COL.re,2.2);pe.vline(1,alpha(COL.ink,.6),[3,3]);pe.label(1.05,0.9,'z = δ: 37 %',COL.ink);
    // corriente en un hilo de radio 1 mm: J ∝ e^{-(a-r)/δ}
    const R=S.a*1e-3;
    {st.begin(dt);const Q=.95,cm=[MAT.cobre,MAT.oro,MAT.alu,MAT.grafito,MAT.agua][S.met],A=-2.1,B=2.1,cI=Math.cos(S.t),J=r=>Math.exp(-(1-r)*R/d);
     st.shell(A,B,0,Q,cm,{metal:S.met<3?1:.2,a0:.98*PI,a1:2.5*PI,ecol:cm});const hot=rgba(COL.re),base=mixc(rgba(COL.bg),rgba(cm),.55);
     const col=r=>mixc(base,hot,J(r));for(const t0 of [.98*PI,.5*PI])st.surf(1,24,(u,v)=>{const r=Q*v;const g=t0>2?-.012:.012;return [[A+(B-A)*u,r*Math.sin(t0)+g*Math.cos(t0),r*Math.cos(t0)-g*Math.sin(t0)],col(v)];},{tr:false,n:[0,Math.cos(t0),-Math.sin(t0)]});
     st.surf(44,24,(u,v)=>{const t=.98*PI+1.52*PI*u,r=Q*v;return [[A-.012,r*Math.sin(t),r*Math.cos(t)],col(v)];},{tr:false});
     for(let i=0;i<6;i++)for(const v of [.2,.45,.7,.93]){const j=J(v)*cI,x=A+.45+i*.66;if(Math.abs(j)>.05)st.arrow([x-.24*j,Q*v,-.05],[x+.24*j,Q*v,-.05],'#ffffff',3,10);}
     if(d<R){const q=Q*(1-d/R),c=[];for(let k=0;k<=60;k++){const t=.98*PI+1.52*PI*k/60;c.push([A-.03,q*Math.sin(t),q*Math.cos(t)]);}st.poly(c,'#ffffff',2,[4,3]);}
     st.text([A-.1,Q+.2,0],'radio '+S.a.toFixed(2)+' mm',COL.ink);}
    const Aeff=d<R?(PI*(R*R-(R-d)**2)):PI*R*R;
    rd.set(`δ = <span class="h">${fu(d,'m')}</span><br>resistencia superficial R<sub>s</sub> = 1/(σδ) = <span>${fsci(Rs,3)} Ω</span><br>corona útil del hilo ≈ <span>${(100*Aeff/(PI*R*R)).toFixed(1)} %</span> de la sección<br>resistencia del hilo: en continua <span>${fu(S.l/(sig*PI*R*R),'Ω')}</span>, a ${fu(f,'Hz')} <span class="h">${fu(S.l/(sig*Aeff),'Ω')}</span><br>σ ≫ ωε: ${sig/(TAU*f*EPS0)>100?'<span class="g">sí</span>':'<span class="h">no: la aproximación no vale</span>'}`);
    ft.set(TX`\delta=\sqrt{\frac{2}{\omega\mu_0\sigma}}=\sqrt{\frac{2}{2\pi\,${tsci(f,2)}\cdot4\pi10^{-7}\cdot${tsci(sig,2)}}}`,TX`\delta=${tsci(d,3)}\ \text{m}`);
  }};
}});

// ================= BLOQUE 1 · RADIACIÓN · laboratorios (2/2) =================
// base ortonormal (u, v) perpendicular a un vector unitario k
function perpBasis(k){const a=Math.abs(k[1])<0.9?[0,1,0]:[1,0,0];const u=v3.unit(v3.cross(a,k));const v=v3.cross(k,u);return [u,v];}
// vector complejo: [[re3],[im3]] → valor instantáneo con fase de reloj ph
const cvInst=(E,ph)=>v3.sub(v3.mul(E[0],Math.cos(ph)),v3.mul(E[1],Math.sin(ph)));
const cvDot=(k,E)=>[v3.dot(k,E[0]),v3.dot(k,E[1])];
const cplxTex=(re,im,d=3)=>{const r=Math.abs(re)<1e-9?0:re,i=Math.abs(im)<1e-9?0:im;if(!i)return tnz(r,d);if(!r)return (i<0?'-':'')+(Math.abs(i)===1?'':tnz(Math.abs(i),d))+'j';return '('+tnz(r,d)+(i<0?'-':'+')+(Math.abs(i)===1?'':tnz(Math.abs(i),d))+'j)';};

// ---------- propagación en una dirección arbitraria
const DIRSEJ={
  ej3:{lab:'Ejemplo 3',k:[0,0,1],E:[[1/Math.SQRT2,0,0],[-1/Math.SQRT2,Math.SQRT2,0]],txt:TX`\vec E=E_0\left[\hat x\,\tfrac{1-j}{\sqrt2}+\hat y\,j\sqrt2\right]e^{-jkz}`},
  ej4:{lab:'Ejemplo 4',k:[0,1/Math.SQRT2,1/Math.SQRT2],E:[[1,0,0],[0,-1,1]],txt:TX`\vec E=E_0(\hat x-j\hat y+j\hat z)\,e^{-j\sqrt8\pi(y+z)}`},
  ej5:{lab:'Ejemplo 5',k:[1/Math.sqrt(3),-1/Math.sqrt(3),1/Math.sqrt(3)],E:[[2,2,2],[-1,-1,0]],txt:TX`\vec E=E_0\big((2-j)\hat x+(2-j)\hat y+2\hat z\big)e^{-j\pi(x-y+z)}`}};
mod({id:'direccion',tema:1,sec:'§9',title:'Onda plana en una dirección cualquiera',is3d:true,
short:'Vector de onda k en cualquier dirección del espacio: frentes de onda planos, condición k·E = 0 y comprobación de los ejemplos 3, 4 y 5.',
theory:TX`<p>En general la onda no viaja por un eje. Con el vector de posición \(\vec r=(x,y,z)\) y el <b>vector de onda</b> \(\vec k=(k_x,k_y,k_z)=k\hat k\), la solución de onda plana es</p>
<div class="eq">\[ \vec E(\vec r)=\vec E_0\,e^{-j\vec k\cdot\vec r}=\hat e\,E_0\,e^{-j(k_xx+k_yy+k_zz)},\qquad |\vec k|=k=\omega\sqrt{\mu\varepsilon} \]</div>
<p>Los puntos de fase constante cumplen \(\vec k\cdot\vec r=\text{cte}\): son <b>planos perpendiculares a</b> \(\hat k\), separados \(\lambda=2\pi/k\). Para que sea solución de Maxwell, \(\nabla\cdot\vec E=-j\vec k\cdot\vec E=0\), de modo que el campo debe ser transversal:</p>
<div class="eq">\[ \hat k\cdot\vec E_0=0,\qquad \vec H(\vec r)=\frac{1}{\eta}\,\hat k\times\vec E(\vec r),\qquad \vec E(\vec r)=-\eta\,\hat k\times\vec H(\vec r) \]</div>
<p>Con amplitudes complejas, \(\vec E_0=\vec E_r+j\vec E_i\), la condición debe cumplirse para la parte real y la imaginaria a la vez.</p>
<ul><li><b>Ejemplo 3</b>: la suma de \(\hat yE_0e^{j\pi/4}e^{-jkz}\) y \((\hat x-\hat y)E_0e^{-j\pi/4}e^{-jkz}\) es \(E_0\left[\hat x\frac{1-j}{\sqrt2}+\hat y\,j\sqrt2\right]e^{-jkz}\), sin componente \(z\): sigue siendo una onda plana.</li>
<li><b>Ejemplo 4</b>: \(\vec k=\sqrt8\,\pi(0,1,1)\), \(k=4\pi\) rad/m, \(\lambda=0.5\) m, y \((1,-j,j)\cdot(0,1,1)=0\).</li>
<li><b>Ejemplo 5</b>: \(\vec k\cdot\vec E_0=(1,-1,1)\cdot(2-j,2-j,2)=2\ne0\): no es una onda plana.</li></ul>`,
observe:['Los frentes de onda (planos) avanzan en la dirección de k, separados una longitud de onda.','Con E complejo la punta del campo describe una elipse contenida en el frente de onda (ejemplo 3).','En el ejemplo 5 la flecha de E se sale del plano del frente de onda: k·E ≠ 0 y no es solución de Maxwell.'],
mount({stage,panel}){
  const S={th:55,ph:30,psi:0,ej:'libre',t:0};
  const st=new Stage3D(stage,{scale:1,views:{'3d':['3D',-0.6,-0.35,1],k:['Mirando a lo largo de k',0,0,0]},label:'Onda plana en dirección arbitraria'});
  const ft=FTCard(stage,'Condición de onda plana');
  let sec=Sec(panel,'Caso');
  const sg=Seg(sec,{opts:[['libre','dirección libre'],['ej3','Ejemplo 3'],['ej4','Ejemplo 4'],['ej5','Ejemplo 5']],value:S.ej,on:v=>{S.ej=v;vis();}});
  sec=Sec(panel,'Dirección de k');
  const s1=Slider(sec,{label:'θ (desde el eje z)',min:0,max:180,step:1,value:S.th,fmt:v=>v+'°',on:v=>S.th=v});
  const s2=Slider(sec,{label:'φ (desde el eje x)',min:0,max:360,step:1,value:S.ph,fmt:v=>v+'°',on:v=>S.ph=v});
  const s3=Slider(sec,{label:'Orientación de E en el frente',min:0,max:180,step:1,value:S.psi,fmt:v=>v+'°',on:v=>S.psi=v});
  const pl=Player(sec,{label:'▶ Propagar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','campo E'],['--im','campo H'],['--hl','vector k y frentes de onda']]);
  function vis(){const l=S.ej==='libre';s1.show(l);s2.show(l);s3.show(l);}vis();
  // mundo: x→x, y(físico)→ z(mundo)… usamos mundo = (x, z, y) para que z física apunte hacia arriba
  const W=p=>[p[0],p[2],p[1]];
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.4;
    let k,E;if(S.ej==='libre'){const th=S.th*PI/180,ph=S.ph*PI/180;k=[Math.sin(th)*Math.cos(ph),Math.sin(th)*Math.sin(ph),Math.cos(th)];const [u,v]=perpBasis(k);const ps=S.psi*PI/180;E=[v3.add(v3.mul(u,Math.cos(ps)),v3.mul(v,Math.sin(ps))),[0,0,0]];}
    else{k=DIRSEJ[S.ej].k;E=DIRSEJ[S.ej].E;}
    const nE=Math.sqrt(v3.dot(E[0],E[0])+v3.dot(E[1],E[1]));const En=[v3.mul(E[0],0.75/nE),v3.mul(E[1],0.75/nE)];
    st.begin(dt);axes3(st,1.5,['x','z','y']);
    // ejes en coordenadas físicas: dibujamos con W()
    const [u,v]=perpBasis(k);const lam=0.9;
    for(let m=-2;m<=2;m++){const s=m*lam+((S.t/TAU)%1)*lam;if(Math.abs(s)>2.1)continue;const c=v3.mul(k,s),q=[[1,1],[-1,1],[-1,-1],[1,-1],[1,1]].map(([a,b])=>W(v3.add(c,v3.add(v3.mul(u,a*0.85),v3.mul(v,b*0.85)))));st.poly(q,alpha(COL.hl,.55),1.2,null,alpha(COL.hl,.07));}
    arrow3(st,W(v3.mul(k,-2.2)),W(v3.mul(k,2.3)),COL.hl,4,13);st.text(W(v3.mul(k,2.5)),'k',COL.ink);
    // campo a lo largo de la recta de k
    const tip=[];for(let i=0;i<=120;i++){const s=-2+4*i/120,ph=S.t-TAU*s/lam,e=cvInst(En,ph),p=v3.add(v3.mul(k,s),e);tip.push(W(p));if(i%6===0){if(v3.len(e)>.08)st.arrow(W(v3.mul(k,s)),W(p),alpha(COL.re,.75),1.6,7);
      const hh=v3.mul(v3.cross(k,e),0.8);if(S.ej!=='ej5'&&v3.len(hh)>.08)st.arrow(W(v3.mul(k,s)),W(v3.add(v3.mul(k,s),hh)),alpha(COL.im,.7),1.4,6);}}
    st.poly(tip,COL.re,3);
    const e0=cvInst(En,S.t);arrow3(st,[0,0,0],W(e0),COL.re,3,10);
    const kd=cvDot(k,E),bad=Math.hypot(kd[0],kd[1])>1e-6;
    pill.set(bad?'no':'ok',bad?'k·E ≠ 0: no es onda plana':'k·E = 0: onda plana TEM');
    const kk=k.map(c=>tnz(c,3)).join(', ');
    rd.set(`k̂ = (<span>${kk}</span>)<br>k̂·E₀ = <span class="h">${cplxTex(kd[0],kd[1],3).replace(/[()]/g,'')} E₀</span>${S.ej==='ej4'?'<br>|k| = √8·π·√2 = <span>4π rad/m</span> → λ = <span>0.5 m</span>':''}${S.ej==='ej3'?'<br>sin componente z: transversal a ẑ':''}`);
    if(S.ej==='libre')ft.set(TX`\hat k=(${kk}),\quad \hat e=(${E[0].map(c=>tnz(c,3)).join(',')})`,TX`\hat k\cdot\hat e=${tnz(kd[0],3)}\ \Rightarrow\ \text{onda plana}`);
    else ft.set(DIRSEJ[S.ej].txt,TX`\hat k\cdot\vec E_0=${cplxTex(kd[0],kd[1],3).replace(/[()]/g,'')}\,E_0\ \Rightarrow\ ${bad?'\\text{no es onda plana}':'\\text{onda plana}'}`);
  }};
}});

// ---------- vector de Poynting
mod({id:'poynting',tema:1,sec:'§10',title:'Vector de Poynting: la potencia que transporta la onda',is3d:true,
short:'S = E × H apunta en la dirección de propagación y oscila al doble de frecuencia; su media es |E₀|²/2η. Sol, móvil y el ejemplo 6.',
theory:TX`<p>La radiación transporta energía: lo que interesa es la energía por unidad de tiempo y de área, la <b>densidad de flujo de potencia</b> [W/m²]. Su dirección y valor instantáneo los da el <b>vector de Poynting</b>:</p>
<div class="eq">\[ \vec{\mathcal S}(t)=\vec{\mathcal E}(t)\times\vec{\mathcal H}(t)\ \ [\text{W/m}^2] \]</div>
<p>Para la onda plana \(\vec{\mathcal E}=\hat xE_0\cos(\omega t-kz)\), \(\vec{\mathcal H}=\hat y\frac{E_0}{\eta}\cos(\omega t-kz)\):</p>
<div class="eq">\[ \vec{\mathcal S}(z,t)=\hat z\frac{E_0^2}{\eta}\cos^2(\omega t-kz)=\hat z\frac{E_0^2}{2\eta}\big[1+\cos(2\omega t-2kz)\big] \]</div>
<p>Oscila al <b>doble de frecuencia</b> entre 0 y \(E_0^2/\eta\), y siempre hacia \(+\hat z\). En la práctica interesa su valor medio en un periodo, que con fasores se calcula directamente:</p>
<div class="eq">\[ \vec S_{av}=\frac{1}{T}\int_0^T\vec{\mathcal S}\,dt=\frac12\mathrm{Re}\left[\vec E\times\vec H^*\right]=\hat k\,\frac{|E_0|^2}{2\eta} \]</div>
<p><b>Ejemplo 6</b>: a 3 GHz en el vacío con \(E_0=1\) V/m, \(k_0=20\pi\) rad/m, \(\vec E=\hat x\,e^{-j20\pi z}\), \(\vec H=\hat y\frac{1}{\eta_0}e^{-j20\pi z}\) y \(\vec S_{av}=\hat z\frac{1}{2\cdot120\pi}=1.33\) mW/m².</p>
<p>Si el medio tiene pérdidas, \(\eta=|\eta|e^{j\theta_\eta}\) y \(\vec H\) se retrasa \(\theta_\eta\): la media se reduce a \(\frac{E_0^2}{2|\eta|}\cos\theta_\eta\) y \(\mathcal S(t)\) llega a ser negativo durante parte del ciclo (energía que va y vuelve).</p>`,
observe:['S(t) nunca es negativo en un medio sin pérdidas: la onda solo empuja energía hacia delante.','La curva de S oscila al doble de frecuencia que E y H.','Con desfase entre E y H (pérdidas) aparecen tramos con S < 0 y la media cae con cos θη.'],
mount({stage,panel}){
  const S={E0:1,th:0,er:1,t:0,A:1};// A en m²
  const st=new Stage3D(stage,{scale:0.95,views:{'3d':['3D',-0.62,-0.32,1],side:['De lado',0,0,0]},label:'Vector de Poynting'});
  const pt=new Plot2D(stage,{height:'190px',x:[0,4*PI],y:[-1.2,1.2],xt:'pi',xl:'ωt',title:'En z = 0: E (azul), ηH (naranja) y S normalizado (turquesa) con su media'});
  const ft=FTCard(stage,'Densidad de potencia');
  let sec=Sec(panel,'Onda');
  const se=Slider(sec,{label:'Amplitud E₀',min:-3,max:4,step:0.01,value:0,fmt:v=>fu(10**v,'V/m'),on:v=>S.E0=10**v});
  const sr=Slider(sec,{label:'εr del medio',min:1,max:10,step:0.1,value:S.er,fmt:v=>v.toFixed(1),on:v=>S.er=v});
  Slider(sec,{label:'Área que recibe la onda',min:-4,max:1.3,step:0.01,value:0,fmt:v=>10**v<.0995?fx(1e4*10**v,1)+' cm²':fx(10**v,2)+' m²',on:v=>S.A=10**v});
  Slider(sec,{label:'Desfase de η (pérdidas)',min:0,max:45,step:1,value:S.th,fmt:v=>v+'°',on:v=>S.th=v});
  sec=Sec(panel,'Ejemplos');
  Btns(sec,[['Ejemplo 6 (1 V/m)',()=>{S.E0=1;S.er=1;se.set(0);sr.set(1);}],['Luz solar (1361 W/m²)',()=>{S.E0=Math.sqrt(2*ETA0*1361);S.er=1;se.set(Math.log10(S.E0));sr.set(1);}],['Límite ICNIRP 2 GHz (10 W/m²)',()=>{S.E0=Math.sqrt(2*ETA0*10);S.er=1;se.set(Math.log10(S.E0));sr.set(1);}]]);
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const rd=Read(sec);Legend(sec,[['--re','E'],['--im','H'],['--hl','S = E × H']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.3;
    const eta=ETA0/Math.sqrt(S.er),th=S.th*PI/180,Sav=S.E0**2/(2*eta)*Math.cos(th),Smax=S.E0**2/eta;
    st.begin(dt);const L=3,X=u=>-2.4+4.8*u/L;
    axisZ(st,-2.6,2.75);const bs=[];
    const pe=[],ph=[];
    for(let i=0;i<=150;i++){const u=L*i/150,p0=S.t-TAU*u;const e=Math.cos(p0),hv=Math.cos(p0-th);pe.push([X(u),0.95*e,0]);ph.push([X(u),0,0.8*hv]);bs.push([X(u),0,0]);
      if(i%10===0){const s=e*hv;for(const zz of [-.5,0,.5])if(Math.abs(s)>.03)arrow3(st,[X(u),-1.25,zz],[X(u)+0.42*s,-1.25,zz],COL.hl,3.4,10);}}
    wave3(st,pe,bs,COL.re,3,.16);wave3(st,ph,bs,COL.im,2.7,.16);
    {const x=2.4,sv=Math.max(0,Math.cos(S.t-TAU*L)*Math.cos(S.t-TAU*L-th));st.quad([x,-.7,-.7],[x,.7,-.7],[x,.7,.7],[x,-.7,.7],COL.hl,{a:.12+.5*sv,flat:true},[1,0,0]);st.poly([[x,-.7,-.7],[x,.7,-.7],[x,.7,.7],[x,-.7,.7],[x,-.7,-.7]],COL.hl,1.6);st.text([x,.9,0],'A',COL.ink);}st.text([-2.4,-1.5,0],'S(z,t)',COL.ink,'left');
    pt.begin();const a=[],b=[],c=[];for(let u=0;u<=4*PI;u+=0.02){const e=Math.cos(u),hv=Math.cos(u-th);a.push([u,e]);b.push([u,hv]);c.push([u,e*hv]);}
    pt.fill(c,alpha(COL.hl,.15));pt.curve(a,alpha(COL.re,.45),5);pt.curve(b,COL.im,1.8);pt.curve(c,COL.hl,2.6);pt.hline(Math.cos(th)/2,COL.hlt||COL.hl,[6,4],1.4);pt.label(4*PI-0.1,Math.cos(th)/2+0.13,'media',COL.ink,'right');pt.vline(S.t%(4*PI),COL.ink,[4,3]);
    rd.set(`η = <span>${eta.toFixed(1)}∠${S.th}° Ω</span><br>S<sub>av</sub> = E₀²cos θη / 2|η| = <span class="h">${fu(Sav,'W/m²')}</span><br>S máx = <span>${fu(Smax,'W/m²')}</span> · H₀ = E₀/|η| = <span>${fu(S.E0/eta,'A/m')}</span><br>potencia que atraviesa A = <span class="h">${fu(Sav*S.A,'W')}</span>`);
    ft.set(TX`\vec S_{av}=\tfrac12\mathrm{Re}[\vec E\times\vec H^*]=\hat z\frac{E_0^2}{2|\eta|}\cos\theta_\eta=\hat z\frac{(${tsci(S.E0,3)})^2}{2\cdot${tnz(eta,1)}}${S.th?TX`\cos ${S.th}^\circ`:''}`,TX`S_{av}=${tsci(Sav,3)}\ \text{W/m}^2`);
  }};
}});

// ---------- polarización
function polInfo(E1,E2,d){const S0=E1*E1+E2*E2,S1=E1*E1-E2*E2,S2=2*E1*E2*Math.cos(d),S3=2*E1*E2*Math.sin(d);
  const psi=0.5*Math.atan2(S2,S1),chi=0.5*Math.asin(clamp(S3/(S0||1),-1,1));const ar=Math.abs(Math.tan(chi))<1e-6?Infinity:1/Math.abs(Math.tan(chi));
  const lin=E1<1e-6||E2<1e-6||Math.abs(Math.sin(d))<1e-3,circ=!lin&&Math.abs(E1-E2)<1e-3*Math.max(E1,E2)&&Math.abs(Math.abs(d)-PI/2)<1e-3;
  return {psi,chi,ar,type:lin?'lineal':circ?'circular':'elíptica',sense:lin?'':(Math.sin(d)>0?'a izquierdas':'a derechas')};}
mod({id:'polarizacion',tema:1,sec:'§11',title:'Polarización: lineal, circular y elíptica',is3d:true,
short:'Dos componentes ortogonales con amplitudes y desfase: la punta del campo dibuja una recta, un círculo o una elipse. Sentido de giro, relación axial y polarizador.',
theory:TX`<p>La <b>polarización</b> es la figura que describe la punta del vector \(\vec{\mathcal E}\) en un plano transversal fijo a lo largo del tiempo. Toda onda plana se escribe como suma de dos componentes en una base ortonormal \(\hat e_1,\hat e_2\) con \(\hat e_1\times\hat e_2=\hat k\):</p>
<div class="eq">\[ \vec E(\vec r)=\left(E_1e^{j\phi_1}\hat e_1+E_2e^{j\phi_2}\hat e_2\right)e^{-j\vec k\cdot\vec r},\qquad \Delta\phi=\phi_2-\phi_1 \]</div>
<ul><li><b>Lineal</b>: \(\Delta\phi=0\) o \(\pi\) (o una componente nula). Dirección \(\arctan(E_2/E_1)\) respecto a \(\hat e_1\). <b>Ejemplo 7</b>: \((\hat x+\hat y)E_0e^{-jkz}\) es lineal a 45°.</li>
<li><b>Circular</b>: \(E_1=E_2\) y \(\Delta\phi=\pm\pi/2\). Con el convenio de los apuntes, \(E_0(\hat e_1-j\hat e_2)\) es circular <b>a derechas</b> (helicoidal positiva) y \(E_0(\hat e_1+j\hat e_2)\) <b>a izquierdas</b>.</li>
<li><b>Elíptica</b>: cualquier otro caso. El sentido de giro lo da el signo de \(\sin\Delta\phi\): negativo a derechas, positivo a izquierdas.</li></ul>
<p>La <b>relación axial</b> (eje mayor/eje menor) vale 1 en circular e \(\infty\) en lineal. <b>Ejemplo 8</b>: la onda a derechas con \(\vec{\mathcal E}(0,0)=\hat xE_0\) es \(E_0(\hat x-j\hat y)e^{-jkz}\); la de a izquierdas con \(\vec{\mathcal E}(0,0)=-\hat yE_0\) es \(E_0(-\hat y-j\hat x)e^{-jkz}\) (con \(\hat e_1=-\hat y\), \(\hat e_2=\hat x\)).</p>
<p>Un <b>polarizador</b> ideal deja pasar solo la componente según su eje \(\hat a\): la potencia transmitida es \(|\vec E\cdot\hat a|^2\). Con polarización lineal es la ley de Malus, \(\cos^2\theta\); con circular pasa siempre la mitad.</p>`,
observe:['En la vista «En el plano transversal» la punta recorre la elipse; el sentido de giro se ve con la flecha.','En el espacio, una onda circular dibuja una hélice: en un instante dado el campo gira con z.','Con un polarizador, la circular deja pasar siempre la mitad de la potencia, sea cual sea su ángulo.'],
mount({stage,panel}){
  const S={E1:1,E2:1,d:-PI/2,t:0,pol:false,pa:0};
  const st=new Stage3D(stage,{scale:0.95,views:{'3d':['3D',-0.75,-0.3,1],front:['En el plano transversal',-PI/2,0,0]},label:'Polarización de una onda plana'});
  const pe=new Plot2D(stage,{height:'250px',x:[-1.3,1.3],y:[-1.3,1.3],xt:'num',xl:'ê₁',title:'Plano transversal (k sale de la pantalla, hacia ti)',equal:true});pe.wrap.style.maxWidth='440px';pe.wrap.style.margin='0 auto 12px';
  const ft=FTCard(stage,'Análisis de la polarización');
  let sec=Sec(panel,'Componentes');
  const a1=Slider(sec,{label:'E₁ (según ê₁)',min:0,max:1,step:0.01,value:S.E1,fmt:v=>v.toFixed(2),on:v=>S.E1=v});
  const a2=Slider(sec,{label:'E₂ (según ê₂)',min:0,max:1,step:0.01,value:S.E2,fmt:v=>v.toFixed(2),on:v=>S.E2=v});
  const sd=Slider(sec,{label:'Desfase Δφ = φ₂ − φ₁',min:-PI,max:PI,step:PI/180,value:S.d,fmt:v=>Math.round(v*180/PI)+'°',on:v=>S.d=v});
  sec=Sec(panel,'Casos típicos');
  const go=(e1,e2,d)=>{S.E1=e1;S.E2=e2;S.d=d;a1.set(e1);a2.set(e2);sd.set(d);};
  Btns(sec,[['Lineal 45° (ej. 7)',()=>go(1,1,0)],['Circular derechas (ej. 8)',()=>go(1,1,-PI/2)],['Circular izquierdas',()=>go(1,1,PI/2)],['Elíptica',()=>go(1,0.5,PI/3)]]);
  sec=Sec(panel,'Polarizador');
  Check(sec,' Colocar un polarizador',false,v=>{S.pol=v;spa.show(v);});
  const spa=Slider(sec,{label:'Eje del polarizador',min:0,max:180,step:1,value:0,fmt:v=>v+'°',on:v=>S.pa=v*PI/180});spa.show(false);
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','campo E'],['--hl','trayectoria de la punta']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.35;
    const I=polInfo(S.E1,S.E2,S.d),f=(ph)=>[S.E1*Math.cos(ph),S.E2*Math.cos(ph+S.d)];
    st.begin(dt);const L=3,X=u=>-2.2+4.4*u/L;
    axisZ(st,-2.5,S.pol?3.1:2.7,'k');
    st.text([-2.2,1.25,0],'ê₂',COL.mu);st.text([-2.2,0,1.25],'ê₁',COL.mu);
    const tip=[],bs=[];for(let i=0;i<=200;i++){const u=L*i/200,[a,b]=f(S.t-TAU*u);tip.push([X(u),b,a]);bs.push([X(u),0,0]);if(i%10===0)st.arrow([X(u),0,0],[X(u),b,a],alpha(COL.re,.65),1.5,7);}
    st.ribbon(bs,tip,COL.re,.15,2);st.poly(tip,COL.re,3);if(S.pol){const ax=[Math.cos(S.pa),Math.sin(S.pa)],o=[],b2=[];for(let i=0;i<=60;i++){const u=L+.75*i/60,[a,b]=f(S.t-TAU*u),q=a*ax[0]+b*ax[1];o.push([X(u),q*ax[1],q*ax[0]]);b2.push([X(u),0,0]);}wave3(st,o,b2,COL.hl,3,.2);}
    // elipse en el plano de entrada
    const el=[];for(let p=0;p<=TAU+0.01;p+=0.05){const [a,b]=f(p);el.push([X(0),b,a]);}st.poly(el,COL.hl,2,null,alpha(COL.hl,.08));
    const [a0,b0]=f(S.t);arrow3(st,[X(0),0,0],[X(0),b0,a0],COL.re,3,10);
    if(S.pol){const q=[[X(L)+0.01,1.1,-1.1],[X(L)+0.01,1.1,1.1],[X(L)+0.01,-1.1,1.1],[X(L)+0.01,-1.1,-1.1]];const ax=[Math.cos(S.pa),Math.sin(S.pa)],px=[-ax[1],ax[0]],xp=X(L)+.02;st.disc([xp,0,0],[1,0,0],1.12,MAT.vidrio,{a:.3});st.disc([xp,0,0],[1,0,0],1.2,MAT.grafito,{ri:1.1,metal:.6});
      for(let d=-1;d<=1.01;d+=.2){const m=Math.sqrt(Math.max(0,1.21-d*d));st.line([xp,d*px[1]-m*ax[1],d*px[0]-m*ax[0]],[xp,d*px[1]+m*ax[1],d*px[0]+m*ax[0]],alpha(COL.ink,.55),1.2);}}
    // plano transversal 2D: ê1 horizontal, ê2 vertical, k hacia el observador
    pe.begin();pe.vline(0,alpha(COL.mu,.6));const e2=[];for(let p=0;p<=TAU+0.01;p+=0.03)e2.push(f(p));    pe.curve(e2,COL.hl,2.2);const x=pe.ctx;x.strokeStyle=COL.re;x.lineWidth=2.6;x.beginPath();x.moveTo(pe.X(0),pe.Y(0));x.lineTo(pe.X(a0),pe.Y(b0));x.stroke();pe.dot(a0,b0,COL.re,5);
    if(I.type!=='lineal'){const [a1_,b1_]=f(S.t+0.35);pe.dot(a1_,b1_,alpha(COL.re,.35),4);}
    let Tp=1;if(S.pol){const ax=[Math.cos(S.pa),Math.sin(S.pa)];x.strokeStyle=COL.ink;x.setLineDash([6,4]);x.lineWidth=1.6;x.beginPath();x.moveTo(pe.X(-1.25*ax[0]),pe.Y(-1.25*ax[1]));x.lineTo(pe.X(1.25*ax[0]),pe.Y(1.25*ax[1]));x.stroke();x.setLineDash([]);
      const c=cx.add([S.E1*ax[0],0],[S.E2*ax[1]*Math.cos(S.d),S.E2*ax[1]*Math.sin(S.d)]);Tp=(c[0]**2+c[1]**2)/((S.E1**2+S.E2**2)||1);}
    pill.set(I.type==='lineal'?'info':'ok','Polarización '+I.type+(I.sense?' '+I.sense:''));
    rd.set(`Δφ = <span>${Math.round(S.d*180/PI)}°</span><br>relación axial = <span class="h">${isFinite(I.ar)?I.ar.toFixed(3):'∞'}</span><br>inclinación del eje mayor = <span>${(I.psi*180/PI).toFixed(1)}°</span>${S.pol?'<br>potencia que pasa el polarizador = <span class="h">'+(100*Tp).toFixed(1)+' %</span>':''}`);
    const dd=S.d,e2c=Math.abs(Math.sin(dd))<1e-9?tnz(S.E2*Math.cos(dd),2):TX`${tnz(S.E2,2)}e^{j${tnz(dd*180/PI,0)}^\circ}`;
    ft.set(TX`\vec E=\left(${tnz(S.E1,2)}\,\hat e_1+${e2c}\,\hat e_2\right)e^{-jkz}`,TX`\text{${I.type}${I.sense?' '+I.sense:''}},\ \ \mathrm{RA}=${isFinite(I.ar)?tnz(I.ar,3):'\\infty'}`);
  }};
}});

// ---------- reflexión en un conductor perfecto
mod({id:'conductor',tema:1,sec:'§12',title:'Reflexión sobre un conductor: onda estacionaria',is3d:true,
short:'Una onda incide sobre un plano conductor y se refleja con Γ = −1: la suma es una onda estacionaria con nodos de E cada λ/2 y H máximo en la pared.',
theory:TX`<p>Una onda plana \(\hat xE_0e^{-jkz}\) que viaja por el vacío incide normalmente sobre un conductor perfecto en \(z=0\). En la superficie la componente tangencial de \(\vec E\) debe anularse, así que aparece una onda reflejada \(\hat xE_re^{jkz}\) con \(E_0+E_r=0\): \(\Gamma=E_r/E_0=-1\). El campo total en \(z<0\) es</p>
<div class="eq">\[ \vec E(z)=\hat xE_0\left(e^{-jkz}-e^{jkz}\right)=-\hat x\,2jE_0\sin(kz),\qquad \vec H(z)=\hat y\frac{2E_0}{\eta_0}\cos(kz) \]</div>
<div class="eq">\[ \vec{\mathcal E}(z,t)=\hat x\,2E_0\sin(kz)\sin(\omega t),\qquad \vec{\mathcal H}(z,t)=\hat y\,\frac{2E_0}{\eta_0}\cos(kz)\cos(\omega t) \]</div>
<p>Ya no hay propagación: es una <b>onda estacionaria</b>. El campo eléctrico tiene <b>nodos</b> (ceros) en \(z=-n\lambda/2\), incluida la pared, y máximos de valor \(2E_0\) en \(z=-\lambda/4,-3\lambda/4,\dots\). El magnético está desplazado \(\lambda/4\): máximo en la pared, donde lo sostiene la corriente superficial \(\vec J_s=\hat n\times\vec H=\hat x\,2E_0/\eta_0\). \(\vec{\mathcal E}\) y \(\vec{\mathcal H}\) están en cuadratura en el tiempo, así que el Poynting medio es nulo: la energía va y viene sin avanzar.</p>`,
observe:['En la pared el campo eléctrico es siempre cero y el magnético es máximo.','Los nodos de E no se mueven: la onda «late» en su sitio, sin avanzar.','Cuando E es máximo en todas partes, H es nulo, y al revés: la energía pasa de eléctrica a magnética.'],
mount({stage,panel}){
  const S={show:'total',t:0,f:1e9,E0:1};
  const st=new Stage3D(stage,{scale:0.95,views:{'3d':['3D',-0.62,-0.3,1],side:['De lado',0,0,0]},label:'Onda estacionaria ante un conductor'});
  const pz=new Plot2D(stage,{height:'190px',x:[-2.5,0],y:[-2.2,2.2],xt:'num',xl:'z / λ',title:'E (azul) y η₀H (naranja) instantáneos, y sus envolventes'});
  const ft=FTCard(stage,'Onda estacionaria');
  let sec=Sec(panel,'Mostrar');
  Seg(sec,{opts:[['inc','incidente'],['ref','reflejada'],['total','suma']],value:S.show,on:v=>S.show=v});
  sec=Sec(panel,'Onda incidente');
  Slider(sec,{label:'Frecuencia',min:7,max:11,step:0.01,value:9,fmt:v=>fu(10**v,'Hz'),on:v=>S.f=10**v});
  Slider(sec,{label:'Amplitud E₀',min:-3,max:3,step:0.01,value:0,fmt:v=>fu(10**v,'V/m'),on:v=>S.E0=10**v});
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const rd=Read(sec);Legend(sec,[['--re','campo E'],['--im','campo H'],['--hl','corriente superficial Jₛ']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.3;
    const w=S.t,L=2.5,X=u=>-2.4+2.4*(u+L)/L;// u = z/λ en [-2.5, 0]
    const Ef=u=>{const a=Math.cos(w-TAU*u),b=-Math.cos(w+TAU*u);return S.show==='inc'?a:S.show==='ref'?b:a+b;};
    const Hf=u=>{const a=Math.cos(w-TAU*u),b=Math.cos(w+TAU*u);return S.show==='inc'?a:S.show==='ref'?b:a+b;};
    st.begin(dt);
    // conductor
    st.box(0,-1.25,-1.1,.35,1.25,1.1,MAT.acero,{metal:1});st.text([0.2,1.45,0],'conductor perfecto',COL.ink);
    st.line([-2.6,0,0],[0,0,0],alpha(COL.ink,.6),1.4);const pe=[],ph=[],bs=[];for(let i=0;i<=200;i++){const u=-L+L*i/200,e=Ef(u)*0.55,hh=Hf(u)*0.45;pe.push([X(u),e,0]);ph.push([X(u),0,hh]);bs.push([X(u),0,0]);}
    wave3(st,pe,bs,COL.re,3,.2);wave3(st,ph,bs,COL.im,2.7,.18);
    if(S.show==='total'){for(let n=0;n<=5;n++){const u=-n/2;st.dot([X(u),0,0],4.5,COL.ink);}const js=Hf(0)*0.3;for(const zz of [-.8,-.4,.4,.8])for(const yy of [-.7,0,.7])if(Math.abs(js)>.03)arrow3(st,[-.04,yy-js/2,zz],[-.04,yy+js/2,zz],COL.hl,3,9);st.text([-.05,1.12,-.8],'Jₛ',COL.ink);}
    pz.begin();const a=[],b=[],ea=[],eb=[],ha=[],hb=[];for(let u=-L;u<=0.0001;u+=0.005){a.push([u,Ef(u)]);b.push([u,Hf(u)]);if(S.show==='total'){ea.push([u,2*Math.abs(Math.sin(TAU*u))]);eb.push([u,-2*Math.abs(Math.sin(TAU*u))]);ha.push([u,2*Math.abs(Math.cos(TAU*u))]);}}
    if(S.show==='total'){pz.curve(ea,alpha(COL.re,.4),1,[4,3]);pz.curve(eb,alpha(COL.re,.4),1,[4,3]);pz.curve(ha,alpha(COL.im,.4),1,[4,3]);for(let n=1;n<=5;n++)pz.vline(-n/2,alpha(COL.mu,.5),[2,3]);}
    pz.curve(a,COL.re,2.2);pz.curve(b,COL.im,1.8,[6,3]);
    const lam=C0/S.f;rd.set(S.show==='total'?`Γ = <span class="h">−1</span> · λ = <span>${fu(lam,'m')}</span><br>nodos de E cada λ/2 = <span class="h">${fu(lam/2,'m')}</span>, el primero en la pared<br>máximo de E = 2E₀ = <span>${fu(2*S.E0,'V/m')}</span> a λ/4 = <span>${fu(lam/4,'m')}</span><br>corriente |J<sub>s</sub>| = 2E₀/η₀ = <span class="h">${fu(2*S.E0/ETA0,'A/m')}</span><br>potencia media neta = <span>0</span>`:`onda ${S.show==='inc'?'incidente: avanza hacia +z':'reflejada: avanza hacia −z, con signo opuesto en E'}`);
    ft.set(TX`\vec E=\hat xE_0(e^{-jkz}+\Gamma e^{jkz}),\ \Gamma=-1\ \Rightarrow\ \vec E=-\hat x\,2jE_0\sin kz`,TX`\vec{\mathcal E}=\hat x\,2E_0\sin(kz)\sin(\omega t),\quad \vec{\mathcal H}=\hat y\tfrac{2E_0}{\eta_0}\cos(kz)\cos(\omega t)`);
  }};
}});

// ---------- incidencia normal entre dos medios
mod({id:'normal',tema:1,sec:'§13',title:'Incidencia normal entre dos dieléctricos',is3d:false,
short:'Coeficientes de reflexión y transmisión Γ y T, onda parcialmente estacionaria y relación de onda estacionaria (ROE). Ejemplo 9 y medios con pérdidas.',
theory:TX`<p>Una onda que viaja por el medio 1 (\(\eta_1\)) incide normalmente sobre el medio 2 (\(\eta_2\)) en \(z=0\). Parte se refleja y parte se transmite:</p>
<div class="eq">\[ E_1(z)=E_0\left(e^{-\gamma_1z}+\Gamma e^{\gamma_1z}\right),\qquad E_2(z)=T\,E_0\,e^{-\gamma_2z} \]</div>
<p>Imponiendo la continuidad de las componentes tangenciales de \(\vec E\) y \(\vec H\) en \(z=0\):</p>
<div class="eq">\[ \Gamma=\frac{E_{0r}}{E_{0i}}=\frac{\eta_2-\eta_1}{\eta_2+\eta_1},\qquad T=\frac{E_{0t}}{E_{0i}}=1+\Gamma=\frac{2\eta_2}{\eta_2+\eta_1} \]</div>
<p>En el medio 1 la suma de la incidente y la reflejada es una <b>onda parcialmente estacionaria</b>: su envolvente oscila entre \(E_0(1+|\Gamma|)\) y \(E_0(1-|\Gamma|)\), con una distancia \(\lambda_1/2\) entre máximos. Su cociente es la <b>relación de onda estacionaria</b>:</p>
<div class="eq">\[ \begin{gathered}\mathrm{ROE}=\frac{|E|_{\max}}{|E|_{\min}}=\frac{1+|\Gamma|}{1-|\Gamma|}\\ \frac{P_r}{P_i}=|\Gamma|^2,\qquad \frac{P_t}{P_i}=1-|\Gamma|^2\ \ (\text{medios sin pérdidas})\end{gathered} \]</div>
<p>Si \(\eta_2\to0\) (conductor) se recupera \(\Gamma=-1\) y la onda estacionaria pura; si \(\eta_2=\eta_1\) no hay reflexión. <b>Ejemplo 9</b>: del vacío a \(\varepsilon_r=2.56\): \(\eta=0.625\,\eta_0\), \(\Gamma=-0.231\), \(T=0.769\); con 10 V/m incidentes, \(E_{0r}=-2.31\) V/m y \(E_{0t}=7.69\) V/m.</p>`,
observe:['Con ε₂ > ε₁, Γ es negativo: en la superficie hay un mínimo de la envolvente.','T puede ser mayor que 1 (de un medio denso a uno menos denso) sin violar la energía: lo que se conserva es la potencia, no la amplitud.','Con pérdidas en el medio 2 la onda transmitida se apaga y Γ se vuelve complejo: el mínimo se desplaza.'],
mount({stage,panel}){
  const S={e1:1,e2:2.56,td:0,t:0,E0:10};
  const pz=new Plot2D(stage,{height:'260px',x:[-3,2],y:[-2.1,2.1],xt:'num',xl:'z / λ₀',title:'Campo E instantáneo (azul) y envolvente |E| (turquesa)'});
  const pp=new Plot2D(stage,{height:'140px',x:[0,1],y:[0,1],xt:'num',xl:'',title:'Reparto de la potencia incidente'});
  const ft=FTCard(stage,'Coeficientes de reflexión y transmisión');
  let sec=Sec(panel,'Medios');
  const s1=Slider(sec,{label:'εr del medio 1',min:1,max:12,step:0.01,value:S.e1,fmt:v=>v.toFixed(2),on:v=>S.e1=v});
  const s2=Slider(sec,{label:'εr del medio 2',min:1,max:81,step:0.01,value:S.e2,fmt:v=>v.toFixed(2),on:v=>S.e2=v});
  const s3=Slider(sec,{label:'tan δ del medio 2 (pérdidas)',min:0,max:3,step:0.01,value:0,fmt:v=>v.toFixed(2),on:v=>S.td=v});
  sec=Sec(panel,'Casos');
  const go=(a,b,c)=>{S.e1=a;S.e2=b;S.td=c;s1.set(a);s2.set(b);s3.set(c);};
  Btns(sec,[['Ejemplo 9 (vacío → 2.56)',()=>go(1,2.56,0)],['Vidrio → aire',()=>go(2.25,1,0)],['Aire → agua de mar',()=>go(1,81,2)],['Adaptado',()=>go(4,4,0)]]);
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const rd=Read(sec);Legend(sec,[['--re','E(z,t)'],['--hl','envolvente'],['--im','incidente sola (ref.)']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.35;
    const n1=Math.sqrt(S.e1),g1=[0,TAU*n1],eta1=[ETA0/n1,0];const ec=cx.sqrt([1,-S.td]);// √(1−j tanδ)
    const g2=cx.mul([0,TAU*Math.sqrt(S.e2)],ec),eta2=cx.div([ETA0/Math.sqrt(S.e2),0],ec);
    const G=cx.div(cx.sub(eta2,eta1),cx.add(eta2,eta1)),T=cx.add([1,0],G),aG=cx.abs(G),roe=aG<0.999?(1+aG)/(1-aG):Infinity;
    const ph=[Math.cos(S.t),Math.sin(S.t)];
    const F=z=>z<0?cx.add(cx.exp(cx.sc(g1,-z)),cx.mul(G,cx.exp(cx.sc(g1,z)))):cx.mul(T,cx.exp(cx.sc(g2,-z)));
    pz.begin();pz.band(0,2,alpha(COL.im,.07));pz.vline(0,COL.ink,null,1.4);pz.label(-2.95,1.85,'medio 1',COL.ink);pz.label(0.08,1.85,'medio 2',COL.ink);
    const a=[],e1=[],e2=[],inc=[];for(let z=-3;z<=2;z+=0.004){const f=F(z);a.push([z,cx.mul(f,ph)[0]]);e1.push([z,cx.abs(f)]);e2.push([z,-cx.abs(f)]);if(z<0)inc.push([z,cx.mul(cx.exp(cx.sc(g1,-z)),ph)[0]]);}
    pz.curve(inc,alpha(COL.im,.45),1.2,[4,3]);pz.curve(e1,COL.hl,1.6);pz.curve(e2,COL.hl,1.6);pz.curve(a,COL.re,2.2);
    if(aG>0.005){pz.hline(1+aG,alpha(COL.mu,.5),[2,3]);pz.hline(1-aG,alpha(COL.mu,.5),[2,3]);}
    // barras de potencia
    const Pr=aG*aG,Pt=1-Pr;pp.begin();const x=pp.ctx,y0=pp.Y(0.75),y1=pp.Y(0.25),X0=pp.X(0),X1=pp.X(1);
    x.fillStyle=alpha(COL.re,.7);x.fillRect(X0,y0,(X1-X0)*Pt,y1-y0);x.fillStyle=alpha(COL.im,.7);x.fillRect(X0+(X1-X0)*Pt,y0,(X1-X0)*Pr,y1-y0);
    pp.label(0.01,0.88,'transmitida '+(100*Pt).toFixed(1)+' %',COL.ink);pp.label(0.99,0.88,'reflejada '+(100*Pr).toFixed(1)+' %',COL.ink,'right');
    rd.set(`η₁ = <span>${eta1[0].toFixed(1)} Ω</span> · η₂ = <span>${cx.abs(eta2).toFixed(1)}∠${(cx.arg(eta2)*180/PI).toFixed(1)}° Ω</span><br>Γ = <span class="h">${S.td?cx.abs(G).toFixed(3)+'∠'+(cx.arg(G)*180/PI).toFixed(1)+'°':G[0].toFixed(4)}</span> · T = <span class="h">${S.td?cx.abs(T).toFixed(3)+'∠'+(cx.arg(T)*180/PI).toFixed(1)+'°':T[0].toFixed(4)}</span><br>ROE = <span>${isFinite(roe)?roe.toFixed(3):'∞'}</span><br>con ${S.E0} V/m: E<sub>r</sub> = <span>${(S.td?aG:G[0])*S.E0>=0?'':'−'}${(aG*S.E0).toFixed(2)} V/m</span>, E<sub>t</sub> = <span>${(cx.abs(T)*S.E0).toFixed(2)} V/m</span>`);
    ft.set(TX`\Gamma=\frac{\eta_2-\eta_1}{\eta_2+\eta_1}=\frac{${tnz(cx.abs(eta2),1)}${S.td?TX`e^{j${tnz(cx.arg(eta2)*180/PI,1)}^\circ}`:''}-${tnz(eta1[0],1)}}{${tnz(cx.abs(eta2),1)}${S.td?TX`e^{j${tnz(cx.arg(eta2)*180/PI,1)}^\circ}`:''}+${tnz(eta1[0],1)}}`,
      TX`\Gamma=${S.td?TX`${tnz(aG,3)}e^{j${tnz(cx.arg(G)*180/PI,1)}^\circ}`:tnz(G[0],4)},\ \ T=1+\Gamma=${S.td?TX`${tnz(cx.abs(T),3)}e^{j${tnz(cx.arg(T)*180/PI,1)}^\circ}`:tnz(T[0],4)},\ \ \mathrm{ROE}=${isFinite(roe)?tnz(roe,3):'\\infty'}`);
  }};
}});

// ---------- Snell e incidencia oblicua (campo 2D)
function fresnelC(n1,n2,thi){const s=n1/n2*Math.sin(thi),ci=Math.cos(thi);const ct=1-s*s>=0?[Math.sqrt(1-s*s),0]:[0,-Math.sqrt(s*s-1)];
  const a=[n1*ci,0],b=cx.sc(ct,n2);const rp=cx.div(cx.sub(a,b),cx.add(a,b));// ⊥
  const c=cx.sc(ct,n1),d=[n2*ci,0];const rl=cx.div(cx.sub(c,d),cx.add(c,d));// ∥ (convenio de los apuntes)
  const tp=cx.add([1,0],rp),tl=cx.div([2*n1*ci,0],cx.add(c,d));return {ct,rp,rl,tp,tl,tir:s>1};}
mod({id:'snell',tema:1,sec:'§14',title:'Incidencia oblicua: leyes de Snell y reflexión total',is3d:false,
short:'Frentes de onda que cruzan la superficie entre dos dieléctricos: se refractan según Snell y, más allá del ángulo crítico, se reflejan por completo con una onda evanescente.',
theory:TX`<p>Una onda que incide oblicuamente con ángulo \(\theta_i\) respecto a la normal genera una onda reflejada y otra transmitida. El <b>plano de incidencia</b> contiene la normal y la dirección de propagación. Para que las condiciones de contorno se cumplan en todos los puntos de la superficie, las tres ondas deben tener la misma variación de fase a lo largo de ella (la misma componente tangencial de \(\vec k\)):</p>
<div class="eq">\[ \begin{gathered}k_1\sin\theta_i=k_1\sin\theta_r=k_2\sin\theta_t\ \Longrightarrow\ \theta_r=\theta_i\\ n_1\sin\theta_i=n_2\sin\theta_t,\qquad n=\sqrt{\mu_r\varepsilon_r}=\frac{c}{v_p}\end{gathered} \]</div>
<p>Son las <b>leyes de Snell</b> de la reflexión y de la refracción. Al pasar a un medio más denso (\(n_2>n_1\)) el rayo se acerca a la normal; al pasar a uno menos denso, se aleja.</p>
<h2>Reflexión total</h2>
<p>Si \(n_1>n_2\), existe un ángulo de incidencia para el que \(\theta_t=90^\circ\): el <b>ángulo crítico</b></p>
<div class="eq">\[ \theta_c=\arcsin\frac{n_2}{n_1} \]</div>
<p>Para \(\theta_i>\theta_c\) no hay ángulo transmitido real: \(|\Gamma|=1\) y toda la potencia se refleja. En el medio 2 queda una <b>onda evanescente</b> que viaja pegada a la superficie y decae exponencialmente al alejarse de ella, sin transportar potencia media hacia el medio 2. En ella se basa la fibra óptica.</p>`,
observe:['En la superficie los frentes de onda incidentes, reflejados y transmitidos coinciden: es la condición que impone Snell.','En el medio más denso la longitud de onda es más corta (λ₀/n).','Pasado el ángulo crítico el campo del medio 2 se queda pegado a la superficie y desaparece en unas pocas longitudes de onda.'],
mount({stage,panel}){
  const S={n1:1,n2:1.5,th:40,t:0};
  const pf=new Plot2D(stage,{height:'min(52vh,440px)',x:[-3,3],y:[-2,2],xt:'num',xl:'x / λ₀',title:'Campo E total (polarización perpendicular); arriba medio 1, abajo medio 2',equal:true});
  const ft=FTCard(stage,'Leyes de Snell');
  let sec=Sec(panel,'Medios e incidencia');
  const a=Slider(sec,{label:'n₁ (arriba)',min:1,max:3,step:0.01,value:S.n1,fmt:v=>v.toFixed(2),on:v=>S.n1=v});
  const b=Slider(sec,{label:'n₂ (abajo)',min:1,max:3,step:0.01,value:S.n2,fmt:v=>v.toFixed(2),on:v=>S.n2=v});
  const c=Slider(sec,{label:'Ángulo de incidencia θᵢ',min:0,max:89,step:0.5,value:S.th,fmt:v=>v+'°',on:v=>S.th=v});
  sec=Sec(panel,'Casos');
  const go=(x,y,z)=>{S.n1=x;S.n2=y;S.th=z;a.set(x);b.set(y);c.set(z);};
  Btns(sec,[['Aire → vidrio',()=>go(1,1.5,40)],['Vidrio → aire',()=>go(1.5,1,30)],['Reflexión total',()=>go(1.5,1,60)],['Ejemplo 10',()=>go(2.55,2,45)]]);
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);
  const NX=200,NY=134,off=document.createElement('canvas');off.width=NX;off.height=NY;const oc=off.getContext('2d'),img=oc.createImageData(NX,NY);
  const hex=c=>{c=(c||'').trim();if(c.startsWith('#')){const n=parseInt(c.length===4?c.slice(1).split('').map(x=>x+x).join(''):c.slice(1),16);return [n>>16&255,n>>8&255,n&255];}const m=c.match(/\d+/g);return m?m.slice(0,3).map(Number):[200,16,46];};
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.4;
    const thi=S.th*PI/180,R=fresnelC(S.n1,S.n2,thi),k1=TAU*S.n1,kx=k1*Math.sin(thi),ky1=k1*Math.cos(thi);
    const kt2=(TAU*S.n2)**2-kx*kx,ky2=kt2>=0?Math.sqrt(kt2):0,al=kt2<0?Math.sqrt(-kt2):0;
    pf.begin();const cR=hex(COL.re),cB=hex(COL.im),bg=hex(COL.bg),ph=S.t;
    const x0=pf.xr[0],x1=pf.xr[1],y0=pf.yr[0],y1=pf.yr[1];
    for(let j=0;j<NY;j++){const y=y1-(j+0.5)/NY*(y1-y0);for(let i=0;i<NX;i++){const x=x0+(i+0.5)/NX*(x1-x0);let v;
      if(y>=0){const pi=ph-(kx*x-ky1*y),pr=ph-(kx*x+ky1*y);v=Math.cos(pi)+cx.abs(R.rp)*Math.cos(pr+cx.arg(R.rp));}
      else{const tA=cx.abs(R.tp),tP=cx.arg(R.tp);if(!R.tir)v=tA*Math.cos(ph-(kx*x-ky2*y)+tP);else v=tA*Math.exp(al*y)*Math.cos(ph-kx*x+tP);}
      v=clamp(v/2,-1,1);const col=v>=0?cR:cB,m=Math.abs(v)*0.85,k=(j*NX+i)*4;img.data[k]=bg[0]+(col[0]-bg[0])*m;img.data[k+1]=bg[1]+(col[1]-bg[1])*m;img.data[k+2]=bg[2]+(col[2]-bg[2])*m;img.data[k+3]=255;}}
    oc.putImageData(img,0,0);const x=pf.ctx;x.imageSmoothingEnabled=true;x.drawImage(off,pf.X(x0),pf.Y(y1),pf.X(x1)-pf.X(x0),pf.Y(y0)-pf.Y(y1));
    pf.hline(0,COL.ink,null,1.6);pf.vline(0,alpha(COL.ink,.5),[4,4]);
    const ray=(ang,len,col,up,dir)=>{const ex=Math.sin(ang)*len,ey=Math.cos(ang)*len*(up?1:-1);x.strokeStyle=col;x.lineWidth=3;x.beginPath();if(dir<0){x.moveTo(pf.X(-ex),pf.Y(ey));x.lineTo(pf.X(0),pf.Y(0));}else{x.moveTo(pf.X(0),pf.Y(0));x.lineTo(pf.X(ex),pf.Y(ey));}x.stroke();};
    ray(thi,1.8,COL.ink,true,-1);ray(thi,1.8*Math.sqrt(Math.min(1,cx.abs(R.rp))),alpha(COL.ink,.8),true,1);
    const tht=R.tir?null:Math.asin(S.n1/S.n2*Math.sin(thi));if(tht!=null)ray(tht,1.6,COL.hl,false,1);
    pf.label(-2.9,1.8,'n₁ = '+S.n1.toFixed(2),COL.ink);pf.label(-2.9,-1.8,'n₂ = '+S.n2.toFixed(2),COL.ink);
    const thc=S.n1>S.n2?Math.asin(S.n2/S.n1)*180/PI:null;
    pill.set(R.tir?'no':'ok',R.tir?'Reflexión total: |Γ⊥| = 1, onda evanescente':'Refracción: θₜ = '+(tht*180/PI).toFixed(2)+'°');
    rd.set(`θ<sub>t</sub> = <span class="h">${tht!=null?(tht*180/PI).toFixed(2)+'°':'— (no existe)'}</span><br>ángulo crítico θ<sub>c</sub> = <span>${thc!=null?thc.toFixed(2)+'°':'no hay (n₁ ≤ n₂)'}</span><br>|Γ⊥| = <span>${cx.abs(R.rp).toFixed(3)}</span>${R.tir?'<br>profundidad de la evanescente 1/α = <span class="h">'+(1/al).toFixed(3)+' λ₀</span>':''}`);
    ft.set(TX`n_1\sin\theta_i=n_2\sin\theta_t:\ \ ${tnz(S.n1,2)}\sin${tnz(S.th,1)}^\circ=${tnz(S.n1*Math.sin(thi),4)}`,R.tir?TX`\sin\theta_t=${tnz(S.n1/S.n2*Math.sin(thi),3)}>1\ \Rightarrow\ \text{reflexión total}`:TX`\theta_t=\arcsin\frac{${tnz(S.n1*Math.sin(thi),4)}}{${tnz(S.n2,2)}}=${tnz(tht*180/PI,2)}^\circ`);
  }};
}});

// ---------- coeficientes de Fresnel, Brewster y ángulo crítico
mod({id:'fresnel',tema:1,sec:'§15',title:'Coeficientes de Fresnel y ángulo de Brewster',is3d:false,
short:'Reflexión en función del ángulo para las dos polarizaciones: ángulo de Brewster (reflexión nula en paralela) y ángulo crítico. Ejemplo 10.',
theory:TX`<p>Las condiciones de contorno dan los coeficientes de reflexión y transmisión según la orientación del campo eléctrico respecto al plano de incidencia. Con \(\theta_t\) dado por Snell:</p>
<div class="eq">\[ r_\perp=\frac{n_1\cos\theta_i-n_2\cos\theta_t}{n_1\cos\theta_i+n_2\cos\theta_t},\qquad t_\perp=\frac{2n_1\cos\theta_i}{n_1\cos\theta_i+n_2\cos\theta_t} \]</div>
<div class="eq">\[ r_\parallel=\frac{n_1\cos\theta_t-n_2\cos\theta_i}{n_1\cos\theta_t+n_2\cos\theta_i},\qquad t_\parallel=\frac{2n_1\cos\theta_i}{n_1\cos\theta_t+n_2\cos\theta_i} \]</div>
<p>En incidencia normal las dos coinciden en módulo con \(\Gamma\) (el signo de \(r_\parallel\) depende del convenio de orientación de los campos; aquí, el de los apuntes).</p>
<h2>15.2 Reflexión total</h2>
<p>Pasando a un medio menos denso, para \(\theta_i\ge\theta_c=\arcsin(n_2/n_1)\) los dos coeficientes tienen módulo 1.</p>
<h2>15.3 Cancelación de la onda reflejada</h2>
<p>En polarización <b>paralela</b> existe un ángulo en el que \(r_\parallel=0\): toda la potencia se transmite. Es el <b>ángulo de Brewster</b>, y en él \(\theta_i+\theta_t=90^\circ\):</p>
<div class="eq">\[ \theta_B=\arctan\frac{n_2}{n_1} \]</div>
<p>En polarización perpendicular no hay ningún ángulo de reflexión nula (con \(\mu_1=\mu_2\)). Por eso la luz reflejada cerca de Brewster sale casi polarizada en perpendicular (gafas polarizadas, ventanas de Brewster de los láseres). <b>Ejemplo 10</b>: de \(n_1=2.55\) a \(n_2=2\), \(\theta_c=51.66^\circ\) y \(\theta_B=38.11^\circ\).</p>`,
observe:['La curva paralela toca cero en el ángulo de Brewster; la perpendicular no se anula nunca.','A incidencia rasante (θᵢ → 90°) las dos reflejan todo.','Pasando de un medio denso a otro menos denso, Brewster siempre aparece antes que el ángulo crítico.'],
mount({stage,panel}){
  const S={n1:1,n2:Math.sqrt(2.55),th:30,mode:'mod'};
  const pr=new Plot2D(stage,{height:'280px',x:[0,90],y:[-1.05,1.05],xt:'num',xl:'θᵢ (°)',title:''});
  const ft=FTCard(stage,'Fresnel');
  let sec=Sec(panel,'Medios');
  const a=Slider(sec,{label:'n₁',min:1,max:3,step:0.01,value:S.n1,fmt:v=>v.toFixed(2),on:v=>S.n1=v});
  const b=Slider(sec,{label:'n₂',min:1,max:3,step:0.01,value:S.n2,fmt:v=>v.toFixed(3),on:v=>S.n2=v});
  const c=Slider(sec,{label:'Ángulo de incidencia θᵢ',min:0,max:90,step:0.1,value:S.th,fmt:v=>v.toFixed(1)+'°',on:v=>S.th=v});
  sec=Sec(panel,'Representación');
  Seg(sec,{opts:[['mod','|r| (módulo)'],['re','r (con signo)'],['pot','potencia |r|²']],value:S.mode,on:v=>S.mode=v});
  sec=Sec(panel,'Casos');
  const go=(x,y)=>{S.n1=x;S.n2=y;a.set(x);b.set(y);};
  Btns(sec,[['Vacío → εr 2.55 (figura 37)',()=>go(1,Math.sqrt(2.55))],['Ejemplo 10 (2.55 → 2)',()=>go(2.55,2)],['Aire → agua (n 1.33)',()=>go(1,1.33)],['Vidrio → aire',()=>go(1.5,1)]]);
  const rd=Read(sec);Legend(sec,[['--re','perpendicular ⊥'],['--im','paralela ∥'],['--hl','θB y θc']]);
  return {frame(){
    const tB=Math.atan(S.n2/S.n1)*180/PI,tc=S.n1>S.n2?Math.asin(S.n2/S.n1)*180/PI:null;
    pr.o.title=S.mode==='pot'?'Reflectancia en potencia |r|² frente al ángulo de incidencia':S.mode==='re'?'Coeficientes con signo (parte real; en reflexión total se muestra el módulo)':'|r⊥| y |r∥| frente al ángulo de incidencia';
    pr.o.y=S.mode==='re'?[-1.05,1.05]:[0,1.05];pr.begin();
    const A=[],B=[];for(let t=0;t<=90;t+=0.1){const R=fresnelC(S.n1,S.n2,Math.min(t,89.999)*PI/180);let u,v;
      if(S.mode==='mod'){u=cx.abs(R.rp);v=cx.abs(R.rl);}else if(S.mode==='pot'){u=cx.abs(R.rp)**2;v=cx.abs(R.rl)**2;}else{u=R.tir?cx.abs(R.rp):R.rp[0];v=R.tir?cx.abs(R.rl):R.rl[0];}A.push([t,u]);B.push([t,v]);}
    if(tc!=null)pr.band(tc,90,alpha(COL.hl,.1));
    pr.curve(A,COL.re,2.4);pr.curve(B,COL.im,2.4);
    pr.vline(tB,COL.hl,[5,4],1.6);pr.label(tB+0.8,S.mode==='re'?-0.9:0.95,'θB = '+tB.toFixed(2)+'°',COL.ink);
    if(tc!=null){pr.vline(tc,COL.hl,null,1.6);pr.label(tc+0.8,S.mode==='re'?-0.7:0.8,'θc = '+tc.toFixed(2)+'°',COL.ink);}
    const R=fresnelC(S.n1,S.n2,Math.min(S.th,89.999)*PI/180);const val=r=>S.mode==='mod'?cx.abs(r):S.mode==='pot'?cx.abs(r)**2:(R.tir?cx.abs(r):r[0]);
    pr.vline(S.th,alpha(COL.ink,.6),[2,3]);pr.dot(S.th,val(R.rp),COL.re,5);pr.dot(S.th,val(R.rl),COL.im,5);
    const tht=R.tir?null:Math.asin(S.n1/S.n2*Math.sin(S.th*PI/180))*180/PI;
    rd.set(`θ<sub>t</sub> = <span>${tht!=null?tht.toFixed(2)+'°':'—'}</span><br>r⊥ = <span class="h">${R.tir?cx.abs(R.rp).toFixed(3)+'∠'+(cx.arg(R.rp)*180/PI).toFixed(1)+'°':R.rp[0].toFixed(4)}</span><br>r∥ = <span class="h">${R.tir?cx.abs(R.rl).toFixed(3)+'∠'+(cx.arg(R.rl)*180/PI).toFixed(1)+'°':R.rl[0].toFixed(4)}</span><br>θ<sub>B</sub> = <span>${tB.toFixed(2)}°</span> · θ<sub>c</sub> = <span>${tc!=null?tc.toFixed(2)+'°':'no hay'}</span>`);
    ft.set(TX`\theta_B=\arctan\frac{n_2}{n_1}=\arctan\frac{${tnz(S.n2,3)}}{${tnz(S.n1,2)}}=${tnz(tB,2)}^\circ`,tc!=null?TX`\theta_c=\arcsin\frac{n_2}{n_1}=${tnz(tc,2)}^\circ`:TX`n_1\le n_2:\ \text{no hay ángulo crítico}`);
  }};
}});

// ---------- fibra óptica
mod({id:'fibra',tema:1,sec:'§16',title:'La fibra óptica: apertura numérica y dispersión modal',is3d:true,
short:'Un rayo que entra dentro del cono de aceptación queda atrapado por reflexión total. Fibra de salto de índice frente a índice gradual y ensanchamiento del pulso.',
theory:TX`<p>Una fibra óptica son dos cilindros concéntricos de dieléctrico: el <b>núcleo</b> (índice \(n_n\)) y la <b>cubierta</b> (\(n_c\lt n_n\)). La luz avanza por reflexiones totales sucesivas en la frontera entre ambos.</p>
<p>Un rayo que entra desde el aire con ángulo \(\theta_a\) se refracta en la cara de entrada, \(n_a\sin\theta_a=n_n\sin\alpha\), e incide sobre la cubierta con \(\theta=90^\circ-\alpha\). Para que no escape debe superar el ángulo crítico, \(\sin\theta_{ic}=n_c/n_n\). El máximo ángulo de entrada define la <b>apertura numérica</b>:</p>
<div class="eq">\[ \begin{aligned}\mathrm{AN}&=\sin\theta_{a,\max}=n_n\sin\alpha_{\max}=n_n\sqrt{1-\cos^2\alpha_{\max}}\\&=n_n\sqrt{1-\left(\frac{n_c}{n_n}\right)^2}=\sqrt{n_n^2-n_c^2}\end{aligned} \]</div>
<p>Los rayos dentro del <b>cono de aceptación</b> (semiángulo \(\theta_{a,\max}\)) quedan guiados; los de fuera se escapan por la cubierta. Cuanto mayor es la AN, más luz se acopla, pero también más diferencia hay entre los tiempos de llegada de los distintos caminos.</p>
<h2>16.1.1 Dispersión modal</h2>
<p>Cada camino posible es un <b>modo</b>. Los rayos más inclinados recorren más distancia y se reflejan más veces, así que un pulso de luz llega ensanchado: es la <b>dispersión intermodal</b>, que limita la velocidad de transmisión. En una fibra de <b>salto de índice</b> de longitud \(L\):</p>
<div class="eq">\[ \Delta t=\frac{Ln_n}{c}\left(\frac{n_n}{n_c}-1\right)\approx\frac{L\,n_n\Delta}{c},\qquad \Delta=\frac{n_n-n_c}{n_n} \]</div>
<p>En las de <b>índice gradual</b> (perfil parabólico) el rayo se curva por refracción continua: los que se alejan del eje recorren más camino, pero por zonas de menor índice donde van más rápido, y los tiempos se compensan (\(\Delta t\approx Ln_n\Delta^2/8c\)). Las <b>monomodo</b> tienen un núcleo tan fino que solo admiten un camino.</p>`,
observe:['Si el ángulo de entrada supera el del cono de aceptación, el rayo se fuga a la cubierta en el primer rebote.','En salto de índice los rayos inclinados llegan tarde; en gradual, todos llegan casi a la vez.','Con más contraste de índices la AN crece, pero el pulso de salida se ensancha más.'],
mount({stage,panel}){
  const S={nn:1.48,nc:1.46,ta:8,prof:'step',modes:true,L:1,t:0,d:50,lam:850,at:2.5};
  const st=new Stage3D(stage,{scale:0.9,views:{'3d':['3D',-0.55,-0.35,1],side:['Corte longitudinal',0,0,0],end:['De frente',-PI/2,0,0]},label:'Fibra óptica'});
  const pp=new Plot2D(stage,{height:'180px',x:[-0.5,6],y:[0,1.15],xt:'num',xl:'retardo (ns)',title:''});
  const ft=FTCard(stage,'Apertura numérica');
  let sec=Sec(panel,'Fibra');
  const s1=Slider(sec,{label:'Índice del núcleo nₙ',min:1.4,max:1.6,step:0.001,value:S.nn,fmt:v=>v.toFixed(3),on:v=>{S.nn=v;if(S.nc>=v){S.nc=v-0.001;s2.set(S.nc);}}});
  const s2=Slider(sec,{label:'Índice de la cubierta nc',min:1.39,max:1.599,step:0.001,value:S.nc,fmt:v=>v.toFixed(3),on:v=>{S.nc=Math.min(v,S.nn-0.001);}});
  Seg(sec,{opts:[['step','salto de índice'],['grad','índice gradual']],value:S.prof,on:v=>S.prof=v});
  sec=Sec(panel,'Rayo de entrada');
  Slider(sec,{label:'Ángulo de entrada θₐ',min:0,max:40,step:0.1,value:S.ta,fmt:v=>v.toFixed(1)+'°',on:v=>S.ta=v});
  Check(sec,' Mostrar varios modos',true,v=>S.modes=v);
  Slider(sec,{label:'Longitud de la fibra',min:0.1,max:5,step:0.1,value:S.L,fmt:v=>v.toFixed(1)+' km',on:v=>S.L=v});
  sec=Sec(panel,'Dimensiones y luz');
  const s3=Slider(sec,{label:'Diámetro del núcleo',min:4,max:1000,step:0.5,value:50,fmt:v=>v+' µm',on:v=>S.d=v});
  const s4=Slider(sec,{label:'Longitud de onda',min:500,max:1650,step:5,value:850,fmt:v=>v+' nm',on:v=>S.lam=v});
  const s5=Slider(sec,{label:'Atenuación',min:0.15,max:200,step:0.05,value:2.5,fmt:v=>v.toFixed(2)+' dB/km',on:v=>S.at=v});
  sec=Sec(panel,'Fibras reales');const fb=(nn,nc,d,l,at)=>()=>{Object.assign(S,{nn,nc,d,lam:l,at});s1.set(nn);s2.set(nc);s3.set(d);s4.set(l);s5.set(at);};
  Btns(sec,[['Multimodo 50/125',fb(1.48,1.465,50,850,2.5)],['Multimodo 62.5/125',fb(1.496,1.471,62.5,850,3)],['Monomodo 9/125',fb(1.4682,1.4629,8.2,1550,.2)],['Plástico 1 mm (PMMA)',fb(1.492,1.402,980,650,150)]]);
  const pl=Player(sec,{label:'▶ Enviar pulsos'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--hl','rayo principal'],['--re','cono de aceptación'],['--im','otros modos']]);
  const a=0.42,Rc=0.75,X0=-2.4,X1=2.6;
  return {frame(dt){
    if(pl.playing)S.t=(S.t+dt*0.5)%1;
    const NA=Math.sqrt(Math.max(0,S.nn**2-S.nc**2)),tmax=Math.asin(Math.min(1,NA))*180/PI,amax=Math.asin(Math.min(1,NA)/S.nn);
    st.begin(dt);
    // cilindros
    st.shell(X0+.5,X1,Rc,Rc+.1,'#f2b45a',{a0:1.02*PI,a1:2.48*PI});st.shell(X0,X1,a,Rc,MAT.vidrio,{a:.13,outer:true,n:44});
    if(S.prof==='grad')for(const q of [.35,.6,.85])st.shell(X0,X1,0,a*q,MAT.nucleo,{a:.09,n:30});st.shell(X0,X1,0,a,MAT.nucleo,{a:.2,n:36});
    for(const [r,c] of [[a,alpha(COL.re,.7)],[Rc,alpha(COL.ink,.35)]])for(const xx of [X0,X1]){const q=[];for(let p=0;p<=TAU+0.01;p+=0.1)q.push([xx,r*Math.cos(p),r*Math.sin(p)]);st.poly(q,c,1.4);}
    st.text([X1-0.2,Rc+0.18,0],'cubierta nc',COL.mu,'right');st.text([X1-0.2,a-0.12,0],'núcleo nₙ',COL.ink,'right');
    // cono de aceptación en la entrada
    const cl=1.1,tr=Math.tan(tmax*PI/180)*cl;st.surf(36,1,(u,v)=>[[X0-cl*v,tr*v*Math.cos(TAU*u),tr*v*Math.sin(TAU*u)],[...rgba(COL.re).slice(0,3),.2]]);
    {const q=[];for(let p=0;p<=TAU+0.01;p+=0.1)q.push([X0-cl,tr*Math.cos(p),tr*Math.sin(p)]);st.poly(q,alpha(COL.re,.5),1.2);}
    // trayectoria de un rayo meridional (plano y)
    const path=(ta)=>{const al=Math.asin(Math.sin(ta*PI/180)/S.nn);const pts=[[X0-cl,-Math.tan(ta*PI/180)*cl,0],[X0,0,0]];let leak=false;
      if(S.prof==='step'){let x=X0,y=0,dir=1;const sl=Math.tan(al);if(sl<1e-6){pts.push([X1,0,0]);return {pts,leak};}
        while(x<X1){const yt=dir>0?a:-a,dx=(yt-y)/(sl*dir);if(x+dx>=X1){pts.push([X1,y+sl*dir*(X1-x),0]);break;}x+=dx;y=yt;pts.push([x,y,0]);
          if(al>amax+1e-9){// se fuga: refracción hacia la cubierta y fuera
            const thi=PI/2-al,st2=S.nn/S.nc*Math.sin(thi);if(st2<1){const tt=Math.asin(st2);pts.push([x+ (Rc-a)*Math.tan(tt),dir*Rc,0]);pts.push([x+(Rc-a)*Math.tan(tt)+0.6*Math.sin(tt),dir*(Rc+0.6*Math.cos(tt)),0]);}leak=true;break;}
          dir=-dir;}}
      else{const Pd=1.25,A=Math.tan(al)*Pd/TAU;const amp=Math.min(A,a*1.6);if(A>a*1.0&&al>amax)leak=true;for(let x=X0;x<=X1+1e-6;x+=0.02){const y=amp*Math.sin(TAU*(x-X0)/Pd);if(leak&&Math.abs(y)>=a*0.98){pts.push([x,y,0]);pts.push([x+0.5,y+Math.sign(y)*0.8,0]);break;}pts.push([x,y,0]);}}
      return {pts,leak};};
    const main=path(S.ta);
    if(S.modes)for(const f of [0.25,0.55,0.85]){const m=path(tmax*f);st.poly(m.pts,alpha(COL.im,.75),2);}
    st.poly(main.pts,COL.hl,4.6);for(const q of main.pts.length<40?main.pts.slice(2,-1):[])st.dot(q,5,COL.hl);
    // pulso que recorre el rayo principal
    {let L=0;const seg=[];for(let i=1;i<main.pts.length;i++){const d=v3.len(v3.sub(main.pts[i],main.pts[i-1]));seg.push(d);L+=d;}let s=S.t*L;for(let i=0;i<seg.length;i++){if(s<=seg[i]){const p=v3.add(main.pts[i],v3.mul(v3.sub(main.pts[i+1],main.pts[i]),s/seg[i]));st.dot(p,11,COL.hl);break;}s-=seg[i];}}
    // ensanchamiento del pulso a la salida
    const D=(S.nn-S.nc)/S.nn,Lm=S.L*1e3,dtStep=Lm*S.nn/C0*(S.nn/S.nc-1),dtGrad=Lm*S.nn*D*D/(8*C0),dtv=S.prof==='step'?dtStep:dtGrad;
    const ns=dtv*1e9,w0=Math.max(0.3,ns*0.06);pp.o.x=[-3*w0,Math.max(2,ns+4*w0)];pp.o.title='Pulso de salida tras '+S.L.toFixed(1)+' km: suma de modos (Δt = '+fu(dtv,'s')+')';pp.begin();
    const M=24,tot=[];for(let t=pp.o.x[0];t<=pp.o.x[1];t+=(pp.o.x[1]-pp.o.x[0])/400){let v=0;for(let m=0;m<M;m++){const d=ns*(m/(M-1))**(S.prof==='step'?1:1);v+=Math.exp(-(((t-d)/w0)**2));}tot.push([t,v]);}
    const mx=Math.max(...tot.map(p=>p[1]));pp.fill(tot.map(([t,v])=>[t,v/mx]),alpha(COL.re,.15));pp.curve(tot.map(([t,v])=>[t,v/mx]),COL.re,2.2);
    for(let m=0;m<M;m+=4){const d=ns*m/(M-1),q=[];for(let t=d-3*w0;t<=d+3*w0;t+=0.02)q.push([t,Math.exp(-(((t-d)/w0)**2))*0.45]);pp.curve(q,alpha(COL.im,.55),1.1);}
    const B=1/(2*dtv),Vn=PI*S.d*1e-6*NA/(S.lam*1e-9);
    pill.set(main.leak?'no':'ok',main.leak?'Fuera del cono: el rayo se escapa por la cubierta':'Dentro del cono: el rayo queda guiado');
    rd.set(`AN = √(nₙ² − n_c²) = <span class="h">${NA.toFixed(4)}</span><br>θₐ máx = <span class="h">${tmax.toFixed(2)}°</span> · θ<sub>ic</sub> = <span>${(Math.asin(S.nc/S.nn)*180/PI).toFixed(2)}°</span><br>Δ = <span>${(100*D).toFixed(2)} %</span> · Δt = <span>${fu(dtv,'s')}</span> en ${S.L.toFixed(1)} km<br>tasa máxima aprox. 1/(2Δt) = <span>${fu(B,'bit/s')}</span><br>V = πdAN/λ = <span>${Vn.toFixed(2)}</span> → ${Vn<2.405?'<span class="g">monomodo</span>: no hay dispersión modal':'<span>≈ '+Math.round(Vn*Vn/(S.prof==='step'?2:4))+' modos</span>'}<br>tras ${S.L.toFixed(1)} km llega el <span class="h">${fx(100*10**(-S.at*S.L/10),2)} %</span> de la potencia`);
    ft.set(TX`\mathrm{AN}=\sqrt{n_n^2-n_c^2}=\sqrt{${tnz(S.nn,3)}^2-${tnz(S.nc,3)}^2}=${tnz(NA,4)}`,TX`\theta_{a,\max}=\arcsin(\mathrm{AN})=${tnz(tmax,2)}^\circ,\quad \Delta t_{${S.prof==='step'?'\\text{salto}':'\\text{gradual}'}}=${tsci(dtv,3)}\ \text{s}`);
  }};
}});

// ================= BLOQUE 2 · LÍNEAS DE TRANSMISIÓN · apuntes =================
// ---- piezas de circuito para los diagramas SVG
const SB=(a,b)=>`${a}<tspan baseline-shift="sub" font-size="11">${b}</tspan>`;
const CK={
  res:(x,y,w)=>{let p=`${x},${y} ${x+w*0.12},${y}`;const n=6,s=w*0.76/n;for(let i=0;i<n;i++)p+=` ${x+w*0.12+s*(i+0.5)},${y+(i%2?7:-7)}`;p+=` ${x+w*0.88},${y} ${x+w},${y}`;return DG.ln(p);},
  resV:(x,y1,y2)=>{const h=y2-y1;let p=`${x},${y1} ${x},${y1+h*0.2}`;const n=6,s=h*0.6/n;for(let i=0;i<n;i++)p+=` ${x+(i%2?7:-7)},${y1+h*0.2+s*(i+0.5)}`;p+=` ${x},${y1+h*0.8} ${x},${y2}`;return DG.ln(p);},
  ind:(x,y,w)=>{const a=w*0.15,n=4,s=(w-2*a)/n;let d=`M${x} ${y}L${x+a} ${y}`;for(let i=0;i<n;i++)d+=`A${s/2} ${s/2} 0 0 1 ${x+a+s*(i+1)} ${y}`;d+=`L${x+w} ${y}`;return `<path class="ln" d="${d}"/>`;},
  capV:(x,y1,y2)=>{const m=(y1+y2)/2;return DG.ln(`${x},${y1} ${x},${m-5}`)+DG.ln(`${x-13},${m-5} ${x+13},${m-5}`)+DG.ln(`${x-13},${m+5} ${x+13},${m+5}`)+DG.ln(`${x},${m+5} ${x},${y2}`);},
  src:(x,y1,y2,t)=>{const m=(y1+y2)/2;return DG.ln(`${x},${y1} ${x},${m-16}`)+`<circle class="bx" cx="${x}" cy="${m}" r="16"/><path class="ln" d="M${x-8} ${m}q4 -9 8 0t8 0"/>`+DG.ln(`${x},${m+16} ${x},${y2}`)+DG.t(x-24,m+5,t,'end');},
  boxV:(x,y1,y2,t)=>{const m=(y1+y2)/2;return DG.ln(`${x},${y1} ${x},${m-20}`)+`<rect class="bx" x="${x-11}" y="${m-20}" width="22" height="40" rx="3"/>`+DG.ln(`${x},${m+20} ${x},${y2}`)+DG.t(x+18,m+5,t,'start');}};
const CELDA_SVG=DG.svg(600,215,
  DG.ln('40,50 90,50')+CK.res(90,50,70)+DG.ln('160,50 195,50')+CK.ind(195,50,90)+DG.ln('285,50 560,50')+DG.ln('40,165 560,165')+
  CK.capV(350,50,165)+CK.resV(450,50,165)+DG.dot(40,50)+DG.dot(40,165)+DG.dot(560,50)+DG.dot(560,165)+DG.dot(350,50)+DG.dot(450,50)+DG.dot(350,165)+DG.dot(450,165)+
  DG.t(125,32,'RΔz')+DG.t(240,32,'LΔz')+DG.t(318,112,'CΔz','end')+DG.t(466,112,'GΔz','start')+DG.t(40,112,'v(z,t)','start')+DG.t(560,112,'v(z+Δz,t)','end')+
  DG.ar(48,40,82,40)+DG.t(50,28,'i(z,t)','start')+DG.ar(520,40,554,40)+DG.t(556,28,'i(z+Δz,t)','end')+DG.t(48,66,'E₁','start')+DG.t(356,66,'E₂','start')+
  DG.ln('40,190 560,190')+DG.ln('40,184 40,196')+DG.ln('560,184 560,196')+DG.t(300,208,'Δz'),
  'Celda elemental: R y L en serie modelan los conductores; C y G en paralelo, el dieléctrico. Todos los valores son por unidad de longitud.');
const CARGA_SVG=(gen)=>DG.svg(600,190,
  (gen?CK.src(50,50,150,SB('V','g'))+DG.ln('50,50 70,50')+CK.res(70,50,70)+DG.t(105,34,SB('Z','g'))+DG.ln('140,50 170,50')+DG.ln('50,150 170,150'):DG.ln('120,50 170,50')+DG.ln('120,150 170,150'))+
  `<rect class="bx" x="170" y="40" width="280" height="20" rx="3"/><rect class="bx" x="170" y="140" width="280" height="20" rx="3"/>`+DG.t(310,108,'Z₀, β')+
  DG.ln('450,50 520,50')+DG.ln('450,150 520,150')+CK.boxV(520,50,150,SB('Z','L'))+DG.dot(170,50)+DG.dot(170,150)+DG.dot(450,50)+DG.dot(450,150)+
  DG.t(170,182,'z = −d')+DG.t(450,182,'z = 0')+DG.ar(250,85,370,85)+DG.t(310,78,'V⁺ (incidente)')+`<line class="ln" x1="370" y1="122" x2="250" y2="122" marker-end="url(#ah)" stroke-dasharray="5 4"/>`+DG.t(310,138,'V⁻ = Γ V⁺ (reflejada)'),
  gen?'Generador de tensión V<sub>g</sub> con impedancia Z<sub>g</sub>, línea de impedancia característica Z₀ y longitud l, y carga Z<sub>L</sub>.':'Línea sin pérdidas de impedancia característica Z₀ cargada en z = 0 con una impedancia Z<sub>L</sub>. Se mide a una distancia d de la carga.');

note({id:'lineas',tema:2,sec:'§1.1',title:'La línea de transmisión y la celda elemental',short:'Qué es una línea de transmisión, cuándo hay que tratar un cable como tal y cómo se modela con celdas RLCG de longitud infinitesimal.',img:'pins',
html:TX`<p>Una <b>línea de transmisión</b> es una estructura que guía de forma controlada la onda electromagnética. Tiene un <b>dieléctrico</b>, por donde se propaga la onda, y un <b>material que la limita</b>: un conductor en radiofrecuencia y microondas, u otro dieléctrico en frecuencias ópticas.</p>
<p>Aunque una línea es un caso de guía de ondas, el nombre se reserva para las estructuras de <b>dos o más conductores</b> (coaxial, par bifilar, stripline, microstrip), que pueden propagar una onda <b>TEM</b>. Para ellas existe la teoría de líneas, que hace de puente entre la teoría de campos y la de circuitos. Las estructuras de un solo conductor (las guías del bloque 3) se analizan con modos.</p>
<h2>Cuándo importa la longitud del cable</h2>
<p>En teoría de circuitos los cables no tienen longitud: la tensión es la misma en sus dos extremos. Eso deja de ser cierto cuando la <b>longitud de onda es comparable a la longitud de la línea</b>: la señal tarda en llegar y la tensión cambia de un punto a otro. Un cable de 1 m a 50 Hz (\(\lambda=6000\) km) es un cortocircuito ideal; a 1 GHz (\(\lambda=30\) cm) son varias longitudes de onda.</p>
<h2>1.2 La celda elemental</h2>
<p>Se divide la línea en tramos de longitud \(\Delta z\to0\), tan cortos que en cada uno no hay efectos de propagación y se pueden usar las leyes de Kirchhoff. Cada tramo es una <b>celda elemental</b> con cuatro elementos concentrados, proporcionales a \(\Delta z\):</p>
${CELDA_SVG}
<table class="tb"><tr><th>Parámetro primario</th><th>Unidades</th><th>Modela</th></tr>
<tr><td>\(L\): inductancia serie</td><td>H/m</td><td>energía almacenada en el campo magnético alrededor de los conductores</td></tr>
<tr><td>\(C\): capacidad en paralelo</td><td>F/m</td><td>energía almacenada en el campo eléctrico del dieléctrico</td></tr>
<tr><td>\(R\): resistencia serie</td><td>Ω/m</td><td>pérdidas óhmicas por la conductividad finita de los conductores</td></tr>
<tr><td>\(G\): conductancia en paralelo</td><td>S/m</td><td>pérdidas en el dieléctrico (conductividad equivalente no nula)</td></tr></table>
<p>Como se dan <b>por unidad de longitud</b>, no dependen de en cuántas celdas se divida la línea: un tramo de longitud \(\Delta z\) tiene \(R\Delta z\), \(L\Delta z\), \(G\Delta z\) y \(C\Delta z\). La línea completa es la concatenación de infinitas celdas: un circuito de elementos concentrados con un comportamiento global <b>distribuido</b>. Si no hay pérdidas, \(R=G=0\) y la celda se reduce a una bobina serie y un condensador en paralelo.</p>
<p>En el laboratorio de la celda elemental se ve cómo una cadena de celdas LC propaga la onda, y por qué hacen falta celdas mucho más cortas que la longitud de onda.</p>`});

note({id:'telegrafista',tema:2,sec:'§1.3',title:'Ecuaciones del telegrafista y propagación de la onda',short:'Kirchhoff en la celda elemental, el paso al límite y la solución de onda: constante de propagación γ, impedancia característica Z₀, velocidad de fase y longitud de onda.',img:'osc',
html:TX`<p>En la celda elemental se aplica la ley de tensiones de Kirchhoff a la malla y la de corrientes al nodo \(E_2\):</p>
<div class="eq">\[ \begin{gathered}v(z,t)-R\Delta z\,i(z,t)-L\Delta z\frac{\partial i(z,t)}{\partial t}-v(z+\Delta z,t)=0\\ i(z,t)-G\Delta z\,v(z+\Delta z,t)-C\Delta z\frac{\partial v(z+\Delta z,t)}{\partial t}-i(z+\Delta z,t)=0\end{gathered} \]</div>
<p>Dividiendo por \(\Delta z\) y tomando el límite \(\Delta z\to0\) (la definición de derivada) se obtienen las <b>ecuaciones del telegrafista</b>, que rigen la línea en el dominio del tiempo:</p>
<div class="eq">\[ \frac{\partial v(z,t)}{\partial z}=-Ri(z,t)-L\frac{\partial i(z,t)}{\partial t},\qquad \frac{\partial i(z,t)}{\partial z}=-Gv(z,t)-C\frac{\partial v(z,t)}{\partial t} \]</div>
<p>En régimen permanente sinusoidal la derivada temporal se sustituye por \(j\omega\):</p>
<div class="eq">\[ \frac{dV(z)}{dz}=-(R+j\omega L)\,I(z),\qquad \frac{dI(z)}{dz}=-(G+j\omega C)\,V(z) \]</div>
<h2>1.3.1 La ecuación de onda</h2>
<p>Derivando la primera y sustituyendo la segunda se desacoplan tensión y corriente:</p>
<div class="eq">\[ \frac{d^2V(z)}{dz^2}-\gamma^2V(z)=0,\qquad \frac{d^2I(z)}{dz^2}-\gamma^2I(z)=0,\qquad \gamma=\sqrt{(R+j\omega L)(G+j\omega C)}=\alpha+j\beta \]</div>
<p>La <b>constante de propagación</b> \(\gamma\) es compleja y depende de la frecuencia: la parte real \(\alpha\) [Np/m] es la atenuación y la imaginaria \(\beta\) [rad/m], la variación de fase. La solución general es la suma de una onda <b>progresiva</b> (hacia \(+z\)) y otra <b>regresiva</b> (hacia \(-z\)):</p>
<div class="eq">\[ V(z)=V_0^+e^{-\gamma z}+V_0^-e^{\gamma z},\qquad I(z)=\frac{V_0^+}{Z_0}e^{-\gamma z}-\frac{V_0^-}{Z_0}e^{\gamma z} \]</div>
<p>Al sustituir \(V(z)\) en la primera ecuación del telegrafista aparece el cociente entre tensión y corriente de cada onda, que es constante a lo largo de toda la línea: la <b>impedancia característica</b>.</p>
<div class="eq">\[ Z_0=\frac{V_0^+}{I_0^+}=-\frac{V_0^-}{I_0^-}=\frac{R+j\omega L}{\gamma}=\sqrt{\frac{R+j\omega L}{G+j\omega C}} \]</div>
<p>El signo menos de la onda regresiva refleja que su corriente circula en sentido contrario. Un punto de fase constante cumple \(\omega t-\beta z=\text{cte}\), de donde salen la velocidad de fase y la longitud de onda:</p>
<div class="eq">\[ v_p=\frac{dz}{dt}=\frac{\omega}{\beta},\qquad \lambda=\frac{v_p}{f}=\frac{2\pi}{\beta} \]</div>
<div class="def"><b>Analogía con la onda plana.</b> El tratamiento es idéntico al del bloque 1 cambiando el campo eléctrico por la tensión y el magnético por la corriente: \(Z_0\) hace el papel de \(\eta\), y \(\gamma\) el de la constante de propagación del medio.</div>`});

note({id:'campos_lt',tema:2,sec:'§2.6',title:'Parámetros primarios a partir de los campos',short:'Cómo se obtienen L, C, R y G de una línea cualquiera igualando las energías y las pérdidas de los campos con las de los elementos del circuito.',img:'spec',
html:TX`<p>El modelo circuital necesita los cuatro parámetros primarios. Se obtienen de los <b>campos estáticos</b> en la sección transversal \(S\) de la línea, con los contornos \(C_1\) y \(C_2\) de sus dos conductores, para un tramo de 1 m.</p>
<h2>2.3.2 Inductancia y capacidad</h2>
<p>La energía magnética media por unidad de longitud, integrada sobre la sección, debe coincidir con la de una bobina recorrida por \(I_0\); y la eléctrica, con la de un condensador a tensión \(V_0\):</p>
<div class="eq">\[ W_m=\frac{\mu}{4}\int_S\vec H\cdot\vec H^*ds=\frac14L|I_0|^2\ \Rightarrow\ L=\frac{\mu}{|I_0|^2}\int_S\vec H\cdot\vec H^*ds\ \ [\text{H/m}] \]</div>
<div class="eq">\[ W_e=\frac{\varepsilon'}{4}\int_S\vec E\cdot\vec E^*ds=\frac14C|V_0|^2\ \Rightarrow\ C=\frac{\varepsilon'}{|V_0|^2}\int_S\vec E\cdot\vec E^*ds\ \ [\text{F/m}] \]</div>
<h2>2.3.3 Resistencia y conductancia</h2>
<p>La potencia disipada en los conductores (con resistencia superficial \(R_s\)) y en el dieléctrico (con \(\varepsilon''\)) se iguala a la de \(R\) y \(G\):</p>
<div class="eq">\[ R=\frac{R_s}{|I_0|^2}\oint_{C_1+C_2}\vec H\cdot\vec H^*dl\ \ [\Omega/\text{m}],\qquad G=\frac{\omega\varepsilon''}{|V_0|^2}\int_S\vec E\cdot\vec E^*ds\ \ [\text{S/m}] \]</div>
<h2>Ejemplo: línea de placas paralelas (microstrip ideal)</h2>
<p>Con una pista de anchura \(W\) sobre un sustrato de espesor \(d\) y despreciando el desbordamiento, los campos son uniformes entre las placas y las integrales dan el condensador y la bobina de placas paralelas:</p>
<table class="tb"><tr><th>Parámetro</th><th>Placas paralelas</th><th>Coaxial (radios \(a\lt b\))</th></tr>
<tr><td>\(L\)</td><td>\(\mu d/W\)</td><td>\(\frac{\mu}{2\pi}\ln\frac ba\)</td></tr>
<tr><td>\(C\)</td><td>\(\varepsilon'W/d\)</td><td>\(\frac{2\pi\varepsilon'}{\ln(b/a)}\)</td></tr>
<tr><td>\(R\)</td><td>\(2R_s/W\)</td><td>\(\frac{R_s}{2\pi}\left(\frac1a+\frac1b\right)\)</td></tr>
<tr><td>\(G\)</td><td>\(\omega\varepsilon''W/d\)</td><td>\(\frac{2\pi\omega\varepsilon''}{\ln(b/a)}\)</td></tr></table>
<p>Si \(W\) aumenta, la capacidad crece y la inductancia disminuye; si el sustrato es más grueso, la capacidad baja. En todos los casos \(LC=\mu\varepsilon'\): para una onda TEM, \(\beta=\omega\sqrt{LC}=\omega\sqrt{\mu\varepsilon'}\) no depende de la geometría.</p>`});

note({id:'perturbacion',tema:2,sec:'§2.8',title:'Método de la perturbación para la atenuación',short:'La atenuación se obtiene directamente de las pérdidas por unidad de longitud y la potencia que viaja, sin pasar por los parámetros primarios.',img:'osc',
html:TX`<p>El <b>método de la perturbación</b> calcula la constante de atenuación a partir de los campos de la línea sin pérdidas, tratando las pérdidas como una pequeña perturbación. Da el mismo resultado que los parámetros primarios, pero sin necesidad de calcularlos.</p>
<p>Sin reflexiones, la potencia que viaja por la línea decae como el cuadrado del campo:</p>
<div class="eq">\[ P(z)=P_0e^{-2\alpha z}\ \Rightarrow\ P_{\text{loss}}=-\frac{\partial P}{\partial z}=2\alpha P(z)\ \Rightarrow\ \alpha=\frac{P_{\text{loss}}}{2P_0} \]</div>
<p>donde \(P_{\text{loss}}\) son las pérdidas por unidad de longitud. Para el <b>coaxial</b>, con \(E_\rho=\frac{V_0}{\rho\ln(b/a)}\) y \(H_\phi=\frac{I_0}{2\pi\rho}\):</p>
<div class="eq">\[ P_0=\frac12\mathrm{Re}\int_S\vec E\times\vec H^*\cdot d\vec s=\frac{|V_0|^2}{2Z_0} \]</div>
<div class="eq">\[ P_{lc}=\frac{R_s}{2}\oint|\vec H_t|^2dl=\frac{R_s|V_0|^2}{4\pi Z_0^2}\left(\frac1a+\frac1b\right),\qquad P_{ld}=\frac{\omega\varepsilon''}{2}\int|\vec E|^2ds=\frac{\pi\omega\varepsilon''|V_0|^2}{\ln(b/a)} \]</div>
<p>Dividiendo por \(2P_0\) se recuperan las dos contribuciones de la atenuación:</p>
<div class="eq">\[ \alpha_c=\frac{R_s}{2\eta\ln(b/a)}\left(\frac1a+\frac1b\right),\qquad \alpha_d=\frac{\omega\varepsilon''\eta}{2}=\frac{k\tan\delta}{2} \]</div>
<p>La atenuación del dieléctrico, \(\alpha_d=\frac k2\tan\delta\), vale para cualquier onda TEM: solo depende del material, no de la geometría.</p>`});

// ================= BLOQUE 2 · LÍNEAS DE TRANSMISIÓN · laboratorios (1/2) =================
// ---- utilidades de líneas
const cxS=(z,d=2,u='')=>{const r=z[0],i=z[1];if(!isFinite(r)||Math.abs(r)>1e7)return '∞'+(u?' '+u:'');const a=Math.abs(i)<5e-13*Math.max(1,Math.abs(r))?0:i;return fx(r,d)+(a?(a<0?' − j':' + j')+fx(Math.abs(a),d):'')+(u?' '+u:'');};
const cxT=(z,d=2)=>{const r=z[0],i=z[1];if(!isFinite(r)||Math.abs(r)>1e7)return '\\infty';const a=Math.abs(i)<5e-13*Math.max(1,Math.abs(r))?0:i;return tnz(r,d)+(a?(a<0?'-j':'+j')+tnz(Math.abs(a),d):'');};
const cxP=(z,d=3)=>fx(cx.abs(z),d)+'∠'+(cx.abs(z)<1e-9?'0':(cx.arg(z)*180/PI).toFixed(1))+'°';
const gam=(ZL,Z0)=>{if(!isFinite(ZL[0])||ZL[0]>1e8)return [1,0];return cx.div(cx.sub(ZL,Z0),cx.add(ZL,Z0));};
const zFromG=(G,Z0)=>{const d=cx.sub([1,0],G);if(cx.abs(d)<1e-9)return [Infinity,0];return cx.mul(Z0,cx.div(cx.add([1,0],G),d));};
const gShift=(G,bd)=>cx.mul(G,[Math.cos(-2*bd),Math.sin(-2*bd)]);// Γ(−d) = Γ e^{−j2βd}
// línea bifilar en 3D: tensión como campo E entre conductores y corriente como flechas sobre ellos
function tline3(st,{x0=-2.35,x1=2.05,n=46,V,I,sep=0.5,load='R',gen=true,vk=0.45,ik=0.5,lab=true}){
  const r=.05,dx=(x1-x0)/n,cu={metal:1,n:18};
  st.tube([x0,sep,0],[x1,sep,0],r,MAT.cobre,cu);st.tube([x0,-sep,0],[x1,-sep,0],r,MAT.cobre,cu);
  // mapa de tensión entre los conductores (azul +, naranja −) y campo E
  if(V){st.surf(90,1,(u,v)=>[[x0+(x1-x0)*u,sep-r-(2*sep-2*r)*v,0],fieldCol(V(u)*.5,.5,.02)]);
    for(let i=1;i<n;i+=2){const u=i/n,x=x0+(x1-x0)*u,v=V(u),q=Math.min(.86,Math.abs(v)*vk)*sep;if(q>.05){const s=Math.sign(v);st.arrow([x,s*q,0],[x,-s*q,0],COL.re,2.2,8);}}
    // perfil de la tensión sobre la línea
    const c=[],bs=[];for(let i=0;i<=120;i++){const u=i/120,x=x0+(x1-x0)*u;c.push([x,sep+.62+V(u)*.2,0]);bs.push([x,sep+.62,0]);}wave3(st,c,bs,COL.re,2.8,.2);st.line(bs[0],bs[120],alpha(COL.ink,.4),1);if(lab)st.text([x0-.22,sep+.62,0],'v',COL.ink);}
  if(I)for(let i=1;i<n;i+=3){const u=i/n,x=x0+(x1-x0)*u,c=clamp(I(u),-1.8,1.8),L=c*ik*dx*3;if(Math.abs(L)>0.03){st.arrow([x-L/2,sep,-.13],[x+L/2,sep,-.13],COL.im,3,9);st.arrow([x+L/2,-sep,-.13],[x-L/2,-sep,-.13],COL.im,3,9);}}
  if(gen){st.box(x0-.42,-sep-.16,-.24,x0-.02,sep+.16,.24,'#e6e8ec',{});st.disc([x0-.22,.12,-.245],[0,0,-1],.13,MAT.grafito);const w=[];for(let i=0;i<=20;i++)w.push([x0-.3+.16*i/20,.12+.055*Math.sin(TAU*i/20),-.26]);st.poly(w,'#7fd0ff',2.2);st.tube([x0-.05,sep,0],[x0+.03,sep,0],.085,MAT.laton,cu);st.tube([x0-.05,-sep,0],[x0+.03,-sep,0],.085,MAT.laton,cu);}
  if(load==='cc'){st.box(x1-.04,-sep-.09,-.09,x1+.04,sep+.09,.09,MAT.cobre,{metal:1});if(lab)st.text([x1+.14,0,0],'corto',COL.ink,'left');}
  else if(load==='R'){resistor(st,x1,sep,-sep,0,lab?'ZL':'');}
  else if(load==='ca'){for(const y of [sep,-sep])st.tube([x1-.02,y,0],[x1+.05,y,0],.085,MAT.pe,cu);if(lab)st.text([x1+.14,0,0],'abierto',COL.ink,'left');}
}
const LTPRE=[['Adaptada (Z₀)',50,0],['Cortocircuito',0,0],['Circuito abierto',1e9,0],['25 Ω',25,0],['100 Ω',100,0],['50 + j50 Ω',50,50],['20 − j35 Ω',20,-35]];

// ---------- la celda elemental
mod({id:'celda',tema:2,sec:'§1.2',title:'De la cadena de celdas LC a la línea continua',is3d:true,
short:'Una escalera de bobinas y condensadores ya propaga ondas. Con celdas mucho más cortas que λ se comporta como la línea; si son largas, aparece una frecuencia de corte.',
theory:TX`<p>El modelo de la línea es una cadena de celdas elementales. Con \(R=G=0\), cada celda de longitud \(\Delta z\) tiene una bobina \(L\Delta z\) en serie y un condensador \(C\Delta z\) en paralelo. ¿Por qué la celda debe ser infinitesimal? Una escalera LC de celdas <i>finitas</i> también propaga ondas, pero cada celda introduce un desfase \(\theta\) que cumple</p>
<div class="eq">\[ \begin{gathered}\cos\theta=1-\frac{\omega^2LC\,\Delta z^2}{2}\qquad\text{(escalera LC)}\\ \theta=\beta\Delta z=\omega\sqrt{LC}\,\Delta z\qquad\text{(línea continua)}\end{gathered} \]</div>
<p>Las dos coinciden cuando \(\omega\sqrt{LC}\Delta z\ll1\), es decir, cuando la celda es mucho más corta que la longitud de onda (\(\Delta z\ll\lambda/2\pi\)). Si la celda es larga aparece dispersión (la velocidad depende de la frecuencia) y, por encima de</p>
<div class="eq">\[ \omega_c=\frac{2}{\Delta z\sqrt{LC}} \]</div>
<p>la escalera deja de propagar: \(\cos\theta\lt-1\) y la onda se atenúa de celda en celda aunque no haya ninguna resistencia. Es un filtro paso bajo. En el límite \(\Delta z\to0\), \(\omega_c\to\infty\) y se recupera la línea, que propaga todas las frecuencias con \(v_p=1/\sqrt{LC}\).</p>
<p>La línea del laboratorio tiene \(L=250\) nH/m y \(C=100\) pF/m: \(Z_0=\sqrt{L/C}=50\ \Omega\) y \(v_p=2\cdot10^8\) m/s, como un coaxial de polietileno.</p>`,
observe:['Con 40 celdas por metro la tensión de los nodos sigue a la línea continua casi perfectamente.','Con pocas celdas la onda de la escalera se retrasa respecto a la continua: va más despacio.','Por encima de la frecuencia de corte la tensión cae celda a celda sin avanzar: la escalera es un filtro paso bajo.'],
mount({stage,panel}){
  const S={N:12,lf:8.3,t:0};let Lp=250e-9,Cp=100e-12;const LEN=1;
  const st=new Stage3D(stage,{scale:1,views:{'3d':['3D',-0.45,-0.3,1],front:['De frente',0,0,0]},label:'Cadena de celdas LC'});
  const pv=new Plot2D(stage,{height:'190px',x:[0,1],y:[-1.4,1.4],xt:'num',xl:'z (m)',title:'Tensión en los nodos de la escalera (puntos) y en la línea continua (línea)'});
  const pd=new Plot2D(stage,{height:'180px',x:[7,10],y:[0,1.15],xt:'num',xl:'log₁₀ f (Hz)',title:'Velocidad de fase de la escalera / velocidad de la línea'});
  const ft=FTCard(stage,'Desfase por celda');
  let sec=Sec(panel,'Escalera');
  Slider(sec,{label:'Celdas por metro',min:2,max:60,step:1,value:S.N,on:v=>S.N=v});
  const sf=Slider(sec,{label:'Frecuencia',min:7,max:10,step:0.01,value:S.lf,fmt:v=>fu(10**v,'Hz'),on:v=>S.lf=v});
  sec=Sec(panel,'Línea que se imita');
  Slider(sec,{label:'L',min:100,max:1000,step:5,value:250,fmt:v=>v+' nH/m',on:v=>Lp=v*1e-9});
  Slider(sec,{label:'C',min:20,max:250,step:1,value:100,fmt:v=>v+' pF/m',on:v=>Cp=v*1e-12});
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','tensión (campo E en cada condensador)'],['--im','corriente en las bobinas'],['--hl','línea continua']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.35;
    const f=10**S.lf,w=TAU*f,dz=LEN/S.N,c=1-w*w*Lp*Cp*dz*dz/2,bc=w*Math.sqrt(Lp*Cp);
    let th,att=0;if(c>=-1)th=Math.acos(c);else{th=PI;att=Math.acosh(-c);}
    const fc=2/(dz*Math.sqrt(Lp*Cp))/TAU;
    const node=n=>{const m=Math.exp(-att*n);return m*Math.cos(S.t-th*n);};
    const cont=z=>Math.cos(S.t-bc*z);
    st.begin(dt);const x0=-2.3,x1=2.3,X=z=>x0+(x1-x0)*z/LEN,sep=0.5;
    const wc=MAT.cobre,cw=.032,cu={metal:1,n:12};st.box(x0-.15,-sep-.1,-.42,x1+.15,-sep-.03,.42,MAT.fr4,{});st.box(x0-.1,-sep-.03,-.12,x1+.1,-sep,.12,MAT.cobre,{metal:1});
    for(let n=0;n<S.N;n++){const xa=X(n*dz),xb=X((n+1)*dz),m1=xa+(xb-xa)*0.18,m2=xb-(xb-xa)*0.18;
      st.tube([xa,sep,0],[m1,sep,0],cw,wc,cu);st.tube([m2,sep,0],[xb,sep,0],cw,wc,cu);const cr=Math.min(.13,(xb-xa)*.3);
      const coil=[];const turns=Math.max(2,Math.min(8,Math.round(60/S.N))),kn=turns*(S.N>30?9:16);for(let k=0;k<=kn;k++){const u=k/kn,a=TAU*turns*u;coil.push([m1+(m2-m1)*u,sep+cr*Math.sin(a),cr*Math.cos(a)]);}for(let k=1;k<coil.length;k++)st.gl?st.seg(coil[k-1],coil[k],Math.min(.022,(m2-m1)/turns*.3),rgba(MAT.cobre),1):st.line(coil[k-1],coil[k],MAT.cobre,2);
      const cur=(node(n)-node(n+1));if(Math.abs(cur)>0.03)arrow3(st,[(m1+m2)/2-0.15*Math.sign(cur),sep+0.22,0],[(m1+m2)/2+0.15*Math.sign(cur),sep+0.22,0],alpha(COL.im,.3+0.7*Math.min(1,Math.abs(cur))),1.6,6);}
    for(let n=0;n<=S.N;n++){const x=X(n*dz),v=node(n);const pw=Math.min(0.17,1.1/S.N+0.02);st.tube([x,sep,0],[x,0.07,0],.018,MAT.alu,{metal:1,n:8});st.tube([x,-sep,0],[x,-0.07,0],.018,MAT.alu,{metal:1,n:8});st.dot([x,sep,0],4,MAT.laton,1);
      st.box(x-pw,.055,-.17,x+pw,.085,.17,MAT.acero,{metal:1});st.box(x-pw,-.085,-.17,x+pw,-.055,.17,MAT.acero,{metal:1});st.box(x-pw*.94,-.055,-.16,x+pw*.94,.055,.16,fieldCol(v,.8,.08),{tr:true,flat:true});
      
      st.line([x,sep,0],[x,sep+0.55+0.35*v,0],alpha(COL.re,.35),1);st.dot([x,sep+0.55+0.35*v,0],7,COL.re);}
    const cc=[];for(let i=0;i<=200;i++){const z=LEN*i/200;cc.push([X(z),sep+0.55+0.35*cont(z),0]);}st.poly(cc,COL.hl,2.4);
    pv.begin();const a=[];for(let i=0;i<=400;i++){const z=LEN*i/400;a.push([z,cont(z)]);}pv.curve(a,COL.hl,1.8);for(let n=0;n<=S.N;n++)pv.stem(n*dz,node(n),COL.re,3.4,1.2);
    pd.begin();const q=[];for(let lf=7;lf<=10;lf+=0.005){const ww=TAU*10**lf,cq=1-ww*ww*Lp*Cp*dz*dz/2;q.push([lf,cq>=-1?(ww*Math.sqrt(Lp*Cp)*dz)/Math.acos(Math.max(-1,cq)):null]);}
    pd.hline(1,alpha(COL.hl,.8),[5,4],1.4);pd.curve(q,COL.re,2.2);pd.vline(Math.log10(fc),COL.ink,[3,3]);pd.label(Math.min(9.95,Math.log10(fc)+0.03),0.12,'fc = '+fu(fc,'Hz'),COL.ink);pd.dot(S.lf,c>=-1?bc*dz/th:0,COL.ink,5);
    const lam=1/(f*Math.sqrt(Lp*Cp));
    pill.set(att>0?'no':(bc*dz<0.3?'ok':'info'),att>0?'Por encima del corte: la escalera no propaga':(bc*dz<0.3?'Celdas cortas: equivale a la línea':'Celdas largas: hay dispersión'));
    rd.set(`cada celda: LΔz = <span>${fu(Lp*dz,'H')}</span>, CΔz = <span>${fu(Cp*dz,'F')}</span> · Z₀ = <span>${Math.sqrt(Lp/Cp).toFixed(1)} Ω</span><br>Δz = <span>${fu(dz,'m')}</span> · λ = <span>${fu(lam,'m')}</span> → <span class="h">${(lam/dz).toFixed(1)} celdas por λ</span><br>desfase por celda: escalera <span>${(th*180/PI).toFixed(2)}°</span>, línea <span>${(bc*dz*180/PI).toFixed(2)}°</span>${att>0?'<br>atenuación por celda <span class="h">'+(8.686*att).toFixed(2)+' dB</span>':''}<br>frecuencia de corte f<sub>c</sub> = <span>${fu(fc,'Hz')}</span>`);
    ft.set(TX`\cos\theta=1-\frac{\omega^2LC\Delta z^2}{2}=${tnz(c,4)}`,att>0?TX`\cos\theta\lt-1:\ \text{onda evanescente},\ \alpha\Delta z=${tnz(att,3)}\ \text{Np}`:TX`\theta=${tnz(th*180/PI,2)}^\circ\ \text{frente a}\ \beta\Delta z=${tnz(bc*dz*180/PI,2)}^\circ`);
  }};
}});

// ---------- propagación en la línea: γ y Z₀
const LINES=[['Coaxial ideal (50 Ω)',0,250e-9,0,100e-12,1e8],['RG-58 a 100 MHz',1.2,250e-9,1.26e-5,100e-12,1e8],['Par trenzado a 1 MHz',0.3,525e-9,1e-6,52e-12,1e6],['Línea telefónica a 1 kHz',0.17,600e-9,0,50e-12,1e3],['Heaviside: R/L = G/C',2,250e-9,8e-4,100e-12,1e6]];
mod({id:'propagacion',tema:2,sec:'§1.4',title:'Propagación en la línea: γ, Z₀ y pérdidas',is3d:true,
short:'Con los parámetros R, L, G y C se obtienen la atenuación, la constante de fase y la impedancia característica. Líneas sin pérdidas, de bajas pérdidas y la condición de Heaviside.',
theory:TX`<p>La constante de propagación y la impedancia característica de una línea general son</p>
<div class="eq">\[ \gamma=\alpha+j\beta=\sqrt{(R+j\omega L)(G+j\omega C)},\qquad Z_0=\sqrt{\frac{R+j\omega L}{G+j\omega C}} \]</div>
<h2>1.4 Línea sin pérdidas</h2>
<p>Con \(R=G=0\) la constante de propagación es imaginaria pura y la impedancia característica, real:</p>
<div class="eq">\[ \begin{gathered}\gamma=j\omega\sqrt{LC},\quad \alpha=0,\quad \beta=\omega\sqrt{LC}\\ Z_0=\sqrt{\frac LC},\qquad v_p=\frac{1}{\sqrt{LC}}=\frac{1}{Z_0C},\qquad \lambda=\frac{2\pi}{\omega\sqrt{LC}}\end{gathered} \]</div>
<h2>1.4.1 Línea de bajas pérdidas</h2>
<p>Si \(R\ll\omega L\) y \(G\ll\omega C\), se desprecia \(RG/\omega^2LC\) y se aproxima \(\sqrt{1-x}\approx1-x/2\):</p>
<div class="eq">\[ \begin{gathered}\gamma\approx j\omega\sqrt{LC}\left[1-\frac j2\left(\frac{R}{\omega L}+\frac{G}{\omega C}\right)\right]\\ \beta\approx\omega\sqrt{LC},\qquad \alpha\approx\frac12\left(\frac{R}{Z_0}+GZ_0\right)\ \ \text{Np/m}\end{gathered} \]</div>
<p>La constante de fase es la misma que sin pérdidas y la atenuación solo depende de los elementos de pérdidas. Con \(Z_0\) grande pesan menos las pérdidas de los conductores y más las del dieléctrico.</p>
<h2>Distorsión y condición de Heaviside</h2>
<p>En general \(\alpha\) y \(v_p\) dependen de la frecuencia: las componentes de un pulso llegan con distinta amplitud y retardo y el pulso se deforma. Si \(R/L=G/C\), \(\gamma=\sqrt{RG}+j\omega\sqrt{LC}\) exactamente, con \(\alpha\) constante y \(v_p\) independiente de \(f\): una <b>línea sin distorsión</b>. Heaviside lo usó para mejorar las líneas telefónicas añadiendo bobinas de carga.</p>
<p>El laboratorio calcula \(\gamma\) y \(Z_0\) de forma exacta y los compara con la aproximación de bajas pérdidas.</p>`,
observe:['Sin pérdidas, la tensión y la corriente están en fase y avanzan sin atenuarse.','En la línea telefónica a 1 kHz ωL es mucho menor que R: Z₀ es grande y compleja (fase cercana a −45°) y la aproximación de bajas pérdidas falla.','Con R/L = G/C la velocidad y la atenuación no cambian con la frecuencia: las curvas inferiores son planas.'],
mount({stage,panel}){
  const S={R:1.2,L:250e-9,G:1.26e-5,C:100e-12,f:1e8,t:0};
  const st=new Stage3D(stage,{scale:.9,views:{'3d':['3D',-0.5,-0.3,1],front:['De frente',0,0,0]},label:'Onda en una línea con pérdidas'});
  const pz=new Plot2D(stage,{height:'180px',x:[0,3],y:[-1.15,1.15],xt:'num',xl:'z / λ',title:'v(z,t) (azul) y Z₀·i(z,t) (naranja) con la envolvente e^{−αz}'});
  const pf=new Plot2D(stage,{height:'180px',x:[2,10],y:[0,1.2],xt:'num',xl:'log₁₀ f (Hz)',title:'Dispersión: vp / vp(∞) (azul) y fase de Z₀ / 45° (naranja)'});
  const ft=FTCard(stage,'Constante de propagación e impedancia característica');
  let sec=Sec(panel,'Parámetros por metro');
  const sR=Slider(sec,{label:'R',min:-3,max:1,step:0.01,value:Math.log10(S.R),fmt:v=>v<=-2.99?'0':fu(10**v,'Ω/m'),on:v=>S.R=v<=-2.99?0:10**v});
  const sL=Slider(sec,{label:'L',min:-7.5,max:-5.5,step:0.01,value:Math.log10(S.L),fmt:v=>fu(10**v,'H/m'),on:v=>S.L=10**v});
  const sG=Slider(sec,{label:'G',min:-8,max:-2,step:0.01,value:Math.log10(S.G),fmt:v=>v<=-7.99?'0':fu(10**v,'S/m'),on:v=>S.G=v<=-7.99?0:10**v});
  const sC=Slider(sec,{label:'C',min:-11.5,max:-9.5,step:0.01,value:Math.log10(S.C),fmt:v=>fu(10**v,'F/m'),on:v=>S.C=10**v});
  const sF=Slider(sec,{label:'Frecuencia',min:2,max:10,step:0.01,value:Math.log10(S.f),fmt:v=>fu(10**v,'Hz'),on:v=>S.f=10**v});
  sec=Sec(panel,'Líneas de ejemplo');
  Btns(sec,LINES.map(([n,R,L,G,C,f])=>[n,()=>{S.R=R;S.L=L;S.G=G;S.C=C;S.f=f;sR.set(R?Math.log10(R):-3);sL.set(Math.log10(L));sG.set(G?Math.log10(G):-8);sC.set(Math.log10(C));sF.set(Math.log10(f));}]));
  const pl=Player(sec,{label:'▶ Propagar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','tensión (campo E)'],['--im','corriente']]);
  const prop=(f)=>{const w=TAU*f,Zs=[S.R,w*S.L],Yp=[S.G,w*S.C];const g=cx.sqrt(cx.mul(Zs,Yp));const Z0=cx.sqrt(cx.div(Zs,Yp));return {g,Z0,w};};
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.35;
    const {g,Z0,w}=prop(S.f),al=g[0],be=g[1],lam=TAU/be,vp=w/be,ph=cx.arg(Z0),aN=al*lam;
    const Z0l=Math.sqrt(S.L/S.C),alA=0.5*(S.R/Z0l+S.G*Z0l),beA=w*Math.sqrt(S.L*S.C);
    const L=3;const Vf=u=>Math.exp(-aN*L*u)*Math.cos(S.t-TAU*L*u),If=u=>Math.exp(-aN*L*u)*Math.cos(S.t-TAU*L*u-ph);
    st.begin(dt);tline3(st,{V:Vf,I:If,load:null,n:54});
    pz.begin();const a=[],b=[],e1=[],e2=[];for(let u=0;u<=L;u+=0.006){const m=Math.exp(-aN*u);a.push([u,m*Math.cos(S.t-TAU*u)]);b.push([u,m*Math.cos(S.t-TAU*u-ph)]);e1.push([u,m]);e2.push([u,-m]);}
    pz.curve(e1,alpha(COL.re,.4),1,[4,3]);pz.curve(e2,alpha(COL.re,.4),1,[4,3]);pz.curve(b,COL.im,1.7,[6,3]);pz.curve(a,COL.re,2.2);
    const vinf=1/Math.sqrt(S.L*S.C);pf.begin();const c1=[],c2=[];for(let lf=2;lf<=10;lf+=0.02){const P=prop(10**lf);c1.push([lf,(P.w/P.g[1])/vinf]);c2.push([lf,Math.abs(cx.arg(P.Z0))/(PI/4)]);}pf.curve(c1,COL.re,2.2);pf.curve(c2,COL.im,1.8);pf.vline(Math.log10(S.f),COL.ink,[4,3]);
    const lowLoss=S.R<0.1*w*S.L&&S.G<0.1*w*S.C,hv=Math.abs(S.R/S.L-S.G/S.C)/(S.R/S.L+S.G/S.C+1e-30)<0.03&&S.R>0;
    pill.set(al<1e-9?'ok':lowLoss?'ok':'info',al<1e-9?'Sin pérdidas: α = 0':hv?'Línea sin distorsión (Heaviside)':lowLoss?'Bajas pérdidas: R ≪ ωL y G ≪ ωC':'Pérdidas altas: la aproximación no vale');
    rd.set(`γ = <span class="h">${fsci(al,3)} + j${fsci(be,4)} m⁻¹</span><br>α = <span>${fsci(8.686*al,3)} dB/m</span> (aprox. ${fsci(8.686*alA,3)})<br>β = <span>${fsci(be,4)} rad/m</span> (aprox. ${fsci(beA,4)})<br>Z₀ = <span class="h">${cxP(Z0,2)} Ω</span><br>v<sub>p</sub> = <span>${fsci(vp,3)} m/s</span> · λ = <span>${fu(lam,'m')}</span>`);
    ft.set(TX`\gamma=\sqrt{(${tsci(S.R,2)}+j\,${tsci(w*S.L,3)})(${tsci(S.G,2)}+j\,${tsci(w*S.C,3)})}`,TX`\gamma=${tsci(al,3)}+j\,${tsci(be,4)}\ \text{m}^{-1},\quad Z_0=${tnz(cx.abs(Z0),2)}\,e^{j${tnz(ph*180/PI,1)}^\circ}\ \Omega`);
  }};
}});

// ---------- línea cargada: onda estacionaria
mod({id:'cargada',tema:2,sec:'§1.5',title:'Línea cargada: reflexión y onda estacionaria',is3d:true,
short:'Una carga distinta de Z₀ obliga a que aparezca una onda reflejada. La suma con la incidente es una onda estacionaria con máximos y mínimos fijos: Γ, ROE y sus posiciones.',
theory:TX`${CARGA_SVG(false)}
<p>Por la línea sin pérdidas viaja la onda progresiva \(V^+(z)=V_0^+e^{-j\beta z}\), para la que \(V/I=Z_0\) en todos los puntos. Pero en la carga, por la ley de Ohm, \(V_L/I_L=Z_L\). Si \(Z_L\ne Z_0\) las dos condiciones son incompatibles con una sola onda: en la carga se excita una <b>onda reflejada</b> (la regresiva de la solución general) con la amplitud y la fase justas para cumplir la condición de contorno.</p>
<div class="eq">\[ V(z)=V_0^+\left[e^{-j\beta z}+\Gamma e^{j\beta z}\right],\qquad I(z)=\frac{V_0^+}{Z_0}\left[e^{-j\beta z}-\Gamma e^{j\beta z}\right] \]</div>
<div class="eq">\[ Z_L=\frac{V(0)}{I(0)}=Z_0\frac{1+\Gamma}{1-\Gamma}\ \Longleftrightarrow\ \Gamma=\frac{V_0^-}{V_0^+}=\frac{Z_L-Z_0}{Z_L+Z_0}=|\Gamma|e^{j\theta} \]</div>
<p>Para cargas pasivas, \(0\le|\Gamma|\le1\). Solo con \(Z_L=Z_0\) (<b>adaptación</b>) no hay reflexión y la amplitud de la tensión es constante.</p>
<h2>1.5.2 Onda estacionaria</h2>
<p>La incidente y la reflejada tienen amplitud constante; lo que cambia con la posición es la fase con la que se suman. A una distancia \(d\) de la carga:</p>
<div class="eq">\[ |V(-d)|=|V_0^+|\,\left|1+|\Gamma|e^{j(\theta-2\beta d)}\right| \]</div>
<p>Cuando la fase \(\theta-2\beta d\) es múltiplo de \(2\pi\) la interferencia es constructiva, \(V_{\max}=|V_0^+|(1+|\Gamma|)\); cuando es múltiplo impar de \(\pi\), destructiva, \(V_{\min}=|V_0^+|(1-|\Gamma|)\). Los máximos y los mínimos están fijos y separados \(\lambda/4\) entre sí: la suma «no viaja», es una <b>onda estacionaria</b>. Se mide con la <b>relación de onda estacionaria</b>:</p>
<div class="eq">\[ S=\mathrm{VSWR}=\frac{V_{\max}}{V_{\min}}=\frac{1+|\Gamma|}{1-|\Gamma|},\qquad 1\le S\lt\infty,\qquad |\Gamma|=\frac{S-1}{S+1} \]</div>
<p>La ROE da el módulo de \(\Gamma\) pero no su fase; la fase se deduce de dónde caen los mínimos. Con un cortocircuito, \(\Gamma=-1\): \(V_{\max}=2|V_0^+|\), \(V_{\min}=0\) y la tensión en la carga es nula aunque haya onda en la línea.</p>`,
observe:['Con la carga adaptada la envolvente es plana: solo hay onda progresiva.','Los máximos de tensión coinciden con mínimos de corriente, y al revés.','Con ZL real y mayor que Z₀ hay un máximo de tensión en la carga; con ZL menor que Z₀, un mínimo.'],
mount({stage,panel}){
  const S={Z0:50,R:100,X:0,t:0,show:'total',f:1e9,vf:.66,Pi:1};
  const st=new Stage3D(stage,{scale:.9,views:{'3d':['3D',-0.5,-0.3,1],front:['De frente',0,0,0]},label:'Línea cargada'});
  const pv=new Plot2D(stage,{height:'210px',x:[-2,0],y:[-2.1,2.1],xt:'num',xl:'z / λ',title:'Tensión instantánea: incidente, reflejada y total, con la envolvente |V|'});
  const pe=new Plot2D(stage,{height:'180px',x:[-2,0],y:[0,2.1],xt:'num',xl:'z / λ',title:'Ondas estacionarias de tensión |V| (azul) y de corriente Z₀|I| (naranja)'});
  const ft=FTCard(stage,'Coeficiente de reflexión y ROE');
  let sec=Sec(panel,'Carga');
  const sZ=Slider(sec,{label:'Z₀ de la línea',min:25,max:150,step:1,value:S.Z0,fmt:v=>v+' Ω',on:v=>S.Z0=v});
  const sR=Slider(sec,{label:'RL',min:0,max:500,step:1,value:S.R,fmt:v=>v>=500?'∞':v+' Ω',on:v=>S.R=v>=500?1e9:v});
  const sX=Slider(sec,{label:'XL',min:-200,max:200,step:1,value:S.X,fmt:v=>v+' Ω',on:v=>S.X=v});
  Btns(sec,LTPRE.map(([n,r,x])=>[n,()=>{S.R=r===50?S.Z0:r;S.X=x;sR.set(S.R>=1e8?500:S.R);sX.set(x);}]));
  sec=Sec(panel,'Señal y cable');
  Slider(sec,{label:'Frecuencia',min:6,max:10.5,step:0.01,value:9,fmt:v=>fu(10**v,'Hz'),on:v=>S.f=10**v});
  Slider(sec,{label:'Factor de velocidad',min:0.4,max:1,step:0.01,value:.66,fmt:v=>v.toFixed(2)+' c',on:v=>S.vf=v});
  Slider(sec,{label:'Potencia incidente',min:-3,max:2,step:0.01,value:0,fmt:v=>fu(10**v,'W'),on:v=>S.Pi=10**v});
  sec=Sec(panel,'Mostrar');
  Seg(sec,{opts:[['ondas','incidente y reflejada'],['total','total']],value:S.show,on:v=>S.show=v});
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','tensión'],['--im','corriente'],['--hl','incidente / reflejada']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.3;
    const Z0=[S.Z0,0],ZL=[S.R,S.X],G=gam(ZL,Z0),aG=cx.abs(G),th=cx.arg(G),Sw=aG<0.9999?(1+aG)/(1-aG):Infinity;
    const ph=[Math.cos(S.t),Math.sin(S.t)];
    const Vc=z=>cx.add([Math.cos(-TAU*z),Math.sin(-TAU*z)],cx.mul(G,[Math.cos(TAU*z),Math.sin(TAU*z)]));// z en λ
    const Ic=z=>cx.sub([Math.cos(-TAU*z),Math.sin(-TAU*z)],cx.mul(G,[Math.cos(TAU*z),Math.sin(TAU*z)]));
    st.begin(dt);const Lz=2;tline3(st,{V:u=>cx.mul(Vc(-Lz+Lz*u),ph)[0],I:u=>cx.mul(Ic(-Lz+Lz*u),ph)[0],load:S.R<0.5&&Math.abs(S.X)<0.5?'cc':S.R>1e8?'ca':'R',n:56});
    pv.begin();const inc=[],ref=[],tot=[],en=[],en2=[];for(let z=-2;z<=0.0001;z+=0.004){const a=Math.cos(S.t-TAU*z),b=aG*Math.cos(S.t+TAU*z+th),m=cx.abs(Vc(z));inc.push([z,a]);ref.push([z,b]);tot.push([z,a+b]);en.push([z,m]);en2.push([z,-m]);}
    pv.curve(en,alpha(COL.re,.45),1.2,[4,3]);pv.curve(en2,alpha(COL.re,.45),1.2,[4,3]);
    if(S.show==='ondas'){pv.curve(inc,COL.hl,1.8);pv.curve(ref,COL.im,1.8,[6,3]);}pv.curve(tot,COL.re,S.show==='ondas'?1.4:2.4);
    pe.begin();const va=[],ia=[];for(let z=-2;z<=0.0001;z+=0.004){va.push([z,cx.abs(Vc(z))]);ia.push([z,cx.abs(Ic(z))]);}pe.fill(va,alpha(COL.re,.08));pe.curve(va,COL.re,2.2);pe.curve(ia,COL.im,1.8,[6,3]);
    // posiciones de máximos y mínimos: θ − 2βd = 2πn (máx) o (2n+1)π (mín)
    let dmax=null,dmin=null;if(aG>1e-3){dmax=((th/(2*TAU))%0.5+0.5)%0.5;dmin=(dmax+0.25)%0.5;for(let k=0;k<4;k++){const a=dmax+k*0.5,b=dmin+k*0.5;if(a<=2){pe.vline(-a,alpha(COL.re,.35),[2,3]);}if(b<=2)pe.vline(-b,alpha(COL.mu,.6),[2,3]);}}
    pe.hline(1+aG,alpha(COL.ink,.5),[3,3]);pe.hline(1-aG,alpha(COL.ink,.5),[3,3]);
    const RL=aG>1e-9?-20*Math.log10(aG):Infinity;
    pill.set(aG<1e-3?'ok':aG>0.999?'no':'info',aG<1e-3?'Adaptada: no hay onda reflejada':aG>0.999?'Reflexión total: |Γ| = 1':'Desadaptada: onda estacionaria');
    rd.set(`Γ = <span class="h">${cxP(G,3)}</span><br>ROE S = <span class="h">${isFinite(Sw)?Sw.toFixed(3):'∞'}</span> · RL = <span>${isFinite(RL)?RL.toFixed(2)+' dB':'∞'}</span><br>V<sub>max</sub> = <span>${(1+aG).toFixed(3)}</span>|V₀⁺| · V<sub>min</sub> = <span>${(1-aG).toFixed(3)}</span>|V₀⁺|${dmax!=null?`<br>primer máximo a d = <span>${dmax.toFixed(3)} λ</span>, primer mínimo a d = <span>${dmin.toFixed(3)} λ</span>`:''}<br>λ = <span>${fu(S.vf*C0/S.f,'m')}</span>${dmin!=null?` → el mínimo está a <span class="h">${fu(dmin*S.vf*C0/S.f,'m')}</span> de la carga`:''}<br>a la carga llegan <span class="h">${fu(S.Pi*(1-aG*aG)+1e-18,'W')}</span> y vuelven <span>${fu(S.Pi*aG*aG+1e-18,'W')}</span><br>tensión máxima en la línea = <span>${fu(Math.sqrt(2*S.Pi*S.Z0)*(1+aG),'V')}</span>`);
    ft.set(TX`\Gamma=\frac{Z_L-Z_0}{Z_L+Z_0}=\frac{${cxT([S.R>1e8?Infinity:S.R,S.X],1)}-${S.Z0}}{${cxT([S.R>1e8?Infinity:S.R,S.X],1)}+${S.Z0}}`,TX`\Gamma=${tnz(aG,3)}\,e^{j${tnz(th*180/PI,1)}^\circ},\quad S=\frac{1+|\Gamma|}{1-|\Gamma|}=${isFinite(Sw)?tnz(Sw,3):'\\infty'}`);
  }};
}});

// ---------- impedancia de entrada y Γ a lo largo de la línea
mod({id:'zin',tema:2,sec:'§1.6',title:'Coeficiente de reflexión e impedancia de entrada',is3d:false,
short:'Al alejarse de la carga, Γ gira sin cambiar de módulo y la impedancia que se ve cambia con la distancia: periódica cada λ/2 e invertida a λ/4.',
theory:TX`<h2>1.5.3 Coeficiente de reflexión a lo largo de la línea</h2>
<p>A una distancia \(d\) de la carga, el cociente entre la onda reflejada y la incidente es</p>
<div class="eq">\[ \Gamma_{in}(-d)=\frac{V_0^-e^{-j\beta d}}{V_0^+e^{j\beta d}}=\Gamma\,e^{-j2\beta d} \]</div>
<p>Su <b>módulo no cambia</b> (las dos ondas tienen amplitud constante); solo gira en el plano complejo, en sentido horario, una vuelta completa cada \(\lambda/2\).</p>
<h2>1.5.4 Impedancia de entrada</h2>
<p>El cociente entre la tensión y la corriente totales sí depende de la posición:</p>
<div class="eq">\[ Z_{in}(-d)=\frac{V(-d)}{I(-d)}=Z_0\frac{1+\Gamma e^{-j2\beta d}}{1-\Gamma e^{-j2\beta d}}=Z_0\frac{Z_L+jZ_0\tan\beta d}{Z_0+jZ_L\tan\beta d} \]</div>
<p>La primera forma es la más intuitiva (desplazar \(\Gamma\) y volver a impedancia); la segunda permite calcular directamente. El producto \(\beta d=2\pi d/\lambda\) es la <b>longitud eléctrica</b>.</p>
<h2>1.7.3 Periodicidad</h2>
<div class="eq">\[ Z_{in}(\lambda/2)=Z_L,\qquad Z_{in}(\lambda/4)=\frac{Z_0^2}{Z_L} \]</div>
<p>Cada media longitud de onda la impedancia se repite, sea cual sea la carga, porque \(\tan\beta d=0\). Un tramo de \(\lambda/4\) se comporta como un <b>inversor de impedancias</b>: convierte un cortocircuito en un circuito abierto, una carga pequeña en una grande, y una capacidad en una inductancia.</p>`,
observe:['El punto de Γ recorre una circunferencia de radio |Γ| en sentido horario: un giro completo cada λ/2.','A λ/4 de un cortocircuito se ve un circuito abierto.','Cuando Γin es real y positivo la impedancia es real y máxima (R = S·Z₀); cuando es real y negativo, real y mínima (R = Z₀/S).'],
mount({stage,panel}){
  const S={Z0:50,R:25,X:30,d:0.1};
  const pg=new Plot2D(stage,{height:'300px',x:[-1.15,1.15],y:[-1.15,1.15],xt:'num',xl:'Re Γ',title:'Plano Γ: la carga (◦) y el coeficiente a la distancia d (•)',equal:true});pg.wrap.style.maxWidth='460px';pg.wrap.style.margin='0 auto 12px';
  const pz=new Plot2D(stage,{height:'210px',x:[0,1],y:[-3,4],xt:'num',xl:'d / λ',title:'Rin/Z₀ (azul) y Xin/Z₀ (naranja) en función de la distancia a la carga'});
  const ft=FTCard(stage,'Impedancia de entrada');
  let sec=Sec(panel,'Carga y línea');
  const sZ=Slider(sec,{label:'Z₀',min:25,max:150,step:1,value:S.Z0,fmt:v=>v+' Ω',on:v=>S.Z0=v});
  const sR=Slider(sec,{label:'RL',min:0,max:500,step:1,value:S.R,fmt:v=>v>=500?'∞':v+' Ω',on:v=>S.R=v>=500?1e9:v});
  const sX=Slider(sec,{label:'XL',min:-200,max:200,step:1,value:S.X,fmt:v=>v+' Ω',on:v=>S.X=v});
  Btns(sec,LTPRE.map(([n,r,x])=>[n,()=>{S.R=r===50?S.Z0:r;S.X=x;sR.set(S.R>=1e8?500:S.R);sX.set(x);}]));
  sec=Sec(panel,'Distancia a la carga');
  const sd=Slider(sec,{label:'d',min:0,max:1,step:0.001,value:S.d,fmt:v=>v.toFixed(3)+' λ',on:v=>S.d=v});
  Btns(sec,[['λ/8',()=>{S.d=0.125;sd.set(S.d);}],['λ/4',()=>{S.d=0.25;sd.set(S.d);}],['λ/2',()=>{S.d=0.5;sd.set(S.d);}]]);
  const pl=Player(sec,{label:'▶ Recorrer la línea'});
  const rd=Read(sec);Legend(sec,[['--re','Rin'],['--im','Xin'],['--hl','Γin(d)']]);
  return {frame(dt){
    if(pl.playing){S.d=(S.d+dt*0.08)%1;sd.set(S.d);}
    const Z0=[S.Z0,0],ZL=[S.R,S.X],G=gam(ZL,Z0),aG=cx.abs(G),Gd=gShift(G,TAU*S.d),Zd=zFromG(Gd,Z0);
    pg.begin();const x=pg.ctx;pg.vline(0,alpha(COL.mu,.6));x.strokeStyle=COL.ink;x.lineWidth=1.4;x.beginPath();x.arc(pg.X(0),pg.Y(0),pg.X(1)-pg.X(0),0,TAU);x.stroke();
    x.strokeStyle=alpha(COL.hl,.8);x.setLineDash([4,3]);x.beginPath();x.arc(pg.X(0),pg.Y(0),(pg.X(1)-pg.X(0))*aG,0,TAU);x.stroke();x.setLineDash([]);
    const arc=[];for(let k=0;k<=80;k++){const g=gShift(G,TAU*S.d*k/80);arc.push(g);}pg.curve(arc,COL.hl,2.6);
    pg.ring(G[0],G[1],COL.ink,6,2);pg.dot(Gd[0],Gd[1],COL.re,6);x.strokeStyle=alpha(COL.re,.6);x.lineWidth=1.4;x.beginPath();x.moveTo(pg.X(0),pg.Y(0));x.lineTo(pg.X(Gd[0]),pg.Y(Gd[1]));x.stroke();
    pg.label(1.02,0.05,'abierto',COL.mu);pg.label(-1.02,0.05,'corto','right'==='right'?COL.mu:COL.mu,'right');pg.label(0.02,-0.06,'Z₀',COL.mu);
    pz.begin();const r=[],xx=[];for(let d=0;d<=1;d+=0.002){const z=zFromG(gShift(G,TAU*d),Z0);r.push([d,isFinite(z[0])?z[0]/S.Z0:null]);xx.push([d,isFinite(z[1])?z[1]/S.Z0:null]);}
    pz.curve(r,COL.re,2.2);pz.curve(xx,COL.im,2);pz.hline(0,alpha(COL.mu,.6));pz.hline(1,alpha(COL.re,.3),[3,3]);[0.25,0.5,0.75].forEach(v=>pz.vline(v,alpha(COL.mu,.4),[2,3]));pz.vline(S.d,COL.ink,[4,3]);
    if(isFinite(Zd[0])){pz.dot(S.d,Zd[0]/S.Z0,COL.re,5);pz.dot(S.d,Zd[1]/S.Z0,COL.im,5);}
    const kind=!isFinite(Zd[0])?'circuito abierto':Math.abs(Zd[1])<1e-3*S.Z0?'resistiva':Zd[1]>0?'inductiva':'capacitiva';
    rd.set(`Γ<sub>L</sub> = <span>${cxP(G,3)}</span><br>Γ<sub>in</sub>(d) = <span class="h">${cxP(Gd,3)}</span> (giro de ${(-720*S.d%360).toFixed(1)}°)<br>Z<sub>in</sub> = <span class="h">${cxS(Zd,2,'Ω')}</span> · ${kind}`);
    const tb=Math.tan(TAU*S.d);
    ft.set(TX`Z_{in}=Z_0\frac{Z_L+jZ_0\tan\beta d}{Z_0+jZ_L\tan\beta d},\quad \beta d=${tnz(360*S.d,1)}^\circ,\ \tan\beta d=${Math.abs(tb)>1e6?'\\infty':tnz(tb,3)}`,TX`Z_{in}=${cxT(Zd,2)}\ \Omega,\quad \Gamma_{in}=${tnz(aG,3)}\,e^{j${tnz(cx.arg(Gd)*180/PI,1)}^\circ}`);
  }};
}});

// ---------- flujo de potencia y pérdidas de retorno
mod({id:'potencia_lt',tema:2,sec:'§1.7',title:'Flujo de potencia y pérdidas de retorno',is3d:false,
short:'La potencia neta que llega a la carga es la incidente menos la reflejada. Pérdidas de retorno, desadaptación y su relación con la ROE.',
theory:TX`<p>La potencia media en un punto de la línea es</p>
<div class="eq">\[ P(z)=\frac12\mathrm{Re}\left[V(z)I^*(z)\right]=\frac{|V_0^+|^2}{2Z_0}\,\mathrm{Re}\left[1-|\Gamma|^2+\Gamma e^{j2\beta z}-\Gamma^*e^{-j2\beta z}\right] \]</div>
<p>Los dos últimos términos forman \(2j\,\mathrm{Im}(\Gamma e^{j2\beta z})\), imaginario puro, y desaparecen al tomar la parte real:</p>
<div class="eq">\[ P=\frac{|V_0^+|^2}{2Z_0}\left(1-|\Gamma|^2\right)=\frac{|V_0^+|^2}{2Z_0}-\frac{|V_0^-|^2}{2Z_0}=P^+-P^- \]</div>
<p>En una línea sin pérdidas la potencia neta es la <b>misma en todos los puntos</b>: lo que entra es lo que se disipa en la carga. Si la carga no está adaptada, parte de la potencia disponible vuelve al generador. Se cuantifica con las <b>pérdidas de retorno</b> (<i>return loss</i>):</p>
<div class="eq">\[ RL=-20\log_{10}|\Gamma|\ \ [\text{dB}],\qquad ML=-10\log_{10}\left(1-|\Gamma|^2\right)\ \ [\text{dB}] \]</div>
<p>Con adaptación, \(\Gamma=0\) y \(RL\to\infty\); con reflexión total, \(RL=0\) dB. Las <b>pérdidas por desadaptación</b> \(ML\) miden cuánto se pierde de la potencia incidente. En una antena, la potencia que se disipa en su impedancia es la radiada: cuanto menor es \(|\Gamma|\), más eficiente es. En la práctica se pide \(RL\gt10\) dB (\(S\lt1.92\)), y a menudo \(S\lt1.5\).</p>`,
observe:['Con S = 2 se refleja un 11 % de la potencia: solo 0.5 dB de pérdida por desadaptación.','Las pérdidas de retorno crecen muy deprisa al acercarse a la adaptación.','La potencia neta no depende de la posición en la línea sin pérdidas: la gráfica de P(z) es plana.'],
mount({stage,panel}){
  const S={S:2};
  const pb=new Plot2D(stage,{height:'150px',x:[0,1],y:[0,1],xt:'num',xl:'',title:'Potencia incidente repartida entre la carga y la reflexión'});
  const pc=new Plot2D(stage,{height:'240px',x:[0,1.3],y:[0,40],xt:'num',xl:'log₁₀ S',title:'Pérdidas de retorno RL (azul) y por desadaptación ML ×10 (naranja), en dB'});
  const ft=FTCard(stage,'Potencia en la línea');
  let sec=Sec(panel,'Desadaptación');
  const ss=Slider(sec,{label:'ROE S',min:0,max:1.3,step:0.001,value:Math.log10(S.S),fmt:v=>(10**v).toFixed(3),on:v=>S.S=10**v});
  Btns(sec,[['S = 1.2',()=>{S.S=1.2;ss.set(Math.log10(1.2));}],['S = 1.5',()=>{S.S=1.5;ss.set(Math.log10(1.5));}],['S = 2',()=>{S.S=2;ss.set(Math.log10(2));}],['RL = 10 dB',()=>{const g=10**(-0.5);S.S=(1+g)/(1-g);ss.set(Math.log10(S.S));}],['S = 5',()=>{S.S=5;ss.set(Math.log10(5));}]]);
  const rd=Read(sec);Legend(sec,[['--re','potencia entregada'],['--im','potencia reflejada']]);
  return {frame(){
    const g=(S.S-1)/(S.S+1),Pr=g*g,Pt=1-Pr,RL=g>1e-9?-20*Math.log10(g):Infinity,ML=-10*Math.log10(Pt);
    pb.begin();const x=pb.ctx,y0=pb.Y(0.72),y1=pb.Y(0.3),X0=pb.X(0),X1=pb.X(1);x.fillStyle=alpha(COL.re,.75);x.fillRect(X0,y0,(X1-X0)*Pt,y1-y0);x.fillStyle=alpha(COL.im,.75);x.fillRect(X0+(X1-X0)*Pt,y0,(X1-X0)*Pr,y1-y0);
    pb.label(0.01,0.88,'a la carga: '+(100*Pt).toFixed(2)+' %',COL.ink);pb.label(0.99,0.88,'reflejada: '+(100*Pr).toFixed(2)+' %',COL.ink,'right');
    pc.begin();const a=[],b=[];for(let l=0.0005;l<=1.3;l+=0.002){const s=10**l,gg=(s-1)/(s+1);a.push([l,-20*Math.log10(gg)]);b.push([l,-100*Math.log10(1-gg*gg)]);}pc.curve(a,COL.re,2.2);pc.curve(b,COL.im,2);
    pc.hline(10,alpha(COL.hl,.8),[5,4],1.4);pc.label(1.28,11.5,'RL = 10 dB',COL.ink,'right');pc.vline(Math.log10(S.S),COL.ink,[4,3]);if(isFinite(RL))pc.dot(Math.log10(S.S),Math.min(40,RL),COL.re,5);pc.dot(Math.log10(S.S),Math.min(40,10*ML),COL.im,5);
    rd.set(`|Γ| = <span class="h">${g.toFixed(4)}</span><br>RL = <span class="h">${isFinite(RL)?RL.toFixed(2):'∞'} dB</span><br>ML = <span>${ML.toFixed(3)} dB</span><br>P<sub>carga</sub>/P⁺ = <span>${(100*Pt).toFixed(2)} %</span>`);
    ft.set(TX`|\Gamma|=\frac{S-1}{S+1}=${tnz(g,4)},\quad RL=-20\log|\Gamma|=${isFinite(RL)?tnz(RL,2):'\\infty'}\ \text{dB}`,TX`\frac{P}{P^+}=1-|\Gamma|^2=${tnz(Pt,4)}\ \Rightarrow\ ML=${tnz(ML,3)}\ \text{dB}`);
  }};
}});

// ---------- cortocircuito y circuito abierto
mod({id:'cortoabierto',tema:2,sec:'§1.8',title:'Líneas en cortocircuito y en circuito abierto',is3d:true,
short:'Ondas estacionarias puras de tensión y corriente, y una reactancia de entrada que recorre todos los valores: un tramo de línea puede hacer de bobina o de condensador.',
theory:TX`<h2>1.7.1 Cortocircuito</h2>
<p>Con \(Z_L=0\), \(\Gamma=-1\) y \(S\to\infty\). La tensión en la carga debe ser nula, así que la onda reflejada tiene la misma amplitud y signo contrario:</p>
<div class="eq">\[ \begin{gathered}V(z)=V_0^+\left[e^{-j\beta z}-e^{j\beta z}\right]=-2jV_0^+\sin\beta z\\ I(z)=\frac{2V_0^+}{Z_0}\cos\beta z,\qquad Z_{in}(d)=jZ_0\tan\beta d\end{gathered} \]</div>
<p>Hay nulos de tensión en la carga y cada \(\lambda/2\): puntos a tensión cero sin conexión a masa (cortocircuitos virtuales). La corriente es máxima en la carga. La impedancia de entrada es <b>imaginaria pura</b>: inductiva para \(0\lt d\lt\lambda/4\), infinita en \(\lambda/4\) y capacitiva entre \(\lambda/4\) y \(\lambda/2\).</p>
<h2>1.7.2 Circuito abierto</h2>
<p>Con \(Z_L\to\infty\), \(\Gamma=1\). Ahora es la corriente la que debe anularse en la carga:</p>
<div class="eq">\[ V(z)=2V_0^+\cos\beta z,\qquad I(z)=-\frac{2jV_0^+}{Z_0}\sin\beta z,\qquad Z_{in}(d)=-jZ_0\cot\beta d \]</div>
<p>La tensión es máxima en la carga y se anula a \(\lambda/4\), \(3\lambda/4\)…; la corriente se anula en la carga y cada \(\lambda/2\). La entrada es capacitiva para \(d\lt\lambda/4\) y nula a \(\lambda/4\). Los dos casos son complementarios: desplazados \(\lambda/4\) uno respecto al otro.</p>
<p>Una línea así terminada (un <b>stub</b>) sintetiza cualquier reactancia: a la frecuencia \(f\), \(X=Z_0\tan\beta d\) equivale a una bobina \(L_{eq}=X/\omega\) si \(X\gt0\), o a un condensador \(C_{eq}=-1/(\omega X)\) si \(X\lt0\).</p>`,
observe:['En el cortocircuito la tensión de la carga es siempre cero, pero hay onda estacionaria en toda la línea.','Tensión y corriente están en cuadratura en el tiempo y desplazadas λ/4 en el espacio: la potencia media es nula.','Mueve d: un stub en corto de λ/8 es una bobina de reactancia Z₀; uno en abierto de λ/8, un condensador de −Z₀.'],
mount({stage,panel}){
  const S={m:'cc',d:0.125,t:0,Z0:50,f:1e9,vf:.66};
  const st=new Stage3D(stage,{scale:.9,views:{'3d':['3D',-0.5,-0.3,1],front:['De frente',0,0,0]},label:'Onda estacionaria en una línea terminada'});
  const pv=new Plot2D(stage,{height:'190px',x:[-1.5,0],y:[-2.1,2.1],xt:'num',xl:'z / λ',title:'v(z,t) (azul) y Z₀ i(z,t) (naranja) con sus envolventes'});
  const px=new Plot2D(stage,{height:'190px',x:[0,1],y:[-4,4],xt:'num',xl:'d / λ',title:'Reactancia de entrada Xin/Z₀'});
  const ft=FTCard(stage,'Impedancia de entrada');
  let sec=Sec(panel,'Terminación');
  Seg(sec,{opts:[['cc','cortocircuito'],['ca','circuito abierto']],value:S.m,on:v=>S.m=v});
  sec=Sec(panel,'Stub');
  const sd=Slider(sec,{label:'Longitud d',min:0.005,max:0.995,step:0.001,value:S.d,fmt:v=>v.toFixed(3)+' λ',on:v=>S.d=v});
  Slider(sec,{label:'Z₀ de la línea',min:25,max:150,step:1,value:50,fmt:v=>v+' Ω',on:v=>S.Z0=v});
  Slider(sec,{label:'Frecuencia',min:6,max:10.5,step:0.01,value:9,fmt:v=>fu(10**v,'Hz'),on:v=>S.f=10**v});
  Slider(sec,{label:'Factor de velocidad',min:0.4,max:1,step:0.01,value:.66,fmt:v=>v.toFixed(2)+' c',on:v=>S.vf=v});
  Btns(sec,[['λ/8',()=>{S.d=.125;sd.set(.125);}],['λ/4',()=>{S.d=.25;sd.set(.25);}],['3λ/8',()=>{S.d=.375;sd.set(.375);}],['λ/2',()=>{S.d=.5;sd.set(.5);}]]);
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','tensión'],['--im','corriente'],['--hl','longitud del stub']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.3;
    const cc=S.m==='cc',G=cc?-1:1,w=S.t;
    const v=z=>cc?2*Math.sin(TAU*z)*Math.sin(w):2*Math.cos(TAU*z)*Math.cos(w);// z en λ (≤ 0)
    const i=z=>cc?2*Math.cos(TAU*z)*Math.cos(w):2*Math.sin(TAU*z)*Math.sin(w);
    st.begin(dt);const Lz=1.5;tline3(st,{V:u=>v(-Lz+Lz*u),I:u=>i(-Lz+Lz*u),load:cc?'cc':'ca',n:60});
    const xd=2.05-4.4*S.d/Lz;if(S.d<=Lz){st.line([xd,-.86,0],[2.05,-.86,0],COL.hl,3.4);for(const q of [xd,2.05])st.line([q,-.94,0],[q,-.78,0],COL.hl,3);st.quad([xd,-.62,-.3],[xd,.62,-.3],[xd,.62,.3],[xd,-.62,.3],COL.hl,{a:.22,flat:true},[1,0,0]);st.text([(xd+2.05)/2,-1.02,0],'d',COL.ink);}
    pv.begin();const a=[],b=[],ea=[],eb=[];for(let z=-1.5;z<=0.0001;z+=0.004){a.push([z,v(z)]);b.push([z,i(z)]);ea.push([z,2*Math.abs(cc?Math.sin(TAU*z):Math.cos(TAU*z))]);eb.push([z,2*Math.abs(cc?Math.cos(TAU*z):Math.sin(TAU*z))]);}
    pv.curve(ea,alpha(COL.re,.4),1,[4,3]);pv.curve(ea.map(([z,y])=>[z,-y]),alpha(COL.re,.4),1,[4,3]);pv.curve(eb,alpha(COL.im,.4),1,[4,3]);pv.curve(a,COL.re,2.3);pv.curve(b,COL.im,2,[6,3]);pv.vline(-S.d,COL.hl,[4,3],1.6);
    px.begin();const q=[];for(let d=0;d<=1;d+=0.002){const t=Math.tan(TAU*d);q.push([d,cc?t:-1/t]);}
    // cortar las asíntotas
    const qq=[];for(let k=0;k<q.length;k++){if(k&&Math.abs(q[k][1]-q[k-1][1])>6)qq.push(null);qq.push(q[k]);}px.curve(qq,COL.im,2.2);[0.25,0.5,0.75].forEach(z=>px.vline(z,alpha(COL.mu,.4),[2,3]));
    const X=cc?S.Z0*Math.tan(TAU*S.d):-S.Z0/Math.tan(TAU*S.d);px.vline(S.d,COL.hl,[4,3],1.6);px.dot(S.d,clamp(X/S.Z0,-4,4),COL.ink,5);
    const wf=TAU*S.f,eq=Math.abs(X)>1e5?'circuito abierto':Math.abs(X)<1e-3?'cortocircuito':X>0?'bobina L = '+fu(X/wf,'H'):'condensador C = '+fu(-1/(wf*X),'F');
    pill.set('info',X>0?'Entrada inductiva':'Entrada capacitiva');
    rd.set(`Γ = <span>${G}</span> · S = <span>∞</span><br>X<sub>in</sub> = <span class="h">${Math.abs(X)>1e5?'∞':X.toFixed(2)} Ω</span><br>equivale a: <span class="h">${eq}</span> a ${fu(S.f,'Hz')}<br>longitud física d = <span>${fu(S.d*S.vf*C0/S.f,'m')}</span>`);
    ft.set(cc?TX`Z_{in}=jZ_0\tan\beta d=j\,${S.Z0}\tan(${tnz(360*S.d,1)}^\circ)`:TX`Z_{in}=-jZ_0\cot\beta d=-j\,${S.Z0}\cot(${tnz(360*S.d,1)}^\circ)`,TX`Z_{in}=j\,${Math.abs(X)>1e5?'\\infty':tnz(X,2)}\ \Omega`);
  }};
}});

// ================= BLOQUE 2 · LÍNEAS DE TRANSMISIÓN · laboratorios (2/2) =================
// impedancia de entrada de una línea sin pérdidas de longitud eléctrica bl
const zinL=(ZL,Z0,bl)=>{const t=Math.tan(bl);if(!isFinite(ZL[0])||ZL[0]>1e8)return Math.abs(t)<1e-12?[Infinity,0]:[0,-Z0/t];
  return cx.mul([Z0,0],cx.div(cx.add(ZL,[0,Z0*t]),cx.add([Z0,0],cx.mul([0,t],ZL))));};

// ---------- transformador λ/4
mod({id:'cuartoonda',tema:2,sec:'§1.9',title:'Periodicidad y transformador de λ/4',is3d:false,
short:'Un tramo de λ/4 invierte impedancias: con Z₁ = √(Z₀ZL) adapta una carga resistiva. Ancho de banda de la adaptación y repetición cada λ/2.',
theory:TX`<p>La impedancia de entrada de una línea es periódica: se repite cada \(\lambda/2\), porque \(\tan\beta d\) lo es. Y un tramo de \(\lambda/4\) de impedancia \(Z_1\) la invierte:</p>
<div class="eq">\[ Z_{in}(\lambda/2)=Z_L,\qquad Z_{in}(\lambda/4)=\frac{Z_1^2}{Z_L} \]</div>
<p>Esta propiedad es la base del <b>transformador de cuarto de onda</b>: para adaptar una carga resistiva \(R_L\) a una línea de \(Z_0\) se intercala un tramo de longitud \(\lambda/4\) e impedancia</p>
<div class="eq">\[ Z_1=\sqrt{Z_0R_L}\ \Rightarrow\ Z_{in}=\frac{Z_1^2}{R_L}=Z_0,\qquad \Gamma_{in}=0 \]</div>
<p>La adaptación es perfecta solo a la frecuencia de diseño \(f_0\), donde el tramo mide exactamente \(\lambda/4\). A otra frecuencia su longitud eléctrica es \(\beta l=\frac\pi2\frac{f}{f_0}\) y aparece reflexión. El ancho de banda es mayor cuanto más parecidas son \(Z_0\) y \(R_L\). Para cargas complejas se añade antes un tramo de línea que convierta la carga en resistiva (donde \(\Gamma_{in}\) es real).</p>`,
observe:['A la frecuencia de diseño |Γ| es cero; al alejarse, la reflexión crece.','Con una relación RL/Z₀ grande la adaptación es mucho más estrecha.','Cada vez que f es múltiplo impar de f₀ el tramo vuelve a medir un número impar de λ/4 y la adaptación se repite.'],
mount({stage,panel}){
  const S={Z0:50,RL:200,auto:true,Z1:100,f:1};
  const pg=new Plot2D(stage,{height:'240px',x:[0,4],y:[0,1],xt:'num',xl:'f / f₀',title:'|Γin| con el transformador (azul) y sin él (gris)'});
  const pz=new Plot2D(stage,{height:'180px',x:[0,4],y:[0,3],xt:'num',xl:'f / f₀',title:'|Zin| / Z₀ con el transformador'});
  const ft=FTCard(stage,'Transformador de cuarto de onda');
  let sec=Sec(panel,'Carga y línea');
  Slider(sec,{label:'Z₀',min:25,max:150,step:1,value:S.Z0,fmt:v=>v+' Ω',on:v=>S.Z0=v});
  Slider(sec,{label:'RL',min:5,max:500,step:1,value:S.RL,fmt:v=>v+' Ω',on:v=>S.RL=v});
  sec=Sec(panel,'Tramo de λ/4');
  const s1=Slider(sec,{label:'Z₁ del tramo',min:10,max:250,step:1,value:S.Z1,fmt:v=>v+' Ω',on:v=>{S.Z1=v;S.auto=false;ck.checked=false;}});
  const ck=Check(sec,' Z₁ = √(Z₀ RL) automáticamente',true,v=>S.auto=v);
  Slider(sec,{label:'Frecuencia de trabajo f / f₀',min:0,max:4,step:0.01,value:S.f,fmt:v=>v.toFixed(2),on:v=>S.f=v});
  const rd=Read(sec);Legend(sec,[['--re','con transformador'],['--mu','sin transformador'],['--hl','|Γ| = 0.2 (RL ≈ 14 dB)']]);
  return {frame(){
    if(S.auto){S.Z1=Math.sqrt(S.Z0*S.RL);s1.set(Math.round(S.Z1));}
    const G0=Math.abs((S.RL-S.Z0)/(S.RL+S.Z0));
    const Gf=f=>{const zi=zinL([S.RL,0],S.Z1,PI/2*f);return [cx.abs(gam(zi,[S.Z0,0])),zi];};
    pg.begin();const a=[];for(let f=0;f<=4;f+=0.005)a.push([f,Gf(f)[0]]);pg.hline(G0,alpha(COL.mu,.8),[6,4],1.6);pg.hline(0.2,alpha(COL.hl,.9),[3,3],1.2);pg.curve(a,COL.re,2.4);
    // ancho de banda relativo para |Γ| < 0.2
    let lo=null,hi=null;for(let f=1;f>0;f-=0.0005){if(Gf(f)[0]>0.2){lo=f;break;}}for(let f=1;f<2;f+=0.0005){if(Gf(f)[0]>0.2){hi=f;break;}}
    if(lo&&hi)pg.band(lo,hi,alpha(COL.hl,.12));
    pg.vline(S.f,COL.ink,[4,3]);const [g,zi]=Gf(S.f);pg.dot(S.f,g,COL.re,5);
    pz.begin();const b=[];for(let f=0;f<=4;f+=0.005)b.push([f,cx.abs(Gf(f)[1])/S.Z0]);pz.curve(b,COL.re,2.2);pz.hline(1,alpha(COL.ink,.4),[3,3]);pz.vline(S.f,COL.ink,[4,3]);
    rd.set(`Z₁ = <span class="h">${S.Z1.toFixed(1)} Ω</span> (ideal ${Math.sqrt(S.Z0*S.RL).toFixed(1)} Ω)<br>sin transformador |Γ| = <span>${G0.toFixed(3)}</span><br>a f = ${S.f.toFixed(2)} f₀: |Γ<sub>in</sub>| = <span class="h">${g.toFixed(3)}</span>, Z<sub>in</sub> = <span>${cxS(zi,1,'Ω')}</span>${lo&&hi?'<br>ancho de banda con |Γ| < 0.2: <span>'+(100*(hi-lo)).toFixed(1)+' %</span>':''}`);
    ft.set(TX`Z_1=\sqrt{Z_0R_L}=\sqrt{${S.Z0}\cdot${S.RL}}=${tnz(Math.sqrt(S.Z0*S.RL),1)}\ \Omega`,TX`Z_{in}(f_0)=\frac{Z_1^2}{R_L}=\frac{${tnz(S.Z1,1)}^2}{${S.RL}}=${tnz(S.Z1*S.Z1/S.RL,2)}\ \Omega`);
  }};
}});

// ---------- desadaptación de carga y generador
mod({id:'desadaptacion',tema:2,sec:'§1.10',title:'Desadaptación de carga y generador',is3d:false,
short:'Generador con impedancia interna, línea y carga: cuánta potencia llega a la carga según la longitud de la línea, y las condiciones de adaptación de carga, de fuente y conjugada.',
theory:TX`${CARGA_SVG(true)}
<p>Si el generador no está adaptado, la onda reflejada en la carga vuelve a reflejarse en él. El problema completo se resuelve con la impedancia de entrada \(Z_{in}\) que ve el generador: la tensión en la entrada sale del divisor entre \(Z_g\) y \(Z_{in}\), y debe coincidir con la de la línea en \(z=-l\):</p>
<div class="eq">\[ V(-l)=V_g\frac{Z_{in}}{Z_g+Z_{in}}=V_0^+e^{j\beta l}\left(1+\Gamma_Le^{-j2\beta l}\right)=V_0^+e^{j\beta l}(1+\Gamma_{in}) \]</div>
<p>que da la amplitud de la onda progresiva \(V_0^+\). Como la línea no tiene pérdidas, la potencia que entra en ella es la que llega a la carga:</p>
<div class="eq">\[ P_L=\frac12|V_g|^2\frac{R_{in}}{(R_{in}+R_g)^2+(X_{in}+X_g)^2} \]</div>
<ul><li><b>Carga adaptada</b>, \(Z_L=Z_0\): \(Z_{in}=Z_0\) para cualquier longitud y \(P_L=\frac12|V_g|^2\frac{Z_0}{(Z_0+R_g)^2+X_g^2}\).</li>
<li><b>Fuente adaptada</b>, \(Z_{in}=Z_g\): no hay reflexión en el generador (aunque puede haber onda estacionaria en la línea) y \(P_L=\frac12|V_g|^2\frac{R_g}{4(R_g^2+X_g^2)}\).</li>
<li><b>Adaptación conjugada</b>, \(Z_{in}=Z_g^*\) (\(R_{in}=R_g\), \(X_{in}=-X_g\)): es la <b>máxima transferencia de potencia</b>, \(P_{\max}=\frac{|V_g|^2}{8R_g}\), la potencia disponible del generador.</li></ul>
<p>Ninguna de estas condiciones garantiza la mejor eficiencia: con \(Z_g=Z_L=Z_0\) solo la mitad de la potencia del generador llega a la carga; la otra mitad se disipa en \(R_g\).</p>`,
observe:['Con la carga adaptada la curva es plana: la longitud de la línea no importa.','Con carga y generador desadaptados la potencia entregada oscila con la longitud, con periodo λ/2.','Si la curva toca el 100 %, en ese punto hay adaptación conjugada.'],
mount({stage,panel}){
  const S={Rg:50,Xg:0,Z0:50,RL:150,XL:50,l:0.2};
  const pp=new Plot2D(stage,{height:'240px',x:[0,1],y:[0,1.05],xt:'num',xl:'l / λ',title:'Potencia en la carga / potencia disponible |Vg|²/8Rg'});
  const ft=FTCard(stage,'Potencia entregada');
  let sec=Sec(panel,'Generador (Vg = 10 V)');
  const a1=Slider(sec,{label:'Rg',min:1,max:200,step:1,value:S.Rg,fmt:v=>v+' Ω',on:v=>S.Rg=v});
  const a2=Slider(sec,{label:'Xg',min:-150,max:150,step:1,value:S.Xg,fmt:v=>v+' Ω',on:v=>S.Xg=v});
  sec=Sec(panel,'Línea y carga');
  const a3=Slider(sec,{label:'Z₀',min:25,max:150,step:1,value:S.Z0,fmt:v=>v+' Ω',on:v=>S.Z0=v});
  const a4=Slider(sec,{label:'RL',min:1,max:400,step:1,value:S.RL,fmt:v=>v+' Ω',on:v=>S.RL=v});
  const a5=Slider(sec,{label:'XL',min:-200,max:200,step:1,value:S.XL,fmt:v=>v+' Ω',on:v=>S.XL=v});
  const sl=Slider(sec,{label:'Longitud l',min:0,max:1,step:0.001,value:S.l,fmt:v=>v.toFixed(3)+' λ',on:v=>S.l=v});
  sec=Sec(panel,'Casos');
  const go=(o)=>{Object.assign(S,o);a1.set(S.Rg);a2.set(S.Xg);a3.set(S.Z0);a4.set(S.RL);a5.set(S.XL);};
  Btns(sec,[['Todo a 50 Ω',()=>go({Rg:50,Xg:0,Z0:50,RL:50,XL:0})],['Carga adaptada',()=>go({RL:S.Z0,XL:0})],['Generador 25 + j40',()=>go({Rg:25,Xg:40})],['Buscar el máximo',()=>{let best=0,bl=0;for(let l=0;l<=0.5;l+=0.0005){const p=pw(l);if(p>best){best=p;bl=l;}}S.l=bl;sl.set(bl);}]]);
  const rd=Read(sec);
  function pw(l){const zi=zinL([S.RL,S.XL],S.Z0,TAU*l);const den=(zi[0]+S.Rg)**2+(zi[1]+S.Xg)**2;return 0.5*100*zi[0]/den;}
  return {frame(){
    const Pav=100/(8*S.Rg);pp.begin();const a=[];for(let l=0;l<=1;l+=0.002)a.push([l,pw(l)/Pav]);pp.fill(a,alpha(COL.re,.08));pp.curve(a,COL.re,2.4);pp.hline(1,alpha(COL.hl,.9),[5,4],1.4);
    const zi=zinL([S.RL,S.XL],S.Z0,TAU*S.l),P=pw(S.l),GL=gam([S.RL,S.XL],[S.Z0,0]),Gin=gShift(GL,TAU*S.l),Gg=gam([S.Rg,S.Xg],[S.Z0,0]);
    const Vin=cx.mul([10,0],cx.div(zi,cx.add(zi,[S.Rg,S.Xg])));const V0=cx.div(Vin,cx.mul([Math.cos(TAU*S.l),Math.sin(TAU*S.l)],cx.add([1,0],Gin)));
    pp.vline(S.l,COL.ink,[4,3]);pp.dot(S.l,P/Pav,COL.re,5);
    rd.set(`Z<sub>in</sub> = <span class="h">${cxS(zi,1,'Ω')}</span><br>Γ<sub>L</sub> = <span>${cxP(GL,3)}</span> · Γ<sub>g</sub> = <span>${cxP(Gg,3)}</span><br>V₀⁺ = <span>${cxP(V0,3)} V</span><br>P<sub>L</sub> = <span class="h">${(1000*P).toFixed(1)} mW</span> de ${(1000*Pav).toFixed(1)} mW disponibles (<span>${(100*P/Pav).toFixed(1)} %</span>)`);
    ft.set(TX`P_L=\frac12|V_g|^2\frac{R_{in}}{(R_{in}+R_g)^2+(X_{in}+X_g)^2},\quad Z_{in}=${cxT(zi,1)}\ \Omega`,TX`P_L=${tnz(1000*P,1)}\ \text{mW},\quad P_{\max}=\frac{|V_g|^2}{8R_g}=${tnz(1000*Pav,1)}\ \text{mW}`);
  }};
}});

// ---------- reflexiones de un pulso (dominio del tiempo)
mod({id:'pulso',tema:2,sec:'§1.11',title:'Reflexiones de un pulso en el tiempo',is3d:true,
short:'Un pulso viaja por la línea, se refleja en la carga con ΓL y vuelve a reflejarse en el generador con Γg. Así funciona un reflectómetro (TDR) que localiza averías en un cable.',
theory:TX`<p>Los coeficientes de reflexión también actúan en el dominio del tiempo. Un generador de resistencia interna \(R_g\) lanza a la línea un escalón o un pulso de amplitud</p>
<div class="eq">\[ V_1=V_g\frac{Z_0}{Z_0+R_g} \]</div>
<p>(la línea, mientras no vuelva ninguna reflexión, se comporta como una resistencia \(Z_0\)). El pulso tarda \(T=l/v_p\) en llegar a la carga, donde se refleja con \(\Gamma_L=\frac{R_L-Z_0}{R_L+Z_0}\); al volver al generador se refleja de nuevo con \(\Gamma_g=\frac{R_g-Z_0}{R_g+Z_0}\), y así sucesivamente. La tensión en cada punto es la suma de todos los pulsos que han pasado por él:</p>
<div class="eq">\[ v(z,t)=V_1\sum_{n\ge0}(\Gamma_L\Gamma_g)^n\left[p\!\left(t-\tfrac{z}{v_p}-2nT\right)+\Gamma_L\,p\!\left(t-\tfrac{2l-z}{v_p}-2nT\right)\right] \]</div>
<p>Un <b>reflectómetro en el dominio del tiempo</b> (TDR) mide el eco en la entrada: el retardo da la distancia a la discontinuidad, \(d=v_pt/2\), y el signo y el tamaño del eco dicen qué es (un corte, un cortocircuito, un empalme mal hecho). Con un escalón la tensión acaba en el valor de continua \(V_g\frac{R_L}{R_g+R_L}\) tras varias idas y vueltas. Este laboratorio es un complemento: no aparece en los apuntes, pero usa sus mismos coeficientes.</p>`,
observe:['Con la carga adaptada el pulso se absorbe y no hay eco.','En cortocircuito el eco vuelve invertido; en circuito abierto vuelve con el mismo signo.','Con un escalón y ambos extremos desadaptados la tensión de la carga se acerca a su valor final a escalones.'],
mount({stage,panel}){
  const S={Rg:50,RL:1e9,Z0:50,mode:'pulso',t:0,len:100,vp:2e8,Vg:1};
  const st=new Stage3D(stage,{scale:.9,views:{'3d':['3D',-0.5,-0.3,1],front:['De frente',0,0,0]},label:'Pulso en una línea'});
  const pz=new Plot2D(stage,{height:'180px',x:[0,1],y:[-1.3,1.3],xt:'num',xl:'z / l',title:'Tensión a lo largo de la línea en el instante actual (en unidades de Vg)'});
  const pt=new Plot2D(stage,{height:'190px',x:[0,8],y:[-1.3,1.3],xt:'num',xl:'t / T',title:'Tensión en la entrada (azul, el TDR) y en la carga (naranja)'});
  const ft=FTCard(stage,'Coeficientes en los extremos');
  let sec=Sec(panel,'Extremos');
  const sg=Slider(sec,{label:'Rg',min:0,max:300,step:1,value:S.Rg,fmt:v=>v+' Ω',on:v=>S.Rg=v});
  const sl=Slider(sec,{label:'RL',min:0,max:300,step:1,value:300,fmt:v=>v>=300?'∞':v+' Ω',on:v=>S.RL=v>=300?1e9:v});
  Btns(sec,[['Abierto',()=>{S.RL=1e9;sl.set(300);}],['Corto',()=>{S.RL=0;sl.set(0);}],['Adaptada',()=>{S.RL=S.Z0;sl.set(S.Z0);}],['Ambos desadaptados',()=>{S.Rg=10;S.RL=200;sg.set(10);sl.set(200);}]]);
  Seg(sec,{opts:[['pulso','pulso'],['escalon','escalón']],value:S.mode,on:v=>{S.mode=v;S.t=0;}});
  sec=Sec(panel,'Cable');
  Slider(sec,{label:'Z₀',min:25,max:150,step:1,value:50,fmt:v=>v+' Ω',on:v=>S.Z0=v});
  Slider(sec,{label:'Longitud',min:1,max:500,step:1,value:S.len,fmt:v=>v+' m',on:v=>S.len=v});
  Slider(sec,{label:'Factor de velocidad',min:0.4,max:1,step:0.01,value:.67,fmt:v=>v.toFixed(2)+' c',on:v=>S.vp=v*C0});
  Slider(sec,{label:'Amplitud del generador Vg',min:0.1,max:20,step:0.1,value:1,fmt:v=>v.toFixed(1)+' V',on:v=>S.Vg=v});
  const pl=Player(sec,{label:'▶ Lanzar'});pl.set(true);
  Btns(sec,[['↺ Reiniciar',()=>{S.t=0;}]]);
  const rd=Read(sec);Legend(sec,[['--re','tensión'],['--im','tensión en la carga']]);
  return {frame(dt){
    if(pl.playing){S.t+=dt*0.55;if(S.t>8)S.t=0;}
    const Z0=S.Z0,GL=S.RL>1e8?1:(S.RL-Z0)/(S.RL+Z0),Gg=(S.Rg-Z0)/(S.Rg+Z0),V1=Z0/(Z0+S.Rg);
    const p=S.mode==='pulso'?(x=>Math.exp(-(((x-0.18)/0.07)**2))):(x=>x<0?0:x<0.04?x/0.04:1);
    const v=(z,t)=>{let s=0,k=1;for(let n=0;n<14;n++){s+=k*(p(t-z-2*n)+GL*p(t-(2-z)-2*n));k*=GL*Gg;if(Math.abs(k)<1e-4)break;}return V1*s;};// z en l, t en T
    st.begin(dt);tline3(st,{V:u=>2*v(u,S.t),load:S.RL<0.5?'cc':S.RL>1e8?'ca':'R',n:70,vk:0.4});
    pz.begin();const a=[];for(let z=0;z<=1;z+=0.0025)a.push([z,v(z,S.t)]);pz.fill(a,alpha(COL.re,.12));pz.curve(a,COL.re,2.3);
    pt.begin();const b=[],c=[];for(let t=0;t<=8;t+=0.01){b.push([t,v(0,t)]);c.push([t,v(1,t)]);}pt.curve(c,COL.im,1.8);pt.curve(b,COL.re,2.2);pt.vline(S.t,COL.ink,[4,3]);
    if(S.mode==='escalon'){const vf=S.RL>1e8?1:S.RL/(S.Rg+S.RL);pt.hline(vf,alpha(COL.hl,.9),[5,4],1.4);}
    const T=S.len/S.vp;
    rd.set(`primer pulso V₁ = <span>${fu(V1*S.Vg,'V')}</span><br>Γ<sub>L</sub> = <span class="h">${GL.toFixed(3)}</span> · Γ<sub>g</sub> = <span class="h">${Gg.toFixed(3)}</span><br>T = l/v<sub>p</sub> = <span>${fu(T,'s')}</span> · el eco llega a la entrada en 2T = <span>${fu(2*T,'s')}</span><br>tiempo actual: <span>${fu(S.t*T,'s')}</span>`);
    ft.set(TX`\Gamma_L=\frac{R_L-Z_0}{R_L+Z_0}=${tnz(GL,3)},\quad \Gamma_g=\frac{R_g-Z_0}{R_g+Z_0}=${tnz(Gg,3)}`,TX`d=\frac{v_p\,t_{eco}}{2}=\frac{${tsci(S.vp,2)}\cdot${tsci(2*T,3)}}{2}=${tnz(S.len,0)}\ \text{m}`);
  }};
}});

// ---------- geometrías de líneas: campos en la sección transversal
const GEOS=[['coax','coaxial'],['bifilar','bifilar'],['stripline','stripline'],['microstrip','microstrip'],['coplanar','coplanar']];
function geoLines(g,P){// devuelve {E,H,C,D} en coordenadas (u,v) de la sección; las polilíneas pueden tener cortes (null)
  const E=[],H=[],C=[];let D=null;
  const circ=(x0,y0,r,a0=0,a1=TAU,n=48)=>{const q=[];for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n;q.push([x0+r*Math.cos(a),y0+r*Math.sin(a)]);}return q;};
  const bez=(p0,p1,p2,n=24)=>{const q=[];for(let k=0;k<=n;k++){const t=k/n,u=1-t;q.push([u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]]);}return q;};
  const split=(pts,ok)=>{const out=[];let cur=[];for(const p of pts){if(ok(p))cur.push(p);else{if(cur.length>1)out.push(cur);cur=[];}}if(cur.length>1)out.push(cur);return out;};
  const box=p=>Math.abs(p[0])<1.3&&Math.abs(p[1])<1.05;
  if(g==='coax'){const a=0.22,b=0.85;C.push(circ(0,0,a),circ(0,0,b),circ(0,0,b+0.05));D=circ(0,0,b);
    for(let k=0;k<12;k++){const t=TAU*k/12;E.push([[a*Math.cos(t),a*Math.sin(t)],[b*Math.cos(t),b*Math.sin(t)]]);}for(const r of [0.33,0.48,0.66])H.push(circ(0,0,r));}
  else if(g==='bifilar'){const s=0.55,r0=0.13,a=Math.sqrt(s*s-r0*r0);C.push(circ(-s,0,r0),circ(s,0,r0));
    const ok=p=>box(p)&&Math.hypot(p[0]+s,p[1])>r0&&Math.hypot(p[0]-s,p[1])>r0;
    for(const k of [-0.9,-0.3,0.2,0.7,1.6])for(const sy of [1,-1]){const R=Math.hypot(a,k),t0=Math.atan2(-k,-a),t1=Math.atan2(-k,a);let d=t1-t0;if(d>0)d-=TAU;
      const q=[];for(let i=0;i<=90;i++){const t=t0+d*i/90;q.push([R*Math.cos(t),sy*(k+R*Math.sin(t))]);}E.push(...split(q,ok));}
    for(const m of [0.35,0.6,0.95,1.4])for(const sx of [1,-1]){const c0=a/Math.tanh(m),R=a/Math.sinh(m);H.push(...split(circ(sx*c0,0,R,0,TAU,72),ok));}}
  else if(g==='stripline'){const w=P.w,b=0.7;C.push([[-1.3,b],[1.3,b]],[[-1.3,-b],[1.3,-b]],[[-w,0.025],[w,0.025],[w,-0.025],[-w,-0.025],[-w,0.025]]);D=[[-1.3,b],[1.3,b],[1.3,-b],[-1.3,-b]];
    const n=Math.max(2,Math.round(w/0.09));for(let i=0;i<=n;i++){const x=-w+0.04+(2*w-0.08)*i/n;E.push([[x,0.03],[x,b]]);E.push([[x,-0.03],[x,-b]]);}
    for(const sx of [1,-1])for(const sy of [1,-1])for(const r of [0.15,0.32,0.55])E.push(bez([sx*w,sy*0.03],[sx*(w+r),sy*0.03],[sx*(w+r*0.9),sy*b]));
    for(const k of [1,1.6,2.3]){const q=[];for(let i=0;i<=60;i++){const a=TAU*i/60;q.push([(w+0.1*k)*Math.cos(a),Math.max(-b+0.03,Math.min(b-0.03,0.2*k*Math.sin(a)))]);}H.push(q);}}
  else if(g==='microstrip'){const w=P.w,d=0.45,y0=-0.5,y1=y0+d;C.push([[-1.3,y0],[1.3,y0]],[[-w,y1],[w,y1],[w,y1+0.05],[-w,y1+0.05],[-w,y1]]);D=[[-1.3,y0],[1.3,y0],[1.3,y1],[-1.3,y1]];
    const n=Math.max(2,Math.round(w/0.09));for(let i=0;i<=n;i++){const x=-w+0.04+(2*w-0.08)*i/n;E.push([[x,y1],[x,y0]]);}
    for(const sx of [1,-1]){for(const r of [0.12,0.3])E.push(bez([sx*w,y1],[sx*(w+r),y1-0.02],[sx*(w+r*0.8),y0]));for(const r of [0.2,0.42,0.7])E.push(bez([sx*w,y1+0.05],[sx*(w+r*0.6),y1+0.05+r*1.2],[sx*(w+r*1.3),y0]));}
    for(const k of [1,1.6,2.3]){const q=[];for(let i=0;i<=60;i++){const a=TAU*i/60;q.push([(w+0.1*k)*Math.cos(a),Math.max(y0+0.03,y1+0.03+0.16*k*Math.sin(a))]);}H.push(q);}}
  else{const w=P.w*0.6,s=0.18;C.push([[-w,0.02],[w,0.02],[w,-0.02],[-w,-0.02],[-w,0.02]],[[w+s,0],[1.3,0]],[[-w-s,0],[-1.3,0]]);D=[[-1.3,0],[1.3,0],[1.3,-0.6],[-1.3,-0.6]];
    for(const sx of [1,-1])for(const sy of [1,-1])for(const r of [0.02,0.12,0.26,0.45]){const c=sx*(w+s/2),R=s/2+r;const q=sx>0?circ(c,0,R,PI,0,30):circ(c,0,R,0,PI,30);E.push(q.map(([x,y])=>[x,sy*Math.abs(y)]));}
    for(const k of [1,1.6,2.3]){const q=[];for(let i=0;i<=60;i++){const a=TAU*i/60;q.push([(w*0.8+0.08*k)*Math.cos(a),0.18*k*Math.sin(a)]);}H.push(q);}}
  return {E,H,C,D};}
function geoZ0(g,P){const er=P.er;if(g==='coax')return 60/Math.sqrt(er)*Math.log(0.85/0.22);
  if(g==='bifilar'){const s=0.55,r=0.13;return 120/Math.sqrt(er)*Math.acosh(s/r);}
  if(g==='stripline'){const Wb=P.w*2/1.4;const We=Wb-(Wb>0.35?0:(0.35-Wb)**2);return 30*PI/Math.sqrt(er)/(We+0.441);}
  if(g==='microstrip'){const Wd=P.w*2/0.45;return msZ0(Wd,er).Z0;}
  const k=(P.w*0.6)/(P.w*0.6+0.18),kp=Math.sqrt(1-k*k);const KK=k<0.7071?PI/Math.log(2*(1+Math.sqrt(kp))/(1-Math.sqrt(kp))):Math.log(2*(1+Math.sqrt(k))/(1-Math.sqrt(k)))/PI;return 30*PI/Math.sqrt((er+1)/2)*KK;}
// microstrip (expresiones de los apuntes)
function msEe(Wd,er){return (er+1)/2+(er-1)/2/Math.sqrt(1+12/Wd);}
function msZ0(Wd,er){const ee=msEe(Wd,er);const Z0=Wd<=1?60/Math.sqrt(ee)*Math.log(8/Wd+Wd/4):120*PI/(Math.sqrt(ee)*(Wd+1.393+0.667*Math.log(Wd+1.444)));return {Z0,ee};}
function msWd(Z0,er){const A=Z0/60*Math.sqrt((er+1)/2)+(er-1)/(er+1)*(0.23+0.11/er),B=377*PI/(2*Z0*Math.sqrt(er));
  const w1=8*Math.exp(A)/(Math.exp(2*A)-2);if(w1<2)return w1;return 2/PI*(B-1-Math.log(2*B-1)+(er-1)/(2*er)*(Math.log(B-1)+0.39-0.61/er));}
function slZ0(Wb,er){const We=Wb-(Wb>0.35?0:(0.35-Wb)**2);return 30*PI/Math.sqrt(er)/(We+0.441);}
function slWb(Z0,er){const x=30*PI/(Math.sqrt(er)*Z0)-0.441;return Math.sqrt(er)*Z0<120?x:0.85-Math.sqrt(0.6-x);}

mod({id:'geometrias',tema:2,sec:'§2.1',title:'Geometrías de línea: campos en la sección',is3d:true,
short:'Coaxial, bifilar, stripline, microstrip y coplanar en 3D: las líneas de campo eléctrico y magnético de la onda TEM (o casi TEM) que avanza por cada una.',
theory:TX`<p>Una línea de dos conductores propaga una onda <b>TEM</b>: \(\vec E\) y \(\vec H\) están en la sección transversal, son perpendiculares entre sí y su forma en cada sección es la de los campos <b>estáticos</b>. \(\vec E\) va de un conductor al otro; \(\vec H\) rodea al conductor por el que va la corriente. Toda la sección avanza a lo largo de la línea con \(e^{-j\beta z}\).</p>
<h2>Las geometrías más comunes</h2>
<ul><li><b>Coaxial</b>: dos conductores concéntricos de radios \(a\) y \(b\). \(\vec E\) es radial y \(\vec H\) forma circunferencias. Está apantallado: el campo no sale del cable. \(Z_0=\frac{60}{\sqrt{\varepsilon_r}}\ln\frac ba\).</li>
<li><b>Bifilar</b>: dos hilos paralelos. Las líneas de campo son arcos de circunferencia (coordenadas bipolares). No está apantallada y radia algo.</li>
<li><b>Stripline</b> (2.1): una pista de anchura \(W\) entre dos planos de masa separados \(b\), con un dieléctrico homogéneo. Al ser homogénea propaga una TEM pura.</li>
<li><b>Microstrip</b> (2.2): una pista sobre un sustrato de espesor \(d\) con plano de masa debajo. Es la más usada en circuitos impresos. Parte del campo va por el aire y parte por el dieléctrico: no puede ser TEM pura y se trata como <b>cuasi-TEM</b> con una permitividad efectiva \(1\lt\varepsilon_e\lt\varepsilon_r\).</li>
<li><b>Coplanar</b>: la pista y las dos masas en la misma cara del sustrato; el campo se concentra en las ranuras.</li></ul>
<p>En las planares el campo eléctrico se «desborda» por los bordes de la pista. Con dieléctricos de \(\varepsilon_r\) alta el desbordamiento y las pérdidas por radiación se reducen.</p>`,
observe:['En el coaxial el campo eléctrico es más intenso cerca del conductor interior (cae como 1/r).','En la microstrip parte de las líneas de E sale al aire por encima de la pista: por eso εe es menor que εr.','E y H se cortan siempre en ángulo recto, como en una onda plana.'],
mount({stage,panel}){
  const S={g:'coax',w:0.35,er:2.25,t:0,sh:'ambos'};
  const st=new Stage3D(stage,{scale:1.05,views:{'3d':['3D',-0.75,-0.3,1],front:['Sección',-PI/2,0,0],side:['De lado',0,0,0]},label:'Campos en la sección de la línea'});
  const ft=FTCard(stage,'Impedancia característica aproximada');
  let sec=Sec(panel,'Geometría');
  Seg(sec,{opts:GEOS,value:S.g,on:v=>{S.g=v;sw.set(S.w);sw.show(v==='stripline'||v==='microstrip'||v==='coplanar');}});
  const sw=Slider(sec,{label:'Anchura de la pista',min:0.1,max:0.8,step:0.01,value:S.w,fmt:v=>S.g==='microstrip'?'W/d = '+(v*2/.45).toFixed(2):S.g==='stripline'?'W/b = '+(v*2/1.4).toFixed(2):'W/s = '+(v*1.2/.18).toFixed(2),on:v=>S.w=v});sw.show(false);
  Slider(sec,{label:'εr del dieléctrico',min:1,max:12,step:0.05,value:S.er,fmt:v=>v.toFixed(2),on:v=>S.er=v});
  Seg(sec,{opts:[['E','solo E'],['H','solo H'],['ambos','E y H']],value:'ambos',on:v=>S.sh=v});
  const pl=Player(sec,{label:'▶ Propagar'});pl.set(true);
  const rd=Read(sec);Legend(sec,[['--re','campo E'],['--im','campo H']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.3;
    const L=geoLines(S.g,S);st.begin(dt);
    const W=(u,v,x)=>[x,v,u];// sección (u,v) en el plano yz, avance por x
    const xs=[-1.7,-.75,.2,1.15,2.1];const A=-2.4,B=2.4,g=S.g,dc=mixc(rgba(MAT.pe),rgba(g==='coax'||g==='bifilar'?MAT.pe:MAT.fr4),.75),m1={metal:1};
    if(g==='coax'){st.shell(A,B,.85,.92,MAT.cobre,{metal:1,a0:1.02*PI,a1:2.48*PI});st.shell(A,B,.92,1,MAT.negro,{a0:1.02*PI,a1:2.48*PI});st.tube([A-.25,0,0],[B+.1,0,0],.22,MAT.cobre,m1);st.shell(A+.01,B-.01,.22,.835,dc,{a:.16,outer:true});}
    else if(g==='bifilar'){for(const u of [-.55,.55]){st.tube([A-.2,0,u],[B+.1,0,u],.13,MAT.cobre,m1);st.shell(A,B,0,0.001,MAT.pe,{a:0});}for(let x=A+.2;x<B;x+=1.15)st.box(x,-.09,-.5,x+.09,.09,.5,MAT.pe,{a:.75});}
    else if(g==='stripline'){const w=S.w;st.box(A,-.78,-1.3,B,-.7,1.3,MAT.cobre,m1);st.box(A,.7,-1.3,B,.78,1.3,MAT.cobre,{metal:1,a:.3});st.box(A,-.7,-1.3,B,.7,1.3,dc,{a:.13});st.box(A-.12,-.025,-w,B+.06,.025,w,MAT.cobre,m1);}
    else if(g==='microstrip'){const w=S.w;st.box(A,-.58,-1.3,B,-.5,1.3,MAT.cobre,m1);st.box(A,-.5,-1.3,B,-.05,1.3,dc,{a:.3,edge:alpha(COL.ink,.18)});st.box(A,-.05,-w,B,0,w,MAT.cobre,m1);}
    else{const w=S.w*.6,q=.18;st.box(A,-.6,-1.3,B,-.02,1.3,dc,{a:.35,edge:alpha(COL.ink,.18)});st.box(A,-.02,-w,B,.03,w,MAT.cobre,m1);st.box(A,-.02,w+q,B,.03,1.3,MAT.cobre,m1);st.box(A,-.02,-1.3,B,.03,-w-q,MAT.cobre,m1);}
    for(const x of xs){const a=Math.cos(S.t-TAU*(x+2.4)/2.4);const ae=Math.abs(a);if(ae<0.08)continue;
      if(S.sh!=='H')for(const e of L.E){const pts=e.filter(p=>p);if(pts.length<2)continue;st.poly(pts.map(([u,v])=>W(u,v,x)),alpha(COL.re,0.25+0.7*ae),1.3+ae);
        const m=Math.floor(pts.length/2),p0=a>0?pts[m]:pts[Math.min(pts.length-1,m+1)],p1=a>0?pts[Math.min(pts.length-1,m+1)]:pts[m];if(p0&&p1&&(p0[0]!==p1[0]||p0[1]!==p1[1]))arrow3(st,W(p0[0],p0[1],x),W(p0[0]+(p1[0]-p0[0])*1.01,p0[1]+(p1[1]-p0[1])*1.01,x),alpha(COL.re,0.3+0.7*ae),1.8,8);}
      if(S.sh!=='E')for(const hh of L.H){if(hh.length<2)continue;st.poly(hh.map(([u,v])=>W(u,v,x)),alpha(COL.im,0.2+0.75*ae),1.4+ae);const i=Math.floor(hh.length*.3),j=a>0?i+1:i-1;if(hh[i]&&hh[j])arrow3(st,W(...hh[i],x),W(hh[i][0]+(hh[j][0]-hh[i][0])*1.6,hh[i][1]+(hh[j][1]-hh[i][1])*1.6,x),alpha(COL.im,.3+.7*ae),1.6,8);}}
    arrow3(st,[-2.6,-1.15,0],[2.7,-1.15,0],alpha(COL.ink,.5),1.2,8);st.text([2.85,-1.15,0],'z',COL.ink);
    const Z0=geoZ0(S.g,S);const ee=S.g==='microstrip'?msZ0(S.w*2/0.45,S.er).ee:S.g==='coplanar'?(S.er+1)/2:S.er;
    rd.set(`Z₀ ≈ <span class="h">${Z0.toFixed(1)} Ω</span><br>ε<sub>e</sub> = <span>${ee.toFixed(3)}</span> → v<sub>p</sub> = c/√ε<sub>e</sub> = <span>${fsci(C0/Math.sqrt(ee),3)} m/s</span><br>${S.g==='microstrip'||S.g==='coplanar'?'modo cuasi-TEM (medio inhomogéneo)':'modo TEM puro (medio homogéneo)'}`);
    const tx={coax:TX`Z_0=\frac{60}{\sqrt{\varepsilon_r}}\ln\frac ba`,bifilar:TX`Z_0=\frac{120}{\sqrt{\varepsilon_r}}\cosh^{-1}\frac{s}{r}`,stripline:TX`Z_0=\frac{30\pi}{\sqrt{\varepsilon_r}}\frac{b}{W_e+0.441b}`,microstrip:TX`Z_0=\frac{120\pi}{\sqrt{\varepsilon_e}\left[W/d+1.393+0.667\ln(W/d+1.444)\right]}`,coplanar:TX`Z_0=\frac{30\pi}{\sqrt{\varepsilon_e}}\frac{K(k')}{K(k)}`}[S.g];
    ft.set(tx,TX`Z_0\approx${tnz(Z0,1)}\ \Omega`);
  }};
}});

// ---------- microstrip y stripline: análisis y síntesis
mod({id:'microstrip',tema:2,sec:'§2.2',title:'Diseño de microstrip y stripline',is3d:true,
short:'Calculadora de impedancia característica y permitividad efectiva a partir de la geometría, y al revés: la anchura de pista para una Z₀ dada. Pérdidas en el dieléctrico y en los conductores.',
theory:TX`<h2>2.1 Stripline</h2>
<p>Pista de anchura \(W\) entre dos planos separados \(b\), con dieléctrico homogéneo: TEM pura, \(\beta=\sqrt{\varepsilon_r}k_0\) y \(Z_0=\sqrt{L/C}=1/(v_pC)\). Una aproximación cerrada es</p>
<div class="eq">\[ Z_0=\frac{30\pi}{\sqrt{\varepsilon_r}}\frac{b}{W_e+0.441b},\qquad \frac{W_e}{b}=\frac Wb-\begin{cases}0&W/b\gt0.35\\(0.35-W/b)^2&W/b\lt0.35\end{cases} \]</div>
<div class="eq">\[ \frac Wb=\begin{cases}x&\sqrt{\varepsilon_r}Z_0\lt120\\0.85-\sqrt{0.6-x}&\sqrt{\varepsilon_r}Z_0\gt120\end{cases},\qquad x=\frac{30\pi}{\sqrt{\varepsilon_r}Z_0}-0.441 \]</div>
<p>Al estrechar la pista baja la capacidad (es un condensador de placas paralelas más pequeño) y sube \(Z_0\).</p>
<h2>2.2 Microstrip</h2>
<p>Con un sustrato delgado (\(d\ll\lambda\)) vale la aproximación <b>cuasi-estática</b>: se sustituye el medio aire + dieléctrico por uno homogéneo de permitividad efectiva</p>
<div class="eq">\[ \varepsilon_e=\frac{\varepsilon_r+1}{2}+\frac{\varepsilon_r-1}{2}\frac{1}{\sqrt{1+12d/W}},\qquad v_p=\frac{c}{\sqrt{\varepsilon_e}},\qquad \beta=\sqrt{\varepsilon_e}k_0 \]</div>
<div class="eq">\[ Z_0=\begin{cases}\dfrac{60}{\sqrt{\varepsilon_e}}\ln\left(\dfrac{8d}{W}+\dfrac{W}{4d}\right)&W/d\le1\\[2mm]\dfrac{120\pi}{\sqrt{\varepsilon_e}\left[W/d+1.393+0.667\ln(W/d+1.444)\right]}&W/d\ge1\end{cases} \]</div>
<p>Para diseñar se usa la expresión inversa (síntesis), con \(A=\frac{Z_0}{60}\sqrt{\frac{\varepsilon_r+1}{2}}+\frac{\varepsilon_r-1}{\varepsilon_r+1}\left(0.23+\frac{0.11}{\varepsilon_r}\right)\) y \(B=\frac{377\pi}{2Z_0\sqrt{\varepsilon_r}}\):</p>
<div class="eq">\[ \frac Wd=\dfrac{8e^A}{e^{2A}-2}\quad(W/d\lt2) \]</div><div class=\"eq\">\[ \frac Wd=\dfrac2\pi\left[B-1-\ln(2B-1)+\dfrac{\varepsilon_r-1}{2\varepsilon_r}\left(\ln(B-1)+0.39-\dfrac{0.61}{\varepsilon_r}\right)\right]\quad(W/d\gt2) \]</div>
<h2>Pérdidas</h2>
<div class="eq">\[ \begin{gathered}\alpha_d=\frac{k_0\varepsilon_r(\varepsilon_e-1)\tan\delta}{2\sqrt{\varepsilon_e}(\varepsilon_r-1)}\ \text{(microstrip)},\qquad \alpha_d=\frac{k\tan\delta}{2}\ \text{(stripline)}\\ \alpha_c\approx\frac{R_s}{Z_0W},\qquad R_s=\sqrt{\frac{\omega\mu_0}{2\sigma}}\end{gathered} \]</div>
<p>En los sustratos comerciales dominan normalmente las pérdidas en los conductores. El factor de calidad de una línea no dispersiva es \(Q=\beta/2\alpha\); el del dieléctrico, \(Q_d=1/\tan\delta\).</p>`,
observe:['A igual W/d, más εr da menos Z₀ (más capacidad).','En FR-4 (εr = 4.4) una pista de 50 Ω mide casi el doble de ancho que el sustrato.','La permitividad efectiva tiende a εr con pistas anchas y a (εr + 1)/2 con pistas estrechas.'],
mount({stage,panel}){
  const S={t:'ms',er:4.4,Wd:1.9,Z0t:50,d:1.6,f:2.4e9,td:0.02};
  const st=new Stage3D(stage,{height:'min(48vh,400px)',scale:1.05,views:{'3d':['3D',-0.75,-0.38,1],front:['Sección',-PI/2,0,0],top:['Desde arriba',0,-PI/2,0]},label:'Pista sobre sustrato'});
  const pc=new Plot2D(stage,{height:'260px',x:[-1,1.3],y:[0,200],xt:'num',xl:'log₁₀ (W/d)',title:'Z₀ frente a la relación de aspecto para varios εr'});
  const ft=FTCard(stage,'Análisis');
  let sec=Sec(panel,'Tecnología');
  Seg(sec,{opts:[['ms','microstrip'],['sl','stripline']],value:S.t,on:v=>S.t=v});
  sec=Sec(panel,'Sustrato');
  const se=Slider(sec,{label:'εr',min:1,max:12,step:0.05,value:S.er,fmt:v=>v.toFixed(2),on:v=>S.er=v});
  const sd=Slider(sec,{label:'Espesor d (o b en stripline)',min:0.1,max:3.2,step:0.01,value:S.d,fmt:v=>v.toFixed(2)+' mm',on:v=>S.d=v});
  const st2=Slider(sec,{label:'tan δ',min:0,max:0.03,step:0.0001,value:S.td,fmt:v=>v.toFixed(4),on:v=>S.td=v});
  Btns(sec,[['FR-4',()=>{S.er=4.4;S.td=0.02;S.d=1.6;se.set(4.4);st2.set(0.02);sd.set(1.6);}],['Rogers RO4003',()=>{S.er=3.55;S.td=0.0027;S.d=0.813;se.set(3.55);st2.set(0.0027);sd.set(0.813);}],['Alúmina',()=>{S.er=9.8;S.td=0.0003;S.d=0.635;se.set(9.8);st2.set(0.0003);sd.set(0.635);}],['Teflón',()=>{S.er=2.2;S.td=0.0009;S.d=0.787;se.set(2.2);st2.set(0.0009);sd.set(0.787);}]]);
  sec=Sec(panel,'Pista');
  const sw=Slider(sec,{label:'W/d (o W/b)',min:-1,max:1.3,step:0.001,value:Math.log10(S.Wd),fmt:v=>(10**v).toFixed(3),on:v=>S.Wd=10**v});
  const sz=Slider(sec,{label:'Z₀ objetivo (síntesis)',min:20,max:150,step:0.5,value:S.Z0t,fmt:v=>v+' Ω',on:v=>S.Z0t=v});
  Btns(sec,[['Calcular W para esa Z₀',()=>{const r=S.t==='ms'?msWd(S.Z0t,S.er):slWb(S.Z0t,S.er);if(r>0){S.Wd=r;sw.set(Math.log10(r));}}]]);
  Slider(sec,{label:'Frecuencia',min:8,max:10.5,step:0.01,value:Math.log10(S.f),fmt:v=>fu(10**v,'Hz'),on:v=>S.f=10**v});
  const rd=Read(sec);Legend(sec,[['--re','εr actual'],['--mu','εr = 1, 2.2, 4.4, 10.2']]);
  // placa a escala real: d, W y λg guardan su proporción
  const board=dt=>{S.tt=(S.tt||0)+dt*TAU*.3;st.begin(dt);const ms=S.t==='ms',W=S.Wd*S.d,ee=ms?msZ0(S.Wd,S.er).ee:S.er,lg=C0/(S.f*Math.sqrt(ee))*1e3;
    const wid=Math.max(W*2.4,S.d*5,4),len=Math.min(lg*1.25,wid*2.4),k=Math.min(3.9/len,2.1/wid),X=len*k/2,Z=wid*k/2,D=S.d*k,w=W*k/2,t=Math.max(.02,.035*k),y0=-D/2,y1=D/2,M={metal:1};
    const sub=S.er>8?MAT.alumina:S.er<2.6?MAT.ptfe:MAT.fr4;
    st.box(-X,y0-t,-Z,X,y0,Z,MAT.cobre,M);
    if(ms){st.box(-X,y0,-Z,X,y1,Z,sub,{});st.box(-X,y1,-w,X,y1+t,w,MAT.cobre,M);}
    else{st.box(-X,y0,-Z,X,y1,Z,sub,{a:.35,edge:alpha(COL.ink,.2)});st.box(-X,-t/2,-w,X,t/2,w,MAT.cobre,M);st.box(-X,y1,-Z,X,y1+t,Z,MAT.cobre,{metal:1,a:.3});}
    const yt=ms?y1+t+.004:t/2+.004;st.surf(60,1,(u,v)=>[[-X+2*X*u,yt,-w+2*w*v],fieldCol(Math.cos(S.tt-TAU*len*u/lg),.85,.05)]);
    if(lg/4*k<2*X){const a=-X,b=a+lg/4*k,z=-w-.12,y=ms?y1+.05:y1+t+.06;st.line([a,y,z],[b,y,z],COL.hl,3);for(const q of [a,b])st.line([q,y,z-.06],[q,y,z+.06],COL.hl,3);st.text([(a+b)/2,y+.02,z-.2],'λg/4 = '+fu(lg/4e3,'m',1),COL.ink);}
    st.text([-X-.05,ms?y1+t+.16:t/2+.02,0],'W = '+W.toFixed(2)+' mm',COL.ink,'right');st.text([X+.12,0,Z],'d = '+S.d.toFixed(2)+' mm',COL.ink,'left');};
  return {frame(dt){board(dt);
    const ms=S.t==='ms',Zf=(wd,er)=>ms?msZ0(wd,er).Z0:slZ0(wd,er);
    pc.o.title=(ms?'Microstrip':'Stripline')+': Z₀ frente a log₁₀ (W/'+(ms?'d':'b')+') para varios εr';pc.begin();
    for(const er of [1,2.2,4.4,10.2]){const q=[];for(let l=-1;l<=1.3;l+=0.01)q.push([l,Zf(10**l,er)]);pc.curve(q,alpha(COL.mu,.7),1.2);pc.label(er<2?.32:er<3?.02:-.55,Zf(10**(er<2?.32:er<3?.02:-.55),er)+9,'εr '+er,COL.mu,'left');}
    const q=[];for(let l=-1;l<=1.3;l+=0.01)q.push([l,Zf(10**l,S.er)]);pc.curve(q,COL.re,2.4);
    const Z0=Zf(S.Wd,S.er),ee=ms?msZ0(S.Wd,S.er).ee:S.er;pc.vline(Math.log10(S.Wd),COL.ink,[4,3]);pc.hline(S.Z0t,alpha(COL.hl,.9),[5,4],1.4);pc.dot(Math.log10(S.Wd),Z0,COL.re,6);
    const W=S.Wd*S.d*1e-3,k0=TAU*S.f/C0,Rs=Math.sqrt(TAU*S.f*MU0/(2*5.8e7));
    const ad=ms?k0*S.er*(ee-1)*S.td/(2*Math.sqrt(ee)*(S.er-1||1e-9)):k0*Math.sqrt(S.er)*S.td/2,ac=Rs/(Z0*W),be=Math.sqrt(ee)*k0,lg=TAU/be;
    rd.set(`W = <span class="h">${(S.Wd*S.d).toFixed(3)} mm</span><br>Z₀ = <span class="h">${Z0.toFixed(2)} Ω</span> · ε<sub>e</sub> = <span>${ee.toFixed(3)}</span><br>λ<sub>g</sub> = <span>${fu(lg,'m')}</span> (λ/4 = ${fu(lg/4,'m')})<br>α<sub>d</sub> = <span>${(8.686*ad).toFixed(3)} dB/m</span> · α<sub>c</sub> ≈ <span>${(8.686*ac).toFixed(3)} dB/m</span><br>Q = β/2α = <span>${(be/(2*(ad+ac))).toFixed(0)}</span>`);
    ft.set(ms?TX`\varepsilon_e=\frac{${tnz(S.er,2)}+1}{2}+\frac{${tnz(S.er,2)}-1}{2}\frac{1}{\sqrt{1+12/${tnz(S.Wd,3)}}}=${tnz(ee,3)}`:TX`\frac{W}{b}=${tnz(S.Wd,3)},\ \ \varepsilon_r=${tnz(S.er,2)}`,TX`Z_0=${tnz(Z0,2)}\ \Omega,\quad \lambda_g=\frac{\lambda_0}{\sqrt{\varepsilon_e}}=${tsci(lg,3)}\ \text{m}`);
  }};
}});

// ---------- línea coaxial
const COAX=[['RG-58 (50 Ω)',0.45,1.47,2.25,0.0002],['RG-213 (50 Ω)',1.13,3.62,2.25,0.0002],['RG-6 (75 Ω)',0.51,2.35,1.5,0.0001],['Semirrígido 0.141″',0.46,1.49,2.03,0.0003]];
mod({id:'coaxial',tema:2,sec:'§2.7',title:'La línea coaxial: de la geometría al circuito',is3d:true,
short:'Los cuatro parámetros primarios del coaxial a partir de sus radios y materiales, la impedancia característica y la atenuación de conductores y dieléctrico. Cables reales.',
theory:TX`<p>En un coaxial de radios \(a\) (vivo) y \(b\) (malla), con corriente \(I_0\) y tensión \(V_0\) entre conductores, los campos en el dieléctrico son</p>
<div class="eq">\[ \vec H=\hat\phi\frac{I_0}{2\pi\rho},\qquad \vec E=\hat\rho\frac{V_0}{\rho\ln(b/a)}\qquad(a\lt\rho\lt b) \]</div>
<p>y son nulos fuera: el coaxial está <b>apantallado</b>. Integrando las expresiones generales de la energía y las pérdidas:</p>
<div class="eq">\[ L=\frac{\mu}{2\pi}\ln\frac ba,\qquad C=\frac{2\pi\varepsilon'}{\ln(b/a)},\qquad R=\frac{R_s}{2\pi}\left(\frac1a+\frac1b\right),\qquad G=\frac{2\pi\omega\varepsilon''}{\ln(b/a)} \]</div>
<h2>2.4.2 Parámetros secundarios</h2>
<div class="eq">\[ Z_0=\sqrt{\frac LC}=\frac{\eta}{2\pi}\ln\frac ba=\frac{60}{\sqrt{\varepsilon_r}}\ln\frac ba,\qquad \beta=\omega\sqrt{LC}=\omega\sqrt{\mu\varepsilon'} \]</div>
<div class="eq">\[ \alpha_c=\frac{R}{2Z_0}=\frac{R_s}{2\eta\ln(b/a)}\left(\frac1a+\frac1b\right),\qquad \alpha_d=\frac{GZ_0}{2}=\frac{\omega\varepsilon''\eta}{2}=\frac k2\tan\delta \]</div>
<p>\(Z_0\) solo depende del cociente \(b/a\), no del tamaño del cable. Pero las pérdidas en los conductores sí bajan con cables más gruesos (\(R_s\) se reparte en más superficie). Para un radio exterior fijo, \(\alpha_c\) es mínima con \(b/a\approx3.59\), que en aire da 77 Ω; la potencia máxima antes de la ruptura del dieléctrico se obtiene con 30 Ω. El estándar de 50 Ω es un compromiso entre los dos.</p>`,
observe:['Los campos son más intensos junto al conductor interior: E y H caen como 1/ρ.','Al duplicar los dos radios Z₀ no cambia, pero la atenuación de los conductores se reduce a la mitad.','La curva de αc frente a b/a tiene su mínimo cerca de 3.6, independientemente del material.'],
mount({stage,panel}){
  const S={a:0.45,b:1.47,er:2.25,td:0.0002,f:1e8,t:0,map:false,V:100};
  const st=new Stage3D(stage,{scale:1,views:{'3d':['3D',-0.75,-0.3,1],front:['Sección',-PI/2,0,0]},label:'Línea coaxial'});
  const pa=new Plot2D(stage,{height:'190px',x:[1.2,10],y:[0,2.5],xt:'num',xl:'b / a',title:'αc relativa (b fijo): mínimo en b/a ≈ 3.59'});
  const ft=FTCard(stage,'Parámetros del coaxial');
  let sec=Sec(panel,'Geometría');
  const s1=Slider(sec,{label:'Radio interior a',min:0.1,max:3,step:0.01,value:S.a,fmt:v=>v.toFixed(2)+' mm',on:v=>{S.a=Math.min(v,S.b-0.05);}});
  const s2=Slider(sec,{label:'Radio exterior b',min:0.3,max:10,step:0.01,value:S.b,fmt:v=>v.toFixed(2)+' mm',on:v=>{S.b=Math.max(v,S.a+0.05);}});
  sec=Sec(panel,'Materiales y frecuencia');
  const s3=Slider(sec,{label:'εr',min:1,max:4,step:0.01,value:S.er,fmt:v=>v.toFixed(2),on:v=>S.er=v});
  const s4=Slider(sec,{label:'tan δ',min:0,max:0.002,step:0.00001,value:S.td,fmt:v=>v.toFixed(5),on:v=>S.td=v});
  Slider(sec,{label:'Frecuencia',min:6,max:10,step:0.01,value:8,fmt:v=>fu(10**v,'Hz'),on:v=>S.f=10**v});
  sec=Sec(panel,'Cables comerciales');
  Btns(sec,COAX.map(([n,a,b,er,td])=>[n,()=>{S.a=a;S.b=b;S.er=er;S.td=td;s1.set(a);s2.set(b);s3.set(er);s4.set(td);}]));
  const pl=Player(sec,{label:'▶ Propagar'});pl.set(true);
  Check(sec,' Mapa de color del campo E',false,v=>S.map=v);
  sec=Sec(panel,'Resultados');Slider(sec,{label:'Tensión de pico en el cable',min:0,max:4,step:0.01,value:2,fmt:v=>fu(10**v,'V'),on:v=>S.V=10**v});
  const rd=Read(sec);Legend(sec,[['--re','campo E (radial)'],['--im','campo H (circular)'],['--hl','dieléctrico']]);
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.3;
    const a=S.a*1e-3,b=S.b*1e-3,lr=Math.log(b/a),w=TAU*S.f,eps=EPS0*S.er,eta=ETA0/Math.sqrt(S.er),Rs=Math.sqrt(w*MU0/(2*5.8e7));
    const L=MU0/TAU*lr,C=TAU*eps/lr,R=Rs/TAU*(1/a+1/b),G=TAU*w*eps*S.td/lr,Z0=Math.sqrt(L/C),ac=R/(2*Z0),ad=G*Z0/2,be=w*Math.sqrt(L*C);
    st.begin(dt);const sc=0.9/S.b,ra=S.a*sc,rb=0.9;const W=(u,v,x)=>[x,v,u];
    const ring=(r,x)=>{const q=[];for(let k=0;k<=48;k++){const t=TAU*k/48;q.push(W(r*Math.cos(t),r*Math.sin(t),x));}return q;};
    // cable pelado por capas: cubierta, malla, dieléctrico y conductor interior
    {const c0=1.02*PI,c1=2.48*PI;st.shell(.9,2.4,rb+.07,rb+.17,MAT.negro);st.shell(-1.9,.9,rb+.07,rb+.17,MAT.negro,{a0:c0,a1:c1});
     st.shell(.6,2.4,rb,rb+.07,MAT.acero,{metal:1});st.shell(-2.15,.6,rb,rb+.07,MAT.acero,{metal:1,a0:c0,a1:c1});
     for(let k=0;k<22;k++){const q0=[],q1=[];for(let i=0;i<=5;i++){const x=.62+.27*i/5,t=TAU*k/22+i*.11,t2=TAU*k/22-i*.11,r=rb+.078;q0.push([x,r*Math.sin(t),r*Math.cos(t)]);q1.push([x,r*Math.sin(t2),r*Math.cos(t2)]);}st.poly(q0,'#8b919b',1.6);st.poly(q1,'#d7dbe1',1.6);}
     st.shell(-2.35,2.4,ra,rb*.985,S.er<1.05?MAT.vidrio:MAT.pe,{a:S.er<1.05?.05:.2,outer:true});st.tube([-2.75,0,0],[2.4,0,0],ra,MAT.cobre,{metal:1});}
    if(S.map){const NR=8;for(const x of [-2.3,-1.15,0]){const amp=Math.cos(S.t-TAU*(x+2.4)/2.4);st.surf(36,NR,(u,v)=>{const r=ra+(rb-ra)*v,t=TAU*u;return [W(r*Math.cos(t),r*Math.sin(t),x),fieldCol(amp*ra/r,.85,.02)];});}}
    for(const x of S.map?[]:[-1.9,-1.15,-0.4,0.35]){const amp=Math.cos(S.t-TAU*(x+2.4)/2.4);if(Math.abs(amp)<0.08)continue;
      for(let k=0;k<12;k++){const t=TAU*k/12;for(const rr of [0.33,0.62,0.9]){const r=ra+(rb-ra)*rr*0.85,len=0.12*amp*ra/r*2.2;const p=[r*Math.cos(t),r*Math.sin(t)];if(Math.abs(len)>0.01)arrow3(st,W(p[0],p[1],x),W(p[0]+len*Math.cos(t),p[1]+len*Math.sin(t),x),alpha(COL.re,.4+0.6*Math.abs(amp)),1.9,8);}}
      for(const rr of [0.25,0.55,0.85]){const r=ra+(rb-ra)*rr;st.poly(ring(r,x),alpha(COL.im,(0.15+0.65*Math.abs(amp))*Math.min(1,ra/r*1.6)),1+Math.abs(amp));}}
    pa.begin();const q=[];const f0=x=>(1+x)/Math.log(x);const fmin=f0(3.5911);for(let x=1.2;x<=10;x+=0.02)q.push([x,f0(x)/fmin]);pa.curve(q,COL.re,2.2);pa.vline(3.5911,alpha(COL.hl,.9),[5,4],1.4);pa.dot(Math.min(10,S.b/S.a),Math.min(2.5,f0(S.b/S.a)/fmin),COL.ink,5);
    rd.set(`b/a = <span>${(S.b/S.a).toFixed(3)}</span> → Z₀ = <span class="h">${Z0.toFixed(2)} Ω</span><br>L = <span>${fu(L,'H/m')}</span> · C = <span>${fu(C,'F/m')}</span><br>R = <span>${fsci(R,3)} Ω/m</span> · G = <span>${fsci(G,3)} S/m</span><br>α<sub>c</sub> = <span>${(868.6*ac).toFixed(2)} dB/100 m</span> · α<sub>d</sub> = <span>${(868.6*ad).toFixed(2)} dB/100 m</span><br>v<sub>p</sub> = <span>${fsci(w/be,3)} m/s</span> (${(100/Math.sqrt(S.er)).toFixed(1)} % de c)<br>campo máximo, junto al conductor interior: V/(a ln b/a) = <span class="h">${fu(S.V/(a*lr),'V/m')}</span><br>primer modo no TEM (TE₁₁) a <span>${fu(C0/(Math.sqrt(S.er)*PI*(a+b)),'Hz',1)}</span>: por encima el cable deja de ser útil`);
    ft.set(TX`Z_0=\frac{60}{\sqrt{${tnz(S.er,2)}}}\ln\frac{${tnz(S.b,2)}}{${tnz(S.a,2)}}=${tnz(Z0,2)}\ \Omega`,TX`\alpha=\alpha_c+\alpha_d=${tnz(868.6*(ac+ad),2)}\ \text{dB/100 m}`);
  }};
}});

// ================= BLOQUE 3 · GUÍAS DE ONDA Y CARTA DE SMITH · apuntes =================
note({id:'guias',tema:3,sec:'§1.1',title:'Guías de onda de paredes conductoras',short:'Qué es una guía de un solo conductor, cómo se escriben sus modos y por qué no puede propagar TEM: las familias TE y TM.',img:'pins',
html:TX`<p>Una <b>guía de onda</b> es una estructura que propaga la radiación de forma orientada y confinada. El dieléctrico por el que viaja la onda está limitado por un conductor (en radiofrecuencia y microondas) o por otro dieléctrico (en óptica, como la fibra del bloque 1). Se reserva el nombre de <i>línea de transmisión</i> para las estructuras de dos conductores, que propagan TEM, y el de <i>guía de ondas</i> para las de un solo conductor, como un tubo metálico rectangular o circular. Las guías no tienen un modelo circuital inmediato: se analizan por sus <b>modos</b>.</p>
<h2>Ecuaciones de partida</h2>
<p>En el interior, sin fuentes, los campos cumplen las ecuaciones de Helmholtz \(\nabla^2\vec E+k^2\vec E=0\) y \(\nabla^2\vec H+k^2\vec H=0\), con \(k=\omega\sqrt{\mu\varepsilon}\). Con el eje \(z\) en la dirección de propagación se buscan soluciones que solo dependan de \(z\) a través de la fase:</p>
<div class="eq">\[ \begin{gathered}\vec E(x,y,z)=\vec E(x,y)\,e^{-j\beta z},\qquad \vec H(x,y,z)=\vec H(x,y)\,e^{-j\beta z}\\ \nabla_t^2\vec E+k_c^2\vec E=0,\quad k_c^2=k^2-\beta^2\end{gathered} \]</div>
<p>Cada solución de este tipo es un <b>modo</b>: su amplitud tiene una forma fija en la sección y su fase avanza linealmente con \(z\). Cualquier onda en la guía es una combinación de modos. Desarrollando los rotacionales de Maxwell, las cuatro componentes transversales se obtienen de las dos longitudinales:</p>
<div class="eq">\[ \begin{gathered}H_x=\frac{j}{k_c^2}\left(\omega\varepsilon\frac{\partial E_z}{\partial y}-\beta\frac{\partial H_z}{\partial x}\right),\qquad H_y=\frac{-j}{k_c^2}\left(\omega\varepsilon\frac{\partial E_z}{\partial x}+\beta\frac{\partial H_z}{\partial y}\right)\\ E_x=\frac{-j}{k_c^2}\left(\beta\frac{\partial E_z}{\partial x}+\omega\mu\frac{\partial H_z}{\partial y}\right),\qquad E_y=\frac{j}{k_c^2}\left(-\beta\frac{\partial E_z}{\partial y}+\omega\mu\frac{\partial H_z}{\partial x}\right)\end{gathered} \]</div>
<h2>Por qué no hay TEM en una guía hueca</h2>
<p>Una onda TEM tiene \(E_z=H_z=0\). Según las relaciones anteriores, eso solo da campos no nulos si \(k_c=0\), es decir, \(\beta=k\). Entonces los campos transversales cumplen la ecuación de Laplace, \(\nabla_t^2\vec E=0\): son los campos <b>estáticos</b> entre conductores, derivables de un potencial \(\vec E=-\nabla_t\Phi\). Dentro de un tubo de un solo conductor el potencial es constante en la pared y el campo estático es nulo. Por eso la TEM necesita <b>dos o más conductores</b> (bloque 2), con impedancia \(Z_{TEM}=\eta\).</p>
<h2>Modos TE y TM</h2>
<ul><li><b>TE</b> (transversal eléctrico): \(E_z=0\) y se resuelve \(H_z\). Impedancia de onda \(Z_{TE}=\frac{E_x}{H_y}=\frac{k\eta}{\beta}\).</li>
<li><b>TM</b> (transversal magnético): \(H_z=0\) y se resuelve \(E_z\). Impedancia de onda \(Z_{TM}=\frac{\beta\eta}{k}\).</li></ul>
<p>Cada modo propaga solo por encima de su <b>frecuencia de corte</b>, la que hace \(\beta=0\). La explicación física, como dos ondas planas que rebotan en las paredes, está en el laboratorio siguiente.</p>`});

note({id:'smith_intro',tema:3,sec:'§4.1',title:'La carta de Smith: qué es y para qué sirve',short:'Un ábaco que dibuja a la vez el coeficiente de reflexión y la impedancia normalizada. Cómo se construye, cómo se lee y por qué desplazarse por una línea es girar.',img:'spec',
html:TX`<p>En el bloque 2 todo giraba alrededor de dos ideas: la impedancia de entrada cambia con la distancia, y el coeficiente de reflexión gira sin cambiar de módulo. La fórmula de \(Z_{in}\) con tangentes es pesada; la de \(\Gamma\) es trivial. La <b>carta de Smith</b> (Phillip Smith, 1939) aprovecha esto: es el plano complejo de \(\Gamma\) con una rejilla impresa encima que permite leer directamente la impedancia de cada punto.</p>
<h2>Construcción</h2>
<p>Se normaliza la impedancia con la de referencia, \(z=Z/Z_0=r+jx\). La relación entre \(z\) y \(\Gamma=\Gamma_r+j\Gamma_i\) es una <b>transformación bilineal</b>:</p>
<div class="eq">\[ \Gamma=\frac{z-1}{z+1},\qquad z=\frac{1+\Gamma}{1-\Gamma} \]</div>
<p>Separando la parte real y la imaginaria de \(z=\frac{1+\Gamma}{1-\Gamma}\) se obtienen dos familias de circunferencias en el plano \(\Gamma\):</p>
<div class="eq">\[ \left(\Gamma_r-\frac{r}{1+r}\right)^2+\Gamma_i^2=\left(\frac{1}{1+r}\right)^2,\qquad (\Gamma_r-1)^2+\left(\Gamma_i-\frac1x\right)^2=\left(\frac1x\right)^2 \]</div>
<ul><li><b>Resistencia constante</b>: circunferencias de centro \(\left(\frac{r}{1+r},0\right)\) y radio \(\frac{1}{1+r}\), todas tangentes en \(\Gamma=1\). La de \(r=0\) es el borde de la carta (\(|\Gamma|=1\)); la de \(r=1\) pasa por el centro.</li>
<li><b>Reactancia constante</b>: arcos de centro \(\left(1,\frac1x\right)\) y radio \(\frac{1}{|x|}\). Los de \(x>0\) (inductivos) quedan en la mitad superior; los de \(x\lt0\) (capacitivos), en la inferior.</li></ul>
<p>Todo el semiplano derecho de impedancias pasivas (\(r\ge0\)) cabe dentro del círculo unidad. Puntos clave: el <b>centro</b> es \(z=1\) (adaptación, \(\Gamma=0\)); el extremo izquierdo, \(z=0\) (<b>cortocircuito</b>, \(\Gamma=-1\)); el derecho, \(z=\infty\) (<b>circuito abierto</b>, \(\Gamma=1\)); el eje horizontal contiene las cargas resistivas puras.</p>
<h2>Cómo se usa</h2>
<ol><li><b>Situar la carga</b>: normalizar \(z_L=Z_L/Z_0\) y buscar la intersección de su circunferencia \(r\) con su arco \(x\). La distancia al centro es \(|\Gamma_L|\) y el ángulo, su fase.</li>
<li><b>Desplazarse por la línea</b>: como \(\Gamma_{in}=\Gamma_Le^{-j2\beta d}\), alejarse de la carga (<i>hacia el generador</i>) es <b>girar en sentido horario</b> sobre la circunferencia de \(|\Gamma|\) constante. Una vuelta completa son \(\lambda/2\); por eso el borde trae una escala en longitudes de onda.</li>
<li><b>Leer la ROE</b>: la circunferencia de \(|\Gamma|\) constante corta el eje real a la derecha en \(r=S\) (máximo de tensión) y a la izquierda en \(r=1/S\) (mínimo).</li>
<li><b>Pasar a admitancias</b>: \(y=1/z\) equivale a cambiar \(\Gamma\) de signo, así que basta tomar el punto diametralmente opuesto. Es lo mismo que desplazarse \(\lambda/4\) (el inversor del bloque 2). Con admitancias se suman los elementos en paralelo.</li></ol>
<h2>Para qué sirve</h2>
<p>Para resolver sin calculadora, y sobre todo <i>viendo</i> lo que ocurre, los problemas de líneas: impedancia de entrada, ROE, posición de máximos y mínimos, longitud de stubs y <b>diseño de redes de adaptación</b>. Cada elemento mueve el punto por un camino conocido: un tramo de línea gira alrededor del centro; una reactancia en serie desplaza sobre una circunferencia de \(r\) constante; una susceptancia en paralelo, sobre una de \(g\) constante. Adaptar es encontrar el camino que lleva al centro. Hoy los analizadores de redes vectoriales muestran sus medidas de \(S_{11}\) directamente sobre la carta de Smith, que sigue siendo el lenguaje común del diseño de radiofrecuencia.</p>`});

note({id:'smith_bloques',tema:3,sec:'§4.7',title:'La carta de Smith en los tres bloques',short:'La misma herramienta sirve para ondas planas, líneas de transmisión y guías de onda: basta saber qué impedancia hace de referencia en cada caso.',img:'helix',
html:TX`<p>La carta de Smith no es exclusiva de las líneas: sirve en cualquier problema donde una onda progresiva y una regresiva se relacionen por un coeficiente de reflexión. Lo único que cambia es la impedancia que se usa para normalizar y la constante de fase con la que se gira.</p>
<table class="tb"><tr><th></th><th>Bloque 1 · Ondas planas</th><th>Bloque 2 · Líneas</th><th>Bloque 3 · Guías</th></tr>
<tr><td>Magnitudes</td><td>\(E\) y \(H\)</td><td>\(V\) e \(I\)</td><td>\(E_t\) y \(H_t\) del modo</td></tr>
<tr><td>Impedancia de referencia</td><td>\(\eta=\sqrt{\mu/\varepsilon}\) (377 Ω en el vacío)</td><td>\(Z_0=\sqrt{L/C}\)</td><td>\(Z_{TE}=k\eta/\beta\), \(Z_{TM}=\beta\eta/k\)</td></tr>
<tr><td>Constante de fase</td><td>\(k=\omega\sqrt{\mu\varepsilon}\)</td><td>\(\beta=\omega\sqrt{LC}\)</td><td>\(\beta=\sqrt{k^2-k_c^2}\)</td></tr>
<tr><td>Longitud de onda para girar</td><td>\(\lambda\) del medio</td><td>\(\lambda=v_p/f\)</td><td>\(\lambda_g\gt\lambda\)</td></tr>
<tr><td>Cortocircuito</td><td>conductor perfecto (§12)</td><td>\(Z_L=0\)</td><td>pared metálica de cierre</td></tr>
<tr><td>Elementos de adaptación</td><td>capas de λ/4 (antirreflectantes)</td><td>stubs, tramos λ/4, L y C</td><td>iris, postes y tornillos</td></tr></table>
<h2>Bloque 2: la carta es la línea dibujada</h2>
<p>Todo lo del bloque 2 se lee en la carta. La carga \(Z_L\) es un punto; \(|\Gamma|\) y la ROE son la distancia al centro; la onda estacionaria se ve en la circunferencia de \(|\Gamma|\) constante, que corta el eje real en los máximos (\(r=S\)) y en los mínimos (\(r=1/S\)) de tensión, separados \(\lambda/4\). La impedancia de entrada \(Z_{in}(d)\) es el punto tras girar \(2\beta d\): la periodicidad de \(\lambda/2\) es una vuelta completa, el inversor de \(\lambda/4\) es media vuelta, y los stubs en corto o en abierto recorren el borde de la carta (\(|\Gamma|=1\), reactancia pura). La potencia entregada, \(1-|\Gamma|^2\), crece al acercarse al centro.</p>
<p>Para verlo: <a href="#cargada">línea cargada</a>, <a href="#zin">impedancia de entrada</a>, <a href="#cortoabierto">stubs</a> y <a href="#cuartoonda">transformador λ/4</a> frente a la <a href="#smithcarta">carta interactiva</a> y la <a href="#smithstub">adaptación</a>.</p>
<h2>Bloque 1: las ondas planas también se adaptan</h2>
<p>En la incidencia normal sobre un dieléctrico (§13), \(\Gamma=\frac{\eta_2-\eta_1}{\eta_2+\eta_1}\) es la misma fórmula con \(\eta\) en lugar de \(Z\). Delante de un conductor (§12), \(\Gamma=-1\): el cortocircuito de la carta, y la onda estacionaria con nulos cada \(\lambda/2\). Con varias capas, la impedancia de onda «vista» desde fuera se calcula capa a capa con la misma expresión de \(Z_{in}\) del bloque 2, girando en la carta normalizada a cada \(\eta\). Así se diseñan los <b>recubrimientos antirreflectantes</b> (una capa de \(\lambda/4\) con \(n=\sqrt{n_1n_2}\), el transformador de cuarto de onda óptico) y los <b>radomos</b> transparentes (espesor de \(\lambda/2\): la carga se repite).</p>
<p>Para verlo: <a href="#normal">incidencia normal</a>, <a href="#conductor">reflexión en un conductor</a> y <a href="#smithcapas">capas en la carta de Smith</a>.</p>
<h2>Bloque 3: guías con la impedancia del modo</h2>
<p>Un modo se comporta como una línea de transmisión con impedancia \(Z_{TE}\) o \(Z_{TM}\) y constante \(\beta\). Las distancias en la carta se miden en <b>longitudes de onda de guía</b> \(\lambda_g\), no en \(\lambda\). Hay dos diferencias prácticas: la impedancia del modo depende mucho de la frecuencia (se hace infinita en el corte para el TE), y no hay elementos concentrados, así que se adapta con discontinuidades que se comportan como susceptancias en paralelo: un <b>iris</b> vertical es inductivo, uno horizontal es capacitivo, y un <b>tornillo</b> que entra en la guía es un sintonizador variable. Sobre la carta se usan exactamente igual que los stubs en paralelo del bloque 2.</p>
<p>Para verlo: <a href="#rectangular">modos de la guía rectangular</a>, <a href="#dispersion">dispersión</a> y la opción «guía WR-90» de la <a href="#smithstub">adaptación con la carta</a>.</p>`});

// ================= BLOQUE 3 · GUÍAS DE ONDA · laboratorios =================
function besselJ(n,x){let s=0;const N=60;for(let i=0;i<=N;i++){const t=PI*i/N,w=(i===0||i===N)?1:(i%2?4:2);s+=w*Math.cos(n*t-x*Math.sin(t));}return s/(3*N);}
const besselJp=(n,x)=>n===0?-besselJ(1,x):(besselJ(n-1,x)-besselJ(n+1,x))/2;
const fcRect=(m,n,a,b,er)=>C0/(2*Math.sqrt(er))*Math.hypot(m/a,n/b);
const WRS=[['WR-90 (banda X)',22.86,10.16],['WR-284 (banda S)',72.14,34.04],['WR-62 (banda Ku)',15.80,7.90],['WR-28 (banda Ka)',7.112,3.556]];
// valor instantáneo Re[c·e^{jωt}·e^{−γz}] de un coeficiente complejo c
const instC=(c,wt,zf)=>{const e=cx.mul([Math.cos(wt),Math.sin(wt)],zf);return c[0]*e[0]-c[1]*e[1];};

// ---------- los modos como ondas planas que rebotan
mod({id:'ondasguia',tema:3,sec:'§1.2',title:'Los modos como ondas planas que rebotan',is3d:false,
short:'El modo TE₁₀ es la suma de dos ondas planas que se reflejan en las paredes: de ahí salen la frecuencia de corte, la longitud de onda de la guía y las velocidades de fase y de grupo.',
theory:TX`<p>El campo del modo TE\(_{m0}\) de una guía rectangular de anchura \(a\) es \(E_y\propto\sin\frac{m\pi x}{a}\,e^{-j\beta z}\). Con \(\sin u=\frac{e^{ju}-e^{-ju}}{2j}\) se ve que es la <b>suma de dos ondas planas</b> que viajan en zigzag, reflejándose en las paredes laterales (que, como el conductor del bloque 1, imponen \(E_{tan}=0\)):</p>
<div class="eq">\[ E_y\propto e^{-j(\beta z-k_xx)}-e^{-j(\beta z+k_xx)},\qquad k_x=\frac{m\pi}{a},\qquad k_x^2+\beta^2=k^2 \]</div>
<p>Cada onda plana viaja a la velocidad de la luz en el medio, con un ángulo \(\theta\) respecto al eje de la guía tal que \(k\sin\theta=k_x\) y \(k\cos\theta=\beta\). Al bajar la frecuencia, \(k\) disminuye y el ángulo crece. Cuando \(k=k_x\) las ondas rebotan perpendicularmente a las paredes, sin avanzar: es la <b>frecuencia de corte</b>.</p>
<div class="eq">\[ \sin\theta=\frac{f_c}{f},\qquad f_c=\frac{m\,c}{2a\sqrt{\varepsilon_r}},\qquad \lambda_g=\frac{2\pi}{\beta}=\frac{\lambda}{\cos\theta}=\frac{\lambda}{\sqrt{1-(f_c/f)^2}} \]</div>
<p>Los frentes de onda de cada onda plana, al cortar el eje de la guía, avanzan más deprisa que la luz: la <b>velocidad de fase</b> \(v_p=c/\cos\theta\) es mayor que \(c\). Pero la energía viaja a lo largo del zigzag, y su avance neto por la guía es la <b>velocidad de grupo</b> \(v_g=c\cos\theta\lt c\). Se cumple \(v_pv_g=c^2\) (con \(c\) la velocidad en el dieléctrico de relleno).</p>
<p>La misma idea explica la fibra óptica del bloque 1: allí el rayo rebota por reflexión total; aquí, por reflexión en el metal.</p>`,
observe:['Lejos del corte las ondas planas viajan casi a lo largo de la guía y λg ≈ λ.','Cerca del corte el zigzag es casi vertical: el punto turquesa (la energía) apenas avanza, mientras la cresta corre muy deprisa.','Por debajo del corte no hay zigzag posible: el campo decae sin propagarse (modo evanescente).'],
mount({stage,panel}){
  const S={F:1.6,m:1,t:0};
  const pf=new Plot2D(stage,{height:'280px',x:[0,4],y:[0,1],xt:'num',xl:'z / a',title:'Vista desde arriba de la guía: E_y (color), frentes de las dos ondas planas y el rayo'});
  const pv=new Plot2D(stage,{height:'180px',x:[1,4],y:[0,3],xt:'num',xl:'f / f_c',title:'v_p / c (azul), v_g / c (naranja) y λ_g / λ (turquesa)'});
  const ft=FTCard(stage,'Dos ondas planas');
  let sec=Sec(panel,'Modo y frecuencia');
  Seg(sec,{opts:[['1','TE₁₀'],['2','TE₂₀'],['3','TE₃₀']],value:'1',on:v=>S.m=+v});
  const sF=Slider(sec,{label:'Frecuencia f / f_c(TE₁₀)',min:0.6,max:4,step:0.01,value:S.F,fmt:v=>v.toFixed(2),on:v=>S.F=v});
  Btns(sec,[['Casi en el corte',()=>{S.F=1.05*S.m;sF.set(S.F);}],['Banda recomendada',()=>{S.F=1.5*S.m;sF.set(S.F);}],['Muy por encima',()=>{S.F=3.5;sF.set(3.5);}]]);
  const pl=Player(sec,{label:'▶ Animar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','E_y positivo'],['--im','E_y negativo'],['--hl','rayo y energía']]);
  const NX=240,NY=60,off=document.createElement('canvas');off.width=NX;off.height=NY;const oc=off.getContext('2d'),img=oc.createImageData(NX,NY);
  const hex=c=>{c=(c||'').trim();if(c.startsWith('#')){const n=parseInt(c.length===4?c.slice(1).split('').map(x=>x+x).join(''):c.slice(1),16);return [n>>16&255,n>>8&255,n&255];}const m=c.match(/\d+/g);return m?m.slice(0,3).map(Number):[200,16,46];};
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.35;
    const k=PI*S.F,kx=PI*S.m,prop=k>kx,be=prop?Math.sqrt(k*k-kx*kx):0,al=prop?0:Math.sqrt(kx*kx-k*k),th=prop?Math.asin(kx/k):PI/2;
    pf.begin();const cR=hex(COL.re),cB=hex(COL.im),bg=hex(COL.bg);
    for(let j=0;j<NY;j++){const x=1-(j+0.5)/NY;for(let i=0;i<NX;i++){const z=4*(i+0.5)/NX;const v=Math.sin(kx*x)*(prop?Math.cos(S.t-be*z):Math.exp(-al*z)*Math.cos(S.t));
      const col=v>=0?cR:cB,mm=Math.min(1,Math.abs(v))*0.8,q=(j*NX+i)*4;img.data[q]=bg[0]+(col[0]-bg[0])*mm;img.data[q+1]=bg[1]+(col[1]-bg[1])*mm;img.data[q+2]=bg[2]+(col[2]-bg[2])*mm;img.data[q+3]=255;}}
    oc.putImageData(img,0,0);const x=pf.ctx;x.imageSmoothingEnabled=true;x.drawImage(off,pf.X(0),pf.Y(1),pf.X(4)-pf.X(0),pf.Y(0)-pf.Y(1));
    pf.hline(0,COL.ink,null,2);pf.hline(1,COL.ink,null,2);
    if(prop){// frentes de onda: β z ± kx x − ωt = 2π n
      pf.clip();for(const sg of [1,-1])for(let n=-12;n<=12;n++){const c=(2*PI*n+S.t);// βz + sg·kx·x = c
        const z0=c/be,z1=(c-sg*kx)/be;x.strokeStyle=alpha(COL.ink,sg>0?.45:.25);x.setLineDash(sg>0?[]:[5,4]);x.lineWidth=1.2;x.beginPath();x.moveTo(pf.X(z0),pf.Y(0));x.lineTo(pf.X(z1),pf.Y(1));x.stroke();}x.setLineDash([]);
      // rayo en zigzag y la energía avanzando a c por él
      const tz=1/Math.tan(th);x.strokeStyle=COL.hl;x.lineWidth=2.2;x.beginPath();let z=0,y=0,d=1;x.moveTo(pf.X(0),pf.Y(0));while(z<4){z+=tz;y=d>0?1:0;x.lineTo(pf.X(z),pf.Y(y));d=-d;}x.stroke();
      const s=((S.t/TAU)*0.9)%(4/Math.cos(th)/1),zz=s*Math.cos(th),hh=(s*Math.sin(th))%2,yy=hh<=1?hh:2-hh;if(zz<=4)pf.dot(zz,yy,COL.hl,6);
      const zc=((S.t/be)%(TAU/be)),xc=0.5;for(let q=0;q<4;q++){const zq=zc+q*TAU/be;if(zq<=4)pf.dot(zq,xc,COL.ink,4.5);}
      pf.unclip();}
    pv.begin();const a=[],b=[],c=[];for(let F=1.005;F<=4;F+=0.005){const ct=Math.sqrt(1-1/(F*F));a.push([F,1/ct]);b.push([F,ct]);c.push([F,1/ct]);}pv.curve(a,COL.re,2.2);pv.curve(b,COL.im,2.2);pv.curve(c,alpha(COL.hl,.9),1.4,[5,4]);pv.hline(1,alpha(COL.ink,.4),[3,3]);
    const Fr=S.F/S.m;if(Fr>1){pv.vline(Fr,COL.ink,[4,3]);pv.dot(Fr,1/Math.cos(th),COL.re,5);pv.dot(Fr,Math.cos(th),COL.im,5);}
    pill.set(prop?'ok':'no',prop?'Modo propagándose':'Por debajo del corte: modo evanescente');
    rd.set(prop?`θ = <span class="h">${(th*180/PI).toFixed(1)}°</span> respecto al eje<br>λ<sub>g</sub>/λ = <span>${(1/Math.cos(th)).toFixed(3)}</span><br>v<sub>p</sub> = <span>${(1/Math.cos(th)).toFixed(3)}</span> c · v<sub>g</sub> = <span>${Math.cos(th).toFixed(3)}</span> c<br>v<sub>p</sub>·v<sub>g</sub> = c²`:`f < f<sub>c</sub> del TE<sub>${S.m}0</sub><br>atenuación α = <span class="h">${(8.686*al).toFixed(1)} dB</span> por cada anchura a`);
    ft.set(TX`\sin\theta=\frac{f_c}{f}=\frac{${S.m}}{${tnz(S.F,2)}}${prop?'':'\\gt1'}`,prop?TX`\theta=${tnz(th*180/PI,1)}^\circ,\quad v_p=\frac{c}{\cos\theta},\quad v_g=c\cos\theta`:TX`\text{no hay ángulo real: }e^{-\alpha z}`);
  }};
}});

// ---------- guía rectangular: modos TE y TM en 3D
mod({id:'rectangular',tema:3,sec:'§2.1',title:'Guía rectangular: modos TE y TM en 3D',is3d:true,
short:'Los campos E y H de cualquier modo TEmn o TMmn dentro de la guía, avanzando o atenuándose según la frecuencia: corte, longitud de onda de guía e impedancia del modo.',
theory:TX`<p>Guía de paredes conductoras con sección rectangular de anchura \(a\) y altura \(b\) (\(a\gt b\)). Por separación de variables, \(E_z\) o \(H_z\) es un producto de senos y cosenos con \(k_c^2=k_x^2+k_y^2\).</p>
<h2>2.1.1 Modos TM</h2>
<p>\(E_z\) es tangencial a las cuatro paredes y debe anularse en \(x=0,a\) e \(y=0,b\):</p>
<div class="eq">\[ E_z(x,y)=A_{mn}\sin\frac{m\pi x}{a}\sin\frac{n\pi y}{b},\qquad m,n=1,2,\dots \]</div>
<h2>2.1.2 Modos TE</h2>
<p>La condición se impone sobre las componentes tangenciales de \(\vec E\) obtenidas de \(H_z\) (\(E_y=0\) en \(x=0,a\); \(E_x=0\) en \(y=0,b\)):</p>
<div class="eq">\[ H_z(x,y)=A_{mn}\cos\frac{m\pi x}{a}\cos\frac{n\pi y}{b},\qquad m,n=0,1,2,\dots\ \ (\text{no ambos nulos}) \]</div>
<p>En los dos casos \(k_x=m\pi/a\), \(k_y=n\pi/b\) y la <b>relación de dispersión</b> es</p>
<div class="eq">\[ \beta_{mn}=\sqrt{k^2-\left(\frac{m\pi}{a}\right)^2-\left(\frac{n\pi}{b}\right)^2},\qquad Z_{TE}=\frac{k\eta}{\beta},\qquad Z_{TM}=\frac{\beta\eta}{k} \]</div>
<p>El modo fundamental es el <b>TE₁₀</b>, con campos</p>
<div class="eq">\[ \begin{gathered}H_z=A\cos\frac{\pi x}{a}e^{-j\beta z}\\ E_y=\frac{-j\omega\mu a}{\pi}A\sin\frac{\pi x}{a}e^{-j\beta z},\qquad H_x=\frac{j\beta a}{\pi}A\sin\frac{\pi x}{a}e^{-j\beta z}\end{gathered} \]</div>
<p>El campo eléctrico es vertical, máximo en el centro y nulo en las paredes laterales; el magnético forma lazos en planos horizontales. En los TE el campo eléctrico es transversal, pero el magnético tiene componente \(H_z\); en los TM, al revés. Las componentes transversales están en cuadratura temporal con las longitudinales.</p>`,
observe:['TE₁₀: E solo vertical, máximo en el centro y nulo en las paredes estrechas; H forma lazos horizontales.','Baja la frecuencia por debajo del corte: el campo deja de avanzar y se apaga a lo largo de la guía.','Los índices m y n cuentan las semiondas del campo a lo ancho y a lo alto.'],
mount({stage,panel}){
  const S={type:'TE',m:1,n:0,a:22.86,b:10.16,er:1,f:10e9,t:0,show:'E',map:'E',cut:.5,den:7};
  const st=new Stage3D(stage,{scale:0.95,views:{'3d':['3D',-0.65,-0.38,1],front:['Sección',-PI/2,0,0],top:['Desde arriba',0,-PI/2,0],side:['De lado',0,0,0]},label:'Modo en una guía rectangular'});
  const ft=FTCard(stage,'Modo de la guía rectangular');
  let sec=Sec(panel,'Modo');
  const sT=Seg(sec,{opts:[['TE','TE'],['TM','TM']],value:S.type,on:v=>{S.type=v;fix();}});
  const sm=Slider(sec,{label:'m (semiondas a lo ancho)',min:0,max:3,step:1,value:S.m,on:v=>{S.m=v;fix();}});
  const sn=Slider(sec,{label:'n (semiondas a lo alto)',min:0,max:2,step:1,value:S.n,on:v=>{S.n=v;fix();}});
  Btns(sec,[['TE₁₀',()=>go('TE',1,0)],['TE₂₀',()=>go('TE',2,0)],['TE₀₁',()=>go('TE',0,1)],['TE₁₁',()=>go('TE',1,1)],['TM₁₁',()=>go('TM',1,1)],['TM₂₁',()=>go('TM',2,1)]]);
  sec=Sec(panel,'Guía y frecuencia');
  const sf=Slider(sec,{label:'Frecuencia',min:2,max:30,step:0.01,value:S.f/1e9,fmt:v=>v.toFixed(2)+' GHz',on:v=>S.f=v*1e9});
  const sa=Slider(sec,{label:'Anchura a',min:5,max:80,step:0.01,value:S.a,fmt:v=>v.toFixed(2)+' mm',on:v=>{S.a=Math.max(v,S.b+0.1);}});
  const sb=Slider(sec,{label:'Altura b',min:2,max:40,step:0.01,value:S.b,fmt:v=>v.toFixed(2)+' mm',on:v=>{S.b=Math.min(v,S.a-0.1);}});
  Slider(sec,{label:'εr del relleno',min:1,max:4,step:0.01,value:1,fmt:v=>v.toFixed(2),on:v=>S.er=v});
  Btns(sec,WRS.map(([n,a,b])=>[n,()=>{S.a=a;S.b=b;sa.set(a);sb.set(b);}]));
  sec=Sec(panel,'Mostrar');
  Seg(sec,{label:'Flechas',opts:[['E','solo E'],['H','solo H'],['ambos','E y H'],['no','sin flechas']],value:S.show,on:v=>S.show=v});
  Seg(sec,{label:'Mapa de color',opts:[['E','mapa de E'],['H','mapa de H'],['no','sin mapa']],value:'E',on:v=>S.map=v});
  const sCut=Slider(sec,{label:'Altura del corte y/b',min:0.02,max:0.98,step:0.01,value:.5,fmt:v=>v.toFixed(2),on:v=>S.cut=v});
  Slider(sec,{label:'Densidad de flechas',min:4,max:12,step:1,value:7,on:v=>S.den=v});
  const pl=Player(sec,{label:'▶ Propagar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','campo E'],['--im','campo H']]);
  const best=()=>{const c=S.type==='TM'||S.m===0?1/(2*Math.max(1,S.n)):S.n?.04:.5;S.cut=c;sCut.set(c);};
  function go(t,m,n){S.type=t;S.m=m;S.n=n;sT.set(t);sm.set(m);sn.set(n);best();}
  function fix(){if(S.type==='TM'){if(S.m<1){S.m=1;sm.set(1);}if(S.n<1){S.n=1;sn.set(1);}}else if(S.m===0&&S.n===0){S.m=1;sm.set(1);}best();}
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.35;
    const a=S.a*1e-3,b=S.b*1e-3,kx=S.m*PI/a,ky=S.n*PI/b,kc=Math.hypot(kx,ky),k=TAU*S.f*Math.sqrt(S.er)/C0,prop=k>kc;
    const be=prop?Math.sqrt(k*k-kc*kc):0,al=prop?0:Math.sqrt(kc*kc-k*k),gn=prop?[0,be/kc]:[al/kc,0],gs=1/Math.max(1,cx.abs(gn));
    const lg=prop?TAU/be:Infinity,Lphys=prop?2*lg:Math.max(2*a,3/al);const TE=S.type==='TE';
    st.begin(dt);const W=1.7,Hh=W*S.b/S.a,X0=-2.5,X1=2.5;const P=(xp,yp,zp)=>[X0+(X1-X0)*zp/Lphys,(yp/b-0.5)*Hh,(xp/a-0.5)*W];
    // guía metálica cortada: suelo, pared del fondo, techo translúcido y bridas
    const w=.05,h2=Hh/2,w2=W/2,M={metal:1};st.box(X0,-h2-w,-w2-w,X1,-h2,w2+w,MAT.alu,M);st.box(X0,-h2,w2,X1,h2+w,w2+w,MAT.alu,M);st.box(X0,h2,-w2,X1,h2+w,w2,MAT.alu,{metal:1,a:.16});st.line([X0,h2,-w2],[X1,h2,-w2],MAT.alu,2,null,1);
    {const f=.2,x=X1;st.box(x,h2+w,-w2-f,x+.09,h2+f,w2+f,MAT.alu,M);st.box(x,-h2-f,-w2-f,x+.09,-h2-w,w2+f,MAT.alu,M);st.box(x,-h2-w,w2+w,x+.09,h2+w,w2+f,MAT.alu,M);st.box(x,-h2-w,-w2-f,x+.09,h2+w,-w2-w,MAT.alu,M);for(const y of [-1,1])for(const z of [-1,1])st.tube([x-.03,y*(h2+f*.6),z*(w2+f*.6)],[x+.12,y*(h2+f*.6),z*(w2+f*.6)],.045,MAT.acero,{metal:1,n:12});}
    // mapa de color: componente dominante del modo en un corte horizontal y en la boca
    if(S.map!=='no'){const cmp=(xp,yp,zf)=>{const sx=Math.sin(kx*xp),cxx=Math.cos(kx*xp),sy=Math.sin(ky*yp),cy=Math.cos(ky*yp),rx=kx/kc,ry=ky/kc;
        if(S.map==='E')return TE?(S.m?instC([0,-rx*sx*cy],S.t,zf):instC([0,ry*cxx*sy],S.t,zf)):instC([sx*sy,0],S.t,zf);
        return TE?instC([cxx*cy,0],S.t,zf):instC([0,ry*sx*cy],S.t,zf);};
      const zfa=zp=>prop?[Math.cos(be*zp),-Math.sin(be*zp)]:[Math.exp(-al*zp),0],nm=S.map==='E'&&TE&&S.m&&S.n?kc/kx:S.map==='E'&&TE?1:S.map==='H'&&!TE?kc/ky:1;
      st.surf(56,20,(u,v)=>[P(a*v,b*S.cut,Lphys*u),fieldCol(nm*cmp(a*v,b*S.cut,zfa(Lphys*u)),.82,.03)]);
      st.surf(20,12,(u,v)=>{const p=P(a*u,b*v,0);return [p,fieldCol(nm*cmp(a*u,b*v,[1,0]),.8,.03)];},{});}
    const nx=S.den,ny=Math.max(2,Math.round(S.den*S.b/S.a)),nz=Math.round(S.den*1.9),sE=1.5/S.den,sH=1.5/S.den;if(S.show!=='no')
    for(let iz=0;iz<nz;iz++){const zp=Lphys*(iz+0.5)/nz,zf=prop?[Math.cos(be*zp),-Math.sin(be*zp)]:[Math.exp(-al*zp),0];
      for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++){const xp=a*(ix+0.5)/nx,yp=b*(iy+0.5)/ny;
        const sx=Math.sin(kx*xp),cxx=Math.cos(kx*xp),sy=Math.sin(ky*yp),cy=Math.cos(ky*yp),rx=kx/kc,ry=ky/kc;let E,H;
        if(TE){E=[instC([0,ry*cxx*sy],S.t,zf),instC([0,-rx*sx*cy],S.t,zf),0];H=[instC(cx.sc(gn,rx*sx*cy*gs),S.t,zf),instC(cx.sc(gn,ry*cxx*sy*gs),S.t,zf),instC([cxx*cy*gs,0],S.t,zf)];}
        else{E=[instC(cx.sc(gn,-rx*cxx*sy*gs),S.t,zf),instC(cx.sc(gn,-ry*sx*cy*gs),S.t,zf),instC([sx*sy*gs,0],S.t,zf)];H=[instC([0,ry*sx*cy],S.t,zf),instC([0,-rx*cxx*sy],S.t,zf),0];}
        const p=P(xp,yp,zp);const toW=v=>[v[2],v[1],v[0]];
        if(S.show!=='H'){const e=toW(E),m=v3.len(e);if(m>0.06)arrow3(st,p,v3.add(p,v3.mul(e,sE)),alpha(COL.re,.35+0.65*Math.min(1,m)),1.8,8);}
        if(S.show!=='E'){const h=toW(H),m=v3.len(h);if(m>0.06)arrow3(st,p,v3.add(p,v3.mul(h,sH)),alpha(COL.im,.35+0.65*Math.min(1,m)),1.7,8);}}}
    arrow3(st,[X0,-Hh/2-0.22,-W/2-.1],[X0+.9,-Hh/2-0.22,-W/2-.1],COL.ink,2,9);st.text([X0+1.05,-Hh/2-0.22,-W/2-.1],'z',COL.ink);st.text([X0-.14,-Hh/2-.12,0],'a',COL.ink);st.text([X0-.12,0,W/2+.14],'b',COL.ink);
    const fc=fcRect(S.m,S.n,a,b,S.er),eta=ETA0/Math.sqrt(S.er),Z=TE?eta*k/be:eta*be/k,vp=TAU*S.f/be,vg=C0*C0/S.er/vp;
    const md=S.type+'<sub>'+S.m+S.n+'</sub>';
    pill.set(prop?'ok':'no',prop?'Modo propagándose':'Modo en corte (evanescente)');
    rd.set(`modo ${md}: f<sub>c</sub> = <span class="h">${(fc/1e9).toFixed(3)} GHz</span><br>${prop?`β = <span>${be.toFixed(2)} rad/m</span> · λ<sub>g</sub> = <span class="h">${fu(lg,'m')}</span> (λ = ${fu(TAU/k,'m')})<br>v<sub>p</sub> = <span>${fsci(vp,3)} m/s</span> · v<sub>g</sub> = <span>${fsci(vg,3)} m/s</span><br>Z<sub>${S.type}</sub> = <span class="h">${Z.toFixed(1)} Ω</span>`:`α = <span class="h">${(8.686*al).toFixed(1)} dB/m</span><br>en ${fu(1/al,'m')} el campo cae a e⁻¹`}<br>banda monomodo: <span>${(fcRect(1,0,a,b,S.er)/1e9).toFixed(2)}–${(Math.min(fcRect(2,0,a,b,S.er),fcRect(0,1,a,b,S.er))/1e9).toFixed(2)} GHz</span><br>se ven ${prop?'2 λ<sub>g</sub>':''} (${fu(Lphys,'m')}) de guía`);
    ft.set(TX`f_{c,${S.m}${S.n}}=\frac{c}{2\sqrt{\varepsilon_r}}\sqrt{\left(\frac{${S.m}}{a}\right)^2+\left(\frac{${S.n}}{b}\right)^2}=${tnz(fc/1e9,3)}\ \text{GHz}`,prop?TX`\beta=k\sqrt{1-(f_c/f)^2}=${tnz(be,2)}\ \tfrac{\text{rad}}{\text{m}},\ \ Z_{\text{${S.type}}}=${tnz(Z,1)}\ \Omega`:TX`\gamma=\alpha=\sqrt{k_c^2-k^2}=${tnz(al,2)}\ \text{Np/m}`);
  }};
}});

// ---------- dispersión y modos guiados
mod({id:'dispersion',tema:3,sec:'§2.2',title:'Modos guiados, modos en corte y dispersión',is3d:false,
short:'Frecuencias de corte de todos los modos de una guía rectangular, la banda monomodo y las curvas β(f): por qué se trabaja con el TE₁₀ y qué es la dispersión.',
theory:TX`<p>La constante de fase de cada modo es real solo si</p>
<div class="eq">\[ \omega^2\mu\varepsilon\gt\left(\frac{m\pi}{a}\right)^2+\left(\frac{n\pi}{b}\right)^2\ \Longleftrightarrow\ f\gt f_{c,mn}=\frac{1}{2\pi\sqrt{\mu\varepsilon}}\sqrt{\left(\frac{m\pi}{a}\right)^2+\left(\frac{n\pi}{b}\right)^2} \]</div>
<p>Por encima del corte el modo es <b>guiado</b>; por debajo, \(e^{-j\beta z}\to e^{-\alpha z}\) y el modo está <b>en corte</b> (evanescente). A una frecuencia dada solo se propaga un número finito de modos. Con \(a\gt b\) el modo de corte más bajo, el <b>dominante</b>, es el TE₁₀: \(f_{c,10}=\frac{1}{2a\sqrt{\mu\varepsilon}}\). El primer TM es el TM₁₁ (no existen TM₀₀, TM₀₁ ni TM₁₀).</p>
<div class="eq">\[ \gamma=j\beta(\omega)=j\omega\sqrt{\mu\varepsilon}\sqrt{1-\left(\frac{\omega_c}{\omega}\right)^2},\qquad \lambda_g=\frac{\lambda}{\sqrt{1-(f_c/f)^2}}\gt\lambda \]</div>
<div class="eq">\[ v_p=\frac\omega\beta\gt\frac{1}{\sqrt{\mu\varepsilon}},\qquad v_g=\frac{d\omega}{d\beta}=\frac{1}{\sqrt{\mu\varepsilon}}\sqrt{1-\left(\frac{\omega_c}{\omega}\right)^2} \]</div>
<p>La guía es un medio <b>dispersivo</b>: la velocidad depende de la frecuencia aunque el relleno no tenga pérdidas. Si se excitan varios modos, la energía se reparte entre ellos y cada uno viaja a una velocidad distinta, lo que distorsiona la señal. Por eso se trabaja en la <b>banda monomodo</b>, entre el corte del TE₁₀ y el del siguiente modo; en la práctica, entre \(1.25f_{c,10}\) y \(1.9f_{c,10}\) para alejarse de la zona muy dispersiva junto al corte.</p>
<table class="tb"><tr><th>Guía</th><th>Banda (GHz)</th><th>Dimensiones (pulgadas)</th></tr>
<tr><td>WR-340</td><td>2.20–3.30</td><td>3.400 × 1.700</td></tr><tr><td>WR-284</td><td>2.60–3.95</td><td>2.840 × 1.340</td></tr><tr><td>WR-187</td><td>3.95–5.85</td><td>1.872 × 0.872</td></tr>
<tr><td>WR-137</td><td>5.85–8.20</td><td>1.372 × 0.622</td></tr><tr><td>WR-90</td><td>8.2–12.4</td><td>0.900 × 0.400</td></tr><tr><td>WR-62</td><td>12.4–18.0</td><td>0.622 × 0.311</td></tr>
<tr><td>WR-42</td><td>18.0–26.5</td><td>0.420 × 0.170</td></tr><tr><td>WR-28</td><td>26.5–40.0</td><td>0.280 × 0.140</td></tr><tr><td>WR-15</td><td>50–75</td><td>0.148 × 0.074</td></tr></table>
<p>Para la guía de 22.86 × 10.16 mm (WR-90) los primeros cortes son TE₁₀ 6.56 GHz, TE₂₀ 13.12, TE₀₁ 14.76, TE₁₁/TM₁₁ 16.16, TE₂₁/TM₂₁ 19.76 y TE₃₀ 19.69 GHz.</p>`,
observe:['Las curvas de todos los modos tienden a la recta de la luz β = k a alta frecuencia.','Con b = a/2 el TE₂₀ y el TE₀₁ cortan a la misma frecuencia: la banda monomodo es la más ancha posible (una octava).','Junto al corte la curva es casi vertical: β cambia mucho con f, es la zona más dispersiva.'],
mount({stage,panel}){
  const S={a:22.86,b:10.16,er:1,f:10};
  const pb=new Plot2D(stage,{height:'300px',x:[0,30],y:[0,700],xt:'num',xl:'f (GHz)',title:'β(f) de los modos que se propagan, con la recta de la luz β = k (discontinua)'});
  const pv=new Plot2D(stage,{height:'170px',x:[0,30],y:[0,3],xt:'num',xl:'f (GHz)',title:'TE₁₀: v_p / c (azul) y v_g / c (naranja)'});
  const ft=FTCard(stage,'Banda monomodo');
  let sec=Sec(panel,'Guía');
  const sa=Slider(sec,{label:'Anchura a',min:5,max:80,step:0.01,value:S.a,fmt:v=>v.toFixed(2)+' mm',on:v=>S.a=Math.max(v,S.b+0.1)});
  const sb=Slider(sec,{label:'Altura b',min:2,max:40,step:0.01,value:S.b,fmt:v=>v.toFixed(2)+' mm',on:v=>S.b=Math.min(v,S.a-0.1)});
  Slider(sec,{label:'εr del relleno',min:1,max:4,step:0.01,value:1,fmt:v=>v.toFixed(2),on:v=>S.er=v});
  Btns(sec,WRS.map(([n,a,b])=>[n,()=>{S.a=a;S.b=b;sa.set(a);sb.set(b);}]).concat([['b = a/2',()=>{S.b=S.a/2;sb.set(S.b);}],['Cuadrada',()=>{S.b=S.a-0.1;sb.set(S.b);}]]));
  const sf=Slider(sec,{label:'Frecuencia de trabajo',min:0.5,max:60,step:0.01,value:S.f,fmt:v=>v.toFixed(2)+' GHz',on:v=>S.f=v});
  const rd=Read(sec);
  return {frame(){
    const a=S.a*1e-3,b=S.b*1e-3,ms=[];for(let m=0;m<=6;m++)for(let n=0;n<=6;n++){if(!m&&!n)continue;const fc=fcRect(m,n,a,b,S.er)/1e9;ms.push({m,n,fc,te:true,tm:m>0&&n>0});}
    ms.sort((p,q)=>p.fc-q.fc);const f10=ms[0].fc,fmax=Math.max(3.2*f10,S.f*1.15);pb.o.x=[0,fmax];pv.o.x=[0,fmax];
    const kmax=TAU*fmax*1e9*Math.sqrt(S.er)/C0;pb.o.y=[0,kmax*1.02];pb.begin();
    const light=[[0,0],[fmax,kmax]];pb.curve(light,alpha(COL.ink,.5),1.2,[6,4]);
    const cols=[COL.re,COL.im,COL.hl,COL.c3,alpha(COL.re,.6),alpha(COL.im,.6),alpha(COL.hl,.6),alpha(COL.c3,.6)];
    const shown=ms.filter(md=>md.fc<fmax).slice(0,8);
    shown.forEach((md,i)=>{const q=[];for(let f=md.fc;f<=fmax;f+=fmax/400){const k=TAU*f*1e9*Math.sqrt(S.er)/C0,kc=TAU*md.fc*1e9*Math.sqrt(S.er)/C0;q.push([f,Math.sqrt(Math.max(0,k*k-kc*kc))]);}pb.curve(q,cols[i],2);pb.label(md.fc+fmax*0.005,kmax*(0.06+0.07*(i%4)),(md.tm?'TE/TM':'TE')+md.m+md.n,cols[i]);});
    const next=ms.find(md=>md.fc>f10+1e-9);pb.band(f10,next.fc,alpha(COL.c3,.08));pb.vline(S.f,COL.ink,[4,3]);
    pv.begin();const p1=[],p2=[];for(let f=f10*1.003;f<=fmax;f+=fmax/400){const r=Math.sqrt(1-(f10/f)**2);p1.push([f,1/r/Math.sqrt(S.er)]);p2.push([f,r/Math.sqrt(S.er)]);}pv.curve(p1,COL.re,2.2);pv.curve(p2,COL.im,2.2);pv.hline(1,alpha(COL.ink,.4),[3,3]);pv.vline(S.f,COL.ink,[4,3]);
    const prop=ms.filter(md=>md.fc<S.f);
    rd.set(`modo dominante TE<sub>10</sub>: f<sub>c</sub> = <span class="h">${f10.toFixed(3)} GHz</span><br>siguiente: ${next.tm?'TE/TM':'TE'}<sub>${next.m}${next.n}</sub> a <span>${next.fc.toFixed(3)} GHz</span><br>banda monomodo: <span class="h">${f10.toFixed(2)}–${next.fc.toFixed(2)} GHz</span><br>a ${S.f.toFixed(2)} GHz se propagan <span class="h">${prop.reduce((s,md)=>s+(md.tm?2:1),0)}</span> modo(s): ${prop.slice(0,6).map(md=>(md.tm?'TE/TM':'TE')+'<sub>'+md.m+md.n+'</sub>').join(', ')||'ninguno'}`);
    ft.set(TX`f_{c,10}=\frac{c}{2a\sqrt{\varepsilon_r}}=${tnz(f10,3)}\ \text{GHz}`,TX`\text{monomodo: }${tnz(f10,2)}\lt f\lt${tnz(next.fc,2)}\ \text{GHz}`);
  }};
}});

// ---------- atenuación en la guía
mod({id:'atenuacion_guia',tema:3,sec:'§2.3',title:'Atenuación en la guía frente al coaxial',is3d:false,
short:'Pérdidas en las paredes y en el dieléctrico del modo TE₁₀ en función de la frecuencia, y por qué a microondas se prefiere la guía al cable coaxial.',
theory:TX`<p>Las pérdidas pueden venir del dieléctrico de relleno o de los conductores. Las del <b>dieléctrico</b> se obtienen directamente de la constante de propagación con \(\varepsilon=\varepsilon'(1-j\tan\delta)\):</p>
<div class="eq">\[ \gamma=\sqrt{k_c^2-k^2(1-j\tan\delta)}\approx j\beta+\frac{k^2\tan\delta}{2\beta}\ \Rightarrow\ \alpha_d=\frac{k^2\tan\delta}{2\beta}\ \text{Np/m} \]</div>
<p>Para una onda TEM (\(\beta=k\)) se recupera \(\alpha_d=\frac k2\tan\delta\), la del bloque 2. Las de los <b>conductores</b> dependen de la forma del modo y se calculan con el método de la perturbación, \(\alpha_c=P_{loss}/2P_0\). Para el TE₁₀ la potencia transmitida y las pérdidas en las cuatro paredes (con resistencia superficial \(R_s=\sqrt{\omega\mu_0/2\sigma}\)) son</p>
<div class="eq">\[ P_{10}=\frac{\omega\mu a^3|A_{10}|^2b\,\beta}{4\pi^2},\qquad P_{lc}=R_s|A_{10}|^2\left(b+\frac a2+\frac{\beta^2a^3}{2\pi^2}\right) \]</div>
<div class="eq">\[ \alpha_c=\frac{R_s}{a^3b\,\beta k\eta}\left(2b\pi^2+a^3k^2\right)\ \text{Np/m} \]</div>
<p>Cerca del corte \(\beta\to0\) y la atenuación se dispara (la energía rebota muchas veces en las paredes); lejos del corte vuelve a crecer como \(\sqrt f\), por \(R_s\). El mínimo está dentro de la banda recomendada. Comparada con un coaxial a la misma frecuencia, la guía tiene pérdidas mucho menores y soporta mucha más potencia, porque no tiene un conductor interior delgado ni necesita dieléctrico. En guía circular, el modo TE₀₁ tiene la peculiaridad de que sus pérdidas <i>disminuyen</i> al aumentar la frecuencia.</p>`,
observe:['Junto al corte la atenuación crece sin límite.','En la banda X (WR-90 a 10 GHz) las paredes de cobre dan unos 0.11 dB/m; un coaxial RG-58 a la misma frecuencia pierde decenas de veces más.','Rellenar la guía de dieléctrico baja su frecuencia de corte, pero añade pérdidas.'],
mount({stage,panel}){
  const S={a:22.86,b:10.16,er:1,td:0,sig:5.8e7,f:10};
  const pa=new Plot2D(stage,{height:'270px',x:[5,20],y:[0,1],xt:'num',xl:'f (GHz)',title:'Atenuación TE₁₀ en dB/m: conductores (azul), dieléctrico (naranja), total (turquesa) y coaxial RG-58 / 10 (gris)'});
  const ft=FTCard(stage,'Atenuación del TE₁₀');
  let sec=Sec(panel,'Guía');
  const sa=Slider(sec,{label:'Anchura a',min:5,max:80,step:0.01,value:S.a,fmt:v=>v.toFixed(2)+' mm',on:v=>S.a=Math.max(v,S.b+0.1)});
  const sb=Slider(sec,{label:'Altura b',min:2,max:40,step:0.01,value:S.b,fmt:v=>v.toFixed(2)+' mm',on:v=>S.b=Math.min(v,S.a-0.1)});
  Btns(sec,WRS.map(([n,a,b])=>[n,()=>{S.a=a;S.b=b;sa.set(a);sb.set(b);}]));
  sec=Sec(panel,'Materiales');
  Seg(sec,{opts:[['5.8e7','cobre'],['4.1e7','oro'],['3.5e7','aluminio'],['1.4e7','latón']],value:'5.8e7',on:v=>S.sig=+v});
  Slider(sec,{label:'εr del relleno',min:1,max:4,step:0.01,value:1,fmt:v=>v.toFixed(2),on:v=>S.er=v});
  Slider(sec,{label:'tan δ del relleno',min:0,max:0.005,step:0.0001,value:0,fmt:v=>v.toFixed(4),on:v=>S.td=v});
  Slider(sec,{label:'Frecuencia',min:1,max:60,step:0.01,value:S.f,fmt:v=>v.toFixed(2)+' GHz',on:v=>S.f=v});
  const rd=Read(sec);
  const att=(f)=>{const a=S.a*1e-3,b=S.b*1e-3,w=TAU*f*1e9,k=w*Math.sqrt(S.er)/C0,kc=PI/a;if(k<=kc)return null;const be=Math.sqrt(k*k-kc*kc),eta=ETA0/Math.sqrt(S.er),Rs=Math.sqrt(w*MU0/(2*S.sig));
    const ac=Rs/(a**3*b*be*k*eta)*(2*b*PI*PI+a**3*k*k),ad=k*k*S.td/(2*be);return {ac:8.686*ac,ad:8.686*ad};};
  const coax=f=>{const w=TAU*f*1e9,a=0.45e-3,b=1.47e-3,er=2.25,Rs=Math.sqrt(w*MU0/(2*5.8e7)),eta=ETA0/1.5,k=w*1.5/C0;return 8.686*(Rs/(2*eta*Math.log(b/a))*(1/a+1/b)+k*2e-4/2);};
  return {frame(){
    const fc=fcRect(1,0,S.a*1e-3,S.b*1e-3,S.er)/1e9,f0=fc*0.85,f1=fc*3;pa.o.x=[f0,f1];
    const pts=[];for(let f=fc*1.01;f<=f1;f+=(f1-fc)/400){const r=att(f);if(r)pts.push([f,r.ac,r.ad]);}
    const ymax=Math.max(0.05,...pts.filter(p=>p[0]>1.2*fc).map(p=>p[1]+p[2]))*2;pa.o.y=[0,ymax];pa.begin();
    pa.band(1.25*fc,1.9*fc,alpha(COL.c3,.08));pa.vline(fc,alpha(COL.ink,.5),[3,3]);
    pa.curve(pts.map(p=>[p[0],p[1]]),COL.re,2);if(S.td>0)pa.curve(pts.map(p=>[p[0],p[2]]),COL.im,2);pa.curve(pts.map(p=>[p[0],p[1]+p[2]]),COL.hl,2.4);
    const cq=[];for(let f=f0;f<=f1;f+=(f1-f0)/200)cq.push([f,coax(f)/10]);pa.curve(cq,alpha(COL.mu,.8),1.6,[6,4]);
    pa.vline(S.f,COL.ink,[4,3]);const r=att(S.f);if(r)pa.dot(S.f,r.ac+r.ad,COL.hl,5);
    let best=null;for(const p of pts){if(!best||p[1]+p[2]<best[1]+best[2])best=p;}
    rd.set(`f<sub>c,10</sub> = <span>${fc.toFixed(3)} GHz</span><br>${r?`a ${S.f.toFixed(2)} GHz: α<sub>c</sub> = <span class="h">${r.ac.toFixed(4)} dB/m</span>, α<sub>d</sub> = <span>${r.ad.toFixed(4)} dB/m</span><br>coaxial RG-58: <span>${coax(S.f).toFixed(2)} dB/m</span> (${(coax(S.f)/(r.ac+r.ad)).toFixed(0)} veces más)`:'<span class="h">por debajo del corte: no hay propagación</span>'}<br>mínimo de la guía: <span>${best?(best[1]+best[2]).toFixed(4)+' dB/m a '+best[0].toFixed(2)+' GHz':'—'}</span>`);
    ft.set(TX`\alpha_c=\frac{R_s}{a^3b\beta k\eta}\left(2b\pi^2+a^3k^2\right)`,r?TX`\alpha=${tnz(r.ac+r.ad,4)}\ \text{dB/m}`:TX`f\lt f_c`);
  }};
}});

// ---------- guía circular
const CMODES=[['TE11','TE',1,1.841],['TM01','TM',0,2.405],['TE21','TE',2,3.054],['TE01','TE',0,3.832],['TM11','TM',1,3.832],['TE31','TE',3,4.201],['TM21','TM',2,5.135],['TE12','TE',1,5.331]];
mod({id:'circular',tema:3,sec:'§3.1',title:'Guía circular: modos de Bessel en 3D',is3d:true,
short:'Un tubo metálico de sección circular: los modos TE y TM con funciones de Bessel, el dominante TE₁₁ y el de bajas pérdidas TE₀₁.',
theory:TX`<p>En un tubo de radio \(a\) el análisis es el mismo que en la guía rectangular, en coordenadas cilíndricas \((\rho,\phi,z)\). La componente longitudinal cumple</p>
<div class="eq">\[ \left(\frac{\partial^2}{\partial\rho^2}+\frac1\rho\frac{\partial}{\partial\rho}+\frac{1}{\rho^2}\frac{\partial^2}{\partial\phi^2}+k_c^2\right)h_z(\rho,\phi)=0 \]</div>
<p>Separando variables, \(h_z=R(\rho)F(\phi)\): \(F=A\sin n\phi+B\cos n\phi\) con \(n\) entero (periodicidad), y \(R\) cumple la <b>ecuación de Bessel</b>, cuya solución finita en el eje es \(J_n(k_c\rho)\) (se descarta \(Y_n\), que diverge en \(\rho=0\)).</p>
<h2>2.4.1 Modos TE</h2>
<p>\(H_z=(A\sin n\phi+B\cos n\phi)J_n(k_c\rho)e^{-j\beta z}\). La componente tangencial \(E_\phi\propto J_n'(k_c\rho)\) debe anularse en la pared: \(J_n'(k_ca)=0\), así que \(k_c=p'_{nm}/a\), con \(p'_{nm}\) la \(m\)-ésima raíz de \(J_n'\).</p>
<h2>2.4.2 Modos TM</h2>
<p>\(E_z=(A\sin n\phi+B\cos n\phi)J_n(k_c\rho)e^{-j\beta z}\), que se anula en la pared si \(J_n(k_ca)=0\): \(k_c=p_{nm}/a\).</p>
<div class="eq">\[ f_{c,nm}=\frac{p_{nm}\ \text{o}\ p'_{nm}}{2\pi a\sqrt{\mu\varepsilon}},\qquad \beta_{nm}=\sqrt{k^2-k_c^2} \]</div>
<table class="tb"><tr><th>\(n\)</th><th>\(p'_{n1}\)</th><th>\(p'_{n2}\)</th><th>\(p_{n1}\)</th><th>\(p_{n2}\)</th></tr>
<tr><td>0</td><td>3.832</td><td>7.016</td><td>2.405</td><td>5.520</td></tr><tr><td>1</td><td>1.841</td><td>5.331</td><td>3.832</td><td>7.016</td></tr><tr><td>2</td><td>3.054</td><td>6.706</td><td>5.135</td><td>8.417</td></tr></table>
<p>El modo dominante es el <b>TE₁₁</b> (\(p'_{11}=1.841\)), parecido al TE₁₀ de la guía rectangular. El primer TM es el TM₀₁ (2.405), cuyo corte es superior al del TE₁₁. El <b>TE₀₁</b> tiene simetría circular y unas pérdidas en las paredes que bajan con la frecuencia; se usa en enlaces de muy baja atenuación y en cavidades de alta \(Q\).</p>`,
observe:['TE₁₁: el campo eléctrico cruza el tubo de lado a lado, como en el TE₁₀ rectangular.','TM₀₁: E radial y longitudinal, H en circunferencias; tiene simetría de revolución.','TE₀₁: E forma circunferencias que no tocan la pared.'],
mount({stage,panel}){
  const S={mi:0,a:10,er:1,f:10e9,t:0,show:'E',map:true};
  const st=new Stage3D(stage,{scale:0.95,views:{'3d':['3D',-0.65,-0.35,1],front:['Sección',-PI/2,0,0],side:['De lado',0,0,0]},label:'Modo en una guía circular'});
  const ft=FTCard(stage,'Modo de la guía circular');
  let sec=Sec(panel,'Modo');
  Seg(sec,{opts:CMODES.map((m,i)=>[String(i),m[0].slice(0,2)+m[0].slice(2).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d])]),value:'0',on:v=>S.mi=+v});
  sec=Sec(panel,'Guía y frecuencia');
  Slider(sec,{label:'Radio a',min:3,max:30,step:0.01,value:S.a,fmt:v=>v.toFixed(2)+' mm',on:v=>S.a=v});
  Slider(sec,{label:'εr del relleno',min:1,max:4,step:0.01,value:1,fmt:v=>v.toFixed(2),on:v=>S.er=v});
  Slider(sec,{label:'Frecuencia',min:2,max:40,step:0.01,value:10,fmt:v=>v.toFixed(2)+' GHz',on:v=>S.f=v*1e9});
  Seg(sec,{opts:[['E','solo E'],['H','solo H'],['ambos','E y H']],value:S.show,on:v=>S.show=v});
  Check(sec,' Mapa de color de |E|',true,v=>S.map=v);
  const pl=Player(sec,{label:'▶ Propagar'});pl.set(true);
  const pill=Pill(sec),rd=Read(sec);Legend(sec,[['--re','campo E'],['--im','campo H']]);
  // caché de Bessel por modo
  let cache={key:''};
  return {frame(dt){
    if(pl.playing)S.t+=dt*TAU*0.35;
    const [name,type,n,p]=CMODES[S.mi],a=S.a*1e-3,kc=p/a,k=TAU*S.f*Math.sqrt(S.er)/C0,prop=k>kc;
    const be=prop?Math.sqrt(k*k-kc*kc):0,al=prop?0:Math.sqrt(kc*kc-k*k),gn=prop?[0,be/kc]:[al/kc,0],gs=1/Math.max(1,cx.abs(gn));
    const lg=prop?TAU/be:Infinity,Lp=prop?2*lg:Math.max(4*a,3/al);
    const radii=[0.2,0.45,0.7,0.92],NA=12;const key=S.mi;
    if(cache.key!==key){cache={key,v:radii.map(r=>{const x=p*r;return {J:besselJ(n,x),Jp:besselJp(n,x),Jx:n===0?0:besselJ(n,x)/Math.max(x,1e-4)};})};
      let mx=0;for(const c of cache.v)mx=Math.max(mx,Math.abs(c.J),Math.abs(c.Jp),Math.abs(n*c.Jx));cache.mx=mx||1;}
    st.begin(dt);const R=0.95,X0=-2.5,X1=2.5;
    const ring=(x)=>{const q=[];for(let i=0;i<=48;i++){const t=TAU*i/48;q.push([x,R*Math.sin(t),R*Math.cos(t)]);}return q;};
    st.shell(X0,X1,R,R+.06,MAT.alu,{metal:1,a0:.98*PI,a1:2.5*PI,n:40});st.shell(X0,X1,R,R+.012,MAT.alu,{metal:1,a:.14,a0:.5*PI,a1:.98*PI,outer:true});st.shell(X1,X1+.09,R+.06,R+.26,MAT.alu,{metal:1});
    if(S.map){const mk=S.mi;if(cache.mk!==mk){const NR=10;cache.mk=mk;cache.g=[];for(let j=0;j<=NR;j++){const x=Math.max(1e-3,p*j/NR);cache.g.push([n===0?0:n*besselJ(n,x)/x,besselJp(n,x),besselJ(n,x)]);}cache.gm=Math.max(...cache.g.map(q=>type==='TE'?Math.hypot(q[0],q[1]):Math.abs(q[2])));}
      const slice=(xw,zp)=>{const zf=prop?[Math.cos(be*zp),-Math.sin(be*zp)]:[Math.exp(-al*zp),0],ti=instC([0,1],S.t,zf),tr_=instC([1,0],S.t,zf);st.surf(36,10,(u,v)=>{const t=TAU*u,g=cache.g[Math.round(v*10)],cn=Math.cos(n*t),sn=Math.sin(n*t);const m=type==='TE'?Math.hypot(g[0]*sn,g[1]*cn)*ti:g[2]*cn*tr_;return [[xw,R*v*Math.sin(t),R*v*Math.cos(t)],fieldCol(m/cache.gm,.88,.04)];});};
      for(const q of [0,.25,.5,.75])slice(X0+(X1-X0)*q,Lp*q);}
    const nz=14,sc=0.22/cache.mx;
    for(let iz=0;iz<nz;iz++){const zp=Lp*(iz+0.5)/nz,zf=prop?[Math.cos(be*zp),-Math.sin(be*zp)]:[Math.exp(-al*zp),0],xw=X0+(X1-X0)*zp/Lp;
      radii.forEach((r,ir)=>{const c=cache.v[ir];const nA=Math.max(4,Math.round(NA*r+2));for(let ia=0;ia<nA;ia++){const ph=TAU*ia/nA,cn=Math.cos(n*ph),sn=Math.sin(n*ph);let Er,Ep,Ez,Hr,Hp,Hz;
        if(type==='TE'){Ez=[0,0];Er=[0,n*c.Jx*sn];Ep=[0,c.Jp*cn];Hz=[c.J*cn*gs,0];Hr=cx.sc(gn,-c.Jp*cn*gs);Hp=cx.sc(gn,n*c.Jx*sn*gs);}
        else{Hz=[0,0];Hr=[0,-n*c.Jx*sn];Hp=[0,-c.Jp*cn];Ez=[c.J*cn*gs,0];Er=cx.sc(gn,-c.Jp*cn*gs);Ep=cx.sc(gn,n*c.Jx*sn*gs);}
        const I=q=>instC(q,S.t,zf);const tc=Math.cos(ph),ts=Math.sin(ph);
        const vec=(r_,p_,z_)=>{const vr=I(r_),vp=I(p_),vz=I(z_);const vx=vr*tc-vp*ts,vy=vr*ts+vp*tc;return [vz,vy,vx];};
        const P=[xw,r*R*ts,r*R*tc];
        if(S.show!=='H'){const e=vec(Er,Ep,Ez),m=v3.len(e)/cache.mx;if(m>0.05)arrow3(st,P,v3.add(P,v3.mul(e,sc)),alpha(COL.re,.35+0.65*Math.min(1,m)),1.8,8);}
        if(S.show!=='E'){const h=vec(Hr,Hp,Hz),m=v3.len(h)/cache.mx;if(m>0.05)arrow3(st,P,v3.add(P,v3.mul(h,sc)),alpha(COL.im,.35+0.65*Math.min(1,m)),1.7,8);}}});}
    const fc=C0*p/(TAU*a*Math.sqrt(S.er)),eta=ETA0/Math.sqrt(S.er),Z=type==='TE'?eta*k/be:eta*be/k;
    const fc11=C0*1.841/(TAU*a*Math.sqrt(S.er)),fc01=C0*2.405/(TAU*a*Math.sqrt(S.er));
    pill.set(prop?'ok':'no',prop?'Modo propagándose':'Modo en corte');
    rd.set(`${type}<sub>${name.slice(2)}</sub>: f<sub>c</sub> = <span class="h">${(fc/1e9).toFixed(3)} GHz</span><br>${prop?`λ<sub>g</sub> = <span>${fu(lg,'m')}</span> · Z = <span class="h">${Z.toFixed(1)} Ω</span>`:`α = <span class="h">${(8.686*al).toFixed(1)} dB/m</span>`}<br>banda monomodo (TE<sub>11</sub>): <span>${(fc11/1e9).toFixed(2)}–${(fc01/1e9).toFixed(2)} GHz</span>`);
    ft.set(TX`f_c=\frac{${type==='TE'?"p'":'p'}_{${name.slice(2)}}\,c}{2\pi a\sqrt{\varepsilon_r}}=\frac{${p}\cdot c}{2\pi\cdot${tnz(S.a,2)}\ \text{mm}}=${tnz(fc/1e9,3)}\ \text{GHz}`,prop?TX`\beta=${tnz(be,2)}\ \text{rad/m},\ \lambda_g=${tsci(lg,3)}\ \text{m}`:TX`\alpha=${tnz(al,2)}\ \text{Np/m}`);
  }};
}});

// ================= BLOQUE 3 · CARTA DE SMITH · laboratorios =================
const zToG=z=>{if(!isFinite(z[0])||Math.abs(z[0])>1e8)return [1,0];return cx.div(cx.sub(z,[1,0]),cx.add(z,[1,0]));};
const gToZ=g=>{const d=cx.sub([1,0],g);if(cx.abs(d)<1e-9)return [Infinity,0];return cx.div(cx.add([1,0],g),d);};
const SMITH_R=[0.2,0.5,1,2,5],SMITH_X=[0.2,0.5,1,2,5];
// rejilla de la carta de Smith sobre un Plot2D con ejes iguales
function smithGrid(p,{adm=false,scale=true,labels=true}={}){
  const x=p.ctx,R=p.X(1)-p.X(0),c0=p.X(0),c1=p.Y(0);
  const circle=(gx,gy,r,col,w=1,dash)=>{x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash||[]);x.beginPath();x.arc(c0+R*gx,c1-R*gy,R*r,0,TAU);x.stroke();x.setLineDash([]);};
  x.save();x.beginPath();x.arc(c0,c1,R,0,TAU);x.clip();
  x.fillStyle=alpha(COL.acc,.035);x.fillRect(c0-R,c1-R,2*R,2*R);
  const grid=(sg,col,dash)=>{for(const r of SMITH_R)circle(sg*r/(1+r),0,1/(1+r),col,1,dash);for(const v of SMITH_X){circle(sg*1,1/v,1/v,col,1,dash);circle(sg*1,-1/v,1/v,col,1,dash);}
    x.strokeStyle=col;x.setLineDash(dash||[]);x.beginPath();x.moveTo(c0-R,c1);x.lineTo(c0+R,c1);x.stroke();x.setLineDash([]);};
  grid(1,alpha(COL.ink,.28));if(adm)grid(-1,alpha(COL.im,.45),[4,3]);
  x.restore();circle(0,0,1,COL.ink,1.6);
  if(labels){x.font='500 10.5px -apple-system, "Segoe UI", system-ui, sans-serif';x.fillStyle=alpha(COL.ink,.7);x.textAlign='center';
    for(const r of [0,...SMITH_R]){const g=(r-1)/(r+1);x.fillText(String(r),c0+R*g+ (r===0?8:0),c1-6);}
    for(const v of SMITH_X)for(const s of [1,-1]){const z=[0,s*v],g=zToG(z);x.fillText((s>0?'+':'−')+'j'+v,c0+R*g[0]*1.09,c1-R*g[1]*1.09+3);}
    x.fillText('∞',c0+R+9,c1+3);}
  if(scale){x.strokeStyle=alpha(COL.ink,.6);x.lineWidth=1;x.font='9px ui-monospace, "SF Mono", Menlo, monospace';x.fillStyle=alpha(COL.mu,.95);
    for(let k=0;k<50;k++){const w=k/100,th=PI-4*PI*w,big=k%5===0,r1=1.0,r2=big?1.045:1.025;x.beginPath();x.moveTo(c0+R*r1*Math.cos(th),c1-R*r1*Math.sin(th));x.lineTo(c0+R*r2*Math.cos(th),c1-R*r2*Math.sin(th));x.stroke();
      if(big&&k%10===0&&k){x.fillText(w.toFixed(2)+'λ',c0+R*1.15*Math.cos(th),c1-R*1.15*Math.sin(th)+3);}}}
}
const sDot=(p,g,col,r=6,ring)=>{if(ring)p.ring(g[0],g[1],col,r,2);else p.dot(g[0],g[1],col,r);};
const sArc=(p,g0,ang,col,w=2.6,dash)=>{const q=[];const n=Math.max(2,Math.ceil(Math.abs(ang)/0.03));for(let i=0;i<=n;i++){const a=-ang*i/n;q.push(cx.mul(g0,[Math.cos(a),Math.sin(a)]));}p.curve(q,col,w,dash);};
const wtg=g=>{const th=cx.arg(g);let w=(PI-th)/(4*PI);w=((w%0.5)+0.5)%0.5;return w;};
function smithDrag(p,on){const ev=e=>{const b=p.cv.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top;const gx=p.xr[0]+(px-p.l)/p.pw*(p.xr[1]-p.xr[0]),gy=p.yr[1]-(py-p.t)/p.ph*(p.yr[1]-p.yr[0]);let g=[gx,gy];const m=cx.abs(g);if(m>0.995)g=cx.sc(g,0.995/m);on(g);};
  let down=false;p.cv.style.cursor='crosshair';p.cv.style.touchAction='none';p.cv.addEventListener('pointerdown',e=>{down=true;p.cv.setPointerCapture(e.pointerId);ev(e);});p.cv.addEventListener('pointermove',e=>{if(down)ev(e);});p.cv.addEventListener('pointerup',()=>down=false);p.cv.addEventListener('pointercancel',()=>down=false);}

// ---------- construcción: del plano z al plano Γ
mod({id:'smithmorph',tema:3,sec:'§4.2',title:'Cómo se construye la carta: del plano Z al círculo',is3d:false,
short:'Animación de la transformación bilineal Γ = (z − 1)/(z + 1): las rectas de resistencia y reactancia constantes del plano de impedancias se curvan en las circunferencias de la carta.',
theory:TX`<p>En el plano de impedancias normalizadas \(z=r+jx\), las cargas pasivas ocupan todo el semiplano derecho \(r\ge0\), que es infinito. Las rectas verticales son de resistencia constante y las horizontales, de reactancia constante.</p>
<p>La transformación \(\Gamma=\frac{z-1}{z+1}\) es <b>bilineal</b> (de Möbius): convierte rectas y circunferencias en rectas o circunferencias y conserva los ángulos (es conforme). Por eso:</p>
<ul><li>el eje imaginario \(r=0\) se convierte en la circunferencia unidad \(|\Gamma|=1\);</li>
<li>cada recta \(r=\) cte, en una circunferencia de centro \(\frac{r}{1+r}\) y radio \(\frac{1}{1+r}\);</li>
<li>cada recta \(x=\) cte, en un arco de centro \((1,1/x)\) y radio \(1/|x|\);</li>
<li>el punto del infinito, en \(\Gamma=1\), donde se tocan todas las curvas;</li>
<li>\(z=1\) (la impedancia de referencia), en el centro.</li></ul>
<p>Las curvas siguen cortándose en ángulo recto, como en el plano \(z\). Todo el semiplano derecho, infinito, queda dentro de un círculo de radio 1: esta es la ventaja que hace práctica la carta.</p>`,
observe:['La recta r = 1 pasa a ser la circunferencia que pasa por el centro de la carta.','Todas las rectas se juntan en el infinito, que acaba en el punto Γ = 1 (circuito abierto).','La recta x = 0 (cargas resistivas) se queda como el eje horizontal.'],
mount({stage,panel}){
  const S={t:0,R:2,X:1};
  const p=new Plot2D(stage,{height:'min(62vh,520px)',x:[-1.25,1.25],y:[-1.25,1.25],xt:'num',xl:'',title:'',equal:true});p.wrap.style.maxWidth='620px';p.wrap.style.margin='0 auto 12px';
  const ft=FTCard(stage,'Transformación bilineal');
  let sec=Sec(panel,'Transformación');
  const sT=Slider(sec,{label:'Del plano Z (0) a la carta (1)',min:0,max:1,step:0.001,value:0,fmt:v=>v.toFixed(2),on:v=>S.t=v});
  const pl=Player(sec,{label:'▶ Transformar'});pl.set(true);
  sec=Sec(panel,'Una carga');
  Slider(sec,{label:'r',min:0,max:5,step:0.01,value:S.R,fmt:v=>v.toFixed(2),on:v=>S.R=v});
  Slider(sec,{label:'x',min:-4,max:4,step:0.01,value:S.X,fmt:v=>v.toFixed(2),on:v=>S.X=v});
  const rd=Read(sec);Legend(sec,[['--re','r constante'],['--im','x constante'],['--hl','la carga elegida']]);
  const D=z=>[(z[0]-2.5)/2.6,z[1]/2.6];// plano z visible: r ∈ [−0.1, 5], x ∈ [−3.2, 3.2]
  return {frame(dt){
    if(pl.playing){pingpong(S,'t',0,1,0.22,dt);sT.set(S.t);}
    const s=S.t*S.t*(3-2*S.t);const M=z=>{const a=D(z);if(!isFinite(z[0])||Math.abs(z[0])>1e6||Math.abs(z[1])>1e6)return s>0.999?[1,0]:null;const g=zToG(z);return [(1-s)*a[0]+s*g[0],(1-s)*a[1]+s*g[1]];};
    p.o.title=s<0.02?'Plano de impedancias z = r + jx (semiplano r ≥ 0)':s>0.98?'Plano Γ: la carta de Smith':'Transformando: Γ = (z − 1)/(z + 1)';p.begin();const x=p.ctx;
    if(s>0.02){x.strokeStyle=alpha(COL.ink,.3*s);x.lineWidth=1.2;x.beginPath();x.arc(p.X(0),p.Y(0),p.X(1)-p.X(0),0,TAU);x.stroke();}
    const T=u=>Math.tan(u);// parámetro denso cerca de 0
    for(const r of [0,0.2,0.5,1,2,3,5]){const q=[];for(let u=-1.55;u<=1.55;u+=0.004){const v=M([r,4*T(u)]);q.push(v);}p.curve(q.filter(Boolean),r===1?COL.re:alpha(COL.re,.6),r===1?2.2:1.4);}
    for(const xv of [-3,-2,-1,-0.5,-0.2,0,0.2,0.5,1,2,3]){const q=[];for(let u=0;u<=1.56;u+=0.003){const v=M([4*T(u),xv]);if(v)q.push(v);}p.curve(q,xv===0?COL.ink:alpha(COL.im,.6),xv===0?1.8:1.4);}
    const pts=[[[0,0],'corto'],[[1,0],'z = 1'],[[0,1],'+j'],[[0,-1],'−j']];for(const [z,l] of pts){const v=M(z);p.dot(v[0],v[1],COL.ink,4);p.label(v[0]+0.04,v[1]+0.06,l,COL.ink);}
    if(s>0.9){p.dot(1,0,COL.ink,4);p.label(1.03,0.06,'∞',COL.ink);}
    const v=M([S.R,S.X]);if(v){p.dot(v[0],v[1],COL.hl,7);p.label(v[0]+0.05,v[1]-0.08,'z = '+S.R.toFixed(2)+(S.X<0?' − j':' + j')+Math.abs(S.X).toFixed(2),COL.ink);}
    const g=zToG([S.R,S.X]);
    rd.set(`z = <span>${S.R.toFixed(2)} ${S.X<0?'−':'+'} j${Math.abs(S.X).toFixed(2)}</span><br>Γ = <span class="h">${cxP(g,3)}</span><br>circunferencia r: centro ${(S.R/(1+S.R)).toFixed(3)}, radio ${(1/(1+S.R)).toFixed(3)}`);
    ft.set(TX`\Gamma=\frac{z-1}{z+1}=\frac{${cxT([S.R,S.X],2)}-1}{${cxT([S.R,S.X],2)}+1}`,TX`\Gamma=${cxT(g,3)}=${tnz(cx.abs(g),3)}\,e^{j${tnz(cx.arg(g)*180/PI,1)}^\circ}`);
  }};
}});

// ---------- la carta de Smith interactiva
mod({id:'smithcarta',tema:3,sec:'§4.3',title:'Carta de Smith interactiva',is3d:false,
short:'Coloca una carga arrastrando sobre la carta, desplázate hacia el generador y lee Γ, la ROE, la impedancia y la admitancia de entrada. Todo el bloque 2 en un dibujo.',
theory:TX`<p>Esta carta es una calculadora gráfica de líneas sin pérdidas. Cada operación del bloque 2 tiene su gesto:</p>
<table class="tb"><tr><th>Operación (bloque 2)</th><th>En la carta</th></tr>
<tr><td>\(z_L=Z_L/Z_0\)</td><td>situar el punto en el cruce de su circunferencia \(r\) y su arco \(x\)</td></tr>
<tr><td>\(\Gamma_L=\frac{z_L-1}{z_L+1}\)</td><td>vector desde el centro: módulo = distancia, fase = ángulo</td></tr>
<tr><td>\(\Gamma_{in}=\Gamma_Le^{-j2\beta d}\)</td><td>girar en sentido horario un ángulo \(4\pi d/\lambda\) (escala exterior)</td></tr>
<tr><td>\(Z_{in}(d)\)</td><td>leer \(r\) y \(x\) del punto girado</td></tr>
<tr><td>\(S=\frac{1+|\Gamma|}{1-|\Gamma|}\)</td><td>valor de \(r\) donde la circunferencia de \(|\Gamma|\) corta el eje real a la derecha</td></tr>
<tr><td>máximo / mínimo de tensión</td><td>cortes con el semieje real derecho / izquierdo</td></tr>
<tr><td>\(y=1/z\)</td><td>punto diametralmente opuesto (giro de \(\lambda/4\))</td></tr>
<tr><td>\(Z_{in}(\lambda/2)=Z_L\)</td><td>una vuelta completa</td></tr>
<tr><td>stub en corto o en abierto</td><td>recorrer el borde (\(|\Gamma|=1\), reactancia pura)</td></tr></table>
<p>La escala del borde, en «longitudes de onda hacia el generador», empieza en el cortocircuito (\(\Gamma=-1\)) y da una vuelta cada \(0.5\lambda\). Para saber cuánto hay que desplazarse entre dos puntos basta restar sus lecturas en esa escala. La onda estacionaria de la gráfica inferior es la del bloque 2: el punto de la carta recorre la circunferencia mientras \(|V|\) sube y baja.</p>`,
observe:['Arrastra el punto: en el centro no hay onda estacionaria; en el borde, la estacionaria es pura.','Al girar hacia el generador el punto corta el eje real a la derecha justo donde |V| es máximo.','El punto de la admitancia (naranja) está siempre en el lado opuesto: un cuarto de onda más allá.'],
mount({stage,panel}){
  const S={Z0:50,R:100,X:50,d:0,adm:false};
  const p=new Plot2D(stage,{height:'min(64vh,560px)',x:[-1.25,1.25],y:[-1.25,1.25],xt:'num',xl:'',title:'',equal:true});p.wrap.style.maxWidth='640px';p.wrap.style.margin='0 auto 12px';
  const pv=new Plot2D(stage,{height:'170px',x:[0,0.5],y:[0,2.1],xt:'num',xl:'d / λ (hacia el generador)',title:'|V(d)| / |V₀⁺| a lo largo de la línea, con la posición actual'});
  const ft=FTCard(stage,'Lectura de la carta');
  let sec=Sec(panel,'Carga (arrastra sobre la carta)');
  const sZ=Slider(sec,{label:'Z₀',min:25,max:150,step:1,value:S.Z0,fmt:v=>v+' Ω',on:v=>S.Z0=v});
  const sR=Slider(sec,{label:'R carga',min:0,max:500,step:0.5,value:S.R,fmt:v=>v+' Ω',on:v=>S.R=v});
  const sX=Slider(sec,{label:'X carga',min:-300,max:300,step:0.5,value:S.X,fmt:v=>v+' Ω',on:v=>S.X=v});
  Btns(sec,[['Adaptada',()=>set(S.Z0,0)],['Corto',()=>set(0,0)],['25 Ω',()=>set(25,0)],['100 + j50',()=>set(100,50)],['30 − j40',()=>set(30,-40)],['Bobina j50',()=>set(0,50)]]);
  sec=Sec(panel,'Desplazamiento');
  const sd=Slider(sec,{label:'Distancia a la carga d',min:0,max:0.5,step:0.001,value:0,fmt:v=>v.toFixed(3)+' λ',on:v=>S.d=v});
  Btns(sec,[['λ/8',()=>{S.d=0.125;sd.set(S.d);}],['λ/4',()=>{S.d=0.25;sd.set(S.d);}],['Al primer máximo',()=>{S.d=dmx;sd.set(S.d);}],['Al primer mínimo',()=>{S.d=dmn;sd.set(S.d);}]]);
  const pl=Player(sec,{label:'▶ Girar hacia el generador'});
  Check(sec,' Mostrar la rejilla de admitancias',false,v=>S.adm=v);
  const rd=Read(sec);Legend(sec,[['--hl','carga y giro'],['--re','punto en d'],['--im','admitancia']]);
  function set(r,x){S.R=r;S.X=x;sR.set(r);sX.set(x);}
  smithDrag(p,g=>{const z=gToZ(g);set(Math.max(0,Math.round(z[0]*S.Z0*2)/2),Math.round(z[1]*S.Z0*2)/2);});
  let dmx=0,dmn=0.25;
  return {frame(dt){
    if(pl.playing){S.d=(S.d+dt*0.05)%0.5;sd.set(S.d);}
    const zL=[S.R/S.Z0,S.X/S.Z0],G=zToG(zL),aG=cx.abs(G),Gd=gShift(G,TAU*S.d),zd=gToZ(Gd),yd=gToZ(cx.sc(Gd,-1)),Sw=aG<0.9999?(1+aG)/(1-aG):Infinity;
    const th=cx.arg(G);dmx=((th/(4*PI))%0.5+0.5)%0.5;dmn=(dmx+0.25)%0.5;
    p.begin();smithGrid(p,{adm:S.adm});const x=p.ctx;
    if(aG>1e-3){x.strokeStyle=alpha(COL.hl,.9);x.setLineDash([5,4]);x.lineWidth=1.4;x.beginPath();x.arc(p.X(0),p.Y(0),(p.X(1)-p.X(0))*aG,0,TAU);x.stroke();x.setLineDash([]);
      if(isFinite(Sw)){p.dot(aG,0,COL.ink,4);p.label(aG+0.02,-0.08,'S = '+Sw.toFixed(2),COL.ink);p.dot(-aG,0,COL.ink,4);p.label(-aG-0.02,-0.08,'1/S','right'===''?COL.ink:COL.ink,'right');}}
    sArc(p,G,4*PI*S.d,COL.hl,3);
    x.strokeStyle=alpha(COL.re,.7);x.lineWidth=1.6;x.beginPath();x.moveTo(p.X(0),p.Y(0));x.lineTo(p.X(Gd[0]),p.Y(Gd[1]));x.stroke();
    sDot(p,G,COL.hl,7,true);sDot(p,Gd,COL.re,7);if(S.d>0.002||true){const ya=cx.sc(Gd,-1);sDot(p,ya,COL.im,5);x.strokeStyle=alpha(COL.im,.5);x.setLineDash([3,3]);x.beginPath();x.moveTo(p.X(Gd[0]),p.Y(Gd[1]));x.lineTo(p.X(ya[0]),p.Y(ya[1]));x.stroke();x.setLineDash([]);}
    pv.begin();const q=[];for(let d=0;d<=0.5;d+=0.002){const g=gShift(G,TAU*d);q.push([d,cx.abs(cx.add([1,0],g))]);}pv.fill(q,alpha(COL.re,.08));pv.curve(q,COL.re,2);pv.vline(S.d,COL.ink,[4,3]);pv.dot(S.d,cx.abs(cx.add([1,0],Gd)),COL.re,5);if(aG>1e-3){pv.vline(dmx,alpha(COL.hl,.8),[2,3]);pv.vline(dmn,alpha(COL.im,.6),[2,3]);}
    const Zd=cx.sc(zd,S.Z0),Yd=cx.sc(yd,1000/S.Z0);
    rd.set(`z<sub>L</sub> = <span>${cxS(zL,3)}</span> · Γ<sub>L</sub> = <span class="h">${cxP(G,3)}</span><br>S = <span class="h">${isFinite(Sw)?Sw.toFixed(3):'∞'}</span> · RL = <span>${aG>1e-6?(-20*Math.log10(aG)).toFixed(2)+' dB':'∞'}</span><br>escala de la carga: <span>${wtg(G).toFixed(3)} λ</span> → en d: <span>${wtg(Gd).toFixed(3)} λ</span><br>z<sub>in</sub> = <span>${cxS(zd,3)}</span> → Z<sub>in</sub> = <span class="h">${cxS(Zd,1,'Ω')}</span><br>y<sub>in</sub> = <span>${cxS(yd,3)}</span> → Y<sub>in</sub> = <span>${cxS(Yd,2,'mS')}</span><br>primer máximo de |V| a <span>${dmx.toFixed(3)} λ</span>, mínimo a <span>${dmn.toFixed(3)} λ</span>`);
    ft.set(TX`z_L=${cxT(zL,3)},\quad \Gamma_{in}=\Gamma_Le^{-j4\pi d/\lambda}=${tnz(aG,3)}\,e^{j${tnz(cx.arg(Gd)*180/PI,1)}^\circ}`,TX`z_{in}=\frac{1+\Gamma_{in}}{1-\Gamma_{in}}=${cxT(zd,3)}`);
  }};
}});

// ---------- adaptación con la carta
mod({id:'smithstub',tema:3,sec:'§4.4',title:'Adaptación de impedancias con la carta',is3d:false,
short:'Diseño paso a paso de un stub en paralelo o de un transformador de λ/4 sobre la carta, en una línea coaxial o en una guía de ondas con un iris.',
theory:TX`<p><b>Adaptar</b> es llevar el punto de la carga al centro de la carta con elementos sin pérdidas. Cada elemento tiene un camino propio:</p>
<ul><li>un tramo de línea de \(Z_0\): giro alrededor del centro (\(|\Gamma|\) constante);</li>
<li>una susceptancia en paralelo: desplazamiento sobre una circunferencia de conductancia \(g\) constante (con la carta usada como de admitancias);</li>
<li>un tramo de \(\lambda/4\) de otra impedancia \(Z_1\): un arco que une \(R'\) con \(Z_1^2/R'\) sobre el eje real.</li></ul>
<h2>Stub simple en paralelo</h2>
<ol><li>Se sitúa \(z_L\) y se pasa a admitancia \(y_L\) (punto opuesto), porque los elementos van en paralelo y se suman admitancias.</li>
<li>Se gira hacia el generador hasta cortar la circunferencia \(g=1\): ahí \(y(d)=1+jb\). Hay dos soluciones por cada media vuelta.</li>
<li>Se coloca en ese punto un stub de susceptancia \(-jb\): el punto baja (o sube) por la circunferencia \(g=1\) hasta el centro.</li>
<li>La longitud del stub se lee en el borde: en corto empieza en \(y=\infty\) (\(\Gamma=+1\) en la carta de admitancias); en abierto, en \(y=0\).</li></ol>
<div class="eq">\[ \begin{gathered}\text{stub en corto: }-j\cot\beta l=-jb\ \Rightarrow\ l=\frac{\lambda}{2\pi}\arctan\frac1b\\ \text{en abierto: }j\tan\beta l=-jb\ \Rightarrow\ l=\frac{\lambda}{2\pi}\arctan(-b)\end{gathered} \]</div>
<h2>Transformador de λ/4</h2>
<p>Se gira la carga hasta el eje real (un máximo o un mínimo de tensión, donde \(Z\) es real, \(R'=SZ_0\) o \(Z_0/S\)) y allí se inserta un tramo de \(\lambda/4\) con \(Z_1=\sqrt{Z_0R'}\).</p>
<h2>En una guía de ondas (bloque 3)</h2>
<p>El procedimiento es idéntico normalizando a la impedancia del modo y midiendo las distancias en \(\lambda_g\). En lugar de stubs se usan <b>iris</b> y <b>tornillos</b>: una lámina con una ventana vertical se comporta como una susceptancia inductiva (\(b\lt0\)); una con ventana horizontal, o un tornillo poco introducido, como una capacitiva (\(b\gt0\)).</p>`,
observe:['Las dos soluciones del stub están en lados opuestos de la carta: una necesita una susceptancia capacitiva y otra inductiva.','Si la carga ya está sobre g = 1 (tras convertirla en admitancia), no hace falta desplazarse: solo el stub.','En la guía la misma solución en λ se convierte en milímetros distintos, porque λg es mayor que λ.'],
mount({stage,panel}){
  const S={Z0:50,R:100,X:50,meth:'corto',sol:0,step:3,med:'coax'};
  const p=new Plot2D(stage,{height:'min(64vh,560px)',x:[-1.25,1.25],y:[-1.25,1.25],xt:'num',xl:'',title:'',equal:true});p.wrap.style.maxWidth='640px';p.wrap.style.margin='0 auto 12px';
  const ft=FTCard(stage,'Diseño');
  let sec=Sec(panel,'Carga');
  const sZ=Slider(sec,{label:'Z₀',min:25,max:150,step:1,value:S.Z0,fmt:v=>v+' Ω',on:v=>S.Z0=v});
  const sR=Slider(sec,{label:'R carga',min:1,max:500,step:0.5,value:S.R,fmt:v=>v+' Ω',on:v=>S.R=v});
  const sX=Slider(sec,{label:'X carga',min:-300,max:300,step:0.5,value:S.X,fmt:v=>v+' Ω',on:v=>S.X=v});
  Btns(sec,[['100 + j50',()=>set(100,50)],['20 − j30',()=>set(20,-30)],['Antena 73 + j42',()=>set(73,42.5)],['200 Ω',()=>set(200,0)]]);
  sec=Sec(panel,'Método');
  Seg(sec,{opts:[['corto','stub en corto'],['abierto','stub en abierto'],['l4','transformador λ/4']],value:S.meth,on:v=>S.meth=v});
  Seg(sec,{opts:[['0','solución 1'],['1','solución 2']],value:'0',on:v=>S.sol=+v});
  Seg(sec,{opts:[['coax','coaxial a 1 GHz'],['guia','guía WR-90 a 10 GHz']],value:S.med,on:v=>S.med=v});
  const ss=Slider(sec,{label:'Paso',min:0,max:3,step:0.01,value:3,fmt:v=>['carga','admitancia','desplazamiento','elemento'][Math.min(3,Math.floor(v+0.001))],on:v=>S.step=v});
  const pl=Player(sec,{label:'▶ Paso a paso'});
  const rd=Read(sec);Legend(sec,[['--hl','camino de la adaptación'],['--re','punto actual'],['--im','admitancias']]);
  function set(r,x){S.R=r;S.X=x;sR.set(r);sX.set(x);}
  smithDrag(p,g=>{const z=gToZ(g);set(Math.max(1,Math.round(z[0]*S.Z0*2)/2),Math.round(z[1]*S.Z0*2)/2);});
  return {frame(dt){
    if(pl.playing){S.step+=dt*0.6;if(S.step>3.6)S.step=0;ss.set(Math.min(3,S.step));}
    const st=Math.min(3,S.step),zL=[S.R/S.Z0,S.X/S.Z0],G=zToG(zL);
    p.begin();smithGrid(p,{adm:S.meth!=='l4'});const x=p.ctx;
    const lam=S.med==='coax'?0.3/Math.sqrt(2.25):(()=>{const a=22.86e-3,k=TAU*10e9/C0,be=Math.sqrt(k*k-(PI/a)**2);return TAU/be;})();// λ o λg en metros
    const mm=v=>(v*lam*1000).toFixed(1)+' mm';
    sDot(p,G,COL.hl,7,true);p.label(G[0]+0.05,G[1]+0.06,'zL',COL.ink);
    let txt='',tex1='',tex2='';
    if(S.meth!=='l4'){
      const Gy=cx.sc(G,-1);// admitancia de la carga dibujada sobre la carta
      // soluciones: girar Gy hasta Re(y)=1 → |Γ| e^{jφ} sobre la circunferencia r = 1: Γ = (y−1)/(y+1) con y = 1 + jb
      const aG=cx.abs(G);const sols=[];if(aG<1e-6){sols.push({d:0,b:0});}else{
        // puntos de la circunferencia r=1 con |Γ| = aG: Γ = (jb)/(2+jb) → |Γ|² = b²/(4+b²)
        if(aG<0.9999){const bb=2*aG/Math.sqrt(1-aG*aG);for(const b of [bb,-bb]){const g1=cx.div([0,b],[2,b]);let dang=cx.arg(Gy)-cx.arg(g1);dang=((dang%TAU)+TAU)%TAU;sols.push({d:dang/(4*PI),b,g1});}}}
      sols.sort((u,v)=>u.d-v.d);const so=sols[Math.min(S.sol,sols.length-1)];
      if(st>=1){x.strokeStyle=alpha(COL.im,.6);x.setLineDash([3,3]);x.lineWidth=1.4;x.beginPath();x.moveTo(p.X(G[0]),p.Y(G[1]));const q=Math.min(1,st);x.lineTo(p.X(G[0]+(Gy[0]-G[0])*q),p.Y(G[1]+(Gy[1]-G[1])*q));x.stroke();x.setLineDash([]);if(st>=1){sDot(p,Gy,COL.im,6);p.label(Gy[0]+0.05,Gy[1]-0.07,'yL',COL.ink);}}
      if(so&&st>1){const f=Math.min(1,st-1);sArc(p,Gy,4*PI*so.d*f,COL.hl,3);const gcur=gShift(Gy,TAU*so.d*f);sDot(p,gcur,COL.re,6);
        if(st>2){const f2=Math.min(1,st-2);const yb=[1,so.b*(1-f2)];const gq=[];for(let k=0;k<=40;k++){const bk=so.b*(1-f2*k/40);gq.push(zToG([1,bk]));}p.curve(gq,COL.hl,3);sDot(p,zToG(yb),COL.re,7);}}
      if(so){const b=so.b;let l=S.meth==='corto'?Math.atan(1/(b||1e-9))/TAU:Math.atan(-b)/TAU;l=((l%0.5)+0.5)%0.5;
        txt=`y<sub>L</sub> = <span>${cxS(gToZ(Gy),3)}</span><br>girar d = <span class="h">${so.d.toFixed(4)} ${S.med==='coax'?'λ':'λ<sub>g</sub>'}</span> = ${mm(so.d)} hasta y = <span>1 ${b<0?'−':'+'} j${Math.abs(b).toFixed(3)}</span><br>${S.med==='coax'?`stub en ${S.meth==='corto'?'cortocircuito':'circuito abierto'}: l = <span class="h">${l.toFixed(4)} λ</span> = ${mm(l)}`:`iris ${b>0?'inductivo (susceptancia −j'+b.toFixed(3)+')':'capacitivo o tornillo (susceptancia +j'+Math.abs(b).toFixed(3)+')'}`}<br>(${S.med==='coax'?'λ = 20 cm en coaxial PE a 1 GHz':'λ<sub>g</sub> = '+(lam*1000).toFixed(1)+' mm en WR-90 a 10 GHz, frente a λ = 30 mm'})`;
        tex1=TX`y(d)=1${b<0?'-':'+'}j\,${tnz(Math.abs(b),3)}\ \Rightarrow\ b_{stub}=${b>0?'-':'+'}j\,${tnz(Math.abs(b),3)}`;tex2=S.med==='coax'?TX`d=${tnz(so.d,4)}\lambda,\quad l_{${S.meth==='corto'?'cc':'ca'}}=${tnz(l,4)}\lambda`:TX`d=${tnz(so.d,4)}\lambda_g=${mm(so.d).replace(' mm','\\ \\text{mm}')}`;}
    }else{
      // girar hasta el eje real: máximo (ángulo 0) o mínimo (ángulo π)
      const aG=cx.abs(G),th=cx.arg(G),target=S.sol===0?0:PI;let dang=th-target;dang=((dang%TAU)+TAU)%TAU;const d=dang/(4*PI);
      const Rp=S.sol===0?(1+aG)/(1-aG):(1-aG)/(1+aG),Z1=Math.sqrt(Rp);// normalizados a Z0
      if(st>1){const f=Math.min(1,st-1);sArc(p,G,dang*f,COL.hl,3);sDot(p,gShift(G,TAU*d*f),COL.re,6);}
      if(st>2){const f2=Math.min(1,st-2);const q=[];for(let k=0;k<=60;k++){const bl=PI/2*f2*k/60,t=Math.tan(bl);const z=cx.mul([Z1,0],cx.div([Rp,Z1*t],[Z1,-Rp*t*0+0].map((v,i)=>i?Rp*t:Z1)));q.push(zToG(z));}p.curve(q,COL.hl,3);sDot(p,q[q.length-1],COL.re,7);}
      txt=`girar d = <span class="h">${d.toFixed(4)} ${S.med==='coax'?'λ':'λ<sub>g</sub>'}</span> = ${mm(d)} hasta el ${S.sol===0?'máximo':'mínimo'} de tensión<br>allí Z = R′ = <span>${(Rp*S.Z0).toFixed(2)} Ω</span><br>tramo λ/4 de Z₁ = √(Z₀R′) = <span class="h">${(Z1*S.Z0).toFixed(2)} Ω</span>, longitud ${mm(0.25)}`;
      tex1=TX`R'=${S.sol===0?'SZ_0':'Z_0/S'}=${tnz(Rp*S.Z0,2)}\ \Omega`;tex2=TX`Z_1=\sqrt{Z_0R'}=${tnz(Z1*S.Z0,2)}\ \Omega`;}
    rd.set(txt);ft.set(tex1,tex2);
  }};
}});

// ---------- respuesta en frecuencia de una antena sobre la carta
mod({id:'smithfreq',tema:3,sec:'§4.5',title:'Una antena en la carta: impedancia frente a frecuencia',is3d:false,
short:'Al barrer la frecuencia, la impedancia de una carga resonante dibuja una curva en la carta. Pérdidas de retorno, ancho de banda y el efecto de la línea que la alimenta.',
theory:TX`<p>Una antena cerca de su resonancia se modela como un circuito RLC serie: la resistencia es la de radiación (la potencia que radia, bloque 1) y la reactancia cambia de capacitiva a inductiva al cruzar la frecuencia de resonancia \(f_0\):</p>
<div class="eq">\[ Z_L(f)=R+j\left(\omega L-\frac{1}{\omega C}\right)=R\left[1+jQ\left(\frac{f}{f_0}-\frac{f_0}{f}\right)\right],\qquad Q=\frac{\omega_0L}{R} \]</div>
<p>Sobre la carta, al barrer \(f\) el punto recorre la circunferencia de \(r=R/Z_0\) constante de abajo arriba. La potencia que se entrega (bloque 2) es \(1-|\Gamma|^2\) y el criterio habitual es \(RL\gt10\) dB, que en la carta es el círculo \(|\Gamma|\lt0.316\) alrededor del centro: el <b>ancho de banda</b> es el tramo de curva dentro de él. Con más \(Q\) la curva se recorre más deprisa y la banda es más estrecha.</p>
<p>Si la antena se alimenta a través de una línea de longitud \(d\), cada frecuencia gira un ángulo distinto (\(4\pi d/\lambda\) depende de \(f\)): la curva se enrolla alrededor del centro. \(|\Gamma|\) no cambia (línea sin pérdidas) pero la impedancia vista en la entrada sí. Así se ven en un analizador de redes las medidas \(S_{11}\) de una antena.</p>`,
observe:['Un dipolo de media onda (73 Ω) en una línea de 50 Ω nunca llega al centro: S = 1.46 en resonancia.','Con Q alto la curva pasa deprisa por el círculo de 10 dB y la banda útil es estrecha.','Con una línea larga la curva se enrolla, pero la gráfica de pérdidas de retorno no cambia.'],
mount({stage,panel}){
  const S={R:73,Q:8,Z0:50,d:0,f:1};
  const p=new Plot2D(stage,{height:'min(60vh,520px)',x:[-1.25,1.25],y:[-1.25,1.25],xt:'num',xl:'',title:'',equal:true});p.wrap.style.maxWidth='600px';p.wrap.style.margin='0 auto 12px';
  const pr=new Plot2D(stage,{height:'190px',x:[0.7,1.3],y:[-30,0],xt:'num',xl:'f / f₀',title:'|Γ| en dB (= −RL) frente a la frecuencia; la franja es la banda con RL > 10 dB'});
  const ft=FTCard(stage,'Antena resonante');
  let sec=Sec(panel,'Antena (RLC serie)');
  const sR=Slider(sec,{label:'Resistencia de radiación R',min:5,max:300,step:0.5,value:S.R,fmt:v=>v+' Ω',on:v=>S.R=v});
  const sQ=Slider(sec,{label:'Factor de calidad Q',min:1,max:40,step:0.1,value:S.Q,fmt:v=>v.toFixed(1),on:v=>S.Q=v});
  sec=Sec(panel,'Línea y frecuencia');
  Slider(sec,{label:'Z₀',min:25,max:150,step:1,value:S.Z0,fmt:v=>v+' Ω',on:v=>S.Z0=v});
  const sd=Slider(sec,{label:'Longitud de la línea (en λ a f₀)',min:0,max:3,step:0.01,value:0,fmt:v=>v.toFixed(2)+' λ₀',on:v=>S.d=v});
  const sf=Slider(sec,{label:'Frecuencia f / f₀',min:0.7,max:1.3,step:0.001,value:1,fmt:v=>v.toFixed(3),on:v=>S.f=v});
  Btns(sec,[['Dipolo λ/2',()=>{S.R=73;S.Q=8;sR.set(73);sQ.set(8);}],['Antena de parche',()=>{S.R=50;S.Q=30;sR.set(50);sQ.set(30);}],['Monopolo corto',()=>{S.R=12;S.Q=15;sR.set(12);sQ.set(15);}],['Línea de 2 λ',()=>{S.d=2;sd.set(2);}]]);
  const pl=Player(sec,{label:'▶ Barrer la frecuencia'});
  const rd=Read(sec);Legend(sec,[['--hl','barrido de frecuencia'],['--re','frecuencia actual'],['--c3','círculo RL = 10 dB']]);
  const Zf=f=>{const zl=[S.R/S.Z0,S.R*S.Q*(f-1/f)/S.Z0];return gShift(zToG(zl),TAU*S.d*f);};
  return {frame(dt){
    if(pl.playing){pingpong(S,'f',0.7,1.3,0.08,dt);sf.set(S.f);}
    p.begin();smithGrid(p,{});const x=p.ctx;x.strokeStyle=COL.c3;x.lineWidth=1.6;x.setLineDash([5,4]);x.beginPath();x.arc(p.X(0),p.Y(0),(p.X(1)-p.X(0))*0.3162,0,TAU);x.stroke();x.setLineDash([]);
    const q=[];for(let f=0.7;f<=1.3;f+=0.001)q.push(Zf(f));p.curve(q,COL.hl,2.6);
    const g=Zf(S.f),g0=Zf(1);sDot(p,g0,COL.ink,4);p.label(g0[0]+0.04,g0[1]+0.05,'f₀',COL.ink);sDot(p,g,COL.re,7);
    pr.begin();const r=[];let lo=null,hi=null;for(let f=0.7;f<=1.3;f+=0.0005){const a=cx.abs(Zf(f)),db=20*Math.log10(Math.max(a,1e-4));r.push([f,db]);if(db<-10){if(lo===null)lo=f;hi=f;}}
    if(lo!==null)pr.band(lo,hi,alpha(COL.c3,.15));pr.hline(-10,COL.c3,[5,4],1.4);pr.curve(r,COL.re,2.2);pr.vline(S.f,COL.ink,[4,3]);
    const a=cx.abs(g),Sw=(1+a)/(1-a),zin=gToZ(g);
    rd.set(`en f = ${S.f.toFixed(3)} f₀: |Γ| = <span class="h">${a.toFixed(3)}</span> → RL = <span>${(-20*Math.log10(Math.max(a,1e-6))).toFixed(2)} dB</span>, S = <span>${Sw.toFixed(2)}</span><br>Z<sub>in</sub> = <span>${cxS(cx.sc(zin,S.Z0),1,'Ω')}</span><br>potencia radiada: <span class="h">${(100*(1-a*a)).toFixed(1)} %</span><br>ancho de banda (RL > 10 dB): <span>${lo!==null?(100*(hi-lo)).toFixed(2)+' %':'ninguno'}</span>`);
    ft.set(TX`Z_L=R\left[1+jQ\left(\frac{f}{f_0}-\frac{f_0}{f}\right)\right]=${cxT([S.R,S.R*S.Q*(S.f-1/S.f)],1)}\ \Omega`,TX`|\Gamma|=${tnz(a,3)},\quad 1-|\Gamma|^2=${tnz(1-a*a,3)}`);
  }};
}});

// ---------- capas dieléctricas (bloque 1) sobre la carta
mod({id:'smithcapas',tema:3,sec:'§4.6',title:'Ondas planas y capas: antirreflectantes y radomos',is3d:false,
short:'La incidencia normal del bloque 1 con una capa intermedia, resuelta con la carta de Smith normalizada a η₀: capa de λ/4 antirreflectante, radomo de λ/2 y metal recubierto.',
theory:TX`<p>Una onda plana que incide normalmente sobre un medio de impedancia \(\eta_2\) se refleja con \(\Gamma=\frac{\eta_2-\eta_0}{\eta_2+\eta_0}\) (bloque 1, §13). Si delante hay una capa de espesor \(t\) e impedancia \(\eta_1=\eta_0/n_1\), la capa se comporta exactamente como un tramo de línea del bloque 2: la impedancia de onda en su cara de entrada es</p>
<div class="eq">\[ \eta_{in}=\eta_1\frac{\eta_2+j\eta_1\tan(k_1t)}{\eta_1+j\eta_2\tan(k_1t)},\qquad k_1=\frac{2\pi n_1}{\lambda_0},\qquad \Gamma=\frac{\eta_{in}-\eta_0}{\eta_{in}+\eta_0} \]</div>
<p>En la carta normalizada a \(\eta_0\), el punto parte de \(\eta_2/\eta_0=1/n_2\) y, al crecer el espesor, describe una circunferencia centrada en el eje real que pasa por \(1/n_2\) y por \(n_2/n_1^2\) (no está centrada en el origen porque la capa no tiene la impedancia de referencia).</p>
<ul><li><b>Antirreflectante</b>: con \(t=\lambda_0/4n_1\) la capa es un transformador de cuarto de onda, \(\eta_{in}=\eta_1^2/\eta_2\). Si \(n_1=\sqrt{n_2}\) (desde el aire), \(\eta_{in}=\eta_0\) y no hay reflexión a la longitud de onda de diseño. Es el tratamiento de las gafas y los objetivos.</li>
<li><b>Radomo</b>: con \(t=\lambda_0/2n_1\) la capa da una vuelta completa y la impedancia se repite: una lámina de \(\lambda/2\) entre aire y aire es transparente. Así se diseñan las cubiertas de las antenas de radar.</li>
<li><b>Metal recubierto</b>: con \(\eta_2=0\) el punto recorre el borde de la carta (\(|\Gamma|=1\)): toda la energía se refleja, pero la fase cambia con el espesor.</li></ul>`,
observe:['Sin capa, el vidrio (n = 1.5) refleja un 4 % de la luz.','Con la capa de λ/4 y n = √1.5 la curva termina en el centro de la carta y la reflexión se anula en 550 nm.','El radomo de λ/2 vuelve al punto de partida (el aire): es transparente a su frecuencia, pero no a otras.'],
mount({stage,panel}){
  const S={n1:1.2247,n2:1.5,t:0.25,back:'sust',l:550};
  const p=new Plot2D(stage,{height:'min(58vh,500px)',x:[-1.25,1.25],y:[-1.25,1.25],xt:'num',xl:'',title:'',equal:true});p.wrap.style.maxWidth='580px';p.wrap.style.margin='0 auto 12px';
  const pr=new Plot2D(stage,{height:'190px',x:[400,800],y:[0,10],xt:'num',xl:'λ₀ (nm), diseño a 550 nm',title:'Reflectancia |Γ|² (%) frente a la longitud de onda'});
  const ft=FTCard(stage,'Impedancia de onda en la entrada');
  let sec=Sec(panel,'Estructura');
  Seg(sec,{opts:[['sust','capa + sustrato'],['aire','lámina en aire'],['metal','capa + metal']],value:S.back,on:v=>S.back=v});
  const s1=Slider(sec,{label:'Índice de la capa n₁',min:1,max:3,step:0.0001,value:S.n1,fmt:v=>v.toFixed(4),on:v=>S.n1=v});
  const s2=Slider(sec,{label:'Índice del sustrato n₂',min:1,max:4,step:0.01,value:S.n2,fmt:v=>v.toFixed(2),on:v=>S.n2=v});
  const st_=Slider(sec,{label:'Espesor de la capa (en λ dentro de ella, a 550 nm)',min:0,max:1,step:0.001,value:S.t,fmt:v=>v.toFixed(3),on:v=>S.t=v});
  sec=Sec(panel,'Casos');
  const go=(b,n1,n2,t)=>{S.back=b;S.n1=n1;S.n2=n2;S.t=t;s1.set(n1);s2.set(n2);st_.set(t);};
  Btns(sec,[['Vidrio desnudo',()=>go('sust',1.5,1.5,0)],['Antirreflectante λ/4',()=>go('sust',Math.sqrt(1.5),1.5,0.25)],['MgF₂ real (n = 1.38)',()=>go('sust',1.38,1.5,0.25)],['Radomo λ/2',()=>go('aire',2.5,1,0.5)],['Metal recubierto',()=>go('metal',1.5,1.5,0.2)]]);
  const pl=Player(sec,{label:'▶ Hacer crecer la capa'});
  const rd=Read(sec);Legend(sec,[['--hl','camino al crecer la capa'],['--re','estructura actual'],['--im','sin capa']]);
  const etaIn=(lam,t)=>{const e2=S.back==='metal'?[0,0]:[S.back==='aire'?1:1/S.n2,0],e1=1/S.n1,bt=TAU*t*(550/lam);const tn=Math.tan(bt);return cx.mul([e1,0],cx.div(cx.add(e2,[0,e1*tn]),cx.add([e1,0],cx.mul([0,tn],e2))));};
  return {frame(dt){
    if(pl.playing){S.t=(S.t+dt*0.08)%1;st_.set(S.t);}
    p.begin();smithGrid(p,{scale:true});
    const q=[];for(let t=0;t<=S.t+1e-9;t+=0.002)q.push(zToG(etaIn(550,t)));if(q.length>1)p.curve(q,COL.hl,3);
    const g0=zToG(etaIn(550,0)),g=zToG(etaIn(550,S.t));sDot(p,g0,COL.im,6,true);sDot(p,g,COL.re,7);
    pr.begin();const r=[],r0=[];for(let l=400;l<=800;l+=2){r.push([l,100*cx.abs(zToG(etaIn(l,S.t)))**2]);r0.push([l,100*cx.abs(g0)**2]);}
    const ym=Math.max(5,...r.map(v=>v[1]))*1.15;pr.o.y=[0,Math.min(105,ym)];pr.begin();pr.curve(r0,alpha(COL.im,.7),1.4,[5,4]);pr.curve(r,COL.re,2.2);pr.vline(550,alpha(COL.ink,.5),[3,3]);
    const tnm=S.t*550/S.n1,R=100*cx.abs(g)**2,ei=etaIn(550,S.t);
    rd.set(`espesor físico t = <span class="h">${tnm.toFixed(1)} nm</span><br>η<sub>in</sub>/η₀ = <span>${cxS(ei,3)}</span><br>Γ = <span>${cxP(g,3)}</span><br>reflectancia a 550 nm: <span class="h">${R.toFixed(3)} %</span> (sin capa ${(100*cx.abs(g0)**2).toFixed(2)} %)${S.back==='sust'?'<br>índice ideal de la capa √n₂ = <span>'+Math.sqrt(S.n2).toFixed(4)+'</span>':''}`);
    ft.set(TX`\eta_{in}=\eta_1\frac{\eta_2+j\eta_1\tan k_1t}{\eta_1+j\eta_2\tan k_1t},\quad k_1t=${tnz(360*S.t,1)}^\circ`,TX`\frac{\eta_{in}}{\eta_0}=${cxT(ei,3)},\quad |\Gamma|^2=${tnz(R,3)}\ \%`);
  }};
}});

// ================= apéndices e índice general =================
note({id:'formulario',tema:9,sec:'A',title:'Formulario',short:'Las fórmulas clave de los dos bloques en una sola página: radiación, líneas de transmisión, guías de onda y carta de Smith.',img:'helix',
html:TX`<h2>Maxwell y medios</h2><table class="tb"><tr><th>Concepto</th><th>Fórmula</th></tr>
<tr><td>Maxwell (fasorial)</td><td>\(\nabla\times\vec E=-j\omega\mu\vec H\), \(\nabla\times\vec H=\vec J+j\omega\varepsilon\vec E\), \(\nabla\cdot\vec D=\rho\), \(\nabla\cdot\vec B=0\)</td></tr>
<tr><td>Relaciones constitutivas</td><td>\(\vec D=\varepsilon_0\varepsilon_r\vec E\), \(\vec B=\mu_0\mu_r\vec H\), \(\vec J=\sigma\vec E\), \(\varepsilon_r=1+\chi_e\)</td></tr>
<tr><td>Permitividad compleja</td><td>\(\varepsilon=\varepsilon'-j\varepsilon''=\varepsilon'(1-j\tan\delta)\), \(\tan\delta=\frac{\omega\varepsilon''+\sigma}{\omega\varepsilon'}\)</td></tr>
<tr><td>Contorno entre dieléctricos</td><td>\(E_{t1}=E_{t2}\), \(H_{t1}=H_{t2}\), \(D_{n1}=D_{n2}\), \(B_{n1}=B_{n2}\)</td></tr>
<tr><td>Contorno con conductor perfecto</td><td>\(\hat n\times\vec E=0\), \(\hat n\times\vec H=\vec J_s\), \(\hat n\cdot\vec D=\rho_s\), \(\hat n\cdot\vec B=0\)</td></tr></table>
<h2>Onda plana</h2><table class="tb"><tr><th>Concepto</th><th>Fórmula</th></tr>
<tr><td>Helmholtz</td><td>\(\nabla^2\vec E+k^2\vec E=0\), \(k=\omega\sqrt{\mu\varepsilon}=\frac{2\pi}{\lambda}\)</td></tr>
<tr><td>Solución general</td><td>\(\vec E(\vec r)=\hat eE_0e^{-j\vec k\cdot\vec r}\), \(\hat k\cdot\hat e=0\), \(\vec H=\frac1\eta\hat k\times\vec E\)</td></tr>
<tr><td>Parámetros</td><td>\(v_p=\frac{\omega}{k}=\frac{c}{\sqrt{\mu_r\varepsilon_r}}\), \(\lambda=\frac{v_p}{f}\), \(\eta=\sqrt{\frac{\mu}{\varepsilon}}\), \(\eta_0\approx120\pi\ \Omega\)</td></tr>
<tr><td>Valor instantáneo</td><td>\(\vec{\mathcal E}(\vec r,t)=\mathrm{Re}\left[\vec E(\vec r)e^{j\omega t}\right]\)</td></tr>
<tr><td>Doppler</td><td>\(f_i=f_0\mp\frac{v}{\lambda_0}\) (− alejándose, + acercándose)</td></tr>
<tr><td>Medio con pérdidas</td><td>\(\gamma=\alpha+j\beta=j\omega\sqrt{\mu\varepsilon}\sqrt{1-j\tan\delta}\); bajas pérdidas: \(\alpha\approx\frac{\sigma}{2}\sqrt{\frac{\mu}{\varepsilon}}\)</td></tr>
<tr><td>Buen conductor</td><td>\(\alpha=\beta=\frac1\delta\), \(\delta=\sqrt{\frac{2}{\omega\mu\sigma}}\), \(R_s=\frac{1}{\sigma\delta}\)</td></tr></table>
<h2>Potencia y polarización</h2><table class="tb"><tr><th>Concepto</th><th>Fórmula</th></tr>
<tr><td>Poynting</td><td>\(\vec{\mathcal S}=\vec{\mathcal E}\times\vec{\mathcal H}\), \(\vec S_{av}=\frac12\mathrm{Re}[\vec E\times\vec H^*]=\hat k\frac{|E_0|^2}{2\eta}\)</td></tr>
<tr><td>Energías medias</td><td>\(W_e=\frac14\int\varepsilon|\vec E|^2dv\), \(W_m=\frac14\int\mu|\vec H|^2dv\)</td></tr>
<tr><td>Polarización</td><td>\(\vec E=(E_1\hat e_1+E_2e^{j\Delta\phi}\hat e_2)e^{-j\vec k\cdot\vec r}\), \(\hat e_1\times\hat e_2=\hat k\)</td></tr>
<tr><td>Lineal / circular / elíptica</td><td>\(\Delta\phi=0,\pi\) / \(E_1=E_2,\ \Delta\phi=\pm\frac\pi2\) / resto</td></tr>
<tr><td>Sentido (convenio de los apuntes)</td><td>\(\hat e_1-j\hat e_2\): a derechas; \(\hat e_1+j\hat e_2\): a izquierdas</td></tr></table>
<h2>Reflexión y transmisión</h2><table class="tb"><tr><th>Concepto</th><th>Fórmula</th></tr>
<tr><td>Incidencia normal</td><td>\(\Gamma=\frac{\eta_2-\eta_1}{\eta_2+\eta_1}\), \(T=1+\Gamma\), \(\mathrm{ROE}=\frac{1+|\Gamma|}{1-|\Gamma|}\)</td></tr>
<tr><td>Conductor perfecto</td><td>\(\Gamma=-1\): \(\vec E=-\hat x\,2jE_0\sin kz\), nodos en \(z=-n\lambda/2\)</td></tr>
<tr><td>Snell</td><td>\(\theta_r=\theta_i\), \(n_1\sin\theta_i=n_2\sin\theta_t\), \(n=\sqrt{\mu_r\varepsilon_r}\)</td></tr>
<tr><td>Fresnel ⊥</td><td>\(r_\perp=\frac{n_1\cos\theta_i-n_2\cos\theta_t}{n_1\cos\theta_i+n_2\cos\theta_t}\)</td></tr>
<tr><td>Fresnel ∥</td><td>\(r_\parallel=\frac{n_1\cos\theta_t-n_2\cos\theta_i}{n_1\cos\theta_t+n_2\cos\theta_i}\)</td></tr>
<tr><td>Ángulos especiales</td><td>\(\theta_c=\arcsin\frac{n_2}{n_1}\), \(\theta_B=\arctan\frac{n_2}{n_1}\)</td></tr>
<tr><td>Fibra óptica</td><td>\(\mathrm{AN}=\sin\theta_{a,\max}=\sqrt{n_n^2-n_c^2}\), \(\Delta t_{\text{salto}}=\frac{Ln_n}{c}\left(\frac{n_n}{n_c}-1\right)\)</td></tr></table><h2>Líneas de transmisión</h2><table class="tb"><tr><th>Concepto</th><th>Fórmula</th></tr>
<tr><td>Telegrafista (fasorial)</td><td>\(\frac{dV}{dz}=-(R+j\omega L)I\), \(\frac{dI}{dz}=-(G+j\omega C)V\)</td></tr>
<tr><td>Propagación</td><td>\(\gamma=\alpha+j\beta=\sqrt{(R+j\omega L)(G+j\omega C)}\), \(Z_0=\sqrt{\frac{R+j\omega L}{G+j\omega C}}\)</td></tr>
<tr><td>Sin pérdidas</td><td>\(\beta=\omega\sqrt{LC}\), \(Z_0=\sqrt{L/C}\), \(v_p=1/\sqrt{LC}\)</td></tr>
<tr><td>Bajas pérdidas</td><td>\(\alpha\approx\frac12\left(\frac{R}{Z_0}+GZ_0\right)\)</td></tr>
<tr><td>Línea cargada</td><td>\(V(z)=V_0^+(e^{-j\beta z}+\Gamma e^{j\beta z})\), \(\Gamma=\frac{Z_L-Z_0}{Z_L+Z_0}\)</td></tr>
<tr><td>Onda estacionaria</td><td>\(S=\frac{1+|\Gamma|}{1-|\Gamma|}\), \(V_{\max}=|V_0^+|(1+|\Gamma|)\), \(V_{\min}=|V_0^+|(1-|\Gamma|)\)</td></tr>
<tr><td>Γ e impedancia a distancia d</td><td>\(\Gamma_{in}=\Gamma e^{-j2\beta d}\), \(Z_{in}=Z_0\frac{Z_L+jZ_0\tan\beta d}{Z_0+jZ_L\tan\beta d}\)</td></tr>
<tr><td>Potencia</td><td>\(P=\frac{|V_0^+|^2}{2Z_0}(1-|\Gamma|^2)\), \(RL=-20\log|\Gamma|\)</td></tr>
<tr><td>Corto / abierto</td><td>\(Z_{in}=jZ_0\tan\beta d\) / \(Z_{in}=-jZ_0\cot\beta d\)</td></tr>
<tr><td>λ/2 y λ/4</td><td>\(Z_{in}(\lambda/2)=Z_L\), \(Z_{in}(\lambda/4)=Z_0^2/Z_L\), transformador \(Z_1=\sqrt{Z_0R_L}\)</td></tr>
<tr><td>Generador</td><td>\(P_L=\frac12|V_g|^2\frac{R_{in}}{(R_{in}+R_g)^2+(X_{in}+X_g)^2}\), máx. con \(Z_{in}=Z_g^*\): \(\frac{|V_g|^2}{8R_g}\)</td></tr>
<tr><td>Coaxial</td><td>\(L=\frac{\mu}{2\pi}\ln\frac ba\), \(C=\frac{2\pi\varepsilon'}{\ln(b/a)}\), \(Z_0=\frac{60}{\sqrt{\varepsilon_r}}\ln\frac ba\)</td></tr>
<tr><td>Atenuación TEM</td><td>\(\alpha_d=\frac k2\tan\delta\); coaxial \(\alpha_c=\frac{R_s}{2\eta\ln(b/a)}\left(\frac1a+\frac1b\right)\)</td></tr>
<tr><td>Microstrip</td><td>\(\varepsilon_e=\frac{\varepsilon_r+1}{2}+\frac{\varepsilon_r-1}{2}\frac{1}{\sqrt{1+12d/W}}\), \(\beta=\sqrt{\varepsilon_e}k_0\)</td></tr></table><h2>Guías de onda y carta de Smith</h2><table class="tb"><tr><th>Concepto</th><th>Fórmula</th></tr>
<tr><td>Modo</td><td>\(\vec E=\vec E(x,y)e^{-j\beta z}\), \(k_c^2=k^2-\beta^2\)</td></tr>
<tr><td>Rectangular TM / TE</td><td>\(E_z=A\sin\frac{m\pi x}{a}\sin\frac{n\pi y}{b}\) / \(H_z=A\cos\frac{m\pi x}{a}\cos\frac{n\pi y}{b}\)</td></tr>
<tr><td>Corte rectangular</td><td>\(f_{c,mn}=\frac{1}{2\sqrt{\mu\varepsilon}}\sqrt{\left(\frac ma\right)^2+\left(\frac nb\right)^2}\); TE₁₀: \(\frac{c}{2a}\)</td></tr>
<tr><td>Corte circular</td><td>\(f_c=\frac{p'_{nm}\ (TE)\ \text{o}\ p_{nm}\ (TM)}{2\pi a\sqrt{\mu\varepsilon}}\); TE₁₁: \(p'=1.841\)</td></tr>
<tr><td>Propagación</td><td>\(\beta=k\sqrt{1-(f_c/f)^2}\), \(\lambda_g=\frac{\lambda}{\sqrt{1-(f_c/f)^2}}\)</td></tr>
<tr><td>Velocidades</td><td>\(v_p=\frac\omega\beta\gt c\), \(v_g=c\sqrt{1-(f_c/f)^2}\), \(v_pv_g=c^2\)</td></tr>
<tr><td>Impedancia del modo</td><td>\(Z_{TE}=\frac{k\eta}{\beta}\), \(Z_{TM}=\frac{\beta\eta}{k}\), \(Z_{TEM}=\eta\)</td></tr>
<tr><td>Atenuación</td><td>\(\alpha_d=\frac{k^2\tan\delta}{2\beta}\); TE₁₀: \(\alpha_c=\frac{R_s(2b\pi^2+a^3k^2)}{a^3b\beta k\eta}\)</td></tr>
<tr><td>Carta de Smith</td><td>\(\Gamma=\frac{z-1}{z+1}\); circunferencias \(r\): centro \(\frac{r}{1+r}\), radio \(\frac{1}{1+r}\); arcos \(x\): centro \((1,\frac1x)\), radio \(\frac{1}{|x|}\)</td></tr>
<tr><td>Movimiento en la carta</td><td>hacia el generador: giro horario \(4\pi d/\lambda\); \(y\): punto opuesto</td></tr>
<tr><td>Stub en corto / abierto</td><td>\(l=\frac{\lambda}{2\pi}\arctan\frac1b\) / \(l=\frac{\lambda}{2\pi}\arctan(-b)\) (para anular \(y=1+jb\))</td></tr></table>`});

note({id:'precisiones',tema:9,sec:'B',title:'Erratas y precisiones',short:'Puntos de los apuntes que conviene no memorizar mal; en esta web ya están corregidos.',img:'osc',
html:TX`<p>Estos son los puntos de los apuntes originales en los que el texto, una fórmula o un resultado no cuadra. En las páginas de esta web ya aparecen corregidos.</p>
<h2>Teoría</h2><ol>
<li><b>Conductor perfecto (§3).</b> Lo que se anula dentro de un conductor perfecto son los campos variables; la idea de que con \(\sigma\to\infty\) «la corriente es infinita» debe leerse como densidad de corriente <i>superficial</i> finita, \(\vec J_s=\hat n\times\vec H\).</li>
<li><b>Efecto pelicular (§8).</b> La profundidad de penetración disminuye al aumentar la frecuencia (\(\delta\propto1/\sqrt f\)): la onda penetra <i>menos</i>, no más, a alta frecuencia.</li>
<li><b>Teorema de Poynting (§10.1).</b> El término reactivo correcto es \(j2\omega(W_m-W_e)\), no \(j2\omega(W_e-W_m)\), y la fuente magnética entra como \(\vec H^*\cdot\vec M_s\).</li>
<li><b>Efecto Doppler (§6.1).</b> Al <i>acercarse</i> al emisor se ve una frecuencia <i>mayor</i>, \(f_0+v/\lambda_0\), y al alejarse una menor. La fórmula de los apuntes es correcta; el texto tiene los sentidos cambiados.</li>
<li><b>Apertura numérica (§16).</b> \(\mathrm{AN}=\sqrt{n_n^2-n_c^2}\) (núcleo menos cubierta). Escrita como \(n_c^2-n_n^2\) saldría la raíz de un número negativo.</li>
<li><b>Signo de los coeficientes paralelos.</b> El signo de \(r_\parallel\) depende de cómo se orienten los campos incidente y reflejado; en esta web se usa el de los apuntes, \(r_\parallel=\frac{n_1\cos\theta_t-n_2\cos\theta_i}{n_1\cos\theta_t+n_2\cos\theta_i}\). Su módulo y el ángulo de Brewster no dependen del convenio.</li></ol>
<h2>Ejemplos</h2><ol>
<li><b>Ejemplo 3.</b> Al simplificar falta una \(j\): el resultado es \[\vec E=E_0\left[\hat x\frac{1-j}{\sqrt2}+\hat y\,j\sqrt2\right]e^{-jkz},\] que sigue siendo transversal a \(\hat z\).</li>
<li><b>Ejemplo 4.</b> La constante del exponente es \(\sqrt8\,\pi\): así \(|\vec k|=\sqrt{8\pi^2\cdot2}=4\pi\) y \(\lambda=0.5\) m.</li>
<li><b>Ejemplo 10.</b> Con más decimales, \(\theta_c=51.66^\circ\) y \(\theta_B=38.11^\circ\).</li></ol>
<h2>Problemas resueltos</h2><ol>
<li><b>Problema 2.</b> \(|\vec k|=\pi\sqrt{1^2+1^2}=\sqrt2\,\pi\) rad/m, no \(2\pi\). Además, tal como está escrito, \(\hat k\cdot\hat e=\tfrac12\ne0\): el campo no es transversal y no es una onda plana válida.</li>
<li><b>Problema 4.</b> \(|\vec k|=\sqrt2\,\pi\) (el valor de la frecuencia, 212.13 MHz, ya es el correcto). Pero el campo es \(\sqrt2\,\hat e_1+j\hat e_2\): las amplitudes son distintas y la polarización es <b>elíptica a izquierdas</b> con relación axial \(\sqrt2\), no circular.</li>
<li><b>Problema 5.</b> El signo menos afecta solo a la componente \(x\): \[\vec E=\frac{E_0}{2}\left[-(\sqrt2+j)\hat x+(\sqrt2-j)\hat y+j\sqrt2\hat z\right]e^{-j\pi(x+y+\sqrt2z)}.\] Con él, el campo es transversal y la onda es circular a izquierdas.</li>
<li><b>Problema 6.</b> \(|\vec k|=\frac\pi6\sqrt{1+4+1}=\frac{\pi}{\sqrt6}\) rad/m, no \(\pi\); y \(\hat h=\hat k\times\hat e=\frac{1}{\sqrt3}(1,1,-1)\).</li>
<li><b>Problema 7.</b> Con \(\vec E=\frac{E_0}{\sqrt2}(\hat x+\hat z)\dots\), \(|\vec E|^2=E_0^2\) y \(\vec S_{av}=\frac{E_0^2}{2\eta_0}\hat k\), con el factor \(\tfrac12\) del promedio temporal.</li></ol><h2>Líneas de transmisión</h2><ol>
<li><b>Módulo de Γ (1.5.1).</b> Para cargas pasivas lo correcto es \(0\le|\Gamma|\le1\), con igualdades: \(\Gamma=0\) con carga adaptada y \(|\Gamma|=1\) con cortocircuito, circuito abierto o carga reactiva pura.</li>
<li><b>Figura 9.</b> El pie dice «terminada en cortocircuito», pero la figura es la línea terminada en <i>circuito abierto</i>.</li>
<li><b>Ceros en circuito abierto (1.7.2.1).</b> Con la carga en abierto, la <i>tensión</i> es máxima en \(z=0\) y se anula a \(\lambda/4\), \(3\lambda/4\)…; la <i>corriente</i> se anula en \(z=0\) y cada \(\lambda/2\). El texto intercambia los dos casos.</li>
<li><b>Diámetro del coaxial (1.4.1).</b> \(Z_0\) del coaxial solo depende del cociente \(b/a\), no del diámetro. Lo que hace subir \(Z_0\) es aumentar \(b/a\), que reduce \(C\).</li>
<li><b>Resistencia superficial (2.2).</b> En \(R_s=\sqrt{\omega\mu_0/2\sigma}\), \(\sigma\) es la <i>conductividad</i> del conductor, no la resistividad.</li>
<li><b>Stripline (2.1).</b> La corrección de la anchura efectiva para pistas estrechas es \((0.35-W/b)^2\), al cuadrado.</li></ol><h2>Guías de onda</h2><ol>
<li><b>Condición de contorno TM (2.1.1).</b> La segunda condición es \(E_z=0\) en \(y=0\) e \(y=b\) (los apuntes escriben \(y=a\)).</li>
<li><b>Índices TE (2.1.2).</b> \(m,n=0,1,2,\dots\) pero no ambos nulos: el TE₀₀ no existe.</li>
<li><b>Velocidad de grupo y constante de propagación (2.2).</b> El cociente que aparece es \((\omega_c/\omega)^2\), no \((\omega/\omega_c)^2\): \(v_g=\frac{1}{\sqrt{\mu\varepsilon}}\sqrt{1-(\omega_c/\omega)^2}\) y \(\beta=\omega\sqrt{\mu\varepsilon}\sqrt{1-(\omega_c/\omega)^2}\).</li>
<li><b>Tabla 1.</b> La altura de la guía es \(b=1.016\) cm (no 1.1016), que es la que da los cortes de la tabla. Falta el TE₃₀ (19.69 GHz, antes que el TE₂₁) y la última fila (30.25 GHz) corresponde al TE₁₂/TM₁₂, no al TE₂₁/TM₂₁, que está repetido.</li>
<li><b>Modo dominante de la guía circular (2.4.2).</b> El dominante es el TE₁₁ (\(p'_{11}=1.841\)). El TM₀₁ (\(p_{01}=2.405\)) es el TM de corte más bajo, pero no el dominante de la guía.</li></ol>`});

const RIOG_IDX={
1:[
 ['Introducción',null,[['Ingeniería electromagnética','ingenieria'],['El espectro electromagnético','espectro'],['Organismos reguladores','espectro']]],
 ['Ecuaciones de Maxwell',null,[['Forma diferencial e integral','maxwell'],['Visualización 3D de las cuatro leyes','maxwell3d'],['Régimen sinusoidal y fasores','fasores']]],
 ['Campos en medios materiales',null,[['Conductores','medios'],['Dieléctricos','dielectrico'],['Condiciones de contorno','contorno']]],
 ['Ondas electromagnéticas planas',null,[['Fenómenos ondulatorios y ecuación de onda','ondas'],['Solución de onda plana','ondaplana'],['Efecto Doppler','doppler'],['Medios con pérdidas','perdidas'],['Conductores reales: efecto pelicular','pelicular'],['Propagación en dirección arbitraria','direccion']]],
 ['Potencia y polarización',null,[['Vector de Poynting','poynting'],['Energía y teorema de Poynting','energia'],['Polarización lineal, circular y elíptica','polarizacion']]],
 ['Reflexión y refracción',null,[['Reflexión en un conductor','conductor'],['Incidencia normal entre dieléctricos','normal'],['Incidencia oblicua y Snell','snell'],['Fresnel, Brewster y reflexión total','fresnel'],['Aplicación: la fibra óptica','fibra']]]],
2:[
 ['La línea de transmisión',null,[['Introducción y celda elemental','lineas'],['De la celda a la línea continua','celda'],['Ecuaciones del telegrafista','telegrafista'],['Propagación: γ y Z₀','propagacion'],['Líneas sin pérdidas y de bajas pérdidas','propagacion']]],
 ['Líneas cargadas',null,[['Carga arbitraria y onda estacionaria','cargada'],['Coeficiente de reflexión','zin'],['Impedancia de entrada','zin'],['Flujo de potencia','potencia_lt']]],
 ['Cargas particulares',null,[['Cortocircuito y circuito abierto','cortoabierto'],['Periodicidad y transformador λ/4','cuartoonda'],['Desadaptación de carga y generador','desadaptacion'],['Reflexiones de un pulso (complemento)','pulso']]],
 ['Geometrías de la línea',null,[['Coaxial, bifilar, stripline, microstrip, coplanar','geometrias'],['Diseño de stripline y microstrip','microstrip'],['Parámetros desde los campos','campos_lt'],['La línea coaxial','coaxial'],['Método de la perturbación','perturbacion']]]],
3:[
 ['Guías de paredes conductoras',null,[['Guías de onda: modos TE, TM y por qué no hay TEM','guias'],['Los modos como ondas planas que rebotan','ondasguia']]],
 ['Guía rectangular',null,[['Modos TM y TE','rectangular'],['Modos guiados y en corte, dispersión','dispersion'],['Atenuación en la guía','atenuacion_guia']]],
 ['Guía circular',null,[['Modos TE y TM con funciones de Bessel','circular']]],
 ['Carta de Smith',null,[['Qué es y para qué sirve','smith_intro'],['Construcción: del plano Z al círculo','smithmorph'],['Carta interactiva','smithcarta'],['Adaptación con stubs y λ/4','smithstub'],['Una antena frente a la frecuencia','smithfreq'],['Ondas planas y capas antirreflectantes','smithcapas'],['La carta en los tres bloques','smith_bloques']]]],
9:[
 ['Formulario','formulario',[],'A'],
 ['Erratas y precisiones','precisiones',[],'B']]};

// ================= problemas resueltos del bloque de Radiación =================
const EXAMS=[{id:'problemas',title:'Problemas resueltos de radiación',year:'B1',kind:'Problemas',img:'helix',meta:'8 problemas · bloque 1',
topics:['onda plana','vector de propagación','campo magnético','polarización','Poynting','Brewster y ángulo crítico'],
intro:'Los ocho problemas de los apuntes con la solución desarrollada y corregida. Intenta cada uno antes de abrir su solución; los enlaces llevan al laboratorio donde se ve el efecto.',
items:[
{n:'Problema 1',t:'Onda plana en el eje x',kind:'onda plana',sum:'Frecuencia, número de onda y campos de una onda de 200 V/m con λ = 2 m.',topics:['frecuencia','fasor','valor instantáneo'],links:['ondaplana','fasores'],
q:TX`<p>Una onda plana viaja por el vacío en la dirección \(+\hat x\), con amplitud 200 V/m y longitud de onda \(\lambda=2\) m. Su campo magnético es de la forma \(\vec H(\vec r)=H_z(\vec r)\,\hat z\). Calculad la frecuencia y la constante de propagación, la expresión fasorial del campo eléctrico y su valor instantáneo.</p>`,
sol:TX`<p>En el vacío \(v_p=c=\lambda f\), así que \(f=c/\lambda=3\cdot10^8/2=150\) MHz y \(k_0=2\pi/\lambda=\pi\) rad/m, con \(\vec k=\pi\hat x\).</p>
<p>\(\hat e\), \(\hat h\) y \(\hat k\) forman una tríada a derechas, \(\hat k=\hat e\times\hat h\). Con \(\hat h=\hat z\) y \(\hat k=\hat x\): \(\hat e=\hat h\times\hat k=\hat z\times\hat x=\hat y\).</p>
<div class="eq">\[ \vec E(x)=\hat y\,200\,e^{-j\pi x}\ \text{V/m},\qquad \vec H(x)=\hat z\,\frac{200}{\eta_0}e^{-j\pi x}=\hat z\,0.531\,e^{-j\pi x}\ \text{A/m} \]</div>
<div class="eq">\[ \vec{\mathcal E}(x,t)=\mathrm{Re}\left[\vec E(x)e^{j\omega t}\right]=\hat y\,200\cos(2\pi\cdot150\cdot10^6\,t-\pi x)\ \text{V/m} \]</div>`},
{n:'Problema 2',t:'Vector de propagación y campo H',kind:'dirección de k',sum:'Descomponer el exponente para obtener k y comprobar la transversalidad.',topics:['vector de onda','k·E = 0'],links:['direccion','ondaplana'],
q:TX`<p>Calculad el vector dirección de propagación y la expresión del campo magnético de la onda plana que viaja por el vacío con campo eléctrico</p><div class="eq">\[ \vec E(y,z)=\frac{E_0}{\sqrt2}(\hat x+\hat z)\,e^{-j\pi(y+z)} \]</div>`,
sol:TX`<p>El exponente es \(\vec k\cdot\vec r=\pi(0,1,1)\cdot(x,y,z)\), así que \(\vec k=\pi(0,1,1)\), \(|\vec k|=\pi\sqrt{1^2+1^2}=\sqrt2\,\pi\) rad/m y</p>
<div class="eq">\[ \hat k=\frac{\vec k}{|\vec k|}=\frac{1}{\sqrt2}(0,1,1),\qquad \lambda=\frac{2\pi}{\sqrt2\pi}=\sqrt2\ \text{m},\qquad f=\frac{c}{\lambda}=212\ \text{MHz} \]</div>
<p><b>Comprobación de transversalidad.</b> Con \(\hat e=\frac{1}{\sqrt2}(1,0,1)\): \(\hat k\cdot\hat e=\frac12(0+0+1)=\frac12\ne0\). Tal como está escrito, el campo tiene componente en la dirección de propagación y <b>no es una onda plana</b> (no cumple \(\nabla\cdot\vec E=0\)). Para que lo fuese, la polarización debería cumplir \(e_y+e_z=0\), por ejemplo \(\hat e=\hat x\) o \(\hat e=(\hat y-\hat z)/\sqrt2\).</p>
<p>Aplicando de todos modos \(\vec H=\frac1{\eta_0}\hat k\times\vec E\), como hacen los apuntes:</p>
<div class="eq">\[ \hat k\times\hat e=\frac12\begin{vmatrix}\hat x&\hat y&\hat z\\0&1&1\\1&0&1\end{vmatrix}=\frac12(1,1,-1),\qquad \vec H=\frac{E_0}{2\eta_0}(\hat x+\hat y-\hat z)\,e^{-j\pi(y+z)} \]</div>
<p>Este \(\vec H\) sí es perpendicular a \(\hat k\), pero el trío no es ortogonal porque \(\vec E\) no lo es.</p>`},
{n:'Problema 3',t:'Dirección a partir de E y H',kind:'dirección de k',sum:'El producto vectorial ê × ĥ da la dirección de propagación.',topics:['tríada E, H, k','producto vectorial'],links:['direccion','poynting'],
q:TX`<p>Una onda plana tiene campos \(\vec E=\frac{E_0}{\sqrt2}(\hat x+\hat z)\,e^{-j\vec k\cdot\vec r}\) y \(\vec H=\frac{E_0}{\eta_0\sqrt3}(\hat x+\hat y-\hat z)\,e^{-j\vec k\cdot\vec r}\). Encontrad el vector dirección de propagación unitario.</p>`,
sol:TX`<p>Los vectores de polarización son \(\hat e=\frac{1}{\sqrt2}(1,0,1)\) y \(\hat h=\frac{1}{\sqrt3}(1,1,-1)\). Son perpendiculares: \(\hat e\cdot\hat h\propto1+0-1=0\). La dirección de propagación es la de \(\vec E\times\vec H\):</p>
<div class="eq">\[ \hat k=\hat e\times\hat h=\frac{1}{\sqrt6}\begin{vmatrix}\hat x&\hat y&\hat z\\1&0&1\\1&1&-1\end{vmatrix}=\frac{1}{\sqrt6}(-1,2,1) \]</div>
<p>Además \(|\vec H|=|\vec E|/\eta_0\), como corresponde a una onda plana en el vacío.</p>`},
{n:'Problema 4',t:'Polarización de una onda en el plano xy',kind:'polarización',sum:'Dirección, frecuencia y polarización: las amplitudes de la base resultan distintas.',topics:['base ê₁, ê₂','elíptica'],links:['polarizacion','direccion'],
q:TX`<p>Una onda plana y uniforme cumple \(\vec E(\vec r)=E_0\left[\hat x+\hat y+j\hat z\right]e^{-j\pi(x-y)}\). Calculad su dirección de propagación, su frecuencia y su polarización.</p>`,
sol:TX`<p>\(\vec k=\pi(1,-1,0)\), \(|\vec k|=\sqrt2\,\pi\) rad/m, \(\hat k=\frac{1}{\sqrt2}(1,-1,0)\) y</p>
<div class="eq">\[ f=\frac{c\,k_0}{2\pi}=\frac{3\cdot10^8\cdot\sqrt2\pi}{2\pi}=212.13\ \text{MHz} \]</div>
<p>Se agrupan la parte real y la imaginaria: \(\hat x+\hat y=\sqrt2\,\hat e_1\) con \(\hat e_1=\frac{1}{\sqrt2}(1,1,0)\), y \(\hat z=\hat e_2\). La base es válida porque \(\hat e_1\times\hat e_2=\frac{1}{\sqrt2}(1,-1,0)=\hat k\). Entonces</p>
<div class="eq">\[ \vec E=E_0\left(\sqrt2\,\hat e_1+j\,\hat e_2\right)e^{-j\vec k\cdot\vec r} \]</div>
<p>El desfase es \(+\pi/2\) (sentido a izquierdas con el convenio de los apuntes), pero las amplitudes son \(\sqrt2\) y 1: la polarización es <b>elíptica a izquierdas</b> con relación axial \(\sqrt2\approx1.41\), no circular. Puedes comprobarlo en el laboratorio de polarización con \(E_1=1\), \(E_2=0.71\), \(\Delta\phi=90^\circ\).</p>`},
{n:'Problema 5',t:'Polarización con cambio de base',kind:'polarización',sum:'Construir una base ortonormal transversal y proyectar el campo: circular a izquierdas.',topics:['cambio de base','circular'],links:['polarizacion','direccion'],
q:TX`<p>Una onda plana y uniforme cumple</p><div class="eq">\[ \vec E(\vec r)=\frac{E_0}{2}\left[-(\sqrt2+j)\hat x+(\sqrt2-j)\hat y+j\sqrt2\,\hat z\right]e^{-j\pi(x+y+\sqrt2z)} \]</div><p>Calculad su dirección de propagación, su frecuencia y su polarización.</p>`,
sol:TX`<p>\(\vec k=\pi(1,1,\sqrt2)\), \(|\vec k|=\pi\sqrt{1+1+2}=2\pi\) rad/m, \(\hat k=\left(\tfrac12,\tfrac12,\tfrac{\sqrt2}{2}\right)\), \(\lambda=1\) m y \(f=300\) MHz.</p>
<p><b>Base.</b> Se elige \(\hat e_1\perp\hat k\): \(\hat e_1=\frac{1}{\sqrt2}(-1,1,0)\), y \(\hat e_2=\hat k\times\hat e_1=\left(-\tfrac12,-\tfrac12,\tfrac{\sqrt2}{2}\right)\), de forma que \(\hat e_1\times\hat e_2=\hat k\).</p>
<p><b>Proyección.</b> Con \(\vec e=\frac12\left(-(\sqrt2+j),\sqrt2-j,j\sqrt2\right)\):</p>
<div class="eq">\[ \vec e\cdot\hat e_1=\frac{1}{2\sqrt2}\left[(\sqrt2+j)+(\sqrt2-j)\right]=1,\qquad \vec e\cdot\hat e_2=\frac14\left[(\sqrt2+j)-(\sqrt2-j)+2j\right]=j \]</div>
<div class="eq">\[ \vec E=E_0\left(\hat e_1+j\,\hat e_2\right)e^{-j\pi(x+y+\sqrt2z)} \]</div>
<p>Amplitudes iguales y desfase \(+\pi/2\): polarización <b>circular a izquierdas</b>. Si al agrupar se obtiene \(\hat e_1\times\hat e_2=-\hat k\), hay que cambiar el signo de uno de los vectores antes de aplicar la definición.</p>`},
{n:'Problema 6',t:'Campo H con k oblicuo',kind:'dirección de k',sum:'k = (π/6)(−1, 2, 1): número de onda, dirección y orientación del campo magnético.',topics:['vector de onda','ĥ = k̂ × ê'],links:['direccion','ondaplana'],
q:TX`<p>Calculad el vector dirección de propagación y la expresión del campo magnético de la onda plana con</p><div class="eq">\[ \vec E(x,y,z)=E_0(\hat x+\hat z)\,e^{-j\frac{\pi}{6}(-x+2y+z)} \]</div>`,
sol:TX`<p>\(\vec k=\frac\pi6(-1,2,1)\), \(|\vec k|=\frac\pi6\sqrt{1+4+1}=\frac{\pi}{\sqrt6}\approx1.28\) rad/m (\(\lambda=2\sqrt6\approx4.90\) m, \(f\approx61.2\) MHz) y</p>
<div class="eq">\[ \hat k=\frac{1}{\sqrt6}(-1,2,1),\qquad \hat k\cdot\hat e\propto-1+0+1=0\ \ \checkmark \]</div>
<div class="eq">\[ \hat h=\hat k\times\hat e=\frac{1}{\sqrt{12}}\begin{vmatrix}\hat x&\hat y&\hat z\\-1&2&1\\1&0&1\end{vmatrix}=\frac{1}{\sqrt3}(1,1,-1) \]</div>
<p>Como \(|\vec E|=\sqrt2\,E_0\):</p>
<div class="eq">\[ \vec H=\frac{1}{\eta_0}\hat k\times\vec E=\frac{\sqrt2\,E_0}{\sqrt3\,\eta_0}(\hat x+\hat y-\hat z)\,e^{-j\frac\pi6(-x+2y+z)} \]</div>`},
{n:'Problema 7',t:'Densidad de potencia',kind:'Poynting',sum:'El vector de Poynting medio de la onda del problema anterior normalizada.',topics:['Poynting','valor medio'],links:['poynting','energia'],
q:TX`<p>Calculad el vector densidad de potencia de la onda plana con campo eléctrico</p><div class="eq">\[ \vec E(x,y,z)=\frac{E_0}{\sqrt2}(\hat x+\hat z)\,e^{-j\frac\pi6(-x+2y+z)} \]</div>`,
sol:TX`<p>Para una onda plana, \(\vec S_{av}=\frac12\mathrm{Re}[\vec E\times\vec H^*]=\frac{|\vec E|^2}{2\eta_0}\hat k\). El módulo al cuadrado del campo es</p>
<div class="eq">\[ |\vec E|^2=\frac{E_0^2}{2}\,(1+1)\,\left|e^{-j\frac\pi6(\dots)}\right|^2=E_0^2 \]</div>
<div class="eq">\[ \vec S_{av}=\frac{E_0^2}{2\eta_0}\,\hat k=\frac{E_0^2}{2\eta_0}\cdot\frac{1}{\sqrt6}(-1,2,1)\ \text{W/m}^2 \]</div>
<p>El factor \(\tfrac12\) es el del promedio temporal: el valor de pico del Poynting instantáneo es \(E_0^2/\eta_0\).</p>`},
{n:'Problema 8',t:'Ángulo crítico y de Brewster',kind:'reflexión',sum:'De n₁ = 4 a n₂ = 2: los dos ángulos especiales.',topics:['Snell','Brewster','reflexión total'],links:['fresnel','snell'],
q:TX`<p>Una onda se propaga por un dieléctrico sin pérdidas con \(n_1=4\) y pasa a otro dieléctrico sin pérdidas con \(n_2=2\). Calculad el ángulo crítico y el ángulo de Brewster.</p>`,
sol:TX`<div class="eq">\[ \theta_c=\arcsin\frac{n_2}{n_1}=\arcsin\frac12=30^\circ,\qquad \theta_B=\arctan\frac{n_2}{n_1}=\arctan\frac12=26.57^\circ \]</div>
<p>Para \(\theta_i>30^\circ\) hay reflexión total; a \(26.57^\circ\) la componente paralela no se refleja. Como siempre que se pasa a un medio menos denso, \(\theta_B<\theta_c\).</p>`}]}];
const EXLINK={};for(const e of EXAMS)for(const it of e.items)for(const l of (it.links||[]))(EXLINK[l]=EXLINK[l]||[]).push([e.id,it.n]);

// ================= problemas del bloque 2 (líneas de transmisión) =================
EXAMS[0].items.push(
{n:'Problema 9',t:'Parámetros de un coaxial RG-58',kind:'propagación',bloque:2,sum:'Z₀, velocidad, longitud de onda y atenuación a partir de R, L, G y C.',topics:['γ y Z₀','bajas pérdidas'],links:['propagacion','coaxial'],
q:TX`<p>Un cable coaxial tiene, a 100 MHz, \(L=250\) nH/m, \(C=100\) pF/m, \(R=1.2\ \Omega\)/m y \(G=12.6\ \mu\)S/m. Calculad su impedancia característica, la velocidad de fase, la longitud de onda y la atenuación en dB por cada 100 m.</p>`,
sol:TX`<p>Se comprueba que es de bajas pérdidas: \(\omega L=157\ \Omega/\text{m}\gg R\) y \(\omega C=62.8\) mS/m \(\gg G\). Entonces</p>
<div class="eq">\[ Z_0\approx\sqrt{\frac LC}=\sqrt{\frac{250\cdot10^{-9}}{100\cdot10^{-12}}}=50\ \Omega,\qquad v_p=\frac{1}{\sqrt{LC}}=2\cdot10^8\ \text{m/s},\qquad \lambda=\frac{v_p}{f}=2\ \text{m} \]</div>
<div class="eq">\[ \alpha\approx\frac12\left(\frac{R}{Z_0}+GZ_0\right)=\frac12\left(0.024+0.00063\right)=0.0123\ \text{Np/m} \]</div>
<p>En decibelios, \(8.686\cdot0.0123=0.107\) dB/m, es decir, <b>10.7 dB cada 100 m</b>. Casi toda la atenuación viene de los conductores (\(R/Z_0\)).</p>`},
{n:'Problema 10',t:'Carga compleja: Γ, ROE y potencia',kind:'reflexión',bloque:2,sum:'Coeficiente de reflexión, relación de onda estacionaria y pérdidas de retorno de una carga 100 + j50 Ω.',topics:['Γ','ROE','return loss'],links:['cargada','potencia_lt'],
q:TX`<p>Una línea sin pérdidas de \(Z_0=50\ \Omega\) está cargada con \(Z_L=100+j50\ \Omega\). Calculad el coeficiente de reflexión en la carga, la ROE, las pérdidas de retorno y el porcentaje de la potencia incidente que llega a la carga.</p>`,
sol:TX`<div class="eq">\[ \Gamma=\frac{Z_L-Z_0}{Z_L+Z_0}=\frac{50+j50}{150+j50}=\frac{(50+j50)(150-j50)}{150^2+50^2}=0.4+j0.2=0.447\,e^{j26.57^\circ} \]</div>
<div class="eq">\[ S=\frac{1+|\Gamma|}{1-|\Gamma|}=\frac{1.447}{0.553}=2.62,\qquad RL=-20\log_{10}0.447=6.99\ \text{dB} \]</div>
<p>La fracción de potencia que llega a la carga es \(1-|\Gamma|^2=1-0.2=\) <b>80 %</b>; el 20 % se refleja (pérdida por desadaptación de 0.97 dB).</p>`},
{n:'Problema 11',t:'Impedancia de entrada a λ/8 y λ/4',kind:'impedancia de entrada',bloque:2,sum:'Desplazar la carga del problema anterior a lo largo de la línea.',topics:['Zin','inversor λ/4'],links:['zin','cuartoonda'],
q:TX`<p>Con la línea y la carga del problema 10, calculad la impedancia de entrada a \(\lambda/8\), a \(\lambda/4\) y a \(\lambda/2\) de la carga.</p>`,
sol:TX`<p>A \(\lambda/8\), \(\beta d=\pi/4\) y \(\tan\beta d=1\):</p>
<div class="eq">\[ Z_{in}=Z_0\frac{Z_L+jZ_0}{Z_0+jZ_L}=50\,\frac{100+j100}{50+j(100+j50)}=50\,\frac{100+j100}{j100}=50-j50\ \Omega \]</div>
<p>Se comprueba con \(\Gamma_{in}=\Gamma e^{-j\pi/2}=0.2-j0.4\): \(Z_0\frac{1+\Gamma_{in}}{1-\Gamma_{in}}=50\frac{1.2-j0.4}{0.8+j0.4}=50-j50\ \Omega\). A \(\lambda/4\) la línea invierte la impedancia y a \(\lambda/2\) la repite:</p>
<div class="eq">\[ Z_{in}(\lambda/4)=\frac{Z_0^2}{Z_L}=\frac{2500}{100+j50}=20-j10\ \Omega,\qquad Z_{in}(\lambda/2)=Z_L=100+j50\ \Omega \]</div>`},
{n:'Problema 12',t:'Stubs como bobina y condensador',kind:'stub',bloque:2,sum:'Longitud de un tramo en cortocircuito que sintetiza 5 nH o 2 pF a 1 GHz.',topics:['cortocircuito','reactancia'],links:['cortoabierto'],
q:TX`<p>Con una línea de \(Z_0=50\ \Omega\) y \(v_p=2\cdot10^8\) m/s terminada en cortocircuito, calculad la longitud mínima que presenta a 1 GHz (a) una bobina de 5 nH y (b) un condensador de 2 pF.</p>`,
sol:TX`<p>\(\lambda=v_p/f=20\) cm y \(Z_{in}=jZ_0\tan\beta d\).</p>
<p>(a) \(X=\omega L=2\pi\cdot10^9\cdot5\cdot10^{-9}=31.4\ \Omega\Rightarrow\tan\beta d=0.628\Rightarrow\beta d=0.561\) rad \(\Rightarrow d=\frac{0.561}{2\pi}\lambda=0.0893\lambda=\) <b>1.79 cm</b>.</p>
<p>(b) \(X=-\frac{1}{\omega C}=-79.6\ \Omega\Rightarrow\tan\beta d=-1.59\). La tangente es negativa en el segundo cuadrante: \(\beta d=\pi-1.010=2.132\) rad \(\Rightarrow d=0.339\lambda=\) <b>6.79 cm</b>.</p>
<p>Con un stub en <i>circuito abierto</i> el condensador sería mucho más corto: \(-Z_0\cot\beta d=-79.6\Rightarrow d=0.0893\lambda\), los mismos 1.79 cm. Los dos tipos están desplazados \(\lambda/4\).</p>`},
{n:'Problema 13',t:'Transformador de cuarto de onda',kind:'adaptación',bloque:2,sum:'Adaptar 100 Ω a 50 Ω a 2 GHz con un tramo coaxial, y la reflexión a 1.5 GHz.',topics:['λ/4','ancho de banda'],links:['cuartoonda','zin'],
q:TX`<p>Se quiere adaptar una carga de \(100\ \Omega\) a una línea de \(50\ \Omega\) a 2 GHz con un transformador de \(\lambda/4\) hecho con coaxial de polietileno (\(\varepsilon_r=2.25\)). Calculad su impedancia y su longitud, y el módulo del coeficiente de reflexión a 1.5 GHz.</p>`,
sol:TX`<div class="eq">\[ Z_1=\sqrt{Z_0R_L}=\sqrt{50\cdot100}=70.7\ \Omega,\qquad \lambda=\frac{c}{f\sqrt{\varepsilon_r}}=\frac{3\cdot10^8}{2\cdot10^9\cdot1.5}=10\ \text{cm}\ \Rightarrow\ l=2.5\ \text{cm} \]</div>
<p>A 1.5 GHz la longitud eléctrica es \(\beta l=\frac\pi2\cdot\frac{1.5}{2}=67.5^\circ\) y \(\tan\beta l=2.414\):</p>
<div class="eq">\[ Z_{in}=70.7\,\frac{100+j\,70.7\cdot2.414}{70.7+j\,100\cdot2.414}=53.95-j13.49\ \Omega,\qquad |\Gamma_{in}|=\left|\frac{Z_{in}-50}{Z_{in}+50}\right|=0.134 \]</div>
<p>Sin transformador \(|\Gamma|=1/3\); a 1.5 GHz el transformador todavía reduce la reflexión a menos de la mitad.</p>`},
{n:'Problema 14',t:'Potencia entregada con generador adaptado',kind:'desadaptación',bloque:2,sum:'Generador de 10 V y 50 Ω, línea de 50 Ω y carga de 100 Ω.',topics:['V₀⁺','potencia disponible'],links:['desadaptacion','potencia_lt'],
q:TX`<p>Un generador de \(V_g=10\) V (amplitud) y \(Z_g=50\ \Omega\) alimenta, a través de una línea sin pérdidas de \(50\ \Omega\), una carga de \(100\ \Omega\). Calculad la potencia que llega a la carga y compárala con la potencia disponible del generador. ¿Depende de la longitud de la línea?</p>`,
sol:TX`<p>Como \(Z_g=Z_0\), la onda reflejada en la carga se absorbe en el generador sin volver a reflejarse, y la onda progresiva es \(V_0^+=V_g\frac{Z_0}{Z_0+Z_g}=5\) V, sea cual sea la longitud.</p>
<div class="eq">\[ \Gamma_L=\frac{100-50}{100+50}=\frac13,\qquad P_L=\frac{|V_0^+|^2}{2Z_0}\left(1-|\Gamma_L|^2\right)=\frac{25}{100}\cdot\frac89=0.222\ \text{W} \]</div>
<p>La potencia disponible es \(P_{\max}=\frac{|V_g|^2}{8R_g}=0.25\) W: llega el <b>88.9 %</b> y <b>no depende de la longitud</b>. Si el generador no estuviera adaptado, sí dependería.</p>`},
{n:'Problema 15',t:'Diseño de coaxial y microstrip de 50 Ω',kind:'geometría',bloque:2,sum:'Radio del vivo de un coaxial y anchura de una pista en FR-4.',topics:['coaxial','microstrip'],links:['coaxial','microstrip'],
q:TX`<p>(a) Un coaxial con dieléctrico de polietileno (\(\varepsilon_r=2.25\)) tiene un radio exterior \(b=1.47\) mm. ¿Qué radio debe tener el conductor interior para que \(Z_0=50\ \Omega\)? (b) ¿Qué anchura debe tener una pista microstrip de \(50\ \Omega\) en FR-4 (\(\varepsilon_r=4.4\), \(d=1.6\) mm), y cuánto mide su longitud de onda a 2.4 GHz?</p>`,
sol:TX`<p>(a) \(Z_0=\frac{60}{\sqrt{\varepsilon_r}}\ln\frac ba\Rightarrow\ln\frac ba=\frac{50\cdot1.5}{60}=1.25\Rightarrow\frac ba=3.49\Rightarrow a=\) <b>0.421 mm</b>.</p>
<p>(b) Con la expresión de síntesis: \(A=\frac{50}{60}\sqrt{2.7}+\frac{3.4}{5.4}\left(0.23+\frac{0.11}{4.4}\right)=1.530\) y</p>
<div class="eq">\[ \frac Wd=\frac{8e^{A}}{e^{2A}-2}=1.91\ (\lt2,\ \text{rama correcta})\ \Rightarrow\ W=3.06\ \text{mm} \]</div>
<div class="eq">\[ \varepsilon_e=\frac{5.4}{2}+\frac{3.4}{2}\frac{1}{\sqrt{1+12/1.91}}=3.33,\qquad \lambda_g=\frac{c}{f\sqrt{\varepsilon_e}}=\frac{12.5\ \text{cm}}{1.825}=6.85\ \text{cm} \]</div>`},
{n:'Problema 16',t:'Localizar una avería con un TDR',kind:'reflectometría',bloque:2,sum:'Distancia y valor de una discontinuidad a partir del eco de un pulso.',topics:['pulso','Γ en el tiempo'],links:['pulso'],
q:TX`<p>Se inyecta un pulso en un cable de \(50\ \Omega\) con \(v_p=2\cdot10^8\) m/s y generador adaptado. En la entrada aparece un eco invertido, de la mitad de amplitud que el pulso, 500 ns después. ¿A qué distancia está la avería y qué resistencia la modela?</p>`,
sol:TX`<p>El eco recorre la distancia dos veces: \(d=\frac{v_pt}{2}=\frac{2\cdot10^8\cdot500\cdot10^{-9}}{2}=\) <b>50 m</b>.</p>
<p>El eco tiene amplitud \(\Gamma=-0.5\) respecto al pulso incidente (con el generador adaptado no hay más reflexiones):</p>
<div class="eq">\[ R=Z_0\frac{1+\Gamma}{1-\Gamma}=50\cdot\frac{0.5}{1.5}=16.7\ \Omega \]</div>
<p>Es una resistencia pequeña en paralelo con el resto del cable: un cortocircuito parcial, por ejemplo por humedad.</p>`});
for(const it of EXAMS[0].items)if(!it.bloque)it.bloque=1;
EXAMS[0].meta=EXAMS[0].items.length+' problemas · bloques 1 y 2';EXAMS[0].title='Problemas resueltos';
EXAMS[0].topics=['onda plana','polarización','Poynting','Brewster','línea cargada','impedancia de entrada','adaptación','geometrías de línea'];
EXAMS[0].intro='Los ocho problemas de los apuntes del bloque de Radiación (1 a 8) y ocho problemas de líneas de transmisión preparados para esta web (9 a 16), porque los apuntes de ese bloque no traen ejercicios. Intenta cada uno antes de abrir su solución.';
for(const k in EXLINK)delete EXLINK[k];for(const e of EXAMS)for(const it of e.items)for(const l of (it.links||[]))(EXLINK[l]=EXLINK[l]||[]).push([e.id,it.n]);

// ================= problemas del bloque 3 (guías de onda y carta de Smith) =================
EXAMS[0].items.push(
{n:'Problema 17',t:'Guía WR-90 a 10 GHz',kind:'guía rectangular',bloque:3,sum:'Frecuencias de corte, banda monomodo, β, λg, velocidades e impedancia del TE₁₀.',topics:['corte','λg','Z_TE'],links:['rectangular','dispersion'],
q:TX`<p>Una guía rectangular de aire tiene \(a=22.86\) mm y \(b=10.16\) mm. Calculad las frecuencias de corte de los modos TE₁₀, TE₂₀ y TE₀₁, la banda monomodo y, a 10 GHz, la constante de fase, la longitud de onda de la guía, las velocidades de fase y de grupo y la impedancia del modo TE₁₀.</p>`,
sol:TX`<div class="eq">\[ f_{c,10}=\frac{c}{2a}=6.56\ \text{GHz},\qquad f_{c,20}=\frac ca=13.12\ \text{GHz},\qquad f_{c,01}=\frac{c}{2b}=14.76\ \text{GHz} \]</div>
<p>La banda monomodo va de 6.56 a 13.12 GHz. A 10 GHz, \(k=2\pi f/c=209.4\) rad/m y \(k_c=\pi/a=137.4\) rad/m:</p>
<div class="eq">\[ \beta=\sqrt{k^2-k_c^2}=158.0\ \text{rad/m},\qquad \lambda_g=\frac{2\pi}{\beta}=39.8\ \text{mm}\ (\lambda=30\ \text{mm}) \]</div>
<div class="eq">\[ v_p=\frac\omega\beta=3.98\cdot10^8\ \text{m/s},\qquad v_g=\frac{c^2}{v_p}=2.26\cdot10^8\ \text{m/s},\qquad Z_{TE}=\frac{k\eta_0}{\beta}=499\ \Omega \]</div>`},
{n:'Problema 18',t:'Guía rellena de dieléctrico',kind:'atenuación',bloque:3,sum:'Nuevo corte y atenuación por el dieléctrico al rellenar la WR-90.',topics:['εr','α_d'],links:['atenuacion_guia','rectangular'],
q:TX`<p>La guía del problema 17 se rellena de un dieléctrico con \(\varepsilon_r=2.25\) y \(\tan\delta=10^{-3}\). Calculad la nueva frecuencia de corte del TE₁₀ y la atenuación debida al dieléctrico a 10 GHz. Compárala con la de las paredes de cobre de la guía vacía (0.11 dB/m).</p>`,
sol:TX`<p>El corte baja en \(\sqrt{\varepsilon_r}=1.5\): \(f_{c,10}=6.56/1.5=4.37\) GHz. A 10 GHz, \(k=\frac{2\pi f\sqrt{\varepsilon_r}}{c}=314.2\) rad/m y \(\beta=\sqrt{k^2-(\pi/a)^2}=282.5\) rad/m:</p>
<div class="eq">\[ \alpha_d=\frac{k^2\tan\delta}{2\beta}=\frac{314.2^2\cdot10^{-3}}{2\cdot282.5}=0.175\ \text{Np/m}=1.52\ \text{dB/m} \]</div>
<p>Unas catorce veces más que las pérdidas de las paredes: por eso las guías de potencia se dejan vacías (o con gas a presión).</p>`},
{n:'Problema 19',t:'Guía circular de 1 cm de radio',kind:'guía circular',bloque:3,sum:'Cortes de los primeros modos con las raíces de Bessel y banda monomodo.',topics:['Bessel','TE₁₁'],links:['circular'],
q:TX`<p>Una guía circular de aire tiene un radio \(a=1\) cm. Calculad las frecuencias de corte de los modos TE₁₁, TM₀₁, TE₂₁ y TE₀₁ y su banda monomodo.</p>`,
sol:TX`<p>\(f_c=\frac{p\,c}{2\pi a}\), con \(\frac{c}{2\pi a}=4.775\) GHz:</p>
<div class="eq">\[ \begin{gathered}f_{TE_{11}}=1.841\cdot4.775=8.79\ \text{GHz},\\ f_{TM_{01}}=2.405\cdot4.775=11.48\ \text{GHz},\quad f_{TE_{21}}=14.58\ \text{GHz},\quad f_{TE_{01}}=18.30\ \text{GHz}\end{gathered} \]</div>
<p>El dominante es el TE₁₁ y la banda monomodo va de <b>8.79 a 11.48 GHz</b>, más estrecha que la de la guía rectangular (no llega a una octava). El TM₁₁ tiene el mismo corte que el TE₀₁ (\(p_{11}=p'_{01}=3.832\)): son modos degenerados.</p>`},
{n:'Problema 20',t:'Lectura de la carta de Smith',kind:'carta de Smith',bloque:3,sum:'La carga 100 + j50 Ω en una línea de 50 Ω, resuelta sobre la carta.',topics:['Γ','ROE','Z_in'],links:['smithcarta','cargada','zin'],
q:TX`<p>Con la carta de Smith, para una carga \(Z_L=100+j50\ \Omega\) en una línea de \(50\ \Omega\), obtened \(\Gamma_L\), la ROE, la distancia de la carga al primer máximo y al primer mínimo de tensión, y la impedancia a \(0.1\lambda\) de la carga.</p>`,
sol:TX`<p>\(z_L=2+j1\): cruce de la circunferencia \(r=2\) con el arco \(x=1\). Medido desde el centro, \(|\Gamma_L|=0.447\) con un ángulo de 26.6°, es decir, \(\Gamma_L=0.4+j0.2\) (como en el problema 10).</p>
<p>La circunferencia de \(|\Gamma|=0.447\) corta el semieje real derecho en \(r=2.62\): <b>S = 2.62</b>. Para llegar a ese corte hay que girar 26.6° en sentido horario: \(d=\frac{26.6^\circ}{720^\circ}\lambda=\) <b>0.037λ</b> hasta el primer máximo, y \(0.037+0.25=\) <b>0.287λ</b> hasta el primer mínimo.</p>
<p>Girando \(0.1\lambda\) (72°) desde la carga, el punto queda en \(\Gamma=0.447\angle-45.4^\circ\), donde se lee \(z_{in}=1.40-j1.11\):</p>
<div class="eq">\[ Z_{in}(0.1\lambda)=50(1.40-j1.11)=69.9-j55.7\ \Omega \]</div>`},
{n:'Problema 21',t:'Stub simple en paralelo',kind:'adaptación',bloque:3,sum:'Adaptar 100 + j50 Ω con un stub en cortocircuito: distancia y longitud.',topics:['stub','admitancias'],links:['smithstub','cortoabierto'],
q:TX`<p>Adaptad la carga \(Z_L=100+j50\ \Omega\) a una línea de \(50\ \Omega\) con un stub en paralelo terminado en cortocircuito. Dad las dos soluciones (distancia a la carga \(d\) y longitud del stub \(l\)).</p>`,
sol:TX`<p>\(y_L=1/z_L=\frac{1}{2+j}=0.4-j0.2\): punto opuesto a \(z_L\). Girando hacia el generador se corta la circunferencia \(g=1\) en dos puntos:</p>
<ul><li><b>Solución 1</b>: \(d=0.199\lambda\), donde \(y=1+j1\). El stub debe aportar \(-j1\): \(-j\cot\beta l=-j1\Rightarrow\beta l=\pi/4\Rightarrow l=\) <b>0.125λ</b>.</li>
<li><b>Solución 2</b>: \(d=0.375\lambda\), donde \(y=1-j1\). El stub debe aportar \(+j1\): \(\cot\beta l=-1\Rightarrow l=\) <b>0.375λ</b>.</li></ul>
<p>Se prefiere la solución con las longitudes más cortas (la 1), porque la adaptación es menos sensible a la frecuencia.</p>`},
{n:'Problema 22',t:'Recubrimiento antirreflectante',kind:'ondas planas',bloque:3,sum:'El transformador de λ/4 aplicado a la luz: índice y espesor de la capa.',topics:['λ/4','incidencia normal'],links:['smithcapas','normal','cuartoonda'],
q:TX`<p>Se quiere eliminar la reflexión de la luz de 600 nm que incide normalmente desde el aire sobre un vidrio de \(n=1.5\). Calculad la reflectancia sin tratamiento y el índice y el espesor de una capa antirreflectante de una sola lámina.</p>`,
sol:TX`<p>Sin capa (bloque 1): \(\Gamma=\frac{1-n}{1+n}=-0.2\), reflectancia \(|\Gamma|^2=\) <b>4 %</b>.</p>
<p>La capa es un transformador de \(\lambda/4\) (bloque 2) entre \(\eta_0\) y \(\eta_0/1.5\): \(\eta_1=\sqrt{\eta_0\cdot\eta_0/1.5}\Rightarrow n_1=\sqrt{1.5}=\) <b>1.225</b>, con espesor de un cuarto de la longitud de onda <i>dentro</i> de la capa:</p>
<div class="eq">\[ t=\frac{\lambda_0}{4n_1}=\frac{600\ \text{nm}}{4\cdot1.225}=122.5\ \text{nm} \]</div>
<p>En la carta, el punto del vidrio (\(z=0.667\)) gira media vuelta alrededor de \(z_1=0.816\) y termina en el centro. En la práctica se usa MgF₂ (\(n=1.38\)), que deja algo más de un 1 % de reflexión.</p>`});
for(const it of EXAMS[0].items)if(!it.bloque)it.bloque=1;
EXAMS[0].meta=EXAMS[0].items.length+' problemas · bloques 1, 2 y 3';
EXAMS[0].topics=['onda plana','polarización','línea cargada','adaptación','guía rectangular','guía circular','carta de Smith'];
EXAMS[0].intro='Los ocho problemas de los apuntes del bloque de Radiación (1 a 8) y catorce problemas preparados para esta web: líneas de transmisión (9 a 16) y guías de onda y carta de Smith (17 a 22). Intenta cada uno antes de abrir su solución.';
for(const k in EXLINK)delete EXLINK[k];for(const e of EXAMS)for(const it of e.items)for(const l of (it.links||[]))(EXLINK[l]=EXLINK[l]||[]).push([e.id,it.n]);

window.EXFIG={"f14Ene_c": "img/ex/f14Ene_c.jpg", "f14Ene_corner": "img/ex/f14Ene_corner.jpg", "f2016_circ": "img/ex/f2016_circ.jpg", "f2016_prism": "img/ex/f2016_prism.jpg", "f25Ene_c1": "img/ex/f25Ene_c1.jpg", "f25Ene_c2": "img/ex/f25Ene_c2.jpg", "f28Ene_c1": "img/ex/f28Ene_c1.jpg", "f28Ene_c2": "img/ex/f28Ene_c2.jpg", "f28Ene_f1": "img/ex/f28Ene_f1.jpg", "f28Ene_f2": "img/ex/f28Ene_f2.jpg", "f30Ene": "img/ex/f30Ene.jpg", "fDic19_annex": "img/ex/fDic19_annex.jpg", "fDic19_ant": "img/ex/fDic19_ant.jpg", "fDic19_circ": "img/ex/fDic19_circ.jpg", "fDic20_circ": "img/ex/fDic20_circ.jpg", "fDic20_topo": "img/ex/fDic20_topo.jpg", "fEne17_circ": "img/ex/fEne17_circ.jpg", "fEne17_graph": "img/ex/fEne17_graph.jpg", "fEne18_adas": "img/ex/fEne18_adas.jpg", "fEne18_ant": "img/ex/fEne18_ant.jpg", "fEne18_ring": "img/ex/fEne18_ring.jpg", "fEne21_c2": "img/ex/fEne21_c2.jpg", "fEne21_circ": "img/ex/fEne21_circ.jpg", "fEne21_fig": "img/ex/fEne21_fig.jpg", "fEne22A": "img/ex/fEne22A.jpg", "fEne22B": "img/ex/fEne22B.jpg", "fEne23_plane": "img/ex/fEne23_plane.jpg", "fEne23_sch": "img/ex/fEne23_sch.jpg", "fEne24_c1": "img/ex/fEne24_c1.jpg", "fEne24_c2": "img/ex/fEne24_c2.jpg", "fFeb23_grid": "img/ex/fFeb23_grid.jpg", "fFeb23_sch": "img/ex/fFeb23_sch.jpg", "fFeb23_slab": "img/ex/fFeb23_slab.jpg", "fFeb23_small": "img/ex/fFeb23_small.jpg", "fNov16": "img/ex/fNov16.jpg", "fNov23_c1": "img/ex/fNov23_c1.jpg", "fNov23_c2": "img/ex/fNov23_c2.jpg", "fNov24_c1": "img/ex/fNov24_c1.jpg", "fNov24_c2": "img/ex/fNov24_c2.jpg", "fOct25": "img/ex/fOct25.jpg"};
// ================= exámenes resueltos (1/3): 2016–2018 =================
const FIG=(k,alt)=>`<figure class="exfig"><img src="${(window.EXFIG||{})[k]||''}" alt="${alt}" loading="lazy"><figcaption>${alt}</figcaption></figure>`;
const XP=(l,q,sol)=>({l,q,sol});
const EXAMENES=[];
const exam=o=>{EXAMENES.push(Object.assign({exam:true,kind:'Examen',img:['helix','osc','pins','spec'][EXAMENES.length%4]},o));};

exam({id:'e2016ene',year:'2016',short:'ene 16',title:'Examen final · enero de 2016',date:'22 de enero de 2016',meta:'4 problemas · 4 h',topics:['línea con generador','transformador λ/4','prisma y Brewster','polarización'],
intro:'Examen final de 4 horas (12:00–16:00). Puntuación: 2.5 + 2.5 + 3.5 + 1.5. La solución de cada apartado está oculta hasta que la pidas.',
items:[
{n:'Problema 1',links:['cargada','desadaptacion','propagacion'],q:TX`<p>Una línea coaxial con \(L=288.67\) nH/m y \(C=115.47\) pF/m se conecta a un generador de impedancia interna \(Z_g=50\ \Omega\) y tensión en circuito abierto de 12 V. El extremo opuesto se carga con una resistencia \(R_L\) desconocida. Si se varía la frecuencia del generador desde 0, aparece el primer máximo de tensión (8 V) a 250 MHz y el primer mínimo a 500 MHz.</p>`,
parts:[XP('1.','Impedancia característica y permitividad del dieléctrico.',TX`<div class="eq">\[ Z_0=\sqrt{\frac LC}=\sqrt{\frac{288.67\cdot10^{-9}}{115.47\cdot10^{-12}}}=50\ \Omega,\qquad v_p=\frac{1}{\sqrt{LC}}=1.732\cdot10^8\ \text{m/s}\ \Rightarrow\ \varepsilon_r=\left(\frac{c}{v_p}\right)^2=3 \]</div>`),
XP('2.','Longitud de la línea en cm.',TX`<p>Las tensiones son las medidas en la entrada (con \(Z_g=Z_0\) la de la carga no depende de la frecuencia). En continua la línea no existe y \(Z_{in}=R_L\); la impedancia de entrada se repite cada vez que \(\beta l=n\pi\) y vale \(Z_0^2/R_L\) cuando \(\beta l=\pi/2+n\pi\). El primer extremo (250 MHz) es por tanto \(\beta l=\pi/2\) y el siguiente (500 MHz) \(\beta l=\pi\):</p><div class="eq">\[ l=\frac{\lambda(250\ \text{MHz})}{4}=\frac{1.732\cdot10^8}{4\cdot250\cdot10^6}=0.1732\ \text{m}=17.32\ \text{cm} \]</div>`),
XP('3.','Relación de onda estacionaria.',TX`<p>Con generador adaptado, \(V_0^+=V_g/2=6\) V y \(|V_{in}|=6\,|1+\Gamma e^{-j2\beta l}|\) oscila entre \(6(1+|\Gamma|)=8\) V y \(6(1-|\Gamma|)=4\) V:</p><div class="eq">\[ |\Gamma|=\frac13,\qquad S=\frac{V_{\max}}{V_{\min}}=\frac{1+1/3}{1-1/3}=2 \]</div>`),
XP('4.','Resistencia de carga.',TX`<p>El máximo de la entrada aparece en \(\beta l=\pi/2\), donde \(\Gamma_{in}=\Gamma e^{-j\pi}=-\Gamma\) debe ser positivo: \(\Gamma=-1/3\), así que \(R_L\lt Z_0\):</p><div class="eq">\[ R_L=Z_0\frac{1+\Gamma}{1-\Gamma}=50\cdot\frac{2/3}{4/3}=25\ \Omega \]</div><p>Comprobación: a 250 MHz \(Z_{in}=Z_0^2/R_L=100\ \Omega\) y \(V_{in}=12\cdot\frac{100}{150}=8\) V.</p>`),
XP('5.','Con \\(Z_0=50\\ \\Omega\\), \\(R_L=100\\ \\Omega\\), \\(\\alpha=0.2\\) dB/m y \\(l=2\\) m: tensiones máxima y mínima medidas en la entrada.',TX`<p>\(\Gamma_L=\frac{100-50}{150}=\frac13\). La onda reflejada recorre 4 m de ida y vuelta: \(0.8\) dB, así que en la entrada \(|\Gamma_{in}|=\frac13\cdot10^{-0.8/20}=0.304\). Con generador adaptado \(V_0^+=6\) V en la entrada:</p><div class="eq">\[ V_{\max}=6(1+0.304)=7.82\ \text{V},\qquad V_{\min}=6(1-0.304)=4.18\ \text{V} \]</div><p>Las pérdidas reducen la ROE vista desde el generador (de 2 a 1.87).</p>`)]},
{n:'Problema 2',links:['cuartoonda','desadaptacion','perdidas'],q:TX`<p>En el circuito de la figura, la línea de cuarto de onda no tiene pérdidas y su finalidad es adaptar la carga al tramo de línea con pérdidas (\(l_1=10\) m, \(Z_0=50\ \Omega\), \(\varepsilon_r=4\), \(A=0.3\) dB/m). \(V_g=10\) V, \(Z_g=50\ \Omega\), \(f=5\) GHz, \(Z_L=50+j50\ \Omega\) con una susceptancia \(jB\) en paralelo.</p>${FIG('f2016_circ','Generador, línea con pérdidas, transformador λ/4 y carga con susceptancia en paralelo')}`,
parts:[XP('1.','Valor de la susceptancia \\(B\\).',TX`<p>El transformador de \(\lambda/4\) solo adapta cargas reales, así que \(jB\) debe anular la parte imaginaria de la admitancia de la carga:</p><div class="eq">\[ Y_L=\frac{1}{50+j50}=0.01-j0.01\ \text{S}\ \Rightarrow\ B=+0.01\ \text{S},\qquad Y=0.01\ \text{S}\to R=100\ \Omega \]</div>`),
XP('2.','Bobina o condensador según el signo de \\(B\\).',TX`<p>\(B\gt0\) es capacitiva: \(C=\frac{B}{\omega}=\frac{0.01}{2\pi\cdot5\cdot10^9}=0.318\) pF.</p>`),
XP('3.','Impedancia \\(Z_0\'\\) que adapta la carga.',TX`<div class="eq">\[ Z_0'=\sqrt{Z_0R}=\sqrt{50\cdot100}=70.7\ \Omega \]</div>`),
XP('4.','Potencia en la carga en mW y dBm.',TX`<p>La línea de entrada ve 50 Ω y el generador está adaptado: \(V_0^+=V_g/2=5\) V y entran \(P=\frac{25}{2\cdot50}=250\) mW (24 dBm). La línea pierde \(0.3\cdot10=3\) dB y el resto no tiene pérdidas:</p><div class="eq">\[ P_L=250\cdot10^{-0.3}=125.3\ \text{mW}=20.98\ \text{dBm} \]</div>`),
XP('5.','Ondas progresiva y regresiva en los extremos de la línea de la izquierda.',TX`<p>Adaptada: no hay regresiva, \(V^-=0\) en toda la línea. Con \(\beta=\frac{2\pi f\sqrt{\varepsilon_r}}{c}=209.4\) rad/m, \(\beta l_1=2094.4\) rad \(=333\frac13\) vueltas, es decir, un retraso de 120°:</p><div class="eq">\[ V^+(-l_1)=5\angle0^\circ\ \text{V},\qquad V^+(0)=5\cdot10^{-3/20}\angle-120^\circ=3.54\angle-120^\circ\ \text{V} \]</div>`),
XP('6.','Ondas progresiva y regresiva en los extremos de la línea de la derecha.',TX`<p>Con \(Z_0'=70.7\ \Omega\) y carga equivalente de 100 Ω: \(\Gamma'=\frac{100-70.7}{170.7}=0.172\). En \(z=0\) el coeficiente vale \(-0.172\) y la tensión total es \(3.54\angle-120^\circ\):</p><div class="eq">\[ V'^+(0)=\frac{3.54\angle-120^\circ}{1-0.172}=4.27\angle-120^\circ,\qquad V'^-(0)=-0.172\,V'^+(0)=0.733\angle60^\circ \]</div><div class="eq">\[ V'^+(l_2)=4.27\angle150^\circ,\qquad V'^-(l_2)=\Gamma'V'^+(l_2)=0.733\angle150^\circ\ \text{V} \]</div><p>Comprobación: \(|V(l_2)|=5.0\) V y \(\frac{5^2}{2\cdot100}=125\) mW.</p>`)]},
{n:'Problema 3',links:['fresnel','snell'],q:TX`<p>Un haz láser incide sobre el prisma de la figura (origen en el punto de incidencia). El rayo es una onda plana \(\vec E=\hat xE_0e^{-j\beta_0z}\). Si la onda que sale del prisma tiene la misma potencia que la incidente:</p>${FIG('f2016_prism','Prisma de índice n₂ = √3 sobre un medio n₃')}`,
parts:[XP('1.','Ángulo \\(\\alpha\\) del prisma y condición sobre \\(n_3\\).',TX`<p>Para no perder potencia, en las caras 1 y 3 no debe haber reflexión y en la 2 la reflexión debe ser total. El campo \(\hat x\) está en el plano de incidencia (polarización paralela), así que basta incidir en el ángulo de Brewster:</p><div class="eq">\[ \theta_B=\arctan\frac{n_2}{n_1}=\arctan\sqrt3=60^\circ\ \Rightarrow\ \alpha=90^\circ-\theta_B=30^\circ,\qquad \theta_t=30^\circ \]</div><p>Dentro, el rayo baja 30° respecto a la horizontal e incide sobre la base con 60°. Para reflexión total: \(n_2\sin60^\circ\gt n_3\Rightarrow n_3\lt1.5\).</p>`),
XP('2.','Campo transmitido a través de la superficie 1.',TX`<div class="eq">\[ \tau_\parallel=\frac{2n_1\cos\theta_i}{n_1\cos\theta_t+n_2\cos\theta_i}=\frac{1}{\sqrt3},\qquad \vec E_t=\frac{E_0}{\sqrt3}\left(\tfrac{\sqrt3}{2}\hat x+\tfrac12\hat z\right)e^{-j\sqrt3k_0\left(\frac{\sqrt3}{2}z-\frac12x\right)} \]</div><p>Comprobación de potencia: \(\frac{|E_t|^2\cos\theta_t}{\eta_2}=\frac{E_0^2}{3}\cdot\frac{\sqrt3\cdot\sqrt3/2}{\eta_0}=\frac{E_0^2\cos\theta_i}{\eta_0}\).</p>`),
XP('3.','Campo reflejado en la superficie 2.',TX`<p>Reflexión total: \(|\rho_\parallel|=1\) y solo cambia la fase, que depende de \(n_3\) (\(\cos\theta_t=-j\sqrt{(n_2/n_3)^2\sin^2\theta_i-1}\)). El rayo sube 30°:</p><div class="eq">\[ \vec E_r=\frac{E_0}{\sqrt3}e^{j\phi_\parallel}\left(-\tfrac{\sqrt3}{2}\hat x+\tfrac12\hat z\right)e^{-j\sqrt3k_0\left[\frac{\sqrt3}{2}z+\frac12(x-x_B)\right]}e^{j\varphi_B} \]</div><p>con \(x_B\) la cota de la base y \(\varphi_B\) la fase acumulada hasta el punto de reflexión.</p>`),
XP('4.','Campo transmitido a través de la superficie 3.',TX`<p>En la cara 3 el rayo incide con 30°, el ángulo de Brewster desde dentro (\(\arctan(1/\sqrt3)\)): \(\tau_\parallel=\frac{2n_2\cos30^\circ}{n_2\cos60^\circ+n_1\cos30^\circ}=\sqrt3\). Sale horizontal y con la amplitud original:</p><div class="eq">\[ \vec E_{out}=\hat x\,E_0e^{j\Phi}e^{-jk_0z},\qquad \tfrac{1}{\sqrt3}\cdot1\cdot\sqrt3=1 \]</div><p>\(\Phi\) recoge la fase del camino por el prisma y la de la reflexión total.</p>`)]},
{n:'Problema 4',links:['polarizacion'],q:TX`<p>Determinad la polarización de la onda \(\vec E(\vec r)=E_0\left((1+j\sqrt2)\hat x+j(j+1)\hat y\right)e^{-j\beta z}\).</p>`,
sol:TX`<p>\(j(j+1)=-1+j\). Las componentes son \(E_x=1+j\sqrt2=\sqrt3\angle54.7^\circ\) y \(E_y=-1+j=\sqrt2\angle135^\circ\): amplitudes distintas y desfase \(\Delta\phi=135^\circ-54.7^\circ=80.3^\circ\).</p><p>Polarización <b>elíptica</b>. Con \(\hat e_1=\hat x\), \(\hat e_2=\hat y\) (\(\hat e_1\times\hat e_2=\hat z=\hat k\)) y \(\sin\Delta\phi\gt0\): sentido <b>a izquierdas</b>. Relación axial 1.30, eje mayor inclinado 19.8° respecto a \(\hat x\).</p>`}]});

exam({id:'e2016nov',year:'2016',short:'nov 16',title:'Parcial · noviembre de 2016',date:'19 de noviembre de 2016',meta:'1 problema · 2 h',topics:['ángulo crítico','polarización elíptica','onda transmitida'],
intro:'Parcial de 2 horas con un único problema de incidencia oblicua.',
items:[{n:'Problema 1',links:['fresnel','snell','polarizacion'],q:TX`<p>Una onda plana de 300 MHz se propaga según \(\hat k_i=(2\hat x+\sqrt3\hat y-3\hat z)/4\) e incide justo con el ángulo crítico desde un dieléctrico sobre el aire. La superficie de separación está en el plano YZ. La onda tiene relación axial \(R=2\) y densidad de potencia media 7.66 mW/m².</p>${FIG('fNov16','Geometría: superficie en el plano YZ, normal según x')}`,
parts:[XP('a)','Ángulo de incidencia, permitividad e índice del medio 1.',TX`<p>La normal es \(\hat x\): \(\cos\theta_i=\hat k_i\cdot\hat x=\frac24\Rightarrow\theta_i=60^\circ\). Es el crítico: \(\sin60^\circ=\frac{1}{n_1}\Rightarrow n_1=1.155\), \(\varepsilon_{r1}=4/3\).</p>`),
XP('b)','Vectores unitarios paralelo y perpendicular al plano de incidencia.',TX`<div class="eq">\[ \hat e_\perp=\frac{\hat k_i\times\hat x}{|\hat k_i\times\hat x|}=\left(0,-\tfrac{\sqrt3}{2},-\tfrac12\right),\qquad \hat e_\parallel=\hat e_\perp\times\hat k_i=\frac{2\sqrt3\hat x-\hat y+\sqrt3\hat z}{4} \]</div><p>(Los signos dependen del sentido elegido en el esquema.)</p>`),
XP('c)','Desfase entre las componentes paralela y perpendicular.',TX`<p>Para que los ejes de la elipse coincidan con \(\hat e_\perp\) y \(\hat e_\parallel\) las componentes deben estar en cuadratura: \(\Delta\phi=\pm90^\circ\), con \(|E_\perp|=2|E_\parallel|\) (eje mayor perpendicular al plano).</p>`),
XP('d)','Expresión de la onda incidente.',TX`<p>\(\eta_1=\eta_0/n_1=326.5\ \Omega\); \(|E|^2=2\eta_1S=5\Rightarrow|E_\perp|=2\), \(|E_\parallel|=1\) V/m. Con \(k_1=2\pi n_1/\lambda_0=7.26\) rad/m:</p><div class="eq">\[ \vec E_i=\left(2\hat e_\perp\pm j\,\hat e_\parallel\right)e^{-j7.26\,\hat k_i\cdot\vec r}\ \text{V/m} \]</div>`),
XP('e)','Expresión de la onda transmitida.',TX`<p>En el ángulo crítico \(\theta_t=90^\circ\): la onda transmitida es rasante, viaja por la superficie según \(\hat k_t=(0,\tfrac12,-\tfrac{\sqrt3}{2})\) con \(k_0=2\pi\). Con \(\cos\theta_t=0\): \(\tau_\perp=2\) y \(\tau_\parallel=2n_1/n_2=2.31\); la componente paralela queda según la normal \(\hat x\):</p><div class="eq">\[ \vec E_t=\left(4\,\hat e_\perp\pm j\,2.31\,\hat x\right)e^{-j2\pi\left(\frac y2-\frac{\sqrt3}{2}z\right)} \]</div><p>No transporta potencia media a través de la superficie.</p>`)]}]});

const T17=[
['La propagación de una onda electromagnética va a requerir dos conductores…',['Solo si se trata de una onda TEM.','En cualquier situación.','Solo si presenta componentes longitudinales.','La onda nunca requiere conductores.'],0,'Una TEM guiada necesita al menos dos conductores (su campo transversal es el estático entre ellos). Los modos TE y TM viajan por guías de un conductor, y en el espacio libre no hace falta ninguno.'],
['Respecto a una línea microstrip, ¿qué característica es cierta?',['Z₀ es mayor si la pista es más ancha.','Z₀ es mayor si la pista es más estrecha.','Z₀ no depende de la anchura.','Z₀ es mayor si la permitividad aumenta.'],1,'Pista más estrecha → menos capacidad por unidad de longitud → \\(Z_0=\\sqrt{L/C}\\) mayor.'],
['Respecto a una línea coaxial, ¿qué es cierto?',['Con la misma relación de radios, con aire Z₀ es mayor.','Con la misma relación de radios, con aire Z₀ es menor.','Con aire tiene peores pérdidas.','Ninguna de las anteriores.'],0,'\\(Z_0=\\frac{60}{\\sqrt{\\varepsilon_r}}\\ln\\frac ba\\): con \\(\\varepsilon_r=1\\) es la mayor.'],
['¿Qué es cierto para una línea cargada en un extremo?',['E y H son periódicos cada media longitud de onda.','La impedancia a media longitud de onda no depende de Z₀.','Hace de inversor de impedancias con media longitud de onda.','Ninguna de las anteriores.'],1,'\\(Z_{in}(\\lambda/2)=Z_L\\) para cualquier \\(Z_0\\). El inversor es el tramo de \\(\\lambda/4\\), y los fasores cambian de signo cada \\(\\lambda/2\\).'],
['Línea de 50 Ω con carga 50 + j75 Ω. Coeficiente de reflexión en la carga:',['Γ = 0.6 exp(j·0.2952π)','Γ = −0.6 exp(j·0.2952π)','Γ = 0.6 exp(−j·0.2952π)','Ninguna'],0,'\\(\\Gamma=\\frac{j75}{100+j75}=0.36+j0.48=0.6\\angle53.13^\\circ=0.6e^{j0.2952\\pi}\\).'],
['Misma línea: coeficiente a 0.25λ de la carga.',['Γ = 0.6 exp(+j0.705π)','Γ = −0.6 exp(j0.705π)','Γ = 0.6 exp(−j0.705π)','Ninguna'],2,'Girar \\(2\\beta d=\\pi\\): \\(0.6e^{j(0.2952-1)\\pi}=0.6e^{-j0.705\\pi}\\).'],
['Impedancia de entrada de una línea de impedancia 2Z₀ y longitud eléctrica infinita:',['2Z₀','Z₀','Z₀/2','No se puede calcular.'],0,'Una línea infinita solo tiene onda progresiva: \\(Z_{in}\\) es su impedancia característica.'],
['Línea de 50 Ω con carga 100 − j50 Ω; la onda incidente transporta 5 W. Potencia en la carga:',['10 W','5.528 W','4 W','4.4720 W'],2,'\\(\\Gamma=\\frac{50-j50}{150-j50}=0.4-j0.2\\), \\(|\\Gamma|^2=0.2\\): \\(P_L=5(1-0.2)=4\\) W.'],
['Misma línea: potencia de la onda reflejada hacia el generador.',['0 W','1 W','2 W','5 W'],1,'\\(P^-=|\\Gamma|^2P^+=0.2\\cdot5=1\\) W.'],
['Respecto a una línea cargada arbitrariamente:',['La impedancia es constante a lo largo de la línea.','El coeficiente de reflexión es constante.','La tensión es constante.','La impedancia característica es constante.'],3,'Lo único constante es \\(Z_0\\) (y el módulo de Γ, no su fase).'],
['Valor de b para que \\(\\vec E=E_0(\\hat x+\\hat y+i\\hat y+i\\hat x+b\\hat z)e^{-j\\pi(2x-y+z)}\\) sea TEM:',['b = 1 + i','b = 0','b = 1 − i','b = −1 − i'],3,'\\(\\vec k\\propto(2,-1,1)\\): \\(2(1+i)-(1+i)+b=0\\Rightarrow b=-1-i\\).'],
['Polarización de \\(\\vec E=E_0(\\hat x+\\hat y+i\\hat y+i\\hat x)e^{j\\pi z}\\):',['No es onda plana porque el exponente es positivo.','Circular a izquierdas.','Circular a derechas.','Lineal.'],3,'\\(\\vec E=(1+i)E_0(\\hat x+\\hat y)\\): las dos componentes en fase. El signo del exponente solo indica que viaja hacia −z.'],
['Escoger la verdadera:',['La onda estacionaria no es TEM.','La estacionaria se debe a la superposición en fase de progresiva y regresiva.','La estacionaria se debe a la superposición de la progresiva y la regresiva.','La estacionaria tiene los mismos máximos para E y H.'],2,'Es la suma de las dos ondas, con fases que varían con la posición; los máximos de E y de H están desplazados λ/4.'],
['¿Cuál es correcta?',['La impedancia característica de una línea con pérdidas es compleja.','La constante de propagación con pérdidas tiene parte real pero no imaginaria.','Una línea uniforme no mantiene sus características a lo largo.','Todas son falsas.'],0,'\\(Z_0=\\sqrt{(R+j\\omega L)/(G+j\\omega C)}\\) es compleja salvo en el caso sin distorsión.'],
['\\(\\vec E=E_0(\\hat x-j\\hat y)e^{-j\\vec k\\cdot\\vec r}\\) con \\(E_0=1\\) V/m en un dieléctrico de \\(\\varepsilon_r=9\\). Densidad de potencia:',['1/240π W/m²','1/60π W/m²','1/120π W/m²','1/40π W/m²'],3,'\\(|\\vec E|^2=2\\), \\(\\eta=120\\pi/3=40\\pi\\): \\(S=\\frac{2}{2\\cdot40\\pi}=\\frac{1}{40\\pi}\\).'],
['Onda en un dieléctrico que incide sobre un conductor. La onda estacionaria:',['Sus máximos no dependen de la frecuencia.','Los máximos de E y H coinciden.','El máximo de E está a λ/2 del conductor.','Los máximos de E y H están desfasados 90°.'],3,'E tiene nulos en el conductor y máximos a λ/4; H al revés: desplazados λ/4 (90° de fase).'],
['Onda que incide oblicuamente sobre un plano conductor:',['El coeficiente de reflexión depende del ángulo.','Es independiente del ángulo de incidencia.','Puede anularse a partir de cierto ángulo.','Vale siempre +1.'],1,'En un conductor perfecto \\(|\\Gamma|=1\\) para cualquier ángulo (no hay Brewster).'],
['Onda que recorre una longitud eléctrica de 180°:',['El fasor se desfasa 2π.','El fasor se desfasa π.','El fasor es invariante.','No depende de la longitud eléctrica.'],1,'Longitud eléctrica = desfase: 180° = π.'],
['El producto vectorial de dos vectores unitarios no perpendiculares:',['Es unitario y perpendicular a ambos.','Es unitario y no perpendicular.','No es unitario y es perpendicular a ambos.','Es unitario y perpendicular solo a u₁.'],2,'\\(|\\hat u_1\\times\\hat u_2|=\\sin\\theta\\lt1\\).'],
['Onda en un dieléctrico con conductividad no nula:',['Viaja indefinidamente gracias a la conductividad.','Se atenúa con la distancia.','La constante de propagación es imaginaria pura.','Ninguna es correcta.'],1,'\\(\\gamma=\\alpha+j\\beta\\) con \\(\\alpha\\gt0\\).']];
const mcItems=(arr,ex)=>arr.map(([q,o,a,s],i)=>({n:'Pregunta '+(i+1),q:'<p>'+q+'</p>',opts:o,ans:a,sol:'<p>'+s+'</p>'+(ex&&ex[i+1]?'<p class="note">'+ex[i+1]+'</p>':'')}));
exam({id:'e2017enet',year:'2017',short:'ene 17 test',title:'Test · enero de 2017',date:'23 de enero de 2017',kind:'Test',meta:'20 preguntas · 1 h 15',topics:['líneas','ondas planas','polarización','conductores'],
intro:'Test de 1 h 15 min; cada respuesta incorrecta resta 1/3. Elige tu respuesta antes de abrir la solución.',items:mcItems(T17)});

exam({id:'e2017enep',year:'2017',short:'ene 17',title:'Problemas · enero de 2017',date:'23 de enero de 2017',meta:'2 problemas · 2 h',topics:['stubs en paralelo','onda estacionaria','polarización','reflexión en conductor'],
intro:'Parte de problemas (2 horas, en hojas separadas).',
items:[{n:'Problema 1',links:['cortoabierto','cargada','zin'],q:TX`<p>Líneas sin pérdidas. Fuente de 100 W con impedancia 50 Ω a 300 MHz, conectada mediante un tramo de \(\lambda/2\) de línea de 50 Ω (\(v_p=3\cdot10^8\) m/s) a una carga formada por dos tramos de la misma línea en paralelo: uno en cortocircuito de \(\lambda/8\) y otro en circuito abierto de \(3\lambda/8\).</p>${FIG('fEne17_circ','Línea de λ/2 cargada con dos stubs en paralelo')}`,
parts:[XP('(a)','Impedancia de la carga total en el punto de unión.',TX`<div class="eq">\[ Z_{cc}=jZ_0\tan\frac\pi4=j50,\qquad Z_{ca}=-jZ_0\cot\frac{3\pi}{4}=+j50\ \Rightarrow\ Z_L=j50\parallel j50=j25\ \Omega \]</div>`),
XP('(b)','Impedancia de entrada vista por la fuente.',TX`<p>Un tramo de \(\lambda/2\) repite la carga: \(Z_{in}=j25\ \Omega\).</p>`),
XP('(c)','Potencia disipada en la carga.',TX`<p>La carga es reactiva pura: <b>0 W</b>. Toda la potencia incidente se refleja (\(|\Gamma|=1\)).</p>`),
XP('(d)','Con la onda de tensión de la figura (LT de 50 Ω en aire): magnitud del coeficiente de reflexión.',TX`${FIG('fEne17_graph','Onda estacionaria medida: máximos de 50 V y mínimos de 10 V')}<div class="eq">\[ S=\frac{50}{10}=5\ \Rightarrow\ |\Gamma|=\frac{S-1}{S+1}=\frac46=0.667 \]</div>`),
XP('(e)','Frecuencia de la fuente.',TX`<p>Dos máximos consecutivos (−75 cm y −25 cm) distan \(\lambda/2=50\) cm: \(\lambda=1\) m y \(f=c/\lambda=300\) MHz.</p>`)]},
{n:'Problema 2',links:['direccion','polarizacion','conductor'],q:TX`<p>El fasor de campo eléctrico de una onda en el vacío es</p><div class="eq">\[ \vec E(x,y,z)=\frac{E_0}{2}\left[(\sqrt2+j)\hat x+(\sqrt2-j)\hat y+j\sqrt2\hat z\right]e^{j\pi(x+y+\sqrt2z)} \]</div><p>siendo \(E_0\) real.</p>`,
parts:[XP('a)','Frecuencia de la onda.',TX`<p>\(|\vec k|=\pi\sqrt{1+1+2}=2\pi\) rad/m: \(\lambda=1\) m, \(f=300\) MHz.</p>`),
XP('b)','Dirección de propagación.',TX`<p>El exponente es positivo, \(e^{-j\vec k\cdot\vec r}\) con \(\vec k=-\pi(1,1,\sqrt2)\): \(\hat k=-\frac12(1,1,\sqrt2)\).</p>`),
XP('c)','Tipo de polarización.',TX`<p><b>Aviso:</b> tal como está escrito, \(\vec k\cdot\vec E\ne0\) (la parte real \((\sqrt2,\sqrt2,0)\) no es perpendicular a \((1,1,\sqrt2)\)). Es el mismo campo que el problema 5 de los apuntes, que necesita el signo menos en la componente \(x\): \(-(\sqrt2+j)\hat x\). Con esa corrección:</p><div class="eq">\[ \vec E=E_0\left(\hat u_1+j\hat u_2\right),\qquad \hat u_1=\tfrac{1}{\sqrt2}(-1,1,0),\ \ \hat u_2=\tfrac12(-1,-1,\sqrt2) \]</div><p>Amplitudes iguales y cuadratura: <b>circular</b>. Como \(\hat u_1\times\hat u_2=-\hat k\), se toma \(\hat e_1=\hat u_2\), \(\hat e_2=\hat u_1\): \(\vec E=jE_0(\hat e_1-j\hat e_2)\), polarización circular <b>a derechas</b> (la propagación hacia \(-\) invierte el sentido respecto al problema de los apuntes).</p>`),
XP('d)','Campos instantáneos en la base del apartado c.',TX`<div class="eq">\[ \vec{\mathcal E}=E_0\left[\hat u_1\cos\psi-\hat u_2\sin\psi\right],\qquad \vec{\mathcal H}=\frac{E_0}{\eta_0}\left[-\hat u_2\cos\psi-\hat u_1\sin\psi\right] \]</div><p>con \(\psi=\omega t+\pi(x+y+\sqrt2z)\) y \(\vec H=\frac1{\eta_0}\hat k\times\vec E\).</p>`),
XP('e)','\\(E_0\\) si la densidad de potencia media es 100 µW/m².',TX`<p>\(|\vec E|^2=2E_0^2\Rightarrow S=\frac{E_0^2}{\eta_0}=10^{-4}\Rightarrow E_0=0.194\) V/m.</p>`),
XP('f)','Onda reflejada por un plano conductor en el plano XY (\\(\\hat n=\\hat z\\)).',TX`<p>Cambian de signo la componente \(z\) de \(\vec k\) y las componentes tangenciales (\(x\), \(y\)) del campo; la normal se conserva. Con el campo corregido:</p><div class="eq">\[ \vec E_r=\frac{E_0}{2}\left[(\sqrt2+j)\hat x-(\sqrt2-j)\hat y+j\sqrt2\hat z\right]e^{j\pi(x+y-\sqrt2z)} \]</div>`)]}]});

exam({id:'e2017nov',year:'2017',short:'nov 17',title:'Parcial · noviembre de 2017',date:'16 de noviembre de 2017',meta:'1 problema · 10 puntos',topics:['polarización lineal','impedancia del medio','reflexión en conductor'],
intro:'Parcial con un único problema de ondas planas.',
items:[{n:'Problema 1',links:['direccion','ondaplana','conductor'],q:TX`<p>Onda plana homogénea de 3 GHz en un medio sin pérdidas:</p><div class="eq">\[ \vec E(\vec r)\ [\text{V/m}]=(\hat x+\hat y)(1-j)\,e^{-j20\pi\sqrt2(x-y)} \]</div>`,
parts:[XP('a)','Tipo de polarización (2p).',TX`<p>Una sola dirección, \((\hat x+\hat y)/\sqrt2\), con fase común: <b>lineal</b>.</p>`),
XP('b)','Dirección y sentido de propagación de la energía (1p).',TX`<p>\(\vec k=20\pi\sqrt2(1,-1,0)\): \(\hat k=(\hat x-\hat y)/\sqrt2\), sentido positivo. (\(\hat k\cdot\hat e=0\) ✓.)</p>`),
XP('c)','Impedancia del medio (1p).',TX`<p>\(|\vec k|=20\pi\sqrt2\cdot\sqrt2=40\pi\) rad/m frente a \(k_0=20\pi\): \(n=2\), \(\eta=\eta_0/2=60\pi=188.5\ \Omega\).</p>`),
XP('d)','Campo en \\(t=0.5\\) ns en \\(\\vec r=2\\hat x+2\\hat y+\\hat z\\) (2p).',TX`<p>\(x-y=0\): fase espacial nula. \(\vec{\mathcal E}=(\hat x+\hat y)\sqrt2\cos(\omega t-\pi/4)\) con \(\omega t=2\pi\cdot3\cdot10^9\cdot0.5\cdot10^{-9}=3\pi\):</p><div class="eq">\[ \vec{\mathcal E}=(\hat x+\hat y)\sqrt2\cos\left(\tfrac{11\pi}{4}\right)=-(\hat x+\hat y)\ \text{V/m} \]</div>`),
XP('e)','Vector director de la onda reflejada en un conductor sobre el plano XZ (y = 0) (1p).',TX`<p>Se invierte la componente normal (\(y\)): \(\hat k_r=(\hat x+\hat y)/\sqrt2\).</p>`),
XP('f)','Orientación del campo reflejado (1.5p).',TX`<p>Las tangenciales (\(x\)) cambian de signo y la normal (\(y\)) se conserva: \(\vec E_r=(-\hat x+\hat y)(1-j)e^{-j20\pi\sqrt2(x+y)}\).</p>`),
XP('g)','Densidad de potencia de la onda reflejada (1.5p).',TX`<p>\(|\Gamma|=1\): \(S_r=\frac{|\vec E|^2}{2\eta}=\frac{2\cdot2}{2\cdot60\pi}=\frac{1}{30\pi}=10.6\) mW/m².</p>`)]}]});

exam({id:'e2018eneA',year:'2018',short:'ene 18 anillo',title:'Problema del anillo · enero de 2018',date:'18 de enero de 2018',meta:'1 problema',topics:['línea en anillo','resonancia'],
intro:'Problema corto de razonamiento sobre líneas.',
items:[{n:'Problema 1',links:['zin','cortoabierto'],q:TX`<p>Un anillo cerrado de perímetro igual a una longitud de onda e impedancia característica \(Z_A=Z_0\) se alimenta con una línea de impedancia \(Z_0\).</p>${FIG('fEne18_ring','Anillo de perímetro λ alimentado por una línea')}`,
parts:[XP('1)','¿Cuánto vale el coeficiente de reflexión del anillo?',TX`<p>El anillo es un tramo de línea de longitud \(\lambda\) cuyos dos extremos van al mismo nodo. Su matriz de transmisión con \(\beta l=2\pi\) es la identidad: \(V_2=V_1\), \(I_2=I_1\). La corriente que entra por un extremo sale íntegra por el otro y vuelve al nodo, así que el anillo no toma corriente neta: se comporta como un <b>circuito abierto</b>, \(\Gamma=+1\).</p>`),
XP('2)','¿Y si \\(Z_A=2Z_0\\)? Razonar.',TX`<p>La impedancia característica no interviene: con \(\beta l=2\pi\), \(\cos\beta l=1\) y \(\sin\beta l=0\) para cualquier \(Z_A\). Sigue siendo un circuito abierto, \(\Gamma=+1\). Es un resonador: a la frecuencia en que el perímetro mide \(\lambda\) toda la potencia se refleja.</p>`)]}]});

const T18A=[
['Impedancia Za de cada línea de λ/4 para que haya adaptación en el plano del generador.',['Za = 2Z₀','Za = Z₀','Za = 4Z₀','Za = Z₀/2'],0,'Cada rama transforma 50 Ω en \\(Z_a^2/50\\); cuatro en paralelo dan \\(Z_a^2/200=50\\Rightarrow Z_a=100\\ \\Omega=2Z_0\\).'],
['Si la fuente entrega 1 W, ¿qué potencia llega a cada antena?',['1 W','0.5 W','0.25 W','0.125 W'],2,'Red sin pérdidas y simétrica: 1/4 de vatio por antena.'],
['Esa potencia en escala logarítmica:',['30 dBm','24 dBm','27 dBm','21 dBm'],1,'\\(10\\log_{10}250=24\\) dBm.'],
['Una antena queda en cortocircuito. Coeficiente de reflexión en el punto de unión:',['ρ = 1/2','ρ = 1/7','ρ = 1/9','ρ = 1/4'],1,'El cortocircuito, tras λ/4, es un circuito abierto: quedan tres ramas de 200 Ω → 66.7 Ω. \\(\\rho=\\frac{66.7-50}{116.7}=1/7\\).'],
['Potencia reflejada:',['1 dBm','10.91 dBm','24 dBm','13.1 dBm'],3,'\\(|\\rho|^2=1/49\\) de 1 W: 20.4 mW = 13.1 dBm.'],
['Potencia en cada una de las tres antenas restantes:',['25.139 dBm','25.22 dBm','16.9 dBm','6 dBm'],0,'\\((1-1/49)/3=326.5\\) mW = 25.14 dBm.'],
['\\(\\vec E=E_0\\left(j\\tfrac{1}{\\sqrt2}\\hat x+\\tfrac{1}{\\sqrt2}\\hat y+jb\\hat z\\right)e^{-j2\\pi\\left(\\frac{x}{\\sqrt2}+\\frac{z}{\\sqrt2}\\right)}\\). Longitud de onda:',['2 m','1 m','10 m','1/4 m'],1,'\\(|\\vec k|=2\\pi\\) rad/m.'],
['Valor de b para que sea onda plana:',['√2','−√2','√2/2','−1/√2'],3,'\\(\\vec k\\propto(1,0,1)\\): \\(j/\\sqrt2+jb=0\\).'],
['Polarización de la onda:',['lineal','circular a izquierdas','circular a derechas','hiperbólica invertida'],2,'Con \\(b=-1/\\sqrt2\\): \\(\\vec E=E_0[\\hat y/\\sqrt2+j(\\hat x-\\hat z)/\\sqrt2]\\). Con \\(\\hat e_1=(\\hat x-\\hat z)/\\sqrt2\\), \\(\\hat e_2=\\hat y\\) (\\(\\hat e_1\\times\\hat e_2=\\hat k\\)): \\(\\vec E=jE_0(\\hat e_1-j\\tfrac{1}{\\sqrt2}\\hat e_2)\\), giro a derechas.'],
['ADAS a 77 GHz: permitividad del medio 2 para anular la reflectividad (ε_r3 = 2.319).',['1.904','1','1.523','2.3195'],2,'Capa de λ/4 con \\(\\eta_2=\\sqrt{\\eta_1\\eta_3}\\): \\(\\varepsilon_{r2}=\\sqrt{2.319}=1.523\\).'],
['Longitud física d de la lámina:',['0.7893 mm','0.9740 mm','0.7059 mm','0.6395 mm'],0,'\\(d=\\frac{\\lambda_0}{4\\sqrt{\\varepsilon_{r2}}}=\\frac{3.896\\ \\text{mm}}{4\\cdot1.234}=0.789\\) mm.'],
['Con un material de ε_r = 1.904 (y λ/4), ¿cuánta potencia se refleja?',['3.3 %','2.23 %','3 %','1.23 %'],3,'\\(\\Gamma=\\frac{n_3-n_2^2}{n_3+n_2^2}=\\frac{1.523-1.904}{3.427}=-0.111\\Rightarrow|\\Gamma|^2=1.24\\ \\%\\).'],
['Con ε_r2 = 9, ε_r3 = 4 y lámina de 6.4935 mm: coeficiente de reflexión a la entrada del medio 2.',['1/3','1/9','−1/3','−1/9'],2,'\\(\\lambda_2=3.896/3=1.299\\) mm: la lámina mide \\(5\\lambda_2\\), múltiplo de \\(\\lambda/2\\), y es transparente. \\(\\Gamma=\\frac{\\eta_0/2-\\eta_0}{\\eta_0/2+\\eta_0}=-1/3\\).'],
['Potencia transmitida al medio 3:',['88.9 %','78 %','22 %','11.1 %'],0,'\\(1-1/9\\).'],
['Potencia reflejada:',['88.9 %','78 %','22 %','11.1 %'],3,'\\(|\\Gamma|^2=1/9\\).'],
['Si \\(\\vec H_1(z=-3\\lambda/8)=\\hat y\\frac{-2+j}{90\\pi}\\) mA/m, amplitud del campo eléctrico:',['1 x̂ V/m','2√2 x̂ V/m','2 x̂ V/m','2 ŷ V/m'],1,'\\(H=\\frac{E^+}{\\eta_0}(e^{j3\\pi/4}+\\tfrac13e^{-j3\\pi/4})=\\frac{E^+}{\\eta_0}0.471(-2+j)\\Rightarrow E^+=2\\sqrt2\\) (mV/m con H en mA/m). La opción es la amplitud incidente; el campo total sobre la discontinuidad es \\(E^+(1+\\rho)=\\tfrac{4\\sqrt2}{3}\\).'],
['Potencia media incidente sobre la discontinuidad:',['10.61 nW','5.31 nW','3.76 nW','2 nW'],0,'\\(S=\\frac{(2\\sqrt2\\cdot10^{-3})^2}{2\\cdot120\\pi}=10.6\\) nW/m².'],
['¿Qué afirmación es FALSA para la onda TEM?',['El giro de E sobre H determina la dirección de propagación.','La dirección de propagación es perpendicular a la del flujo de potencia.','E y H son perpendiculares entre sí y a la propagación.','No se puede propagar por una guía de paredes conductoras.'],1,'La potencia fluye precisamente en la dirección de propagación (\\(\\vec E\\times\\vec H\\)).'],
['Línea cargada con un cortocircuito; respecto a la onda estacionaria:',['Los máximos no dependen de la frecuencia.','Los máximos de V e I coinciden.','El máximo de V está a λ/2 del corto.','Los máximos de V e I están desfasados 90°.'],3,'V es nula en el corto y máxima a λ/4; I al revés.'],
['Línea microstrip:',['Z₀ no depende de la permitividad.','Z₀ no depende de la altura.','Z₀ es mayor cuanto mayor es la altura del sustrato.','Z₀ es menor cuanto mayor es la altura.'],2,'Más altura → menos capacidad → más \\(Z_0\\).'],
['Una onda plana recorre una longitud de onda:',['Mantiene el estado de fase a lo largo de la trayectoria.','La fase recorrida es 180°.','Tiene la misma fase que al inicio.','La fase no depende de la distancia.'],2,'Una longitud de onda son 2π: misma fase.'],
['Superposición de dos ondas circulares de igual amplitud, una a derechas y otra a izquierdas. ¿Cuál es FALSA?',['La potencia resultante es 4 veces la de una de sus componentes lineales.','La resultante tiene polarización lineal.','Las dos ondas son ortogonales.','La superposición anula la onda.'],3,'\\((\\hat x-j\\hat y)+(\\hat x+j\\hat y)=2\\hat x\\): lineal, con 4 veces la potencia de una componente de amplitud 1. No se anula.'],
['Línea de 75 Ω de longitud infinita:',['Z_in infinita','Z_in = 50 Ω','Z_in = 75 Ω','No se puede calcular.'],2,'Solo hay onda progresiva.'],
['Coeficiente de reflexión a λ/2 de un cortocircuito:',['1','−1/2','1·e^{jπ}','0'],2,'\\(-1\\cdot e^{-j2\\pi}=-1=e^{j\\pi}\\).'],
['Para aumentar la frecuencia de corte del primer modo de una guía rectangular:',['Disminuir sus dimensiones.','Aumentar sus dimensiones.','Mantener la sección y alargarla.','Rellenarla de dieléctrico.'],0,'\\(f_{c,10}=c/2a\\): menos anchura, más corte.']];
exam({id:'e2018eneT',year:'2018',short:'ene 18 test',title:'Examen tipo test · enero de 2018',date:'18 de enero de 2018',kind:'Test',meta:'25 preguntas',topics:['red de antenas','polarización','antirreflectante ADAS','teoría'],
intro:'Las preguntas 1–6 son el problema de la red de cuatro antenas, 7–9 una onda plana y 10–17 el recubrimiento de un radar ADAS de 77 GHz; 18–25 son teoría. Cada respuesta incorrecta resta 1/3.',
items:mcItems(T18A).map((it,i)=>{if(i===0)it.q=TX`<p><b>Red de antenas.</b> Cuatro antenas de \(Z_L=50\ \Omega\) se alimentan con líneas de \(\lambda/4\) de impedancia \(Z_a\) desde un nodo común, al que llega una línea de 8 m y 50 Ω desde un generador de 50 Ω.</p>${FIG('fEne18_ant','Red de distribución de cuatro antenas')}`+it.q;if(i===9)it.q=TX`<p><b>Radar ADAS (77 GHz).</b> Se recubre un material (medio 3, \(\varepsilon_{r3}=2.319\), semi-infinito) con una lámina (medio 2) para anular la reflexión desde el vacío (medio 1).</p>${FIG('fEne18_adas','Modelo de tres medios')}`+it.q;return it;})});

// ================= exámenes resueltos (2/3): 2019–2021 =================
exam({id:'e2019nov',year:'2019',short:'nov 19',title:'Parcial · noviembre de 2019',date:'21 de noviembre de 2019',meta:'1 ejercicio · 10 puntos',topics:['onda plana oblicua','polarización elíptica','trayectoria del campo'],
intro:'Parcial con un ejercicio de ondas planas en dirección arbitraria.',
items:[{n:'Ejercicio 1',links:['direccion','polarizacion','poynting'],q:TX`<p>Onda en el vacío con fasor</p><div class="eq">\[ \vec E(\vec r)=E_0\left[\left(\tfrac{2}{\sqrt5}+j\tfrac{2}{\sqrt6}\right)\hat x+\left(\tfrac{4}{\sqrt5}-j\tfrac{1}{\sqrt6}\right)\hat y-j\tfrac{1}{\sqrt6}\hat z\right]e^{-j\frac{1}{\sqrt{30}}(-2x+y-5z)} \]</div>`,
parts:[XP('a)','Perpendicularidad entre el campo y la dirección de propagación (1p).',TX`<p>\(\vec k=\frac{1}{\sqrt{30}}(-2,1,-5)\). Parte real \(\frac{2}{\sqrt5}(1,2,0)\): \(\frac{2}{\sqrt5}(-2+2+0)=0\). Parte imaginaria \(\frac{1}{\sqrt6}(2,-1,-1)\): \(\frac{1}{\sqrt6}(-4-1+5)=0\). Las dos son perpendiculares a \(\vec k\): es una onda plana.</p>`),
XP('b)','Longitud de onda (1p).',TX`<p>\(|\vec k|=\frac{\sqrt{4+1+25}}{\sqrt{30}}=1\) rad/m \(\Rightarrow\lambda=2\pi=6.28\) m.</p>`),
XP('c)','Polarización (3p).',TX`<p>\(\vec E=E_0\left(2\hat u_1+j\hat u_2\right)\) con \(\hat u_1=\frac{(1,2,0)}{\sqrt5}\), \(\hat u_2=\frac{(2,-1,-1)}{\sqrt6}\), ortonormales. Están en cuadratura y con amplitudes 2 y 1: <b>elíptica</b> con relación axial 2 y eje mayor según \(\hat u_1\). Como \(\hat u_1\times\hat u_2=\frac{(-2,1,-5)}{\sqrt{30}}=\hat k\), la forma \(\hat e_1+j\hat e_2\) indica giro <b>a izquierdas</b>.</p>`),
XP('d)','Trayectoria en el origen con \\(E_0=1\\) V/m (3p).',TX`<p>\(\vec{\mathcal E}(t)=2\hat u_1\cos\omega t-\hat u_2\sin\omega t\):</p><table class="tb"><tr><th>ωt</th><th>(Ex, Ey, Ez) V/m</th></tr><tr><td>0</td><td>(0.894, 1.789, 0)</td></tr><tr><td>π/6</td><td>(0.366, 1.753, 0.204)</td></tr><tr><td>π/4</td><td>(0.055, 1.554, 0.289)</td></tr><tr><td>π/3</td><td>(−0.260, 1.248, 0.354)</td></tr><tr><td>π/2</td><td>(−0.816, 0.408, 0.408)</td></tr><tr><td>2π/3</td><td>(−1.154, −0.541, 0.354)</td></tr></table><p>La punta recorre una elipse de semiejes 2 y 1 en el plano perpendicular a \(\hat k\), de \(2\hat u_1\) hacia \(-\hat u_2\).</p>`),
XP('e)','Lo mismo con \\(E_0=e^{j\\pi/2}\\) (1p).',TX`<p>\(\vec E=j(2\hat u_1+j\hat u_2)=-\hat u_2+j2\hat u_1\): \(\vec{\mathcal E}=-\hat u_2\cos\omega t-2\hat u_1\sin\omega t\). La misma elipse y el mismo sentido, empezando un cuarto de periodo más tarde: en \(\omega t=0\) vale \((-0.816,0.408,0.408)\) y en \(\pi/2\), \((-0.894,-1.789,0)\).</p>`),
XP('f)','Densidad de potencia con \\(|E_0|=10\\) V/m (1p).',TX`<p>\(|\vec E|^2=100(4+1)\): \(S=\frac{500}{2\cdot376.7}=0.664\) W/m².</p>`)]}]});

exam({id:'e2019dic',year:'2019',short:'dic 19',title:'Examen · diciembre de 2019',date:'diciembre de 2019',meta:'2 problemas + anexo',topics:['medida de fase entre antenas','línea con carga y λ/4','capas dieléctricas'],
intro:'Dos problemas de 5 puntos y un problema extra para la evaluación única.',
items:[{n:'Problema 1',links:['direccion','espectro'],q:TX`<p>Un equipo mide la fase de la onda captada por dos antenas separadas \(d=\lambda/2\), lo que permite obtener el ángulo \(\theta\) con que incide la onda \(\vec E=\hat xE_0e^{-j\vec k\cdot\vec r}\) respecto a la perpendicular. Cuando la onda alcanza la antena A1 su fase es \(\phi_0\). \(f=2\) GHz.</p>${FIG('fDic19_ant','Dos antenas y un medidor de fase')}`,
parts:[XP('1)','Longitud eléctrica recorrida al llegar a la segunda antena.',TX`<p>El frente de onda debe recorrer \(L=d\sin\theta\) más: \(\beta L=\frac{2\pi}{\lambda}\cdot\frac\lambda2\sin\theta=\pi\sin\theta\).</p>`),
XP('2)','Fasores en las antenas y normalización.',TX`<div class="eq">\[ \vec E_1=\hat xE_0e^{j\phi_0},\qquad \vec E_2=\hat xE_0e^{j\phi_0}e^{-j\pi\sin\theta},\qquad \frac{E_2}{E_1}=e^{-j\pi\sin\theta} \]</div>`),
XP('3)','Desfase para θ = 0°, 30°, 45°, 60°, 90°.',TX`<p>\(\Delta\phi=180^\circ\sin\theta\): 0°, 90°, 127.3°, 155.9° y 180°.</p>`),
XP('4)','¿Conviene aumentar la separación?',TX`<p>Más separación da más sensibilidad (más grados de fase por grado de ángulo), pero si \(d\gt\lambda/2\) el desfase \(kd\sin\theta\) supera ±180° y dos ángulos distintos dan la misma lectura (ambigüedad, como el aliasing). Con \(d=\lambda/2\) se cubre sin ambigüedad todo \(-90^\circ\le\theta\le90^\circ\): no es recomendable aumentarla.</p>`),
XP('5)','¿Qué ocurre si la frecuencia se duplica?',TX`<p>La separación pasa a ser \(d=\lambda\): \(\Delta\phi=360^\circ\sin\theta\). 30° da 180° y 90° da 360° ≡ 0°, igual que 0°: aparece la ambigüedad del apartado anterior.</p>`)]},
{n:'Problema 2',links:['cuartoonda','cargada','microstrip'],q:TX`<p>Generador \(E_s\) con impedancia \(Z_0\), una resistencia \(2Z_0\) en paralelo en la entrada, una línea de \(Z_0\) y \(\lambda/4\), y una carga \(\tfrac12Z_0\).</p>${FIG('fDic19_circ','Circuito con resistencia en paralelo, línea λ/4 y carga Z₀/2')}`,
parts:[XP('1)','Coeficiente de reflexión en la carga.',TX`<p>\(\Gamma_L=\frac{Z_0/2-Z_0}{Z_0/2+Z_0}=-\frac13\).</p>`),
XP('2)','Coeficiente en la entrada de la línea.',TX`<p>\(\Gamma_{in}=\Gamma_Le^{-j\pi}=+\frac13\) (la línea ve \(Z_0^2/(Z_0/2)=2Z_0\)).</p>`),
XP('3)','Impedancia de entrada en el plano indicado.',TX`<p>\(Z_e=2Z_0\parallel2Z_0=Z_0\): el generador está adaptado.</p>`),
XP('4)','Tensión a lo largo de la línea.',TX`<p>\(V(-\lambda/4)=E_s/2\). Con \(V(z)=V_0^+(e^{-j\beta z}+\Gamma_Le^{j\beta z})\): \(V(-\lambda/4)=V_0^+\,j\frac43\Rightarrow V_0^+=-j\frac38E_s\):</p><div class="eq">\[ V(z)=-j\frac{3E_s}{8}\left(e^{-j\beta z}-\frac13e^{j\beta z}\right),\qquad -\frac\lambda4\le z\le0 \]</div><p>En la carga \(|V|=E_s/4\) y la potencia \(\frac{E_s^2}{16Z_0}\), la misma que absorbe la resistencia de \(2Z_0\).</p>`),
XP('5)','Sustrato de 0.25 mm y ε_r = 10: ¿la línea de 2Z₀ es más ancha o más estrecha que la de Z₀?',TX`<p><b>Más estrecha</b>: una pista más fina tiene menos capacidad por unidad de longitud (y más inductancia), así que \(Z_0=\sqrt{L/C}\) crece.</p>`)]},
{n:'Problema 3 (evaluación única)',links:['smithcapas','normal','cuartoonda'],q:TX`<p>Una onda viaja por el medio 1 en +z. A \(f_1=300\) MHz y con amplitud \(|E_{0I}|\), la potencia transmitida es \(P_T=1/60\) W. Con la misma amplitud y \(f_2=750\) MHz, \(P_T=8/540\) W y aparece un máximo de la onda estacionaria de campo eléctrico en \(z=-4/5\) m. Medios sin pérdidas.</p>${FIG('fDic19_annex','Medios 1 y 4 (vacío), lámina 2 de espesor d₂ y lámina 3 de ε_r = 4 y 25 cm')}`,
parts:[XP('a)','Menor espesor \\(d_2\\) compatible con los datos y permitividad del medio 2.',TX`<p><b>Nota sobre el enunciado:</b> la potencia incidente con \(|E_{0I}|=2/\sqrt\pi\) sería \(1/(60\pi^2)\) W/m², menor que la transmitida. Los datos cuadran con \(|E_{0I}|=2\sqrt\pi\), que da \(S_i=\frac{4\pi}{2\cdot120\pi}=\frac1{60}\) W/m². Entonces:</p><ul><li>A 300 MHz todo se transmite (\(\Gamma=0\)). La lámina 3 mide \(25\ \text{cm}=\lambda_3/2\) (\(\lambda_3=50\) cm): es transparente. La lámina 2 también debe serlo: \(d_2=m\lambda_2/2\).</li>
<li>A 750 MHz, \(P_T/P_i=8/9\Rightarrow|\Gamma|=1/3\). Ahora la lámina 3 mide \(1.25\lambda_3\equiv\lambda_3/4\) e invierte: \(\eta_3^2/\eta_0=\eta_0/4\). La lámina 2 mide \(1.25m\lambda_2\): con \(m\) par sería transparente y daría \(|\Gamma|=3/5\); con \(m\) impar es otro inversor: \(z_{in}=\frac{(\eta_2/\eta_0)^2}{1/4}=\frac{4}{\varepsilon_{r2}}\).</li>
<li>\(|\Gamma|=1/3\Rightarrow z_{in}=2\) o \(1/2\). El máximo en \(z=-0.8\ \text{m}=2\lambda_0\) implica otro máximo en la superficie: \(\Gamma=+1/3\), \(z_{in}=2\).</li></ul><div class="eq">\[ \varepsilon_{r2}=2,\qquad d_2=\frac{\lambda_2(300\ \text{MHz})}{2}=\frac{1\ \text{m}}{2\sqrt2}=35.4\ \text{cm} \]</div>`)]}]});

exam({id:'e2020nov',year:'2020',short:'nov 20',title:'Parcial · noviembre de 2020',date:'noviembre de 2020',meta:'1 problema · 2 h',topics:['incidencia sobre conductor','plano giratorio','eco y potencia captada'],
intro:'Hay dos versiones de este parcial. Se resuelve la más completa (campo con \\(e^{-j(x+y)}\\), 60 rpm y 3 mW/m²); al final de cada apartado afectado se indica el resultado de la otra (\\(e^{-j(x+y)/\\sqrt2}\\), 1 rps y 1 W/m²).',
items:[{n:'Problema 1',links:['conductor','direccion','polarizacion'],q:TX`<p>Onda plana uniforme en el vacío con \(\vec k\) según \(\hat x+\hat y\) y campo magnético \(\vec H(\vec r)=-\hat z\frac{E_0}{\eta_0}e^{-j(x+y)}\). En su camino hay un plano conductor ideal de espesor despreciable con vector director en el origen \(\hat n=\hat x+\hat y\).</p>`,
parts:[XP('1.','Longitud de onda y frecuencia (0.5p).',TX`<p>\(|\vec k|=\sqrt2\) rad/m: \(\lambda=\frac{2\pi}{\sqrt2}=4.44\) m, \(f=67.5\) MHz. (Otra versión: \(|\vec k|=1\), \(\lambda=2\pi\) m, \(f=47.7\) MHz.)</p>`),
XP('2.','Campo eléctrico incidente (0.5p).',TX`<p>\(\vec E=-\eta_0\hat k\times\vec H\) con \(\hat k=\frac{\hat x+\hat y}{\sqrt2}\):</p><div class="eq">\[ \vec E_i=E_0\frac{\hat x-\hat y}{\sqrt2}e^{-j(x+y)} \]</div>`),
XP('3.','Campo reflejado con \\(\\hat n=\\hat x+\\hat y\\) (1p).',TX`<p>Incidencia normal: \(\Gamma=-1\) y la onda vuelve por donde vino: \(\vec E_r=-E_0\frac{\hat x-\hat y}{\sqrt2}e^{+j(x+y)}\).</p>`),
XP('4.','Girando el plano +45°: \\(\\hat n=\\hat y\\) (2p).',TX`<p>Incidencia a 45°. Se invierte \(k_y\): \(\hat k_r=\frac{\hat x-\hat y}{\sqrt2}\). En el campo, la componente tangencial (\(x\)) cambia de signo y la normal (\(y\)) se conserva:</p><div class="eq">\[ \vec E_r=-E_0\frac{\hat x+\hat y}{\sqrt2}e^{-j(x-y)} \]</div>`),
XP('5.','Girando −45°: \\(\\hat n=\\hat x\\) (2p).',TX`<p>\(\hat k_r=\frac{-\hat x+\hat y}{\sqrt2}\), se conserva \(E_x\) y cambia \(E_y\):</p><div class="eq">\[ \vec E_r=E_0\frac{\hat x+\hat y}{\sqrt2}e^{-j(-x+y)} \]</div>`),
XP('6.','Polarización de la onda reflejada con \\(\\hat n=\\hat x\\) (1p).',TX`<p>Lineal, según \((\hat x+\hat y)/\sqrt2\) (perpendicular a \(\hat k_r\)).</p>`),
XP('7.','Densidad de potencia reflejada con \\(\\hat n=\\hat y\\) y 1 V/m (1p).',TX`<p>\(|\Gamma|=1\): \(S_r=\frac{1}{2\eta_0}=1.33\) mW/m².</p>`),
XP('8.','El plano gira a 60 rpm. ¿Cuántos ecos verá en 1 s un observador en (−a, −a)?',TX`<p>El eco vuelve hacia el tercer cuadrante, en la misma dirección por la que llegó la onda, solo cuando la incidencia es normal, \(\hat n\parallel\hat k\). En una vuelta la normal se alinea con \(\hat x+\hat y\) dos veces (una por cada cara de la lámina): <b>2 ecos por segundo</b>.</p>`),
XP('9.','Incidencia de 3 mW/m² y reflector de 2 m². Potencia captada en una vuelta si el observador integra todo lo reflejado hacia el tercer cuadrante.',TX`<p>Con la normal a un ángulo \(\varphi\), la reflejada sale a \(2\varphi-45^\circ+180^\circ\); cae en el tercer cuadrante si \(\varphi\in(22.5^\circ,67.5^\circ)\) (y lo mismo media vuelta después). En esos intervalos el ángulo de incidencia \(\psi=\varphi-45^\circ\) va de −22.5° a 22.5°, y la potencia interceptada es \(SA\cos\psi\):</p><div class="eq">\[ W=2\cdot SA\int\cos\psi\,dt=2\cdot SA\frac{2\sin22.5^\circ}{2\pi\ \text{rad/s}}=2\cdot3\cdot10^{-3}\cdot2\cdot0.1218\ \text{s}=1.46\ \text{mJ} \]</div><p>Equivale a 1.46 mW de media en el segundo de la vuelta. (Otra versión, con 1 W/m²: 0.487 J.)</p>`),
XP('10.','Extra. Opción 1: espectro visto por un observador en (−a, a). Opción 2: «la edad del observador».',TX`<p>Opción 1: el observador recibe destellos periódicos (dos por vuelta, cuando la reflexión apunta hacia él), así que el espectro es el de la portadora modulada por un tren de pulsos: líneas separadas 2 Hz alrededor de \(f\), ensanchadas un poco por el Doppler de la superficie que gira. Opción 2 (broma del enunciado): con 2 ecos por segundo hay 120 en un minuto; la mitad son <b>60</b>.</p>`)]}]});

exam({id:'e2020dic',year:'2020',short:'dic 20',title:'Parcial · diciembre de 2020',date:'diciembre de 2020',meta:'1 problema con carta de Smith · 2 h',topics:['transformador λ/4','stubs serie y paralelo','adaptación conjugada'],
intro:'Problema largo de adaptación (se entregaba una carta de Smith). Los resultados se pueden comprobar en el laboratorio de adaptación con la carta.',
items:[{n:'Problema 1',links:['smithstub','smithcarta','cuartoonda','desadaptacion'],q:TX`<p>Línea de \(Z_{02}=50\ \Omega\) y longitud \(d_2=\lambda/4\) terminada en \(Z_L=R+jX\).</p>${FIG('fDic20_circ','Línea λ/4 y carga')}`,
parts:[XP('a)','\\(Z_L\\) para que la entrada sea \\(50+j35\\ \\Omega\\) (1p).',TX`<div class="eq">\[ Z_L=\frac{Z_{02}^2}{Z_{in}}=\frac{2500}{50+j35}=33.56-j23.49\ \Omega \]</div>`),
XP('b)','Coeficiente de reflexión en la carga (1p).',TX`<p>\(\Gamma_L=\frac{Z_L-50}{Z_L+50}=0.330\angle-109.3^\circ\).</p>`),
XP('c)','Coeficiente a lo largo de la línea y en la entrada (1p).',TX`<p>\(\Gamma(z)=\Gamma_Le^{j2\beta z}\). En \(z=-\lambda/4\): \(\Gamma_{in}=\Gamma_Le^{-j\pi}=0.330\angle70.7^\circ\).</p>`),
XP('d)','Comprobación con la impedancia de entrada y ROE (1p).',TX`<p>\(\frac{50+j35-50}{100+j35}=\frac{j35}{100+j35}=0.330\angle70.7^\circ\) ✓. \(S=\frac{1.330}{0.670}=1.99\).</p>`),
XP('e)','Potencia en la carga con \\(V_0^+=1\\) V (1p).',TX`<p>\(P=\frac{1}{2\cdot50}(1-0.109)=8.91\) mW.</p>`),
XP('f)','Topología A: stub serie en circuito abierto de 50 Ω que cancela la reactancia (1p).',TX`${FIG('fDic20_topo','Topologías A, B y C')}<p>Hay que añadir \(-j35\): \(-j50\cot\beta d_1=-j35\Rightarrow\cot\beta d_1=0.7\Rightarrow\beta d_1=55.0^\circ\).</p>`),
XP('g)','Topología B: stub paralelo en abierto (Z₀₁ = 50 Ω), d₂ = λ/4: βd₁ y Z₀₂ (1p).',TX`<p>Tras el λ/4, \(Y=\frac{Z_L}{Z_{02}^2}\): la parte real debe ser 1/50 → \(Z_{02}=\sqrt{50R}=40.96\ \Omega\). La susceptancia es \(X/Z_{02}^2=-0.014\) S; el stub aporta \(+j0.014\): \(\frac{1}{50}\tan\beta d_1=0.014\Rightarrow\beta d_1=35.0^\circ\).</p>`),
XP('h)','Topología C: stub paralelo en cortocircuito. ¿Qué solución es preferible? (1p)',TX`<p>Mismo \(Z_{02}=40.96\ \Omega\); ahora \(-\frac{1}{50}\cot\beta d_1=0.014\Rightarrow\beta d_1=125.0^\circ\). Es preferible g): el stub es más corto (35° frente a 125°), ocupa menos y la adaptación es menos sensible a la frecuencia. A favor del cortocircuito: no tiene efectos de borde ni radiación por el extremo abierto.</p>`),
XP('i)','Topología C con Z₀₁ = Z₀₂ = 50 Ω: βd₁ y βd₂ (1p).',TX`<p>Es el stub simple clásico. Normalizada, \(y_L=\frac{50}{Z_L}=1+j0.7\): ¡la carga ya está sobre \(g=1\)! Soluciones:</p><ul><li>\(\beta d_2=0\) (stub en la propia carga) y stub en corto que aporte \(-j0.7\): \(\cot\beta d_1=0.7\Rightarrow\beta d_1=55.0^\circ\).</li><li>\(\beta d_2=70.7^\circ\), donde \(y=1-j0.7\), con stub \(\beta d_1=125.0^\circ\).</li></ul>`),
XP('j)','Generador con potenciómetro y elemento reactivo para máxima potencia a 1 GHz (1p).',TX`<p>Adaptación conjugada, \(Z_g=Z_{in}^*\). Sin stubs: \(Z_{in}=50+j35\Rightarrow Z_g=50-j35\): potenciómetro de 50 Ω en serie con un condensador \(C=\frac{1}{2\pi\cdot10^9\cdot35}=4.55\) pF. Con cualquiera de las redes de adaptación \(Z_{in}=50\ \Omega\): basta el potenciómetro a 50 Ω, sin elemento reactivo.</p>`)]}]});

exam({id:'e2021ene',year:'2021',short:'ene 21',title:'Parcial · enero de 2021',date:'enero de 2021',meta:'2 problemas · 2 h 30',topics:['pantalla de varillas','polarización reflejada','planos de referencia','adaptación con condensadores'],
intro:'Dos problemas de 10 puntos.',
items:[{n:'Problema 1',links:['polarizacion','conductor','smithcapas'],q:TX`<p>Onda plana de 10 GHz con polarización circular a izquierdas que viaja en \(+\hat z\) por el vacío. Encuentra una pantalla de varillas conductoras orientadas según \(\hat y\) (refleja la componente \(\hat y\) y deja pasar la \(\hat x\)), después una lámina de permitividad \(\varepsilon_r\) y longitud \(\lambda/4\) (al principio \(\varepsilon_r=1\)) y, en el origen, un conductor perfecto.</p>${FIG('fEne21_fig','Pantalla de varillas, lámina y conductor')}`,
parts:[XP('a)','Fasor del campo eléctrico incidente (0.5p).',TX`<p>\(k_0=\frac{2\pi\cdot10^{10}}{3\cdot10^8}=209.4\) rad/m (\(\lambda=3\) cm). Con el convenio de los apuntes:</p><div class="eq">\[ \vec E_i=\frac{E_0}{\sqrt2}(\hat x+j\hat y)e^{-jk_0z} \]</div>`),
XP('b)','Fasor del campo magnético incidente (0.5p).',TX`<div class="eq">\[ \vec H_i=\frac1{\eta_0}\hat z\times\vec E_i=\frac{E_0}{\sqrt2\eta_0}(\hat y-j\hat x)e^{-jk_0z} \]</div>`),
XP('c)','Coeficiente de reflexión de la componente ŷ (1p).',TX`<p>Las varillas son un conductor para esa componente: \(\Gamma_y=-1\) en el plano de la pantalla.</p>`),
XP('d)','Coeficiente de la componente x̂ en el plano medio 2–medio 3 (1p).',TX`<p>Conductor perfecto: \(\Gamma_x(0)=-1\).</p>`),
XP('e)','Coeficiente de la componente x̂ en el plano medio 1–medio 2 (1p).',TX`<p>A \(\lambda/4\) de un cortocircuito hay un circuito abierto: \(\Gamma_x(-d)=-1\cdot e^{-j\pi}=+1\).</p>`),
XP('f)','Campo regresivo completo en el medio 1 (1p).',TX`<p>Referido a la pantalla (\(z=-d\)), \(x\) se refleja con +1 e \(y\) con −1:</p><div class="eq">\[ \vec E_r=\frac{E_0}{\sqrt2}(\hat x-j\hat y)e^{jk_0(z+2d)}=-\frac{E_0}{\sqrt2}(\hat x-j\hat y)e^{jk_0z}\quad(2k_0d=\pi) \]</div>`),
XP('g)','¿Qué le ha ocurrido a la polarización? (1p)',TX`<p>Viaja hacia \(-\hat z\): base \(\hat e_1=\hat y\), \(\hat e_2=\hat x\) (\(\hat e_1\times\hat e_2=-\hat z\)). \(\hat x-j\hat y=-j(\hat e_1+j\hat e_2)\): sigue siendo <b>circular a izquierdas</b>. El desfase de 180° entre las reflexiones de \(x\) e \(y\) compensa la inversión que produce un espejo: el reflector conserva el sentido de giro.</p>`),
XP('h)','¿Y sin la pantalla de varillas? (1p)',TX`<p>Las dos componentes ven el conductor: \(\Gamma=-1\) para ambas, \(\vec E_r\propto-(\hat x+j\hat y)e^{jk_0z}=-j(\hat e_1-j\hat e_2)\): <b>circular a derechas</b>. Un espejo normal invierte el sentido de giro.</p>`),
XP('i)','Campo instantáneo incidente (1p).',TX`<div class="eq">\[ \vec{\mathcal E}_i=\frac{E_0}{\sqrt2}\left[\hat x\cos(\omega t-k_0z)-\hat y\sin(\omega t-k_0z)\right] \]</div>`),
XP('j)','Con ε_r = 9: espesor de la lámina en mm (1p).',TX`<p>\(\lambda_2=\lambda_0/3=1\) cm, \(d=\lambda_2/4=2.5\) mm.</p>`),
XP('k)','Efecto en las amplitudes y la polarización reflejadas (1p).',TX`<p>Ninguno: la lámina sigue midiendo \(\lambda/4\) en su medio, así que el cortocircuito se sigue viendo como un abierto (\(\Gamma_x=+1\)), las amplitudes son iguales a las incidentes y la polarización sigue siendo circular a izquierdas. Solo se reduce el espesor físico.</p>`)]},
{n:'Problema 2',links:['smithcarta','zin','cargada','smithstub'],q:TX`<p>Considera el circuito de la figura (carga \(80-j50\ \Omega\), línea TL1 de 50 Ω y \(0.2\lambda\), bobina serie \(j60\ \Omega\), stub TL2 en cortocircuito de 50 Ω y \(0.15\lambda\), condensador serie \(-j50\ \Omega\)).</p>${FIG('fEne21_circ','Cadena de elementos con los planos A, B, C y D')}`,
parts:[XP('a)','Impedancia en el plano A (1p).',TX`<p>\(Z_A=Z_{in}(80-j50,\ 0.2\lambda)=20.50+j0.73\ \Omega\).</p>`),
XP('b)','Plano B (1p).',TX`<p>\(Z_B=Z_A+j60=20.50+j60.73\ \Omega\).</p>`),
XP('c)','Plano C (1p).',TX`<p>El stub en corto de \(0.15\lambda\) (54°) vale \(j50\tan54^\circ=j68.82\ \Omega\) y va en paralelo: \(Z_C=Z_B\parallel j68.82=5.64+j33.15\ \Omega\).</p>`),
XP('d)','Plano D (1p).',TX`<p>\(Z_D=Z_C-j50=5.64-j16.85\ \Omega\).</p>`),
XP('e)','Línea de 50 Ω con \\(Z_L=10-j60\\ \\Omega\\) y \\(V_0^+=1\\) V: Γ y ROE (1p).',TX`<p>\(\Gamma=\frac{-40-j60}{60-j60}=0.850\angle-78.7^\circ\), \(S=\frac{1.85}{0.15}=12.3\).</p>`),
XP('f)','Potencias progresiva, regresiva y en la carga (1p).',TX`<p>\(P^+=\frac{1}{2\cdot50}=10\) mW, \(P^-=|\Gamma|^2P^+=7.22\) mW, \(P_L=2.78\) mW.</p>`),
XP('g)','Distancia al primer máximo y al primer mínimo (2p).',TX`<p>Máximo donde \(\theta_\Gamma-2\beta d=-2\pi\): \(d_{\max}=\frac{-78.7^\circ+360^\circ}{720^\circ}\lambda=0.391\lambda\). Mínimo a \(\lambda/4\) de él: \(d_{\min}=0.141\lambda\).</p>`),
XP('h)','\\(Z_L=25+j100\\ \\Omega\\): reactancias \\(X_{c1}\\) (serie) y \\(X_{c2}\\) (paralelo) que adaptan (2p).',TX`${FIG('fEne21_c2','Red con condensador serie y condensador en paralelo')}<p>Tras el condensador serie, \(Z'=25+j(100-X_{c1})\). En paralelo con el condensador (admitancia \(+j/X_{c2}\)) la parte real de \(1/Z'\) debe ser 1/50: \(\frac{25}{25^2+X'^2}=\frac1{50}\Rightarrow X'=\pm25\). Para que el condensador en paralelo compense, \(X'=+25\):</p><div class="eq">\[ X_{c1}=75\ \Omega,\qquad \frac{1}{Z'}=0.02-j0.02\ \Rightarrow\ X_{c2}=50\ \Omega \]</div>`)]}]});

exam({id:'e2021nov',year:'2021',short:'nov 21',title:'Parcial · noviembre de 2021',date:'noviembre de 2021',meta:'2 problemas · 2 h',topics:['onda plana oblicua','reflexión en conductor','efecto pelicular en el mar'],
intro:'Dos problemas de ondas planas.',
items:[{n:'Problema 1',links:['direccion','conductor','poynting'],q:TX`<p>Onda plana en el espacio libre con \(\lambda=1\) m, polarizada según \(\hat e=(\hat x-\hat y)/\sqrt2\) y que viaja según \(\hat k=(\hat x+\hat y)/\sqrt2\).</p>`,
parts:[XP('a)','Fasor del campo eléctrico (0.5p).',TX`<div class="eq">\[ \vec E=E_0\frac{\hat x-\hat y}{\sqrt2}e^{-j\frac{2\pi}{\sqrt2}(x+y)} \]</div>`),
XP('b)','Fasor del campo magnético (0.5p).',TX`<p>\(\vec H=\frac1{\eta_0}\hat k\times\vec E=-\hat z\frac{E_0}{\eta_0}e^{-j\frac{2\pi}{\sqrt2}(x+y)}\).</p>`),
XP('c)','Polarización (1p).',TX`<p>Lineal.</p>`),
XP('d)','Amplitud para 10 W/m² (1p).',TX`<p>\(\frac{E_0^2}{2\eta_0}=10\Rightarrow E_0=86.8\) V/m.</p>`),
XP('e)','Reflejada por un plano conductor de 1 m² en el plano ZY (\\(\\hat n=\\hat x\\)) (1p).',TX`<div class="eq">\[ \vec E_r=E_0\frac{\hat x+\hat y}{\sqrt2}e^{-j\frac{2\pi}{\sqrt2}(-x+y)} \]</div>`),
XP('f)','Potencia reflejada por el plano (1p).',TX`<p>La placa intercepta \(S\,A\cos\theta_i=10\cdot1\cdot\cos45^\circ=7.07\) W, que refleja íntegramente.</p>`)]},
{n:'Problema 2',links:['pelicular','perdidas'],q:TX`<p>Una onda se propaga hacia abajo (\(+\hat z\)) e incide perpendicularmente en el océano (\(z=0\)). En la superficie \(\vec H(0,t)=\hat yH_0\cos(10^4t)\). Conductividad del mar 50 mS/cm, \(\mu_0\).</p>`,
parts:[XP('a)','Profundidad de penetración (1p).',TX`<p>\(\sigma=5\) S/m \(\gg\omega\varepsilon\): \(\delta=\sqrt{\frac{2}{\omega\mu_0\sigma}}=\sqrt{\frac{2}{10^4\cdot4\pi10^{-7}\cdot5}}=5.64\) m.</p>`),
XP('b)','Campo magnético instantáneo en el océano (1p).',TX`<p>\(\vec{\mathcal H}=\hat yH_0e^{-z/\delta}\cos(10^4t-z/\delta)\).</p>`),
XP('c)','Campo eléctrico instantáneo (1.5p).',TX`<p>\(\eta=\frac{1+j}{\sigma\delta}=0.0501\angle45^\circ\ \Omega\) y \(\vec E=\eta\vec H\times\hat z\) (\(\hat x\) para \(\vec H\) según \(\hat y\)):</p><div class="eq">\[ \vec{\mathcal E}=\hat x\,0.0501\,H_0e^{-z/\delta}\cos\left(10^4t-\frac z\delta+\frac\pi4\right)\ \text{V/m} \]</div>`),
XP('d)','Potencia por unidad de área (1.5p).',TX`<div class="eq">\[ S_{av}=\frac12|H_0|^2\mathrm{Re}(\eta)e^{-2z/\delta}=\frac{H_0^2}{2\sigma\delta}e^{-2z/\delta}=0.0177\,H_0^2e^{-2z/\delta}\ \text{W/m}^2 \]</div>`)]}]});

const T21=[
['La propagación de una onda por un medio guiado, ¿va a requerir dos conductores?',['Solo si es TEM.','En cualquier situación.','Solo si presenta componentes longitudinales.','Nunca requiere conductores.'],0,'Ver la pregunta 1 del test de 2017.'],
['Línea microstrip: ¿qué característica es cierta?',['Z₀ mayor si la pista es más ancha.','Z₀ mayor si la pista es más estrecha.','Z₀ no depende de la anchura.','Z₀ mayor si aumenta la permitividad.'],1,'Menos anchura, menos capacidad, más Z₀.'],
['Línea coaxial: ¿qué es cierto?',['Con la misma relación de radios, con aire Z₀ es mayor.','Con aire siempre tiene más pérdidas.','Con la misma relación de radios, con aire Z₀ es menor.','Ninguna.'],0,'\\(Z_0\\propto1/\\sqrt{\\varepsilon_r}\\).'],
['¿Qué es cierto para una línea cargada en un extremo?',['E y H son periódicos cada media longitud de onda.','La impedancia a media longitud de onda no depende de Z₀.','Hace de inversor con media longitud de onda.','Ninguna.'],1,'\\(Z_{in}(\\lambda/2)=Z_L\\).'],
['Línea de 50 Ω y carga 50 + j25 Ω: coeficiente en la carga.',['0.2425 exp(+j1.326)','0.2425 exp(−j1.326)','−0.2425 exp(j1.326)','−0.2425 exp(−j1.326)'],0,'\\(\\Gamma=\\frac{j25}{100+j25}=0.0588+j0.2353=0.2425\\angle1.326\\) rad.'],
['Misma línea: coeficiente a 0.25λ.',['0.2425 exp(+j1.816)','−0.2425 exp(j1.816)','−0.2425 exp(−j1.816)','0.2425 exp(−j1.816)'],3,'\\(1.326-\\pi=-1.816\\) rad.'],
['Impedancia de entrada de una línea de 2Z₀ y longitud eléctrica infinita:',['Z₀/2','Z₀','2Z₀','No se puede calcular.'],2,'Solo onda progresiva.'],
['Línea de 50 Ω, carga 100 − j50 Ω, 5 W incidentes: potencia de la onda reflejada.',['0 W','1 W','2 W','5 W'],1,'\\(|\\Gamma|^2=0.2\\Rightarrow P^-=1\\) W.'],
['Línea cargada arbitrariamente:',['La impedancia es constante.','El coeficiente de reflexión es constante.','La tensión es constante.','La impedancia característica es constante.'],3,'Solo Z₀.'],
['¿Cuál es correcta?',['Z₀ de una línea con pérdidas es compleja.','γ con pérdidas tiene parte real pero no imaginaria.','Una línea uniforme no mantiene sus características.','Todas falsas.'],0,'Ver test de 2017.'],
['Línea de λ/2. Si la frecuencia sube un 10 %:',['La longitud eléctrica no varía.','Es un 10 % mayor.','Es un 10 % menor.','Es un 20 % menor.'],1,'\\(\\beta l=2\\pi fl/v_p\\), proporcional a f.'],
['b para que \\(\\vec E=E_0(\\hat x+\\hat y+i\\hat y+i\\hat x+b\\hat z)e^{-j\\pi(2x-y+z)}\\) sea TEM:',['1 + i','0','1 − i','−1 − i'],3,'\\((1+i)+b=0\\).'],
['Polarización de \\(\\vec E=((1+j)\\hat x+(1+j)\\hat y)e^{jz}\\):',['No es plana (exponente positivo).','Circular a izquierdas.','Circular a derechas.','Lineal.'],3,'Componentes en fase.'],
['Polarización de \\(\\vec E=((1+j)\\hat x+j(1+j)\\hat y)e^{jz}\\):',['Hiperbólica.','Circular a izquierdas.','Circular a derechas.','Lineal.'],2,'\\(E_y=jE_x\\) y viaja hacia −z: con \\(\\hat e_1=\\hat y\\), \\(\\hat e_2=\\hat x\\), \\(\\hat x+j\\hat y=j(\\hat e_1-j\\hat e_2)\\): a derechas.'],
['Escoger la verdadera:',['La estacionaria no es TEM.','Es la superposición en fase de progresiva y regresiva.','Es la superposición de progresiva y regresiva.','Tiene los mismos máximos para E y H.'],2,'Ver test de 2017.'],
['Onda en un dieléctrico que incide sobre un conductor:',['Los máximos no dependen de la frecuencia.','Los máximos de E y H coinciden.','El máximo de E está a λ/2 del conductor.','Los máximos de E y H están desfasados 90°.'],3,'Desplazados λ/4.'],
['Onda que recorre una longitud eléctrica de 180°:',['Se desfasa 2π.','Se desfasa π.','Es invariante.','No depende de la longitud eléctrica.'],1,'(En el enunciado las opciones aparecen como e–h.)'],
['Onda en un dieléctrico con conductividad no nula:',['Viaja indefinidamente.','Se atenúa con la distancia.','γ es imaginaria pura.','Ninguna.'],1,'α > 0.'],
['Longitud de onda de \\(\\vec E=\\vec E_0e^{-j2\\pi(x+y)}\\):',['1 m','1/√2 m','√2 m','2π m'],1,'\\(|\\vec k|=2\\pi\\sqrt2\\).'],
['k̂ = x̂ + ŷ incide sobre un plano conductor con n̂ = x̂. Dirección de la reflejada:',['x̂ + ŷ','x̂ − ŷ','−x̂ + ŷ','−x̂ − ŷ'],2,'Se invierte la componente normal.'],
['k̂ = (√3/2) x̂ + (1/2) ẑ, plano con n̂ = ẑ. Dirección de la reflejada:',['(√3/2) x̂ + (1/2) ẑ','(√3/2) x̂ − (1/2) ẑ','−(√3/2) x̂ + (1/2) ẑ','−(√3/2) x̂ − (1/2) ẑ'],1,'Cambia \\(k_z\\).'],
['Mismo caso con H incidente según ŷ: polarización del E incidente.',['(1/2) x̂ + (√3/2) ẑ','(1/2) x̂ − (√3/2) ẑ','−(1/2) x̂ − (√3/2) ẑ','−(1/2) x̂ + (√3/2) ẑ'],1,'\\(\\hat e=\\hat h\\times\\hat k=\\hat y\\times(\\tfrac{\\sqrt3}{2}\\hat x+\\tfrac12\\hat z)=\\tfrac12\\hat x-\\tfrac{\\sqrt3}{2}\\hat z\\).'],
['Para la situación anterior, campo eléctrico reflejado:',['(1/2) x̂ + (√3/2) ẑ','(1/2) x̂ − (√3/2) ẑ','−(1/2) x̂ − (√3/2) ẑ','−(1/2) x̂ + (√3/2) ẑ'],2,'La tangencial (x) cambia de signo y la normal (z) se conserva.'],
['Onda TEM en el vacío que atraviesa un medio A de grosor λ/4 e impedancia η_a y sigue por el vacío: Γ en la primera interfaz.',['0','(η_a − η₀)/(η_a + η₀)','∞','(η_a² − η₀²)/(η_a² + η₀²)'],3,'El tramo de λ/4 invierte: \\(\\eta_{in}=\\eta_a^2/\\eta_0\\Rightarrow\\Gamma=\\frac{\\eta_a^2-\\eta_0^2}{\\eta_a^2+\\eta_0^2}\\).'],
['Onda en un dieléctrico con pérdidas:',['E en fase con H.','E en contrafase con H.','E desfasado 45° respecto a H.','Ninguna.'],2,'La plantilla oficial marca c). En rigor el desfase es el ángulo de η, entre 0° y 45°, y solo vale 45° en un buen conductor.']];
exam({id:'e2021dic',year:'2021',short:'dic 21',title:'Test · diciembre de 2021',date:'diciembre de 2021',kind:'Test',meta:'25 preguntas · 2 h',topics:['líneas','polarización','reflexión','teoría'],
intro:'Test de 2 horas; cada respuesta incorrecta resta 0.2. Este examen trae plantilla oficial; coincide con las soluciones salvo en la pregunta 8 (ver la nota).',
items:mcItems(T21,{8:'La plantilla oficial da c) 2 W, pero |Γ|² = 0.2 de 5 W es 1 W: la correcta es b).'})});

// ================= exámenes resueltos (3/3): 2022–2026 =================
exam({id:'e2022eneA',year:'2022',short:'ene 22 A',title:'Parcial · enero de 2022 (A)',date:'enero de 2022',meta:'1 problema · 2 h',topics:['transformador λ/4','longitud eléctrica','microstrip'],
intro:'Problema de adaptación con una línea de 50 Ω y un transformador de cuarto de onda.',
items:[{n:'Problema 1',links:['smithstub','cuartoonda','smithcarta','microstrip'],q:TX`<p>En el plano A hay una carga \(Z_L=75+j45\ \Omega\); a continuación una línea de \(Z_0=50\ \Omega\) y longitud a determinar, y después una línea de impedancia \(Z_A\) y longitud \(\lambda/4\).</p>${FIG('fEne22A','Carga, línea de 50 Ω y transformador λ/4')}`,
parts:[XP('1)','Coeficiente de reflexión en el plano A.',TX`<p>\(\Gamma_A=\frac{25+j45}{125+j45}=0.292+j0.255=0.387\angle41.1^\circ\) (\(S=2.27\)).</p>`),
XP('2)','Longitud eléctrica más corta para un Γ real en B.',TX`<p>Girar hasta el semieje real positivo: \(2\theta=41.1^\circ\Rightarrow\theta=20.6^\circ\).</p>`),
XP('3)','Impedancia en B.',TX`<p>Es un máximo de tensión: \(Z_B=SZ_0=113.3\ \Omega\).</p>`),
XP('4)','Z_A para 50 Ω en C.',TX`<p>\(Z_A=\sqrt{50\cdot113.3}=75.3\ \Omega\).</p>`),
XP('5)','Longitud si se quiere Γ real y negativo en B.',TX`<p>Media vuelta más: \(\theta=\frac{41.1^\circ+180^\circ}{2}=110.6^\circ\).</p>`),
XP('6)','Coeficiente en B.',TX`<p>\(\Gamma_B=-0.387\).</p>`),
XP('7)','Impedancia en B.',TX`<p>Mínimo de tensión: \(Z_B=Z_0/S=22.1\ \Omega\).</p>`),
XP('8)','Z_A en este caso.',TX`<p>\(Z_A=\sqrt{50\cdot22.1}=33.2\ \Omega\).</p>`),
XP('9)','En microstrip, ¿qué solución tiene una pista más ancha que la de Z₀?',TX`<p>La segunda (\(Z_A=33.2\ \Omega\lt50\ \Omega\)): menos impedancia, más capacidad, pista más ancha. La primera (75.3 Ω) es más estrecha.</p>`),
XP('10)','¿Se puede adaptar con una sola línea?',TX`<p>Sí, si existe una impedancia real que lleve \(Z_L\) a 50 Ω. Imponiendo \(Z_{in}=R_{in}\) real:</p><div class="eq">\[ Z_c=\sqrt{\frac{R_{in}|Z_L|^2-R_LR_{in}^2}{R_L-R_{in}}}=\sqrt{\frac{50\cdot7650-75\cdot2500}{25}}=88.3\ \Omega \]</div><p>con una longitud eléctrica de 135.5°. En la carta: es el círculo de \(|\Gamma|\) constante normalizado a \(Z_c\) que pasa por la carga y por 50 Ω.</p>`)]}]});

exam({id:'e2022eneB',year:'2022',short:'ene 22 B',title:'Parcial · enero de 2022 (B)',date:'enero de 2022',meta:'2 problemas · 2 h',topics:['adaptación con una línea','onda en dieléctrico'],
intro:'Segunda versión del parcial de enero de 2022.',
items:[{n:'Problema 1',links:['zin','smithcarta'],q:TX`<p>Una carga \(Z_L=200+j100\ \Omega\) y a continuación una línea de impedancia \(Z_a\) y longitud \(d\), a determinar.</p>${FIG('fEne22B','Una sola línea entre la carga y la entrada')}`,
parts:[XP('1.','Si se puede, Z_a y d para adaptar a Z_in = 40 Ω.',TX`<p>Con \(R_L=200\), \(X_L=100\), \(R_{in}=40\):</p><div class="eq">\[ Z_a=\sqrt{\frac{R_{in}(R_L^2+X_L^2)-R_LR_{in}^2}{R_L-R_{in}}}=\sqrt{\frac{40\cdot50000-200\cdot1600}{160}}=102.5\ \Omega \]</div><p>Es real, así que sí se puede. La longitud sale de imponer \(Z_{in}=40\) con esa \(Z_a\): \(\beta d=103.7^\circ\) (\(d=0.288\lambda\)).</p>`)]},
{n:'Problema 2',links:['direccion','ondaplana'],q:TX`<p>Onda plana de 1 GHz en un dieléctrico sin pérdidas: \(\vec E(\vec r)=\frac{1}{\sqrt2}(\hat x-\hat z)e^{-j2\pi20(x+z)\frac{1}{\sqrt2}}\).</p>`,
parts:[XP('a)','Vector dirección de propagación (0.5p).',TX`<p>\(\hat k=(\hat x+\hat z)/\sqrt2\).</p>`),
XP('b)','Longitud de onda en el medio (0.5p).',TX`<p>\(|\vec k|=2\pi\cdot20=40\pi\) rad/m: \(\lambda=5\) cm.</p>`),
XP('c)','Permitividad del dieléctrico (1p).',TX`<p>\(\lambda_0=30\) cm: \(n=6\), \(\varepsilon_r=36\).</p>`),
XP('d)','Campo magnético (1p).',TX`<p>\(\eta=120\pi/6=20\pi\) y \(\hat k\times\frac{\hat x-\hat z}{\sqrt2}=\hat y\):</p><div class="eq">\[ \vec H=\hat y\frac{1}{20\pi}e^{-j40\pi\frac{x+z}{\sqrt2}}=\hat y\,15.9\,e^{-j40\pi\frac{x+z}{\sqrt2}}\ \text{mA/m} \]</div>`),
XP('e)','Dibujar H en función de x en t = 0.25 ns (2p).',TX`<p>En \(z=0\): \(\omega t=\pi/2\), así que \(\vec{\mathcal H}=\hat y\,15.9\cos\left(\frac\pi2-\frac{40\pi}{\sqrt2}x\right)=\hat y\,15.9\sin(28.3\pi x)\) mA/m: una sinusoide que vale 0 en \(x=0\), con periodo \(\lambda\sqrt2=7.07\) cm.</p>`)]}]});

exam({id:'e2023ene',year:'2023',short:'ene 23',title:'Parcial · enero de 2023',date:'enero de 2023',meta:'2 problemas · 2 h',topics:['stub y λ/4','layout microstrip','reflexión oblicua'],
intro:'Adaptación con stubs y líneas de cuarto de onda, y reflexión en un plano conductor.',
items:[{n:'Problema 1',links:['smithstub','cuartoonda','microstrip'],q:TX`<p>Se quiere adaptar \(Z_L=100+j100\ \Omega\) a 50 Ω. Esquema A: stub en paralelo junto a la carga (LTstub_a) y después una línea (LTxa). Esquema B: una línea (LTxb) y después un stub en paralelo (LTstub_b).</p>${FIG('fEne23_sch','Esquemas A y B')}`,
parts:[XP('1.','Impedancias de LTxa y LTstub_a con θxa = π/2 y θstub_a = π/4 (2p).',TX`<p>\(Y_L=\frac{1}{100+j100}=0.005-j0.005\) S. El stub debe aportar \(+j0.005\): con \(\pi/4\) solo un stub en <b>abierto</b> da susceptancia positiva, \(jY_s\tan45^\circ=jY_s\Rightarrow Z_s=200\ \Omega\). Queda 200 Ω real y el λ/4 lo lleva a 50: \(Z_{xa}=\sqrt{50\cdot200}=100\ \Omega\).</p>`),
XP('2.','LTxb y LTstub_b con θxb = π/2 y θstub_b = π/4 (2p).',TX`<p>Tras el λ/4: \(Y=\frac{Z_L}{Z_{xb}^2}\). Parte real \(\frac{100}{Z_{xb}^2}=\frac1{50}\Rightarrow Z_{xb}=70.7\ \Omega\); la susceptancia es \(+0.02\) S y se cancela con un stub en <b>cortocircuito</b> (\(-jY_s\cot45^\circ\)): \(Z_s=50\ \Omega\).</p>`),
XP('3.','Comparar las dos soluciones (layout microstrip) (1p).',TX`<p>A necesita un stub de 200 Ω (pista extremadamente estrecha, casi irrealizable en un sustrato normal) y una línea de 100 Ω. B usa 70.7 Ω y 50 Ω, anchuras cómodas, aunque el stub en corto necesita una vía a masa. B es mucho más fácil de fabricar.</p>`)]},
{n:'Problema 2',links:['conductor','direccion','polarizacion'],q:TX`<p>Onda plana en el vacío: \(\vec E(\vec r)=\frac{1}{\sqrt2}(\hat x+\hat y)e^{-j(x-y)\frac{1}{\sqrt2}}\). Incide sobre un plano conductor perfecto en el plano ZY (\(\hat n=\hat x\)).</p>${FIG('fEne23_plane','Plano conductor')}`,
parts:[XP('f)','Campo eléctrico reflejado (1p).',TX`<p>\(\hat k_i=\frac{\hat x-\hat y}{\sqrt2}\to\hat k_r=\frac{-\hat x-\hat y}{\sqrt2}\). Se conserva \(E_x\) (normal) y cambia \(E_y\):</p><div class="eq">\[ \vec E_r=\frac{1}{\sqrt2}(\hat x-\hat y)e^{j\frac{x+y}{\sqrt2}} \]</div>`),
XP('g)','Campo magnético incidente (1p).',TX`<p>\(\vec H_i=\frac1{\eta_0}\hat k_i\times\vec E_i=\hat z\frac{1}{\eta_0}e^{-j\frac{x-y}{\sqrt2}}\).</p>`),
XP('h)','Campo magnético reflejado (1p).',TX`<p>\(\vec H_r=\frac1{\eta_0}\hat k_r\times\vec E_r=\hat z\frac{1}{\eta_0}e^{j\frac{x+y}{\sqrt2}}\). En el conductor la tangencial de H se duplica, como corresponde a una corriente superficial.</p>`),
XP('i)','Polarización de \\(\\vec E=\\frac{1}{\\sqrt2}[(\\hat x+\\hat y)-j(-\\hat x-\\hat y)]e^{-j(x-y)/\\sqrt2}\\) (2p).',TX`<p>\(\vec E=\frac{1+j}{\sqrt2}(\hat x+\hat y)e^{\dots}\): una sola dirección con fase común, polarización <b>lineal</b>.</p>`)]}]});

exam({id:'e2023feb',year:'2023',short:'feb 23',title:'Parcial · febrero de 2023',date:'febrero de 2023',meta:'2 problemas · 2 h',topics:['stub abierto y serie','desplazar Γ','lámina sobre conductor','rejilla polarizadora'],
intro:'Segunda convocatoria del parcial de 2023.',
items:[{n:'Problema 1',links:['smithstub','cuartoonda','zin'],q:TX`<p>Adaptar a 50 Ω. Esquema A: \(Z_{La}=50+j50\ \Omega\) con un stub en circuito abierto en paralelo (LTstub_a) y una línea (LTxa). Esquema B: \(Z_{Lb}=32-j75\ \Omega\) con un stub en cortocircuito en serie (LTstub_b) y una línea (LTxb).</p>${FIG('fFeb23_sch','Esquemas A y B')}`,
parts:[XP('4.','LTxa y LTstub_a con θ = π/2 y π/4 (1p).',TX`<p>\(Y_{La}=0.01-j0.01\) S; el stub abierto aporta \(jY_s\tan45^\circ=+j0.01\Rightarrow Z_s=100\ \Omega\). Queda 100 Ω: \(Z_{xa}=\sqrt{50\cdot100}=70.7\ \Omega\).</p>`),
XP('5.','LTxb y LTstub_b con θ = π/2 y π/4 (1p).',TX`<p>El stub serie en corto aporta \(jZ_s\tan45^\circ=+j75\Rightarrow Z_s=75\ \Omega\). Queda 32 Ω: \(Z_{xb}=\sqrt{50\cdot32}=40\ \Omega\).</p>`),
XP('6.','Comparar los layouts (0.5p).',TX`<p>En microstrip un stub en <b>serie</b> no se puede hacer directamente (los dos conductores no son simétricos; haría falta coplanar o una línea balanceada). A, con el stub en paralelo, es inmediata. A es la preferible.</p>`),
XP('7.','Circuito normalizado: línea \\(\\sqrt2\\), λ/4, carga 2. Impedancia de entrada como inversor (0.25p).',TX`${FIG('fFeb23_small','Línea de impedancia normalizada √2 y λ/4 con carga 2')}<p>\(z_{in}=\frac{(\sqrt2)^2}{2}=1\): adaptado.</p>`),
XP('8.','Coeficiente en la carga (0.25p).',TX`<p>Respecto a la referencia \(Z_0=1\): \(\Gamma_L=\frac{2-1}{2+1}=\frac13\).</p>`),
XP('9.','Desplazar Γ a la entrada (0.25p).',TX`<p>\(\Gamma_Le^{-j\pi}=-\frac13\).</p>`),
XP('10.','Impedancia de entrada a partir de ese Γ (0.25p).',TX`<p>\(\frac{1-1/3}{1+1/3}=0.5\).</p>`),
XP('11.','Coeficiente en la entrada a partir del apartado 7 (0.5p).',TX`<p>\(z_{in}=1\Rightarrow\Gamma_{in}=0\).</p>`),
XP('12.','¿Por qué 9–10 y 7–11 dan resultados distintos? (1p)',TX`<p>La regla \(\Gamma(-d)=\Gamma_Le^{-j2\beta d}\) solo vale si Γ está definido respecto a la impedancia característica <b>de la línea por la que se desplaza</b> (\(\sqrt2\)), no respecto a la referencia externa. Bien hecho: \(\Gamma'_L=\frac{2-\sqrt2}{2+\sqrt2}=0.172\), se gira a \(-0.172\), \(z=\sqrt2\frac{0.828}{1.172}=1\) y \(\Gamma_{in}=0\) ✓. En la carta de Smith: hay que normalizar a la impedancia del tramo antes de girar.</p>`)]},
{n:'Problema 2',links:['smithcapas','conductor','polarizacion'],q:TX`<p>Onda plana en el vacío \(\vec E=\hat xe^{-jk_1z}\) que encuentra una lámina dieléctrica de espesor \(d=\frac{\lambda_g}{4}=\frac{\lambda_0}{4\sqrt{\varepsilon_r}}\) seguida de un conductor ideal.</p>${FIG('fFeb23_slab','Lámina dieléctrica sobre conductor')}`,
parts:[XP('a)','Campo eléctrico en los dos medios (1p).',TX`<p>Con el conductor en \(z=0\) y la lámina en \(-d\lt z\lt0\):</p><div class="eq">\[ \vec E_1=\hat x\left(e^{-jk_1z}+\Gamma e^{jk_1z}\right),\qquad \vec E_2=\hat xA\left(e^{-jk_2z}-e^{jk_2z}\right)=-2jA\,\hat x\sin k_2z \]</div>`),
XP('b)','Campo magnético en los dos medios (1p).',TX`<div class="eq">\[ \vec H_1=\frac{\hat y}{\eta_0}\left(e^{-jk_1z}-\Gamma e^{jk_1z}\right),\qquad \vec H_2=\frac{\hat y\,2A}{\eta_2}\cos k_2z \]</div>`),
XP('c)','Condiciones de contorno (0.5p).',TX`<p>En \(z=-d\): \(E_1=E_2\) y \(H_1=H_2\) (tangenciales continuas). En \(z=0\): \(E_2=0\) (ya impuesta al escribir \(\sin k_2z\)).</p>`),
XP('d)','Coeficiente en z = −d con d = λg/4 (2.5p).',TX`<p>En \(z=-d\), \(k_2d=\pi/2\): \(H_2(-d)=0\) y \(E_2(-d)=2jA\). La lámina de cuarto de onda convierte el cortocircuito en un circuito abierto: \(\eta_{in}=\infty\Rightarrow\Gamma(-d)=+1\).</p>`),
XP('e)','Reflejada si la incidente es circular a izquierdas \\((\\hat x+j\\hat y)e^{-jk_1z}\\) (1p).',TX`<p>Las dos componentes ven \(\Gamma=+1\): \(\vec E_r=(\hat x+j\hat y)e^{jk_1(z+2d)}\). Viaja hacia \(-z\) con \(\hat e_1=\hat y\), \(\hat e_2=\hat x\): \(\hat x+j\hat y=j(\hat e_1-j\hat e_2)\), <b>a derechas</b>.</p>`),
XP('f)','Con una rejilla de tiras según x̂ delante de la lámina: campo reflejado (2p).',TX`${FIG('fFeb23_grid','Rejilla de tiras conductoras delante de la lámina')}<p>La rejilla es un conductor para \(\hat x\) (\(\Gamma_x=-1\)) y transparente para \(\hat y\), que ve la lámina y el conductor (\(\Gamma_y=+1\)):</p><div class="eq">\[ \vec E_r=(-\hat x+j\hat y)e^{jk_1(z+2d)} \]</div>`),
XP('g)','Polarización de la reflejada (2p).',TX`<p>\(-\hat x+j\hat y=-\hat e_2+j\hat e_1=j(\hat e_1+j\hat e_2)\): <b>circular a izquierdas</b>, la misma que la incidente. El desfase de 180° entre las dos reflexiones compensa la inversión del espejo (es la idea del problema 1 de enero de 2021).</p>`)]}]});

exam({id:'e2023nov',year:'2023',short:'nov 23',title:'Parcial · noviembre de 2023',date:'noviembre de 2023',meta:'2 problemas · 2 h',topics:['adaptación con una línea','bobina serie','carta de Smith'],
intro:'Dos problemas de adaptación (30 % + 70 %).',
items:[{n:'Problema 1 (30 %)',links:['zin','smithcarta'],q:TX`<p>Una carga \(Z_L=60+j30\ \Omega\) se adapta con una línea sin pérdidas de impedancia característica real \(Z_a\). Encontrad \(Z_a\) y la longitud en grados y en longitudes de onda.</p>`,
sol:TX`<div class="eq">\[ Z_a=\sqrt{\frac{R_{in}(R_L^2+X_L^2)-R_LR_{in}^2}{R_L-R_{in}}}=\sqrt{\frac{50\cdot4500-60\cdot2500}{10}}=86.6\ \Omega \]</div><p>Con esa impedancia, \(Z_{in}=50\ \Omega\) para \(\beta l=150.0^\circ\), es decir \(l=0.417\lambda\).</p>`},
{n:'Problema 2 (70 %)',links:['smithstub','smithcarta','cuartoonda'],q:TX`<p>Carga \(Z_L=55+j25\ \Omega\) a \(f_0=2035\) MHz, adaptada con una bobina serie \(L_A\) y una línea de 50 Ω y longitud \(\Theta_A\).</p>${FIG('fNov23_c1','Bobina serie y línea')}`,
parts:[XP('a)','Longitud eléctrica y bobina (3p).',TX`<p>Hay que girar hasta la circunferencia \(r=1\) en la mitad capacitiva, para que la bobina cancele: \(\Theta_A=70.8^\circ\), donde \(Z=50-j24.3\ \Omega\). Entonces</p><div class="eq">\[ L_A=\frac{24.3}{2\pi\cdot2.035\cdot10^9}=1.90\ \text{nH} \]</div>`),
XP('b)','Con \\(L_B=1.5\\) nH fija y un λ/4 de \\(Z_A\\) a la entrada: \\(\\Theta_B\\) y \\(Z_A\\) (4p).',TX`${FIG('fNov23_c2','λ/4 de Z_A, bobina de 1.5 nH y línea de 50 Ω')}<p>\(X_{L_B}=2\pi\cdot2.035\cdot10^9\cdot1.5\cdot10^{-9}=19.2\ \Omega\). Hay que llegar a un punto con \(X=-19.2\) para que tras la bobina quede algo real \(R'\), y luego \(Z_A=\sqrt{50R'}\):</p><ul><li>\(\Theta_B=48.8^\circ\): \(Z=72.0-j19.2\Rightarrow Z_A=60.0\ \Omega\).</li><li>\(\Theta_B=85.6^\circ\): \(Z=39.8-j19.2\Rightarrow Z_A=44.6\ \Omega\).</li></ul>`)]}]});

exam({id:'e2024ene',year:'2024',short:'ene 24',title:'Examen final · enero de 2024',date:'enero de 2024',meta:'3 problemas · 3 h',topics:['condensador serie y línea','polarización elíptica','reflexión en conductor'],
intro:'Examen final (30 % + 40 % + 30 %).',
items:[{n:'Problema 1 (30 %)',links:['smithstub','smithcarta','cuartoonda'],q:TX`<p>Adaptar \(Z_L=10+j15\ \Omega\) a 50 Ω a 2000 MHz con un condensador serie \(C_A\) y una línea de 50 Ω y longitud \(\Theta_A\).</p>${FIG('fEne24_c1','Condensador serie y línea')}`,
parts:[XP('c)','Longitud eléctrica y condensador (1p).',TX`<p>Hay que llegar a \(r=1\) por la mitad inductiva: \(\Theta_A=49.6^\circ\), \(Z=50+j95.5\ \Omega\):</p><div class="eq">\[ C_A=\frac{1}{2\pi\cdot2\cdot10^9\cdot95.5}=0.833\ \text{pF} \]</div>`),
XP('d)','Con \\(C_B=1\\) pF fijo y un λ/4 de \\(Z_A\\): \\(\\Theta_B\\) y \\(Z_A\\) (1p).',TX`${FIG('fEne24_c2','λ/4, condensador de 1 pF y línea')}<p>\(X_{C_B}=79.6\ \Omega\): buscamos \(X=+79.6\). \(\Theta_B=44.1^\circ\): \(Z=35.8+j79.6\), y tras el condensador \(R'=35.8\ \Omega\Rightarrow Z_A=\sqrt{50\cdot35.8}=42.3\ \Omega\). (Otra solución: \(\Theta_B=69.2^\circ\), \(R'=246.7\ \Omega\), \(Z_A=111.1\ \Omega\).)</p>`),
XP('e)','Stub en circuito abierto de 50 Ω en lugar de \\(C_A\\) (1p).',TX`<p>En serie, \(-j50\cot\theta=-j95.5\Rightarrow\theta=27.6^\circ\).</p>`)]},
{n:'Problema 2 (40 %)',links:['polarizacion','poynting'],q:TX`<p>\(\vec E(\vec r)=E_0\left(\frac{2\hat x+j\hat x}{\sqrt2}-\frac{2\hat y-j\hat y}{\sqrt2}\right)e^{-jz}\).</p>`,
parts:[XP('a)','Polarización (1p).',TX`<p>\(E_x=\frac{2+j}{\sqrt2}=1.58\angle26.6^\circ\), \(E_y=\frac{-2+j}{\sqrt2}=1.58\angle153.4^\circ\): amplitudes iguales pero \(\Delta\phi=126.9^\circ\ne90^\circ\). <b>Elíptica a izquierdas</b> (\(\sin\Delta\phi\gt0\), \(\hat k=\hat z\)), relación axial 2 y eje mayor a −45°.</p>`),
XP('b)','E₀ si S = 6.62 mW/m² (1p).',TX`<p>\(|\vec E|^2=5E_0^2\Rightarrow\frac{5E_0^2}{240\pi}=6.62\cdot10^{-3}\Rightarrow E_0=1\) V/m.</p>`),
XP('c)','Campo instantáneo (1p).',TX`<div class="eq">\[ \vec{\mathcal E}=1.58\left[\hat x\cos(\omega t-z+26.6^\circ)+\hat y\cos(\omega t-z+153.4^\circ)\right] \]</div>`),
XP('d)','Evolución en z = 0 para ωt = 0 … π (1p).',TX`<table class="tb"><tr><th>ωt</th><th>(Ex, Ey) V/m</th></tr><tr><td>0</td><td>(1.414, −1.414)</td></tr><tr><td>π/4</td><td>(0.5, −1.5)</td></tr><tr><td>π/2</td><td>(−0.707, −0.707)</td></tr><tr><td>3π/4</td><td>(−1.5, 0.5)</td></tr><tr><td>π</td><td>(−1.414, 1.414)</td></tr></table><p>La punta gira en sentido antihorario visto con la onda viniendo hacia el observador, recorriendo una elipse con el eje mayor sobre la diagonal \(\hat x-\hat y\).</p>`)]},
{n:'Problema 3 (30 %)',links:['conductor','direccion'],q:TX`<p>\(\vec E(\vec r)=E_0\frac{(-\hat x-\hat z)}{\sqrt2}e^{-j(x-z)2\pi}\), y un plano conductor en el plano XY.</p>`,
parts:[XP('a)','Campo eléctrico reflejado (1p).',TX`<p>\(\vec k\propto(1,0,-1)\to(1,0,1)\); cambia \(E_x\) y se conserva \(E_z\): \(\vec E_r=E_0\frac{\hat x-\hat z}{\sqrt2}e^{-j2\pi(x+z)}\).</p>`),
XP('b)','Campo magnético incidente (1p).',TX`<p>\(\vec H_i=\hat y\frac{E_0}{\eta_0}e^{-j2\pi(x-z)}\).</p>`),
XP('c)','Campo magnético reflejado (1p).',TX`<p>\(\vec H_r=\hat y\frac{E_0}{\eta_0}e^{-j2\pi(x+z)}\): en el plano \(H_y\) se duplica.</p>`)]}]});

exam({id:'e2024eneR',year:'2024',short:'ene 24 rec.',title:'Recuperación · 25 de enero de 2024',date:'25 de enero de 2024',meta:'2 problemas · 2 h',topics:['condensador en paralelo y stub','λ/4','reflexión en conductor'],
intro:'Examen de recuperación (50 % + 50 %).',
items:[{n:'Problema 1',links:['smithstub','cuartoonda','cortoabierto','microstrip'],q:TX`<p>Adaptar \(Z_L=20+j60\ \Omega\) a 50 Ω a 2400 MHz con un condensador \(C_x\) en derivación junto a la carga y una línea (\(Z_{xa}\), LTxa).</p>${FIG('f25Ene_c1','Condensador en paralelo y línea')}`,
parts:[XP('e)','C_x que anula la parte imaginaria (1p).',TX`<p>\(Y_L=\frac{20-j60}{4000}=0.005-j0.015\) S: hace falta \(+j0.015\), \(C_x=\frac{0.015}{2\pi\cdot2.4\cdot10^9}=0.995\) pF ≈ 1 pF.</p>`),
XP('f)','Stub equivalente de 50 Ω en grados (1p).',TX`<p>Stub en abierto en paralelo: \(\frac{1}{50}\tan\theta=0.015\Rightarrow\theta=36.9^\circ\).</p>`),
XP('g)','En longitudes de onda (1p).',TX`<p>\(36.9/360=0.102\lambda\).</p>`),
XP('h)','Parte real resultante (1p).',TX`<p>\(1/0.005=200\ \Omega\).</p>`),
XP('i)','Z_xa y LTxa (1p).',TX`<p>\(\lambda/4\) de \(Z_{xa}=\sqrt{50\cdot200}=100\ \Omega\).</p>`),
XP('j)','Esquema en microstrip (1p).',TX`<p>Línea de 100 Ω (pista estrecha) de λ/4 y, en el extremo de la carga, un stub abierto de 50 Ω (más ancho) de 0.102λ perpendicular a la línea.</p>`),
XP('k)','C_x en serie entre la línea y la carga (1p).',TX`<p>Anula \(+j60\): \(C=\frac{1}{2\pi\cdot2.4\cdot10^9\cdot60}=1.11\) pF. Queda 20 Ω: \(Z_{xa}=\sqrt{50\cdot20}=31.6\ \Omega\), λ/4.</p>`),
XP('l)','Ventajas de C_x en paralelo frente a serie con stubs (1p).',TX`<p>En paralelo el condensador se sustituye por un stub abierto en derivación, inmediato en microstrip. Un condensador en serie no tiene equivalente simple con stubs en microstrip (un stub serie no se puede hacer con un plano de masa). Además la solución en paralelo usa una línea de 100 Ω y la serie una de 31.6 Ω, más ancha.</p>`),
XP('m)','Relación entre la tensión en la carga y en la entrada de un λ/4 (2p).',TX`${FIG('f25Ene_c2','Línea λ/4 entre Va y Vb')}<div class="eq">\[ V_a=V^+e^{j\pi/2}(1-\Gamma),\quad V_b=V^+(1+\Gamma)\ \Rightarrow\ \frac{V_b}{V_a}=-j\frac{1+\Gamma}{1-\Gamma}=-j\frac{Z_L}{Z_0} \]</div><p>En la solución en paralelo (200 Ω tras el condensador, línea de 100 Ω): \(V_b/V_a=-2j\), el doble de amplitud y 90° de retraso.</p>`)]},
{n:'Problema 2',links:['conductor','direccion','polarizacion','poynting'],q:TX`<p>\(\vec E(\vec r)=\frac{E_0}{\sqrt2}(\hat x-\hat y+\sqrt2\hat z)e^{-j(x+y)2\pi}\), con un plano conductor ideal en el plano ZY.</p>`,
parts:[XP('a)','Esquema de los vectores (2p).',TX`<p>\(\hat k_i=\frac{\hat x+\hat y}{\sqrt2}\) (incidencia a 45°), \(\hat e_i=\frac{\hat x-\hat y+\sqrt2\hat z}{2}\) y \(\hat h_i=\hat k_i\times\hat e_i\). Reflejada: \(\hat k_r=\frac{-\hat x+\hat y}{\sqrt2}\), se conserva la componente \(x\) del campo eléctrico (normal) y cambian \(y\) y \(z\).</p>`),
XP('b)','Campo magnético incidente (1p).',TX`<p>\(\vec H_i=\frac{E_0}{\sqrt2\eta_0}(\hat x-\hat y-\sqrt2\hat z)e^{-j2\pi(x+y)}\).</p>`),
XP('c)','Campo eléctrico reflejado (1p).',TX`<p>\(\vec E_r=\frac{E_0}{\sqrt2}(\hat x+\hat y-\sqrt2\hat z)e^{-j2\pi(-x+y)}\).</p>`),
XP('d)','Campo magnético reflejado (1p).',TX`<p>\(\vec H_r=-\frac{E_0}{\sqrt2\eta_0}(\hat x+\hat y+\sqrt2\hat z)e^{-j2\pi(-x+y)}\).</p>`),
XP('e)','Polarización (1p).',TX`<p>Lineal (un solo vector real con fase común).</p>`),
XP('f)','Campo instantáneo en el plano transversal (1p).',TX`<p>\(\vec{\mathcal E}=\sqrt2E_0\,\hat e_i\cos(\omega t-2\pi(x+y))\), con \(\hat e_i=\frac{\hat x-\hat y+\sqrt2\hat z}{2}\).</p>`),
XP('g)','Evolución en el origen con E₀ = 1 V/m (2p).',TX`<p>Oscila sobre la recta \(\hat e_i\) con amplitud \(\sqrt2\): \(\sqrt2\cos\omega t\) = 1.41, 1, 0, −1, −1.41 V/m para \(\omega t=0,\pi/4,\pi/2,3\pi/4,\pi\).</p>`),
XP('h)','Densidad de potencia incidente (1p).',TX`<p>\(S=\frac{2E_0^2}{2\eta_0}=\frac{E_0^2}{\eta_0}=2.65\) mW/m² con 1 V/m.</p>`)]}]});

exam({id:'e2024ene28',year:'2024',short:'28 ene 24',title:'Examen · 28 de enero de 2024',date:'28 de enero de 2024',meta:'2 problemas · 3 h',topics:['cavidad entre conductores','medida de impedancia','transformador λ/4'],
intro:'Examen de 3 horas con dos problemas del 50 %.',
items:[{n:'Problema 1',links:['conductor','normal'],q:TX`<p>Onda de frecuencia \(f_0\), \(\vec E_i(x)=\hat yE_{0i}e^{-j\frac{2\pi}{\lambda}x}\), que incide perpendicularmente sobre un plano conductor ideal (A) en el origen, orientado en ZY.</p>${FIG('f28Ene_f1','Onda incidiendo sobre el conductor A')}`,
parts:[XP('a)','Campo eléctrico reflejado (0.5p).',TX`<p>\(\vec E_r=-\hat yE_{0i}e^{jkx}\).</p>`),
XP('b)','Campos magnéticos incidente y reflejado (1p).',TX`<p>\(\vec H_i=\hat z\frac{E_{0i}}{\eta_0}e^{-jkx}\), \(\vec H_r=\hat z\frac{E_{0i}}{\eta_0}e^{jkx}\).</p>`),
XP('c)','Onda estacionaria (1p).',TX`<p>\(\vec E=-2jE_{0i}\hat y\sin kx\).</p>`),
XP('d)','Conductor B a d = λ/2 (1p).',TX`${FIG('f28Ene_f2','Dos conductores enfrentados')}<p>La misma expresión, \(\vec E=-2jE_{0i}\hat y\sin kx\), cumple \(E=0\) en \(x=-\lambda/2\) (\(\sin(-\pi)=0\)): es una distribución válida (un resonador).</p>`),
XP('e)','Amplitud entre los conductores (0.5p).',TX`<p>\(|E|=2E_{0i}|\sin kx|\): una semionda, nula en las dos paredes y máxima (\(2E_{0i}\)) en el centro, \(x=-\lambda/4\).</p>`),
XP('f)','Conductor B a d = λ/4: reflejado (1p).',TX`<p>Respecto a A no cambia: \(\vec E_r=-\hat yE_{0i}e^{jkx}\).</p>`),
XP('g)','Onda estacionaria. ¿Es viable? (1p)',TX`<p>En \(x=-\lambda/4\), \(\sin(-\pi/2)=-1\ne0\): no se cumple la condición en B. <b>No es viable</b>: a esa frecuencia la cavidad no resuena.</p>`),
XP('h)','¿A qué frecuencia sería viable? (1p)',TX`<p>Hace falta \(kd=n\pi\), \(d=n\lambda'/2\). Con \(d=\lambda_0/4\): \(\lambda'=\lambda_0/(2n)\), \(f'=2nf_0\). La más baja es \(2f_0\).</p>`),
XP('i)','Conductor B a d = λ (1p).',TX`<p>\(\vec E=-2jE_{0i}\hat y\sin kx\), válida (\(\sin(-2\pi)=0\)): dos semiondas.</p>`),
XP('j)','Siguiente frecuencia con distribución viable (1p).',TX`<p>Con \(d=\lambda_0\): \(f_n=nf_0/2\). Por encima de \(f_0\) la siguiente es \(\frac32f_0\), con tres semiondas.</p>`),
XP('k)','Permitividad si se rellena de un dieléctrico desconocido (1p).',TX`<p>Las frecuencias viables pasan a ser \(f_n=\frac{nc}{2d\sqrt{\varepsilon_r}}=\frac{nf_0}{2\sqrt{\varepsilon_r}}\). Midiendo una frecuencia de resonancia \(f'\) y contando las semiondas \(n\) del campo: \(\varepsilon_r=\left(\frac{nf_0}{2f'}\right)^2\). (El dato «\(3f_0\)» del enunciado se interpreta con este procedimiento; por sí solo no fija \(n\).)</p>`)]},
{n:'Problema 2',links:['smithcarta','cuartoonda','zin'],q:TX`<p>Para medir una antena se usa una línea de 50 Ω de longitud eléctrica 43°. En su entrada se mide \(Z_{L-m}=100-j26.36\ \Omega\).</p>${FIG('f28Ene_c1','Línea de 43° hasta la antena')}`,
parts:[XP('a)','Impedancia de la antena (1.5p).',TX`<p>Se deshace el giro (−43°, hacia la carga): \(Z_L=50.0+j40.0\ \Omega\).</p>`),
XP('b)','Coeficiente en la carga (1.5p).',TX`<p>\(\Gamma_L=0.371\angle68.2^\circ\) (en la entrada, \(0.371\angle-17.8^\circ\)).</p>`),
XP('c)','Línea θ_A más corta para una impedancia real (1p).',TX`${FIG('f28Ene_c2','Red: λ/4 de Z_ox, línea θ_A y la línea de medida')}<p>Desde \(Z_{L-m}\) (ángulo −17.8°) hasta el semieje real negativo: \(\theta_A=81.1^\circ\).</p>`),
XP('d)','Impedancia real Z_A (1p).',TX`<p>\(Z_A=Z_0/S=22.9\ \Omega\) (\(S=2.18\)).</p>`),
XP('e)','Z_ox del cuarto de onda (1p).',TX`<p>\(Z_{ox}=\sqrt{50\cdot22.9}=33.9\ \Omega\).</p>`),
XP('f)','Segunda solución: θ_A2 (1p).',TX`<p>Media vuelta más: \(\theta_{A2}=171.1^\circ\).</p>`),
XP('g)','Z_A2 (1p).',TX`<p>\(Z_{A2}=SZ_0=109.0\ \Omega\).</p>`),
XP('h)','Z_ox en este caso (1p).',TX`<p>\(\sqrt{50\cdot109.0}=73.8\ \Omega\).</p>`),
XP('i)','Layout de las dos soluciones (1p).',TX`<p>La primera tiene una línea más corta (81°) y un transformador de 33.9 Ω, más ancho que la línea de 50 Ω. La segunda es mucho más larga (171°, más pérdidas y más dependencia con la frecuencia) y su transformador de 73.8 Ω es más estrecho.</p>`)]}]});

exam({id:'e2024nov',year:'2024',short:'nov 24',title:'Examen final · noviembre de 2024',date:'noviembre de 2024',meta:'1 problema · 2 h',topics:['condensador serie y línea','λ/4','stub equivalente'],
intro:'Un problema de adaptación (3 + 5 + 2 puntos).',
items:[{n:'Problema 1',links:['smithstub','smithcarta','cuartoonda','cortoabierto'],q:TX`<p>Adaptar \(Z_L=75-j25\ \Omega\) a 50 Ω a 2000 MHz con un condensador serie \(C_A\) y una línea de 50 Ω y longitud \(\Theta_A\).</p>${FIG('fNov24_c1','Condensador serie y línea')}`,
parts:[XP('a)','Longitud eléctrica y condensador (3p).',TX`<p>Hay que llegar a \(r=1\) por la mitad inductiva: \(\Theta_A=126.2^\circ\), \(Z=50+j28.9\ \Omega\):</p><div class="eq">\[ C_A=\frac{1}{2\pi\cdot2\cdot10^9\cdot28.9}=2.76\ \text{pF} \]</div><p>(La otra intersección, a 20.1°, da \(50-j28.9\) y necesitaría una bobina.)</p>`),
XP('b)','Con \\(C_B=4\\) pF fijo y un λ/4 de \\(Z_A\\): \\(\\Theta_B\\) y \\(Z_A\\) (5p).',TX`${FIG('fNov24_c2','λ/4, condensador de 4 pF y línea')}<p>\(X_{C_B}=19.9\ \Omega\): buscamos \(X=+19.9\) sobre la circunferencia de la carga. \(\Theta_B=106.9^\circ\): \(Z=35.8+j19.9\Rightarrow R'=35.8\ \Omega\), \(Z_A=\sqrt{50\cdot35.8}=42.3\ \Omega\). (Otra solución: \(\Theta_B=151.1^\circ\), \(R'=80.9\ \Omega\), \(Z_A=63.6\ \Omega\).)</p>`),
XP('c)','Implementar el condensador de forma distribuida (2p).',TX`<p>Lo directo es un stub en circuito abierto en <b>serie</b>: con 50 Ω, \(-j50\cot\theta=-j19.9\Rightarrow\theta=68.3^\circ\). Un stub abierto corto es capacitivo, como el condensador, y no necesita vía a masa. Pero en microstrip un stub serie no es práctico; para hacerlo en paralelo hay que rediseñar la red, por ejemplo con un stub en paralelo y una línea (como el problema 2 de enero de 2025).</p>`)]}]});

exam({id:'e2025ene',year:'2025',short:'ene 25',title:'Examen · 14 de enero (2025)',date:'14 de enero (el enunciado dice 2024; por su posición es de 2025)',meta:'2 problemas · 3 h',topics:['reflector diédrico','susceptancia en paralelo','ancho de banda'],
intro:'Dos problemas del 50 %. El encabezado del enunciado dice «14 ENERO 2024», pero aparece después del examen de noviembre de 2024.',
items:[{n:'Problema 1',links:['conductor','direccion','poynting'],q:TX`<p>Señal con \(\vec E(\vec r)=\frac{1}{\sqrt2}(\hat x-\hat y)e^{-j(x+y)2\pi}\). En su trayectoria hay dos planos conductores ideales, en ZY (\(x=0\)) y en ZX (\(y=0\)), que forman una esquina de 90° en el origen. La onda incide primero en el plano ZY.</p>${FIG('f14Ene_corner','Esquina de dos planos conductores')}`,
parts:[XP('a)','Densidad de potencia (0.5p).',TX`<p>\(|\vec E|=1\) V/m: \(S=\frac{1}{2\eta_0}=1.33\) mW/m².</p>`),
XP('b)','Polarización (1p).',TX`<p>Lineal.</p>`),
XP('c)','Densidad de potencia de la componente x̂ (0.5p).',TX`<p>\(|E_x|^2=1/2\): 0.66 mW/m².</p>`),
XP('d)','Esquema de la incidencia y las reflexiones (2p).',TX`<p>\(\hat k_i=\frac{(1,1,0)}{\sqrt2}\). Tras el plano \(x=0\): \(\hat k_1=\frac{(-1,1,0)}{\sqrt2}\). Tras el plano \(y=0\): \(\hat k_2=\frac{(-1,-1,0)}{\sqrt2}=-\hat k_i\). Es un <b>reflector diédrico</b>: devuelve la onda en la dirección de llegada. En cada reflexión cambia la componente tangencial del campo eléctrico y H sigue según \(-\hat z\).</p>`),
XP('e)','Campo magnético incidente (0.5p).',TX`<p>\(\vec H_i=-\hat z\frac{1}{\eta_0}e^{-j2\pi(x+y)}\).</p>`),
XP('f)','Eléctrico reflejado en el primer plano (0.5p).',TX`<p>\(\vec E_1=\frac{1}{\sqrt2}(\hat x+\hat y)e^{-j2\pi(-x+y)}\).</p>`),
XP('g)','Magnético reflejado en el primer plano (0.5p).',TX`<p>\(\vec H_1=-\hat z\frac{1}{\eta_0}e^{-j2\pi(-x+y)}\).</p>`),
XP('h)','Eléctrico reflejado en el segundo plano (0.5p).',TX`<p>\(\vec E_2=\frac{1}{\sqrt2}(-\hat x+\hat y)e^{j2\pi(x+y)}\).</p>`),
XP('i)','Magnético reflejado en el segundo plano (0.5p).',TX`<p>\(\vec H_2=-\hat z\frac{1}{\eta_0}e^{j2\pi(x+y)}\).</p>`),
XP('j)','Eléctrico incidente instantáneo (0.5p).',TX`<p>\(\vec{\mathcal E}_i=\hat e_i\cos(\omega t-2\pi(x+y))\), \(\hat e_i=\frac{\hat x-\hat y}{\sqrt2}\).</p>`),
XP('k)','Eléctrico reflejado instantáneo (0.5p).',TX`<p>\(\vec{\mathcal E}_2=-\hat e_i\cos(\omega t+2\pi(x+y))\).</p>`),
XP('l)','Evolución sobre la recta y = −x (2p).',TX`<p>Allí \(x+y=0\): \(\vec{\mathcal E}_i=\hat e_i\cos\omega t\) y \(\vec{\mathcal E}_2=-\hat e_i\cos\omega t\): 1, 0.71, 0, −0.71, −1 V/m y sus opuestos para \(\omega t=0\dots\pi\). La incidente y la doblemente reflejada se cancelan en esa recta (es un nodo de su onda estacionaria).</p>`),
XP('m)','Amplitud reflejada con incidencia a 27° del plano (0.5p).',TX`<p>La misma, 1 V/m: un conductor perfecto refleja todo con cualquier ángulo, y el diédrico sigue devolviendo la onda paralela a la incidente.</p>`)]},
{n:'Problema 2',links:['smithstub','cortoabierto','microstrip'],q:TX`<p>Adaptar \(Z_L=75+j25\ \Omega\) a 50 Ω a 4000 MHz con una línea de 50 Ω y una susceptancia \(B\) en paralelo a la entrada.</p>${FIG('f14Ene_c','Susceptancia en paralelo y línea')}`,
parts:[XP('a)','Longitud y susceptancia (3p).',TX`<p>Se gira la admitancia de la carga hasta \(g=1\):</p><ul><li>\(\theta_A=69.9^\circ\): \(Y=0.02+j0.01155\) S → \(B=-0.01155\) S (inductiva).</li><li>\(\theta_A=143.8^\circ\): \(Y=0.02-j0.01155\) S → \(B=+0.01155\) S (capacitiva).</li></ul>`),
XP('b)','Elemento concentrado y su valor (2p).',TX`<p>Primera solución: bobina \(L=\frac{1}{\omega|B|}=3.45\) nH. Segunda: condensador \(C=\frac{B}{\omega}=0.459\) pF.</p>`),
XP('c)','Implementación distribuida más eficiente en espacio (2p).',TX`<p>Stubs de 50 Ω: para \(-j0.577\) (normalizado), corto de 60° o abierto de 150°; para \(+j0.577\), abierto de 30° o corto de 120°. La red más compacta es \(\theta_A=69.9^\circ\) con un stub en <b>cortocircuito de 60°</b> (130° en total, frente a 174° de la otra).</p>`),
XP('d)','Layout microstrip (1p).',TX`<p>Línea de 50 Ω de 69.9° hasta la carga y, en la entrada, un stub de 50 Ω de 60° perpendicular, terminado en una vía a masa.</p>`),
XP('e)','Ancho de banda con un margen de ±5 Ω en la parte imaginaria (2p).',TX`<p>Recalculando la red con las longitudes escaladas con \(f\), \(|\mathrm{Im}\,Z_{in}|\le5\ \Omega\) entre 3.81 y 4.32 GHz: unos 500 MHz (12.5 %).</p>`)]}]});

exam({id:'e2025oct',year:'2025',short:'oct 25',title:'Parcial de LT · octubre de 2025',date:'octubre de 2025',meta:'1 problema · 2 h',topics:['stub en corto y en abierto','equivalente concentrado','respuesta en frecuencia'],
intro:'Parcial de líneas de transmisión: adaptar la antena de un módulo de satélite.',
items:[{n:'Problema 1',links:['smithstub','cortoabierto','smithfreq'],q:TX`<p>La antena tiene \(Z_L=75+j50\ \Omega\) y se adapta a 50 Ω a 2000 MHz con una línea de 50 Ω y un stub de 50 Ω en paralelo: en (a) acabado en cortocircuito y en (b) en circuito abierto.</p>${FIG('fOct25','Configuraciones (a) y (b)')}`,
parts:[XP('a)','Impedancia necesaria en el plano A para el circuito (a) (1p).',TX`<p>Para que un stub en paralelo adapte, la admitancia en A debe tener conductancia 1/50 S (estar en la circunferencia \(g=1\)) y una susceptancia que el stub pueda anular. Con un stub en corto corto (inductivo, \(B\lt0\)) conviene que sea \(y=1+jb\), \(b\gt0\).</p>`),
XP('b)','Z_eq_A (1p).',TX`<p>\(y=1+j0.913\Rightarrow Z_{eq\_A}=27.3-j24.9\ \Omega\).</p>`),
XP('c)','θ_A (1p).',TX`<p>\(\theta_A=78.1^\circ\).</p>`),
XP('d)','θ_B del stub en corto (1p).',TX`<p>\(-\cot\theta_B=-0.913\Rightarrow\theta_B=47.6^\circ\).</p>`),
XP('e)','Elemento concentrado equivalente (0.5p).',TX`<p>Susceptancia \(-0.0183\) S: bobina \(L=\frac{1}{2\pi\cdot2\cdot10^9\cdot0.0183}=4.36\) nH.</p>`),
XP('f)','Impedancia necesaria en A2 para el circuito (b) (1p).',TX`<p>Con un stub en abierto corto (capacitivo) se busca \(y=1-jb\).</p>`),
XP('g)','Z_eq_A2 (1p).',TX`<p>\(y=1-j0.913\Rightarrow Z_{eq\_A2}=27.3+j24.9\ \Omega\).</p>`),
XP('h)','θ_C (1p).',TX`<p>\(\theta_C=143.6^\circ\).</p>`),
XP('i)','θ_D del stub en abierto (1p).',TX`<p>\(\tan\theta_D=0.913\Rightarrow\theta_D=42.4^\circ\).</p>`),
XP('j)','Elemento concentrado equivalente (0.5p).',TX`<p>Condensador \(C=\frac{0.0183}{2\pi\cdot2\cdot10^9}=1.45\) pF.</p>`),
XP('k)','Circuito (a) a 2050 MHz (1p).',TX`<p>Escalando las longitudes eléctricas por \(2050/2000\): \(Z_{in}=46.8-j2.8\ \Omega\), \(|\Gamma|=0.044\) (pérdidas de retorno de 27 dB). La adaptación se mantiene bien a 50 MHz de distancia.</p>`)]}]});

const T26=[
['Una onda en el plano XZ incide sobre un conductor en YZ (x = 0) con \\(\\hat k_i=(\\hat x+\\hat z)/\\sqrt2\\). Dirección de la reflejada:',['(−x̂ + ẑ)/√2','(x̂ − ẑ)/√2','(−x̂ − ẑ)/√2','Ninguna'],0,'Cambia la componente normal (x).'],
['El campo magnético incidente está según ĥ = ŷ. Polarización del campo eléctrico incidente:',['(−x̂ + ẑ)/√2','(x̂ − ẑ)/√2','(−x̂ − ẑ)/√2','Ninguna'],1,'\\(\\hat e=\\hat h\\times\\hat k=\\hat y\\times\\frac{\\hat x+\\hat z}{\\sqrt2}=\\frac{\\hat x-\\hat z}{\\sqrt2}\\).'],
['Polarización del campo eléctrico reflejado:',['(−x̂ + ẑ)/√2','(x̂ + ẑ)/√2','(−x̂ − ẑ)/√2','Ninguna'],1,'Se conserva \\(E_x\\) (normal) y cambia \\(E_z\\) (tangencial).'],
['Polarización de \\(\\vec E=E_0((1+j)\\hat x+(-1-j)\\hat y)e^{-j(x+y)/\\sqrt2}\\):',['Circular a derechas','Circular a izquierdas','Lineal oblicua','Alineal'],2,'\\(\\vec E=(1+j)E_0(\\hat x-\\hat y)\\): fase común.'],
['b para que \\(\\vec E=E_0((1+jb)\\hat x+(1-a)\\hat y)e^{-j(x-y)/\\sqrt2}\\) sea onda plana:',['a = b','a = jb','a = −jb','a = −b'],2,'\\(\\vec k\\propto(1,-1)\\): \\((1+jb)-(1-a)=0\\Rightarrow a=-jb\\).']];
exam({id:'e2026ene',year:'2026',short:'ene 26 test',title:'Test · enero de 2026',date:'enero de 2026',kind:'Test',meta:'5 preguntas',topics:['reflexión oblicua','polarización'],intro:'Cuestiones de la convocatoria de enero de 2026.',items:mcItems(T26)});

exam({id:'e2026ene30',year:'2026',short:'30 ene 26',title:'Parcial · 30 de enero de 2026',date:'30 de enero de 2026',meta:'1 problema · 2 h 30',topics:['multicapa de λ/4','espejo de Bragg','onda estacionaria'],
intro:'Un problema de capas dieléctricas: cinco láminas de cuarto de onda sobre un material de ε_r = 3.',
items:[{n:'Problema 1',links:['smithcapas','cuartoonda','conductor'],q:TX`<p>Un material A de \(\varepsilon_r=3\) ocupa todo \(z\gt\) (semi-infinito). Se le depositan cinco láminas de espesor \(d_k=\frac{\lambda_0}{4\sqrt{\varepsilon_{rk}}}\): las 2 y 4 de \(\varepsilon_r=1.1\) y las 1, 3 y 5 de \(\varepsilon_r=16\) (la 1 junto a A y la 5 junto al vacío, en \(z=0\)). \(\eta_0=120\pi\).</p>${FIG('f30Ene','Cinco láminas sobre el material A')}`,
parts:[XP('1)','Impedancia en el plano de referencia del medio A (1p).',TX`<p>\(\eta_A=\eta_0/\sqrt3=217.7\ \Omega\).</p>`),
XP('2)','Coeficiente de reflexión en z = 0. ¿Aproximación evidente? (2p)',TX`<p>Cada lámina es un inversor: \(\eta_{in}=\eta_k^2/\eta_{carga}\). En normalizado (\(n_H=4\), \(n_L=\sqrt{1.1}\)):</p><div class="eq">\[ z_{in}=\frac{1}{n_A}\left(\frac{n_L^2}{n_H^2}\right)^2\frac{1}{n_H^2}\cdot\frac{n_A^2}{1}\ \Rightarrow\ z_{in}=\frac{n_A n_L^4}{n_H^6}=5.1\cdot10^{-4} \]</div><p>\(\Gamma=\frac{z_{in}-1}{z_{in}+1}=-0.9990\approx-1\): la estructura se comporta como un <b>cortocircuito</b> (refleja el 99.8 %).</p>`),
XP('3)','Analogía (1p).',TX`<p>Es un <b>espejo de Bragg</b> (espejo dieléctrico): una cadena de transformadores de λ/4 alternados que reduce la impedancia en cada par de capas, como un conductor perfecto pero sin pérdidas óhmicas. Es lo que usan los láseres y los filtros ópticos.</p>`),
XP('4)','Onda estacionaria en el vacío con polarización x̂ (1p).',TX`<p>\(\vec E=\hat xE_0\left(e^{-jk_0z}+\Gamma e^{jk_0z}\right)\approx-2jE_0\hat x\sin k_0z\), \(z\lt0\).</p>`),
XP('5)','Posición del primer máximo (1p).',TX`<p>Con \(\Gamma\approx-1\) hay un nulo en \(z=0\) y el primer máximo en \(z=-\lambda_0/4\).</p>`),
XP('6)','Campo magnético incidente (1p).',TX`<p>\(\vec H_i=\hat y\frac{E_0}{\eta_0}e^{-jk_0z}\).</p>`),
XP('7)','Campo magnético incidente instantáneo (1p).',TX`<p>\(\vec{\mathcal H}_i=\hat y\frac{E_0}{\eta_0}\cos(\omega t-k_0z)\).</p>`),
XP('8)','Alternando las láminas (2 y 4 de ε_r = 16; 1, 3 y 5 de 1.1): Γ y comportamiento (1p).',TX`<p>Ahora \(z_{in}=\frac{n_A n_H^4}{n_L^6}=333\Rightarrow\Gamma=+0.994\): se comporta como un <b>circuito abierto</b> (una «pared magnética»), con un máximo de campo eléctrico en la superficie en lugar de un nulo. Refleja algo menos (98.8 %) porque la última capa es la de bajo contraste.</p>`),
XP('9)','Potencia transmitida con 1 W/m² incidente (1p).',TX`<p>\(S_t=(1-|\Gamma|^2)\cdot1\): 2.0 mW/m² con la primera disposición y 11.9 mW/m² con la alternada.</p>`)]}]});

// --- índice de enlaces entre laboratorios y problemas/exámenes
EXAMS.push(...EXAMENES);
for(const k in EXLINK)delete EXLINK[k];for(const e of EXAMS)for(const it of e.items)for(const l of (it.links||[]))(EXLINK[l]=EXLINK[l]||[]).push([e.id,it.n]);

// ---- fondo animado de la portada (escenas electromagnéticas)
class HeroBG{
  constructor(cv){this.cv=cv;this.ctx=cv.getContext('2d');this.cv._resize=()=>this.resize();track(cv);this.resize();}
  resize(){const b=this.cv.getBoundingClientRect();this.dpr=Math.min(1.5,window.devicePixelRatio||1);this.W=Math.max(1,b.width);this.H=Math.max(1,b.height);this.cv.width=Math.round(this.W*this.dpr);this.cv.height=Math.round(this.H*this.dpr);}
  cam(yaw,pitch,cx,cy,k){this.cy_=Math.cos(yaw);this.sy_=Math.sin(yaw);this.cp_=Math.cos(pitch);this.sp_=Math.sin(pitch);this.ox=cx;this.oy=cy;this.k=k;}
  P(x,y,z){const x1=x*this.cy_+z*this.sy_,z1=-x*this.sy_+z*this.cy_,y2=y*this.cp_-z1*this.sp_,z2=y*this.sp_+z1*this.cp_,f=1/(1+z2/7);return [this.ox+x1*f*this.k,this.oy-y2*f*this.k,z2,f];}
  fade(z){return clamp(0.85-(z+2.2)/6,0.12,0.85);}
  rgb(a,c){return alpha(c==='h'?(COL.im2||COL.hl):c==='s'?COL.hl:COL.acc,a);}
  seg(a,b,al,w=1.3,c){const p=this.P(...a),q=this.P(...b),x=this.ctx;x.strokeStyle=this.rgb(al,c);x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.stroke();}
  dot(a,r,al,c){const p=this.P(...a),x=this.ctx;x.fillStyle=this.rgb(al,c);x.beginPath();x.arc(p[0],p[1],Math.max(0.8,r*p[3]),0,TAU);x.fill();}
  poly(pts,a,w=1,c){const x=this.ctx;x.beginPath();pts.forEach((v,i)=>{const p=this.P(v[0],v[1],v[2]);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);});x.strokeStyle=this.rgb(a,c);x.lineWidth=w;x.stroke();}
  frame(t,slide){const c=this.ctx,W=this.W,H=this.H;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,W,H);c.lineCap='round';
    const narrow=W<700,cx=narrow?W*0.5:W*0.64,cy=narrow?H*0.34:H*0.5,k=Math.min(W*(narrow?0.95:0.55),H*1.1)*0.27;
    this['s'+slide](t,cx,cy,k);}
  s0(t,cx,cy,k){ // onda TEM: E vertical, H horizontal, avanzando en x
    this.cam(-0.55+0.08*Math.sin(t*0.1),-0.28,cx,cy,k*1.05);const N=64,X=i=>-2.6+5.2*i/(N-1),kk=2.6,w=1.4;
    this.seg([-2.8,0,0],[2.9,0,0],0.5,1.3);
    const pe=[],ph=[];
    for(let i=0;i<N;i++){const x=X(i),v=Math.cos(kk*x-w*t)*0.9;const a=this.fade(this.P(x,0,0)[2]);
      this.seg([x,0,0],[x,v,0],a*0.85,1.4);this.dot([x,v,0],2.6,a);this.seg([x,0,0],[x,0,v*0.75],a*0.5,1.1,'h');pe.push([x,v,0]);ph.push([x,0,v*0.75]);}
    this.poly(pe,0.75,1.8);this.poly(ph,0.45,1.4,'h');}
  s1(t,cx,cy,k){ // polarización circular: hélice y vector giratorio
    this.cam(-0.62+0.1*Math.sin(t*0.12),-0.25,cx,cy,k*1.08);const kk=2.4,w=1.5,R=0.85;
    this.seg([-2.8,0,0],[3,0,0],0.5,1.3);const pts=[];
    for(let x=-2.6;x<=2.6;x+=0.02){const ph=kk*x-w*t;pts.push([x,R*Math.cos(ph),R*Math.sin(ph)]);}
    this.poly(pts,0.8,2);
    for(let x=-2.6;x<=2.6;x+=0.16){const ph=kk*x-w*t;this.seg([x,0,0],[x,R*Math.cos(ph),R*Math.sin(ph)],this.fade(this.P(x,0,0)[2])*0.55,1.1);}
    const ph0=kk*2.6-w*t;const c=[];for(let a=0;a<=TAU+0.01;a+=0.08)c.push([2.6,R*Math.cos(a),R*Math.sin(a)]);this.poly(c,0.35,1.2,'h');
    this.seg([2.6,0,0],[2.6,R*Math.cos(ph0),R*Math.sin(ph0)],0.95,2.6);this.dot([2.6,R*Math.cos(ph0),R*Math.sin(ph0)],4,1);}
  s2(t,cx,cy,k){ // onda estacionaria frente a un conductor perfecto
    this.cam(-0.5+0.06*Math.sin(t*0.1),-0.3,cx,cy,k*1.05);const kk=2.8,w=1.6,xw=2.2;
    for(let y=-1.1;y<=1.1;y+=0.22)this.seg([xw,y,-1],[xw,y,1],0.3,1,'h');for(let z=-1;z<=1;z+=0.25)this.seg([xw,-1.1,z],[xw,1.1,z],0.3,1,'h');
    this.seg([-2.8,0,0],[xw,0,0],0.5,1.3);const pe=[],env=[],env2=[];
    for(let x=-2.6;x<=xw;x+=0.07){const d=xw-x,v=2*Math.sin(kk*d)*Math.sin(w*t)*0.5;const a=this.fade(this.P(x,0,0)[2]);this.seg([x,0,0],[x,v,0],a*0.8,1.3);pe.push([x,v,0]);env.push([x,Math.abs(Math.sin(kk*d)),0]);env2.push([x,-Math.abs(Math.sin(kk*d)),0]);}
    this.poly(pe,0.85,2);this.poly(env,0.25,1);this.poly(env2,0.25,1);}
  s3(t,cx,cy,k){ // fibra óptica: cilindro y rayo en zigzag
    this.cam(-0.5+0.08*Math.sin(t*0.1),-0.22,cx,cy,k*1.05);const R=0.62,L0=-2.8,L1=2.8;
    for(let a=0;a<TAU;a+=TAU/14)this.seg([L0,R*Math.cos(a),R*Math.sin(a)],[L1,R*Math.cos(a),R*Math.sin(a)],0.12,1,'h');
    for(let x=L0;x<=L1+0.01;x+=0.7){const c=[];for(let a=0;a<=TAU+0.01;a+=0.15)c.push([x,R*Math.cos(a),R*Math.sin(a)]);this.poly(c,0.22,1,'h');}
    const slope=0.55,P=[];let y=-R*0.8,dir=1,x=L0;P.push([x,y,0]);while(x<L1){const ny=dir>0?R:-R;const dx=(ny-y)/(dir*slope)*0.5;x=Math.min(L1,x+Math.abs(dx));y=y+dir*slope*2*Math.abs(dx);if(Math.abs(y)>=R){y=dir*R;dir=-dir;}P.push([x,y,0]);}
    this.poly(P,0.85,2.2);const u=((t*0.35)%1),i=Math.floor(u*(P.length-1)),f=u*(P.length-1)-i,a=P[i],b=P[Math.min(P.length-1,i+1)];
    this.dot([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,0],5,1,'s');}
  s4(t,cx,cy,k){ // frentes de onda desde una fuente en movimiento (Doppler)
    this.cam(-0.35,-0.75,cx,cy+k*0.2,k*1.0);const v=0.45,c=1.3,T=0.8;const xs=tt=>-1.2+v*Math.sin(tt*0.35)*2.2;
    for(let n=0;n<10;n++){const te=t-n*T;const age=t-te;const R=c*age;if(R>3.4)continue;const x0=xs(te),pts=[];for(let a=0;a<=TAU+0.01;a+=0.06)pts.push([x0+R*Math.cos(a),0,R*Math.sin(a)]);this.poly(pts,clamp(0.85-R/4,0.08,0.8),1.6);}
    this.dot([xs(t),0,0],6,1);this.dot([2.2,0,0],5,0.9,'s');}
}
