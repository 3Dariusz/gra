import * as THREE from 'three';
import {r,sc,cam,robot,Z,V,AZ,PL,KP,KA,swiat,wT,zB,zN,DF,jak,wym,pokaz,J,OFF} from './scena.js';
import {rnd,reseed,ss,D} from './ziemia.js';
import {ik} from './robot.js';
import {Ramie} from './lodyga.js';
import {Kwiat,ZG} from './kwiat.js';
const el=k=>document.getElementById(k),DEG=Math.PI/180,ZAM=-.0045;
const ramie=new Ramie(robot);
// ================= RAMIE: polozenie chwytaka walcowo wokol podstawy =================
const SPO={R:1.36,phi:AZ+.06,z:.86,p:32,o:ZAM,j6:0};
const P={...SPO};let trzymany=null,phi0=0,ya0=0;
const xy=(R,phi)=>[Math.cos(phi)*R,Math.sin(phi)*R];
const cel0={...SPO};
function ustaw(){const [x,y]=xy(P.R,P.phi),q=ik(x,y,P.z,P.p);q.j6=P.j6;robot.set(q,P.o);if(trzymany)trzymany.postaw(V(x,y,P.z),ya0+(P.phi-phi0))}
const gl=u=>u*u*u*(u*(u*6-15)+10);
// ================= KWIATY I KOSZ =================
const SL=[[-.055,-.10],[-.055,.09],[.065,-.12],[.075,.12],[.015,0]],ZK=.30;
const kwiaty=Array.from({length:10},(_,i)=>new Kwiat(ramie,i<5));
function doKosza(){kwiaty.forEach((k,i)=>{k.trzyma=0;k.kol=true;k.ros=-1;k.pole=-1;k.wKoszu=!k.bialy;k.kw.visible=!k.bialy;if(k.bialy){k.kol=false;k.postaw(V(0,0,-3),0,true);return}
  const c=Math.cos(KA),n=Math.sin(KA),[a,s]=SL[i-5];k.px=KP.x+c*a-n*s;k.py=KP.y+n*a+c*s;k.postaw(V(k.px,k.py,ZK+ZG),i*2.4,true)})}
// ================= GRUDKI =================
function bryla(k,det){const g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position,a=k*3.1;for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),n=.22*Math.sin(v.x*2.3+a)*Math.cos(v.y*2.9-a)+.16*Math.sin(v.z*4.7+a*2+v.x*3)+.09*Math.sin(v.x*9+a)*Math.sin(v.y*8.3)*Math.sin(v.z*9.7+a);v.multiplyScalar(1+n);p.setXYZ(i,v.x,v.y*.88,v.z*.76)}g.computeVertexNormals();return g}
reseed(5);const gr=Array.from({length:10},()=>[]);
// 0-8: grudki wyrzucane przy sadzeniu, 9: lezace na brzegach bruzd
for(let c=0;c<9;c++)for(let i=0;i<(J===2?230:130);i++){const R=.030+.125*Math.pow(rnd(),1.5),f=rnd()*6.283;gr[c].push({a:Math.cos(f)*R,s0:Math.sin(f)*R,s:.0016+.0062*Math.pow(rnd(),2.2),sink:.15+rnd()*.4,T:.20+.24*rnd(),H:.03+.13*rnd()*rnd()})}
for(let i=0;i<(J===2?3400:1700);i++){const k=i&3,q=k&1?1:-1,t=(rnd()-.5)*1.28,g=rnd()<.8?(rnd()<.5?1:-1)*(.030+.035*Math.pow(rnd(),.8)):(rnd()-.5)*.16,x=q*D/2+g;gr[9].push({a:k<2?t:x,s0:k<2?x:t,s:.0011+.0055*Math.pow(rnd(),3),sink:.2+rnd()*.45})}
gr.forEach(c=>c.forEach(g=>{g.ax=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize();g.r0=rnd()*6.283;g.sq=.75+rnd()*.4;g.m=g.s>.0030?Math.floor(rnd()*3):3+Math.floor(rnd()*2)}));
const mG=new THREE.MeshStandardMaterial({color:0xffffff,map:zB,normalMap:zN,roughness:.97}),geo=[0,1,2].map(k=>bryla(k,J===2?2:1)).concat([bryla(3,J===2?1:0),bryla(4,J===2?1:0)]);
const ziarno=(n,g,duze)=>{const m=new THREE.InstancedMesh(g,mG,n);m.castShadow=duze;m.receiveShadow=true;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);sc.add(m);return m};
const gm=geo.map((g,k)=>{const n=gr.reduce((a,c)=>a+c.filter(x=>x.m===k).length,0),m=ziarno(n,g,k<3);let i=0;m.zak=[];for(let c=0;c<10;c++){const s=i;gr[c].forEach(x=>{if(x.m===k){x.i=i;m.setColorAt(i++,new THREE.Color(.80,.86,.94).multiplyScalar(.75+rnd()*.6))}});m.zak.push([s,i-s])}return m});
const bk=[],BB=[.0009,-.0005,-.029,.0331,.0334,.030];for(let i=0;i<(J===2?460:260);i++){const z=i%3?rnd()*2-1:.6+.4*rnd(),a=rnd()*6.283,q=Math.sqrt(Math.max(0,1-z*z));bk.push({x:BB[0]+BB[3]*Math.cos(a)*q,y:BB[1]+BB[4]*Math.sin(a)*q,z:BB[2]+BB[5]*z,s:.0018+.0062*Math.pow(rnd(),1.8),ax:V(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),r:rnd()*6})}
const bm=ziarno(bk.length,geo[3],true);bk.forEach((_,i)=>bm.setColorAt(i,new THREE.Color(.80,.86,.94).multiplyScalar(.75+rnd()*.6)));
const Mx=new THREE.Matrix4(),q1=new THREE.Quaternion(),p1=V(),s1=V();
function sypnij(c,czesc,t=-1,moc=1){const q=Z.g[c];for(const g of gr[c]){let x,y,z,sk=g.s,ro=g.r0;
  if(c===9){const w=swiat(g.a,g.s0);x=w.x;y=w.y;z=Z.hp(g.a,g.s0)+g.s*(.55-g.sink)}
  else{const T=g.T*(.6+.4*moc),u=Math.min(1,t/T);if(t<=0)sk=1e-5;const e=.22+.78*u,a=g.a*e,s=g.s0*e;x=q.x+q.eA[0]*a+q.eS[0]*s;y=q.y+q.eA[1]*a+q.eS[1]*s;z=Z.h(x,y)+g.s*(.55-g.sink)+g.H*moc*4*u*(1-u);ro+=(1-u)*9}
  q1.setFromAxisAngle(g.ax,ro);p1.set(x,y,z);s1.set(sk,sk*g.sq,sk);gm[g.m].setMatrixAt(g.i,Mx.compose(p1,q1,s1))}
 gm.forEach(m=>{if(czesc)m.instanceMatrix.addUpdateRange(m.zak[c][0]*16,m.zak[c][1]*16);else m.instanceMatrix.clearUpdateRanges();m.instanceMatrix.needsUpdate=true})}
function bryla2(k){const w=k&&(k===trzymany||k===sadzony);bm.visible=!!w;if(!w)return;const c=Math.cos(k.ya),n=Math.sin(k.ya),b=k.kw.position;bk.forEach((g,i)=>{q1.setFromAxisAngle(g.ax,g.r+k.ya);p1.set(b.x+g.x*c-g.y*n,b.y+g.x*n+g.y*c,b.z+g.z);s1.setScalar(g.s);bm.setMatrixAt(i,Mx.compose(p1,q1,s1))});bm.instanceMatrix.needsUpdate=true}
// ================= PLAN RUCHU =================
let plan=[],akt=null,sadzony=null,zegar=0;const wyd=Array(9).fill(null);
const przejazd=(cel,T,garb=0,co={})=>{let od;return {T,...co,start(){od={...P};co.start&&co.start()},f(u){const c=typeof cel==='function'?cel():cel,e=gl(u),f=gl(Math.min(1,u*1.1)),g=gl(Math.max(0,Math.min(1,(u-.06)/.94)));P.phi=od.phi+(c.phi-od.phi)*f;P.R=od.R+(c.R-od.R)*e;P.z=od.z+(c.z-od.z)*g+garb*Math.sin(Math.PI*u)**2;P.p=od.p+(c.p-od.p)*e;P.o=od.o+(c.o-od.o)*e;P.j6=od.j6+((c.j6||0)-od.j6)*e}}};
const wal=(x,y)=>({R:Math.hypot(x,y),phi:Math.atan2(y,x)<-1?Math.atan2(y,x)+2*Math.PI:Math.atan2(y,x)});
const wPolu=(q,a,z,p,o)=>({...wal(q.x+q.eA[0]*a,q.y+q.eA[1]*a),z,p,o,j6:0});
const chwyc=k=>{const s=wal(k.px,k.py);trzymany=k;k.wKoszu=false;k.kol=false;k.trzyma=5;phi0=s.phi;ya0=k.ya};
// robot bierze mak na zapas, gdy gracz mysli
function poMak(){let k;const s=()=>wal(k.px,k.py);plan.push(
   przejazd(()=>({...s(),z:ZK+ZG+.27,p:48,o:.020}),.44,.05,{start(){k=kwiaty.find(x=>x.wKoszu)}}),
   przejazd(()=>({...s(),z:ZK+ZG,p:48,o:.020}),.17),
   przejazd(()=>({...s(),z:ZK+ZG,p:48,o:ZAM}),.06,0,{koniec(){chwyc(k)}}),
   przejazd(()=>({...cel0,z:cel0.z+.02,o:ZAM}),.55,.06,{czeka:1}))}
const ZS=ZG-.0135; // wysokosc chwytu, gdy bryla siedzi w ziemi
function zasadz(c){const q=Z.g[c];let k;plan.push(
   przejazd(()=>wPolu(q,0,.36,36,ZAM),.50,.10,{start(){k=trzymany}}),
   {T:.23,start(){sadzony=k;k.pole=c;tura_G()},f(u){const e=u*u*(2.2-1.2*u);P.z=.36+(ZS-.36)*e;const g=ss(ZG+.050,ZS,P.z);Z.u.uS.value[c].x=g;if(P.z<ZG+.045&&!wyd[c]){wyd[c]={t:zegar,moc:.55,S:0}}},
     koniec(){Z.u.uS.value[c].x=1;trzymany=null;k.trzyma=0;const f=c*1.7;k.lod.kier.set(.05*Math.cos(f),.05*Math.sin(f),1).normalize()}},
   przejazd(()=>wPolu(q,-.002,ZS+.001,37,.021),.08),
   przejazd(()=>wPolu(q,-.17,.30,42,.022),.18,0,{koniec(){k.kol=true;sadzony=null;if(koniec)czekF=.05}}))}
// kwiat gracza wyrasta od razu
function wyrosnij(c){const q=Z.g[c],k=kwiaty.find(x=>x.bialy&&x.pole<0),f=c*2.1+1;k.pole=c;k.ros=0;k.kol=false;k.postaw(V(q.x,q.y,ZS),q.az+c*1.3,true);k.kw.scale.setScalar(.02);k.kw.visible=true;k.lod.kier.set(.05*Math.cos(f),.05*Math.sin(f),1).normalize();wyd[c]={t:zegar,moc:1,S:1}}
function zdarzenia(dt){
  for(let c=0;c<9;c++){const w=wyd[c];if(!w||w.kon)continue;const t=zegar-w.t+1e-4;if(w.S)Z.u.uS.value[c].x=ss(0,.13,t)+.55*Math.sin(Math.PI*Math.min(1,t/.30));if(t>.6){w.kon=true;Z.u.uS.value[c].x=1}w.akt=t}
  for(const k of kwiaty)if(k.ros>=0){k.ros+=dt;const u=Math.min(1,k.ros/.34),s=1+2.1*Math.pow(u-1,3)+1.1*Math.pow(u-1,2);k.kw.scale.setScalar(Math.max(.02,s));if(u>=1){k.ros=-1;k.kol=true;k.kw.scale.setScalar(1)}else if(!k.tr&&u>.45){k.tr=1;const f=k.pole*2.4;k.lod.uderz(.35*Math.cos(f),.35*Math.sin(f))}}
  if(czekF>=0){czekF-=dt;if(czekF<0)final()}
  if(fin){finT+=dt;for(const k of kwiaty){if(k.pole<0||k===trzymany)continue;const n=zwyciezcy.indexOf(k.pole);
     if(n<0&&zwyciezcy.length){k.ros=-1;k.kol=false;k.kw.scale.setScalar(1-.62*ss(.1+.03*k.pole,.75+.03*k.pole,finT))}
     else if(n>=0){const r=Math.floor((finT-n*.16)/.62);if(r>=0&&r<7&&r!==k.runda){k.runda=r;const z=r&1?-1:1,e=Z.g[k.pole].eS;k.lod.uderz(e[0]*z*.75,e[1]*z*.75)}}}}}
function jedz(dt){if(!akt&&plan.length){akt=plan.shift();akt.t=0;akt.start&&akt.start()}
  if(!akt){const e=1-Math.exp(-dt*3),f=Math.sin(zegar*.9);for(const k of['R','phi','z','p','o','j6'])P[k]+=((cel0[k]+(k==='z'?.010*f:0))-P[k])*e;return}
  akt.t+=dt;const t=Math.min(akt.t,akt.T);akt.f(t/akt.T,t);if(akt.t>=akt.T){const a=akt;akt=null;a.koniec&&a.koniec()}}
// ================= ZASADY =================
const LIN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let pl,tura,koniec,zaczyna='G',wyn=[0,0],poziom=1,czekF=-1,finT=0;
const wygr=b=>{for(const l of LIN)if(b[l[0]]&&b[l[0]]===b[l[1]]&&b[l[0]]===b[l[2]])return {kto:b[l[0]],l};return b.every(x=>x)?{kto:'-',l:[]}:null};
// Robot zawsze konczy trojke i zawsze blokuje. Reszte liczy do konca partii i zastawia pulapki.
// Pomylka (tylko w planowaniu, nigdy w obronie) zdarza sie tym rzadziej, im wyzszy poziom.
const BLAD=[0,.34,.16,.06],drugi=k=>k==='R'?'G':'R',wol=b=>[0,1,2,3,4,5,6,7,8].filter(i=>!b[i]);
function wart(b,k){const x=wygr(b);if(x)return x.kto==='-'?0:x.kto==='R'?10-b.filter(y=>y).length:b.filter(y=>y).length-10;const w=wol(b).map(i=>{b[i]=k;const v=wart(b,drugi(k));b[i]=null;return v});return k==='R'?Math.max(...w):Math.min(...w)}
function mysl(b){const w=k=>{for(const i of wol(b)){b[i]=k;const x=wygr(b);b[i]=null;if(x&&x.kto===k)return i}return -1};let i=w('R');if(i>=0)return i;i=w('G');if(i>=0)return i;if(wol(b).length===9)return [0,2,6,8,4][Math.floor(Math.random()*5)];
  // ocena ruchu: wynik przy najlepszej grze, potem ile odpowiedzi gracza przegrywa
  const o=wol(b).map(i=>{b[i]='R';const v=wart(b,'G'),r=wol(b),pul=r.filter(j=>{b[j]='G';const z=wart(b,'R');b[j]=null;return z>0}).length/Math.max(1,r.length);b[i]=null;return {i,v:Math.sign(v)*10+pul+Math.random()*.05}}).sort((x,y)=>y.v-x.v);
  return (Math.random()<BLAD[poziom]&&o[1]?(o.find(x=>x.v<0)||o[1]):o[0]).i}
const napis=t=>{if(!OFF)el('napis').textContent=t};
function ruchRobota(){const i=mysl(pl);pl[i]='R';koniec=wygr(pl);if(!trzymany&&!plan.length&&!akt)poMak();zasadz(i);if(!koniec)poMak()}
function tura_G(){if(!koniec){tura='G';napis('Twój ruch')}}
let zwyciezcy=[],fin=false;
export function wybierz(i){if(tura!=='G'||koniec)return false;if(pl[i]){const k=kwiaty.find(k=>k.pole===i);k&&k.lod.uderz(.5,.3);return false}
  tura='-';pl[i]='G';koniec=wygr(pl);wyrosnij(i);const q=Z.g[i];cel0.phi=AZ+.06+(q.az-AZ)*.6;if(koniec)czekF=.45;else{plan=plan.filter(x=>!x.czeka);if(akt&&akt.czeka)akt=null;napis('Ruch robota');ruchRobota()}return true}
function final(){const w=koniec.kto;if(w==='G')wyn[0]++;if(w==='R')wyn[1]++;if(!OFF){el('ty').textContent=wyn[0];el('rob').textContent=wyn[1];el('graj').textContent='Jeszcze raz';el('graj').classList.add('wazny')}
  napis(w==='G'?'Wygrywasz!':w==='R'?'Robot wygrywa':'Remis');zwyciezcy=koniec.l;fin=true;finT=0;plan=[];const tr=trzymany?0:1;const pop=poziom;poziom=Math.max(1,Math.min(3,poziom+(w==='G'?1:w==='R'?-1:0)));if(poziom>pop)napis('Wygrywasz! Teraz poziom '+poziom);
  const h={R:1.56,phi:AZ+.05,z:1.26,p:-6,o:tr?.02:ZAM,j6:0};
  if(w==='R'){plan.push(przejazd(h,.9));plan.push({T:2.4,f(u,t){const e=Math.sin(Math.PI*u);P.phi=h.phi+.13*Math.sin(t*7)*e;P.j6=tr*26*Math.sin(t*7+.6)*e;P.p=h.p+7*Math.sin(t*3.5)*e;P.o=tr?.02+.010*Math.sin(t*14)*e:ZAM}})}
  else if(w==='G'){plan.push(przejazd({R:1.36,phi:AZ+.02,z:.80,p:72,o:tr?.02:ZAM},1.5));plan.push({T:1.6,f(u,t){P.phi=AZ+.02+.05*Math.sin(t*3.2)}});plan.push(przejazd({R:1.46,phi:AZ,z:1.12,p:12,o:ZAM},.8));plan.push({T:1.2,f(u,t){P.p=12+13*Math.sin(Math.PI*2*u)**2}})}
  else{plan.push(przejazd(h,.9));plan.push({T:1.6,f(u,t){P.j6=tr*38*Math.sin(Math.PI*2*u);P.phi=h.phi+.08*Math.sin(Math.PI*4*u)*Math.sin(Math.PI*u)}})}}
export function nowa(){plan=[];akt=null;trzymany=sadzony=null;pl=Array(9).fill(null);koniec=null;zwyciezcy=[];fin=false;czekF=-1;Object.assign(cel0,SPO);
  Z.u.uS.value.forEach(v=>v.set(0,0));wyd.fill(null);doKosza();const k=kwiaty[5+Math.floor(Math.random()*5)];Object.assign(P,wal(k.px,k.py));chwyc(k);Object.assign(P,SPO);ustaw();k.lod.postaw(k.kw.position);ramie.reset();ramie.krok();for(let c=0;c<9;c++)sypnij(c,false,-1);kwiaty.forEach(k=>{k.tr=0;k.runda=-1});
  if(!OFF){el('graj').textContent='Nowa gra';el('graj').classList.remove('wazny');el('poz').textContent='Poziom '+poziom}
  if(zaczyna==='G'){tura='G';napis('Twój ruch')}else{tura='-';napis('Zaczyna robot');ruchRobota()}}
sypnij(9,false);
// ================= KROK I OBRAZ =================
function krok(dt){zegar+=dt;jedz(dt);zdarzenia(dt);ustaw();ramie.krok();for(const k of kwiaty)if(k.kw.visible)k.krok(dt,zegar,k.kol)}
const kam0={v:null};window.kam0=kam0;
const K={a:-.2,s:0,z:.32,d:6,az:AZ/DEG-20,el:44,b:0},KV={};let wolna=null;
function kamera(dt){const pion=cam.aspect,tv=Math.tan(18*DEG);let c;
  if(fin)c={a:-.36,s:.01,z:.28,d:Math.max(.80/(tv*pion),1.2/tv),az:AZ/DEG-6,el:54,b:0};
  else c={a:-.40,s:.01,z:.26,d:Math.max(.76/(tv*pion),1.14/tv),az:AZ/DEG-3,el:60,b:0};
  const w=2.6;for(const k in c){KV[k]=KV[k]||0;const x=c[k]-K[k];KV[k]+=(x*w*w-2*w*KV[k])*dt;K[k]+=KV[k]*dt}
  const q=kam0.v||(wolna?{...K,...wolna}:K),e=q.el*DEG,a=q.az*DEG,t=swiat(q.a,q.s,q.z);cam.position.set(t.x+Math.cos(a)*Math.cos(e)*q.d,t.y+Math.sin(a)*Math.cos(e)*q.d,Math.max(.06,t.z+Math.sin(e)*q.d));cam.lookAt(t);
  if(!OFF)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*(pion<.75?.02:.03),innerWidth,innerHeight);cam.updateProjectionMatrix();cam.updateMatrixWorld();DF.uniforms.F.value=cam.position.distanceTo(t);DF.uniforms.moc.value=(wolna?0:1)*Math.max(0,K.b)*ss(4.2,2.4,q.d)}
function rysuj(dt){wT.value=zegar;for(const k of kwiaty)k.rysuj();bryla2(trzymany||sadzony);for(let c=0;c<9;c++){const w=wyd[c];if(w&&!w.syp){sypnij(c,true,w.akt||1e-4,w.moc);if(w.kon)w.syp=true}}kamera(dt)}
nowa();for(let i=0;i<200;i++)kamera(1/30);
Object.assign(window,{gotowe:true,render_:r,robotT:robot,wybierz,nowa,krokT:(dt,n=1)=>{for(let i=0;i<n;i++)krok(dt);rysuj(dt)},bokT:(dt,n)=>{for(let i=0;i<n;i++){krok(dt);kamera(dt)}rysuj(dt)},kamT:(dt,n)=>{for(let i=0;i<n;i++)kamera(dt)},pokazT:()=>pokaz(),przegrana:k=>{koniec={kto:k,l:[0,1,2]};plan=[];final()},info:()=>({pl,tura,koniec,plan:plan.length,akt:akt?akt.T:0,zegar,P,wyn}),kwiaty,Z,mysl,wygr,poz:x=>{poziom=x},ustawAI:s=>{Math.random=(()=>{let x=s;return()=>(x=(x*16807)%2147483647)/2147483647})()}});
if(!OFF){el('stan').remove();document.querySelectorAll('.ui').forEach(x=>x.hidden=x.id==='fps'&&!new URLSearchParams(location.search).has('fps'));
 let ost=performance.now(),sr=16,n=0;const zas=el('zaslona');
 let zm=0;const od=()=>{if(zm)return;zm=1;zas.style.opacity=1;setTimeout(()=>{if(koniec)zaczyna=zaczyna==='G'?'R':'G';nowa();for(let i=0;i<150;i++)kamera(1/30);zas.style.opacity=0;zm=0},220)};el('graj').onclick=od;
 el('kam').onclick=()=>{wolna=null};
 const c=r.domElement,W=new Map(),ray=new THREE.Raycaster(),pz=new THREE.Plane(V(0,0,1),0);let roz=0,ruch=0,t0=0;
 const pole=e=>{ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=ray.ray.intersectPlane(pz,V());if(!h)return -1;const [a,s]=Z.plansza(h.x,h.y),k=x=>Math.floor(x/D+1.5);return k(a)<0||k(a)>2||k(s)<0||k(s)>2?-1:k(a)*3+k(s)};
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);W.set(e.pointerId,[e.clientX,e.clientY]);roz=0;ruch=W.size>1?99:0;t0=e.timeStamp});
 c.addEventListener('pointermove',e=>{const o=W.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];ruch+=Math.hypot(dx,dy);W.set(e.pointerId,[e.clientX,e.clientY]);if(ruch<12)return;if(!wolna)wolna={az:K.az,el:K.el,d:K.d,a:K.a,s:K.s,z:K.z};
  if(W.size===1){wolna.az-=dx*.3;wolna.el=Math.max(2,Math.min(82,wolna.el+dy*.22))}else if(W.size===2){const[a,b]=[...W.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(roz)wolna.d=Math.max(.9,Math.min(9,wolna.d*roz/q));roz=q}});
 c.addEventListener('pointerup',e=>{if(W.size===1&&ruch<12&&e.timeStamp-t0<600){if(fin&&finT>1)od();else{const i=pole(e);if(i>=0)wybierz(i)}}W.delete(e.pointerId);roz=0});
 c.addEventListener('pointercancel',e=>{W.delete(e.pointerId);roz=0});
 c.addEventListener('wheel',e=>{e.preventDefault();if(!wolna)wolna={az:K.az,el:K.el,d:K.d,a:K.a,s:K.s,z:K.z};wolna.d=Math.max(.9,Math.min(9,wolna.d*Math.exp(e.deltaY*.001)))},{passive:false});
 r.setAnimationLoop(()=>{const te=performance.now(),dt=Math.min(.066,(te-ost)/1000),su=te-ost;ost=te;const k=dt>.034?2:1;for(let i=0;i<k;i++)krok(dt/k);rysuj(dt);pokaz();
  sr+=(Math.min(su,200)-sr)*.05;if(++n>45){n=0;el('fps').textContent=Math.round(1000/sr)+' kl./s';if(sr>30&&jak.PR>.7){jak.PR=Math.max(.7,jak.PR*.82);wym();sr=22}}})}
