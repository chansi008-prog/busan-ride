// 앞쪽 카메라 하나를 얼굴 영상과 몸 조종이 나눠 쓴다. 같은 카메라를 두 번 열면 아이폰·아이패드에서 먼저 연 쪽이 멈출 수 있다.
let base=null,n=0,opening=null;
export async function camera(){
  if(!navigator.mediaDevices?.getUserMedia)throw Error('https');
  if(!base||base.readyState==='ended'){opening||=navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:320},height:{ideal:240},frameRate:{ideal:15,max:20}}}).finally(()=>{opening=null});const t=(await opening).getVideoTracks()[0];if(!base||base.readyState==='ended'){base=t;n=0}}
  const src=base,t=src.clone(),stop=t.stop.bind(t);let off=false;n++;
  t.stop=()=>{if(off)return;off=true;stop();if(src===base&&--n<=0){base.stop();base=null;n=0}};
  return t}
