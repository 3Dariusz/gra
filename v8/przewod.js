import * as THREE from 'three';
// Przewod: tasma z punktow w ukladzie przedramienia. Kolizje z polami odleglosci policzonymi z prawdziwych siatek (blender/sdf.py).
const N=30,V=()=>new THREE.Vector3();
export class Pola{
 constructor(j){this.h=j.h;this.s=j.s;const t=atob(j.b),b=new Int8Array(t.length);for(let i=0;i<b.length;i++)b[i]=t.charCodeAt(i)<<24>>24;this.p={};for(const q of j.p)this.p[q.n]={lo:q.lo,k:q.k,d:b.subarray(q.o,q.o+q.k[0]*q.k[1]*q.k[2])}}
 // odleglosc i kierunek na zewnatrz w ukladzie czesci; .06 = daleko
 pobierz(f,p,g){const h=this.h,x=(p.x-f.lo[0])/h,y=(p.y-f.lo[1])/h,z=(p.z-f.lo[2])/h,[a,b,c]=f.k,i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);if(i<0||j<0||k<0||i>=a-1||j>=b-1||k>=c-1)return .06;
  const u=x-i,v=y-j,w=z-k,d=f.d,o=(k*b+j)*a+i,A=d[o],B=d[o+1],C=d[o+a],D=d[o+a+1],q=a*b,E=d[o+q],F=d[o+q+1],G=d[o+q+a],H=d[o+q+a+1],m=(s,t,r)=>s+(t-s)*r;
  const c00=m(A,B,u),c10=m(C,D,u),c01=m(E,F,u),c11=m(G,H,u);g.set(m(m(B-A,D-C,v),m(F-E,H-G,v),w),m(c10-c00,c11-c01,w),m(c01-c00,c11-c10,v));const l=g.length();if(l>1e-6)g.multiplyScalar(1/l);return m(m(c00,c10,v),m(c01,c11,v),w)*this.s}
}
const g=V(),q=V(),C=new THREE.CubicBezierCurve3(V(),V(),V(),V());
export class Przewod{
 constructor(k){this.k=k;this.x=null}
 // E, De: koniec i kierunek wejscia w ukladzie J4; czesci: [{f,M,I}] pola z macierzami do J4 i z powrotem
 licz(E,De,czesci,pola,sasiad){const k=this.k,ds=E.distanceTo(k.p0);C.v0.copy(k.p0);C.v1.copy(k.p0).addScaledVector(k.d0,ds*.34);C.v3.copy(E);C.v2.copy(E).addScaledVector(De,-Math.min(.17,ds*.30));
  const G=[];for(let s=0;s<=N;s++){const u=s/N,h=Math.sin(Math.PI*u)**2;G.push(C.getPoint(u).addScaledVector(k.luk,h*.20))}
  let it=12;if(!this.x){this.x=G.map(p=>p.clone());it=80}const x=this.x;
  for(let s=0;s<=N;s++)x[s].lerp(G[s],.14);
  x[0].copy(k.p0);x[N].copy(E);const l=Math.max(.018,ds/N*.8);
  for(let j=0;j<it;j++){x[1].copy(k.p0).addScaledVector(k.d0,l);x[N-1].copy(E).addScaledVector(De,-l);
   for(let s=2;s<N-1;s++){const a=x[s-1],b=x[s+1],p=x[s];p.x+=((a.x+b.x)*.5-p.x)*.5;p.y+=((a.y+b.y)*.5-p.y)*.5;p.z+=((a.z+b.z)*.5-p.z)*.5}
   for(let s=2;s<N-1;s++){const p=x[s];
    for(const c of czesci){if(c.t==='j4'&&s<4||c.nar&&s>N-3)continue;q.copy(p).applyMatrix4(c.I);const d=pola.pobierz(c.f,q,g),m=k.r+.0055;if(d<m){g.transformDirection(c.M);p.addScaledVector(g,Math.min(.02,m-d))}}
    if(sasiad)for(const o of sasiad)for(let i=Math.max(1,s-1);i<=Math.min(N-1,s+1);i++){const b=o.x[i],m=k.r+o.k.r+.0015,d=p.distanceTo(b);if(d<m&&d>1e-6)p.addScaledVector(q.subVectors(p,b),(m-d)/d*.8)}}}
  return x}
}
