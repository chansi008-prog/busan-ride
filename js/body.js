// 몸으로 조종하기: 앞쪽 카메라에서 얼굴 자리를 찾아 몸이 좌우로 몇 cm 움직였는지 잰다.
// 계산은 모두 이 기기 안에서 하고, 카메라 화면은 저장하거나 보내지 않는다.
import {camera} from './cam.js';
const MP='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14',MODEL='https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
const DEAD=3,FULL={low:22,mid:15,high:10},EYE=6.3,KEY='busan-ride-body';   // cm. EYE: 두 눈 사이 어른 평균
const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1],cl=(x,a,b)=>Math.min(b,Math.max(a,x));
export function makeBody({onChange}){
  let det=null,track=null,timer=0,st='off',cx=0,sc=0,cm=0,lean=0,last=0,seen=0,buf=[],vt=-1,sens='mid',arm=0,cost=0;const cnt={l:0,r:0};
  try{const q=localStorage.getItem(KEY);if(FULL[q])sens=q}catch(e){}
  const vid=document.createElement('video');vid.muted=vid.autoplay=vid.playsInline=true;vid.setAttribute('playsinline','');
  const set=q=>{if(q!==st){st=q;onChange(q)}};
  // 한 번 잰 값: x는 화면 속 두 눈 가운데, e는 두 눈 사이(둘 다 화면 점)
  function feed(x,e,t){const dt=cl(t-last,.01,.5);last=t;
    if(x==null){if(t-seen>1.2&&(st==='on'||st==='lost')){lean+=(0-lean)*Math.min(1,dt*1.5);cm=0;set('lost')}else if(t-seen>1.2&&st==='cal'){buf=[];set('find')}return}
    seen=t;
    if(st==='find'){buf=[];set('cal')}
    if(st==='cal'){buf.push([t,x,e]);if(t-buf[0][0]>=3&&buf.length>=12){const xs=buf.map(b=>b[1]),es=med(buf.map(b=>b[2])),s=[...xs].sort((a,b)=>a-b),w=(s[s.length*.9|0]-s[s.length*.1|0])/es*EYE;
        // 기억하는 동안 몸이 많이 움직였으면 앞부분을 버리고 더 기다린다
        if(w>6)buf=buf.slice(buf.length>>1);else{cx=med(xs);sc=es/EYE;cm=lean=0;set('on')}}return}
    if(st==='lost')set('on');
    sc+=(e/EYE-sc)*Math.min(1,dt*.1);
    // 카메라 화면은 거울이 아니라서, 내가 오른쪽으로 가면 화면에서는 왼쪽으로 간다
    cm+=(cl((cx-x)/sc,-40,40)-cm)*(1-Math.exp(-dt/.3));
    const a=Math.abs(cm);if(a<DEAD)cx-=cm*sc*Math.min(1,dt*.04);        // 앉은 자세가 조금씩 바뀌는 것을 천천히 따라간다
    lean=Math.sign(cm)*cl((a-DEAD)/(FULL[sens]-DEAD),0,1);
    if(Math.abs(lean)<.15)arm=1;else if(arm&&Math.abs(lean)>.45){arm=0;lean>0?cnt.r++:cnt.l++}}
  function loop(){timer=setTimeout(loop,cost>20?130:70);  // 느린 기기에서는 덜 자주 읽어 화면이 끊기지 않게
    if(!det||document.hidden||vid.readyState<2||vid.currentTime===vt)return;vt=vid.currentTime;const t0=performance.now();let f=null;
    try{for(const d of det.detectForVideo(vid,t0).detections)if(!f||d.boundingBox.width>f.boundingBox.width)f=d}catch(e){return}
    cost+=(performance.now()-t0-cost)*.1;const k=f?.keypoints;if(!k||k.length<2)return feed(null,0,t0/1000);
    const W=vid.videoWidth,H=vid.videoHeight,e=Math.hypot((k[0].x-k[1].x)*W,(k[0].y-k[1].y)*H);e<4?feed(null,0,t0/1000):feed((k[0].x+k[1].x)/2*W,e,t0/1000)}
  let run=0;async function start(){if(st!=='off')return;const me=++run;set('load');try{const t=await camera();if(me!==run){t.stop();return}track=t;track.onended=()=>stop();vid.srcObject=new MediaStream([track]);vid.play().catch(()=>{});
      if(!det){const{FilesetResolver,FaceDetector}=await import(MP+'/vision_bundle.mjs'),d=await FaceDetector.createFromOptions(await FilesetResolver.forVisionTasks(MP+'/wasm'),{baseOptions:{modelAssetPath:MODEL,delegate:'CPU'},runningMode:'VIDEO',minDetectionConfidence:.5});det??=d}
      if(me!==run)return;cnt.l=cnt.r=0;arm=1;seen=last=performance.now()/1000;set('find');loop()}catch(e){if(me===run)stop();throw e}}
  function stop(){run++;clearTimeout(timer);track?.stop();track=null;vid.srcObject=null;lean=cm=0;buf=[];set('off')}
  return{start,stop,vid,cnt,feed,center(){if(st==='on'||st==='lost'||st==='cal'){buf=[];lean=cm=0;set('find')}},reset(){cnt.l=cnt.r=0},
    get on(){return st==='on'||st==='lost'},get state(){return st},get lean(){return lean},get cm(){return cm},get cost(){return cost},get sens(){return sens},set sens(q){if(FULL[q]){sens=q;try{localStorage.setItem(KEY,q)}catch(e){}}},
    _test(q){st=q;last=seen=0;cx=160;sc=4;arm=1}}}
