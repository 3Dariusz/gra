import * as THREE from 'three';
// Lodyga jako gietki pret: N odcinkow, zginanie, tlumienie, stala dlugosc.
// Ramie nigdy nie czuje kwiatu. To kwiat ustepuje, zeslizguje sie i wraca.
export const N=9,L=.425,DS=L/N;
const SUB=1/720,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
// Bryly ramienia wspolne dla wszystkich kwiatow
export class Ramie{
  constructor(robot){this.r=robot;const n=robot.n,b=(o,a,c)=>({o,c:V((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2),h:V((c[0]-a[0])/2,(c[1]-a[1])/2,(c[2]-a[2])/2),R:0,M:new THREE.Matrix4(),A:new THREE.Matrix4(),B:null,I:new THREE.Matrix4(),s0:V()});
    const pal=[];for(const [o,q] of[[n.P,1],[n.L,-1]])for(const [x0,x1,y0,y1,z] of[[0,.024,-.024,.024,.03],[.024,.07,-.024,-.002,.013],[.07,.115,-.034,-.012,.013],[.115,.163,-.041,-.023,.013]])pal.push(b(o,[x0,q>0?y0:-y1,-z],[x1,q>0?y1:-y0,z]));
    this.b=[b(n.ch,[0,-.095,-.095],[.155,.095,.095]),b(n.j6,[0,-.1,-.1],[.087,.1,.1]),b(n.j5,[-.105,-.118,-.107],[.136,.118,.107]),b(n.j4,[.1,-.15,-.15],[1.017,.15,.15]),...pal];this.b.forEach(q=>q.R=q.h.length());this.K=null;this.Kp=null}
  reset(){this.b.forEach(q=>q.B=null);this.K=null}
  krok(){for(const q of this.b){q.o.updateWorldMatrix(true,false);if(!q.B)q.B=q.o.matrixWorld.clone();q.A.copy(q.B);q.B.copy(q.o.matrixWorld);q.s0.copy(q.c).applyMatrix4(q.B)}
    const M=this.r.n.j4.matrixWorld,K=[];(this.r.punkty||[]).forEach(k=>k.P.forEach((q,i)=>{if(i%2===0)K.push(q.clone().applyMatrix4(M),k.r)}));this.Kp=this.K&&this.K.length===K.length?this.K:K;this.K=K}
}
export class Lodyga{
  constructor(ramie,kw,of){
    this.ram=ramie;this.kw=kw;this.p=[];this.v=[];this.f=[];for(let i=0;i<=N;i++){this.p.push(V(0,0,i*DS));this.v.push(V());this.f.push(V())}
    this.m=this.p.map((_,i)=>i===N?3.2:1);this.K=this.p.map((_,i)=>62000*(1.25-.62*i/N));this.D=this.K.map(k=>k*.0005);
    this.op=1.9;this.tar=0;this.kier=V(0,0,1);
    // odchylenie prawdziwej lodygi od osi preta
    if(of)this.of=of;else{const g=kw.geometry.attributes.position;this.of=[];let cx=0,cy=0;for(let s=0;s<=2*N;s++){const z=Math.max(.02,Math.min(.405,s*DS/2)),X=[],Y=[];for(let i=0;i<g.count;i++)if(Math.abs(g.getZ(i)-z)<.009&&Math.hypot(g.getX(i)-cx,g.getY(i)-cy)<.02){X.push(g.getX(i));Y.push(g.getY(i))}X.sort((a,b)=>a-b);Y.sort((a,b)=>a-b);if(X.length>2){cx=X[X.length>>1];cy=Y[Y.length>>1]}this.of.push([cx,cy])}}
    this.t1=V();this.t2=V();this.t3=V();this.max=0;
  }
  postaw(b){for(let i=0;i<=N;i++){this.p[i].set(b.x,b.y,b.z+i*DS);this.v[i].set(0,0,0)}this.tar=0}
  uderz(x,y){for(let i=1;i<=N;i++){const w=(i/N)**2;this.v[i].x+=x*w;this.v[i].y+=y*w}}
  // baza: podstawa kwiatu, trzyma: ile punktow siedzi sztywno w chwytaku, kol: czy liczyc kontakt
  krok(dt,baza,trzyma,kol,wiatr,ziemia){
    const p=this.p,v=this.v,f=this.f,n=Math.max(1,Math.ceil(dt/SUB)),h=dt/n;
    const b0=p[0].clone(),akt=[];let K=[],Kp=K;if(kol){for(const q of this.ram.b){const c=q.s0;if(Math.hypot(c.x-baza.x,c.y-baza.y,Math.max(0,c.z-baza.z-L))<q.R+L+.10)akt.push(q)}
      const a=this.ram.K,b=this.ram.Kp;K=[];Kp=[];for(let i=0;i<a.length;i+=2)if(Math.hypot(a[i].x-baza.x,a[i].y-baza.y,Math.max(0,a[i].z-baza.z-L))<L+.10){K.push(a[i],a[i+1]);Kp.push(b[i],b[i+1])}
      if(!akt.length&&!K.length)kol=false}
    let kont=0;
    for(let s=1;s<=n;s++){const u=s/n;
      for(const q of akt){const a=q.A.elements,b=q.B.elements,m=q.M.elements;for(let i=0;i<16;i++)m[i]=a[i]+(b[i]-a[i])*u;q.I.copy(q.M).invert()}
      const bx=b0.x+(baza.x-b0.x)*u,by=b0.y+(baza.y-b0.y)*u,bz=b0.z+(baza.z-b0.z)*u,kr=this.kier;
      for(let i=0;i<=N;i++)f[i].set(0,0,0);
      // zginanie i tlumienie wewnetrzne
      const e=this.t1,w=this.t2;for(let i=0;i<N;i++){const px=i?p[i-1].x:p[0].x-kr.x*DS,py=i?p[i-1].y:p[0].y-kr.y*DS,pz=i?p[i-1].z:p[0].z-kr.z*DS;
        e.set(px-2*p[i].x+p[i+1].x,py-2*p[i].y+p[i+1].y,pz-2*p[i].z+p[i+1].z);const a=i?v[i-1]:v[0];w.set(a.x-2*v[i].x+v[i+1].x,a.y-2*v[i].y+v[i+1].y,a.z-2*v[i].z+v[i+1].z);
        // przy duzym wygieciu lodyga mieknie, wiec nie strzela
        const kk=this.K[i]*(trzyma?1.7:1)/(1+(e.length()/(DS*.55))**2);e.multiplyScalar(kk).addScaledVector(w,this.D[i]);if(i)f[i-1].sub(e);f[i].addScaledVector(e,2);f[i+1].sub(e)}
      for(let i=1;i<=N;i++){if(i<=trzyma){const z=i*DS;v[i].set((bx-p[i].x)/h,(by-p[i].y)/h,(bz+z-p[i].z)/h);p[i].set(bx,by,bz+z);continue}
        const q=(i/N)**2,V_=v[i],t=(i===N?1.15:1)*this.op+this.tar*16;V_.x+=(f[i].x/this.m[i]+wiatr[0]*q-V_.x*t)*h;V_.y+=(f[i].y/this.m[i]+wiatr[1]*q-V_.y*t)*h;V_.z+=(f[i].z/this.m[i]-V_.z*t)*h;
        const sp=V_.length();if(sp>6)V_.multiplyScalar(6/sp);f[i].copy(p[i]);p[i].addScaledVector(V_,h)}
      p[0].set(bx,by,bz);
      if(kol){const c=this.kontakt(akt,K,Kp,u,trzyma);kont+=c;this.tar+=((c?1:0)-this.tar)*h*(c?25:7)}
      // stala dlugosc, od korzenia w gore i z powrotem
      for(let it=0;it<4;it++)for(let j=0;j<N;j++){const i=it&1?N-1-j:j,a=p[i],b=p[i+1],d=this.t1.subVectors(b,a),l=d.length()||1e-6,wa=i<=trzyma?0:1/this.m[i],wb=i+1<=trzyma?0:1/this.m[i+1];if(wa+wb===0)continue;d.multiplyScalar((l-DS)/l/(wa+wb));a.addScaledVector(d,wa);b.addScaledVector(d,-wb)}
      for(let i=Math.max(1,trzyma+1);i<=N;i++){const g=ziemia(p[i].x,p[i].y)+(i===N?.016:.006);if(p[i].z<g)p[i].z=g;v[i].subVectors(p[i],f[i]).multiplyScalar(1/h)}
    }
    this.kont=kont}
  kontakt(akt,K,Kp,u,tr){let c=0;const p=this.p,q=this.t1,l=this.t2,d=this.t3,ca=Math.cos(this.kw.rotation.z),sa=Math.sin(this.kw.rotation.z);
    for(let s=2*(tr+1)-1;s<=2*N;s++){const i=s>>1,pol=s&1,o=this.of[s],ox=o[0]*ca-o[1]*sa,oy=o[0]*sa+o[1]*ca,R=s===2*N?.066:s===2*N-1?.014:.005;if(s<1)continue;
      if(pol)q.addVectors(p[i],p[i+1]).multiplyScalar(.5);else q.copy(p[i]);q.x+=ox;q.y+=oy;
      let mx=0,my=0,mz=0,hit=0;
      for(const b of akt){l.copy(q).applyMatrix4(b.I).sub(b.c);const ax=Math.abs(l.x)-b.h.x,ay=Math.abs(l.y)-b.h.y,az=Math.abs(l.z)-b.h.z;if(ax>R||ay>R||az>R)continue;
        const ex=Math.max(ax,0),ey=Math.max(ay,0),ez=Math.max(az,0),od=Math.hypot(ex,ey,ez);let gl;
        if(od>0){if(od>=R)continue;gl=R-od;d.set(ex*Math.sign(l.x)/od,ey*Math.sign(l.y)/od,ez*Math.sign(l.z)/od)}
        else{// w srodku: najblizsza sciana, ale plynnie miedzy sciankami
          const k=90,wx=Math.exp(k*ax),wy=Math.exp(k*ay),wz=Math.exp(k*az);d.set(wx*Math.sign(l.x),wy*Math.sign(l.y),wz*Math.sign(l.z)).normalize();gl=R-Math.max(ax,ay,az)}
        d.transformDirection(b.M);mx+=d.x*gl;my+=d.y*gl;mz+=d.z*gl;hit++}
      for(let k=0;k<K.length;k+=2){const a=Kp[k],b=K[k],x=q.x-(a.x+(b.x-a.x)*u),y=q.y-(a.y+(b.y-a.y)*u),z=q.z-(a.z+(b.z-a.z)*u),r=K[k+1]+R,dd=x*x+y*y+z*z;if(dd<r*r&&dd>1e-10){const D=Math.sqrt(dd),g=(r-D)/D;mx+=x*g;my+=y*g;mz+=z*g;hit++}}
      if(!hit)continue;c++;const g=.42/Math.max(1,hit*.7);mx*=g;my*=g;mz*=g;
      if(pol){if(i>tr){p[i].x+=mx;p[i].y+=my;p[i].z+=mz}p[i+1].x+=mx;p[i+1].y+=my;p[i+1].z+=mz}else{p[i].x+=mx;p[i].y+=my;p[i].z+=mz}}
    return c}
  // najwieksze zaglebienie lodygi w ramie, do testow
  przenikanie(){let m=0;const I=new THREE.Matrix4(),q=V();for(const b of this.ram.b){I.copy(b.o.matrixWorld).invert();for(let s=2;s<=2*N;s++){const i=s>>1,o=this.of[s],c=Math.cos(this.kw.rotation.z),n=Math.sin(this.kw.rotation.z);if(s&1)q.addVectors(this.p[i],this.p[i+1]).multiplyScalar(.5);else q.copy(this.p[i]);q.x+=o[0]*c-o[1]*n;q.y+=o[0]*n+o[1]*c;q.applyMatrix4(I).sub(b.c);m=Math.max(m,-Math.max(Math.abs(q.x)-b.h.x,Math.abs(q.y)-b.h.y,Math.abs(q.z)-b.h.z))}}return m}
}
