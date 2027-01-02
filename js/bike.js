// 실내자전거를 블루투스로 연결해 페달 회전수를 읽는다. 표준 신호 세 가지: 운동기구(FTMS), 속도·회전수(CSC), 파워미터.
// 제조사 전용 신호만 보내는 자전거는 뜻을 모르므로 속도를 지어내지 않고, 신호를 기록해 보낼 수 있게 한다.
const U=n=>'0000'+n.toString(16).padStart(4,'0')+'-0000-1000-8000-00805f9b34fb',sh=x=>{const u=String(x).toLowerCase().replace(/^0x/,'');return/^0000.{4}-0000-1000-8000-00805f9b34fb$/.test(u)?u.slice(4,8):u}; // 아이패드의 Bluefy는 '2A5B'처럼 짧은 대문자로 준다
const STD=[0x1826,0x1816,0x1818],KNOWN=[...STD,0x1814,0x180a,0x180f,0x180d,0xfff0,0xffe0,0xffe5,0xfff5,0xfe59,0xfee0,0xfee7,0xffb0,0xffc0,0xffd0,0xff00,0xfe00,0xfd00,0xae00].map(U).concat(['6e400001-b5a3-f393-e0a9-e50e24dcca9e','49535343-fe7d-4ae5-8fa9-9fafd205e455','a026ee01-0a7d-4ab3-97fa-f1500f9feb8b','0bf669f1-45f2-11e7-9598-0800200c9a66']);
const FRESH=4,hex=v=>[...new Uint8Array(v.buffer,v.byteOffset,v.byteLength)].map(x=>x.toString(16).padStart(2,'0')).join(' '),clock=()=>performance.now()/1000,wait=t=>new Promise(r=>setTimeout(r,t));
export function makeBike({onChange,ver=''}){
  let dev=null,st='off',run=0,val={},prev={},range=null,lines=[],t0=0,last={},cnt={},std=false,seenRpm=false,tries=0,mul=1;
  const set=q=>{if(q!==st){st=q;log('# '+q);onChange(q)}};
  const log=s=>{lines.push((clock()-t0).toFixed(1)+'s '+s);if(lines.length>600)lines.splice(80,1)};
  const put=(src,k,x)=>{if(!Number.isFinite(x)||x<0)return;(val[src]??={})[k]=[x,clock()];if(k==='rpm'&&x>0)seenRpm=true};
  // 바퀴나 크랭크가 돈 수와 그때의 시각으로 1초에 몇 번 도는지 잰다. 멈추면 같은 값이 계속 오므로 2.5초 뒤 0으로 본다.
  function turn(key,n,t,mod){const p=prev[key],now=clock();if(!p){prev[key]=[n,t,now];return null}
    if(n===p[0]||t===p[1])return now-p[2]>2.5?0:null;
    const r=((n-p[0]+mod)%mod)/(((t-p[1])&65535)/1024),gap=now-p[2];prev[key]=[n,t,now];return gap>30||r>25?null:r}
  function parse(id,v){const u16=o=>v.getUint16(o,true),L=v.byteLength;
    if(id==='2ad2'){const f=u16(0);let o=2;
      if(!(f&1)){put('ftms','spd',u16(o)/100);o+=2}if(f&2)o+=2;if(f&4){put('ftms','rpm',u16(o)/2);o+=2}if(f&8)o+=2;if(f&16)o+=3;
      // 저항 칸은 규격 판에 따라 1바이트 또는 2바이트라서, 전체 길이로 가려낸다
      if(f&32){const rest=(f&64?2:0)+(f&128?2:0)+(f&256?5:0)+(f&512?1:0)+(f&1024?1:0)+(f&2048?2:0)+(f&4096?2:0),one=L-o-rest===1;put('ftms','res',one?v.getUint8(o):v.getInt16(o,true));o+=one?1:2}
      if(f&64)put('ftms','pow',v.getInt16(o,true))}
    else if(id==='2a5b'){const f=v.getUint8(0);let o=1;
      if(f&1){const r=turn('w',v.getUint32(o,true),u16(o+4),2**32);if(r!=null)put('csc','spd',r*2.1*3.6*mul);o+=6}
      if(f&2){const r=turn('c',u16(o),u16(o+2),65536);if(r!=null)put('csc','rpm',r*60*mul)}}
    else if(id==='2a63'){const f=u16(0);put('pow','pow',v.getInt16(2,true));let o=4;if(f&1)o++;if(f&4)o+=2;if(f&16)o+=6;
      if(f&32){const r=turn('p',u16(o),u16(o+2),65536);if(r!=null)put('pow','rpm',r*60)}}}
  function got(id,v){const h=hex(v);cnt[id]=(cnt[id]||0)+1;if(h!==last[id]&&(cnt[id]<30||cnt[id]%5===0))log(id+' '+h);last[id]=h;
    try{parse(id,v)}catch(e){log('! '+id+' '+e.message)}
    if(['2ad2','2a5b','2a63'].includes(id))set('on')}
  async function link(me){const sv=await dev.gatt.connect();if(me!==run){dev.gatt.disconnect();return}
    let ss=[];try{ss=await sv.getPrimaryServices()}catch(e){log('! '+e.message)}
    let n=0,good=0;prev={};for(const s of ss){const sid=sh(s.uuid);log('서비스 '+sid);let cs=[];try{cs=await s.getCharacteristics()}catch(e){}
      for(const c of cs){const id=sh(c.uuid),p=c.properties;log('  '+id+' '+['read','notify','indicate','write','writeWithoutResponse'].filter(k=>p[k]).join(','));
        if(id==='2ad6'&&p.read){try{const v=await c.readValue(),a=v.getInt16(0,true),b=v.getInt16(2,true);log('  저항 범위 '+hex(v));if(b>a)range=[a,b]}catch(e){}}
        else if(p.notify||p.indicate){try{c.addEventListener('characteristicvaluechanged',e=>{if(me===run)got(id,e.target.value)});await c.startNotifications();n++;if(['2ad2','2a5b','2a63'].includes(id))good++}catch(e){log('  ! '+e.message)}}}}
    if(me!==run)return;if(!dev.gatt.connected)throw Error('연결이 도중에 끊김');std=good>0;if(st!=='on')set(good?'wait':'nosig')}
  async function start(any){if(!navigator.bluetooth)return;const me=++run;
    let d;try{d=await navigator.bluetooth.requestDevice(any?{acceptAllDevices:true,optionalServices:KNOWN}:{filters:STD.map(x=>({services:[U(x)]})),optionalServices:KNOWN})}
    catch(e){if(me===run){if(st!=='off')set('off');onChange(e.name==='NotFoundError'?'none':'fail')}return}
    if(me!==run)return;if(dev&&dev!==d)dev.gatt.disconnect();
    dev=d;val={};range=null;seenRpm=false;lines=[];last={};cnt={};t0=clock();log('게임 버전 '+ver);log('기기 '+(d.name||'이름 없음'));log(navigator.userAgent);set('load');
    if(!d._bk){d._bk=1;d.addEventListener('gattserverdisconnected',()=>{if(d===dev&&st!=='off'&&st!=='load'&&st!=='lost')again(run)})}
    try{await link(me)}catch(e){log('! '+e.message);if(me===run){run++;dev.gatt.disconnect();dev=null;set('off');onChange('fail')}}}
  // 끊기면 2분쯤 다시 이어 본다. 그동안 자전거는 천천히 멈춘다.
  async function again(me){set('lost');val={};for(tries=1;tries<=14;tries++){await wait(Math.min(10,1+tries*1.5)*1000);if(me!==run)return;try{await link(me);return}catch(e){log('! '+e.message)}}
    if(me===run){run++;dev=null;set('off');onChange('gone')}}
  function stop(){run++;const d=dev;dev=null;val={};set('off');try{d?.gatt.disconnect()}catch(e){}}
  const get=k=>{const t=clock();for(const s of['ftms','csc','pow']){const q=val[s]?.[k];if(q&&t-q[1]<FRESH&&!(k==='rpm'&&!q[0]&&!seenRpm&&(val[s].spd?.[0]>1)))return q[0]}return null};
  return{start,stop,parse:got,
    // 25센트 라이드는 신호 속 시각과 실제 시간이 두 배 차이 난다. 어느 쪽이 맞는지 몰라 표준대로 읽고, 절반으로 나오면 사용자가 2배로 맞춘다.
    get double(){return mul===2},set double(q){mul=q?2:1},get csc(){return st==='on'&&val.ftms?.rpm==null&&val.csc?.rpm!=null},
    get state(){return st},get on(){return st==='on'||st==='wait'||st==='lost'},get name(){return dev?.name||''},get rpm(){return get('rpm')},get spd(){return get('spd')},get pow(){return get('pow')},
    // 회전수를 안 보내는 자전거는 속도나 파워로 어림한다. k는 게임에서 1 rpm이 내는 시속.
    target(k){const r=get('rpm');if(r!=null)return Math.min(r,160);const s=get('spd');if(s!=null)return Math.min(s/k,160);const p=get('pow');return p==null?0:Math.min(27*Math.cbrt(p/100)/k,160)},
    get guess(){return st==='on'&&get('rpm')==null&&(get('spd')!=null||get('pow')!=null)},
    // 저항 범위를 알려주는 자전거만 게임의 1~7단으로 바꿔 쓴다
    get level(){const r=val.ftms?.res?.[0];return st==='on'&&range&&r!=null?1+6*Math.min(1,Math.max(0,(r-range[0])/(range[1]-range[0]))):null},
    get text(){return['부산 라이드 자전거 신호 기록',...lines].join('\n')}}}
