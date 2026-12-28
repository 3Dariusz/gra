import * as THREE from 'three';
import {mak,sc,V,Z,SD,AZ,PL} from './scena.js';
import {GLSL} from './ziemia.js';
import {Lodyga,N as NW,DS} from './lodyga.js';
// siatka maku idzie za pretem lodygi; rozeta lisci uklada sie na ziemi
const MG=`attribute float aLis;uniform vec3 uN[${NW+1}],uK0;uniform vec2 uG,uPB,uOb;uniform float uZ0;
vec3 obr(vec3 v,vec3 t){vec3 k=vec3(-t.y,t.x,0.);return v+cross(k,v)+cross(k,cross(k,v))/max(1.+t.z,.12);}
void pret(float z,out vec3 P,out vec3 T){float u=clamp(z/${DS.toFixed(6)},0.,${NW}.);int i=int(min(floor(u),${NW-1}.));float f=u-float(i);
 vec3 b=uN[i],c=uN[i+1],a=i>0?uN[i-1]:b-uK0*${DS.toFixed(6)},d=i<${NW-1}?uN[i+2]:c+(c-b);vec3 m=(c-a)*.5,n=(d-b)*.5;float g=f*f,h=g*f;
 P=(2.*h-3.*g+1.)*b+(h-2.*g+f)*m+(3.*g-2.*h)*c+(h-g)*n;T=normalize((6.*g-6.*f)*(b-c)+(3.*g-4.*f+1.)*m+(3.*g-2.*f)*n);P+=T*(z-u*${DS.toFixed(6)});}
vec2 naPlansze(vec2 p){return uPB+vec2(p.x*uOb.x-p.y*uOb.y,p.x*uOb.y+p.y*uOb.x);}
vec3 gnij(vec3 p){if(p.z>.0){vec3 P,T,q=p;pret(q.z,P,T);float g=smoothstep(.36,.43,q.z);{float gz=smoothstep(.402,.413,q.z);q.xy*=1.+1.85*gz;q.z+=max(q.z-.404,0.)*.9;}q.xy+=uG*g*(q.z-.36)/.07;vec3 r=P+obr(vec3(q.xy,0.),T);p=mix(r,p,max(aLis,0.));}
 float rl=length(p.xy),lis=max(aLis,0.)*smoothstep(.003,.011,rl);
 if(lis>0.){float h=wys(naPlansze(p.xy))-uZ0+.0105+.05*smoothstep(.02,.09,rl)*rl;p.z=mix(p.z,max(p.z,h),lis);}return p;}
vec3 gnijN(vec3 n,float z){if(z<=0.||aLis>.5)return n;vec3 P,T;pret(z,P,T);return obr(n,T);}`;
const wz=mak.scene.getObjectByName('Mak_15'),g=wz.geometry;
{const P0=g.attributes.position,I0=g.index.array,kl=new Map(),W0=new Int32Array(P0.count);for(let i=0;i<P0.count;i++){const k=P0.getX(i).toFixed(5)+P0.getY(i).toFixed(5)+P0.getZ(i).toFixed(5);if(!kl.has(k))kl.set(k,kl.size);W0[i]=kl.get(k)}const pr=Int32Array.from({length:kl.size},(_,i)=>i),fi=a=>{while(pr[a]!==a){pr[a]=pr[pr[a]];a=pr[a]}return a};for(let i=0;i<I0.length;i+=3){pr[fi(W0[I0[i]])]=fi(W0[I0[i+1]]);pr[fi(W0[I0[i+1]])]=fi(W0[I0[i+2]])}
 const zk=new Map();for(let i=0;i<P0.count;i++){const c=fi(W0[i]),q=zk.get(c)||{a:9,b:-9,r:0};q.a=Math.min(q.a,P0.getZ(i));q.b=Math.max(q.b,P0.getZ(i));q.r=Math.max(q.r,Math.hypot(P0.getX(i),P0.getY(i)));zk.set(c,q)}const al=new Float32Array(P0.count);for(let i=0;i<P0.count;i++){const q=zk.get(fi(W0[i]));al[i]=q.a>-.01&&q.b<.1&&q.r>.06?1:q.b<.02?-1:0}g.setAttribute('aLis',new THREE.BufferAttribute(al,1))}
let CX,CY;{const p=g.attributes.position,X=[],Y=[];for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)-.135)<.006&&Math.hypot(p.getX(i),p.getY(i))<.02){X.push(p.getX(i));Y.push(p.getY(i))}X.sort((a,b)=>a-b);Y.sort((a,b)=>a-b);CX=X[X.length>>1]||0;CY=Y[Y.length>>1]||0}
export const ZG=.135;let of=null;
export class Kwiat{
  constructor(ramie,bialy){this.bialy=bialy;const kw=this.kw=new THREE.Mesh(g,wz.material.clone()),m=kw.material;
    const u=this.u={uN:{value:Array.from({length:NW+1},(_,i)=>V(0,0,i*DS))},uK0:{value:V(0,0,1)},uG:{value:new THREE.Vector2()},uPB:{value:new THREE.Vector2()},uOb:{value:new THREE.Vector2(1,0)},uZ0:{value:0},uSun:{value:SD},uSC:{value:new THREE.Color(1,.93,.82).multiplyScalar(4.5)},uBi:{value:bialy?1:0}};
    m.side=THREE.DoubleSide;m.roughness=.8;m.envMapIntensity=.9;m.customProgramCacheKey=()=>'mak';
    const inj=s=>{Object.assign(s.uniforms,Z.u,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vZ;\n'+GLSL+MG).replace('#include <beginnormal_vertex>','vec3 objectNormal=gnijN(normal,position.z);').replace('#include <begin_vertex>','vZ=aLis<-.5?-1.:max(position.z,.001);vec3 transformed=gnij(position);')};
    m.onBeforeCompile=s=>{inj(s);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vZ;uniform vec3 uSun,uSC;uniform float uBi;').replace('#include <map_fragment>',`#include <map_fragment>
     if(diffuseColor.r>diffuseColor.g*2.2&&vZ>.3){float j=clamp(diffuseColor.r*1.9,.35,1.);diffuseColor.rgb=uBi>.5?vec3(.74,.73,.66)*mix(.72,1.,j):diffuseColor.rgb*vec3(.78,.17,.19);}
     else if(vZ>0.)diffuseColor.rgb*=vec3(.62,.80,.50);else diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.066,.045),.75);`)
     .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=.22;')
     .replace('#include <opaque_fragment>',`{vec3 ls=normalize((viewMatrix*vec4(uSun,0.)).xyz);float t=max(dot(-normal,ls),0.),cien=1.;
     #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      DirectionalLightShadow ds=directionalLightShadows[0];cien=getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowIntensity,ds.shadowBias-.004,ds.shadowRadius,vDirectionalShadowCoord[0]);
     #endif
     outgoingLight+=diffuseColor.rgb*uSC*t*cien*(vZ>.34?.34:.16)*step(0.,vZ);}\n#include <opaque_fragment>`)};
    kw.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});kw.customDepthMaterial.customProgramCacheKey=()=>'makD';kw.customDepthMaterial.onBeforeCompile=inj;
    kw.castShadow=kw.receiveShadow=true;kw.frustumCulled=false;sc.add(kw);
    this.lod=new Lodyga(ramie,kw,of);of=this.lod.of;this.G=[0,0];this.vG=[0,0];this.vh=null;this.trzyma=0;this.faza=Math.random()*9}
  // punkt chwytu lodygi (p) i obrot
  postaw(p,ya,reset){const c=Math.cos(ya),n=Math.sin(ya);this.ya=ya;this.kw.rotation.set(0,0,ya);this.kw.position.set(p.x-CX*c+CY*n,p.y-CX*n-CY*c,p.z-ZG);this.kw.scale.setScalar(1);if(reset){this.lod.kier.set(0,0,1);this.lod.postaw(this.kw.position);this.G=[0,0];this.vG=[0,0];this.vh=null}}
  krok(dt,t,kol){const f=this.faza,w=[.5*Math.sin(t*1.3+f)+.3*Math.sin(t*2.9+f*2),.45*Math.sin(t*1.7+f*1.3)+.25*Math.sin(t*3.7+f)],L=this.lod;L.krok(dt,this.kw.position,this.trzyma,kol,w,(x,y)=>Z.h(x,y));
    const v=L.v[NW],q=this.vh||[v.x,v.y],k=x=>Math.max(-12,Math.min(12,x/dt)),a=[k(v.x-q[0]),k(v.y-q[1])];this.vh=[v.x,v.y];const h=dt/2;for(let j=0;j<2;j++)for(let i=0;i<2;i++){this.vG[i]+=(-420*this.G[i]-13*this.vG[i]-a[i]*.28+w[i]*.5)*h;this.G[i]+=this.vG[i]*h}}
  rysuj(){const c=Math.cos(this.ya),n=Math.sin(this.ya),b=this.kw.position,o=(x,y)=>[x*c+y*n,-x*n+y*c],u=this.u;this.lod.p.forEach((q,i)=>{const l=o(q.x-b.x,q.y-b.y);u.uN.value[i].set(l[0],l[1],q.z-b.z)});const k=this.lod.kier,l=o(k.x,k.y);u.uK0.value.set(l[0],l[1],k.z);u.uG.value.set(...o(this.G[0],this.G[1]));u.uZ0.value=b.z;const pb=Z.plansza(b.x,b.y);u.uPB.value.set(pb[0],pb[1]);u.uOb.value.set(Math.cos(this.ya-AZ),Math.sin(this.ya-AZ))}
}
