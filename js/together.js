// 함께 타기: 친구 목록, 방, 같이 달리기, 옆자리로 이동, 음성과 얼굴.
// 화면 쪽 일은 모두 여기서 하고, 달리기 쪽은 ride.html이 넘겨준 함수(api)로만 만진다.
import {$,V,cl} from './base.js';
import {connect} from './net.js';
import {firebaseConfig,READY} from './config.js';
import {makeCall} from './call.js';
const TS='__TS__',MAX=8,CAMS=4,NK='busan-ride-name',RK='busan-ride-room';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,a,b,d=0)=>Number.isFinite(v)?cl(v,a,b):d,digits=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b%10).join('');
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}},tabs={get:k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{v==null?sessionStorage.removeItem(k):sessionStorage.setItem(k,v)}catch(e){}}};
export function together(api){
  const test=!READY||new URLSearchParams(location.search).has('test'),store=test?tabs:ls;
  let db=null,call=null,name=store.get(NK)||'',code='',room='',host='',open=false,msg='',busy=false,asked=new URLSearchParams(location.search).get('room');
  let fr={},fu={},req={},inv={},M={},un=[],frUn={},off=[],seen=new Set(),mic=false,cam=false,offs=0,mine={};
  const R=new Map();                       // 같은 방 사람: 마지막으로 받은 위치와 3D 모습
  const now=()=>db.now(),p=s=>'bike/'+s,rp=s=>`bike/rooms/${room}/${s}`,me=()=>db.uid;
  const tell=m=>{msg=m;paint();api.say(m)};
  const fail=e=>{busy=false;const m=String(e?.code||e?.message||e);tell(/denied|PERMISSION/i.test(m)?'아직 함께 타기 준비가 끝나지 않았어요':/https/.test(m)?'보안 주소(https)에서만 쓸 수 있어요':'연결하지 못했어요. 인터넷을 확인해 주세요')};
  const look=()=>{const w=api.wallet();return{sex:w.sex,wear:w.wear,ride:w.ride}};

  // ---------- 연결과 친구 ----------
  let going=null;const start=()=>going||=(async()=>{db=await connect(test?null:firebaseConfig);
    call=makeCall({uid:me(),send:(to,d)=>{if(room)db.push(rp(`sig/${to}/${me()}`),d).catch(()=>{})},onChange:k=>{if(k==='a'&&mic){mic=false;flag()}if(k==='v'&&cam){cam=false;flag()}crew()}});
    const u=await db.get(p('users/'+me()));code=u?.c||'';
    if(!code)for(let i=0;i<5&&!code;i++){const c=digits(8);if(!await db.get(p('codes/'+c)))try{await db.set(p('codes/'+c),me());code=c}catch(e){if(i===4)throw e}}
    await db.update(p('users/'+me()),{n:name,c:code,on:true,room:room||null,at:TS});
    db.presence(p('users/'+me()),{on:true},{on:false,room:null,at:TS});
    db.on(p('fr/'+me()),v=>{fr=v||{};for(const f in fr)if(!frUn[f]){fu[f]={n:fr[f]};frUn[f]=db.on(p('users/'+f),q=>{fu[f]=q||{n:fr[f]};paint()},()=>{fu[f]={n:fr[f],gone:true};paint()})}for(const f in frUn)if(!fr[f]){frUn[f]();delete frUn[f];delete fu[f]}paint()});
    db.on(p('req/'+me()),v=>{const a=v||{};for(const f in a)if(!req[f]&&!fr[f])api.say(`${a[f]}님이 친구를 신청했어요`);req=a;paint()});
    db.on(p('inv/'+me()),v=>{const a=v||{};for(const f in a){const i=a[f],k=f+i.at;if(!fr[f]||now()-i.at>600000){db.remove(p(`inv/${me()}/${f}`)).catch(()=>{});delete a[f]}else if(!seen.has(k)){seen.add(k);if(i.room!==room)api.say(`${i.n}님이 같이 타자고 불러요`)}}inv=a;paint()});
    db.cleanup().catch(()=>{});return true})().catch(e=>{going=null;throw e});
  const ask=async c=>{c=c.replace(/\D/g,'');if(c.length!==8)return tell('친구 번호 8자리를 적어 주세요');if(c===code)return tell('내 번호예요. 친구의 번호를 적어 주세요');const id=await db.get(p('codes/'+c));if(!id)return tell('그 번호를 쓰는 사람이 없어요');if(fr[id])return tell('이미 친구예요');await db.set(p(`req/${id}/${me()}`),name);
    // 상대가 받으면 상대 쪽에서 내 목록에 넣어 준다
    tell('친구 신청을 보냈어요. 상대가 받으면 친구가 돼요')};
  const accept=async f=>{const n=req[f];await db.update('bike',{[`fr/${me()}/${f}`]:n,[`fr/${f}/${me()}`]:name,[`req/${me()}/${f}`]:null});tell(`${n}님과 친구가 됐어요`)};
  const unfriend=f=>db.update('bike',{[`fr/${me()}/${f}`]:null,[`fr/${f}/${me()}`]:null});

  // ---------- 방 ----------
  async function create(){for(let i=0;i<6;i++){const c=digits(6);if(await db.get(p(`rooms/${c}/meta`)))continue;await db.set(p('rooms/'+c),{meta:{host:me(),created:TS}});return enter(c)}throw Error('room')}
  async function enter(c,besideId){c=String(c).replace(/\D/g,'');if(c.length!==6)return tell('방 번호 6자리를 적어 주세요');if(c===room){if(besideId)beside(besideId);return}
    const meta=await db.get(p(`rooms/${c}/meta`));if(!meta)return tell('그런 방이 없어요. 번호를 확인해 주세요');if(room)await leave(true);
    const self={n:name,...look(),on:true,j:Date.now(),mic:false,cam:false};
    try{await db.set(p(`rooms/${c}/m/${me()}`),self)}catch(e){if(/denied/i.test(String(e?.code||e)))return tell('이 방에는 들어갈 수 없어요');throw e}
    const all=await db.get(p(`rooms/${c}/m`))||{},n=Object.keys(all).filter(k=>all[k].on).length;
    if(n>MAX){await db.remove(p(`rooms/${c}/m/${me()}`));return tell(`방이 꽉 찼어요. ${MAX}명까지 탈 수 있어요`)}
    room=c;host=meta.host;mine=self;store.set(RK,JSON.stringify({c,at:Date.now()}));
    off.push(db.presence(rp('m/'+me()),{on:true},{on:false,mic:false,cam:false}));
    // 신호함을 비우고 나서 듣기 시작해야 지난번 신호를 다시 받지 않는다
    await Promise.all(Object.keys(all).filter(k=>k!==me()).map(k=>db.remove(rp(`sig/${me()}/${k}`)).catch(()=>{})));
    const got=new Set();un.push(db.on(rp(`sig/${me()}`),v=>{for(const f in v||{})for(const k of Object.keys(v[f]).sort()){if(got.has(f+k))continue;got.add(f+k);if(M[f]||all[f])call.recv(f,v[f][k]);db.remove(rp(`sig/${me()}/${f}/${k}`)).catch(()=>{})}},()=>{}));
    let first=true;un.push(db.on(rp('m'),v=>{const o=M;M=v||{};if(!first&&!M[me()]){leave(true,true);return tell('방에서 나왔어요')}
      if(!first)for(const k in M)if(k!==me()&&M[k].on&&!o[k]?.on)api.say(`${M[k].n}님이 들어왔어요`);for(const k in o)if(k!==me()&&o[k].on&&!M[k]?.on)api.say(`${o[k].n}님이 나갔어요`);
      first=false;if(M[me()].mic!==mic||M[me()].cam!==cam)flag();sync(o);crew();paint()},()=>leave(true,true)));
    un.push(db.on(rp('pos'),v=>{for(const k in v||{})if(k!==me())take(k,v[k])},()=>{}));
    db.update(p('users/'+me()),{room:c}).catch(()=>{});tick(true);tell(`방에 들어왔어요`);
    if(besideId){for(let i=0;i<20&&!R.get(besideId)?.k;i++)await new Promise(r=>setTimeout(r,150));if(R.get(besideId)?.k)beside(besideId)}
    paint()}
  async function leave(quiet,kicked){const c=room;if(!c)return;un.forEach(f=>f());un=[];off.forEach(f=>f());off=[];call.close();mic=cam=false;api.talk(false);room='';for(const id of[...R.keys()])gone(id);M={};store.set(RK,null);
    db.update(p('users/'+me()),{room:null}).catch(()=>{});if(!kicked){await db.remove(p(`rooms/${c}/pos/${me()}`)).catch(()=>{});await db.remove(p(`rooms/${c}/m/${me()}`)).catch(()=>{})}crew();paint();if(!quiet)tell('방에서 나왔어요')}
  const kick=async id=>{await db.set(rp('ban/'+id),true);await db.remove(rp('m/'+id));await db.remove(rp('pos/'+id)).catch(()=>{})};
  const invite=async f=>{if(!room)await create();if(!room)return;await db.set(p(`inv/${f}/${me()}`),{n:name,room,at:TS});tell(`${fu[f]?.n||'친구'}님을 불렀어요`)};
  const share=async()=>{const u=`${location.origin}${location.pathname}?room=${room}`,t=`부산 라이드 같이 타요. 방 번호 ${room}`;try{if(navigator.share){await navigator.share({title:'부산 라이드',text:t,url:u});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(t+' '+u);tell('방 주소를 복사했어요')}catch(e){tell(`방 번호는 ${room}이에요`)}};

  // ---------- 통화: 누군가 마이크나 카메라를 켰을 때만 그 사람과 잇는다 ----------
  function sync(o={}){for(const k in M){if(k===me())continue;const m=M[k],hot=m.on&&(m.mic||m.cam||mic||cam);if(o[k]&&o[k].j!==m.j||!m.on)call.drop(k);if(hot&&!call.has(k)&&me()<k){call.reset(k);call.start(k)}}for(const id of[...R.keys()])if(!M[id]?.on){call.drop(id);gone(id)}}
  const flag=()=>{mine={...mine,mic,cam};api.talk(Object.values(M).some(m=>m.on&&m.mic)||mic);if(room)db.update(rp('m/'+me()),{mic,cam}).catch(()=>{})};
  async function toggle(k){if(!room)return;const on=k==='a'?!mic:!cam;
    if(k==='v'&&on&&Object.entries(M).filter(([i,m])=>i!==me()&&m.on&&m.cam).length>=CAMS)return tell(`얼굴 영상은 ${CAMS}명까지 켤 수 있어요`);
    try{await call.media(k,on)}catch(e){return tell(e.message==='https'?'마이크와 카메라는 보안 주소(https)에서만 켜져요':e.name==='NotAllowedError'?`${k==='a'?'마이크':'카메라'} 사용을 허락해 주세요`:`${k==='a'?'마이크':'카메라'}를 찾지 못했어요`)}
    if(!room){call.media(k,false);return}if(k==='a')mic=on;else cam=on;flag();sync();call.wake();crew();paint()}

  // ---------- 같이 달리기 ----------
  function take(id,q){if(!q||q.at===R.get(id)?.at)return;const r=R.get(id)||{o:null,x:null,off:0,lean:0,ph:0};Object.assign(r,{k:api.known(q.k)?q.k:null,tour:api.tourOk(q.t)?q.t:null,s:num(q.s,0,1e5),v:num(q.v,0,30),to:num(q.o,-20,20),rpm:num(q.r,0,200),at:q.at,got:performance.now()/1000});R.set(id,r)}
  const gone=id=>{const r=R.get(id);if(r?.o)r.o.kill();r?.tag?.remove();R.delete(id)};
  const est=r=>r.s+r.v*Math.min(3,performance.now()/1000-r.got),fresh=r=>performance.now()/1000-r.got<12;
  let last='';function tick(force){if(!room)return;const q=api.state();if(!q.k&&last==='map'&&!force)return;last=q.k?'':'map';if(Object.values(M).filter(m=>m.on).length<2&&!force&&++offs%8)return;db.set(rp('pos/'+me()),{k:q.k||null,t:q.t||null,s:Math.round(q.s*10)/10,v:Math.round(q.v*100)/100,o:Math.round(q.o*100)/100,r:Math.round(q.r),at:TS}).catch(()=>{})}
  setInterval(tick,500);setInterval(()=>{if(room&&db)db.update(p('users/'+me()),{room}).catch(()=>{})},20000);setInterval(()=>{crew();if(open&&room)far()},1000);
  const gap=id=>{const r=R.get(id),q=api.state();if(!r||!r.k)return{t:'지도 보는 중'};if(!fresh(r))return{t:'잠깐 쉬는 중'};if(!q.k||r.k!==q.k)return{t:api.label(r.k),go:true};const d=est(r)-q.s;return{t:Math.abs(d)<8?'바로 옆':`${Math.abs(d)<950?Math.round(Math.abs(d)/10)*10+' m':(Math.abs(d)/1000).toFixed(1)+' km'} ${d>0?'앞':'뒤'}`,go:Math.abs(d)>=8}};
  async function beside(id){const r=R.get(id);if(!r?.k||!fresh(r))return tell('친구가 달리기 시작하면 옆으로 갈 수 있어요');show(false);
    await api.jump(r.k,r.tour,()=>{const a=est(R.get(id)||r),w=api.width(r.k,a)/2-.75,o=r.to,used=[...R.entries()].filter(([i,x])=>x.k===r.k&&Math.abs(est(x)-a)<4).map(([,x])=>x.to);
      // 친구의 왼쪽이나 오른쪽 가운데 비어 있고 길 안인 자리
      const c=[o-1.5,o+1.5,o-3,o+3].filter(x=>Math.abs(x)<=w&&used.every(u=>Math.abs(u-x)>1.1));return{s:a-.6,o:c[0]??cl(o>0?o-1.5:o+1.5,-w,w),v:r.v}});
    tick(true);api.say(`${M[id]?.n||'친구'}님 옆이에요`)}
  const tmp=V();
  function frame(dt,cam3){const q=api.state();let push=null;for(const[id,r]of R){const m=M[id];if(!m?.on)continue;const on=r.k&&r.k===q.k&&fresh(r);
      if(!on){if(r.o)r.o.g.visible=false;if(r.tag)r.tag.hidden=true;r.x=null;continue}
      const e=est(r);if(r.x==null||Math.abs(e-r.x)>25){r.x=e;r.off=r.to}else r.x+=r.v*Math.min(dt,.1)*(performance.now()/1000-r.got<3?1:0)+(e-r.x)*Math.min(1,dt*2);
      const o0=r.off;r.off+=(r.to-r.off)*Math.min(1,dt*2.5);r.lean+=(cl((r.off-o0)/Math.max(dt,.001)*.14,-.22,.22)-r.lean)*Math.min(1,dt*4);
      const d=r.x-q.s,near=Math.abs(d)<160,sg=m.sex+m.wear+m.ride;if(near&&(!r.o||r.sg!==sg)){r.o?.kill();r.o=api.rider({sex:m.sex==='f'?'f':'m',wear:m.wear,ride:m.ride});r.sg=sg}
      if(r.o){r.o.g.visible=near;if(near){const a=api.place(r.o,r.x,r.off,r.lean);r.ph+=r.rpm/60*6.283*dt;r.o.pose(r.ph,r.x/.345,r.v);
        if(!r.tag){r.tag=document.createElement('div');r.tag.className='tag';$('tags').append(r.tag)}if(r.nm!==m.n)r.tag.textContent=r.nm=m.n;
        tmp.copy(a.p);tmp.y+=2.05;const z=tmp.distanceTo(cam3.position);tmp.project(cam3);const v=tmp.z<1&&z<150&&Math.abs(tmp.x)<1.1&&!api.mapOn();r.tag.hidden=!v;if(v)r.tag.style.transform=`translate(${((tmp.x+1)/2*innerWidth).toFixed(1)}px,${((1-tmp.y)/2*innerHeight).toFixed(1)}px) translate(-50%,-100%)`}}
      // 몸이 겹치면 아이디가 뒤인 사람이 천천히 비켜 준다
      if(Math.abs(d)<5&&Math.abs(r.off-q.o)<1.05&&(me()>id))push={o:r.off}}
    return{push,alone:![...R.entries()].some(([id,r])=>M[id]?.on&&r.k===q.k&&Math.abs(est(r)-q.s)<30),crowd:!!room&&Object.keys(M).some(k=>k!==me()&&M[k].on)}}

  // ---------- 화면 ----------
  const btn=(a,t,c='',d='')=>`<button data-a="${a}" ${d}${c?` class="${c}"`:''}>${t}</button>`;
  // 달리는 화면 왼쪽: 같은 방 사람과 얼굴
  const faces=new Map();function crew(){const box=$('crew');box.hidden=!room||api.mapOn();if(!room){box.replaceChildren();faces.clear();return}
    api.talk(mic||Object.values(M).some(m=>m.on&&m.mic));
    const ids=[me(),...Object.keys(M).filter(k=>k!==me()&&M[k].on)];for(const[k,f]of faces)if(!ids.includes(k)){f.remove();faces.delete(k)}
    for(const k of ids){const self=k===me(),m=self?{n:'나',mic,cam}:M[k];let f=faces.get(k);if(!f){f=document.createElement(self?'div':'button');f.className='mate';f.innerHTML='<i class="vid"></i><b></b><span></span>';if(!self)f.onclick=()=>{if(gap(k).go)beside(k).catch(fail);else tell(gap(k).t==='바로 옆'?'벌써 바로 옆이에요':'친구가 달리기 시작하면 옆으로 갈 수 있어요')};faces.set(k,f);box.append(f)}
      const g=self?null:gap(k),st=self?'':call.state(k),t=self?(mic?'마이크 켬':'마이크 끔'):g.t+(m.mic?(st==='connected'?', 마이크 켬':', 소리 연결 중'):'');
      if(f.children[1].textContent!==m.n)f.children[1].textContent=m.n;if(f.children[2].textContent!==t)f.children[2].textContent=t;if(!self)f.setAttribute('aria-label',`${m.n}, ${t}. 누르면 옆으로 가요`);
      const slot=f.children[0];let v=null;if(m.cam){if(self){v=f.self||=Object.assign(document.createElement('video'),{muted:true,autoplay:true,playsInline:true});const tr=call.local.v;if(tr&&v.srcObject?.getTracks()[0]!==tr){v.srcObject=new MediaStream([tr]);v.play().catch(()=>{})}v.classList.add('self')}else v=call.peer(k)?.vi}
      if(slot.firstChild!==v)v?slot.replaceChildren(v):slot.replaceChildren();if(v?.paused&&v.srcObject)v.play().catch(()=>{});f.classList.toggle('face',!!v)}
    let t=$('crewb');if(!t){t=document.createElement('div');t.id='crewb';t.innerHTML='<button id="cmic"></button><button id="ccam"></button>';t.children[0].onclick=()=>toggle('a').catch(fail);t.children[1].onclick=()=>toggle('v').catch(fail)}box.append(t);t.children[0].textContent='마이크';t.children[1].textContent='카메라';t.children[0].setAttribute('aria-label',mic?'마이크 끄기':'마이크 켜기');t.children[1].setAttribute('aria-label',cam?'카메라 끄기':'카메라 켜기');t.children[0].setAttribute('aria-pressed',mic);t.children[1].setAttribute('aria-pressed',cam)}
  const far=()=>{for(const e of $('tgb').querySelectorAll('[data-gap]')){const t=gap(e.dataset.gap).t;if(e.textContent!==t)e.textContent=t}};
  function paint(){if(!open)return;const b=$('tgb'),keep=b.contains(document.activeElement)?document.activeElement:null,kid=keep?.id,val=Object.fromEntries([...b.querySelectorAll('input')].map(i=>[i.id,i.value])),top=b.scrollTop;let h=test?'<p class="note">지금은 시험 모드예요. 이 브라우저에 연 창끼리만 만나요.</p>':'';
    if(!db)h+=`<p>친구에게 보일 이름을 적어 주세요.</p><div class="line"><input id="inm" maxlength="12" value="${esc(name)}" placeholder="이름" aria-label="내 이름" autocomplete="off">${btn('name',busy?'연결 중':'시작하기','y')}</div>`;
    else{for(const f in inv)if(inv[f].room!==room)h+=`<div class="card"><b>${esc(inv[f].n)}</b><span>같이 타자고 불러요</span>${btn('join','같이 타기','y',`data-v="${esc(inv[f].room)}" data-f="${esc(f)}"`)}</div>`;
      for(const f in req)if(!fr[f])h+=`<div class="card"><b>${esc(req[f])}</b><span>친구 신청</span>${btn('yes','받기','y',`data-f="${esc(f)}"`)}${btn('no','거절','',`data-f="${esc(f)}"`)}</div>`;
      if(room){h+=`<div class="line"><div class="big"><span>방 번호</span><b class="n">${room.slice(0,3)} ${room.slice(3)}</b></div>${btn('share','방 주소 보내기','y')}</div>`;
        const ids=Object.keys(M).filter(k=>k!==me()&&M[k].on);h+=ids.length?ids.map(k=>`<div class="card"><b>${esc(M[k].n)}</b><span data-gap="${esc(k)}">${gap(k).t}</span>${btn('side','옆으로 가기','y',`data-f="${esc(k)}"`)}${host===me()?btn('kick','내보내기','',`data-f="${esc(k)}"`):''}</div>`).join(''):'<p>아직 혼자예요. 방 번호를 알려주거나 친구를 불러 보세요.</p>';
        h+=`<div class="line">${btn('mic',mic?'마이크 끄기':'마이크 켜기')}${btn('cam',cam?'카메라 끄기':'카메라 켜기')}${btn('leave','방 나가기')}</div><p class="note">소리가 울리면 이어폰을 써 주세요. 얼굴과 목소리는 저장되지 않아요.</p>`}
      else h+=`<div class="line">${btn('make','방 만들기','y')}</div><div class="line"><input id="irm" inputmode="numeric" maxlength="7" placeholder="방 번호 6자리" aria-label="방 번호" autocomplete="off">${btn('enter','들어가기')}</div>`;
      h+='<h3>친구</h3>';const fs=Object.keys(fr).sort((a,b)=>(fu[b]?.on?1:0)-(fu[a]?.on?1:0));h+=fs.length?fs.map(f=>{const u=fu[f]||{},on=u.on===true,inRoom=on&&u.room;return`<div class="card"><b>${esc(u.n||fr[f])}</b><span>${on?(inRoom?(u.room===room?'같은 방':'타는 중'):'접속 중'):'자리 비움'}</span>${inRoom&&u.room!==room?btn('join','같이 타기','y',`data-v="${esc(u.room)}" data-f="${esc(f)}"`):on&&!inRoom?btn('call','부르기','y',`data-f="${esc(f)}"`):''}${btn('del','지우기','',`data-f="${esc(f)}"`)}</div>`}).join(''):'<p>아직 등록한 친구가 없어요.</p>';
      h+=`<div class="line"><input id="ifr" inputmode="numeric" maxlength="9" placeholder="친구 번호 8자리" aria-label="친구 번호" autocomplete="off">${btn('ask','친구 신청')}</div><p>내 번호 <b class="n my">${code.slice(0,4)} ${code.slice(4)}</b></p>`}
    b.innerHTML=h;$('tgm').textContent=msg;for(const k in val){const i=$(k);if(i&&val[k])i.value=val[k]}if(kid)$(kid)?.focus({preventScroll:true});b.scrollTop=top}
  const show=q=>{open=q;$('tog').hidden=!q;if(q){msg='';paint();if(name&&!db&&!busy)act('name')}};
  let sure='';async function act(a,d={}){const f=d.f;msg='';if(a!==('kick')&&a!=='del')sure='';
    if(a==='name'){const n=($('inm')?.value||name).trim().slice(0,12);if(!n)return tell('이름을 적어 주세요');name=n;store.set(NK,n);if(busy)return;busy=true;paint();await start();busy=false;paint();if(asked){const c=asked;asked=null;await enter(c)}else if(!room){const q=JSON.parse(store.get(RK)||'null');if(q&&Date.now()-q.at<1800000&&await db.get(p(`rooms/${q.c}/meta`)))await enter(q.c);else store.set(RK,null)}return}
    if(a==='make')return create();if(a==='enter')return enter($('irm').value);if(a==='ask')return ask($('ifr').value);if(a==='yes')return accept(f);if(a==='no')return db.remove(p(`req/${me()}/${f}`));
    if(a==='join'){db.remove(p(`inv/${me()}/${f}`)).catch(()=>{});return enter(d.v,f)}if(a==='call')return invite(f);if(a==='share')return share();if(a==='side')return beside(f);if(a==='mic')return toggle('a');if(a==='cam')return toggle('v');if(a==='leave')return leave();
    if(a==='kick'||a==='del'){if(sure!==a+f){sure=a+f;return tell(a==='del'?'한 번 더 누르면 친구 목록에서 지워요':'한 번 더 누르면 방에서 내보내요')}sure='';return a==='del'?unfriend(f):kick(f)}}
  $('tgb').onclick=e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b.dataset).catch(fail)};
  $('tgb').onkeydown=e=>{if(e.key!=='Enter'||e.isComposing)return;const a={inm:'name',irm:'enter',ifr:'ask'}[e.target.id];if(a){e.preventDefault();act(a).catch(fail)}};
  $('tgx').onclick=()=>show(false);
  addEventListener('pagehide',()=>{call?.close()});
  if(asked&&/^\d{6}$/.test(asked))setTimeout(()=>show(true),300);else asked=null;
  // 식구를 바꾸면 친구에게 보이는 이름과 모습도 그 사람 것으로 바꾼다(친구 번호는 기기마다 하나)
  const who=n=>{if(n&&n!==name){name=n;store.set(NK,n);if(db)db.update(p('users/'+me()),{n}).catch(()=>{});if(room&&db&&mine){mine={...mine,n};db.update(rp('m/'+me()),{n}).catch(()=>{})}}};
  return{show,frame,crew,leave,who,get open(){return open},get room(){return room},look:()=>{if(room&&db){const l=look();if(l.sex!==mine.sex||l.wear!==mine.wear||l.ride!==mine.ride){mine={...mine,...l};db.update(rp('m/'+me()),l).catch(()=>{})}}},_:{get db(){return db},get M(){return M},R,get call(){return call},act,enter,beside,tick,get code(){return code},get fr(){return fr},get req(){return req},get inv(){return inv},gap}}}
