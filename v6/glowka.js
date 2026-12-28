import * as THREE from 'three';
import {rnd,reseed} from './ziemia.js';
// Glowka maku: cztery pomarszczone platki, wianek ciemnych precikow i makowka.
// aPl: x = kat na platku, y = od nasady (0) do brzegu (1), z = 1..4 platek, 10 makowka, 11 nitka, 12 pylnik
const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export function glowka(ziarno,cx,cy,cz,lekka){reseed(ziarno);const P=[],A=[],I=[],R=.081;
  const los=(a,b)=>a+(b-a)*rnd();
  const siatka=(nu,nv,f,typ)=>{const b=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu*2-1,j/nv);P.push(q[0],q[1],q[2]);A.push(q[3],q[4],typ)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=b+j*(nu+1)+i;I.push(k,k+1,k+nu+2,k,k+nu+2,k+nu+1)}};
  const obr=los(0,6.28);
  for(let k=0;k<4;k++){const we=k>1,fi=obr+[0,Math.PI,Math.PI/2,-Math.PI/2][k]+los(-.13,.13),W=we?los(.98,1.12):los(1.18,1.34),H=(we?.036:.021)*los(.6,1.35),ro=R*(we?.92:1)*los(.93,1.05),s=Array.from({length:8},()=>los(0,6.28)),wyw=los(.4,1.5),fa=los(.7,1.25),skr=los(-.006,.006);
    siatka(lekka?28:36,lekka?13:20,(u,w)=>{const v=Math.pow(w,.85),a=u*W*(.62+.38*Math.sqrt(v)),u2=u*u;
      const br=1-.20*Math.pow(Math.abs(u),3.2)+.020*Math.sin(u*5+s[0])+.016*Math.sin(u*13+s[1])+.010*Math.sin(u*29+s[2])-.05*Math.exp(-(((u-.35*Math.sin(s[3]))/.07)**2));
      const r=.0035+ro*br*v,m=Math.pow(v,2.4);
      let z=(we?.0016:0)+H*Math.pow(v,1.45)+.010*u2*v+skr*u*v-wyw*.012*S(.62,1.05,v)*(1-.5*u2);
      z+=fa*m*(.0052*Math.sin(u*6.1+s[4])+.0032*Math.sin(u*11.7+s[5])+.0016*Math.sin(u*23+s[6]+v*2));
      z+=.0010*v*Math.sin(u*37+5*Math.sin(v*6+s[7]))*(1-.5*v);
      return [Math.cos(fi+a)*r,Math.sin(fi+a)*r,z,a+k*7,v]},k+1)}
  // makowka
  siatka(14,7,(u,w)=>{const a=u*Math.PI,t=w,r=t<.72?.0026+.0052*Math.sin(Math.min(1,t/.62)*1.5):.0076*(1-Math.pow((t-.72)/.28,1.6))+.0001,z=t<.72?.013*t/.72:.013+.0012*(1-(t-.72)/.28*.3);return [Math.cos(a)*r*(t>=.72?1.06:1),Math.sin(a)*r*(t>=.72?1.06:1),z,a,t]},10);
  // preciki
  for(let i=0;i<(lekka?52:72);i++){const a=i*2.39996+los(-.2,.2),r0=.0042,r1=.0095+.0135*Math.sqrt(rnd()),z1=.0075+.0095*rnd()+(.022-r1)*.25,c=Math.cos(a),n=Math.sin(a),g=.00033,b=P.length/3,q=.55*r1;
    for(const[r,z]of[[r0,.001],[q,z1*.62],[r1,z1]])for(const e of[-1,1]){P.push(c*r-n*g*e,n*r+c*g*e,z);A.push(a,r/r1,11)}I.push(b,b+1,b+3,b,b+3,b+2,b+2,b+3,b+5,b+2,b+5,b+4);
    const d=P.length/3,sx=.00085,sl=.0016,f=los(0,3.14),cf=Math.cos(f),nf=Math.sin(f),X=c*r1,Y=n*r1;for(const[x,y,z]of[[sl,0,0],[0,sx,0],[-sl,0,0],[0,-sx,0],[0,0,sx],[0,0,-sx]]){P.push(X+x*cf-y*nf,Y+x*nf+y*cf,z1+z);A.push(a,1,12)}I.push(d,d+1,d+4,d+1,d+2,d+4,d+2,d+3,d+4,d+3,d,d+4,d+1,d,d+5,d+2,d+1,d+5,d+3,d+2,d+5,d,d+3,d+5)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  // glowa lekko pochylona, kazda inaczej
  const h=los(0,6.28),M=new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(Math.cos(h),Math.sin(h),0),los(.10,.30));M.setPosition(cx,cy,cz);g.applyMatrix4(M);
  return {P:g.attributes.position.array,N:g.attributes.normal.array,A,I}}
// podmiana starej glowki (z > prog) na nowa
export function zloz(g,al,gl){const p=g.attributes.position,I0=g.index.array,n=p.count,m=gl.P.length/3,I=[];for(let i=0;i<I0.length;i+=3)if(al[I0[i]]<8)I.push(I0[i],I0[i+1],I0[i+2]);for(const i of gl.I)I.push(i+n);
  const o=new THREE.BufferGeometry(),z=(a,b,k)=>{const q=new Float32Array((n+m)*k);q.set(a);if(b)q.set(b,n*k);return new THREE.BufferAttribute(q,k)};
  const F=(a,k)=>{const q=new Float32Array(n*k);for(let i=0;i<n;i++)for(let j=0;j<k;j++)q[i*k+j]=a.getComponent(i,j);return q};
  o.setAttribute('position',z(F(p,3),gl.P,3));o.setAttribute('normal',z(F(g.attributes.normal,3),gl.N,3));o.setAttribute('uv',z(F(g.attributes.uv,2),null,2));o.setAttribute('aLis',z(Float32Array.from(al,x=>x>8?0:x),new Float32Array(m).fill(2),1));o.setAttribute('aPl',z(new Float32Array(n*3),gl.A,3));o.setIndex(I);return o}
