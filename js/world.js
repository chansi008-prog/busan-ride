// 실제 지도로 만든 세상: 땅, 바다, 하늘, 건물, 도로, 다리. 좌표는 x=동쪽, y=높이, z=남쪽(m).
import {T,V,C,cl,mix,ss,hsh,noi,phone,tex,std,M4,Q,E,box} from './base.js';

export const MODE={
day:{n:'한낮',top:'#1e74cf',hor:'#bfe4f5',sunC:'#fff3d4',cl:'#ffffff',sun:[.55,.62,.4],i:3.2,lc:'#fff3dc',hs:'#cfe6ff',hg:'#a3a39a',hi:1.7,deep:'#07588a',shal:'#1f7f92',night:0,fog:'#bcdcec',win:0,lamp:0,ex:.92},
sunset:{n:'노을',top:'#3f6fae',hor:'#ffb07a',sunC:'#ffcf8a',cl:'#ffd9c2',sun:[-.8,.13,.42],i:3.3,lc:'#ffc48a',hs:'#a9bfe8',hg:'#b98a6c',hi:1.6,deep:'#0d4763',shal:'#3a9a92',night:.12,fog:'#eab08c',win:.3,lamp:.45,ex:.98},
dusk:{n:'해 질 녘',top:'#0f2159',hor:'#8089b6',sunC:'#c98a78',cl:'#525e90',sun:[-.86,.05,.36],i:.8,lc:'#ffd2b8',hs:'#a3aed2',hg:'#6b625e',hi:1.7,deep:'#0b1c44',shal:'#25507a',night:.6,fog:'#66709b',win:.85,lamp:1,ex:1.05},
night:{n:'밤',top:'#040a20',hor:'#1c3260',sunC:'#a9c1ff',cl:'#24365f',sun:[-.45,.34,.8],i:.6,lc:'#9db8ff',hs:'#4763a8',hg:'#1c2338',hi:.95,deep:'#04142b',shal:'#0c3548',night:1,fog:'#14244a',win:1.15,lamp:1.2,ex:1.12}};

export const U={top:{value:C(0)},hor:{value:C(0)},sunC:{value:C(0)},sun:{value:V()},cl:{value:C(0)},night:{value:0},t:{value:0},deep:{value:C(0)},shal:{value:C(0)},hm:{value:null},win:{value:0},lamp:{value:0},led:{value:C('#7fb0ff')}};
const GL=`uniform vec3 top,hor,sunC,sun,cl;uniform float night,t;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));float s=max(dot(d,sun),0.);return c+sunC*(pow(s,7.)*.22+pow(s,48.)*.4);}`;

// 이어 붙여도 티가 안 나는 질감 한 장: R 얼룩과 알갱이, G 나무숲, B 세로로 흐른 물때
const DT=(()=>{const n=512,d=new Uint8Array(n*n*4),rn=(x,y,q)=>hsh(((x%q)+q)%q+q*1.7,((y%q)+q)%q+q*.3),tn=(x,y,q)=>{const i=Math.floor(x),j=Math.floor(y),u=ss(0,1,x-i),v=ss(0,1,y-j);return mix(mix(rn(i,j,q),rn(i+1,j,q),u),mix(rn(i,j+1,q),rn(i+1,j+1,q),u),v)},Q=26;
for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n,o=(y*n+x)*4;let a=tn(u*6,v*6,6)*.3+tn(u*17,v*17,17)*.25+tn(u*53,v*53,53)*.2+tn(u*170,v*170,170)*.25;a=cl(.5+(a-.5)*1.7);
const cx=u*Q,cy=v*Q,ci=Math.floor(cx),cj=Math.floor(cy);let m=9,br=0,lx=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const px=ci+i+.15+.7*rn(ci+i,cj+j,Q),py=cj+j+.15+.7*rn(cj+j,ci+i,Q),dx=cx-px,dy=cy-py,e=(dx*dx+dy*dy)*(1+.5*rn(ci+i+3,cj+j,Q));if(e<m){m=e;br=rn(ci+i,cj+j+5,Q);lx=dx+dy}}
const g=cl((1-m*1.25)*(.62+.4*br)+lx*.22+(tn(u*120,v*120,120)-.5)*.3),b=cl(.5+(tn(u*64,v*3,64)*.5+tn(u*150,v*7,150)*.3+tn(u*9,v*2,9)*.2-.5)*1.6);d[o]=a*255;d[o+1]=g*255;d[o+2]=b*255;d[o+3]=255}
const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return{value:t}})();
const detail=(m,code)=>{const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{old&&old.call(m,s,r);s.uniforms.dt=DT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 dP,dN;').replace('#include <project_vertex>',`#include <project_vertex>
{vec4 q=vec4(transformed,1.);vec3 k=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;k=mat3(instanceMatrix)*k;
#endif
dP=(modelMatrix*q).xyz;dN=mat3(modelMatrix)*k;}`);
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 dP,dN;uniform sampler2D dt;vec2 side(vec3 p,vec3 n){n=abs(n);return n.y>max(n.x,n.z)?p.xz:n.x>n.z?p.zy:p.xy;}`).replace('#include <color_fragment>','#include <color_fragment>\n{'+code+'}')};m.customProgramCacheKey=()=>code;return m};
const D_LAND=`vec3 c=diffuseColor.rgb,n=normalize(dN);float gr=smoothstep(.0,.035,c.g-max(c.r,c.b)*1.02),dk=1.-smoothstep(.1,.2,c.g),r1=texture2D(dt,dP.xz/11.).r,r2=texture2D(dt,dP.xz/67.+.3).r,r3=texture2D(dt,dP.xz/410.).r,wo=texture2D(dt,dP.xz/125.).g,wo2=texture2D(dt,dP.zx/310.+.2).g;
float base=1.+(r1-.5)*.55+(r2-.5)*.5+(r3-.5)*.45;vec3 f=c*(.42+1.15*wo)*(.75+.5*wo2);f=mix(f,f*vec3(1.2,1.06,.7),smoothstep(.5,.75,r3));
c=mix(c*base,f*(.8+.4*r2),gr*max(dk,.55));float st=texture2D(dt,vec2(dP.x+dP.z,dP.y*2.6)/37.).b,rk=smoothstep(.8,.62,n.y);c=mix(c,vec3(.27,.245,.215)*(.45+1.1*st)*(.7+.6*r1),rk*.8);diffuseColor.rgb=c;`;
const D_CON=`vec2 q=side(dP,normalize(dN));float a=texture2D(dt,q/3.1).r,b=texture2D(dt,q/19.+.4).r,st=texture2D(dt,vec2(q.x/9.,q.y/11.)).b,v=1.-step(.7,abs(normalize(dN).y));diffuseColor.rgb*=(.8+.4*a)*(.72+.56*b)*mix(1.,.62+.62*st,v);`;
const D_ROAD=`float a=texture2D(dt,dP.xz/2.3).r,b=texture2D(dt,dP.xz/31.).r,c=texture2D(dt,dP.xz/170.+.6).r;diffuseColor.rgb*=(.72+.56*a)*(.7+.6*b)*(.8+.4*c);`;

export async function buildWorld(sc0,ren,say,dir='stage1'){
const sc=new T.Group();sc0.add(sc);
const get=async(f,k)=>{const r=await fetch(dir+'/'+f);if(!r.ok)throw Error(f);return r[k]()};
say('지도를 불러오는 중이에요');
const [W,CH,hb,cb,fb]=await Promise.all([get('world.json','json'),get('chunks.json','json'),get('height.bin','arrayBuffer'),get('coast.bin','arrayBuffer'),get('far.bin','arrayBuffer')]);
const H=new Int16Array(hb),D=new Int8Array(cb),G=W.g,GN=W.cs*W.cx/G+1,GM=W.cs*W.cy/G+1,RV=!!W.reed,X0=W.x0,N0=W.n0,CS=W.cs;
const gAt=(x,z)=>{const u=cl((x-X0)/G,0,GN-1.001),v=cl((-z-N0)/G,0,GM-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*GN+i;return(mix(mix(H[o],H[o+1],a),mix(H[o+GN],H[o+GN+1],a),b))/10};
const coast=(x,z)=>{const i=Math.round((x-X0)/G),j=Math.round((-z-N0)/G);return i<0||j<0||i>=GN||j>=GM?-50:D[j*GN+i]/2.5};
const inst=(g,m,list,o={})=>{if(!list.length)return new T.Group();const q=new T.InstancedMesh(g,m,list.length);list.forEach((a,i)=>{if(a.q)Q.copy(a.q);else Q.setFromEuler(E.set(0,a.ry||0,0));M4.compose(a.p,Q,a.s||V(1,1,1));q.setMatrixAt(i,M4);if(a.c)q.setColorAt(i,C(a.c))});q.castShadow=!!o.cast;q.receiveShadow=o.recv!==false;if(list.length)q.computeBoundingSphere();(o.to||sc).add(q);return q};
const UP=V(0,1,0),rod=(a,b,r,r2=r)=>{const d=b.clone().sub(a),l=d.length();return{p:a.clone().addScaledVector(d,.5),q:new T.Quaternion().setFromUnitVectors(UP,d.divideScalar(l)),s:V(r,l,r2)}};

// ---------- 땅 ----------
const noiseC=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<9000;i++){const v=Math.random()>.5?255:0;x.fillStyle=`rgba(${v},${v},${v},${Math.random()*.07})`;const s=1+Math.random()*3;x.fillRect(Math.random()*256,Math.random()*256,s,s)}return c})();
const AC={w:'#33502f',p:'#5f7f45',s:'#dcc79c',k:'#8b8378',t:'#5d8a5a',i:'#8f8f8d',d:'#a08f76',e:null,l:'#31566b',g:'#8d8455'};
function paint(key,i0,j0,px){const c=document.createElement('canvas');c.width=c.height=px;const x=c.getContext('2d'),k=px/CS,d=CH[key]||{a:[],r:[]};
const n=65,im=new ImageData(n,n),st=CS/(n-1)/G;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const gi=Math.min(GN-2,Math.round(i0+i*st)),gj=Math.min(GM-2,Math.round(j0+(n-1-j)*st)),o=gj*GN+gi,h=H[o]/10,sl=(Math.abs(H[o+1]-H[o])+Math.abs(H[o+GN]-H[o]))/10/G,f=cl(ss(.16,.4,sl)+ss(75,125,h)),q=noi(gi*.35,gj*.35),z=(j*n+i)*4,dm=D[o]/2.5;
const nn=N0+gj*G,gs=RV&&(dm<42||X0+gi*G<(W.gx?W.gx[cl(Math.round((nn-N0)/64),0,W.gx.length-1)]+24:-8520+Math.max(0,nn-1000)*.28)),br=gs?104+q*26:134,bg=gs?112+q*16:130,bb=gs?70+q*10:122;let r=mix(br,52+q*22,f),g=mix(bg,78+q*22,f),b=mix(bb,46+q*14,f);if(dm<3){r=RV?98:104;g=RV?92:102;b=RV?70:98}if(sl>.75){const e=ss(.75,1.2,sl);r=mix(r,118,e);g=mix(g,112,e);b=mix(b,102,e)}im.data[z]=r;im.data[z+1]=g;im.data[z+2]=b;im.data[z+3]=255}
const t=document.createElement('canvas');t.width=t.height=n;t.getContext('2d').putImageData(im,0,0);x.imageSmoothingQuality='high';x.drawImage(t,.5,.5,n-1,n-1,0,0,px,px);
const path=(a,s)=>{x.beginPath();for(let i=s;i<a.length;i+=2){const X=a[i]*.1*k,Y=px-a[i+1]*.1*k;i===s?x.moveTo(X,Y):x.lineTo(X,Y)}};
const O='eidpgwkstl';for(const a of[...d.a].sort((p,q)=>O.indexOf(p[0])-O.indexOf(q[0]))){if(!AC[a[0]])continue;path(a,1);x.globalAlpha=a[0]==='w'?.85:.95;x.fillStyle=AC[a[0]];x.fill()}x.globalAlpha=1;
x.lineCap=x.lineJoin='round';const ln=(w,s,dash)=>{x.lineWidth=Math.max(.7,w*k);x.strokeStyle=s;x.setLineDash((dash||[]).map(v=>v*k));x.stroke()};
for(const q of['f','s','m'])for(const e of[0,1])for(const r of d.r){if(r[0]!==q)continue;const w=r[1]/10;path(r,2);if(q==='f'){if(!e)ln(w,'#a79b8b')}else if(!e)ln(w+(q==='m'?5:1.4),q==='m'?'#a9a197':'#97928a');else{ln(w,q==='m'?'#4b4e55':'#66676a');if(px>=1024&&q==='m'){ln(w-.7,'#d8d6cd');ln(w-1.05,'#4b4e55');if(w>9){ln(w*.5,'#c9c8c2',[4,6]);ln(w*.5-.3,'#4b4e55')}x.lineCap='butt';ln(.5,'#d9a62e');x.lineCap='round'}}}
x.setLineDash([]);x.fillStyle=x.createPattern(noiseC,'repeat');x.fillRect(0,0,px,px);
const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
function terra(i0,j0,step,drop){const n=CS/G/step+1,p=[],nr=[],uv=[],ix=[],at=(i,j)=>H[cl(j,0,GM-1)*GN+cl(i,0,GN-1)]/10;
const put=(i,j,dy)=>{const a=cl(i,0,n-1),b=cl(j,0,n-1),gi=i0+a*step,gj=j0+b*step,h=at(gi,gj);p.push(X0+gi*G,h-drop-dy,-(N0+gj*G));const nx=(at(gi-1,gj)-at(gi+1,gj))/(2*G),nz=(at(gi,gj+1)-at(gi,gj-1))/(2*G),l=Math.hypot(nx,1,nz);nr.push(nx/l,1/l,nz/l);uv.push(a/(n-1),b/(n-1))};
const m=n+2;for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++)put(i,j,i<0||j<0||i===n||j===n?12:0);
for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const a=j*m+i;ix.push(a,a+1,a+m,a+1,a+m+1,a+m)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}

// ---------- 건물: 창문은 그림이 아니라 계산으로 그려서 가까이 봐도 또렷하다 ----------
const bM=new T.MeshLambertMaterial({vertexColors:true});
bM.onBeforeCompile=s=>{Object.assign(s.uniforms,{win:U.win,uh:U.hor,ut:U.top,dt:DT});
s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aw;varying vec4 vw;varying vec3 wp,wn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvw=aw;wp=position;wn=normal;');
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vw;varying vec3 wp,wn;uniform sampler2D dt;uniform float win;uniform vec3 uh,ut;vec3 litC=vec3(0.);float bh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}`)
.replace('#include <color_fragment>',`#include <color_fragment>
if(vw.y<0.){float a=texture2D(dt,wp.xz/5.).r,b=texture2D(dt,wp.xz/23.+.3).r;diffuseColor.rgb*=(.68+.64*a)*(.62+.76*b);}
if(vw.y>=0.){float ty=floor(vw.z+.5);
if(ty<3.5){vec2 g=vw.xy+vw.w*3.7;float a=texture2D(dt,g/3.7).r,b=texture2D(dt,g/21.).r,d=texture2D(dt,vec2(g.x/11.,g.y/16.)).b;diffuseColor.rgb*=(.8+.4*a)*(.74+.52*b)*(.66+.6*d);
if(ty<.5){vec3 k=diffuseColor.rgb;float red=smoothstep(.12,.3,(k.r-k.b)/max(k.r,.01)-.3);vec2 bq=vw.xy/vec2(.42,.15);bq.x+=.5*mod(floor(bq.y),2.);vec2 bf=abs(fract(bq)-.5),bw=fwidth(bq);float mo=max(smoothstep(.44-bw.x,.47,bf.x),smoothstep(.38-bw.y,.45,bf.y))*(1.-smoothstep(.25,.8,max(bw.x,bw.y)));diffuseColor.rgb*=1.-red*.0+red*(mo*.55-.12+.22*(bh(floor(bq))-.5)*(1.-smoothstep(.25,.8,bw.y)));}}vec2 c,w;float pr=.2;
if(ty<.5){c=vec2(3.1,2.9);w=vec2(.46,.44);}else if(ty<1.5){c=vec2(3.7,2.85);w=vec2(.8,.52);pr=.27;}else if(ty<2.5){c=vec2(2.4,3.6);w=vec2(.84,.6);pr=.3;}else if(ty<3.5){c=vec2(7.,5.);w=vec2(.5,.18);pr=.12;}else if(ty<4.5){c=vec2(1.6,3.25);w=vec2(.95,.9);pr=.2;}else if(ty<5.5){c=vec2(12.,2.6);w=vec2(0.);}else if(ty<6.5){c=vec2(3.4,3.25);w=vec2(.97,.66);pr=.26;}else if(ty<7.5){c=vec2(1.5,4.25);w=vec2(.975,.87);pr=.22;}else{c=vec2(1.3,1.3);w=vec2(0.);}
vec2 q=vw.xy/c,id=floor(q),f=fract(q)-.5,fw=fwidth(q);
if(ty>7.5){vec2 g=smoothstep(.3,.42,abs(f));diffuseColor.rgb*=mix(.72+.34*max(g.x,g.y),.86,smoothstep(.3,.9,max(fw.x,fw.y)));}
else if(ty>4.5&&ty<5.5){float r=bh(id+vw.w);vec3 k=r<.2?vec3(.55,.09,.06):r<.4?vec3(.06,.16,.36):r<.55?vec3(.07,.28,.24):r<.7?vec3(.6,.27,.07):r<.85?vec3(.55):vec3(.18,.2,.23);diffuseColor.rgb=mix(k*(.85+.15*step(.5,fract(vw.x*3.))),k*.35,smoothstep(.44,.5,abs(f.y))*(1.-smoothstep(.2,.7,fw.y)));}
else{vec2 a=smoothstep(w*.5+fw*.6,w*.5-fw*.6,abs(f));float far=smoothstep(.45,1.1,max(fw.x,fw.y)),m=mix(a.x*a.y,w.x*w.y,far);
if(ty>.5&&ty<1.5)m*=mix(step(.16,bh(vec2(id.x,vw.w))),.84,far);
vec3 e=normalize(cameraPosition-wp);float fr=pow(1.-max(dot(e,normalize(wn)),0.),3.);vec3 rf=mix(uh,ut,clamp(reflect(-e,normalize(wn)).y*1.6,0.,1.));
vec3 gl=ty>6.5?mix(vec3(.025,.1,.25),rf,.22+.5*fr):ty>5.5?mix(vec3(.025,.14,.23),rf,.16+.4*fr):ty>3.5?mix(vec3(.02,.19,.32),rf,.2+.5*fr):mix(vec3(.07,.1,.13),rf,.18+.5*fr);
float h=bh(id+vw.w*7.),on=step(h,pr),br=.55+.9*bh(id*1.7+vw.w);vec3 lc=mix(vec3(1.,.5,.16),vec3(1.,.78,.46),bh(id+3.1));
litC=lc*win*mix(on*br,pr*(ty>6.5?.3:.75),far)*m*1.15;// 창틀, 창턱 아래 물때, 층 사이 줄
vec2 fr2=smoothstep(w*.5+.045+fw,w*.5+.045-fw*.2,abs(f));float frm=fr2.x*fr2.y*(1.-m)*(1.-far),sil=smoothstep(w.x*.5+.05,w.x*.5,abs(f.x))*smoothstep(-w.y*.5-.3,-w.y*.5,f.y)*step(f.y,-w.y*.5)*(1.-far);if(ty>3.5){frm=0.;sil=0.;}
float mul=smoothstep(.03+fw.x,.012,abs(f.x))*m*(1.-far);vec3 wall=diffuseColor.rgb*(1.-.3*smoothstep(.45,.5,abs(f.y))*(1.-far))*(1.-.24*sil);wall=mix(wall,vec3(.62),frm*.75);
diffuseColor.rgb=mix(wall,mix(gl,vec3(.45),mul*.8),m*(1.-.6*on*clamp(win,0.,1.)));litC*=1.-mul*.8;}
diffuseColor.rgb*=mix(.72,1.,clamp(vw.y/5.,0.,1.));}`)
.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=litC;')};
const HS={pier:C('#4f9ab0'),band:C('#d9dcd8'),tan:C('#bdb49c'),louver:C('#5d9db4'),hotel:C('#a9c3d8'),roof:C('#8f9698')};
const pal=['#e9e2d4','#d8cfc0','#f1ede4','#c9a78a','#b9785e','#cfd6d2','#e6d3b0','#d7b9a6','#bcc8cf','#a9634c'].map(C),gay=['#f0b9a8','#a9d3dc','#f3dc9a','#b8d9b4','#d9c1e0','#8fc3d8'].map(C),apt=['#efece5','#e4e1d8','#dfe4e6','#efe4d2','#d5d8d6'].map(C),off=['#b9c2c8','#8d99a3','#c9beb0','#a7a29a'].map(C),ind=['#c9ccca','#9fb2bf','#b9b3a4','#8fa6a0'].map(C),rf=['#5d8a68','#4f7d5e','#8f8f8b','#a3a099','#6f93a8','#9a5a45','#78a07f'].map(C);
function town(key,cx,cy){const d=CH[key];if(!d||!(d.b.length||d.h.length||d.c.length))return null;const p=[],nr=[],co=[],aw=[],ix=[],ox=X0+cx*CS,on=N0+cy*CS;let n=0;
const vt=(x,y,z,a,b,c,k,u,v,t,s)=>{p.push(x,y,z);nr.push(a*127,b*127,c*127,0);co.push(k.r*255,k.g*255,k.b*255,255);aw.push(u,v,t,s);return n++};
const solid=(q,y0,y1,t0,k0,r,s,te)=>{let t=t0,k=k0,A=0;const m=q.length;for(let i=0;i<m;i++){const a=q[i],b=q[(i+1)%m];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)q.reverse();let u=0;
for(let i=0;i<m;i++){const a=q[i],b=q[(i+1)%m],dx=b[0]-a[0],dn=b[1]-a[1],l=Math.hypot(dx,dn);if(l<.05)continue;if(te)[t,k]=te[i];const fh=[2.9,2.85,3.6,5,3.25,2.6,3.25,4.25,1.3][t],vh=Math.max(1,Math.round((y1-y0)/fh))*fh,cw=[3.1,3.7,2.4,7,1.6,12,3.4,1.5,1.3][t],L=Math.max(1,Math.round(l/cw))*cw,X=dn/l,Z=dx/l,o=vt(a[0],y0,-a[1],X,0,Z,k,u,0,t,s);vt(b[0],y0,-b[1],X,0,Z,k,u+L,0,t,s);vt(b[0],y1,-b[1],X,0,Z,k,u+L,vh,t,s);vt(a[0],y1,-a[1],X,0,Z,k,u,vh,t,s);ix.push(o,o+1,o+2,o,o+2,o+3);u+=L}
const o=n;for(const a of q)vt(a[0],y1,-a[1],0,1,0,r,0,-1,t,s);if(m===4)ix.push(o,o+1,o+2,o,o+2,o+3);else for(const f of T.ShapeUtils.triangulateShape(q.map(a=>new T.Vector2(a[0],a[1])),[]))ix.push(o+f[0],o+f[1],o+f[2])};
// 송도 힐스테이트: 네 모서리는 푸른 유리 기둥, 그 사이 벽은 안으로 꺾이고 흰 가로띠. 북동쪽 모서리 유리가 가장 높고 그 옆은 베이지색 격자. 사진에 안 보이는 남쪽과 서쪽은 추정
const hill=(q,y0,y1,s)=>{let A=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];A+=a[0]*b[1]-b[0]*a[1]}if(A<0)q.reverse();let c=0;q.forEach((a,i)=>{if(a[0]*.45+a[1]*.9>q[c][0]*.45+q[c][1]*.9)c=i});q=[0,1,2,3].map(i=>q[(c+i)%4]);
const at=(i,f,d)=>{const a=q[i%4],b=q[(i+1)%4],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return[a[0]+x*f-y/l*d,a[1]+y*f+x/l*d]},ring=[],te=[],tm=[];
for(let i=0;i<4;i++){const e=i===3?[.16,.44,.7]:[.3,.6,.86];[[0,0],[e[0],0],[e[0],1.4],[e[1],5],[e[2],1.4],[e[2],0]].forEach(([f,d],j)=>{ring.push(at(i,f,d));const w=j===2||j===3;te.push(w?[6,HS.band]:[4,HS.pier]);tm.push(w?[8,HS.tan]:[8,HS.louver])})}
const h=y1-y0,top=y1-14,mid=y0+h*(h>210?.6:.485);solid(ring,y0,mid,4,HS.pier,HS.roof,s,te);solid(ring,mid,mid+6,4,HS.pier,HS.roof,s,tm);solid(ring,mid+6,top,4,HS.pier,HS.roof,s,te);
solid([at(0,0,0),at(0,.3,0),at(0,.3,10.5),at(3,.7,10.5),at(3,.7,0)],top,y1,4,HS.pier,HS.roof,s);
solid(ring,top,top+4.5,8,HS.band,HS.roof,s);solid([...ring.slice(18,24),at(3,.7,8),at(3,0,8)],top+.01,top+10,8,HS.tan,HS.tan,s)};
const quad=(x,y,a,w,e)=>{const c=Math.cos(a),s=Math.sin(a);return[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([u,v])=>[x+c*u*w-s*v*e,y+s*u*w+c*v*e])};
for(const b of d.b){const q=[];for(let i=3;i<b.length;i+=2)q.push([ox+b[i]*.1,on+b[i+1]*.1]);const s=(hsh(b[3],b[4])*97|0)+1,t=b[0],k=[pal,apt,off,ind,[HS.pier],,[HS.hotel]][t],y1=b[2]*.1;
if(t===4){hill(q,b[1]*.1,y1,s);continue}
if(t===6){solid(q,b[1]*.1,y1,7,HS.hotel,HS.roof,s);continue}
solid(q,b[1]*.1,y1,t,k[s%k.length],t===0?rf[s%rf.length]:rf[2+s%2],s)}
for(const b of d.h){const x=ox+b[0]*.1,y=on+b[1]*.1,s=(hsh(b[0],b[1])*97|0)+1,g=y1=>solid(quad(x,y,b[2]/1000,b[3]*.1,b[4]*.1),b[5]*.1,y1,0,s%5<2?gay[s%6]:pal[s%10],rf[(s*3)%7],s);g(b[6]*.1);if(s%3===0){const a=b[2]/1000;solid(quad(x+Math.cos(a)*1.6,y+Math.sin(a)*1.6,a,1.7,1.7),b[6]*.1,b[6]*.1+1.6,3,s%2?gay[5]:gay[2],gay[5],s)}}
for(const b of d.c)solid(quad(ox+b[0]*.1,on+b[1]*.1,b[2]/1000,12.2,2.45),b[4]*.1,b[4]*.1+b[3]*2.6,5,ind[0],[off[1],pal[9],gay[5]][b[5]%3],b[5]*13+b[3]);
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Int8BufferAttribute(nr,4,true));g.setAttribute('color',new T.Uint8BufferAttribute(co,4,true));g.setAttribute('aw',new T.Float32BufferAttribute(aw,4));g.setIndex(ix);const m=new T.Mesh(g,bM);m.receiveShadow=true;sc.add(m);return m}

const chunks=[];say('산과 바다를 만드는 중이에요');await new Promise(r=>setTimeout(r));
for(let cy=0;cy<W.cy;cy++)for(let cx=0;cx<W.cx;cx++){const i0=cx*CS/G,j0=cy*CS/G,key=cx+'_'+cy;let land=0;for(let j=0;j<=128;j+=4)for(let i=0;i<=128;i+=4)if(D[(j0+j)*GN+i0+i]>-20)land=1;if(!land)continue;
const m=new T.Mesh(terra(i0,j0,4,.5),detail(new T.MeshLambertMaterial({map:paint(key,i0,j0,RV?384:512)}),D_LAND));m.receiveShadow=true;sc.add(m);chunks.push({key,i0,j0,m,far:{g:m.geometry,t:m.material.map},near:null,x:X0+(cx+.5)*CS,z:-(N0+(cy+.5)*CS),cx,cy})}
say('집과 건물을 세우는 중이에요');await new Promise(r=>setTimeout(r));
for(const c of chunks)c.town=town(c.key,c.cx,c.cy);
// 가까운 조각만 또렷한 땅과 도로 그림으로 바꾼다
let NEAR=phone?1024:2048;
const lod=(x,z,all)=>{for(const c of chunks){const d=Math.max(Math.abs(x-c.x),Math.abs(z-c.z))-CS/2;if(d<260&&(!c.near||!c.near.t)){if(!c.near){c.near={g:terra(c.i0,c.j0,1,0)};c.m.geometry=c.near.g;if(!all)return}c.near.t=paint(c.key,c.i0,c.j0,NEAR);c.m.material.map=c.near.t;if(!all)return}else if(d>480&&c.near){c.m.geometry=c.far.g;c.m.material.map=c.far.t;c.near.g.dispose();c.near.t?.dispose();c.near=null}}};

// 멀리 보이는 실제 산과 도시
{const[FX,FN,FS,FW,FH]=W.far,F=new Int16Array(fb),p=[],co=[],ix=[],lit=[],X1=X0+CS*W.cx,N1=N0+CS*W.cy,ur=C('#8d8b88'),gr=C('#3d5a3a'),k=C(0);for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const x=FX+i*FS,n=FN+j*FS,h=F[j*FW+i]/10,o=j*FW+i,ins=(a,b)=>a>X0&&a<X1&&b>N0&&b<N1;p.push(x,h<=0?-8:h-1.5,-n);k.copy(ur).lerp(gr,ss(35,80,h));co.push(k.r,k.g,k.b);if(i<FW-1&&j<FH-1&&!(ins(x,n)&&ins(x+FS,n+FS)))ix.push(o,o+1,o+FW,o+1,o+FW+1,o+FW);if(h>1.5&&h<70&&!ins(x,n))for(let q=0;q<2;q++)if(hsh(i+q*7,j)<.6)lit.push(x+hsh(i,j+q)*FS,h+4+hsh(j,i+q)*32,-n+hsh(i+q,j*3)*FS)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.setIndex(ix);g.computeVertexNormals();sc.add(new T.Mesh(g,detail(new T.MeshLambertMaterial({vertexColors:true}),D_LAND)));
var farL=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lit,3)),new T.PointsMaterial({color:'#ffd9a0',size:1.6,sizeAttenuation:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:true}));sc.add(farL)}
// 나무
{const by={};for(const[x,n,h]of W.trees){const k=((x-X0)/CS/2|0)+'_'+((n-N0)/CS/2|0);(by[k]??=[]).push({p:V(x,h/10+2,-n),s:V(3+hsh(x,n)*2.4,3.4+hsh(n,x)*2.6,3+hsh(x,n)*2.4),ry:hsh(x,n)*6,c:['#5b8048','#4c7043','#6d8f50','#527a4e'][hsh(n,x)*4|0]})}const g=new T.IcosahedronGeometry(1,0),m=detail(new T.MeshLambertMaterial({flatShading:true}),`vec2 q=side(dP,normalize(dN));float a=texture2D(dt,q/7.).g,b=texture2D(dt,q/2.6).r;diffuseColor.rgb*=(.45+.95*a)*(.6+.8*b);`);for(const k in by)inst(g,m,by[k])}

// ---------- 도로와 다리 상판 ----------
say('다리를 놓는 중이에요');await new Promise(r=>setTimeout(r));
const roadM=[1,2,3,4].map(n=>new T.MeshStandardMaterial({roughness:.82,map:tex(512,1024,(x,w,h)=>{x.fillStyle='#4d5057';x.fillRect(0,0,w,h);const W0=n*3.3+1.8,k=w/W0;
for(let i=0;i<n;i++)for(const o of[.85,2.45]){const c=(.9+i*3.3+o)*k,g=x.createLinearGradient(c-.55*k,0,c+.55*k,0);g.addColorStop(0,'rgba(20,20,26,0)');g.addColorStop(.5,'rgba(20,20,26,.2)');g.addColorStop(1,'rgba(20,20,26,0)');x.fillStyle=g;x.fillRect(c-.55*k,0,1.1*k,h)}
for(let i=0;i<14000;i++){const v=50+Math.random()*75|0;x.fillStyle=`rgba(${v},${v},${v+6},.4)`;x.fillRect(Math.random()*w,Math.random()*h,1.6,1.6)}
x.fillStyle='#e2b02c';x.fillRect(.75*k,0,.15*k,h);x.fillStyle='#ecebe4';x.fillRect(w-.9*k,0,.15*k,h);for(let i=1;i<n;i++)x.fillRect((.9+i*3.3-.07)*k,0,.15*k,h*.4)},true)}));roadM.forEach(m=>detail(m,D_ROAD));
const bikeM=detail(new T.MeshStandardMaterial({roughness:.86,map:tex(256,1024,(x,w,h)=>{const k=w/4.2;x.fillStyle='#6b4a42';x.fillRect(0,0,w,h);for(let i=0;i<7000;i++){const v=70+Math.random()*60|0;x.fillStyle=`rgba(${v+22},${v-8},${v-16},.35)`;x.fillRect(Math.random()*w,Math.random()*h,1.6,1.6)}x.fillStyle='#ecebe4';x.fillRect(.14*k,0,.1*k,h);x.fillRect(w-.24*k,0,.1*k,h);x.fillStyle='#e2b02c';for(let i=0;i<5;i++)x.fillRect(w/2-.05*k,h*i/5,.1*k,h*.1)},true)}),D_ROAD+'/*bike*/');
const conM=detail(new T.MeshStandardMaterial({color:'#cbc8c1',roughness:.92}),D_CON),stM=new T.MeshStandardMaterial({color:'#e9eef0',roughness:.4,metalness:.1}),redM=detail(std('#8a3a34',{roughness:.95}),D_ROAD),pavM=detail(std('#aea598',{roughness:.95}),`vec2 q=dP.xz/vec2(.6,.6),f=abs(fract(q)-.5),w=fwidth(q);float g=max(smoothstep(.45-w.x,.49,f.x),smoothstep(.45-w.y,.49,f.y))*(1.-smoothstep(.2,.7,max(w.x,w.y)));diffuseColor.rgb*=(.75+.5*texture2D(dt,dP.xz/4.).r)*(.8+.4*texture2D(dt,floor(q)*.37).r)*(1.-.35*g);`);
const mesh=()=>({p:[],u:[],ix:[],n:0}),R=roadM.map(mesh),con=mesh(),stl=mesh(),red=mesh(),pav=mesh(),jd=mesh(),ck=mesh(),pt2=mesh(),bk=mesh(),RB=i=>RV&&i<5.6;
const quad=(m,a,b,c,d,u)=>{m.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,d.x,d.y,d.z);m.u.push(...(u||[0,0,1,0,1,1,0,1]));const o=m.n;m.ix.push(o,o+1,o+2,o,o+2,o+3);m.n+=4};
const ax=W.harbor||{a:[1e7,1e7],d:[1,0],l:0},aX=x=>[x[0]-ax.a[0],x[2]-ax.a[1]],har=p=>{const[x,n]=aX(p),u=x*ax.d[0]+n*ax.d[1],v=x*ax.d[1]-n*ax.d[0];return[u,v]};
const nam=p=>!!W.harbor&&p[0]<-1100&&p[0]>-2190&&p[2]<-1440&&p[2]>-1830&&p[1]>12;
const lampsAt=[],edge=[],courses={};let hw=0;
for(const d of W.decks){const P=d.p.map(p=>V(p[0],p[1],-p[2])),N=P.length,S=[];for(let i=0;i<N;i++){const f=P[Math.min(N-1,i+1)].clone().sub(P[Math.max(0,i-1)]);f.y=0;f.normalize();S.push(V(-f.z,0,f.x))}
let v=0,ls=-20,s=0,ej=0;const dy=d.c?0:-.04;const at=(i,o,h)=>P[i].clone().addScaledVector(S[i],o).add(V(0,h+dy,0));
const cum=[0];for(let i=1;i<N;i++)cum.push(cum[i-1]+P[i].distanceTo(P[i-1]));
if(d.c)courses[d.c]={P,S,cum,L:cum[N-1],w:d.p.map(p=>p[3]),br:d.p.map(p=>p[4]),raw:d.p};
for(let i=0;i<N-1;i++){const a=d.p[i],b=d.p[i+1],l=cum[i+1]-cum[i],A=a[3]/2,B=b[3]/2,n=cl(Math.round((a[3]-1.8)/3.3),1,4)-1,v1=v+l/20;
if(d.c&&RB(a[3]))quad(bk,at(i,-A,0),at(i,A,0),at(i+1,B,0),at(i+1,-B,0),[0,v,1,v,1,v1,0,v1]);else if(d.c){const e=1.12,q=e/((n+1)*3.3+1.8);   // 가장자리 선은 폭이 바뀌어도 도로 끝에서 같은 거리에
for(const[a0,a1,b0,b1,u0,u1]of[[-A,-A+e,-B,-B+e,0,q],[-A+e,A-e,-B+e,B-e,q,1-q],[A-e,A,B-e,B,1-q,1]])quad(R[n],at(i,a0,0),at(i,a1,0),at(i+1,b1,0),at(i+1,b0,0),[u0,v,u1,v,u1,v1,u0,v1])}
else quad(R[n],at(i,-A,0),at(i,A,0),at(i+1,B,0),at(i+1,-B,0),[0,v,1,v,1,v1,0,v1]);v=v1;
const[hu,hv]=har(a);if(d.c&&hu>300&&hu<ax.l-300)hw=Math.max(hw,Math.abs(hv)+A);
if(a[4]){const nm=nam(a)&&nam(b);for(const sd of[-1,1]){if(d.r[i]&(sd<0?1:2)||d.r[i+1]&(sd<0?1:2))continue;const o=sd*A,q=sd*B,e=.34*sd,sec=[[0,0],[.12*sd,.55],[.2*sd,.92],[e,.92],[e,-.5]];for(let k=0;k<4;k++){const g=[at(i,o+sec[k][0],sec[k][1]),at(i+1,q+sec[k][0],sec[k][1]),at(i+1,q+sec[k+1][0],sec[k+1][1]),at(i,o+sec[k+1][0],sec[k+1][1])];sd>0?quad(con,g[3],g[2],g[1],g[0]):quad(con,...g)}
const rail=(o1,o2,h,t)=>{const g=[at(i,o1-.05*sd,h),at(i+1,o2-.05*sd,h),at(i+1,o2-.05*sd,h+t),at(i,o1-.05*sd,h+t)];quad(stl,...g);quad(stl,g[3],g[2],V().copy(g[2]).addScaledVector(S[i+1],.09*sd),V().copy(g[3]).addScaledVector(S[i],.09*sd))};
rail(o+e*.8,q+e*.8,1.18,.1);if(i%(d.c?1:1)===0){const g=at(i,o+e*.8,1.05);edge.push({p:g,s:V(.09,.34,.09)})}
if(nm&&sd>0){const w=2.6;quad(red,at(i,o+e,.1),at(i,o+e+w,.1),at(i+1,q+e+w,.1),at(i+1,q+e,.1));quad(con,at(i,o+e+w,.1),at(i,o+e+w,-.6),at(i+1,q+e+w,-.6),at(i+1,q+e+w,.1));quad(con,at(i,o+e+w,-.6),at(i,o+e,-.9),at(i+1,q+e,-.9),at(i+1,q+e+w,-.6));for(const h of[.45,.8,1.2])rail(o+e+w,q+e+w,h,.07);edge.push({p:at(i,o+e+w,.65),s:V(.09,1.15,.09)})}}
// 상판 아래 상자 모양 거더
const dp=nm?-(2.6+2.2*Math.abs(Math.sin(cum[i]/80*Math.PI))**2):-2,sec=[[1,-.45],[.62,-1],[.5,dp],[-.5,dp],[-.62,-1],[-1,-.45]];for(let k=0;k<5;k++)quad(con,at(i,sec[k][0]*(A+.3),sec[k][1]),at(i,sec[k+1][0]*(A+.3),sec[k+1][1]),at(i+1,sec[k+1][0]*(B+.3),sec[k+1][1]),at(i+1,sec[k][0]*(B+.3),sec[k][1]))}
else if(d.c&&RB(a[3]))for(const sd of[-1,1]){const c=[at(i,sd*A,0),at(i,sd*(A+.5),-.02),at(i+1,sd*(B+.5),-.02),at(i+1,sd*B,0)],g=[c[1],at(i,sd*(A+.7),-.6),at(i+1,sd*(B+.7),-.6),c[2]];quad(con,...c);quad(con,...g)}
else if(d.c)for(const sd of[-1,1]){const o=sd*A,q=sd*B,g=[at(i,o,.14),at(i,o+2.6*sd,.14),at(i+1,q+2.6*sd,.14),at(i+1,q,.14)];sd>0?quad(pav,...g):quad(pav,g[1],g[0],g[3],g[2]);const c=[at(i,o,0),at(i+1,q,0),at(i+1,q,.14),at(i,o,.14)];quad(con,...c);quad(con,at(i,o+2.6*sd,.14),at(i,o+2.6*sd,-.6),at(i+1,q+2.6*sd,-.6),at(i+1,q+2.6*sd,.14))}
if(d.c){if(a[4]&&cum[i]-ej>52){ej=cum[i];for(const[o,w,m]of[[0,.16,jd],[.1,.04,stl],[-.1,.04,stl]]){const f=P[i+1].clone().sub(P[i]).normalize(),e=(x,z)=>at(i,x,.012).addScaledVector(f,1+o+z);quad(m,e(-A+.1,-w/2),e(A-.1,-w/2),e(A-.1,w/2),e(-A+.1,w/2))}}
if(hsh(i,A)<.085){const k=hsh(A,i)<.6?ck:pt2,x=(hsh(i,3)-.5)*(a[3]-4),w=k===ck?1.7:1+hsh(i,5)*1.4,l=k===ck?4:2+hsh(i,7)*5,f=P[i+1].clone().sub(P[i]).normalize(),e=(u,z)=>at(i,x+u,.009).addScaledVector(f,z*Math.min(l,99)),fl=hsh(i,9)<.5?1:0;quad(k,e(-w/2,0),e(w/2,0),e(w/2,1),e(-w/2,1),[fl,0,1-fl,0,1-fl,1,fl,1])}}
if(!d.nl&&cum[i]-ls>(d.c&&RB(a[3])?56:38)&&(a[4]||d.c)){ls=cum[i];const sd=d.r[i]&2?-1:1;if(!(d.r[i]&(sd<0?1:2)))lampsAt.push({h:d.c&&RB(a[3])?5.2:9,n:S[i].clone().cross(P[i+1].clone().sub(P[i]).normalize()).normalize(),b:at(i,sd*(A+.3),0),t:at(i,sd*(A-(d.c&&RB(a[3])?.5:1.9)),d.c&&RB(a[3])?5.2:9),g:at(i,sd*(A-(d.c&&RB(a[3])?1.4:2.6)),.06)})}}}
const fin=(m,mat,cast)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(m.u,2));g.setIndex(m.n>65535?new T.Uint32BufferAttribute(m.ix,1):m.ix);g.computeVertexNormals();mat.side=T.DoubleSide;const o=new T.Mesh(g,mat);o.receiveShadow=true;o.castShadow=!!cast;o.frustumCulled=false;sc.add(o);return o};
R.forEach((m,i)=>{if(m.n)fin(m,roadM[i])});if(bk.n)fin(bk,bikeM);
{const dc=o=>new T.MeshStandardMaterial({roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o});fin(jd,dc({color:'#26272b'}));fin(pt2,detail(dc({color:'#303238',transparent:true,opacity:.5,depthWrite:false}),D_ROAD));
fin(ck,dc({transparent:true,depthWrite:false,map:tex(128,512,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(16,16,19,.75)';x.lineCap='round';const go=(a,b,n,l)=>{x.lineWidth=l;x.beginPath();x.moveTo(a,b);for(let i=0;i<n;i++){a=cl(a+Math.random()*26-13,8,w-8);b+=h/22;x.lineTo(a,b);if(Math.random()<.16&&l>1.5){x.stroke();go(a,b,4,1.2);x.lineWidth=l;x.beginPath();x.moveTo(a,b)}}x.stroke()};go(w/2,8,20,2.4)})}))}
// 교각
const pc=[],pb=[];for(const[x,y,n,w,a,g]of W.piers){const b=Math.min(g,0)-(g<1?7:1),ry=Math.PI-a,h=y-2.6-b,r=nam([x,y,n])?1.7:1.05;pc.push({p:V(x,b+h/2,-n),s:V(r,h,r)});pb.push({p:V(x,y-2.4,-n),s:V(w*.8,1.3,2.2),ry});if(g<1)pb.push({p:V(x,.3,-n),s:V(w*.8,2.4,6),ry})}
inst(new T.CylinderGeometry(1,1.1,1,12),conM,pc);inst(box,conM,pb);

// ---------- 부산항대교: 주탑 190 m, 주탑 사이 540 m, 사장교 구간 1,114 m (공개 제원) ----------
const cabM=new T.MeshStandardMaterial({color:'#f2f4f6',roughness:.5,emissive:'#7fb0ff',emissiveIntensity:0}),towM=new T.MeshStandardMaterial({color:'#dedfe0',roughness:.7});
towM.onBeforeCompile=s=>{Object.assign(s.uniforms,{lamp:U.lamp,led:U.led});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float wy;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nwy=q.y;}');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float wy;uniform float lamp;uniform vec3 led;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float a=exp(-max(wy-60.,0.)*.022)*step(58.,wy)+.55*smoothstep(125.,188.,wy)+.25*step(wy,58.);totalEmissiveRadiance+=mix(vec3(.75,.72,.95),led,.55)*a*lamp*.55;}')};
detail(towM,D_CON);const hy=u=>{const a=Math.abs(u-ax.l/2);return 68-(a<160?.045*a*a/320:.045*(a-80))},pt=(u,v,y)=>V(ax.a[0]+ax.d[0]*u+ax.d[1]*v,y,-(ax.a[1]+ax.d[1]*u-ax.d[0]*v));
hw+=1.2;const near=W.decks.flatMap(d=>d.p).map(p=>[...har(p),p[1],p[3]/2]).filter(p=>p[0]>-20&&p[0]<ax.l+20&&Math.abs(p[1])<hw+4);
// 상판 너비는 그 자리의 실제 도로 너비를 따른다(s: 왼쪽 -1, 오른쪽 1)
const ext=(u,s)=>{let m=0;for(const p of near)if(Math.abs(p[0]-u)<12&&Math.abs(p[2]-hy(u))<.9)m=Math.max(m,p[1]*s+p[3]+.9);return m?Math.min(m,hw):hw};
{const n=Math.round(ax.l/8),a=u=>hy(u)-.4;const okU=u=>near.every(p=>Math.abs(p[0]-u)>14||p[2]>hy(u)-.9&&p[2]<hy(u)+.9||p[2]<hy(u)-7);for(let i=0;i<n;i++){const u=i/n*ax.l,w=(i+1)/n*ax.l;if(!okU(u)||!okU(w))continue;const S=u=>{const l=-ext(u,-1),r=ext(u,1);return[[l,0],[r,0],[r,-.8],[r*.55,-3.2],[l*.55,-3.2],[l,-.8],[l,0]]},c=S(u),e=S(w);for(let k=0;k<6;k++)quad(con,pt(u,c[k][0],a(u)+c[k][1]),pt(u,c[k+1][0],a(u)+c[k+1][1]),pt(w,e[k+1][0],a(w)+e[k+1][1]),pt(w,e[k][0],a(w)+e[k][1]))}}
const legs=[],cabs=[],bl=[],red2=[],side=ax.l*287/1114,yaw=Math.atan2(ax.d[0],-ax.d[1]);
for(const t of W.harbor?[side,ax.l-side]:[]){const y=hy(t);for(const s of[-1,1]){const a=pt(t,s*hw*.52,-9),b=pt(t,s*(hw+3.2),y-1),c=pt(t,s*2.1,150),e=pt(t,s*2.1,190);for(const[p,q,w,l]of[[a,b,5.4,8],[b,c,4.6,6.6]]){const r=rod(p,q,w,l),m=new T.Matrix4(),d=q.clone().sub(p).normalize(),f=V(ax.d[0],0,-ax.d[1]),x=d.clone().cross(f).normalize();m.makeBasis(x,d,f);r.q.setFromRotationMatrix(m);r.s.y+=2.5;legs.push(r)}legs.push({p:pt(t,s*2.1,170),s:V(4.1,40,6),ry:yaw});
for(let i=1;i<=17;i++)for(const d of[-1,1]){const u=t+d*(12+i*15);if(u<2||u>ax.l-2)continue;cabs.push(rod(pt(u,s*(ext(u,s)-.5),hy(u)-.2),pt(t+d*2,s*2.4,150+i*2.1),.13))}}
legs.push({p:pt(t,0,y-6.5),s:V(hw*2+6,5,6.4),ry:yaw},{p:pt(t,0,2),s:V(hw*1.9,8,24),ry:yaw});red2.push(pt(t,0,191.5),pt(t,hw+5,y+30),pt(t,-hw-5,y+30))}
// ---------- 광안대교: 현수교 200+500+200 m, 주탑 105 m, 기둥 간격 24 m, 위아래층 사이 트러스 9.85 m (공개 자료) ----------
if(W.gb){let v0=0;const B=W.gb,P0=(u,v,y)=>V(B.a[0]+B.d[0]*u+B.d[1]*(v+v0),y,-(B.a[1]+B.d[1]*u-B.d[0]*(v+v0))),uv=p=>{const x=p[0]-B.a[0],n=p[2]-B.a[1];return[x*B.d[0]+n*B.d[1],x*B.d[1]-n*B.d[0]]},c=courses.G||(p=>({raw:p,P:p.map(q=>V(q[0],q[1],-q[2])),S:p.map((_,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[2]-a[2])||1;return V((b[2]-a[2])/l,0,(b[0]-a[0])/l)})}))(B.p),ry=Math.atan2(B.d[0],-B.d[1]),H2=12.6,tr=[],cap2=[],ln=[],hg=[];
const on=c.raw.map((p,i)=>({u:uv(p)[0],v:uv(p)[1],p:c.P[i],s:c.S[i]})).filter(q=>Math.abs(q.u)<B.truss&&Math.abs(q.v)<60);{let a=0,n=0;for(const q of on)if(Math.abs(q.u)<450){a+=q.v;n++}v0=a/n}const yU=u=>on.reduce((a,q)=>Math.abs(q.u-u)<Math.abs(a.u-u)?q:a).p.y;
// 트러스: 10 m 간격으로 세로대, 빗대, 위아래 현재
const nd=[];let lu=1e9;for(const q of on)if(Math.abs(q.u-lu)>=10||lu===1e9){lu=q.u;nd.push(q)}
nd.forEach((q,i)=>{for(const sd of[-1,1]){const at=(z,y)=>z.p.clone().addScaledVector(z.s,sd*H2).add(V(0,y,0)),n=nd[i+1];tr.push(rod(at(q,-10.4),at(q,-.8),.28));if(n){const e=(z,o,y)=>z.p.clone().addScaledVector(z.s,sd*o).add(V(0,y,0));quad(con,e(q,9,-.62),e(q,H2+.5,-.62),e(n,H2+.5,-.62),e(n,9,-.62));tr.push(rod(at(q,-.9),at(n,-.9),.5),rod(at(q,-10.4),at(n,-10.4),.5),rod(at(q,i%2?-10.4:-.9),at(n,i%2?-.9:-10.4),.32))}}tr.push(rod(q.p.clone().addScaledVector(q.s,-H2).add(V(0,-10.5,0)),q.p.clone().addScaledVector(q.s,H2).add(V(0,-10.5,0)),.4),rod(q.p.clone().addScaledVector(q.s,-H2).add(V(0,-1.2,0)),q.p.clone().addScaledVector(q.s,H2).add(V(0,-1.2,0)),.4))});
const tb=[];for(const t of[-B.half,B.half]){for(const v of[-12.9,12.9]){tb.push({p:P0(t,v,50),s:V(4.2,110,5.6),ry});red2.push(P0(t,v,106.5))}for(const[y,h]of[[yU(t)-13.6,3.6],[78,4.2],[101,4.4]])tb.push({p:P0(t,0,y),s:V(25,h,4.2),ry});cap2.push({p:P0(t,0,1),s:V(44,9,30),ry})}
for(const t of[-1,1])cap2.push({p:P0(t*(B.half+B.side+4),0,10),s:V(34,36,42),ry});
// 주케이블과 행어
const cb=u=>{const a=Math.abs(u);if(a<=B.half)return yU(0)+5+(B.top-yU(0)-5)*(a/B.half)**2;const f=(a-B.half)/B.side,e=yU(Math.sign(u)*(B.half+B.side))-3;return B.top+(e-B.top)*f-20*4*f*(1-f)*.45};
const U2=B.half+B.side;for(const v of[-12.9,12.9])for(let u=-U2;u<U2;u+=10){ln.push(rod(P0(u,v,cb(u)),P0(u+10,v,cb(u+10)),.36));bl.push(P0(u,v,cb(u)+.3));if(Math.abs(Math.abs(u)-B.half)>6&&cb(u)>yU(u)+1)hg.push(rod(P0(u,v,cb(u)),P0(u,v,yU(u)-.9),.075))}
for(const q of nd)for(const sd of[-1,1])bl.push(q.p.clone().addScaledVector(q.s,sd*(H2+.4)).add(V(0,-1,0)));
inst(box,towM,tb);inst(box,conM,cap2);inst(new T.CylinderGeometry(1,1,1,5,1,true),std('#c9d2d8',{roughness:.6}),tr);const cy2=new T.CylinderGeometry(1,1,1,6,1,true);inst(cy2,cabM,ln);inst(cy2,cabM,hg)}
inst(box,towM,legs);const cabI=inst(new T.CylinderGeometry(1,1,1,5,1,true),cabM,cabs);for(let u=4;u<ax.l;u+=9)for(const s of[-1,1])bl.push(pt(u,s*(ext(u,s)+.1),hy(u)-.6));
fin(con,conM);fin(stl,stM);if(red.n)fin(red,redM);if(pav.n)fin(pav,pavM);
{const by={};for(const e of edge){const k=(e.p.x/900|0)+'_'+(e.p.z/900|0);(by[k]??=[]).push(e)}for(const k in by)inst(box,stM,by[k])}

// ---------- 불빛 ----------
const glow=tex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.22,'#ffffff88');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,64,64)});
const pts=(l,c,size,o={})=>{const m=new T.Points(new T.BufferGeometry().setFromPoints(l),new T.PointsMaterial({map:glow,color:c,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:true,...o}));m.frustumCulled=false;sc.add(m);return m};
const lampM=std('#fff4d6',{emissive:'#ffe2b0',emissiveIntensity:0}),lh=[],lp=[];for(const l of lampsAt){lp.push(rod(l.b,V(l.b.x,l.b.y+l.h,l.b.z),.09),rod(V(l.b.x,l.b.y+l.h-.1,l.b.z),l.t,.06));lh.push({p:l.t,s:V(.7,.12,.7)})}
inst(new T.CylinderGeometry(1,1,1,6),std('#8d98a0',{roughness:.5}),lp);inst(box,lampM,lh);
const lampP=pts(lampsAt.map(l=>l.t),'#ff9a3e',3.4),pool=new T.MeshBasicMaterial({map:glow,color:'#ffcf90',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});inst(new T.PlaneGeometry(20,20).rotateX(-Math.PI/2),pool,lampsAt.map(l=>({p:l.g.clone().add(V(0,.05,0)),q:new T.Quaternion().setFromUnitVectors(UP,l.n.y<0?l.n.clone().negate():l.n)})),{recv:false});
const ledP=pts(bl,'#8fb8ff',3),redP=pts(red2,'#ff3b2a',7),glowM=[lampP.material,ledP.material,redP.material,farL.material];

// ---------- 항구 크레인, 배 ----------
{const l=[],tip=[];for(const[x,n,a,g]of W.cranes){const c=['#e0553c','#4a8cc8','#eea03c'][(Math.abs(x)|0)%3],sx=Math.cos(a),sz=-Math.sin(a),ry=Math.atan2(-sz,sx),at=(o,y,s)=>V(x+sx*o-sz*s,g+y,-n+sz*o+sx*s);const b=(o,y,s,w,h,d)=>l.push({p:at(o,y,s),s:V(w,h,d),ry,c});
for(const o of[-14,12])for(const s of[-9,9])b(o,21,s,1.5,42,1.5);for(const s of[-9,9]){b(-1,12,s,27,1.4,1.2);b(-1,41,s,27,1.6,1.4)}for(const o of[-14,12])b(o,41,0,1.4,1.6,18);b(18,43.5,-3,92,2.4,1.4);b(18,43.5,3,92,2.4,1.4);b(8,56,0,1.6,26,8);b(-18,47,0,12,5,8);
for(const e of[58,34,-24])l.push({...rod(at(8,68,0),at(e,44.5,0),.35),c});tip.push(at(8,70,0),at(63,45,0))}
inst(box,new T.MeshLambertMaterial(),l);redP.geometry.setFromPoints([...red2,...tip])}
const ships=[];if(W.harbor){const cc=['#b5382a','#2f6fb0','#2f8f86','#d98a35','#cfcac0'];for(const[x,z,a,k]of[[2250,-650,.9,1],[1250,-1900,2.2,.8],[2900,300,1.7,1.15],[-300,1900,.4,.7],[3300,1700,2.9,1.2],[-1500,2600,1.2,.6]]){if(coast(x,z)>-40)continue;const g=new T.Group(),l=[{p:V(0,3,0),s:V(22,11,130),c:'#1f3a52'},{p:V(0,2.8,72),s:V(12,10.6,20),c:'#1f3a52'},{p:V(0,18,-50),s:V(20,20,11),c:'#f1f1ee'},{p:V(0,30,-50),s:V(24,3,8),c:'#dfe3e4'},{p:V(0,34,-55),s:V(6,8,6),c:'#d98a35'}];for(let i=0;i<9;i++)for(let j=0;j<4;j++)l.push({p:V(-7.5+j*5,8.6+(i*7+j*3)%4*1.3+1.3,-36+i*12.6),s:V(4.8,2.6*(1+(i*7+j*3)%4),12),c:cc[(i*3+j)%5]});inst(box,new T.MeshLambertMaterial(),l,{to:g});g.position.set(x,0,z);g.rotation.y=a;g.scale.setScalar(k);sc.add(g);ships.push(g)}}

// ---------- 풍경에 같이 쓰는 도구 ----------
const props=[],instBy=(g,m,list,size=1000,o={})=>{const by={};for(const a of list){const k=Math.floor(a.p.x/size)+'_'+Math.floor(a.p.z/size);(by[k]??=[]).push(a)}return Object.values(by).map(l=>{const q=inst(g,m,l,o),c=l.reduce((v,a)=>v.add(a.p),V()).divideScalar(l.length);props.push({o:q,c,d:o.d||9e9});return q})};
const fuseG=l=>{const p=[],n=[];for(const g of l){const h=g.index?g.toNonIndexed():g;p.push(...h.attributes.position.array);n.push(...h.attributes.normal.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
const lam=(c,code,o={})=>detail(new T.MeshLambertMaterial({color:c,...o}),code);
const D_CLOTH=`vec2 q=side(dP,normalize(dN));diffuseColor.rgb*=.72+.56*texture2D(dt,q/.5).b;`,D_PAINT=`vec2 q=side(dP,normalize(dN));float v=1.-step(.7,abs(normalize(dN).y));diffuseColor.rgb*=(.86+.28*texture2D(dt,q/2.3).r)*mix(1.,.6+.62*texture2D(dt,vec2((dP.x+dP.z)/5.,dP.y/9.)).b,v);`;
// 사람: 다리, 윗옷, 얼굴과 손, 머리카락, 흔드는 팔
const cap=(r,l,x,y,z,a=0)=>new T.CapsuleGeometry(r,l,2,7).rotateZ(a).translate(x,y,z),sph=(r,x,y,z,a=9,b=7)=>new T.SphereGeometry(r,a,b).translate(x,y,z);
const PG={leg:fuseG([cap(.075,.68,-.09,.42,0),cap(.075,.68,.09,.42,0),new T.BoxGeometry(.1,.07,.24).translate(-.09,.035,.04),new T.BoxGeometry(.1,.07,.24).translate(.09,.035,.04)]),top:fuseG([new T.CapsuleGeometry(.165,.3,3,9).scale(1.12,1,.72).translate(0,1.12,0),cap(.05,.42,-.24,1.12,.02,-.13)]),skin:fuseG([sph(.105,0,1.56,.012),cap(.045,.05,0,1.42,0),sph(.048,-.275,.86,.03,6,5)]),hair:sph(.116,0,1.585,-.018),arm:fuseG([cap(.045,.4,0,.24,0)]),hand:sph(.052,0,.52,0,6,5)};
const armM=(c,code)=>{const m=new T.MeshLambertMaterial({color:c});m.onBeforeCompile=q=>{q.uniforms.wt=U.t;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float wt;').replace('#include <begin_vertex>',`vec3 transformed=position;{float h=instanceMatrix[3].x*2.7+instanceMatrix[3].z,a=-.45+.5*sin(wt*(4.5+fract(h)*2.)+h);if(fract(h*.37)<.4)a=-2.75;float s=sin(a),c=cos(a);transformed.xy=mat2(c,s,-s,c)*transformed.xy;transformed+=vec3(.2,1.3,0.);}`)};return detail(m,code)};
const PM={leg:lam('#fff',D_CLOTH+'/*l*/'),top:lam('#fff',D_CLOTH),skin:lam('#e0ae8c','/*s*/'),hair:lam('#231c1a','/*h*/'),arm:armM('#fff',D_CLOTH+'/*a*/'),hand:armM('#e0ae8c','/*ah*/')};
const crowd=(l,size,d)=>{const tc=['#e8412f','#f5f5f2','#2f7fc2','#ffcf2e','#2f8f86','#ff8fb0','#33373d','#7bc043','#f08a35'],lc=['#2b3d5c','#3a3a3f','#8b8478','#1f2a3a','#c9c2b4'];const h=l.map((a,i)=>({...a,s:V(1,1,1).multiplyScalar(.9+hsh(i,a.p.x)*.17)})),pick=(p,i,k)=>p[hsh(i*1.7,k)*p.length|0];for(const k in PG)instBy(PG[k],PM[k],h.map((a,i)=>({...a,c:k==='top'||k==='arm'?pick(tc,i,3):k==='leg'?pick(lc,i,8):undefined})),size,{d})};

// ---------- 등대: 위치·색·높이는 등대 목록, 몸통 모양은 추정 ----------
const flash=[];for(const[k,x,n,h,f]of W.light){const g=new T.Group(),b=f-h+1.6,sg=k==='songdo'?8:28,m=c=>lam(c,D_PAINT),add=(q,c,y)=>{const o=new T.Mesh(q,typeof c==='string'?m(c):c);o.position.y=y;g.add(o)},cy=(a,c,e,q=sg)=>new T.CylinderGeometry(a,c,e,q);
const c1=k==='red'?'#cf2a20':k==='white'?'#f1f0ea':'#e9b91c',c2=k==='songdo'?'#23262a':c1,R=k==='red'?2.1:1.8,H1=h-3.6;
add(cy(R*2.3,R*2.9,b+7,k==='songdo'?8:20),conM,(b-7)/2);add(cy(R*1.35,R*1.5,.9),conM,b+.45);add(cy(R*.9,R,H1/2),c1,b+H1/4);add(cy(R*.78,R*.9,H1/2),c2,b+H1*.75);
add(cy(R*1.3,R*.8,.5),c2,b+H1+.1);add(cy(R*.55,R*.55,.7),c2,b+H1+.7);add(cy(R*.5,R*.5,1.5,12),new T.MeshStandardMaterial({color:'#9fc3cc',roughness:.15,metalness:.2}),b+H1+1.8);add(new T.SphereGeometry(R*.62,16,8,0,7,0,Math.PI/2),c2,b+H1+2.5);add(cy(.06,.06,1.4,6),c2,b+H1+3.8);
for(const e of[.55,1.05])add(new T.TorusGeometry(R*1.24,.035,5,28).rotateX(Math.PI/2),stM,b+H1+.3+e);for(let i=0;i<14;i++){const o=new T.Mesh(cy(.03,.03,1.05,5),stM);o.position.set(Math.cos(i/14*6.283)*R*1.24,b+H1+.85,Math.sin(i/14*6.283)*R*1.24);g.add(o)}
const dr=new T.Mesh(new T.BoxGeometry(.95,2,.2),std('#4a5258'));dr.position.set(0,b+1.9,R*.97);g.add(dr);for(const t of[.45,.72]){const o=new T.Mesh(new T.BoxGeometry(.5,.8,.2),std('#2e3c46'));o.position.set(0,b+H1*t,R*(1-.22*t)+.0);g.add(o)}
g.position.set(x,0,-n);sc.add(g);flash.push({k,m:pts([V(x,f,-n)],{red:'#ff3a26',white:'#3dff8a',songdo:'#fff6dc'}[k],26).material})}

// 방파제 둘레의 테트라포드 (놓인 자리는 추정)
{const l=[],leg=(d)=>{const v=V(...d).normalize();return new T.CylinderGeometry(.42,.62,1.9,7).translate(0,.95,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(UP,v))},g=fuseG([leg([0,1,0]),leg([.94,-.33,0]),leg([-.47,-.33,.82]),leg([-.47,-.33,-.82])]),
put=(x0,x1,n0,n1,ok)=>{for(let x=x0;x<x1;x+=2.7)for(let n=n0;n<n1;n+=2.7){const X=x+hsh(x,n)*1.6,N=n+hsh(n,x)*1.6,i=(X-X0)/G,j=(N-N0)/G,a=i|0,b=j|0,o=b*GN+a,d=mix(mix(D[o],D[o+1],i-a),mix(D[o+GN],D[o+GN+1],i-a),j-b)/2.5;if(d<-5.5||d>2.6||!ok(X,N))continue;l.push({p:V(X,cl(.5+d*.3,-.9,1.7)+hsh(x,n+9)*.7,-N),s:V(1,1,1).multiplyScalar(1.15+hsh(N,X)*.35),q:new T.Quaternion().setFromEuler(new T.Euler(hsh(X,1)*6,hsh(N,2)*6,hsh(X,3)*6))})}};
for(const[k,x,n]of W.light)if(k!=='songdo')put(x-110,x+110,n-110,n+110,(a,b)=>Math.hypot(a-x,b-n)<108);if(W.harbor)put(-2500,-2265,-2205,-2060,(a,b)=>b<-2095||a>-2310);instBy(g,conM,l,300,{d:1500})}

// ---------- 송도 해상케이블카: 노선은 지도, 최고 높이 86 m·캐빈 39대는 공개 자료, 기둥 높이는 추정 ----------
const cabLoop=!W.cable.length?{gl:{},move(){}}:(()=>{const c=W.cable,tops=[c[0][2]+15,58,86,82,c[4][2]+11],N=c.map((q,i)=>V(q[0],tops[i],-q[1])),cu=[0];for(let i=1;i<5;i++)cu.push(cu[i-1]+Math.hypot(N[i].x-N[i-1].x,N[i].z-N[i-1].z));const L=cu[4],run=(d,o)=>{let i=0;while(i<3&&d>cu[i+1])i++;const l=cu[i+1]-cu[i],t=(d-cu[i])/l,a=N[i],b=N[i+1],p=a.clone().lerp(b,t);p.y-=l*.035*4*t*(1-t);p.x+=-(b.z-a.z)/l*o;p.z+=(b.x-a.x)/l*o;return p};
const l=[];for(const o of[-3.6,3.6])for(let i=0;i<80;i++)l.push(rod(run(L*i/80,o),run(L*(i+1)/80,o),.05));inst(new T.CylinderGeometry(1,1,1,4),std('#3a4248'),l);
const tw=[],bx=[],ry=Math.atan2(N[2].x-N[1].x,N[2].z-N[1].z);for(const i of[1,2,3]){const p=N[i],g=Math.max(W.cable[i][2],-6);tw.push({p:V(p.x,(p.y+g)/2,p.z),s:V(1.7,p.y-g,1.7)});bx.push({p:V(p.x,p.y+.5,p.z),s:V(10,1.1,1.5),ry},{p:V(p.x,p.y+1.6,p.z),s:V(6,.25,3.4),ry});if(g<0)bx.push({p:V(p.x,.6,p.z),s:V(11,5,11),ry})}
const wh=lam('#e6e8e6',D_PAINT+'/*w*/');inst(new T.CylinderGeometry(.62,1,1,14),wh,tw);inst(box,conM,bx);
const gl=std('#35505e',{roughness:.2,emissive:'#ffd9a0',emissiveIntensity:0}),st=[],sg=[];for(const i of[0,4]){const p=N[i],r=i?Math.atan2(N[4].x-N[3].x,N[4].z-N[3].z):Math.atan2(N[1].x-N[0].x,N[1].z-N[0].z),g=W.cable[i][2],h=p.y-g;/* 건물은 지도에 있어서 승강장 바닥, 기둥, 지붕만 세운다 */st.push({p:V(p.x,p.y+2.6,p.z),s:V(24,.8,31),ry:r},{p:V(p.x,p.y-6.4,p.z),s:V(22,.9,29),ry:r});for(const o of[-10.8,10.8])sg.push({p:V(p.x+Math.cos(r)*o,p.y-4.9,p.z-Math.sin(r)*o),s:V(.12,1.7,28),ry:r});for(const a of[-9.5,9.5])for(const b of[-12,12])st.push({p:V(p.x+Math.cos(r)*a+Math.sin(r)*b,(p.y+2.4+g-4)/2,p.z-Math.sin(r)*a+Math.cos(r)*b),s:V(.7,p.y+2.4-g+4,.7),ry:r})}inst(box,wh,st);inst(box,gl,sg);
const n=39,car=(g,m)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;sc.add(q);return q},bx2=(w,h,d,y,x=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
const body=car(fuseG([bx2(2,.85,2.3,-5.1),bx2(2.06,.22,2.36,-3.1),bx2(.12,1.6,.12,-4,.95,1.1),bx2(.12,1.6,.12,-4,-.95,1.1),bx2(.12,1.6,.12,-4,.95,-1.1),bx2(.12,1.6,.12,-4,-.95,-1.1)]),std('#fff',{roughness:.35})),win=car(bx2(1.92,1.5,2.2,-3.95),gl),arm=car(fuseG([bx2(.12,3,.16,-1.5),bx2(.5,.35,.9,0)]),std('#50585e'));win.instanceMatrix=arm.instanceMatrix=body.instanceMatrix;for(let i=0;i<n;i++)body.setColorAt(i,C(i%3?'#f3f3ef':i%2?'#e8412f':'#2f7fc2'));
return{gl,move:now=>{for(let i=0;i<n;i++){const d=(i/n*2*L+now*5)%(2*L),b=d>L,q=b?2*L-d:d,o=b?-3.6:3.6,p=run(q,o),e=run(Math.min(L,q+2),o),f=run(Math.max(0,q-2),o);M4.makeRotationY(Math.atan2(e.x-f.x,e.z-f.z));M4.setPosition(p);body.setMatrixAt(i,M4)}body.instanceMatrix.needsUpdate=true}}})();

// ---------- 구름산책로: 모양은 지도, 난간까지 9.3 m, 계단은 추정 ----------
const beachFolk=[];{const Y=8.1,rl=[],ps=[],pl=[],led=[],wood=lam('#b79a74',`vec2 q=dP.xz;float b=fract((q.x+q.y)*2.2),w=fwidth((q.x+q.y)*2.2);diffuseColor.rgb*=(.7+.6*texture2D(dt,q/1.7).b)*(1.-.4*smoothstep(.9-w,.96,b)*(1.-smoothstep(.3,.8,w)));`);
for(const q of W.sky){const q2=q.slice(0,-1),m=new T.Mesh(new T.ExtrudeGeometry(new T.Shape(q2.map(p=>new T.Vector2(p[0],p[1]))),{depth:.55,bevelEnabled:false}).rotateX(-Math.PI/2),[wood,conM]);m.position.y=Y-.55;sc.add(m);
const N=q2.length,sea=p=>coast(p[0],-p[1])<-3;for(let i=0;i<N;i++){const a=q2[i],b=q2[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>.2&&(sea(a)||sea(b))){const A=V(a[0],Y,-a[1]),B=V(b[0],Y,-b[1]),up=h=>V(0,h,0);for(const h of[1.15,.8,.45])rl.push(rod(A.clone().add(up(h)),B.clone().add(up(h)),h>1?.05:.025));const k=Math.max(1,Math.round(l/1.8));for(let e=0;e<k;e++){const p=A.clone().lerp(B,e/k);ps.push(rod(p,p.clone().add(up(1.15)),.035))}led.push(A.clone().add(up(.15)))}
let bj=-1,bd=9;for(let j=0;j<N;j++){const e=Math.min(Math.abs(i-j),N-Math.abs(i-j));if(e<4)continue;const d=Math.hypot(q2[j][0]-a[0],q2[j][1]-a[1]);if(d<bd){bd=d;bj=j}}if(bj>i&&bd<6){const x=(a[0]+q2[bj][0])/2,n=(a[1]+q2[bj][1])/2;if(i%3===0&&sea([x,n])){pl.push(rod(V(x,-9,-n),V(x,Y-.9,-n),.42));pl.push({p:V(x,Y-.85,-n),s:V(1.3,.35,1.3)})}if(hsh(i,N)<.75)beachFolk.push({p:V(x+hsh(i,2)*.8-.4,Y,-n+hsh(i,5)*.8-.4),ry:hsh(i,4)*6.3})}}
// 땅 쪽 끝에 내려오는 계단
const ld=q2.filter(p=>!sea(p));if(ld.length){const e=q2[0],nx=q2[Math.min(6,N-1)],x=(e[0]+q2[N-1][0])/2,n=(e[1]+q2[N-1][1])/2,f=V(x-nx[0],0,-(n-nx[1])).normalize(),g=Math.max(gAt(x+f.x*10,-n+f.z*10),1),k=Math.ceil((Y-g)/.34),ry=Math.atan2(f.x,f.z),sl=[];if(k>2){for(let i=0;i<k;i++)sl.push({p:V(x+f.x*(i*.42+.2),Y-(i+1)*.34,-n+f.z*(i*.42+.2)),s:V(2.4,.3,.46),ry});inst(box,conM,sl);for(const s of[-1.15,1.15]){const o=V(f.z*s,0,-f.x*s),a=V(x,Y+1.05,-n).add(o),b=V(x+f.x*k*.42,g+1.05,-n+f.z*k*.42).add(o);rl.push(rod(a,b,.05));for(let i=0;i<=k;i+=4){const p=a.clone().lerp(b,i/k);ps.push(rod(p,p.clone().add(V(0,-1.05,0)),.035))}}}}}
const cy=new T.CylinderGeometry(1,1,1,6);inst(cy,stM,rl);instBy(cy,stM,ps,4000,{d:900});inst(new T.CylinderGeometry(1,1,1,10),conM,pl);glowM.push(pts(led,'#9fd0ff',1.5).material)}

// ---------- 송도해수욕장: 모래밭 모양은 지도, 파라솔과 사람은 추정 ----------
for(const q of W.sands||[W.sand]){const inn=(x,n)=>{let c=false;for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1];if(a[1]>n!==b[1]>n&&x<a[0]+(b[0]-a[0])*(n-a[1])/(b[1]-a[1]))c=!c}return c},w=[],k=[],po=[],mat=[],cc=['#e8412f','#2f7fc2','#ffcf2e','#2f8f86','#f08a35'];
const bx=!W.harbor&&q.length?[Math.min(...q.map(p=>p[0])),Math.max(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[1]))]:W.harbor?[-3070,-2600,-2364,-1930]:[0,0,0,0];
for(let x=bx[0];x<bx[1];x+=6.5)for(let n=bx[2];n<bx[3];n+=6.5){const X=x+hsh(x,n)*2,N=n+hsh(n,x)*2,d=coast(X,-N);if(!inn(X,N)||d<9||d>38||noi(X/45,N/45)<.4)continue;const y=gAt(X,-N),c=cc[(noi(X/60+9,N/60)*13|0)%5];k.push({p:V(X,y+2.35,-N),s:V(1.5,.6,1.5),c});w.push({p:V(X,y+2.35,-N),s:V(1.5,.6,1.5)});po.push({p:V(X,y+1.15,-N),s:V(.035,2.5,.035)});mat.push({p:V(X+.3,y+.05,-N+.5),s:V(1.8,.05,2),ry:hsh(n,x)*.6,c:cc[hsh(x,n+1)*5|0]});if(hsh(x+3,n)<.38)beachFolk.push({p:V(X+1.4+hsh(n,3),y-.02,-N+1),ry:hsh(x,8)*6.3})}
const cone=o=>fuseG([0,1,2,3,4].map(i=>new T.ConeGeometry(1,1,1,1,true,(i*2+o)*Math.PI/5,Math.PI/5))),pm=lam('#fff',D_CLOTH+'/*p*/',{side:T.DoubleSide}),pw=lam('#f6f4ee',D_CLOTH+'/*pw*/',{side:T.DoubleSide});inst(cone(0),pm,k);inst(cone(1),pw,w);inst(new T.CylinderGeometry(1,1,1,5),stM,po);inst(box,lam('#fff',D_CLOTH+'/*m*/'),mat);
// 수영 구역을 나누는 부표
const bu=[];for(let i=0;i<(W.harbor?70:0);i++){const t=i/69,x=-2925+t*255,n=-2330+t*215-22*Math.sin(t*Math.PI);if(coast(x,-n)<-12)bu.push({p:V(x,.12,-n),s:V(.45,.35,.45),c:i%2?'#f5f5f2':'#f07a22'})}inst(new T.SphereGeometry(1,8,6),lam('#fff','/*b*/'),bu)}
crowd(beachFolk,4000,1300);

// ---------- 길가에서 응원하는 사람: 보행로와, 길과 높이가 같은 땅에만 세운다 ----------
{const l=[];for(const k in courses){const c=courses[k],d=W.decks.find(q=>q.c===k);let nx=14;for(let i=2;i<c.P.length-3;i++){if(c.cum[i]<nx)continue;nx=c.cum[i]+4+hsh(i,7)*8;for(const sd of[-1,1]){if((d.r[i]|(d.nf&&RB(c.w[i])?d.nf[i]:0))&(sd<0?1:2))continue;const walk=c.br[i]&&sd>0&&k==='A'&&nam(c.raw[i]),side=!c.br[i]&&!RB(c.w[i]);if(RV&&hsh(i,77)<(RB(c.w[i])?.8:.35))continue;for(let m=0;m<1+hsh(i,sd)*3;m++){if(hsh(i+m,sd*3)>(walk?.42:.75))continue;const f=c.P[i+1].clone().sub(c.P[i]).normalize(),p=c.P[i].clone().addScaledVector(c.S[i],sd*(c.w[i]/2+(side?.6+hsh(m,i)*1.4:walk?.75+hsh(m,i)*1.5:.9+hsh(m,i)*1.6))).addScaledVector(f,m*.75);const g=gAt(p.x,p.z);if(walk)p.y+=.1;else if(side)p.y+=.14;else{if(Math.abs(g-c.P[i].y)>.75)continue;p.y=g-.03}
if(Object.values(courses).some(o=>o!==c&&o.P.some(e=>Math.abs(e.x-p.x)<6&&Math.abs(e.z-p.z)<6&&Math.abs(e.y-p.y)<3)))continue;l.push({p,ry:Math.atan2(-c.S[i].x*sd,-c.S[i].z*sd)+hsh(m,i+4)*.8-.4})}}}}crowd(l,350,420);W.fans=l.length}

// ---------- 전봇대와 전깃줄: 길은 지도, 세운 자리는 추정 ----------
{const po=[],ar=[],tr=[],wi={},lp2=[];for(const c of W.poles)c.forEach(([x,n,z,a],i)=>{const s=hsh(x,n),ry=a,H=9.6,f=[Math.cos(a),-Math.sin(a)],v=[-f[1],f[0]];po.push({p:V(x,z+H/2-.3,-n),s:V(1,H+.6,1)});for(const y of[H-.35,H-1.3])ar.push({p:V(x,z+y,-n),s:V(.1,.1,y>9?1.9:1.4),ry});if(s<.28)tr.push({p:V(x+v[0]*.42,z+H-2.3,-n+v[1]*.42),s:V(.27,.85,.27)});
if(i){const b=c[i-1],fb=[Math.cos(b[3]),-Math.sin(b[3])],vb=[-fb[1],fb[0]],k=Math.floor(x/700)+'_'+Math.floor(n/700),o=wi[k]??=[];for(const[e,h]of[[-.85,9.35],[.0,9.35],[.85,9.35],[-.55,8.35],[.55,8.35]]){const A=V(x+v[0]*e,z+h,-n+v[1]*e),B=V(b[0]+vb[0]*e,b[2]+h,-b[1]+vb[1]*e),g=t=>{const p=A.clone().lerp(B,t);p.y-=.75*4*t*(1-t);return p};for(let t=0;t<5;t++)o.push(g(t/5),g((t+1)/5))}}});
instBy(new T.CylinderGeometry(.11,.18,1,8),conM,po,700,{d:1100});instBy(box,std('#6f777c'),ar,700,{d:700});instBy(new T.CylinderGeometry(1,1,1,9),lam('#8f979b',D_PAINT+'/*t*/'),tr,700,{d:700});
const lm=new T.LineBasicMaterial({color:'#1d2226',transparent:true,opacity:.6,depthWrite:false});for(const k in wi){const o=new T.LineSegments(new T.BufferGeometry().setFromPoints(wi[k]),lm);sc.add(o);o.geometry.computeBoundingSphere();props.push({o,c:o.geometry.boundingSphere.center.clone(),d:900})}}

// ---------- 천마터널 입구 (모양은 추정) ----------
if(courses.A){const c=courses.A,n=c.P.length-1,p=c.P[n],f=p.clone().sub(c.P[n-3]);f.y=0;f.normalize();const g=new T.Group(),s=new T.Shape([[-17,-2],[17,-2],[17,9],[11,12.5],[-11,12.5],[-17,9]].map(a=>new T.Vector2(...a))),h=new T.Path();h.moveTo(6.6,-1.9);h.lineTo(6.6,1.6);h.absarc(0,1.6,6.6,0,Math.PI,false);h.lineTo(-6.6,-1.9);s.holes.push(h);
const face=new T.Mesh(new T.ExtrudeGeometry(s,{depth:2,bevelEnabled:false}),conM);const q=std('#6d675e',{side:T.BackSide,emissive:'#ffc880',emissiveIntensity:.32}),tube=new T.Mesh(new T.CylinderGeometry(6.55,6.55,5,40,1,true).rotateX(Math.PI/2),q);tube.position.set(0,1.6,2.45);const end=new T.Mesh(new T.CircleGeometry(6.6,40).rotateY(Math.PI),new T.MeshBasicMaterial({color:'#1a1510'}));end.position.set(0,1.6,4.9);
const rd=new T.Mesh(new T.PlaneGeometry(12.6,5).rotateX(-Math.PI/2),std('#45474c'));rd.position.set(0,.03,2.4);const sg=new T.Mesh(new T.PlaneGeometry(11,2).rotateY(Math.PI),new T.MeshBasicMaterial({map:tex(704,128,(x,w,h)=>{x.fillStyle='#14603f';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font="800 84px 'Apple SD Gothic Neo','Gothic A1',sans-serif";x.textAlign='center';x.textBaseline='middle';x.fillText('천마터널',w/2,h/2+4)})}));sg.position.set(0,10.3,-.06);
g.add(face,tube,end,rd,sg);g.position.copy(p);g.rotation.y=Math.atan2(f.x,f.z);sc.add(g)}

// ---------- 강변: 갈대, 가로수, 하구둑 수문, 새 (자리와 모양은 추정) ----------
if(W.row?.length){const tk=new T.CylinderGeometry(.11,.19,2.7,7).translate(0,1.3,0),cr=fuseG([[0,3.9,0,1.55],[.95,3.4,.3,1.1],[-.8,3.5,.55,1.15],[.1,3.35,-.95,1.15],[-.2,4.8,.1,1.05]].map(([x,y,z,q])=>new T.IcosahedronGeometry(q,1).translate(x,y,z))),
tr=W.row.map(([x,n,z])=>({p:V(x,z-.1,-n),s:V(1,1,1).multiplyScalar(.95+hsh(x,n)*.5),ry:hsh(n,x)*6.3,c:['#6f9150','#5f8548','#7f9c58','#58793f'][hsh(x,n+5)*4|0]}));
instBy(tk,lam('#5b4a3c',D_PAINT+'/*tk*/'),tr.map(a=>({...a,c:undefined})),350,{d:420,cast:true});instBy(cr,lam('#fff',`vec2 q=side(dP,normalize(dN));float a=texture2D(dt,q/2.1).g,b=texture2D(dt,q/.9).r;diffuseColor.rgb*=(.5+.85*a)*(.6+.8*b);`),tr,350,{d:900,cast:true});}
let river=null;if(RV){
const rt=tex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.lineCap='round';for(let i=0;i<46;i++){const a=10+Math.random()*(w-20),t=14+Math.random()*80,l=(Math.random()-.5)*34,c=['#b79a5c','#a88c50','#c8ae74','#8f8a4c','#9a7f46'][i%5];x.strokeStyle=c;x.lineWidth=2+Math.random()*1.8;x.beginPath();x.moveTo(a,h);x.quadraticCurveTo(a+l*.2,h*.6,a+l,t);x.stroke();if(i%2){x.strokeStyle=['#d9c8a0','#cbb68a','#b9a27a'][i%3];x.lineWidth=6+Math.random()*3;x.beginPath();x.moveTo(a+l,t);x.quadraticCurveTo(a+l*1.15,t+12,a+l*1.1+5,t+32);x.stroke()}else{x.lineWidth=2.6;x.beginPath();x.moveTo(a+l*.35,h*.62);x.quadraticCurveTo(a+l*.5+16,h*.45,a+l*.5+30,h*.56);x.stroke()}}});
const rg=(()=>{const p=[],n=[],u=[];for(let i=0;i<5;i++){const a=i*1.257+.3,c=Math.cos(a),s=Math.sin(a),ox=Math.cos(i*2.4)*.75,oz=Math.sin(i*2.4)*.75,w=1.25,q=[[-w,0],[w,0],[w,1],[-w,0],[w,1],[-w,1]];for(const[x,y]of q){p.push(ox+c*x,y,oz+s*x);n.push(0,1,0);u.push(x/w*.5+.5,y)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g})();
const rm=new T.MeshLambertMaterial({map:rt,alphaTest:.42,side:T.DoubleSide});rm.onBeforeCompile=q=>{q.uniforms.wt=U.t;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float wt;').replace('#include <begin_vertex>','vec3 transformed=position;{float h=instanceMatrix[3].x*.11+instanceMatrix[3].z*.07;transformed.x+=(.1*sin(wt*1.3+h)+.05*sin(wt*3.1+h*3.))*position.y*position.y;}')};
instBy(rg,rm,W.reed.map(([x,n,z])=>({p:V(x,z-.12,-n),s:V(1,1.7+hsh(x,n)*.95,1),ry:hsh(n,x)*6.3,c:['#ffffff','#f0e6cf','#e2dcb8','#fff4dc'][hsh(x+1,n)*4|0]})),220,{d:60,recv:false});
// 하구둑: 기둥 사이 수문
const pi=[],gt=[],ho=[],wk=[];for(const[x,n,ux,un,N,w]of W.dam){const ry=Math.atan2(un,ux);for(let i=0;i<=N;i++){const P=(d,y)=>V(x+ux*d,y,-(n+un*d)),d=i*w;pi.push({p:P(d,5),s:V(4,24,13),ry});ho.push({p:P(d,19.5),s:V(5.4,5.2,9),ry},{p:P(d,22.5),s:V(6.2,.8,10),ry});if(i<N){gt.push({p:P(d+w/2,1.2),s:V(w-4,6,1.2),ry});wk.push({p:P(d+w/2,16.4),s:V(w-4,1.3,3.2),ry})}}}
inst(box,conM,pi);inst(box,lam('#e9ecec',D_PAINT+'/*ho*/'),ho);inst(box,lam('#3f6f86',D_PAINT+'/*gt*/'),gt);inst(box,lam('#c9d0d2',D_PAINT+'/*wk*/'),wk);
// 사장교(화명대교): 가운데 기둥 하나, 한 줄 케이블
if(W.stay?.length){const py=[],cb=[];for(const[x,n,ux,un,y,h,sp]of W.stay){const ry=Math.atan2(un,ux),P=(d,v)=>V(x+ux*d,v,-(n+un*d));py.push({p:P(0,y/2-4),s:V(7,y+6,9),ry},{p:P(0,y+h*.36),s:V(4.6,h*.72+1,2.8),ry},{p:P(0,y+h*.85),s:V(3.6,h*.3,2.5),ry});for(let i=1;i<=14;i++)for(const sd of[-1,1])cb.push(rod(P(sd*(i/14*(sp-8)+4),y+.3),P(0,y+h*(.56+.41*i/14)),.17))}
inst(box,conM,py);inst(new T.CylinderGeometry(1,1,1,6),lam('#f1f0ea',D_PAINT+'/*cb*/'),cb)}
// 물오리와 날아가는 새
const dk=[];for(const k in courses){const c=courses[k];for(let i=0;i<c.P.length;i+=9)for(const sd of[-1,1]){if(hsh(i,sd+4)>.5)continue;const d=18+hsh(i,sd)*70,p=c.P[i].clone().addScaledVector(c.S[i],sd*d);if(coast(p.x,p.z)>-7)continue;for(let m=0;m<2+hsh(i,9)*6;m++)dk.push({p:V(p.x+hsh(m,i)*9,.02,p.z+hsh(i,m)*9),ry:hsh(m+2,i)*6.3,s:V(1,1,1).multiplyScalar(1.1+hsh(m,3)*.4),c:hsh(i,1)<.5?'#4a4038':'#dedad0'})}}
instBy(fuseG([new T.SphereGeometry(.24,8,6).scale(.75,.6,1.35).translate(0,.1,0),new T.SphereGeometry(.1,7,5).translate(0,.36,.3),new T.CylinderGeometry(.045,.07,.24,5).translate(0,.24,.27),new T.ConeGeometry(.035,.13,5).rotateX(Math.PI/2).translate(0,.34,.43)]),lam('#fff','/*dk*/'),dk,400,{d:0});
const bn=42,bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute([0,0,.55,-.18,0,0,0,0,-.5,0,0,.55,0,0,-.5,.18,0,0,-.12,0,.2,-1.3,0,-.12,-.1,0,-.2,.12,0,.2,.1,0,-.2,1.3,0,-.12],3));
const bm2=new T.MeshBasicMaterial({color:'#2b2f38',side:T.DoubleSide,fog:true});bm2.onBeforeCompile=q=>{q.uniforms.wt=U.t;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nuniform float wt;').replace('#include <begin_vertex>','vec3 transformed=position;transformed.y+=abs(position.x)*.75*sin(wt*7.+float(gl_InstanceID)*.9);')};
const bi=new T.InstancedMesh(bg,bm2,bn);bi.frustumCulled=false;sc.add(bi);
river=(now,cam)=>{for(let i=0;i<bn;i++){const f=i/14|0,k=i%14,a=now*.045*(f%2?1:-1)+f*2.2,r=150+f*70,x=cam.position.x+Math.cos(a)*r,z=cam.position.z+Math.sin(a)*r,hd=Math.atan2(-Math.sin(a)*(f%2?1:-1),Math.cos(a)*(f%2?1:-1)),b=(k+1>>1)*2.3,sd=(k%2?1:-1)*b*.8;M4.makeRotationY(hd);M4.scale(V(1.25,1.25,1.25));M4.setPosition(x+Math.cos(hd)*sd-Math.sin(hd)*b,42+f*13+Math.sin(now*.3+k)*.8,z-Math.sin(hd)*sd-Math.cos(hd)*b);bi.setMatrixAt(i,M4)}bi.instanceMatrix.needsUpdate=true}}

// ---------- 하늘과 바다 ----------
const dome=new T.Mesh(new T.SphereGeometry(20000,32,20),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:GL+`varying vec3 d;void main(){vec3 v=normalize(d),c=sky(v);float s=max(dot(v,sun),0.);
if(v.y>.01){vec2 p=v.xz/(v.y+.16);float k=fb(p*1.25+t*.006),e=fb(p*1.25+sun.xz*.12+t*.006);float a=smoothstep(.52,.8,k)*smoothstep(.02,.2,v.y);vec3 q=cl*(1.-.35*smoothstep(.4,.9,e))+sunC*max(k-e+.08,0.)*1.6;c=mix(c,q,a*mix(.88,.3,night));
vec2 g=v.xz/(v.y+.4)*150.;float r=h2(floor(g));c+=smoothstep(.45,1.,night)*(1.-a)*step(.994,r)*smoothstep(.26,.0,length(fract(g)-.5))*vec3(1.4);}
c+=sunC*smoothstep(.9988,.9993,s)*4.*(1.-smoothstep(.3,.6,night)*.95);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));dome.renderOrder=-1;dome.frustumCulled=false;sc.add(dome);
{const b=new Uint8Array(D.length*4);for(let i=0;i<D.length;i++){b[i*4]=cl(.75+D[i]/2.5/64)*255;b[i*4+3]=255}const t=new T.DataTexture(b,GN,GM);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;U.hm.value=t}
const sea=new T.Mesh(new T.PlaneGeometry(40000,40000).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:GL+`varying vec3 w;uniform vec3 deep,shal;uniform sampler2D hm;uniform float lamp;
float wv(vec2 p){return n2(p*.11+t*vec2(.25,.17))*1.7+n2(p*.31-t*vec2(.3,.42))*.75+n2(p*.95+t*vec2(.7,-.5))*.26;}
void main(){vec3 e=cameraPosition-w;float D=length(e);e/=D;float k=1./(1.+D*.0035);vec2 q=w.xz;float a=wv(q),z=.35;
vec3 n=normalize(vec3((a-wv(q+vec2(z,0)))*k,z*1.5,(a-wv(q+vec2(0,z)))*k));vec3 r=reflect(-e,n);r.y=abs(r.y);
vec2 u=vec2(q.x-(${X0.toFixed(1)}),-q.y-(${N0.toFixed(1)}))/vec2(${(CS*W.cx).toFixed(1)},${(CS*W.cy).toFixed(1)});float h=.1;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)h=texture2D(hm,u).r;
float f=.03+.97*pow(1.-max(dot(n,e),0.),5.);vec3 b=mix(deep,shal,smoothstep(.5,.78,h));b+=shal*max(a-1.4,0.)*.14;
vec3 c=mix(b,sky(r),clamp(f,0.,.85));float s=max(dot(r,sun),0.);c+=sunC*(pow(s,260.)*5.+pow(s,30.)*.28)*(1.-night*.6);
float az=atan(r.x,r.z)*46.,li=smoothstep(.5,.95,n2(vec2(az,7.)))*.8+smoothstep(.55,.95,n2(vec2(az*3.1,3.)))*.6;vec3 lc=mix(vec3(1.,.66,.32),vec3(.55,.6,1.),step(.68,n2(vec2(az*.5,1.))));
c+=lc*li*lamp*exp(-r.y*7.)*f*(.35+.9*smoothstep(1.1,1.9,a))*.75;
float o=smoothstep(.66,.78,h+.05*sin(t*.9+h*46.+a*2.)+.05*(a-1.2));c=mix(c,mix(vec3(.9),hor,.4)*(1.-night*.65),o*${RV?'.16':'.55'}*smoothstep(.35,.65,n2(q*.6+t*.2)+o*.25));
c=mix(sky(normalize(vec3(-e.x,.015,-e.z))),c,exp(-D*D*1.5e-8));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));sc.add(sea);

// ---------- 시간대 ----------
sc0.fog=new T.FogExp2(0xffffff,.00013);
const sunL=new T.DirectionalLight('#fff',3),hemi=new T.HemisphereLight('#fff','#888',1),spot=new T.SpotLight('#fff2d0',0,60,.5,.7,1.2);
sunL.castShadow=true;sunL.shadow.mapSize.setScalar(phone?1024:2048);Object.assign(sunL.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:40,far:260});sunL.shadow.bias=-.00008;sunL.shadow.normalBias=.018;sc.add(sunL,sunL.target,hemi,spot,spot.target);
let M=MODE.dusk;
const setMode=k=>{M=MODE[k];for(const q of['top','hor','sunC','cl','deep','shal'])U[q].value.set(M[q]);U.sun.value.set(...M.sun).normalize();U.night.value=M.night;U.win.value=M.win;U.lamp.value=M.lamp;sunL.color.set(M.lc);sunL.intensity=M.i;hemi.color.set(M.hs);hemi.groundColor.set(M.hg);hemi.intensity=M.hi;sc0.fog.color.set(M.fog);lampM.emissiveIntensity=M.lamp*2.5;glowM.forEach(m=>{m.opacity=Math.min(1,M.lamp);m.visible=M.lamp>.05});pool.opacity=M.lamp*.3;pool.visible=M.lamp>.05;spot.intensity=M.lamp*55;ren.toneMappingExposure=M.ex;cabM.emissiveIntensity=M.lamp*.75;cabLoop.gl.emissiveIntensity=M.lamp*.7};
const frame=(now,cam,a,dt)=>{U.t.value=now;const ld=U.sun.value.clone();ld.y=Math.max(ld.y,.34);sunL.target.position.copy(a.p).addScaledVector(a.f,14);sunL.position.copy(sunL.target.position).addScaledVector(ld.normalize(),150);spot.position.copy(a.p).addScaledVector(a.f,.7);spot.position.y+=1;spot.target.position.copy(a.p).addScaledVector(a.f,14);dome.position.set(cam.position.x,0,cam.position.z);sea.position.set(cam.position.x,0,cam.position.z);
U.led.value.setHSL(.62+Math.sin(now*.13)*.14,.75,.66);cabM.emissive.copy(U.led.value);ledP.material.color.copy(U.led.value);redP.material.opacity=M.lamp*(.35+.65*(Math.sin(now*2.4)>0));
cabLoop.move(now);river?.(now,cam);{const t5=now%5,t10=now%10,L=Math.min(1,M.lamp+.25);for(const f of flash)f.m.opacity=L*(f.k==='red'?t5<.6:f.k==='white'?t5>1.2&&t5<1.8:t10<3&&t10%1<.45?1:0)}ships.forEach((s,i)=>{s.position.y=Math.sin(now*.5+i)*.25});lod(cam.position.x,cam.position.z)};
const quality=q=>{if(q>=1){NEAR=1024}if(q>=2){ren.shadowMap.enabled=false;sunL.castShadow=false;for(const c of chunks)if(c.town)c.town.userData.lim=2600}lim=q>=2};let lim=false;
const cull=cam=>{for(const p of props)p.o.visible=Math.hypot(p.c.x-cam.position.x,p.c.z-cam.position.z)<(lim?.6:1)*p.d+500;for(const c of chunks)if(c.town)c.town.visible=!lim||Math.hypot(c.x-cam.position.x,c.z-cam.position.z)<3000};
const dispose=()=>{sc0.remove(sc);const tx=m=>{for(const k in m){const t=m[k];if(t&&t.isTexture&&t!==DT)t.dispose()}m.dispose()};sc.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();if(o.material)[].concat(o.material).forEach(tx)});for(const c of chunks){c.far.g.dispose();c.far.t.dispose();c.near?.g.dispose();c.near?.t?.dispose()}sunL.shadow.map?.dispose();U.hm.value?.dispose();chunks.length=0};
return{dir,dispose,courses,gAt,lod,setMode,frame,quality,cull,harbor:{side,hw},W}}
