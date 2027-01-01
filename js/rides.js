// 상점의 탈것. 앞은 +z, 단위는 m. rider.js가 도구(h)를 넘겨 주면 탈것별로 만드는 함수를 돌려준다.
import {T,V,cl,tex,box} from './base.js';
// 점 사이를 부드럽게 잇는 곡선 함수. k=[[위치, 값]...]
const cv=k=>x=>{const n=k.length;if(x<=k[0][0])return k[0][1];if(x>=k[n-1][0])return k[n-1][1];let i=0;while(x>k[i+1][0])i++;const m=j=>{const a=k[Math.max(0,j-1)],b=k[Math.min(n-1,j+1)];return(b[1]-a[1])/(b[0]-a[0])},d=k[i+1][0]-k[i][0],t=(x-k[i][0])/d,u=1-t;return k[i][1]*(1+2*t)*u*u+m(i)*d*t*u*u+k[i+1][1]*t*t*(3-2*t)-m(i+1)*d*t*t*u};
// 단면을 이어 붙인 매끈한 몸통. f(t,u)는 [x,y,z], u=0은 +x쪽, .25는 위, .75는 아래
const loft=(f,R,n,u0=0,u1=1)=>{const p=[],uv=[],ix=[];for(let j=0;j<=R;j++)for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;p.push(...f(j/R,u));uv.push(u,j/R);if(i<n&&j<R){const v=j*(n+1)+i;ix.push(v,v+1,v+n+1,v+1,v+n+2,v+n+1)}}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();if(u1-u0>.999){const N=g.attributes.normal;for(let j=0;j<=R;j++){const a=j*(n+1),b=a+n,v=V().fromBufferAttribute(N,a).add(V().fromBufferAttribute(N,b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}}return g};
const lathe=(pts,n=32)=>new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),n);
const TAU=Math.PI*2;

export function rides(h){const{ghost,gm,lean,mt,mp,add,bar,ball,link,bk,si,wt}=h;
const tube=(pts,r,m,par=lean,seg=26)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),seg,r,8),m,null,par);
const caps=(a,b,r,m)=>{bar(a,b,r,m);ball(a,r,m);ball(b,r,m)};
const ch=mt('#dfe6ea',{roughness:.16,metalness:.95});
// 로드 자전거 바퀴: 깊은 림, 살, 디스크 로터
const wheel=(z,r,rimM,lineM,wallM)=>{const w=new T.Group();w.position.set(0,r,z);lean.add(w);const R=Math.PI/2;
add(new T.TorusGeometry(r-.015,.015,8,52).rotateY(R),bk,null,w);if(wallM)add(new T.TorusGeometry(r-.027,.0135,6,52).rotateY(R),wallM,null,w);
add(lathe([[r-.03,-.0125],[r-.05,-.014],[r-.085,-.006],[r-.088,0],[r-.085,.006],[r-.05,.014],[r-.03,.0125]],48).rotateZ(R),rimM,null,w);
for(const x of[-1,1])add(new T.TorusGeometry(r-.058,.0028,4,64).rotateY(R),lineM,[x*.0125,0,0],w);
add(lathe([[.001,-.05],[.014,-.05],[.014,-.036],[.026,-.034],[.026,-.026],[.014,-.022],[.014,.022],[.026,.026],[.026,.034],[.014,.036],[.014,.05],[.001,.05]],16).rotateZ(R),ch,null,w);
for(let i=0;i<20;i++){const a=i/20*TAU,s=i%2?1:-1,q=add(new T.CylinderGeometry(.0017,.0017,1,4),ch,null,w),b=a+s*.16;link(q,V(s*.028,Math.cos(b)*.024,Math.sin(b)*.024),V(0,Math.cos(a)*(r-.084),Math.sin(a)*(r-.084)),1)}
const ro=add(new T.TorusGeometry(.062,.011,4,40).rotateY(R),ch,[-.04,0,0],w);ro.scale.x=.12;return{w,r}};
// 자동차형 바퀴: 둥근 타이어와 다섯 갈래 휠
const disc=(x,z,r,wd,m,cap=ch)=>{const w=new T.Group(),R=Math.PI/2,k=wd/2;w.position.set(x,r,z);lean.add(w);
add(lathe([[r*.6,-k*.92],[r*.72,-k],[r*.9,-k*.96],[r*.975,-k*.74],[r,-k*.4],[r,k*.4],[r*.975,k*.74],[r*.9,k*.96],[r*.72,k],[r*.6,k*.92]],44).rotateZ(R),bk,null,w);
add(lathe([[r*.64,-k*.95],[r*.6,-k*1.0],[r*.57,-k*.8],[r*.55,-k*.35],[r*.55,k*.35],[r*.57,k*.8],[r*.6,k*1.0],[r*.64,k*.95]],44).rotateZ(R),ch,null,w);
add(new T.CylinderGeometry(r*.54,r*.54,k*.5,28).rotateZ(R),bk,null,w);
for(let i=0;i<5;i++){const a=i/5*TAU,b=add(box,m,[0,Math.cos(a)*r*.3,Math.sin(a)*r*.3],w);b.scale.set(k*1.66,r*.5,r*.17);b.rotation.x=a}
for(const s of[-1,1]){const c=add(new T.SphereGeometry(r*.17,18,10),cap,[s*k*.82,0,0],w);c.scale.x=.5}return{w,r}};
const eye=(p,r,m,par,look=[0,0,1])=>{const d=V(...look).normalize(),at=(k,u=0,x=0)=>[p[0]+d.x*r*k+x*r,p[1]+d.y*r*k+u*r,p[2]+d.z*r*k];const b=(c,q,M)=>add(new T.SphereGeometry(q,20,14),M,c,par);b(p,r,wt);b(at(.34),r*.76,m);b(at(.58),r*.54,bk);b(at(.98,.3,.2),r*.16,h.hi);b(at(1.02,-.18,-.16),r*.08,h.hi)};
const saddle=(y,z,m,w=.068,l=.27)=>{const g=loft((t,u)=>{const a=u*TAU,q=t*2-1,half=cv([[0,.0],[.04,w*.72],[.2,w],[.42,w*.62],[.7,w*.3],[.95,w*.24],[1,0]])(t),H=cv([[0,0],[.05,.02],[.3,.026],[.9,.018],[1,0]])(t),s=Math.sin(a);return[Math.cos(a)*half,y+(s>0?s*H:s*H*.8)+.012*q*q+(s>0?-.006*Math.exp(-((Math.cos(a)*half/.012)**2)):0),z+(t-.45)*l]},26,22);return add(g,m)};
const label=(w,hh,f,p,sx,sy,rx=0,ry=0)=>{if(ghost)return;const q=add(new T.PlaneGeometry(sx,sy),mp(tex(w,hh,f),{roughness:.4}),p);q.rotation.set(rx,ry,0);return q};

return{
bike(gold){
const fr=gold?mt('#ffbf2b',{roughness:.17,metalness:.96,emissive:'#7a4300',emissiveIntensity:.35}):mt('#ff4a2c',{roughness:.2,metalness:.12}),ac=gold?mt('#fff6e0',{roughness:.5}):mt('#fff',{roughness:.3}),tape=gold?ac:mt('#15191e',{roughness:.85}),cb=mt('#1b2026',{roughness:.3,metalness:.3}),rb=mt('#ff3b2f',{emissive:'#ff1a0a',emissiveIntensity:1.1});
const wl=[-.5,.52].map(z=>wheel(z,.345,gold?fr:cb,gold?ac:fr,gold?mt('#f2e3c4',{roughness:.8}):null)),bb=[0,.29,-.06],st=[0,.8,-.22],hd=[0,.83,.365],hb=[0,.69,.4];
const tp=(a,b,r0,r1,m,sx=.8)=>{const d=V(...b).sub(V(...a)),q=add(new T.CylinderGeometry(r1,r0,d.length(),18),m);link(q,V(...a),V(...b),1);q.scale.set(sx,1,1);return q};
tp(bb,st,.022,.018,fr);tp(bb,hb,.034,.03,fr);tp(st,hd,.017,.022,fr);tp(hb,hd,.032,.026,fr,.9);ball(bb,.036,fr,[1.25,1,1]);ball(st,.022,fr);
for(const x of[-1,1]){tube([[x*.022,.3,-.1],[x*.045,.315,-.26],[x*.052,.345,-.5]],.0115,fr);tube([[x*.012,.7,-.205],[x*.036,.56,-.32],[x*.052,.345,-.5]],.008,fr);tube([[x*.026,.69,.405],[x*.05,.6,.44],[x*.053,.47,.485],[x*.052,.345,.52]],.0125,gold?fr:cb);ball([x*.052,.345,-.5],.016,cb);ball([x*.052,.345,.52],.016,cb)}
ball([0,.69,.402],.034,fr,[1,.8,1]);
// 안장, 핸들, 브레이크 손잡이
tp([0,.79,-.217],[0,.915,-.258],.0135,.0135,cb,1);saddle(.93,-.26,gold?ac:cb);for(const x of[-1,1])tube([[x*.018,.918,-.33],[x*.02,.905,-.27],[x*.014,.92,-.18]],.0035,ch,lean,10);
tp(hd,[0,.855,.372],.022,.02,cb,1);tp([0,.855,.37],[0,.935,.45],.016,.017,cb,1);tube([[-.19,.94,.45],[-.1,.94,.45],[.1,.94,.45],[.19,.94,.45]],.0135,cb);
for(const x of[-1,1]){tube([[x*.1,.94,.45],[x*.18,.941,.452],[x*.21,.94,.49],[x*.213,.925,.55],[x*.214,.88,.582],[x*.214,.835,.565],[x*.214,.815,.51],[x*.214,.813,.455]],.0165,tape);const hq=ball([x*.212,.957,.55],.022,cb,[.85,1,2]);hq.rotation.x=-.35;ball([x*.212,.985,.588],.016,cb,[.8,1.2,.9]);tube([[x*.212,.955,.588],[x*.212,.91,.615],[x*.212,.86,.607],[x*.212,.835,.59]],.0055,ch)}
const cp=add(box,cb,[0,.965,.5]);cp.scale.set(.05,.012,.075);cp.rotation.x=-.25;const cs=add(box,mt('#9fd9c0',{emissive:'#5fc79c',emissiveIntensity:.5}),[0,.9725,.499]);cs.scale.set(.04,.003,.056);cs.rotation.x=-.25;
// 구동계: 이중 체인링, 스프라켓, 체인, 변속기
const R=Math.PI/2;for(const[x,r]of[[.05,.088],[.042,.066]]){add(new T.TorusGeometry(r,.0055,5,48).rotateY(R),gold?fr:ch,[x,.29,-.06])}for(let i=0;i<4;i++){const q=add(box,cb,[.046,.29,-.06]);q.scale.set(.007,.15,.016);q.rotation.x=i*Math.PI/4}
for(let i=0;i<5;i++)add(new T.CylinderGeometry(.046-i*.006,.046-i*.006,.0035,26).rotateZ(R),ch,[.03+i*.005,.345,-.5]);
bar([.05,.378,-.065],[.045,.381,-.503],.0042,ch);tube([[.05,.202,-.055],[.046,.215,-.3],[.045,.222,-.47],[.045,.245,-.505],[.045,.275,-.48],[.045,.305,-.5]],.0042,ch);for(const[y,z]of[[.235,-.475],[.282,-.492]])add(new T.CylinderGeometry(.018,.018,.008,16).rotateZ(R),cb,[.045,y,z]);bar([.055,.235,-.475],[.055,.325,-.5],.008,cb);
for(const z of[-.455,.475])ball([-.055,.395,z],.018,cb,[.7,1.5,1]);
// 물통, 안장 가방, 불빛
const bt=(a,b)=>{const A=V(...a),B=V(...b),q=add(lathe([[.001,-.095],[.033,-.095],[.036,-.088],[.036,-.01],[.031,0],[.036,.012],[.036,.055],[.022,.075],[.022,.085],[.012,.088],[.012,.1],[.001,.1]],20),gold?ac:wt);link(q,A,B,1);q.scale.set(1,1,1);const k=add(new T.CylinderGeometry(.0365,.0365,.04,20),gold?fr:mt('#2f8fd6'));link(k,A.clone().lerp(B,.25),A.clone().lerp(B,.47),1)};bt([0,.44,.03],[0,.585,.19]);bt([0,.46,-.07],[0,.645,-.13]);
ball([0,.875,-.335],.04,cb,[.85,.9,1.4]);ball([0,.875,-.392],.0145,rb,[1.4,1,.6]);
if(gold){for(const x of[-1,1]){const c=ball([x*.03,.77,.385],.014,h.ruby,[.5,1.1,1])}const c=add(lathe([[.001,0],[.02,0],[.026,.03],[.02,.012],[.001,.012]],5),fr,[0,.79,.408]);c.rotation.x=1.3}
return{wl,hip:[1,-.25],la:.76,hand:[.212,.975,.53],ped:[.29,-.06,.165,.12],cam:5.1}},

trike(){const r=mt('#e5203a',{roughness:.18}),y=mt('#ffc928',{roughness:.25}),b=mt('#2a8be0',{roughness:.25}),R=Math.PI/2;
const wh=(x,z,q,wd)=>{const w=new T.Group();w.position.set(x,q,z);lean.add(w);const k=wd/2;add(lathe([[q*.74,-k],[q*.93,-k],[q,-k*.5],[q,k*.5],[q*.93,k],[q*.74,k]],48).rotateZ(R),bk,null,w);for(const s of[-1,1]){const o=add(new T.TorusGeometry(q*.83,q*.05,8,48).rotateY(R),wt,[s*k,0,0],w);o.scale.x=.3}
add(lathe([[q*.76,-k*.9],[q*.66,-k*.95],[q*.62,-k*.4],[q*.62,k*.4],[q*.66,k*.95],[q*.76,k*.9]],48).rotateZ(R),y,null,w);for(let i=0;i<6;i++){const a=i/6*TAU,s=add(new T.CylinderGeometry(q*.045,q*.07,q*.56,10),y,[0,Math.cos(a)*q*.37,Math.sin(a)*q*.37],w);s.rotation.x=a}add(new T.CylinderGeometry(q*.17,q*.17,wd*1.15,20).rotateZ(R),r,null,w);for(const s of[-1,1])add(new T.SphereGeometry(q*.1,14,10),ch,[s*wd*.58,0,0],w);return{w,r:q}};
const wl=[wh(0,.45,.31,.062),wh(-.33,-.42,.19,.075),wh(.33,-.42,.19,.075)];
const fend=(x,z,q,wd,a0,a1)=>add(loft((t,u)=>{const a=a0+(a1-a0)*t,c=(u-.25)*2*Math.PI,k=q+.035+.012*Math.cos(c);return[x+Math.sin(c)*wd,q+Math.sin(a)*k,z+Math.cos(a)*k]},24,8,0,.5),h.two(r));
fend(0,.45,.31,.055,.25,2.5);for(const s of[-1,1])fend(s*.33,-.42,.19,.06,.3,2.7);
for(const x of[-1,1]){tube([[x*.055,.31,.45],[x*.06,.5,.41],[x*.05,.66,.37],[0,.715,.355]],.016,r)}caps([0,.66,.36],[0,.79,.325],.032,r);
tube([[0,.7,.34],[0,.56,.2],[0,.4,0],[0,.32,-.2],[0,.27,-.4]],.036,r);caps([-.3,.19,-.42],[.3,.19,-.42],.022,ch);tube([[0,.33,-.16],[0,.4,-.24],[0,.47,-.28]],.026,r);
// 안장과 등받이
ball([0,.49,-.28],.19,bk,[1,.28,1.05]);ball([0,.515,-.28],.17,r,[1,.24,1.05]);for(const x of[-1,1])tube([[x*.1,.46,-.4],[x*.12,.6,-.5],[x*.11,.72,-.52]],.012,ch);const bq=ball([0,.72,-.52],.16,r,[1.1,.62,.2]);bq.rotation.x=-.12;
// 핸들, 술, 벨, 전조등
tube([[-.27,.865,.27],[-.18,.872,.3],[-.06,.83,.325],[0,.81,.325],[.06,.83,.325],[.18,.872,.3],[.27,.865,.27]],.016,ch,lean,40);for(const x of[-1,1]){caps([x*.18,.872,.298],[x*.275,.865,.27],.025,b);[r,y,b,wt,mt('#35b779')].forEach((m,i)=>{const a=(i-2)*.03;tube([[x*.29,.865,.27],[x*(.33+Math.abs(a)*.3),.84,.26+a*.6],[x*(.345),.76,.25+a*1.3],[x*(.34+a*.3),.68-i%2*.03,.245+a*1.7]],.005,m,lean,10)})}
add(lathe([[.001,.034],[.016,.032],[.028,.022],[.033,.004],[.034,0],[.001,0]],22),ch,[.11,.872,.318]);ball([.11,.912,.318],.006,ch);ball([0,.74,.415],.055,ch,[1,1,.8]);ball([0,.74,.44],.044,h.lamp,[1,1,.6]);
// 뒤 짐칸: 뚜껑 달린 나무 상자
const wd=mp(tex(128,128,(x,w,q)=>{x.fillStyle='#b9793f';x.fillRect(0,0,w,q);for(let i=0;i<60;i++){x.strokeStyle=`rgba(${i%2?'70,35,10':'235,180,120'},.18)`;x.lineWidth=1+Math.random()*2;const Y=Math.random()*q;x.beginPath();x.moveTo(0,Y);x.bezierCurveTo(40,Y+6,80,Y-6,w,Y+2);x.stroke()}x.fillStyle='rgba(40,20,5,.6)';for(let i=1;i<3;i++)x.fillRect(0,i*q/3,w,3)}),{roughness:.7});const B=(p,s,m)=>{const q=add(box,m,p);q.scale.set(...s);return q};B([0,.33,-.66],[.36,.2,.24],wd);B([0,.435,-.66],[.385,.022,.265],wd);for(const x of[-.12,.12])B([x,.335,-.66],[.028,.215,.25],bk);B([0,.41,-.79],[.05,.05,.012],ch);for(const x of[-.15,.15])ball([x,.3,-.785],.02,h.red,[1,1,.5]);
return{wl,hip:[.64,-.27],la:.12,hand:[.225,.89,.285],ped:[.31,.45,.1,.15],cam:4.6}},

car(){const Z0=-1.74,ZL=3.5,W=cv([[-1.74,.4],[-1.6,.54],[-1.2,.625],[-.4,.64],[.4,.64],[1,.61],[1.5,.5],[1.76,.34]]),TP=cv([[-1.74,.7],[-1.55,.83],[-1.15,.945],[-.8,.95],[0,.91],[.45,.95],[1,.91],[1.45,.8],[1.76,.62]]),BT=cv([[-1.74,.48],[-1.5,.34],[-1,.27],[1,.27],[1.5,.33],[1.76,.44]]);
// 모서리가 둥근 네모 단면을 둘레 길이로 고르게 나눈다
const N=400,P=[...Array(N+1)].map((_,i)=>{const a=i/N*TAU,c=Math.cos(a),s=Math.sin(a);return[Math.sign(c)*Math.abs(c)**.5,Math.sign(s)*Math.abs(s)**.62]}),L=[0];for(let i=1;i<=N;i++)L[i]=L[i-1]+Math.hypot((P[i][0]-P[i-1][0])*.62,(P[i][1]-P[i-1][1])*.32);
const sec=u=>{const q=((u%1)+1)%1*L[N];let i=1;while(i<N&&L[i]<q)i++;const t=(q-L[i-1])/(L[i]-L[i-1]||1);return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]};
const C0=-.86,C1=.42,surf=(t,u,dip)=>{const z=Z0+ZL*t,e=Math.min(1,Math.min(t,1-t)/.012),q=sec(u),w=W(z)*(.35+.65*Math.sqrt(e)),a=TP(z),b=BT(z),m=(a+b)/2;let y=m+(a-b)/2*q[1]*(.35+.65*Math.sqrt(e));if(dip&&z>C0&&z<C1&&q[1]>.3&&Math.abs(q[0])<.76)y=.6;const s=q[1]<0?1-.1*q[1]*q[1]:1-.05*q[1]*q[1];return[q[0]*w*s,y,z]};
const U=x=>x/L[N],mapT=!ghost&&tex(1024,1024,(x,w,q)=>{const X=d=>(.25+U(d))*w,Y=z=>(1-(z-Z0)/ZL)*q;x.fillStyle='#d3142c';x.fillRect(0,0,w,q);x.fillStyle='#fff';for(const s of[-1,1])x.fillRect(X(s*.115)-U(.055)*w,0,U(.11)*w,q);
x.fillStyle='#2a1c16';x.fillRect(X(-.5),Y(C1),X(.5)-X(-.5),Y(C0)-Y(C1));x.strokeStyle='rgba(40,0,5,.65)';x.lineWidth=3;x.strokeRect(X(-.4),Y(1.36),X(.4)-X(-.4),Y(.56)-Y(1.36));x.strokeRect(X(-.42),Y(-1.02),X(.42)-X(-.42),Y(-1.5)-Y(-1.02));
for(const s of[-1,1]){const a=s>0?0:.5*w;x.strokeRect(a-(s>0?0:.06*w),Y(.34),.06*w,Y(-.5)-Y(.34));x.fillStyle='rgba(20,0,0,.75)';for(let i=0;i<4;i++)x.fillRect(X(s*.27)-14,Y(1.1-i*.07),28,5)}});
const body=h.paint(mapT);add(loft((t,u)=>surf(t,u,1),104,92),body);for(const t of[0,1]){const z=Z0+ZL*t,q=ball([0,(TP(z)+BT(z))/2,z],.1,h.red0,[W(z)*3.3,(TP(z)-BT(z))*1.6,.1])}
// 조종석 테두리
const lp=[];for(let i=0;i<=44;i++){const a=i/44*TAU,c=Math.cos(a),s=Math.sin(a),xx=Math.sign(c)*Math.abs(c)**.35*.475,z=(C0+C1)/2+Math.sign(s)*Math.abs(s)**.35*(C1-C0)/2;let u=.25-U(xx);const p=surf((z-Z0)/ZL,u,0);lp.push([p[0],p[1]+.004,z])}tube(lp,.021,bk,lean,120);
// 흙받이와 바퀴
for(const x of[-1,1])for(const z of[-.95,.95]){add(loft((t,u)=>{const a=.1+(Math.PI-.2)*t,c=u*TAU,k=.395+Math.sin(c)*.05,f=Math.sin(Math.PI*cl(t,.02,.98))**.35;return[x*(.52+.08*f)+Math.cos(c)*.155*(.55+.45*f),.335+Math.sin(a)*k*(1+.04*f),z+Math.cos(a)*k*1.06]},30,18),h.red0)}
// 전조등, 그릴, 범퍼
for(const x of[-1,1]){const g=ball([x*.5,.68,1.35],.115,h.red0,[1,1,1.7]);add(new T.TorusGeometry(.096,.014,10,32),ch,[x*.5,.69,1.515]);ball([x*.5,.69,1.5],.092,h.lamp,[1,1,.5]);ball([x*.33,.5,1.66],.042,h.amber,[1,1,.6]);
for(const[y,m]of[[.68,h.red],[.57,h.amber]]){add(new T.TorusGeometry(.05,.009,8,24),ch,[x*.4,y,-1.69]);ball([x*.4,y,-1.685],.046,m,[1,1,.55])}
const ex=add(new T.CylinderGeometry(.036,.036,.3,18,1,true).rotateX(Math.PI/2),h.two(ch),[x*.2,.31,-1.68]);
tube([[x*.56,.93,.42],[x*.63,.99,.4],[x*.68,1.02,.38]],.008,ch,lean,8);ball([x*.7,1.04,.38],.055,ch,[1.15,.8,.4]);
// 등받이
const s1=add(new T.CapsuleGeometry(.14,.2,8,18),h.tan,[x*.24,.93,-.66]);s1.scale.set(1.25,1,.62);s1.rotation.x=-.16;for(let i=-1;i<2;i++)tube([[x*.24+i*.08,.8,-.56],[x*.24+i*.08,.96,-.57],[x*.24+i*.075,1.09,-.63]],.006,h.tan2,lean,10);ball([x*.24,1.0,-.95],.14,h.red0,[1,.62,1.9]);
add(new T.CylinderGeometry(.19,.19,.012,40).rotateZ(Math.PI/2),wt,[x*.643,.62,-.18]);if(!ghost){const q=add(new T.CircleGeometry(.175,36),h.num,[x*.652,.62,-.18]);q.rotation.y=x*Math.PI/2}}
add(loft((t,u)=>{const a=u*TAU,r=1-t*.25;return[Math.cos(a)*.24*r,.49+Math.sin(a)*.085*r,1.805-t*.1]},3,36),h.two(ch));ball([0,.49,1.765],.1,bk,[2.15,.76,.22]);for(let i=-4;i<5;i++)bar([i*.045,.49-.066*Math.sqrt(1-(i/5.2)**2),1.797],[i*.045,.49+.066*Math.sqrt(1-(i/5.2)**2),1.797],.006,ch);
tube([[-.62,.42,1.5],[-.5,.41,1.72],[-.2,.4,1.84],[.2,.4,1.84],[.5,.41,1.72],[.62,.42,1.5]],.032,ch,lean,40);tube([[-.6,.44,-1.55],[-.45,.43,-1.76],[0,.43,-1.82],[.45,.43,-1.76],[.6,.44,-1.55]],.032,ch,lean,40);for(const x of[-.2,.2])ball([x,.44,1.85],.03,ch,[1,2,1]);
const plate=(x,w,q)=>{x.fillStyle='#f6f7f5';x.fillRect(0,0,w,q);x.strokeStyle='#20303c';x.lineWidth=6;x.strokeRect(5,5,w-10,q-10);x.fillStyle='#20303c';x.font='700 50px "Gothic A1","Apple SD Gothic Neo",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('부산 라이드',w/2,q/2+3)};label(320,80,plate,[0,.54,-1.772],.34,.085,0,Math.PI);
// 휘어진 앞유리
const ws=(a,k)=>[Math.sin(a)*.54,.93+k*.3,.52-.14*(1-Math.cos(a))*1.6-k*.16];if(!ghost)add(loft((t,u)=>ws((u-.25)*4*1.1,t),6,26,0,.5),h.glass).castShadow=false;const ln=k=>[...Array(13)].map((_,i)=>ws((i/12-.5)*2.2,k));tube(ln(1),.013,ch,lean,36);tube(ln(0),.013,ch,lean,36);for(const a of[-1.1,1.1])bar(ws(a,0),ws(a,1),.013,ch);
// 계기판과 운전대
const db=add(new T.CapsuleGeometry(.07,.78,6,16).rotateZ(Math.PI/2),h.tan,[0,.87,.37]);db.scale.set(1,.9,1);for(const x of[-.13,.13]){const g=add(new T.TorusGeometry(.036,.006,6,22),ch,[x,.89,.305]);const f=add(new T.CircleGeometry(.034,20),wt,[x,.89,.303]);f.rotation.y=Math.PI}
const sw=new T.Group();sw.position.set(0,1.0,.22);sw.rotation.x=-.5;lean.add(sw);add(new T.TorusGeometry(.17,.016,10,40),h.tan2,null,sw);ball([0,1,.22],.03,ch);for(let i=0;i<3;i++){const a=i/3*TAU+Math.PI/2,q=add(box,ch,[Math.cos(a)*.085,Math.sin(a)*.085,0],sw);q.scale.set(.16,.022,.006);q.rotation.z=a}bar([0,.99,.23],[0,.85,.4],.014,bk);
return{wl:[[-.64,.95],[.64,.95],[-.64,-.95],[.64,-.95]].map(([x,z])=>disc(x,z,.335,.22,ch,h.red0)),hip:[.72,-.34],la:.02,hand:[.15,1.03,.2],foot:[.14,.5,.3],cam:7}},

tiger(){const FUR=h.fur,base='#f58a1f',dk='#241510';
const stripe=(x,a,y,l,w,s)=>{x.beginPath();x.moveTo(a,y-w*.5);x.quadraticCurveTo(a+s*l*.5,y-w*.9,a+s*l,y+w*.9);x.quadraticCurveTo(a+s*l*.45,y+w*.75,a,y+w*.5);x.fill()};
const coat=!ghost&&tex(1024,512,(x,w,q)=>{x.fillStyle=base;x.fillRect(0,0,w,q);const g=x.createLinearGradient(w*.52,0,w*.98,0);g.addColorStop(0,'rgba(255,243,222,0)');g.addColorStop(.28,'rgba(255,243,222,1)');g.addColorStop(.72,'rgba(255,243,222,1)');g.addColorStop(1,'rgba(255,243,222,0)');x.fillStyle=g;x.fillRect(w*.5,0,w*.5,q);const t=x.createLinearGradient(0,0,w*.5,0);t.addColorStop(.2,'rgba(190,80,5,0)');t.addColorStop(.5,'rgba(190,80,5,.35)');t.addColorStop(.8,'rgba(190,80,5,0)');x.fillStyle=t;x.fillRect(0,0,w*.5,q);
x.fillStyle=dk;for(let i=0;i<9;i++){const y=22+i*52;for(const s of[-1,1]){stripe(x,w*.25-s*6,y+(s>0?9:0),w*(.17+(i%3)*.025),19,s);if(i%2)stripe(x,w*.25+s*w*.14,y+27,w*.13,12,s)}}});
const leg=!ghost&&tex(256,256,(x,w,q)=>{x.fillStyle=base;x.fillRect(0,0,w,q);x.fillStyle=dk;for(let i=0;i<4;i++)for(const a of[0,w*.5,w]){stripe(x,a,30+i*62+(a?12:0),w*.3,20,1);stripe(x,a,30+i*62+(a?12:0),w*.3,20,-1)}});
const fm=(m,o={})=>mp(m,{roughness:.9,bumpMap:FUR,bumpScale:1,...o}),o=mt(base,{roughness:.9}),w=mt('#fff1da',{roughness:.9}),k=mt(dk,{roughness:.8}),pk=mt('#f28a92',{roughness:.5}),gd=mt('#ffc63a',{roughness:.2,metalness:.95}),cm=fm(coat),lm=fm(leg),green=mt('#7fc14a',{roughness:.2,emissive:'#3d6b18',emissiveIntensity:.3});
const RW=cv([[0,.02],[.03,.15],[.12,.265],[.3,.27],[.5,.262],[.72,.295],[.88,.27],[.97,.17],[1,.02]]),RH=cv([[0,.02],[.03,.16],[.12,.28],[.3,.285],[.5,.265],[.72,.31],[.88,.3],[.97,.2],[1,.02]]),CY=cv([[0,.92],[.2,.91],[.5,.89],[.75,.91],[1,1.0]]),bf=k=>(t,u)=>{const a=u*TAU;return[Math.cos(a)*RW(t)*k,CY(t)+Math.sin(a)*RH(t)*k,-.8+1.5*t]};add(loft(bf(1),54,40),cm);ball([0,1.03,.6],.235,o,[.95,1.05,1]);
// 색동 안장 담요
const bl=!ghost&&tex(256,256,(x,w,q)=>{const c=['#d7263d','#ffc93c','#1f8a70','#f7f3ea','#2b5fb8','#e86aa0'];for(let i=0;i<12;i++){x.fillStyle=c[i%6];x.fillRect(i*w/24,0,w/24+1,q);x.fillRect(w-i*w/24,0,w/24+1,q)}x.fillStyle='#8c1230';x.fillRect(w*.12,0,w*.26,q);x.fillStyle='#ffc93c';x.fillRect(0,0,w,16);x.fillRect(0,q-16,w,16);x.fillRect(w*.115,0,4,q);x.fillRect(w*.38,0,4,q)});const bb=bf(1.05);add(loft((t,u)=>bb(.27+t*.27,u),12,36,-.04,.54),h.two(mp(bl,{roughness:.8,bumpMap:h.fold,bumpScale:.8})));for(const t of[.27,.54])tube([...Array(15)].map((_,i)=>bb(t,-.04+.58*i/14)),.011,gd,lean,40);
// 머리
const H=new T.Group();H.position.set(0,1.18,.88);lean.add(H);const hb=(p,r,m,s=[1,1,1],rz=0)=>{const q=add(new T.SphereGeometry(r,26,18),m,p,H);q.scale.set(...s);q.rotation.z=rz;return q},hl=(a,b,r,m)=>{const q=add(new T.CylinderGeometry(1,1,1,8),m,null,H);link(q,V(...a),V(...b),r)};
const face=!ghost&&tex(512,512,(x,w,q)=>{x.fillStyle=base;x.fillRect(0,0,w,q);x.fillStyle=dk;const X=.25*w; // 이마의 王 무늬와 볼 줄무늬. 구의 앞쪽은 u=.25
for(const[y,l]of[[.17,.055],[.23,.075],[.29,.05]]){x.beginPath();x.ellipse(X,y*q,l*w,7,0,0,7);x.fill()}x.fillRect(X-5,.16*q,10,.14*q);for(const s of[-1,1])for(let i=0;i<4;i++)stripe(x,X+s*w*.27,(.34+i*.1)*q,w*.11,20,-s);for(let i=0;i<4;i++){stripe(x,w*.75,(.2+i*.14)*q,w*.16,20,1);stripe(x,w*.75,(.2+i*.14)*q,w*.16,20,-1)}});
hb([0,0,0],.29,fm(face),[1.06,.96,.95]);
for(const x of[-1,1]){hb([x*.205,.235,-.03],.098,o,[1,1.05,.5],-x*.3);hb([x*.207,.235,.012],.066,w,[.9,1,.42],-x*.3);hb([x*.207,.225,.03],.04,pk,[.8,1,.4],-x*.3);hb([x*.2,.285,-.055],.07,k,[.95,.7,.4],-x*.3);
hb([x*.2,-.12,.08],.115,w,[.8,.85,.95]);hb([x*.07,-.095,.25],.088,w,[1.05,.85,1]);hb([x*.11,.125,.205],.055,w,[1.1,.75,.7]);eye([x*.108,.052,.222],.05,green,H,[x*.22,.02,1]);hl([x*.055,.088,.262],[x*.165,.108,.222],.011,k);
for(let i=0;i<3;i++)hl([x*.1,-.085-i*.022,.315],[x*.31,-.055-i*.05,.27],.0024,h.white);for(let i=0;i<5;i++)hb([x*(.05+(i%3)*.028),-.075-(i>2?.028:0),.322-(i%3)*.01],.006,k)}
hb([0,-.03,.325],.043,pk,[1.25,.8,.7]);hl([0,-.05,.335],[0,-.095,.338],.006,k);for(const x of[-1,1]){hl([0,-.095,.338],[x*.05,-.122,.325],.006,k)}hb([0,-.165,.225],.07,w,[1.1,.75,1]);hb([0,-.135,.28],.03,pk,[1,.5,.8]);
// 목걸이와 방울
const co=add(new T.TorusGeometry(.222,.02,10,44),h.red0,[0,1.0,.69]);co.rotation.x=-.45;ball([0,.81,.83],.042,gd);ball([0,.785,.862],.012,bk);
const lg0=lathe([[.72,-.5],[.78,-.35],[.92,0],[1.12,.3],[1.16,.5]],20),lg1=lathe([[1.0,-.5],[.86,-.38],[.84,0],[1.0,.32],[1.02,.5]],20),legs=[[-.18,.42,0],[.18,.42,Math.PI],[-.18,-.5,Math.PI],[.18,-.5,0]].map(([x,z,p])=>({x,z,p,a:add(lg0,lm),b:add(lg1,lm),j:add(new T.SphereGeometry(1,16,12),o),hp:add(new T.SphereGeometry(1,20,14),o,[x*.86,.86,z]),f:ball([0,0,0],.1,w,[1,.66,1.35]),t:[-1,0,1].map(i=>({i,m:ball([0,0,0],.036,w,[1,.95,1.15])}))})),tl=[...Array(12)].map((_,i)=>add(new T.CylinderGeometry(1,1,1,14),i%3===2||i>9?k:o)),tj=[...Array(12)].map((_,i)=>add(new T.SphereGeometry(1,12,8),i%3===2||i>9?k:o));for(const l of legs)l.hp.scale.set(.118,.19,.16);
return{wl:[],hip:[1.25,-.2],la:.3,hand:[.13,1.27,.5],foot:[.37,.72,.02],cam:6,run(ph,wh){const t=wh*.62;H.rotation.x=Math.sin(t*2)*.045;H.position.y=1.18+Math.sin(t*2+1)*.012;for(const l of legs){const c=t+l.p,a=V(l.x,.8,l.z),lift=Math.max(0,Math.cos(c)),f=V(l.x,.075+lift*.16,l.z+Math.sin(c)*.27),n=a.clone().lerp(f,.5);n.z+=l.z>0?.05:-.07;link(l.a,n,a,.1);link(l.b,f,n,.075);l.j.position.copy(n);l.j.scale.setScalar(.079);l.f.position.copy(f).add(V(0,-.01,.035));l.f.rotation.x=lift*.5;for(const q of l.t)q.m.position.copy(f).add(V(q.i*.052,-.02-lift*.045,.145-Math.abs(q.i)*.018))}
let p=V(0,.99,-.76);tl.forEach((m,i)=>{const s=i/11,n=p.clone().add(V(Math.sin(t*.7+i*.3)*.028,[-.005,.01,.03,.05,.065,.075,.078,.075,.066,.052,.036,.02][i],[-.08,-.08,-.072,-.06,-.045,-.03,-.012,.006,.024,.04,.052,.055][i])),r=.046-.014*s;link(m,p,n,r);tj[i].position.copy(n);tj[i].scale.setScalar(r);p=n})}}},

duck(){const w=mt('#fffdf4',{roughness:.5,bumpMap:h.feather,bumpScale:1.4}),w2=mt('#fffdf4',{roughness:.45}),y=mt('#ffa51c',{roughness:.3}),c=mt('#1fa6df',{roughness:.22}),R=Math.PI/2;
// 몸통: 물에 뜨는 오리 모양, 꼬리가 위로 올라간다
const RW=cv([[0,.01],[.05,.09],[.16,.27],[.34,.52],[.55,.6],[.75,.52],[.9,.33],[.98,.12],[1,.01]]),TY=cv([[0,1.14],[.06,1.13],[.18,1.0],[.34,.97],[.6,1.0],[.8,1.04],[.94,.96],[1,.82]]),BY=cv([[0,1.1],[.08,.92],[.2,.62],[.36,.34],[.55,.25],[.75,.3],[.9,.48],[1,.8]]),f=k=>(t,u)=>{const a=u*TAU,s=Math.sin(a),co=Math.cos(a),m=(TY(t)+BY(t))/2,H=(TY(t)-BY(t))/2;return[Math.sign(co)*Math.abs(co)**.82*RW(t)*k,m+Math.sign(s)*Math.abs(s)**.9*H*k,-1.32+2.3*t]};add(loft(f(1),60,48),w);
// 파란 물받이 띠와 이름표
const belt=(y0,r)=>{const P=[];for(let i=0;i<=60;i++){const a=i/60*TAU,t=cl(.53+Math.cos(a)*.455,.02,.98),m=(TY(t)+BY(t))/2,H=(TY(t)-BY(t))/2,Yy=y0+Math.max(0,.45-t)**1.5*1.7+Math.max(0,t-.72)**1.5*2.2,s=cl((Yy-m)/H,-.97,.97),co=Math.sqrt(1-Math.abs(s)**(2/.9));P.push([Math.sign(Math.sin(a))*Math.abs(co)**.82*RW(t)*1.01*(Math.abs(Math.sin(a))<.01?0:1),Yy,-1.32+2.3*t])}return P};tube(belt(.56),.03,c,lean,120);
// 겹겹이 쌓인 날개
for(const x of[-1,1]){[[.58,.74,-.16,.37,0],[.615,.72,-.3,.3,.1],[.635,.7,-.46,.22,.2]].forEach(([a,b,z,r,q])=>{const g=ball([x*a,b,z],r,w,[.2,.62,1.3]);g.rotation.set(.2+q,0,x*.14)});for(let i=0;i<4;i++){const g=ball([x*.635,.64-i*.035,-.62+i*.07],.13,w2,[.16,.3,1.5]);g.rotation.set(.38-i*.05,0,x*.1)}
const t=ball([x*.07,1.16,-1.28],.11,w2,[.45,.4,1.4]);t.rotation.set(.75,x*.25,0)}ball([0,1.2,-1.3],.11,w2,[.5,.4,1.5]).rotation.x=.9;
// 목, 머리, 부리
add(loft((t,u)=>{const a=u*TAU,r=cv([[0,.3],[.2,.235],[.45,.172],[.7,.165],[1,.2]])(t);return[Math.cos(a)*r,.84+t*.52+Math.sin(a)*-.0,cv([[0,.58],[.4,.73],[.7,.79],[1,.82]])(t)-Math.sin(a)*r]},24,32),w);ball([0,1.43,.84],.27,w2,[.95,.95,1.02]);
const bk2=(s,yy,q,l)=>add(loft((t,u)=>{const a=u*TAU,v=Math.sin(a),W=cv([[0,.1],[.4,.115],[.75,.145],[.93,.11],[1,.01]])(t),H=cv([[0,.075],[.35,.045],[.7,.028],[.94,.022],[1,.004]])(t)*q;return[Math.cos(a)*W*s,yy+v*H+(q>0.8?cv([[0,.025],[.5,-.012],[1,.012]])(t):-.002*t),1.02+t*l]},20,26),y);bk2(1,1.395,1,.33);bk2(.88,1.352,.55,.27);for(const x of[-1,1]){ball([x*.045,1.425,1.12],.009,h.tan2,[1,1,1.6]);eye([x*.135,1.5,1.035],.05,bk,lean,[x*.55,.1,1]);ball([x*.185,1.385,.985],.055,mt('#ffb3b8',{roughness:.7}),[.5,.7,.9]);tube([[x*.09,1.575,1.035],[x*.14,1.592,1.01],[x*.19,1.575,.965]],.007,h.tan2,lean,10)}
// 머리 깃과 선장 모자, 목 리본
add(lathe([[.001,.12],[.1,.118],[.165,.095],[.172,.075],[.13,.05],[.128,0],[.001,0]],36),h.white,[0,1.655,.79]).rotation.x=-.12;add(new T.CylinderGeometry(.131,.131,.04,36),h.navy,[0,1.678,.787]).rotation.x=-.12;const vz=ball([0,1.668,.925],.105,h.navy,[1.15,.12,.85]);vz.rotation.x=.3;ball([0,1.718,.925],.022,h.gold,[1,1,.5]);
const rb=add(new T.TorusGeometry(.19,.03,12,44).rotateX(R),h.red0,[0,1.09,.735]);rb.rotation.x=.22;for(const x of[-1,1]){const q=ball([x*.07,1.055,.945],.06,h.red0,[1.2,.8,.5]);q.rotation.z=x*.35}ball([0,1.055,.96],.028,h.red0);
// 조종석: 나무 테두리와 의자, 운전대
const rim=add(new T.TorusGeometry(.33,.038,12,48).rotateX(R),h.tan2,[0,1.01,-.2]);rim.scale.z=1.15;const hole=add(new T.CylinderGeometry(.325,.325,.02,40),bk,[0,1.012,-.2]);hole.scale.z=1.15;const sb=ball([0,1.13,-.5],.17,c,[1.35,1,.35]);sb.rotation.x=-.15;
const sw=add(new T.TorusGeometry(.16,.016,10,36),h.tan2,[0,1.2,.25]);sw.rotation.x=-.6;for(let i=0;i<3;i++){const a=i/3*TAU;bar([0,1.2,.25],[Math.cos(a)*.15,1.2+Math.sin(a)*.125,.25-Math.sin(a)*.085],.007,ch)}bar([0,1.2,.25],[0,1.0,.36],.016,ch);
const name=(x,q,z)=>{x.fillStyle='#1b3f7a';x.beginPath();x.roundRect(0,0,q,z,z/2);x.fill();x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.roundRect(7,7,q-14,z-14,z/2-7);x.stroke();x.fillStyle='#fff';x.font='700 48px Jua,"Apple SD Gothic Neo",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('오리 1호',q/2,z/2+3)};
if(!ghost)for(const x of[-1,1]){const q=add(new T.PlaneGeometry(.36,.11),mp(tex(256,80,name),{transparent:true,roughness:.4}),[x*.585,.475,.16]);q.rotation.set(0,x*(R-.1),0);q.rotateX(.42)}
return{wl:[[-.42,.5],[.42,.5],[-.42,-.6],[.42,-.6]].map(([x,z])=>disc(x,z,.18,.12,y,c)),hip:[1,-.24],la:.1,hand:[.15,1.225,.235],foot:[.12,.7,.05],cam:6}},

rocket(){const w=mt('#f4f7fa',{roughness:.25}),r=mt('#e8321f',{roughness:.16}),R=Math.PI/2,Z=q=>q.rotateX(R),rad=cv([[-.86,.2],[-.7,.265],[-.4,.308],[0,.318],[.4,.3],[.7,.235],[.95,.13],[1.1,.035],[1.13,.004]]);
const skin=!ghost&&tex(1024,1024,(x,q,z)=>{const Y=k=>(1-(k+.86)/1.99)*z;x.fillStyle='#f2f5f7';x.fillRect(0,0,q,z);x.fillStyle='#e2301f';x.fillRect(0,0,q,Y(.5));x.fillStyle='#1d4c96';x.fillRect(0,Y(.5),q,Y(.42)-Y(.5));x.fillStyle='#ffc62e';x.fillRect(0,Y(.42),q,9);
for(let i=0;i<24;i++)for(let j=0;j<2;j++)if((i+j)%2){x.fillStyle='#1b222a';x.fillRect(i*q/24,Y(-.52)+j*22,q/24+1,22)}x.fillStyle='#e2301f';x.fillRect(0,Y(-.68),q,z);
x.strokeStyle='rgba(30,45,60,.35)';x.lineWidth=2.5;for(const k of[.22,-.1,-.42]){x.beginPath();x.moveTo(0,Y(k));x.lineTo(q,Y(k));x.stroke()}for(let i=0;i<8;i++){x.beginPath();x.moveTo((i+.5)*q/8,Y(.42));x.lineTo((i+.5)*q/8,Y(-.52));x.stroke()}x.fillStyle='rgba(30,45,60,.5)';for(const k of[.24,.2,-.08,-.12,-.4,-.44])for(let i=0;i<64;i++){x.beginPath();x.arc((i+.5)*q/64,Y(k),2.6,0,7);x.fill()}
x.fillStyle='#1d4c96';x.font='400 60px Jua,"Apple SD Gothic Neo",sans-serif';x.textAlign='center';x.textBaseline='middle';for(const[u,a]of[[0,R],[.5,-R],[1,R]]){x.save();x.translate(u*q,Y(-.33));x.rotate(a);x.fillText('부산호',0,0);x.restore()}});
add(loft((t,u)=>{const z=-.86+1.99*t,a=u*TAU,k=rad(z);return[Math.cos(a)*k,.86+Math.sin(a)*k,z]},70,48),mp(skin,{roughness:.2,metalness:.15}));bar([0,.86,1.1],[0,.86,1.27],.008,ch);ball([0,.86,1.28],.018,ch);
// 창문
for(const x of[-1,1]){for(const z of[.2,-.06]){const k=rad(z);const g=add(new T.TorusGeometry(.082,.017,12,36).rotateY(R),ch,[x*(k-.004),.9,z]);ball([x*(k-.025),.9,z],.078,h.win,[.45,1,1])}}
// 분사구
add(Z(lathe([[.16,-.1],[.175,-.06],[.13,0],[.14,.05],[.2,.13],[.25,.24],[.262,.25],[.25,.255],[.18,.15],[.1,.05]],40)).rotateY(Math.PI),h.two(mt('#58626b',{roughness:.3,metalness:.9})),[0,.86,-.86]);for(const q of[.1,.17]){add(new T.TorusGeometry(.17+q*.35,.008,6,36),ch,[0,.86,-.86-q])}add(new T.CircleGeometry(.14,28),h.hot,[0,.86,-.93]).rotation.y=Math.PI;
// 꼬리날개: 뒤로 휘어진 모양
for(let i=0;i<4;i++){const s=new T.Shape();s.moveTo(.22,-.22);s.bezierCurveTo(.4,-.34,.58,-.6,.64,-1.0);s.quadraticCurveTo(.645,-1.12,.58,-1.13);s.bezierCurveTo(.5,-.98,.36,-.88,.19,-.84);s.lineTo(.22,-.22);const e=new T.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.014,bevelThickness:.014,bevelSegments:3,curveSegments:18});e.translate(0,0,-.01);e.rotateX(R);const g=add(e,r,[0,.86,0]),a=i*R+Math.PI/4;g.rotation.z=a;const c=Math.cos(a),n=Math.sin(a);tube([[c*.645,.86+n*.645,-.98],[c*.648,.86+n*.648,-1.08],[c*.64,.86+n*.64,-1.16]],.022,ch,lean,8)}
// 안장, 손잡이, 발판
const sd=saddle(1.205,-.2,h.tan,.125,.56);ball([0,1.3,-.46],.12,h.tan,[1.1,.95,.35]).rotation.x=-.25;tube([[-.2,1.315,.3],[-.13,1.33,.33],[0,1.3,.37],[.13,1.33,.33],[.2,1.315,.3]],.014,ch,lean,30);bar([0,1.14,.42],[0,1.3,.37],.018,ch);for(const x of[-1,1]){caps([x*.14,1.327,.328],[x*.215,1.31,.295],.021,bk);tube([[x*.26,.66,.0],[x*.34,.655,.03],[x*.43,.66,.06]],.014,ch,lean,8)}ball([0,1.33,.41],.05,ch,[1,1,.5]);const gq=add(new T.CircleGeometry(.04,24),wt,[0,1.335,.383]);gq.rotation.y=Math.PI;
const fl=[['#ff5a12',.2,.4],['#ffb02e',.145,.5],['#fff3c4',.08,.7]].map(([c,q,op])=>add(new T.ConeGeometry(q,1,24,1,true).rotateX(-R).translate(0,0,-.5),ghost?gm:new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),[0,.86,-1.02]));fl.forEach(f=>f.castShadow=false);
return{wl:[],hip:[1.25,-.2],la:.4,hand:[.175,1.345,.31],foot:[.38,.69,.04],cam:6,run(ph,wh,sp){const t=wh*.5;lean.position.y=.12+Math.sin(t*.35)*.05;fl.forEach((f,i)=>f.scale.z=(.3+cl(sp/9)*.65)*(1-i*.27)*(.88+.12*Math.sin(ph*7+i*2)))}}}}}
