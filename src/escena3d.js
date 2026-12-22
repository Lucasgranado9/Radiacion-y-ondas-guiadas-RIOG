// =====================================================================
// Escena 3D de los laboratorios (WebGL2, sin dependencias).
// Un único contexto gráfico compartido por todas las escenas. Dibuja con luz,
// metales, medios translúcidos y sombra sobre el suelo. Si el navegador no
// tiene WebGL2, las mismas órdenes se dibujan en un lienzo 2D.
//
// Mundo: x a la derecha, y hacia arriba, z hacia el observador al girar.
// Órdenes:  line poly dot arrow text          (trazo, igual que antes)
//           tube shell box disc ball quad surf ribbon   (cuerpos y superficies)
// Opciones de los cuerpos: {metal:0–1, a:opacidad, flat:sin luz}
// =====================================================================
const MAT={cobre:'#cf8a55',oro:'#d9ae4e',acero:'#b4bac4',alu:'#c9cdd4',laton:'#cdb063',grafito:'#4a4d53',negro:'#2a2c31',
  pe:'#eef3f8',ptfe:'#f4f6f8',fr4:'#4f9a78',alumina:'#efeae0',vidrio:'#8ecbf0',agua:'#4d9fd6',tierra:'#b39166',nucleo:'#5fb4f5',masa:'#c98f5e'};
const _cc=new Map();
function rgba(c){if(Array.isArray(c))return c;let v=_cc.get(c);if(v)return v;
  if(c&&c[0]==='#'){let s=c.slice(1);if(s.length===3)s=s.split('').map(x=>x+x).join('');const n=parseInt(s,16);v=[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255,1];}
  else{const m=String(c).match(/[\d.]+/g);v=m?[m[0]/255,m[1]/255,m[2]/255,m[3]===undefined?1:+m[3]]:[.5,.5,.5,1];}
  if(_cc.size>4000)_cc.clear();_cc.set(c,v);return v;}
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t];
// color de campo con signo: azul (+) · naranja (−); la opacidad crece con el valor
function fieldCol(v,amax=.85,amin=0){const m=Math.min(1,Math.abs(v)),c=rgba(v>=0?COL.re:COL.im);return [c[0],c[1],c[2],amin+(amax-amin)*Math.pow(m,.8)];}

class FBuf{constructor(n,s){this.s=s;this.d=new Float32Array(n*s);this.n=0;}
  need(k){const L=(this.n+k)*this.s;if(L>this.d.length){const e=new Float32Array(Math.max(L,this.d.length*2));e.set(this.d);this.d=e;}}}

let STAGES=[];
const G3={ready:null,
  init(){if(this.ready!==null)return this.ready;
    const cv=document.createElement('canvas');cv.className='glc';cv.setAttribute('aria-hidden','true');
    let gl=null;try{gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'});}catch(e){}
    if(!gl)return this.ready=false;
    this.cv=cv;this.gl=gl;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;});cv.addEventListener('webglcontextrestored',()=>{this.lost=false;this.build();});
    try{this.build();}catch(e){console.warn('WebGL2 no disponible:',e.message);return this.ready=false;}
    return this.ready=true;},
  prog(vs,fs){const gl=this.gl,p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}
    gl.linkProgram(p);const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return {p,u};},
  build(){const gl=this.gl;
    const cam=`uniform vec4 uR;uniform vec4 uS;uniform vec2 uZ;uniform float uSh;uniform float uF;out vec3 vP;out vec3 vN;out vec4 vC;out vec2 vM;
vec3 rot(vec3 p){float x=p.x*uR.x+p.z*uR.y,z=-p.x*uR.y+p.z*uR.x;return vec3(x,p.y*uR.z-z*uR.w,p.y*uR.w+z*uR.z);}
void put(vec3 w,vec3 n){if(uSh>.5)w.y=uF;vec3 v=rot(w);vP=v;vN=rot(n);float q=1.+uS.w*v.z/8.;gl_Position=vec4(v.x*uS.x,v.y*uS.y-uS.z*q,uZ.x*v.z+uZ.y,q);}`;
    const light=`in vec3 vP;in vec3 vN;in vec4 vC;in vec2 vM;out vec4 o;uniform float uSh;uniform vec4 uSC;uniform float uPe;uniform float uDk;
void main(){if(uSh>.5){o=uSC;return;}
 vec3 c=vC.rgb;if(vM.y<.5){vec3 V=uPe>.01?normalize(vec3(0.,0.,-8./uPe)-vP):vec3(0.,0.,-1.);vec3 N=normalize(vN);if(dot(N,V)<0.)N=-N;
 vec3 L=normalize(vec3(-.45,.85,-.6)),L2=normalize(vec3(.8,.15,-.5));float d=max(dot(N,L),0.),d2=max(dot(N,L2),0.);vec3 H=normalize(L+V);float nv=max(dot(N,V),0.),fr=pow(1.-nv,4.);
 vec3 R=reflect(-V,N);float env=.34+.5*smoothstep(-.35,.75,R.y)+.35*smoothstep(.55,.95,dot(R,L))-.22*smoothstep(.0,-.8,R.y);
 vec3 dif=c*(.74+.34*d+.1*d2+.05*N.y)+vec3(.16)*pow(max(dot(N,H),0.),42.)+vec3(.07)*fr;
 vec3 met=c*(.32+.92*env+.18*d)+vec3(.5)*pow(max(dot(N,H),0.),70.)+vec3(.22)*fr;
 c=mix(dif,met,vM.x);c*=mix(1.,.94,uDk);}
 o=vec4(min(c,1.)*vC.a,vC.a);}`;
    this.pT=this.prog(cam+`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 c;layout(location=3) in vec2 m;void main(){vC=c;vM=m;put(p,n);}`,light);
    this.pI=this.prog(cam+`layout(location=0) in vec4 g;layout(location=1) in float k;layout(location=2) in vec3 A;layout(location=3) in vec3 B;layout(location=4) in vec2 r;layout(location=5) in vec4 c;
void main(){vec3 U=B-A;float L=length(U);U=L>1e-6?U/L:vec3(0.,1.,0.);vec3 T=normalize(abs(U.y)<.9?cross(vec3(0.,1.,0.),U):cross(vec3(1.,0.,0.),U)),W=cross(U,T);
 vec3 rad=T*g.y+W*g.w,n=rad+U*g.z,p;if(k<.5)p=mix(A,B,g.x)+r.x*n;else{p=mix(A,B,g.x)+r.x*(1.-g.x)*rad;n=k<1.5?normalize(rad*L+U*r.x):-U;}
 vC=c;vM=vec2(r.y,0.);put(p,n);}`,light);
    this.pG=this.prog(cam+`layout(location=0) in vec2 p;out vec2 q;void main(){q=p;vC=vec4(0.);vM=vec2(0.);put(vec3(p.x,uF,p.y),vec3(0.,1.,0.));}`,
      `in vec2 q;out vec4 o;uniform vec4 uGC;void main(){vec2 f=q/.5,w=fwidth(f)*1.1;vec2 g=abs(fract(f-.5)-.5)/w;float l=1.-min(min(g.x,g.y),1.);float r=length(q*vec2(.27,.42));float a=smoothstep(1.,.15,r);o=vec4(uGC.rgb,1.)*uGC.a*a*(l*.8+.1);}`);
    const vb=(d,t=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);if(d)gl.bufferData(gl.ARRAY_BUFFER,d,t);return b;};
    // malla de cápsula (cilindro con extremos redondeados) y de cono
    const cap=(S,R)=>{const rows=[];for(let i=0;i<=R;i++){const a=-PI/2+PI/2*i/R;rows.push([0,Math.cos(a),Math.sin(a)]);}for(let i=0;i<=R;i++){const a=PI/2*i/R;rows.push([1,Math.cos(a),Math.sin(a)]);}
      const v=[];const P=(row,s)=>{const t=TAU*s/S;v.push(row[0],row[1]*Math.cos(t),row[2],row[1]*Math.sin(t),0);};
      for(let i=0;i<rows.length-1;i++)for(let s=0;s<S;s++){P(rows[i],s);P(rows[i+1],s);P(rows[i+1],s+1);P(rows[i],s);P(rows[i+1],s+1);P(rows[i],s+1);}return new Float32Array(v);};
    const cone=S=>{const v=[];const P=(t,s,k)=>{const a=TAU*s/S;v.push(t,Math.cos(a),0,Math.sin(a),k);};for(let s=0;s<S;s++){P(0,s,1);P(1,s+.5,1);P(0,s+1,1);v.push(0,0,0,0,2);P(0,s,2);P(0,s+1,2);}return new Float32Array(v);};
    const mk=(mesh)=>{const o={n:mesh.length/5,vao:gl.createVertexArray(),ib:gl.createBuffer(),buf:new FBuf(2048,12)};gl.bindVertexArray(o.vao);vb(mesh);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,20,16);
      gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);let off=0;for(const [l,s] of [[2,3],[3,3],[4,2],[5,4]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,48,off);gl.vertexAttribDivisor(l,1);off+=4*s;}gl.bindVertexArray(null);return o;};
    this.caps=mk(cap(9,2));this.sph=mk(cap(18,6));this.cones=mk(cone(16));
    this.tri={vao:gl.createVertexArray(),b:gl.createBuffer(),op:new FBuf(8192,12),tr:new FBuf(8192,12),dep:[]};gl.bindVertexArray(this.tri.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.tri.b);{let off=0;for(const [l,s] of [[0,3],[1,3],[2,4],[3,2]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,48,off);off+=4*s;}}
    this.gv=gl.createVertexArray();gl.bindVertexArray(this.gv);vb(new Float32Array([-5,-4,5,-4,5,4,-5,-4,5,4,-5,4]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);gl.bindVertexArray(null);},
  inst(o,a,b,r,metal,c){const B=o.buf;B.need(1);const d=B.d,i=B.n*12;d[i]=a[0];d[i+1]=a[1];d[i+2]=a[2];d[i+3]=b[0];d[i+4]=b[1];d[i+5]=b[2];d[i+6]=r;d[i+7]=metal;d[i+8]=c[0];d[i+9]=c[1];d[i+10]=c[2];d[i+11]=1;B.n++;},
  clear(){for(const o of [this.caps,this.sph,this.cones])o.buf.n=0;this.tri.op.n=0;this.tri.tr.n=0;this.tri.dep.length=0;}
};

class Stage3D{
  constructor(parent,o={}){
    this.o=Object.assign({height:'min(62vh,560px)',def:'3d',scale:1,cy:14,floor:-1.7,label:'Vista 3D interactiva'},o);
    this.views=this.o.views||{'3d':['3D',-0.5,-0.32,1]};this.floor=this.o.floor;
    this.wrap=h('div',{class:'stage s3'});
    this.cv=h('canvas',{class:'ov',style:'height:'+this.o.height,role:'img',tabindex:'0','aria-label':this.o.label+'. Con el teclado: flechas para girar, más y menos para acercar, cero para recentrar.'});
    this.wrap.append(this.cv);this.vbtn={};
    this.gl=G3.init();if(this.gl)this.wrap.prepend(G3.cv);
    const keys=Object.keys(this.views);
    if(keys.length>1){const vb=h('div',{class:'views',role:'group','aria-label':'Vistas'});
      for(const k of keys){const b=h('button',{type:'button',onclick:()=>this.setView(k)},this.views[k][0]);this.vbtn[k]=b;vb.append(b);}this.wrap.append(vb);}
    const tb=(t,d,f,pr)=>{const b=h('button',{type:'button','aria-label':t,title:t,'aria-pressed':pr?'false':null,html:'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'});b.onclick=()=>f(b);return b;};
    this.wrap.append(h('div',{class:'vtools',role:'group','aria-label':'Herramientas de la vista'},
      tb('Girar automáticamente','<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v4.5h-4.5"/>',b=>{this.auto=!this.auto;b.setAttribute('aria-pressed',String(!!this.auto));if(this.auto&&this.t.persp<.5)this.setView(this.o.def);},true),
      tb('Acercar','<path d="M12 6v12M6 12h12"/>',()=>this.zoom(1.2)),tb('Alejar','<path d="M6 12h12"/>',()=>this.zoom(1/1.2)),
      tb('Recentrar','<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><circle cx="12" cy="12" r="1.6"/>',()=>{this.zt=1;this.setView(this.o.def);}),
      tb('Guardar imagen','<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/>',()=>{this.shot=true;})));
    this.wrap.append(h('div',{class:'hint'},'Arrastra para girar · pellizca o Ctrl + rueda para acercar'));
    parent.append(this.wrap);
    this.ctx=this.cv.getContext('2d');this.W=1;this.H=1;this.dpr=1;this.zt=1;
    const v=this.views[this.o.def];this.cam={yaw:v[1],pitch:v[2],persp:v[3],zoom:1};this.setView(this.o.def);
    this.cv._resize=()=>this.resize();track(this.cv);this.resize();STAGES.push(this);
    const ptrs=new Map();let pinch0=0,zoom0=1;
    this.cv.addEventListener('pointerdown',e=>{this.cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});this.vy=0;
      if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);zoom0=this.zt;}});
    this.cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
      if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0>0)this.zt=this.cam.zoom=clamp(zoom0*d/pinch0,0.4,3.5);return;}
      if(Math.abs(dx)+Math.abs(dy)<1)return;this.turn(-dx*0.008,-dy*0.008);this.vy=-dx*0.008*60;});
    const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch0=0;};
    this.cv.addEventListener('pointerup',up);this.cv.addEventListener('pointercancel',up);
    this.cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();this.zoom(Math.exp(-e.deltaY*0.004));},{passive:false});
    this.cv.addEventListener('dblclick',()=>{this.zt=1;this.setView(this.o.def);});
    this.cv.addEventListener('keydown',e=>{const k={ArrowLeft:[.14,0],ArrowRight:[-.14,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
      if(k){e.preventDefault();this.turn(k[0],k[1]);}else if(e.key==='+'||e.key==='='){this.zoom(1.15);}else if(e.key==='-'){this.zoom(1/1.15);}else if(e.key==='0'){this.zt=1;this.setView(this.o.def);}});
  }
  turn(dy,dp){this.cam.yaw+=dy;this.cam.pitch=clamp(this.cam.pitch+dp,-PI/2,PI/2);this.t={yaw:this.cam.yaw,pitch:this.cam.pitch,persp:1};this.mark(null);}
  zoom(f){this.zt=clamp(this.zt*f,0.4,3.5);}
  mark(k){for(const kk in this.vbtn)this.vbtn[kk].setAttribute('aria-pressed',String(kk===k));}
  setView(k){const v=this.views[k];this.vy=0;let ty=v[1];if(this.cam){while(ty-this.cam.yaw>PI)ty-=TAU;while(ty-this.cam.yaw<-PI)ty+=TAU;}this.t={yaw:ty,pitch:v[2],persp:v[3]};this.mark(k);}
  resize(){const b=this.cv.getBoundingClientRect();this.dpr=LOWQ?.75:Math.min(2,window.devicePixelRatio||1);this.W=Math.max(1,b.width);this.H=Math.max(1,b.height);this.cv.width=Math.round(this.W*this.dpr);this.cv.height=Math.round(this.H*this.dpr);
    if(this.gl){G3.cv.width=this.cv.width;G3.cv.height=this.cv.height;}}
  begin(dt){const c=this.cam,t=this.t,a=REDUCE?1:1-Math.exp(-dt*9);
    if(this.auto)t.yaw+=dt*.35;else if(this.vy&&!REDUCE){t.yaw+=this.vy*dt*.5;this.vy*=Math.exp(-dt*5);if(Math.abs(this.vy)<.02)this.vy=0;}
    c.yaw+=(t.yaw-c.yaw)*a;c.pitch+=(t.pitch-c.pitch)*a;c.persp+=(t.persp-c.persp)*a;c.zoom+=(this.zt-c.zoom)*a;
    const x=this.ctx;x.setTransform(this.dpr,0,0,this.dpr,0,0);x.clearRect(0,0,this.W,this.H);
    x.font=this.font='600 13px -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';x.textBaseline='middle';x.lineCap='round';x.lineJoin='round';
    this.cy=Math.cos(c.yaw);this.sy=Math.sin(c.yaw);this.cp=Math.cos(c.pitch);this.sp=Math.sin(c.pitch);
    this.k=Math.min(this.W*.192,this.H*.31)*c.zoom*this.o.scale;
    this.bg=rgba(COL.bg);this.tx=[];if(this.gl)G3.clear();this.on=true;}
  P(x,y,z){const x1=x*this.cy+z*this.sy,z1=-x*this.sy+z*this.cy,y2=y*this.cp-z1*this.sp,z2=y*this.sp+z1*this.cp,f=1/(1+this.cam.persp*z2/8);
    return [this.W/2+x1*f*this.k,this.H/2+this.o.cy-y2*f*this.k,z2,f];}
  depth(x,y,z){return this.P(x,y,z)[2];}
  op(c){c=rgba(c);return c[3]>=.999?c:mixc([this.bg[0],this.bg[1],this.bg[2],1],[c[0],c[1],c[2],1],c[3]);}
  // ---- trazos
  seg(a,b,r,c,m=0){G3.inst(G3.caps,a,b,r,m,c);}
  line(a,b,col,w=1,dash,m=0){if(!this.gl)return this.line2(a,b,col,w,dash);
    const r=Math.max(.62,w*.56)/this.k,c=this.op(col);if(!dash||!dash.length){this.seg(a,b,r,c,m);return;}
    const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),on=dash[0]*1.4/this.k,off=(dash[1]||dash[0])*1.4/this.k,n=Math.min(200,Math.ceil(L/(on+off)));
    for(let i=0;i<n;i++){const s=i*(on+off)/L,e=Math.min(1,s+on/L);if(s>=1)break;this.seg([a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s,a[2]+(b[2]-a[2])*s],[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e],r,c,m);}}
  poly(pts,col,w=1,dash,fill,m=0){if(pts.length<2)return;if(!this.gl)return this.poly2(pts,col,w,dash,fill);
    if(fill)this.fan(pts,fill);
    if(col){const r=Math.max(.62,w*.56)/this.k,c=this.op(col);if(dash&&dash.length){let acc=0,on=true;const D=[dash[0]*1.4/this.k,(dash[1]||dash[0])*1.4/this.k];for(let i=1;i<pts.length;i++){if(on)this.seg(pts[i-1],pts[i],r,c,m);acc+=v3.len(v3.sub(pts[i],pts[i-1]));if(acc>D[on?0:1]){acc=0;on=!on;}}}
      else for(let i=1;i<pts.length;i++)this.seg(pts[i-1],pts[i],r,c,m);}}
  dot(v,r,col,m=0){if(!this.gl)return this.dot2(v,r,col);G3.inst(G3.sph,v,v,r*1.1/this.k,m,this.op(col));}
  arrow(a,b,col,w=2,hs=9){const L=v3.len(v3.sub(b,a));if(L<1e-4)return;if(!this.gl)return this.arrow2(a,b,col,w,hs);
    const c=this.op(col),hl=Math.min(hs*1.45/this.k,L*.55),m=v3.add(a,v3.mul(v3.sub(b,a),1-hl/L)),r=Math.max(.8,w*.62)/this.k;
    this.seg(a,m,Math.min(r,hl*.2),c);G3.inst(G3.cones,m,b,hl*.4,0,c);}
  ring(v,r,col,w=1.5){const p=this.P(v[0],v[1],v[2]),x=this.ctx;x.beginPath();x.arc(p[0],p[1],Math.max(1,r*p[3]),0,TAU);x.strokeStyle=col;x.lineWidth=w;x.stroke();}
  text(v,s,col,align='center'){this.tx.push([v,s,col,align]);}
  stem(x0,z0,y,col,w=1.4,r=3.4){this.line([x0,0,z0],[x0,y,z0],col,w);this.dot([x0,y,z0],r,col);}
  // ---- cuerpos
  quad(a,b,c,d,ca,o={},n,cb,cc,cd){// a,b,c,d en orden; n = normal o [na,nb,nc,nd]
    ca=rgba(ca);cb=cb?rgba(cb):ca;cc=cc?rgba(cc):ca;cd=cd?rgba(cd):cb;const al=o.a===undefined?1:o.a;
    if(!n)n=v3.unit(v3.cross(v3.sub(c,a),v3.sub(d,b)));const N=Array.isArray(n[0])?n:[n,n,n,n];
    if(!this.gl){const f=ca[3]*al;this.poly2([a,b,c,d],null,1,null,`rgba(${ca[0]*255|0},${ca[1]*255|0},${ca[2]*255|0},${f})`);return;}
    const T=G3.tri,tr=o.tr||al<.999||ca[3]<.999||cc[3]<.999||cb[3]<.999,B=tr?T.tr:T.op;B.need(6);const D=B.d,m=o.metal||0,fl=o.flat?1:0;let i=B.n*12;
    const v=(p,q,c)=>{D[i]=p[0];D[i+1]=p[1];D[i+2]=p[2];D[i+3]=q[0];D[i+4]=q[1];D[i+5]=q[2];D[i+6]=c[0];D[i+7]=c[1];D[i+8]=c[2];D[i+9]=tr?c[3]*al:1;D[i+10]=m;D[i+11]=fl;i+=12;};
    v(a,N[0],ca);v(b,N[1],cb);v(c,N[2],cc);v(a,N[0],ca);v(c,N[2],cc);v(d,N[3],cd);B.n+=6;
    if(tr){const x=(a[0]+b[0]+c[0]+d[0])/4,y=(a[1]+b[1]+c[1]+d[1])/4,z=(a[2]+b[2]+c[2]+d[2])/4;T.dep.push([y*this.sp+(-x*this.sy+z*this.cy)*this.cp+(o.bias||0),B.n-6]);}}
  fan(pts,fill){let n=pts.length;if(n<3)return;if(v3.len(v3.sub(pts[0],pts[n-1]))<1e-6)n--;const c=[0,0,0];for(let i=0;i<n;i++){c[0]+=pts[i][0]/n;c[1]+=pts[i][1]/n;c[2]+=pts[i][2]/n;}
    const N=v3.unit(v3.cross(v3.sub(pts[0],c),v3.sub(pts[Math.max(1,n>>2)],c)));for(let i=0;i<n;i+=1)this.quad(c,pts[i],pts[(i+1)%n],pts[(i+1)%n],fill,{},N);}
  box(x0,y0,z0,x1,y1,z1,col,o={}){const p=(i,j,k)=>[i?x1:x0,j?y1:y0,k?z1:z0];const F=[[[0,0,0],[0,1,0],[0,1,1],[0,0,1],[-1,0,0]],[[1,0,0],[1,0,1],[1,1,1],[1,1,0],[1,0,0]],[[0,0,0],[0,0,1],[1,0,1],[1,0,0],[0,-1,0]],[[0,1,0],[1,1,0],[1,1,1],[0,1,1],[0,1,0]],[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,-1]],[[0,0,1],[0,1,1],[1,1,1],[1,0,1],[0,0,1]]];
    F.forEach((f,i)=>{if(o.skip&&o.skip.includes(i))return;this.quad(p(...f[0]),p(...f[1]),p(...f[2]),p(...f[3]),col,o,f[4]);});
    if(o.edge){const e=typeof o.edge==='string'?o.edge:alpha(COL.ink,.35);for(const [a,b] of [[[0,0,0],[1,0,0]],[[0,1,0],[1,1,0]],[[0,0,1],[1,0,1]],[[0,1,1],[1,1,1]],[[0,0,0],[0,1,0]],[[1,0,0],[1,1,0]],[[0,0,1],[0,1,1]],[[1,0,1],[1,1,1]],[[0,0,0],[0,0,1]],[[1,0,0],[1,0,1]],[[0,1,0],[0,1,1]],[[1,1,0],[1,1,1]]])this.line(p(...a),p(...b),e,1);}}
  // cilindro entre a y b
  tube(a,b,r,col,o={}){const U=v3.unit(v3.sub(b,a)),T=v3.unit(v3.cross(Math.abs(U[1])<.9?[0,1,0]:[1,0,0],U)),W=v3.cross(U,T),S=o.n||30,r2=o.r2===undefined?r:o.r2;let p0=null;
    for(let i=0;i<=S;i++){const t=TAU*i/S,n=v3.add(v3.mul(T,Math.cos(t)),v3.mul(W,Math.sin(t))),q=[v3.add(a,v3.mul(n,r)),v3.add(b,v3.mul(n,r2)),n];if(p0){this.quad(p0[0],p0[1],q[1],q[0],col,o,[p0[2],p0[2],n,n]);
      if(!o.open){this.quad(a,p0[0],q[0],q[0],col,o,v3.mul(U,-1));this.quad(b,p0[1],q[1],q[1],col,o,U);}}p0=q;}}
  // tubo hueco a lo largo de x, con abertura angular [a0,a1] (corte para ver el interior)
  shell(x0,x1,ri,re,col,o={}){const A0=o.a0===undefined?0:o.a0,A1=o.a1===undefined?TAU:o.a1,S=o.n||Math.max(8,Math.round(40*(A1-A0)/TAU)),NX=o.nx||1;let p=null;const C=(r,t,x)=>[x,r*Math.sin(t),r*Math.cos(t)];
    for(let i=0;i<=S;i++){const t=A0+(A1-A0)*i/S,n=[0,Math.sin(t),Math.cos(t)];if(p!==null){const n0=[0,Math.sin(p),Math.cos(p)];
      for(let j=0;j<NX;j++){const xa=x0+(x1-x0)*j/NX,xb=x0+(x1-x0)*(j+1)/NX;this.quad(C(re,p,xa),C(re,p,xb),C(re,t,xb),C(re,t,xa),col,o,[n0,n0,n,n]);
        if(ri>0&&!o.outer)this.quad(C(ri,p,xa),C(ri,p,xb),C(ri,t,xb),C(ri,t,xa),o.icol||col,o,[v3.mul(n0,-1),v3.mul(n0,-1),v3.mul(n,-1),v3.mul(n,-1)]);}
      for(const [x,s] of [[x0,-1],[x1,1]])this.quad(C(ri,p,x),C(re,p,x),C(re,t,x),C(ri,t,x),o.ecol||col,o,[s,0,0]);}p=t;}
    if(A1-A0<TAU-.01)for(const t of [A0,A1])this.quad(C(ri,t,x0),C(re,t,x0),C(re,t,x1),C(ri,t,x1),o.ecol||col,o,[0,Math.cos(t),-Math.sin(t)]);}
  disc(c,n,r,col,o={}){n=v3.unit(n);const T=v3.unit(v3.cross(Math.abs(n[1])<.9?[0,1,0]:[1,0,0],n)),W=v3.cross(n,T),S=36,ri=o.ri||0;const p=(a,q)=>v3.add(c,v3.add(v3.mul(T,q*Math.cos(a)),v3.mul(W,q*Math.sin(a))));for(let i=0;i<S;i++){const a=TAU*i/S,b=TAU*(i+1)/S;this.quad(p(a,ri),p(a,r),p(b,r),p(b,ri),col,o,n);}}
  ball(c,r,col,o={}){const S=28,R=16,p=(i,j)=>{const a=PI*i/R,b=TAU*j/S;return [Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];};for(let i=0;i<R;i++)for(let j=0;j<S;j++){const n=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];this.quad(...n.map(q=>v3.add(c,v3.mul(q,r))),col,o,n);}}
  // superficie coloreada: f(u,v) → [punto, color]
  surf(nu,nv,f,o={}){let P=[];for(let i=0;i<=nu;i++){const row=[];for(let j=0;j<=nv;j++)row.push(f(i/nu,j/nv));if(i){const q=P;for(let j=0;j<nv;j++)this.quad(q[j][0],row[j][0],row[j+1][0],q[j+1][0],q[j][1],Object.assign({flat:true,tr:true},o),o.n||null,row[j][1],row[j+1][1],q[j+1][1]);}P=row;}}
  // cinta translúcida entre dos curvas
  ribbon(A,B,col,a=.2,step=1){const o={a,tr:true,flat:true};for(let i=step;i<A.length;i+=step)this.quad(A[i-step],A[i],B[i],B[i-step],col,o);}
  // ---- fin del fotograma
  end(){if(!this.on)return;this.on=false;if(this.gl&&!G3.lost)this.render();
    const x=this.ctx;x.font=this.font;for(const [v,s,col,al] of this.tx){const p=this.P(v[0],v[1],v[2]),tw=x.measureText(s).width,off=al==='left'?0:al==='right'?tw:tw/2;p[0]=clamp(p[0]-off,6,Math.max(6,this.W-tw-6))+off;x.textAlign=al;x.strokeStyle=alpha(COL.bg,.82);x.lineWidth=4;x.strokeText(s,p[0],p[1]);x.fillStyle=col;x.fillText(s,p[0],p[1]);}
    if(this.shot){this.shot=false;const c=document.createElement('canvas');c.width=this.cv.width;c.height=this.cv.height;const q=c.getContext('2d');q.fillStyle=COL.bg;q.fillRect(0,0,c.width,c.height);if(this.gl)q.drawImage(G3.cv,0,0);q.drawImage(this.cv,0,0);c.toBlob(b=>{const u=URL.createObjectURL(b),a=h('a',{href:u,download:'laboratorio-'+(this.o.label.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-'))+'.png'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);});}}
  render(){const gl=G3.gl,T=G3.tri,c=this.cam,pe=c.persp;gl.viewport(0,0,G3.cv.width,G3.cv.height);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const zn=-6.8,zf=13,wn=1+pe*zn/8,wf=1+pe*zf/8,za=(wf+wn)/(zf-zn),zb=-wn-za*zn,dark=(this.bg[0]+this.bg[1]+this.bg[2])<1?1:0,ink=rgba(COL.ink);
    const use=(P,sh)=>{gl.useProgram(P.p);const u=P.u;gl.uniform4f(u.uR,this.cy,this.sy,this.cp,this.sp);gl.uniform4f(u.uS,2*this.k/this.W,2*this.k/this.H,2*this.o.cy/this.H,pe);gl.uniform2f(u.uZ,za,zb);gl.uniform1f(u.uF,this.floor);if(u.uSh)gl.uniform1f(u.uSh,sh?1:0);if(u.uPe)gl.uniform1f(u.uPe,pe);if(u.uDk)gl.uniform1f(u.uDk,dark);if(u.uSC){const a=(dark?.5:.075)*Math.max(0,pe*1.4-.4);gl.uniform4f(u.uSC,0,0,0,a);}};
    // datos
    const inst=[G3.caps,G3.sph,G3.cones];for(const o of inst)if(o.buf.n){gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);gl.bufferData(gl.ARRAY_BUFFER,o.buf.d.subarray(0,o.buf.n*12),gl.STREAM_DRAW);}
    const drawI=sh=>{use(G3.pI,sh);for(const o of inst)if(o.buf.n){gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.buf.n);}};
    const nop=T.op.n;if(nop){gl.bindBuffer(gl.ARRAY_BUFFER,T.b);gl.bufferData(gl.ARRAY_BUFFER,T.op.d.subarray(0,nop*12),gl.STREAM_DRAW);}
    const drawT=sh=>{if(!nop)return;use(G3.pT,sh);gl.bindVertexArray(T.vao);gl.drawArrays(gl.TRIANGLES,0,nop);};
    if(pe>.3&&this.sp<-.02&&!this.o.nofloor){gl.depthMask(false);use(G3.pG);gl.uniform4f(G3.pG.u.uGC,ink[0],ink[1],ink[2],.13*Math.min(1,pe*1.4-.4)*Math.min(1,-this.sp*6));gl.bindVertexArray(G3.gv);gl.drawArrays(gl.TRIANGLES,0,6);
      gl.depthMask(true);gl.depthFunc(gl.LESS);drawT(1);drawI(1);gl.clear(gl.DEPTH_BUFFER_BIT);}
    gl.depthFunc(gl.LEQUAL);gl.depthMask(true);drawT(0);drawI(0);
    if(T.tr.n){T.dep.sort((a,b)=>b[0]-a[0]);const S=G3.sorted&&G3.sorted.length>=T.tr.n*12?G3.sorted:(G3.sorted=new Float32Array(T.tr.d.length));let i=0;for(const d of T.dep){S.set(T.tr.d.subarray(d[1]*12,(d[1]+6)*12),i);i+=72;}
      gl.bindBuffer(gl.ARRAY_BUFFER,T.b);gl.bufferData(gl.ARRAY_BUFFER,S.subarray(0,i),gl.STREAM_DRAW);gl.depthMask(false);use(G3.pT);gl.bindVertexArray(T.vao);gl.drawArrays(gl.TRIANGLES,0,T.tr.n);gl.depthMask(true);}
    gl.bindVertexArray(null);}
  // ---- versión 2D (sin WebGL2)
  line2(a,b,col,w,dash){const p=this.P(...a),q=this.P(...b),x=this.ctx;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash||[]);x.stroke();x.setLineDash([]);}
  poly2(pts,col,w,dash,fill){const x=this.ctx;x.beginPath();pts.forEach((v,i)=>{const p=this.P(...v);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);});if(fill){x.closePath();x.fillStyle=fill;x.fill();}if(col){x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash||[]);x.stroke();x.setLineDash([]);}}
  dot2(v,r,col){const p=this.P(...v),x=this.ctx;x.beginPath();x.arc(p[0],p[1],Math.max(1,r*p[3]),0,TAU);x.fillStyle=col;x.fill();}
  arrow2(a,b,col,w,hs){const p=this.P(...a),q=this.P(...b),x=this.ctx,dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy);x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.stroke();if(L<2)return;const ux=dx/L,uy=dy/L,s=Math.min(hs,L*.45);x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[0]-ux*s-uy*s*.45,q[1]-uy*s+ux*s*.45);x.lineTo(q[0]-ux*s+uy*s*.45,q[1]-uy*s-ux*s*.45);x.closePath();x.fillStyle=col;x.fill();}
}
// flecha sobre una escena
function arrow3(st,a,b,col,w=2,hs=9){st.arrow(a,b,col,w,hs);}

// ================= piezas reutilizables =================
// onda dibujada como curva con relleno translúcido hasta el eje
function wave3(st,pts,base,col,w=2.4,a=.2){st.ribbon(base,pts,col,a,2);st.poly(pts,col,w);}
// eje de propagación con marcas cada longitud de onda
function axisZ(st,x0,x1,lab='z',y=0,z=0){st.arrow([x0,y,z],[x1,y,z],alpha(COL.ink,.6),1.4,8);st.text([x1+.18,y,z],lab,COL.ink);}
// resistencia con terminales (vertical, en x)
function resistor(st,x,y0,y1,z=0,lab){const m=(y0+y1)/2,L=Math.min(.24,Math.abs(y1-y0)*.3),s=Math.sign(y1-y0)||1;st.tube([x,y0,z],[x,m-s*L,z],.018,MAT.alu,{metal:1,n:12});st.tube([x,m+s*L,z],[x,y1,z],.018,MAT.alu,{metal:1,n:12});st.tube([x,m-L,z],[x,m+L,z],.075,'#dfd0ae',{n:22});
  [['#3d6fb6',-.62],['#4b4b50',-.28],['#cf8a55',.06],['#d9ae4e',.55]].forEach(([c,p])=>st.tube([x,m+p*L-.022,z],[x,m+p*L+.022,z],.078,c,{n:22}));if(lab)st.text([x+.2,m,z],lab,COL.ink,'left');}
