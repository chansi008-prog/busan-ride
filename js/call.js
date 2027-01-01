// 얼굴과 목소리: 기기끼리 직접 주고받는다(WebRTC). Firebase는 처음 서로를 찾을 때만 쓴다.
// 두 사람 사이에 소리 길과 영상 길을 하나씩 미리 열어 두고, 켜고 끌 때는 내용만 갈아 끼운다.
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
import {camera} from './cam.js';
export function makeCall({uid,send,onChange}){
  const P=new Map(),L={a:null,v:null},tries={};let wait={};
  const put=p=>{for(const t of p.pc.getTransceivers()){const k=t.receiver.track.kind==='audio'?'a':'v';if(t.sender.track!==L[k])t.sender.replaceTrack(L[k]).catch(()=>{});if(k==='v'&&L.v)limit(t.sender)}};
  const limit=s=>{try{const q=s.getParameters();if(!q.encodings?.length)return;q.encodings[0].maxBitrate=220000;q.encodings[0].maxFramerate=15;s.setParameters(q).catch(()=>{})}catch(e){}};
  const offerer=id=>uid<id;
  function drop(id){const p=P.get(id);if(!p)return;P.delete(id);p.dead=true;clearTimeout(p.t);p.pc.close();p.au.srcObject=null;p.au.remove();p.vi.srcObject=null;onChange()}
  function make(id,g){
    drop(id);const pc=new RTCPeerConnection({iceServers:ICE}),au=document.createElement('audio'),vi=document.createElement('video');
    au.autoplay=true;au.style.display='none';document.body.append(au);vi.autoplay=vi.muted=vi.playsInline=true;vi.setAttribute('playsinline','');
    const p={pc,g,au,vi,q:[],ok:false,dead:false,t:0,n:0};P.set(id,p);
    pc.onicecandidate=e=>{if(e.candidate&&!p.dead)send(id,{t:'c',g,d:JSON.stringify(e.candidate)})};
    pc.ontrack=e=>{const el=e.track.kind==='audio'?au:vi;el.srcObject=new MediaStream([e.track]);el.play?.().catch(()=>{});onChange()};
    pc.onconnectionstatechange=()=>{if(p.dead)return;onChange();clearTimeout(p.t);const s=pc.connectionState;if(s==='connected')tries[id]=0;if(s==='failed')again(id);else if(s==='disconnected')p.t=setTimeout(()=>{if(!p.dead&&pc.connectionState!=='connected')again(id)},6000)};
    return p}
  // 끊기면 잠깐 쉬었다가 다시 잇는다. 부르는 쪽은 늘 같은 사람이라 서로 엇갈리지 않는다
  function again(id){const n=tries[id]=(tries[id]||0)+1;if(n>4)return;setTimeout(()=>{if(!P.has(id))return;offerer(id)?start(id):send(id,{t:'r',g:'',d:''})},800*n)}
  async function start(id){if(!offerer(id)){send(id,{t:'r',g:'',d:''});return}
    const g=Math.random().toString(36).slice(2,10),p=make(id,g);p.pc.addTransceiver('audio',{direction:'sendrecv'});p.pc.addTransceiver('video',{direction:'sendrecv'});put(p);
    try{await p.pc.setLocalDescription(await p.pc.createOffer());if(!p.dead)send(id,{t:'o',g,d:p.pc.localDescription.sdp})}catch(e){}}
  const flush=async p=>{p.ok=true;for(const c of p.q.splice(0))await p.pc.addIceCandidate(c).catch(()=>{})};
  // 받은 신호는 사람마다 차례대로 처리한다
  async function one(id,m){
    if(m.t==='r'){if(offerer(id))await start(id);return}
    if(m.t==='o'){if(offerer(id))return;const p=make(id,m.g);await p.pc.setRemoteDescription({type:'offer',sdp:m.d});for(const t of p.pc.getTransceivers())t.direction='sendrecv';put(p);await p.pc.setLocalDescription(await p.pc.createAnswer());if(!p.dead)send(id,{t:'a',g:m.g,d:p.pc.localDescription.sdp});await flush(p);return}
    const p=P.get(id);if(!p||p.g!==m.g)return;
    if(m.t==='a'){if(p.pc.signalingState==='have-local-offer'){await p.pc.setRemoteDescription({type:'answer',sdp:m.d});await flush(p)}return}
    if(m.t==='c'){const c=JSON.parse(m.d);if(p.ok)await p.pc.addIceCandidate(c).catch(()=>{});else p.q.push(c)}}
  const recv=(id,m)=>{wait[id]=(wait[id]||Promise.resolve()).then(()=>one(id,m)).catch(()=>{})};
  async function media(k,on){
    if(!on){L[k]?.stop();L[k]=null;P.forEach(put);onChange();return true}
    if(!navigator.mediaDevices?.getUserMedia)throw Error('https');
    const t=k==='v'?await camera():(await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})).getTracks()[0];
    L[k]?.stop();L[k]=t;L[k].onended=()=>{if(L[k]){L[k]=null;P.forEach(put);onChange(k)}};P.forEach(put);onChange();return true}
  return{recv,start,drop,media,has:id=>P.has(id),peer:id=>P.get(id),state:id=>P.get(id)?.pc.connectionState||'',local:L,wake:()=>P.forEach(p=>{p.au.play().catch(()=>{});p.vi.play().catch(()=>{})}),reset:id=>{tries[id]=0},close(){for(const id of[...P.keys()])drop(id);for(const k in L){L[k]?.stop();L[k]=null}wait={}}}}
