import * as THREE from 'three';
// Pole gry: gleba bazowa + 9 jednakowych gniazd (dolek i dwa kopczyki). Wspolrzedne planszy: a = od robota, s = w bok.
export const PATCH=1.56,NB=640,D=.42,CELL=.34,NC=224,KR0=.60,BA=.095;
let seed=7;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};export const reseed=s=>seed=s;
export const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const P=new Uint8Array(512);for(let i=0;i<256;i++)P[i]=i;for(let i=255;i>0;i--){const j=Math.floor(rnd()*(i+1));[P[i],P[j]]=[P[j],P[i]]}for(let i=0;i<256;i++)P[i+256]=P[i];
const vn=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),f=x-xi,g=y-yi,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>P[P[a&255]+(b&255)]/255;return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v};
const fbm=(x,y,o)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(x,y);t+=a;a*=.55;x=x*2.03+17.1;y=y*2.03+9.7}return s/t};
const wor=(x,y)=>{let m=9;const xi=Math.floor(x),yi=Math.floor(y);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=P[P[(xi+i)&255]+((yi+j)&255)],b=P[a+37],dx=xi+i+a/255-x,dy=yi+j+b/255-y;m=Math.min(m,dx*dx+dy*dy)}return Math.sqrt(m)};
// siatka wyryta w ziemi: cztery bruzdy z usypanymi brzegami. BA: przesuniecie rosliny w polu ku graczowi
export class Ziemia{
  constructor(img,PL,AZ){
    this.PL=PL;this.AZ=AZ;const cA=Math.cos(AZ),sA=Math.sin(AZ);this.cA=cA;this.sA=sA;
    const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,512,512);const px=g.getImageData(0,0,512,512).data;
    const T=(x,y)=>{const u=((x%1)+1)%1*511,v=(1-((y%1)+1)%1)*511,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,q=(m,n)=>px[4*(Math.min(511,n)*512+Math.min(511,m))]/255;return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b};
    let SR=0;for(let i=0;i<4096;i++)SR+=px[4*(i*64+7)]/255/4096;const wob=[0,1,2,3].map(k=>Float32Array.from({length:NB},(_,i)=>(fbm(i/NB*7+k*31,k*17+3,3)-.5)*.034));
    const B=this.B=new Float32Array(NB*NB*4);for(let j=0;j<NB;j++)for(let i=0;i<NB;i++){const a=(i/(NB-1)-.5)*PATCH,s=(j/(NB-1)-.5)*PATCH,e=1-ss(.64,.76,Math.max(Math.abs(a),Math.abs(s)));
      let h=(T((PL.x+cA*a-sA*s)*.5,(PL.y+sA*a+cA*s)*.5)-SR)*.050*e,row=0,wal=0,ms=0;
      for(let k=0;k<4;k++){const wz=k<2,q=k&1?1:-1,x=wz?s:a,t=wz?a:s,d0=x-q*D/2-wob[k][wz?i:j];if(Math.abs(d0)>.11||Math.abs(t)>KR0+.1)continue;
        const n=fbm(a*30+k*9,s*30,3)-.5,d=Math.hypot(d0,Math.max(0,Math.abs(t)-KR0))+n*.016;row=Math.max(row,1-ss(.004,.031,d));wal=Math.max(wal,Math.exp(-(((d-.043)/.0135)**2))*(.55+1.1*fbm(a*22+40,s*22+k*5,3))*(d0>0?1:.8));ms=Math.max(ms,1-ss(.052,.080,d+n*.02))}
      if(ms>0){const cl=(1-wor(a*58+90,s*58+90))*.0060+(1-wor(a*130+9,s*130+30))*.0030+(fbm(a*240+9,s*240,2)-.5)*.004;h=h*(1-ms*.7)+ms*(cl*(1-.45*row)-.002)-.033*row+.0125*wal*(1-row)}
      const o=4*(j*NB+i);B[o]=h;B[o+1]=ms}
    const d=this.d=new Float32Array(NC*NC*4);
    for(let j=0;j<NC;j++)for(let i=0;i<NC;i++){const la=(i/(NC-1)-.5)*CELL,ls=(j/(NC-1)-.5)*CELL,r=Math.hypot(la,ls),w=fbm(la*17+40,ls*17+40,3)-.5,rr=r+w*.050,m=1-ss(.062,.104,rr);
      const cl=(1-wor(la*62+90,ls*62+90))*.0070+(1-wor(la*140+9,ls*140+30))*.0034+(fbm(la*260+9,ls*260,3)-.5)*.004,k=4*(j*NC+i);
      d[k]=m*(cl+.0135*Math.exp(-((rr/.052)**2))+.006*Math.exp(-(((rr-.050)/.016)**2)));d[k+1]=m;d[k+2]=w}
    const H=THREE.DataUtils.toHalfFloat,tx=(q,n)=>{const t=new THREE.DataTexture(Uint16Array.from(q,H),n,n,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};
    this.g=[];for(let i=0;i<9;i++){const a=(Math.floor(i/3)-1)*D+BA,s=(i%3-1)*D,x=PL.x+cA*a-sA*s,y=PL.y+sA*a+cA*s,az=Math.atan2(y,x),f=i*2.4;this.g.push({i,a,s,x,y,az,c:Math.cos(f),n:Math.sin(f),eA:[Math.cos(az),Math.sin(az)],eS:[-Math.sin(az),Math.cos(az)]})}
    this.u={uBz:{value:tx(B,NB)},uGn:{value:tx(d,NC)},uC:{value:this.g.map(q=>new THREE.Vector2(q.c,q.n))},uS:{value:this.g.map(()=>new THREE.Vector2())}}}
  plansza(x,y){const dx=x-this.PL.x,dy=y-this.PL.y;return [dx*this.cA+dy*this.sA,-dx*this.sA+dy*this.cA]}
  h(x,y){const [a,s]=this.plansza(x,y);return this.hp(a,s)}
  hp(a,s){const L=(d,n,o,u,v)=>{u=Math.min(n-1.001,Math.max(0,u*(n-1)));v=Math.min(n-1.001,Math.max(0,v*(n-1)));const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,q=(m,k)=>d[4*(k*n+m)+o];return (q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g};
    const bz=L(this.B,NB,0,a/PATCH+.5,s/PATCH+.5),k=x=>Math.min(1,Math.max(-1,Math.round(x/D))),q=this.g[(k(a-BA)+1)*3+k(s)+1],S=this.u.uS.value[q.i];if(S.x<=0)return bz;
    const da=a-q.a,ds=s-q.s;if(Math.hypot(da,ds)>.15)return bz;return bz+S.x*L(this.d,NC,0,(da*q.c+ds*q.n)/CELL+.5,(-da*q.n+ds*q.c)/CELL+.5)}
}
const F=x=>x.toFixed(6);
export const GLSL=`
uniform highp sampler2D uBz,uGn;uniform vec2 uC[9],uS[9];
float wysM(vec2 l,out float m){vec4 b=texture2D(uBz,l/${F(PATCH)}*${F((NB-1)/NB)}+.5);m=b.g;vec2 p=l-vec2(${F(BA)},0.),ix=clamp(floor(p/${F(D)}+.5),-1.,1.),d=p-ix*${F(D)};if(dot(d,d)>.0225)return b.r;
 int k=int(ix.x+1.)*3+int(ix.y+1.);float S=uS[k].x;if(S<=0.)return b.r;vec2 C=uC[k];vec4 s=texture2D(uGn,vec2(d.x*C.x+d.y*C.y,-d.x*C.y+d.y*C.x)/${F(CELL)}*${F((NC-1)/NC)}+.5);
 m=max(m,s.g*clamp(S*1.6,0.,1.));return b.r+S*s.r;}
float wys(vec2 l){float m;return wysM(l,m);}`;
