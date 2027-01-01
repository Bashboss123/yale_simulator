// The shared room uses an anonymous server relay. Only private invitations use WebRTC.
function campusPacket(){
 const round=n=>Math.round(n*100)/100;
 return [round(player.x),round(player.z),myHeight(),round(player.a%(2*PI)),moveCode(),mode,hood,skin,hair,+!!player.s,peerHidden(),0,+danActive(),myRoom(),+!!womanAvatar,+!!daypack,+!!driving?.motor,+questDone(4)]
}
function joinCommons(){
 if(location.protocol!=='https:'&&location.hostname!=='localhost')return duoLobby('Use the live website to join the public room.');
 const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 beginSession('multi');
 const d=duo={public:true,live:true,key,roster:new Map(),state:'Connecting',tries:0,last:0};
 const spawn=sites[4],angle=parseInt(key.slice(0,4),16)/65536*PI*2;
 [player.x,player.z]=clearPoint(spawn[4]+5*Math.sin(angle),spawn[5]+5*Math.cos(angle));
 player.a=heading=angle+PI;sessionHUD();
 d.pulse=setInterval(()=>publicPulse(d),150);
 openCommons(d);
 toast('Cross Campus · Other players have a name tag and a ring',3500)
}
function rosterUpdate(d,data){
 if(d!==duo||!Array.isArray(data)||data.length>65||!/^[0-9a-f]{12}$/.test(data[0]))return;
 d.id=data[0];d.last=Date.now();d.state='Online';d.misses=0;
 // A socket that opens and soon drops still counts as a failure.
 if(d.last-d.started>15000)d.tries=0;
 const next=new Map(),heard=[];
 for(const entry of data.slice(1)){
  if(!Array.isArray(entry))continue;
  const [id,v,news]=entry;if(news)heard.push([id,news]);
  if(!/^[0-9a-f]{12}$/.test(id)||!Array.isArray(v)||v.length!==18||!v.every(Number.isFinite))continue;
  const temp={remote:d.roster.get(id),peerMoves:true};
  readPeer(temp,JSON.stringify(v));
  if(temp.remote&&temp.remote!==d.roster.get(id)){
   temp.remote.id=id;next.set(id,temp.remote)
  }
 }
 d.roster=next;
 for(const [id,news] of heard)if(next.has(id))campusHear(d,id,news)
}
function openCommons(d){
 if(duo!==d||document.hidden)return;
 d.started=Date.now();d.state=d.tries?'Reconnecting':'Connecting';
 if(typeof WebSocket==='undefined'){d.poll=true;return}
 const ws=d.socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/commons');
 ws.onopen=()=>{if(duo===d&&ws===d.socket)publicPulse(d)};
 ws.onmessage=e=>{if(duo===d&&ws===d.socket&&typeof e.data==='string'&&e.data.length<32768){
  try{const v=JSON.parse(e.data);if(v[0]==='~'){if(d.roster.has(v[1]))campusHear(d,v[1],v[2])}else rosterUpdate(d,v)}catch{}
 }};
 ws.onclose=e=>{
  if(duo===d)dropSocket(d,ws,e.code)
 }
}
// Some networks refuse sockets or leave them hanging. After two tries, ask by request instead.
function dropSocket(d,ws,code=0){
 if(ws!==d.socket)return;
 d.socket=null;d.roster.clear();d.state=code===1013?'Busy':'Reconnecting';d.last=0;
 if(++d.tries>=2){d.poll=true;return}
 d.timer=setTimeout(()=>openCommons(d),1100+Math.random()*500)
}
function roomMissed(d,busy,wait){
 d.misses=(d.misses||0)+1;d.state=busy?'Busy':d.misses>2?'Can’t connect':'Reconnecting';d.nextPoll=Date.now()+wait;
 if(d.misses===3&&!busy)toast('Can’t reach the public room · Check your connection or try another network',6000)
}
async function publicPulse(d){
 if(duo!==d||document.hidden)return;
 const now=Date.now(),ws=d.socket;
 if(d.last&&now-d.last>9000){d.roster.clear();d.state='Reconnecting';d.last=0}
 if(ws&&now-Math.max(d.last,d.started)>(ws.readyState===1?9000:6000)){try{ws.close()}catch{}dropSocket(d,ws);return}
 if(!d.poll&&ws?.readyState!==1)return;
 if(d.poll&&(d.busy||now<d.nextPoll))return;
 if(!d.poll&&ws.bufferedAmount>=16384)return;
 const news=publicNews(d),body=JSON.stringify(news?[d.key,campusPacket(),news]:[d.key,campusPacket()]);
 if(!d.poll){ws.send(body);return}
 d.busy=true;d.nextPoll=now+1100;
 try{
  const response=await fetch('/api/commons',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(6500)});
  if(!response.ok)return roomMissed(d,response.status===429,5000);
  rosterUpdate(d,await response.json())
 }catch{if(duo===d)roomMissed(d,false,4000)}finally{d.busy=false}
}
function exitCommons(d){
 clearInterval(d.pulse);clearTimeout(d.timer);
 d.socket?.close();
 if(d.poll&&d.id)fetch('/api/commons',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify([d.key,null])}).catch(()=>{})
}
function publicName(id){return 'Eli '+id.slice(-4).toUpperCase()}
function publicStatus(d){
 return 'Public · '+(d.state==='Online'?(1+d.roster.size)+' online':d.state)
}
function commonsPanel(d){
 const rows=Array.from(d.roster.values()).sort((a,b)=>nearVisitor(a)-nearVisitor(b)).map(r=>'<div class="row">'+publicName(r.id)+'<small>'+(r.hidden?floorNames[r.zone]||'Indoors':farText(nearVisitor(r))+' away')+'</small></div>').join('');
 panel('duo','Cross Campus','<div class="scoreBoard">'+publicStatus(d)+'<span>'+(d.id?publicName(d.id):'')+'</span></div><p>Anyone can join. Your avatar and in-game position are shared. Everyone sees the same people, cars, shuttles and police. Press F beside somebody’s car to ride along. Quests and doors are your own.</p><footer><button id="publicStay" class="primary">Resume</button><button id="publicLeave">Leave room</button></footer><h3>Other players</h3>'+ (rows||'<p>'+(d.state==='Online'?'You’re first here. Friends can join through Multiplayer → Join public room.':'Waiting for the room…')+'</p>'));
 $('publicStay').onclick=closePanel;$('publicLeave').onclick=titleScreen
}
if(typeof window!=='undefined'&&window.addEventListener){
 window.addEventListener('pagehide',()=>{if(duo?.public)exitCommons(duo)});
 document.addEventListener('visibilitychange',()=>{
  const d=duo;if(!d?.public)return;
  if(document.hidden){clearTimeout(d.timer);const old=d.socket;d.socket=null;old?.close();d.state='Reconnecting';d.roster.clear()}
  else{clearInterval(d.pulse);d.pulse=setInterval(()=>publicPulse(d),150);if(!d.poll&&!d.socket)openCommons(d)}
 })
}
