import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {GroundedSkybox} from 'three/examples/jsm/objects/GroundedSkybox.js';
import {TexturePass} from 'three/examples/jsm/postprocessing/TexturePass.js';
import {Robot} from './robot.js';
import {Pola} from './przewod.js';
import {Ziemia,GLSL,PATCH,D,rnd,reseed} from './ziemia.js';
export const Q=new URLSearchParams(location.search),OFF=Q.has('off');
// J: 1 = telefon, 2 = komputer
export const TEL=matchMedia('(pointer:coarse)').matches||Q.get('j')==='1',J=TEL?1:2;const AO=J===2;
export const V=(...a)=>new THREE.Vector3(...a);
export const r=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:OFF});document.body.prepend(r.domElement);
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.NoToneMapping;
export const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.08,120);cam.up.set(0,0,1);
export const AZ=118*Math.PI/180,RR=1.70,PL=V(Math.cos(AZ)*RR,Math.sin(AZ)*RR,0),eA=V(Math.cos(AZ),Math.sin(AZ),0),eS=V(-Math.sin(AZ),Math.cos(AZ),0);
export const swiat=(a,s,z=0)=>PL.clone().addScaledVector(eA,a).addScaledVector(eS,s).setZ(z);
export const SD=V(-.73,.372,.574).normalize();
const sun=new THREE.DirectionalLight(new THREE.Color(1,.93,.83),5.6),cel=swiat(-.18,.05);sun.position.copy(cel).addScaledVector(SD,7);sun.target.position.copy(cel);sc.add(sun,sun.target);
sun.castShadow=true;{const c=sun.shadow.camera;c.left=c.bottom=-1.45;c.right=c.top=1.45;c.near=1;c.far=14;const m=J===2?4096:3072;sun.shadow.mapSize.set(m,m);sun.shadow.bias=-.0003;sun.shadow.normalBias=.0016;sun.shadow.radius=1.8}
const stan=document.getElementById('stan'),mgr=new THREE.LoadingManager();mgr.onProgress=(u,a,b)=>{if(stan.isConnected)stan.textContent='Wczytuję pole gry, '+Math.round(100*a/Math.max(b,12))+' %'};
const gl=new GLTFLoader(mgr),tl=new THREE.TextureLoader(mgr),A='a/';
gl.register(p=>{p.textureLoader=new THREE.TextureLoader(mgr);return {name:'obrazki'}}); // obrazki z GLB przez <img>
const tex=async(n,s)=>{const t=await tl.loadAsync(A+n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(s)t.colorSpace=THREE.SRGBColorSpace;return t};
const [rob,mak,tra,kam,kosz,hdr,info,kolizje,zB,zD,zN,zR,nie,tB,tN,tT,tZ,tM]=await Promise.all([gl.loadAsync(A+'robot7.glb'),gl.loadAsync(A+'maki.glb'),gl.loadAsync(A+'trawa.glb'),gl.loadAsync(A+'kamyki.glb'),gl.loadAsync(A+'kosz.glb'),new RGBELoader(mgr).loadAsync(A+'swiatlo.hdr'),fetch(A+'info.json').then(x=>x.json()),fetch(A+'kolizje.json').then(x=>x.json()),tex('ziemia_BaseColor.jpg',1),tex('ziemia_Displacement.jpg'),tex('ziemia_Normal.jpg'),tex('ziemia_Roughness.jpg'),tex('niebo.jpg',1),tex('trawnik_BaseColor.jpg',1),tex('trawnik_Normal.jpg'),tex('trawa.webp',1),tex('ziolo.webp',1),tex('murawa.webp',1)]);
export {mak,zB,zN};
hdr.mapping=THREE.EquirectangularReflectionMapping;sc.environment=hdr;sc.environmentIntensity=.95;
// niebo i laka ze zdjecia sferycznego, rzutowane na podloze; slonce ze zdjecia stoi tam, gdzie lampa
const OB=(153+36.1)*Math.PI/180,MO=new THREE.Matrix4().makeRotationZ(OB).multiply(new THREE.Matrix4().makeRotationX(Math.PI/2));sc.environmentRotation.setFromRotationMatrix(MO);
{nie.wrapT=THREE.ClampToEdgeWrapping;nie.anisotropy=8;const g=new GroundedSkybox(nie,1.75,48,96);g.material.color.setScalar(2.2*1.0);g.rotation.setFromRotationMatrix(MO);g.position.set(0,0,1.75-.012);g.renderOrder=-5;g.frustumCulled=false;sc.add(g)}
export const robot=new Robot(rob.scene,info);robot.pola=new Pola(kolizje);robot.kolNar='szczeki';sc.add(rob.scene);
reseed(11);export const Z=new Ziemia(zD.image,PL,AZ);
function matZiemi(pole){const m=new THREE.MeshStandardMaterial({map:zB,normalMap:zN,roughnessMap:zR,roughness:1,normalScale:new THREE.Vector2(1.05,1.05),transparent:!pole});
 m.customProgramCacheKey=()=>pole?'pole':'laka';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,Z.u,{uT:{value:tB}});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec2 vL;varying float vH,vM;${pole?GLSL:''}`);
  if(pole)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vL=position.xy;float e=.0018,mm;float h0=wysM(vL,mm),hx=wys(vL+vec2(e,0.)),hy=wys(vL+vec2(0.,e));vH=h0;vM=mm;vec3 objectNormal=normalize(vec3(h0-hx,h0-hy,e));vec3 objectTangent=vec3(1.,0.,0.);').replace('#include <begin_vertex>','vec3 transformed=vec3(position.xy,vH);');
  else s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vL=position.xy;vH=0.;vM=0.;vec3 transformed=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vL;varying float vH,vM;uniform sampler2D uT;float sz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.55);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}')
   .replace('#include <map_fragment>',`${pole?'':`if(max(abs(vL.x),abs(vL.y))<${(PATCH/2-.012).toFixed(3)})discard;`}
    vec2 uv3=vMapUv+vH*vec2(.5,.42);vec3 kol=texture2D(map,vMapUv).rgb;vec3 drob=mix(texture2D(map,uv3*2.6+.31).rgb,texture2D(map,uv3*6.+.7).rgb,.35);
    float du=sz(vL*1.6)*.6+sz(vL*5.1)*.4;kol=mix(vec3(dot(kol,vec3(.3,.6,.1))),kol,.80)*vec3(1.16,1.18,1.22)*(.82+.36*du);
    drob=mix(vec3(dot(drob,vec3(.3,.6,.1))),drob,.84);vec3 swieza=drob*vec3(.66,.64,.62)*mix(.50,1.12,smoothstep(-.014,.016,vH));
    float bl=max(abs(vL.x),abs(vL.y)),dal=smoothstep(.78,1.45,bl+(du-.5)*.75);vec3 tr=texture2D(uT,vMapUv*1.37+.2).rgb;tr=mix(tr,texture2D(uT,vMapUv*.61).rgb,.45);
    kol=mix(kol,tr*vec3(1.02,1.08,.95),dal);diffuseColor.rgb=mix(kol,swieza,smoothstep(.15,.85,vM));
    ${pole?'':'diffuseColor.a=1.-smoothstep(5.5,12.5,length(vL)+(du-.5)*4.);'}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(texture2D(roughnessMap,vRoughnessMapUv).g,.96,vM);')
};
 return m}
{const n=J===2?560:390,g=new THREE.PlaneGeometry(PATCH,PATCH,n,n),fix=g=>{const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++){const w=swiat(p.getX(i),p.getY(i));u.setXY(i,w.x*.5,w.y*.5)}};fix(g);
 const m=new THREE.Mesh(g,matZiemi(true));m.position.copy(PL);m.rotation.z=AZ;m.receiveShadow=m.castShadow=true;m.frustumCulled=false;
 m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.customDepthMaterial.onBeforeCompile=s=>{Object.assign(s.uniforms,Z.u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+GLSL).replace('#include <begin_vertex>','vec3 transformed=vec3(position.xy,wys(position.xy)-.002);')};sc.add(m);
 const g2=new THREE.PlaneGeometry(30,30);fix(g2);const f=new THREE.Mesh(g2,matZiemi(false));f.position.copy(PL);f.rotation.z=AZ;f.receiveShadow=true;f.renderOrder=-4;sc.add(f)}
// ---------- kosz ----------
export const KA=AZ+54*Math.PI/180,KR=1.50,KP=V(Math.cos(KA)*KR,Math.sin(KA)*KR,0);
{const g=new THREE.Group();kosz.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});kosz.scene.traverse(o=>{if(o.isMesh&&/Ziemia/.test(o.material.name)){const m=o.material;m.map=zB.clone();m.normalMap=zN.clone();for(const t of[m.map,m.normalMap]){t.repeat.set(.24,.24);t.needsUpdate=true}m.normalScale.set(1.6,1.6);m.roughnessMap=null;m.metalnessMap=null;m.metalness=0;m.roughness=.96;m.color.setRGB(1.1,1.05,1.)}});for(const o of[...kosz.scene.children]){o.position.set(0,0,0);g.add(o)}g.position.copy(KP).setZ(-.006);sc.add(g)}
// ---------- trawa ----------
export const wT={value:0};
// prawdziwe kepki (Poly Haven, CC0). Gesto przy planszy i robocie, dalej rzadziej, za nimi laka ze zdjecia
reseed(23);{const G={};tra.scene.traverse(o=>{if(o.isMesh)G[o.name]=o.geometry});
 const ROD=[['T0',.15,0],['T1',.15,0],['T2',.04,0],['T3',.08,0],['T4',.08,0],['T5',.22,0],['T6',.25,0],['Z0',.018,1],['Z1',.012,1]],L=ROD.map(()=>[]);
 const N1=J===2?2100:560;let n=0;
 const wolne=(a,s,w,r)=>!(Math.max(Math.abs(a),Math.abs(s))<.80+r||Math.max(Math.abs(w.x),Math.abs(w.y))<.47+r*.5||Math.hypot(w.x-KP.x,w.y-KP.y)<.30+r*.5);
 for(let i=0;i<N1*9&&n<N1;i++){const R=.8+Math.pow(rnd(),1.45)*(J===2?7.5:6.2),f=rnd()*6.283,a=Math.cos(f)*R,s=Math.sin(f)*R,w=swiat(a,s),bl=Math.max(Math.abs(a),Math.abs(s));
  const kepy=Math.sin(w.x*2.7+1.3)*Math.sin(w.y*3.1+.4)+.6*Math.sin(w.x*7.3)*Math.sin(w.y*6.1);if(rnd()>.70+.5*kepy+(R>3?.2:0))continue;
  let q=rnd(),k=0;while(q>ROD[k][1]&&k<ROD.length-1){q-=ROD[k][1];k++}
  const przod=a>.6&&Math.abs(s)<1.6;if(przod&&(k===3||k===4))k=1;
  const sk=(bl<1.0?.70:bl<1.5?1.05:1.5)*(przod?.75:1)*(.75+rnd()*.55);if(!wolne(a,s,w,(k===3||k===4)?.03:.09*sk))continue;
  L[k].push([w.x,w.y,sk,rnd()*6.283,rnd(),rnd()]);n++}
 for(const t of[tT,tZ,tM]){t.flipY=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true}
 const mt=[tT,tZ,tM].map(t=>{t.generateMipmaps=true;const m=new THREE.MeshStandardMaterial({map:t,alphaTest:.30,side:THREE.DoubleSide,roughness:.72,metalness:0,envMapIntensity:.85});if(J===2)m.alphaToCoverage=true;
  const inj=s=>{s.uniforms.wT=wT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float wT;varying float vWy;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(mix(normal,vec3(0.,0.,1.),.50));').replace('#include <begin_vertex>','vec3 transformed=position;vWy=position.z;{vec3 b=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float wz=max(position.z,0.),w=wz*wz*.70;vec2 kw=vec2(1.,.35)*(.55+sin(wT*1.1+b.x*1.3+b.y*.9)*.6+.45*sin(wT*2.7+b.x*3.+position.x*24.+position.y*17.));kw+=.35*vec2(sin(wT*3.9+position.x*41.+b.y*5.),cos(wT*3.3+position.y*37.+b.x*5.));mat2 mo=mat2(normalize(instanceMatrix[0].xy),normalize(instanceMatrix[1].xy));transformed.xy+=w*(kw*mo);}')};
  m.onBeforeCompile=s=>{inj(s);s.uniforms.uSun={value:SD};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSun;varying float vWy;').replace('#include <map_fragment>','#include <map_fragment>\n{vec2 q=fwidth(vMapUv)*1024.;diffuseColor.a*=1.+clamp(log2(max(max(q.x,q.y),1.)),0.,4.)*.34;}diffuseColor.rgb*=mix(.38,1.12,smoothstep(0.,.09,vWy));').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=.3;').replace('#include <opaque_fragment>',`{vec3 ls=normalize((viewMatrix*vec4(uSun,0.)).xyz);float cien=1.;
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow ds=directionalLightShadows[0];cien=getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowIntensity,ds.shadowBias-.004,ds.shadowRadius,vDirectionalShadowCoord[0]);
   #endif
   outgoingLight+=diffuseColor.rgb*vec3(1.0,1.05,.55)*max(dot(-normal,ls),0.)*cien*.85;}\n#include <opaque_fragment>`)};m.inj=inj;return m});
 ROD.forEach((d,k)=>{if(!L[k].length)return;const g=G[d[0]],m=mt[d[2]],M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  for(const bli of[1,0]){const l=L[k].filter(p=>(Math.hypot(p[0]-PL.x,p[1]-PL.y)<2.1)===!!bli);if(!l.length)continue;const im=new THREE.InstancedMesh(g,m,l.length);
   l.forEach((p,i)=>{e.set((p[4]-.5)*.22,(p[5]-.5)*.22,p[3]);q.setFromEuler(e);M.compose(V(p[0],p[1],-.006),q,V(p[2],p[2],p[2]*(.85+p[4]*.35)));im.setMatrixAt(i,M);const su=p[5]>.84&&!d[2]?1:0;im.setColorAt(i,su?new THREE.Color(1.8,1.5,1.05):new THREE.Color(1.15+p[4]*.4,1.32+p[5]*.3,1.0+p[4]*.3))});
   im.receiveShadow=true;im.castShadow=!!bli;if(bli){im.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,alphaTest:.30,map:m.map,side:THREE.DoubleSide});im.customDepthMaterial.onBeforeCompile=m.inj}
   im.frustumCulled=false;sc.add(im)}});
 // murawa przy planszy: kepki z osobnych zdzbel, kazde ma korzen w ziemi i gnie sie samo
 const mz=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.75,envMapIntensity:.85});
 const injZ=s=>{s.uniforms.wT=wT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float wT;attribute vec3 aZ;varying float vT;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(mix(normal,vec3(0.,0.,1.),.42));').replace('#include <begin_vertex>',`vec3 transformed=position;vT=aZ.x;{vec3 b=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float f=aZ.y;vec2 kw=vec2(1.,.35)*(.5+.6*sin(wT*1.1+b.x*1.3+b.y*.9)+.5*sin(wT*2.5+f+b.x*3.));kw+=.5*vec2(sin(wT*3.7+f*3.),cos(wT*3.1+f*5.));mat2 mo=mat2(normalize(instanceMatrix[0].xy),normalize(instanceMatrix[1].xy));float w=aZ.x*aZ.x*aZ.z;transformed.xy+=w*(kw*mo);transformed.z-=w*.25*abs(kw.x);}`)};
 mz.onBeforeCompile=s=>{injZ(s);s.uniforms.uSun={value:SD};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSun;varying float vT;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=.3;reflectedLight.directSpecular*=.7;').replace('#include <opaque_fragment>',`{vec3 ls=normalize((viewMatrix*vec4(uSun,0.)).xyz);float cien=1.;
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow ds=directionalLightShadows[0];cien=getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowIntensity,ds.shadowBias-.004,ds.shadowRadius,vDirectionalShadowCoord[0]);
   #endif
   outgoingLight+=diffuseColor.rgb*vec3(1.0,1.05,.55)*max(dot(-normal,ls),0.)*cien*.95;}\n#include <opaque_fragment>`)};
 const mzD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});mzD.onBeforeCompile=injZ;
 const zdzbla=k=>{const P=[],N=[],C=[],Z_=[],I=[],n=J===2?84:46,sz=3,niska=k%4===3;for(let i=0;i<n;i++){const f=rnd()*6.283,rk=.15*Math.sqrt(rnd()),x0=Math.cos(f)*rk*1.25,y0=Math.sin(f)*rk,dl=(niska?.10:.13)+.20*Math.pow(rnd(),1.6),kier=f+(rnd()-.5)*2.4,cx=Math.cos(kier),cy=Math.sin(kier),gn=.25+.75*rnd()*(.6+rk*3),sk=(rnd()-.5)*1.2,wd=.0030+.0030*rnd(),su=rnd()<.13,jas=.6+.6*rnd(),tn=rnd(),fa=rnd()*6.283,b=P.length/3;
   for(let j=0;j<=sz;j++){const t=j/sz,r=dl*gn*(t*.45+.55*t*t),z=dl*(t-.42*gn*t*t)-.012,a=kier+sk*t,ux=-Math.sin(a),uy=Math.cos(a),w=wd*(1-t*t*.55)*(j===sz?0:1),K=su?[.26*jas,.19*jas,.085*jas]:[(.056+.046*t)*jas*(.8+.5*tn),(.084+.046*t)*jas,(.024+.012*tn)*jas],cie=.22+.78*S_(0,.55,t);
    for(const e of j===sz?[0]:[-1,1]){P.push(x0+cx*r+ux*w*e,y0+cy*r+uy*w*e,z);const nz=.45+.5*gn*t,m=Math.hypot(1-nz*.5,nz);N.push(-cx*(1-nz*.5)/m+ux*e*.35,-cy*(1-nz*.5)/m+uy*e*.35,nz/m);C.push(K[0]*cie,K[1]*cie,K[2]*cie);Z_.push(t,fa,dl*.11)}}
   for(let j=0;j<sz-1;j++){const q=b+2*j;I.push(q,q+1,q+3,q,q+3,q+2)}const q=b+2*(sz-1);I.push(q,q+1,q+2)}
  const g=new THREE.BufferGeometry();for(const[a,d]of[['position',P],['normal',N],['color',C],['aZ',Z_]])g.setAttribute(a,new THREE.Float32BufferAttribute(d,3));g.setIndex(I);return g};
 const S_=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 const kepy=(l,k)=>{const im=new THREE.InstancedMesh(zdzbla(k),mz,l.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),up=V(0,0,1);l.forEach((p,i)=>{q.setFromAxisAngle(up,p[3]);const s=p[2]*.95;M.compose(V(p[0],p[1],0),q,V(s,s,s*(.75+p[4]*.4)));im.setMatrixAt(i,M);im.setColorAt(i,p[5]>.90?new THREE.Color(1.7,1.35,.95):new THREE.Color(.95+p[4]*.40,1.0+p[5]*.25,.85+p[4]*.3))});im.customDepthMaterial=mzD;im.castShadow=im.receiveShadow=true;im.frustumCulled=false;sc.add(im)};
 // geste kepy z tekstury: trzy rozchylone plaszczyzny, tanie, tworza murawe
 {const RE=[0,1,2,3,4,5,6,7].map(k=>[(k%2)*.5+.004,(k%2)*.5+.496,(k>>1)*.25+.003,(k>>1)*.25+.243,.40]),N2=J===2?9500:4000;
 RE.forEach((R,k)=>{const P=[],U=[],N=[],I=[],w=R[4]/2,h=.195;for(let j=0;j<4;j++){const f=j*Math.PI/2+.3*j,c=Math.cos(f),n=Math.sin(f),o=.022,t=j<2?.030:.075,b=P.length/3;for(const[x,y]of[[-1,0],[1,0],[1,1],[-1,1]]){const q=o+y*t;P.push(c*w*x-n*q,n*w*x+c*q,y*h-.006);N.push(-n*.5,c*.5,.8);U.push(x<0?R[0]:R[1],y?R[2]:R[3])}I.push(b,b+1,b+2,b,b+2,b+3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
  const l=[[],[]];for(let i=0,m=0;i<N2*4&&m<N2/8;i++){const R0=.95+Math.pow(rnd(),1.25)*8,f=rnd()*6.283,a=Math.cos(f)*R0,s=Math.sin(f)*R0,W=swiat(a,s),bl=Math.max(Math.abs(a),Math.abs(s));const kp=Math.sin(W.x*2.7+1.3)*Math.sin(W.y*3.1+.4)+.6*Math.sin(W.x*7.3)*Math.sin(W.y*6.1);if(rnd()>.55+.6*kp+Math.min(.5,(bl-1.05)*.45))continue;const sk=(bl<1.3?.40:bl<1.8?.58:.85)*(.7+rnd()*.6);if(!wolne(a,s,W,.13*sk))continue;l[Math.hypot(W.x-PL.x,W.y-PL.y)<2.35?1:0].push([W.x,W.y,sk,rnd()*6.283,rnd(),rnd()]);m++}
  if(l[1].length)kepy(l[1],k);l[1]=[];
  l.forEach((l,bli)=>{if(!l.length)return;const im=new THREE.InstancedMesh(g,mt[2],l.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();l.forEach((p,i)=>{e.set((p[4]-.5)*.3,(p[5]-.5)*.3,p[3]);q.setFromEuler(e);M.compose(V(p[0],p[1],-.004),q,V(p[2],p[2],p[2]*(.8+p[4]*.4)));im.setMatrixAt(i,M);im.setColorAt(i,p[5]>.90?new THREE.Color(1.9,1.6,1.15):new THREE.Color(1.20+p[4]*.45,1.22+p[5]*.30,1.02+p[4]*.3))});im.receiveShadow=true;im.castShadow=!!bli;if(bli){im.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,alphaTest:.30,map:tM,side:THREE.DoubleSide});im.customDepthMaterial.onBeforeCompile=mt[2].inj}im.frustumCulled=false;sc.add(im)})})}}
// ---------- kamyki i galazki ----------
{const ks=[];kam.scene.traverse(o=>o.isMesh&&ks.push(o));reseed(77);ks.forEach((o,k)=>{const n=J===2?70:46,im=new THREE.InstancedMesh(o.geometry,o.material,n),M=new THREE.Matrix4(),q=new THREE.Quaternion();o.material.color.setRGB(.62,.62,.62);let i=0,g=0;
 while(i<n&&g++<6000){const a=(rnd()-.5)*2.5,s=(rnd()-.5)*2.5,rw=Math.min(Math.abs(Math.abs(a)-D/2),Math.abs(Math.abs(s)-D/2));if(Math.max(Math.abs(a),Math.abs(s))<.68&&(rw<.085||rnd()<.80))continue;const w=swiat(a,s);if(Math.max(Math.abs(w.x),Math.abs(w.y))<.5)continue;const c=.05+Math.pow(rnd(),3.2)*.36;q.setFromEuler(new THREE.Euler(rnd()*6,rnd()*6,rnd()*6));M.compose(w.setZ(Z.hp(a,s)+.012*c),q,V(c,c,c));im.setColorAt(i,new THREE.Color().setHSL(.08+.04*rnd(),.10,.45+.4*rnd()));im.setMatrixAt(i++,M)}im.count=i;im.castShadow=im.receiveShadow=true;im.frustumCulled=false;sc.add(im)})}
// ---------- obraz ----------
let comp,RT;export let KL;export let DF;export const jak={PR:OFF?1:Math.min(devicePixelRatio,J===2?1.75:1.5)};
export function wym(){if(RT){RT.dispose();RT.depthTexture.dispose();comp.dispose()}const w=OFF?+(Q.get('w')||540):innerWidth,h=OFF?+(Q.get('h')||960):innerHeight;r.setPixelRatio(jak.PR);r.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();const pr=r.getPixelRatio(),W=Math.round(w*pr),H=Math.round(h*pr);
 RT=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});
 comp=new EffectComposer(r,new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType}));comp.setPixelRatio(1);comp.setSize(W,H);comp.addPass(new TexturePass(RT.texture));
 if(AO){const g=new GTAOPass(sc,cam,W,H);g.setGBuffer(RT.depthTexture,undefined);g.updateGtaoMaterial({radius:.06,distanceExponent:1.3,thickness:.6,scale:1.2,samples:12,distanceFallOff:1,screenSpaceRadius:false});g.blendIntensity=.9;comp.addPass(g)}
 const K=J===2?32:18;DF=new ShaderPass({uniforms:{tDiffuse:{value:null},tD:{value:RT.depthTexture},n:{value:cam.near},f:{value:cam.far},F:{value:1.3},moc:{value:0},R:{value:H*.0125},px:{value:new THREE.Vector2(1/W,1/H)}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse,tD;uniform float n,f,F,R,moc;uniform vec2 px;
  float z(vec2 p){float d=texture2D(tD,p).x;return n*f/(f-d*(f-n));}
  float coc(float d){float c=(d-F)/d;c=sign(c)*max(abs(c)-.075,0.);return clamp(c*1.45,-1.,1.)*moc;}
  void main(){vec3 s=texture2D(tDiffuse,u).rgb;if(moc>.02){float d0=z(u),c0=coc(d0),w=1.;float rot=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*6.283;
   for(int i=0;i<${K};i++){float k=(float(i)+.5)/${K}.,a=float(i)*2.39996+rot,r=sqrt(k)*R;vec2 q=u+vec2(cos(a),sin(a))*r*px;float dz=z(q),c=coc(dz),zas=abs(c)*R;if(dz>d0+.02)zas=min(zas,abs(c0)*R);float m=smoothstep(r-1.,r+1.,zas);s+=texture2D(tDiffuse,q).rgb*m;w+=m;}s/=w;}
   gl_FragColor=vec4(s,1.);}`});comp.addPass(DF);
 // kolor z filmu (wersja 2): cieple slonce, glebsze niebo, mgielka w glab, krzywa filmowa, winieta, ziarno
 KL=new ShaderPass({uniforms:{tDiffuse:{value:null},tD:{value:RT.depthTexture},n:{value:cam.near},f:{value:cam.far},px:{value:new THREE.Vector2(1/W,1/H)},t:{value:0},sl:{value:new THREE.Vector2(1.15,.8)}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse,tD;uniform float n,f,t;uniform vec2 px,sl;
  float Y(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
  float S(float x,float a,float b){return smoothstep(a,b,x);}
  float los(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec3 agx(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;v=clamp((log2(max(v,1e-6))+12.47393)/16.5,0.,1.);vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
   float l=Y(v);v=max(v,0.);v=pow(v,vec3(1.22));l=Y(v);v=l+(v-l)*1.30;return max(mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v,0.);}
  void main(){vec2 v=(u-.5)*2.;float d=texture2D(tD,u).x,z=n*f/(f-d*(f-n)),nb=step(.99999,d);
   vec3 c=max(vec3(texture2D(tDiffuse,.5+(u-.5)*.9990).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,.5+(u-.5)*1.0010).b),0.)*EKSP;float L=Y(c);
   c*=mix(vec3(.99,1.,1.02),vec3(1.02,1.,.965),S(L,.03,.55));
   float ku=exp(-pow(length(vec2(u.x-sl.x,(u.y-sl.y)*1.5))/.9,2.));c+=ku*vec3(.022,.017,.010);
   vec3 x=agx(c);x*=1.-.19*S(length(v*vec2(.74,.86)),.40,1.2);
   float l=Y(x);x+=(los(gl_FragCoord.xy+fract(t*7.13)*311.)-.5)*.034*(1.-.7*S(l,.55,1.))*(.45+.55*S(l,.02,.25));
   gl_FragColor=vec4(clamp(x,0.,1.),1.);}`.replace('EKSP',(+(Q.get('e')||(J===2?1.95:1.78))).toFixed(3))});comp.addPass(KL)}
wym();addEventListener('resize',wym);
export const pokaz=()=>{r.setRenderTarget(RT);r.render(sc,cam);r.setRenderTarget(null);KL.uniforms.t.value=wT.value;comp.render()};
