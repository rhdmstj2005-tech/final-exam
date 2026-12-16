/* THE BOUNDARY / 010. TRANSFORMATION
   Standalone, procedural WebGL model. No CDN, textures or network dependencies. */
(()=>{
'use strict';
const main=document.getElementById('exhibition');
const section=document.createElement('section');
section.id='scene-14';section.className='transform-scene';
section.innerHTML=`<div class="transform-sticky"><div class="transform-board">
<span class="transform-corner tl"></span><span class="transform-corner tr"></span><span class="transform-corner bl"></span><span class="transform-corner br"></span>
<h2>010.TRANSFORMATION</h2>
<canvas class="transform-canvas" aria-label="식물에서 금속 조형으로 변형하는 3D 모델. 드래그하여 회전할 수 있습니다." tabindex="0"></canvas>
<img class="transform-fallback" alt="변형 과정 참고 이미지">
<div class="transform-copy"><div class="transform-index"></div><h3></h3><p></p></div>
<figure class="transform-reference"><img alt=""><figcaption></figcaption></figure>
<div class="transform-hint">SCROLL TO TRANSFORM &nbsp; / &nbsp; DRAG TO ROTATE</div>
<div class="transform-stagebar"><div class="transform-track"><div class="transform-fill"></div></div><div class="transform-stages"></div></div>
</div></div>`;
main.append(section);
const canvas=section.querySelector('canvas'),ref=section.querySelector('.transform-reference img'),caption=section.querySelector('figcaption'),fallback=section.querySelector('.transform-fallback'),hint=section.querySelector('.transform-hint');
const stages=[
 ['NATURE','자연에서 발견한 파리지옥의 잎과 가시, 줄기의 유기적 구조.','assets/crops/s05_z00.png','BOTANICAL ORIGIN'],
 ['DECONSTRUCT','잎과 가시, 줄기를 분리하여 식물의 조형적 특성을 관찰한다.','assets/crops/s06_z03.png','FORM STUDY'],
 ['METAMORPHOSIS','식물의 형태를 변형하고 유기적 조직에 금속의 물성을 더한다.','assets/crops/s08_z00.png','MATERIAL & STRUCTURE'],
 ['RECONSTRUCT','변형된 요소들이 중심축을 따라 결합하며 새로운 생명체의 구조를 만든다.','assets/crops/s09_z00.png','FORM INTEGRATION'],
 ['ART','자연에서 출발한 형태가 인공적인 구조와 결합하여 새로운 조형적 의미를 얻는다.','assets/crops/s11_z00.png','ALIEN FLOWER 01 · REFERENCE']
];
const stops=[0,.23,.50,.76,1];
const stageBar=section.querySelector('.transform-stages');
function goToStage(i){
 const top=section.offsetTop+stops[i]*(section.offsetHeight-section.querySelector('.transform-sticky').offsetHeight);
 window.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
stages.forEach((stage,i)=>{
 const button=document.createElement('button');button.className='transform-stage';button.type='button';button.textContent=stage[0];
 button.style.left=(stops[i]*100)+'%';button.addEventListener('click',()=>goToStage(i));
 stageBar.append(button);
});
function clamp(x,a=0,b=1){return Math.max(a,Math.min(b,x))}
function mix(a,b,t){return a+(b-a)*t}
function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
let progress=0,displayP=0,index=-1,active=false;
function updateUI(p){
 section.querySelector('.transform-fill').style.width=(p*100)+'%';
 let idx=stops.reduce((best,v,i)=>Math.abs(v-p)<Math.abs(stops[best]-p)?i:best,0);
 if(idx===index)return;
 index=idx;const s=stages[idx];
 section.querySelector('.transform-index').textContent='0'+(idx+1)+' / 05';
 section.querySelector('.transform-copy h3').textContent=s[0];
 section.querySelector('.transform-copy p').textContent=s[1];
 ref.src=s[2];ref.alt=s[3];caption.textContent=s[3];fallback.src=s[2];
 [...stageBar.children].forEach((b,i)=>{b.classList.toggle('active',i===idx);if(i===idx)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
}
function onScroll(){const r=section.getBoundingClientRect();const sticky=section.querySelector('.transform-sticky');progress=clamp(-r.top/Math.max(1,r.height-sticky.offsetHeight));active=r.top<innerHeight&&r.bottom>0;updateUI(progress);if(!active)displayP=progress;}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);onScroll();
// Keep the original keyboard navigation intact until the final two sections.
document.addEventListener('keydown',e=>{
 if(!['ArrowDown','PageDown','ArrowUp','PageUp'].includes(e.key)||e.target===canvas)return;
 const r=section.getBoundingClientRect(),last=document.getElementById('scene-13');
 const forward=e.key==='ArrowDown'||e.key==='PageDown';
 const inNew=r.top<=3&&r.bottom>0;
 const atPrevious=last&&Math.abs(last.getBoundingClientRect().top)<5;
 if(!inNew&&!(atPrevious&&forward))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!inNew){goToStage(0);return}
 if(forward){let next=stops.findIndex(v=>v>progress+.018);if(next>=0)goToStage(next)}
 else{let prev=stops.reduce((j,v,i)=>v<progress-.018?i:j,-1);if(prev>=0)goToStage(prev);else last.scrollIntoView({behavior:'smooth'})}
},true);
const gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
if(!gl){section.classList.add('no-webgl');hint.textContent='SCROLL TO TRANSFORM · 3D UNAVAILABLE';return;}
const V=(x=0,y=0,z=0)=>[x,y,z],add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1)),lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const TAU=Math.PI*2, Y=V(0,1,0);
const rgb=(r,g,b,m=0)=>[r,g,b,m];
const green=rgb(.24,.38,.065),lime=rgb(.59,.71,.12),silver=rgb(.66,.69,.67,1),darkMetal=rgb(.32,.36,.34,1),steel=rgb(.48,.51,.49,1);
const vertices=[];
function push(a,b,na,nb,ca,cb,explode){vertices.push(...a,...b,...na,...nb,...ca,...cb,...explode)}
function normal(f,u,v){const d=.0009;return unit(cross(sub(f(clamp(u+d),v),f(clamp(u-d),v)),sub(f(u,clamp(v+d)),f(u,clamp(v-d)))));}
function surface(a,b,ca,cb,explode=V(),U=20,W=14){
 const rows=[];
 for(let i=0;i<=U;i++){const row=[];for(let j=0;j<=W;j++){
  const u=i/U,v=j/W;
  row.push([a(u,v),b(u,v),normal(a,clamp(u,.0005,.9995),clamp(v,.0005,.9995)),normal(b,clamp(u,.0005,.9995),clamp(v,.0005,.9995)),typeof ca==='function'?ca(u,v):ca,typeof cb==='function'?cb(u,v):cb,explode])
 } rows.push(row)}
 const emit=(i,j)=>push(...rows[i][j]);
 for(let i=0;i<U;i++)for(let j=0;j<W;j++){emit(i,j);emit(i+1,j);emit(i+1,j+1);emit(i,j);emit(i+1,j+1);emit(i,j+1)}
}
function bez(a,b,c,d,t){const q=1-t;return add(add(mul(a,q*q*q),mul(b,3*q*q*t)),add(mul(c,3*q*t*t),mul(d,t*t*t)))}
function curve(a,b,c,d){return t=>bez(a,b,c,d,t)}
function tube(path,rad){
 return (u,v)=>{const p=path(u),t=unit(sub(path(clamp(u+.001)),path(clamp(u-.001))));const axis=Math.abs(dot(t,Y))>.93?V(1,0,0):Y;
 const n=unit(cross(t,axis)),q=unit(cross(t,n)),radius=typeof rad==='function'?rad(u):rad;
 return add(p,mul(add(mul(n,Math.cos(v*TAU)),mul(q,Math.sin(v*TAU))),radius));}
}
function tubePair(pathA,pathB,rA,rB,ca,cb,explode=V(),n=22,w=9){surface(tube(pathA,rA),tube(pathB,rB),ca,cb,explode,n,w)}
function point(p){return ()=>p}
function basis(axis,around){const y=unit(axis),x=unit(cross(y,around)),z=unit(cross(x,y));return {x,y,z}}
function world(c,b,x,y,z){return add(c,add(mul(b.x,x),add(mul(b.y,y),mul(b.z,z))))}
function petal(c,axis,around,len,width,bend,twist=0,back=0){
 const b=basis(axis,around);
 return (u,v)=>{const t=v*2-1,shape=Math.pow(Math.max(.00001,Math.sin(Math.PI*u)),.76)*(1-.37*u);
 const w=width*shape*t*(.94+.06*Math.cos(u*9*Math.PI));
 return world(c,b,w,len*u,bend*u*u+width*.36*shape*(1-t*t)+twist*t*u+back*shape);}
}
function seed(i){return ((Math.sin((i+1)*197.13)*43758.5453)%1+1)%1}
function expFor(i,k=1){return V(Math.cos(i*2.4)*1.05*k,(seed(i)-.5)*1.05*k,Math.sin(i*2.4)*.83*k)}
function budPetal(i,count,ring){
 const a=i*TAU/count+ring*.59,r=.14+ring*.085,y=1.55+ring*.19;
 const c=V(Math.cos(a)*r,y,Math.sin(a)*r);
 const axis=V(Math.cos(a)*(.24-ring*.055),1,Math.sin(a)*(.24-ring*.055));
 return petal(c,axis,V(Math.cos(a),0,Math.sin(a)),.78-ring*.065,.24-ring*.030,-.15+ring*.027,.035);
}
function blade(c,axis,around,len,w,bend,side=0){
 const b=basis(axis,around);
 return (u,v)=>{const t=2*v-1,env=Math.pow(Math.max(.0001,Math.sin(Math.PI*u)),.72)*(1-.28*u);
 const scallop=.82+.18*Math.cos(u*8*Math.PI);
 const xx=t*env*w*(Math.abs(t)>.76?scallop:1)+side*.09*Math.sin(Math.PI*u);
 return world(c,b,xx,len*u,bend*u*u+.18*w*(1-Math.abs(t))*env);}
}
// Six original traps and stems. At the end, the same meshes become leaves, spikes and antennae.
const traps=[
 {c:V(0,1.58,.07),angle:0,size:1.03,az:0},
 {c:V(-1.05,.80,.17),angle:-1.15,size:1.02,az:-.18},
 {c:V(1.13,.79,-.08),angle:1.08,size:1.00,az:.29},
 {c:V(-1.32,-.26,.40),angle:-1.01,size:.88,az:-.21},
 {c:V(1.37,-.33,.34),angle:1.22,size:.88,az:.21},
 {c:V(-.77,-1.12,.13),angle:-1.18,size:.73,az:.32}
];
function trapFrame(t){const a=t.angle;return basis(V(Math.sin(a),Math.cos(a),.035),V(Math.sin(t.az),0,Math.cos(t.az)))}
function lobe(t,side,back){
 const b=trapFrame(t),s=t.size;
 return (u,v)=>{const env=Math.pow(Math.max(.00001,Math.sin(Math.PI*u)),.72), w=.51*s*env;
 const x=side*w*v,y=(u-.5)*1.0*s,z=(.21*Math.sin(v*Math.PI)+.20*v*v)*env*s+(back?-.022:0);
 return world(t.c,b,x,y,z);}
}
const inside=(u,v)=>{const e=smooth(.00,.19,v)*(1-smooth(.68,.94,v))*smooth(.02,.20,u)*(1-smooth(.8,.98,u));
 return lerp(rgb(.48,.65,.075),rgb(.56,.075,.055),e)};
const outside=(u,v)=>lerp(rgb(.18,.36,.045),lime,smooth(.65,1,v));
for(let i=0;i<traps.length;i++){
 const t=traps[i],ang=i*TAU/6+.25,rad=V(Math.cos(ang),0,Math.sin(ang)),e=expFor(i,1.03), base=V(.02,-1.92,0),tip=world(t.c,trapFrame(t),0,-.50*t.size,0);
 const pA=curve(base,add(base,V(t.c[0]*.65,.51,t.c[2]*.37)),add(tip,V(-t.c[0]*.20,-.44,-.03)),tip);
 const pB=curve(V(0,1.23,0),add(V(0,1.16,0),mul(rad,.71)),add(V(0,1.53,0),mul(rad,1.35)),add(V(0,2.27+(i%2)*.28,0),mul(rad,1.78)));
 tubePair(pA,pB,u=>mix(.043,.018,u),u=>mix(.027,.007,u),green,silver,e,32,10);
 for(let side of [-1,1]){
  const a=lobe(t,side,false),ab=lobe(t,side,true);
  const j=i*2+(side===1?0:1),phi=j*TAU/12;
  const c=V(Math.cos(phi)*.11,1.26+(j%3)*.055,Math.sin(phi)*.11);
  const b=petal(c,V(Math.cos(phi),j%3===0?-.48:.19,Math.sin(phi)),Y,.86+(j%3)*.19,.13+(j%2)*.026,.12*Math.cos(phi),.12*Math.sin(phi));
  const bb=(u,v)=>add(b(u,v),V(0,-.016,0));
  surface(a,b,inside,silver,add(e,V(side*.25,0,0)),22,13);
  surface(ab,bb,outside,darkMetal,add(e,V(side*.25,0,0)),22,13);
  for(let k=1;k<=11;k++){
   const u=k/12,ap=a(u,1),shape=Math.sin(Math.PI*u),f=trapFrame(t);
   const aEnd=add(ap,add(mul(f.x,side*(.12+.05*shape)*t.size),add(mul(f.y,(u-.5)*.105),mul(f.z,.075))));
   const p=curve(ap,add(ap,mul(f.x,side*.06)),add(aEnd,mul(f.z,.035)),aEnd);
   const bp=b(.18+k*.064,k%2?.95:.06),dir=unit(sub(bp,c)),pEnd=add(bp,add(mul(dir,.14+.15*seed(j*17+k)),V(0,.10*(k%3-1),0)));
   const q=curve(bp,add(bp,mul(dir,.07)),add(pEnd,V(0,-.04,0)),pEnd);
   tubePair(p,q,u=>.014*(1-u)+.002,u=>.012*(1-u)+.0015,lime,k%3===0?rgb(.31,.42,.11,.28):steel,add(e,V(side*.25,0,0)),7,5);
  }
 }
}
// A tapered metal axis and a crown of overlapping seed-like plates.
const stemA=curve(V(0,-1.95,0),V(-.12,-1,0),V(.06,.26,0),V(0,1.27,0));
const stemB=curve(V(0,-2.0,0),V(-.035,-1.4,0),V(.03,.62,0),V(0,1.68,0));
tubePair(stemA,stemB,u=>.055-.022*u,u=>.063-.028*u,green,silver,V(0,0,0),44,16);
for(let ring=0;ring<4;ring++){
 const n=ring===3?5:8;
 for(let i=0;i<n;i++){
  const b=budPetal(i,n,ring),a=point(V(0,1.52,.04)),ex=expFor(22+i+ring*8,.66);
  surface(a,b,green,ring===0?rgb(.49,.54,.34,.65):silver,ex,22,12);
  surface(a,(u,v)=>add(b(u,v),V(0,-.012,0)),green,darkMetal,ex,20,10);
 }
}
// Rosette: narrow, thorned green and metal leaves interleaved around the central flower.
for(let i=0;i<38;i++){
 const a=i*TAU/19+(i>=19?.23:0),r=i>=19?.08:.16,dir=V(Math.cos(a),0,Math.sin(a));
 const origin=add(V(0,i>=19?1.10:1.18,0),mul(dir,r));
 const axis=V(dir[0],i>=19?-.48:.2+seed(i)*.62,dir[2]);
 const b=blade(origin,axis,Y,.40+.36*seed(i+72),.044+.033*seed(i+3),.03);
 const c=i%3===0?steel:rgb(.37,.47,.13,.32);
 surface(point(V(0,.9,0)),b,green,c,expFor(i+72,.85),19,8)
}
for(let i=0;i<6;i++){
 const a=i*TAU/6+.4,dir=V(Math.cos(a),0,Math.sin(a)),origin=add(V(0,1.10,0),mul(dir,.13));
 const b=blade(origin,V(dir[0]*.23,-1,dir[2]*.23),dir,.80+.24*seed(i),.085,.10);
 surface(point(V(0,.5,0)),b,green,rgb(.32,.45,.11,.22),expFor(i+109,.58),34,10);
 const p=curve(origin,add(origin,V(dir[0]*.14,-.22,dir[2]*.14)),add(origin,V(dir[0]*.19,-.57,dir[2]*.19)),add(origin,V(dir[0]*.22,-.84,dir[2]*.22)));
 tubePair(point(V(0,.5,0)),p,0,u=>.014*(1-.8*u),green,lime,expFor(i+109,.58),20,6)
}
// Six long upward filaments articulate the artificial crown.
for(let i=0;i<10;i++){
 const angle=i*TAU/10+.24,dir=V(Math.cos(angle),0,Math.sin(angle)),len=1.30+.55*seed(i+99),start=add(V(0,1.26,0),mul(dir,.17));
 const p=curve(start,add(V(0,1.03,0),mul(dir,len*.61)),add(V(0,1.73,0),mul(dir,len*.88)),add(V(0,2.22+seed(i+22)*.34,0),mul(dir,len)));
 tubePair(point(V(0,1.1,0)),p,0,u=>.019*(1-.82*u),green,silver,expFor(i+81,.80),38,7)
}
// Lower steel framework: curved cut-metal silhouettes, paired fins, and support foot.
for(let i=0;i<4;i++){
 const a=i*TAU/4+.28,d=V(Math.cos(a),0,Math.sin(a)),t=V(-Math.sin(a),0,Math.cos(a));
 for(let j=0;j<2;j++){
  const c=add(V(0,-1.75+j*.66,0),mul(d,.10));
  const p=blade(c,V(d[0]*.29,1,d[2]*.29),t,1.10-j*.02,.37-j*.07,.15,j===0?1:-1);
  // Both faces of the thin reflective plate.
  const ex=expFor(120+i*2+j,.74);
  surface(point(V(0,-1.5,0)),p,green,silver,ex,29,13);
  surface(point(V(0,-1.5,0)),(u,v)=>add(p(u,v),mul(d,-.025)),green,darkMetal,ex,29,13);
  const edge=u=>p(u,1),edge2=u=>p(u,0);
  tubePair(point(V(0,-1.5,0)),edge,0,u=>.011*Math.sin(Math.PI*u)+.002,green,silver,ex,26,6);
  tubePair(point(V(0,-1.5,0)),edge2,0,u=>.011*Math.sin(Math.PI*u)+.002,green,silver,ex,26,6);
 }
 const base=V(0,-1.93,0),tip=add(V(0,-2.02,0),mul(d,.53));
 const p=curve(base,add(V(0,-1.65,0),mul(d,.18)),add(V(0,-1.81,0),mul(d,.50)),tip);
 tubePair(point(V(0,-1.9,0)),p,0,u=>.042*(1-.55*u),green,silver,expFor(i+145,.5),23,10)
 const foot=petal(base,V(d[0],-.25,d[2]),Y,.64,.19,.10);
 surface(point(V(0,-1.95,0)),foot,green,silver,expFor(i+145,.5),22,10);
}
// A small metal display plinth grows out of the same central axis.
function quad(a,b,c,d,normalColor,collapse=V(0,-2,0)){
 const f=(u,v)=>lerp(lerp(a,b,u),lerp(d,c,u),v);
 surface(point(collapse),f,green,normalColor,V(0,-.30,0),1,1)
}
const W=.83,D=.63,top=-2.10,low=-2.43;
quad(V(-W,top,-D),V(W,top,-D),V(W,top,D),V(-W,top,D),silver);
quad(V(-W,low,D),V(W,low,D),V(W,top,D),V(-W,top,D),steel);
quad(V(W,low,-D),V(W,top,-D),V(W,top,D),V(W,low,D),darkMetal);
quad(V(-W,low,D),V(-W,top,D),V(-W,top,-D),V(-W,low,-D),darkMetal);
quad(V(W,low,-D),V(-W,low,-D),V(-W,top,-D),V(W,top,-D),steel);
const vertexSrc=`
attribute vec3 aA,aB,nA,nB,aExplode;
attribute vec4 aColor,bColor;
uniform float uMorph,uSpread,uYaw,uPitch,uAspect,uScale,uMaterial;
varying vec3 vNormal,vPos;
varying vec4 vColor;
vec3 rot(vec3 p){float c=cos(uYaw),s=sin(uYaw);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);c=cos(uPitch);s=sin(uPitch);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
void main(){
 vec3 p=mix(aA,aB,uMorph)+aExplode*uSpread;
 vec3 n=mix(nA,nB,uMorph);
 vec3 q=rot(p);
 vNormal=rot(n);vPos=q;
 vColor=mix(aColor,bColor,uMaterial);
 float zoom=1.0/(1.0-q.z*.035);
 gl_Position=vec4(q.x*uScale/uAspect*zoom,q.y*uScale*zoom,-q.z*.12,1.);
}`;
const fragSrc=`
precision mediump float;
varying vec3 vNormal,vPos;
varying vec4 vColor;
float band(float x,float a,float w){return exp(-pow((x-a)/w,2.0));}
void main(){
 vec3 N=normalize(vNormal+vec3(.0001));
 if(!gl_FrontFacing)N=-N;
 vec3 V=normalize(vec3(0.0,0.0,8.0)-vPos);
 vec3 L=normalize(vec3(-.65,.9,1.0)),L2=normalize(vec3(.85,.55,-.45)),L3=normalize(vec3(.35,-.8,.7));
 float d=max(dot(N,L),0.0), d2=max(dot(N,L2),0.0),d3=max(dot(N,L3),0.0);
 float fres=pow(1.0-max(dot(N,V),0.0),3.0);
 float spec=pow(max(dot(N,normalize(L+V)),0.0),28.0);
 vec3 botanical=vColor.rgb*(.30+.79*d+.38*d2+.15*d3)+vec3(.18,.16,.10)*spec+vec3(.12,.13,.04)*fres;
 vec3 R=reflect(-V,N);
 float t=R.x*.65+R.y*.35;
 float studio=.08+.18*max(0.0,R.y)+.65*band(t,-.42,.13)+.83*band(t,.37,.095)+.30*band(R.y,.73,.22);
 studio+=.36*band(R.x+.28*R.z,-.05,.03);
 vec3 metal=(vColor.rgb*.20+vec3(studio)*(.66+.42*vColor.rgb))*(.8+.2*d)+vec3(.35)*pow(max(dot(N,normalize(L+V)),0.0),70.0)+vec3(.15)*fres;
 vec3 col=mix(botanical,metal,vColor.a);
 col=pow(max(col,0.0),vec3(.87));
 gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;
function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let program;
try {
 program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertexSrc));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragSrc));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
}catch(err){console.error(err);section.classList.add('no-webgl');hint.textContent='SCROLL TO TRANSFORM · 3D UNAVAILABLE';return;}
gl.useProgram(program);
const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
const vertexCount=vertices.length/23;
let offset=0;
for(let [name,size] of [['aA',3],['aB',3],['nA',3],['nB',3],['aColor',4],['bColor',4],['aExplode',3]]){
 const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,23*4,offset*4);offset+=size;
}
vertices.length=0;
const uniforms={};for(const name of ['uMorph','uSpread','uYaw','uPitch','uAspect','uScale','uMaterial'])uniforms[name]=gl.getUniformLocation(program,name);
const set=(name,v)=>gl.uniform1f(uniforms[name],v);
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,1);
let yaw=0,pitch=0,dx=0,dy=0,dragging=false,lastX=0,lastY=0,pointerId=null,needsDraw=true;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
canvas.addEventListener('pointerdown',e=>{
 dragging=true;pointerId=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(pointerId)
});
canvas.addEventListener('pointermove',e=>{
 if(!dragging||e.pointerId!==pointerId)return;dx+=(e.clientX-lastX)*.012;dy=clamp(dy+(e.clientY-lastY)*.007,-.65,.65);lastX=e.clientX;lastY=e.clientY;needsDraw=true
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,()=>{dragging=false;pointerId=null});
canvas.addEventListener('keydown',e=>{
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){
  e.stopImmediatePropagation();e.preventDefault();
  if(e.key==='ArrowLeft')dx-=.15;if(e.key==='ArrowRight')dx+=.15;if(e.key==='ArrowUp')dy=clamp(dy-.12,-.65,.65);if(e.key==='ArrowDown')dy=clamp(dy+.12,-.65,.65);if(e.key==='Home'){dx=0;dy=0}needsDraw=true; 
 }
});
function resize(){const dpr=Math.min(devicePixelRatio||1,1.65),w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);needsDraw=true}}
function render(){
 resize();
 displayP=reduced?progress:mix(displayP,progress,.17);
 if(Math.abs(displayP-progress)<.0005)displayP=progress;
 const p=displayP;
 const morph=smooth(.26,.77,p);
 const spread=smooth(.04,.25,p)*(1-smooth(.48,.85,p));
 const material=smooth(.30,.65,p);
 const baseYaw=(reduced?0:.18+Math.sin(p*Math.PI)*.64+p*.36);
 yaw=baseYaw+dx;pitch=-.045+dy;
 const aspect=canvas.width/canvas.height;
 set('uMorph',morph);set('uSpread',spread);set('uMaterial',material);set('uYaw',yaw);set('uPitch',pitch);
 set('uAspect',aspect);set('uScale',Math.min(.346,aspect*.53)*(1-.10*spread));
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,vertexCount);
 needsDraw=false;
}
let previous=-1;
function loop(){if(active&&(needsDraw||Math.abs(previous-displayP)>.00001||Math.abs(displayP-progress)>.00001)){render();previous=displayP;}requestAnimationFrame(loop);}
window.addEventListener('resize',()=>{needsDraw=true});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();section.classList.add('no-webgl');hint.textContent='SCROLL TO TRANSFORM · 3D UNAVAILABLE'});
render();requestAnimationFrame(loop);
})();
