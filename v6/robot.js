import * as THREE from 'three';
import {Przewod} from './przewod.js';
const D=Math.PI/180;
export const L2=1.075,L3x=1.28,L3z=.225,TCP=.468,X2=.312,Z2=.67;
// kinematyka odwrotna: cel chwytaka (x,y,z) w ukladzie robota, pochylenie p w stopniach (w dol dodatnie)
export function ik(x,y,z,p,T=TCP,h=0){
  const j1=Math.atan2(y,x)/D,R=Math.hypot(x,y),pr=p*D;
  const wx=R-X2-T*Math.cos(pr)-h*Math.sin(pr),wz=z-Z2+T*Math.sin(pr)-h*Math.cos(pr);
  const A=Math.hypot(L3x,L3z),d=Math.max(A-L2+.02,Math.min(Math.hypot(wx,wz),L2+A-1e-4));
  const g=Math.atan2(L3z,L3x);
  const el=Math.atan2(wz,wx),a=Math.acos(Math.max(-1,Math.min(1,(L2*L2+d*d-A*A)/(2*L2*d))));
  const t2=el+a;                       // kat ramienia od poziomu, lokiec w gorze
  const ex=L2*Math.cos(t2),ez=L2*Math.sin(t2);
  const f=Math.atan2(wz-ez,wx-ex);     // kierunek do nadgarstka
  const j2=90-t2/D,th=(g-f)/D,j3=th-j2;
  return {j1,j2,j3,j5:p-th};
}
export class Robot{
  constructor(scene,info){
    this.root=scene;const n=k=>scene.getObjectByName(k);
    this.n={j1:n('Robot_J1'),j2:n('Robot_J2'),j3:n('Robot_J3'),j4:n('Robot_J4'),j5:n('Robot_J5'),j6:n('Robot_J6'),ch:n('Robot_Chwytak'),L:n('Robot_Chwytak_Szczeka_L'),P:n('Robot_Chwytak_Szczeka_P'),bal:n('Robot_J1_Balanser'),tl:n('Robot_J2_Tloczysko')};
    this.kab=info.kable.map(k=>({p0:new THREE.Vector3(...k.p0),d0:new THREE.Vector3(...k.d0),pe:new THREE.Vector3(...k.pe),de:new THREE.Vector3(...k.de),r:k.r,luk:new THREE.Vector3(...k.luk)}));
    const m=new THREE.MeshStandardMaterial({color:new THREE.Color(.407,.497,.025),roughness:.47});
    this.tubes=this.kab.map(()=>{const t=new THREE.Mesh(new THREE.BufferGeometry(),m);t.castShadow=t.receiveShadow=true;this.n.j4.add(t);return t});
    {const g=new THREE.CylinderGeometry(.0125,.0110,.030,20);g.rotateX(Math.PI/2);g.translate(0,0,-.012);const w=new THREE.MeshStandardMaterial({color:new THREE.Color(.03,.03,.032),roughness:.55});this.konc=this.kab.map(()=>{const t=new THREE.Mesh(g,w);t.castShadow=true;this.n.j4.add(t);return t})}
    scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});
  }
  set(q,o,bezKabli){
    const n=this.n;n.j1.rotation.set(0,0,q.j1*D);n.j2.rotation.set(0,q.j2*D,0);n.j3.rotation.set(0,q.j3*D,0);n.j4.rotation.set((q.j4||0)*D,0,0);n.j5.rotation.set(0,q.j5*D,0);n.j6.rotation.set((q.j6||0)*D,0,0);
    n.L.position.y=-.045-o;n.P.position.y=.045+o;
    // balanser i tloczysko celuja w siebie
    const a=new THREE.Vector3(-.4,-.4,.5),b=new THREE.Vector3(-.142,-.4,.31).applyAxisAngle(new THREE.Vector3(0,1,0),q.j2*D).add(n.j2.position),d=b.clone().sub(a),an=-Math.atan2(d.z,d.x);
    n.bal.rotation.set(0,an,0);n.tl.rotation.set(0,an-q.j2*D,0);
    n.j4.updateMatrixWorld(true);
    if(bezKabli)return;
    const M=n.j4.matrixWorld.clone().invert().multiply(n.ch.matrixWorld);
    const cz=[];if(this.pola){const f=this.pola.p,I=n.j4.matrixWorld.clone().invert(),d=(t,o,nar)=>{const X=o?I.clone().multiply(o.matrixWorld):new THREE.Matrix4();cz.push({t,f:f[t],M:X,I:X.clone().invert(),nar})};d('j4');d('j5',n.j5);d('j6',n.j6);if(this.kolNar)d(this.kolNar,n.ch,true)}
    this.punkty=[];this.kab.forEach((k,i)=>{if(!k.p)k.p=new Przewod(k);
      const E=k.pe.clone().applyMatrix4(M),De=k.de.clone().normalize().transformDirection(M),P=k.p.licz(E,De,cz,this.pola,this.kab.slice(0,i).map(o=>o.p));
      this.punkty.push({P,r:k.r});const t=this.tubes[i];t.geometry.dispose();t.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),60,k.r,10);
      const w=this.konc[i];w.position.copy(E);w.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),De);w.scale.set(k.r/.009,k.r/.009,1)});
  }
}
