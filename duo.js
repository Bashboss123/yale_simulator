// A one-time room code exchanges WebRTC descriptions. No camera or mic.
let duo=null;
function leaveDuo(){
 const d=duo;duo=null;if(!d)return;
 if(d.public)return exitCommons(d);
 clearTimeout(d.timer);clearTimeout(d.timeout);d.pc?.close();d.channel?.close()
}
// A private room is for exploring, or for one game: 'cars' or 'ball'.
const roomGames={cars:'circuit',ball:'bladderball'},roomGame=d=>d?.cars?'cars':d?.ball?'ball':'';
function duoLobby(message='',game=roomGame(duo)){
 if(game===true)game='cars';
 leaveDuo();
 panel('duo','Multiplayer','<button class="openRoom" id="publicJoin"><b>Join public room ↗</b><small>Cross Campus · No code needed</small></button><p id="publicInfo">Anyone can join and see your avatar and in-game position. You’ll get a temporary nickname.</p><h3>Private room · Two players</h3><p id="privateInfo">Explore or race with a friend.</p><button id="hostRoom">Create private room</button><h3>Have a code?</h3><input id="roomInput" placeholder="12-character code" maxlength="16" autocomplete="off" spellcheck="false" aria-label="Room code"><footer><button id="joinRoom">Join room</button><button id="cancelRoom">Back</button></footer><p id="roomError" role="status"></p><p>Only share codes with someone you trust. A direct connection can reveal your network address to the other player. No voice or video.</p>');
 $('roomError').textContent=message;
 if(game){
  $('title').textContent=game==='cars'?'Campus Circuit · Multiplayer':'Bladderball with a friend';
  $('publicJoin').hidden=true;
  $('publicInfo').hidden=true;
  $('privateInfo').textContent=game==='cars'?'Send the room code to a friend. The countdown starts when you connect.':'Create a room and send the code to a friend. You play Blue and they play Gold, each with two computer teammates.'
 }
 $('publicJoin').onclick=joinCommons;
 $('hostRoom').onclick=()=>connectRoom('',game);
 $('joinRoom').onclick=()=>{
  const code=$('roomInput').value.toUpperCase().replace(/[ -]/g,'');
  if(!/^[A-F0-9]{12}$/.test(code))return $('roomError').textContent='Enter all 12 characters from the host.';
  connectRoom(code,game)
 };
 $('roomInput').onkeydown=e=>{if(e.key==='Enter')$('joinRoom').onclick()};
 $('cancelRoom').onclick=game==='cars'?circuitMenu:game==='ball'?()=>matchPanel(true):closePanel
}
async function handshake(action,code,sdp){
 const response=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,code,sdp})});
 if(!response.ok)throw Error(response.status===404?'expired':response.status===409?'full':'server');
 return response.json()
}
async function collectICE(pc){
 if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
  const done=()=>{clearTimeout(timer);pc.onicegatheringstatechange=null;resolve()};
  const timer=setTimeout(done,4500);
  pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()}
 });
 return pc.localDescription.sdp
}
function roomReady(d,channel){
 if(d!==duo)return channel.close();
 // The host's room decides the game, whichever menu the code was typed into.
 if(!d.host)for(const k in roomGames)d[k]=channel.label===roomGames[k];
 d.channel=channel;
 channel.onmessage=e=>{if(duo===d)readPeer(d,e.data)};
 channel.onclose=()=>{
  if(duo!==d)return;
  if(d.cars&&circuit)return circuitLost();
  if(bb?.peer===d)return friendLost(d);
  if(!started)return duoLobby('The other player left. Create a new room.');
  d.disconnected=true;d.remote=null;d.racing=false;modes[2].disabled=false;toast('Your partner disconnected · Open Multiplayer to leave')
 };
 channel.onopen=()=>{
  if(duo!==d)return;
  clearTimeout(d.timeout);clearTimeout(d.timer);
  if(d.cars)return circuitConnect(d);
  if(d.ball)return friendMatch(d);
  // Start both peers at Phelps. Game state is private apart from movement and race progress.
  duo=null;beginSession('multi');duo=d;d.live=true;sessionHUD();
  toast('Connected · Cyan marks your partner · Tap Multiplayer to race',5500)
 }
}
async function connectRoom(code,game=''){
 if(typeof RTCPeerConnection==='undefined'||location.protocol==='file:')return duoLobby('Open the live site in a WebRTC browser to play.',game);
 leaveDuo();musicStart();ambientStart();const d=duo={cars:game==='cars',ball:game==='ball',host:!code,sendAt:0,progress:0,remote:null,ready:false,peerReady:false,racing:false};
 panel('duo',code?'Joining room':'Private room','<p id="roomState">Connecting…</p><button class="roomCode" id="roomCopy" hidden></button><p id="copyNote"></p><footer><button id="abortRoom">Cancel</button></footer>');
 $('abortRoom').onclick=()=>duoLobby();
 d.timeout=setTimeout(()=>{if(duo===d&&!d.live)duoLobby('Connection timed out. Try a new code or a different network.')},125000);
 function failure(e){
  if(duo!==d||d.live)return;
  duoLobby(({expired:'Code expired or not found. Ask for a new room.',full:'This room is full.',server:'Room service unavailable. Please retry.'})[e.message]||'Connection failed. Try a different network or a new code.')
 }
 try{
  const pc=d.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
  pc.onconnectionstatechange=()=>{if(duo===d&&pc.connectionState==='failed'){if(d.live)d.channel.close();else failure(Error('connection'))}};
  if(!code){
   roomReady(d,pc.createDataChannel(roomGames[game]||'campus'));
   await pc.setLocalDescription(await pc.createOffer());
   const info=await handshake('host',undefined,await collectICE(pc));if(duo!==d)return;
   $('roomState').textContent='Send this code to your friend. Keep this screen open for up to two minutes.';
   const b=$('roomCopy');b.hidden=false;b.textContent=info.code.match(/.{4}/g).join(' ');
   $('copyNote').textContent='Tap the code to copy · Waiting for a player';
   b.onclick=async()=>{try{await navigator.clipboard.writeText(info.code);$('copyNote').textContent='Copied · Waiting for a player'}catch{$('copyNote').textContent='Share the twelve characters above.'}};
   async function poll(){
    if(duo!==d||d.live)return;
    try{
     const a=await handshake('poll',info.code);if(duo!==d)return;
     if(!a.sdp){d.timer=setTimeout(poll,2000);return}
     $('roomState').textContent='Player found · Connecting directly…';
     await pc.setRemoteDescription({type:'answer',sdp:a.sdp})
    }catch(e){failure(e)}
   }
   d.timer=setTimeout(poll,1600)
  }else{
   pc.ondatachannel=e=>roomReady(d,e.channel);
   const a=await handshake('join',code);if(duo!==d)return;
   await pc.setRemoteDescription({type:'offer',sdp:a.sdp});
   await pc.setLocalDescription(await pc.createAnswer());
   await handshake('reply',code,await collectICE(pc));
   if(duo===d&&!d.live)$('roomState').textContent='Waiting for the host to connect…'
  }
 }catch(e){failure(e)}
}
const duoRoute=[4,2,5];
function duoSend(d,p){
 if(d.channel?.readyState==='open'&&d.channel.bufferedAmount<65536)d.channel.send(JSON.stringify(p))
}
function readPeer(d,raw){
 if(typeof raw!=='string'||raw.length>(d.ball?900:512))return;
 let v;try{v=JSON.parse(raw)}catch{return}
 if(!Array.isArray(v))return;
 if(d.cars)return circuitReceive(d,v);
 if(d.ball)return friendReceive(d,v);
 if(v[0]==='moves'){d.peerMoves=true;return}
 if(v[0]==='ball'){d.peerBall=!!v[1];if(d.peerBall&&d.askBall)return friendMatch(d);if(d.peerBall)toast('Your friend wants to play Bladderball · Open Multiplayer',5000);return}
 if(v[0]==='ready'){d.peerReady=!!v[1];if(d.host&&d.ready&&d.peerReady&&!d.racing)raceStart(d);return}
 if(v[0]==='go'&&!d.host&&d.ready&&!d.racing)return raceStart(d);
 if(v[0]==='stop'){raceStop(d,'Race cancelled');return}
 if(v[0]==='win'&&!d.host&&d.racing){raceStop(d,v[1]?'You won!':'Your partner won');return}
 if((v.length!==14&&v.length!==18)||!v.every(Number.isFinite))return;
 const [x,z,h,a,cycle,m,j,t,k,moving,hidden,progress,dog,level,woman,pack,motor,bandana]=v;
 if(!Number.isInteger(level)||level>14||level<0&&level!==-4||Math.abs(x)>1800||Math.abs(z)>1800||Math.abs(h)>1000||Math.abs(a)>1e6||Math.abs(cycle)>1e9||![0,1,2,3].includes(m)||!colors[j]||!skins[t]||!hairs[k]||progress<0||progress>3||!Number.isInteger(progress))return;
 const old=d.remote,blendIt=old&&Math.hypot(old.x-x,old.z-z)<15;
 d.remote={x:blendIt?old.x:x,z:blendIt?old.z:z,X:x,Z:z,h,a,cycle,m,j,t,k,moving:!!moving,hidden,progress,dog,level,woman:!!woman,pack:!!pack,motor:!!motor,bandana:!!bandana};guestNews(d.remote,old,d.peerMoves);
 if(d.host&&d.racing&&d.countdown<=0&&progress===3&&closeRacePoint(x,z,2))raceWin(d,true)
}
function duoStatus(){
 const d=duo;if(d?.public)return publicStatus(d);if(!d||d.disconnected)return 'Multiplayer · Disconnected';
 if(d.racing)return d.countdown>0?'Ready · '+Math.ceil(d.countdown):d.progress===3?'Finish':(d.progress+1)+'/3 · '+sites[duoRoute[d.progress]][0];
 return d.ready?'Waiting · Cancel':d.peerReady?'Race invite · Accept':d.peerBall?'Bladderball invite · Accept':d.askBall?'Bladderball · Waiting':'Multiplayer · '+(d.remote?Math.round(Math.hypot(player.x-d.remote.x,player.z-d.remote.z))+' m':'Connected')
}
function duoPanel(){
 const d=duo;if(!d)return;if(d.public)return commonsPanel(d);
 panel('duo','Multiplayer','<p>'+(d.disconnected?'Partner disconnected.':(d.result||'Explore together. The cyan dot is your friend. Doors, traffic and NPCs run separately on each device.'))+'</p>'+
 '<h3>Campus sprint</h3><p>Both players start at Phelps Gate when ready. Reach Cross Campus, Sterling, then Woolsey Hall. Walk or bike through each gold marker. No flying or fast travel.</p>'+
 '<h3>Bladderball</h3><p>One of you on Blue, one on Gold, with two computer teammates each. First to three wins.</p>'+
 '<footer><button id="duoBall" '+(d.disconnected||d.racing?'disabled':'')+'>'+(d.askBall?'Cancel Bladderball':d.peerBall?'Accept Bladderball':'Play Bladderball')+'</button><button id="duoRace" '+(d.disconnected?'disabled':'')+'>'+(d.racing||d.ready?'Cancel race':d.peerReady?'Accept race':'Ready to race')+'</button><button id="duoExit">Leave room</button></footer>');
 $('duoExit').onclick=titleScreen;
 $('duoBall').onclick=()=>{
  closePanel();d.askBall=!d.askBall;duoSend(d,['ball',+d.askBall]);
  if(d.askBall&&d.peerBall)return friendMatch(d);
  toast(d.askBall?'Waiting for your friend to accept':'Invitation withdrawn',2500)
 };
 $('duoRace').onclick=()=>{
  closePanel();
  if(d.racing||d.ready){duoSend(d,['stop']);return raceStop(d,'Race cancelled')}
  d.ready=true;duoSend(d,['ready',1]);if(d.host&&d.peerReady)raceStart(d)
 }
}
function raceStart(d){
 if(d.host)duoSend(d,['go']);
 if(duel)duelExit();
 resetMotion();mode=0;player.h=0;route=courseTarget=-1;closePanel();refresh();
 [player.x,player.z]=clearPoint(H[4]+(d.host?-.7:.7),H[5]);player.a=heading=0;
 Object.assign(d,{racing:true,ready:false,peerReady:false,countdown:3,progress:0,result:''});
 modes[2].disabled=true;toast('Follow the gold dots · Walk or bike',3000)
}
function raceStop(d,msg){
 Object.assign(d,{racing:false,ready:false,peerReady:false,result:msg,progress:0});modes[2].disabled=false;toast(msg,4500)
}
function raceWin(d,guest){duoSend(d,['win',guest]);raceStop(d,guest?'Your partner won':'You won!')}
function closeRacePoint(x,z,i){
 const s=sites[duoRoute[i]];
 return s&&Math.hypot(x-s[4],z-s[5])<24
}
function peerHidden(){return +(!!dorm||peal.inside||below||inBass||sciAway||!!duel||!!bkUp||!!bkRide)}
function duoTick(dt){
 if(duo?.cars||duo?.ball)return;
 const d=duo;if(!d?.live||d.disconnected)return;
 if(d.public){
  for(const r of d.roster.values())guestMove(r,dt);
  return
 }
 if(d.racing){
  d.countdown-=dt;
  if(d.countdown<=0&&mode<=1&&!peerHidden()&&closeRacePoint(player.x,player.z,d.progress)){
   d.progress++;d.sendAt=0;
   if(d.progress===3&&d.host)raceWin(d,false);
   else toast(d.progress===3?'Finish!':'Checkpoint '+d.progress+'/3')
  }
 }
 const r=d.remote;
 if(r)guestMove(r,dt);
 // Say every few seconds that this page also sends jumps.
 if(!(time<d.helloAt)){d.helloAt=time+4;duoSend(d,['moves'])}
 if(time<d.sendAt)return;d.sendAt=time+.075;
 duoSend(d,[player.x,player.z,player.h,player.a,moveCode(),mode,hood,skin,hair,+!!player.s,peerHidden(),d.progress,+danActive(),smlTier,+!!womanAvatar,+!!daypack,+!!(driving?.motor||scoot),+questDone(4)])
}
function drawPartner(){
 if(duo?.public){
  const near=Array.from(duo.roster.values()).filter(r=>!r.hidden&&r.level===smlTier).sort((a,b)=>nearVisitor(a)-nearVisitor(b));
  for(const r of near.slice(0,18))drawGuest(r)
 }else drawGuest(duo?.remote)
}
function drawGuest(r){
 if(!r||r.hidden||peerHidden()||r.level!==smlTier||Math.hypot(cam[0]-r.x,cam[2]-r.z)>155)return;
 const h=guestHeight(r);
 if(r.dog){const from=batch.length;drawDan(r.x,r.z,r.a,r.step*2.25,r.leap.lift?.28:r.go,0,h);flipAround(from,r.x,ground(r.x,r.z)+h+.42,r.z,r.a,r.leap.flip)}
 else drawNetworkAvatar(r,h);
 const y=ground(r.x,r.z)+h+(r.dog?1.1:2.26)+Math.sin(time*3)*.065;
 cube(r.x,y,r.z,.19,.19,.17,13,[.1,1.5,1.8],time)
}
function partnerTag(){
 if(duo?.public)return Array.from(duo.roster.values()).filter(r=>nearVisitor(r)<55).sort((a,b)=>nearVisitor(a)-nearVisitor(b)).slice(0,6).map(guestTag).join('');
 return guestTag(duo?.remote)
}
function guestTag(r){
 if(!r||r.hidden||peerHidden()||r.level!==smlTier)return '';
 const v=[r.x-cam[0],ground(r.x,r.z)+guestHeight(r)+2.7-cam[1],r.z-cam[2]],dep=dot3(v,dir);
 if(dep<1||dep>155)return '';
 const x=50*(1+dot3(v,side)/(dep*aspect*fov)),y=50*(1-dot3(v,up)/(dep*fov));
 return '<div class="pin" style="color:#7ffaff;left:'+x+'%;top:'+y+'%">'+(r.id?publicName(r.id):'Partner')+'</div>'
}
function partnerPin(c,X,Z,big){
 const d=duo;if(!d?.live)return;
 function pin(x,z,color){
  const u=X(x),v=Z(z),k=big?1:Math.min(1,128/(Math.hypot(u-150,v-150)||1)),a=150+k*(u-150),b=150+k*(v-150);
  dot(c,a,b,big?20:13,'#09203b');dot(c,a,b,big?15:9,color)
 }
 if(d.public)for(const r of d.roster.values())if(!r.hidden)pin(r.x,r.z,'#44ffff');
 if(d.remote)pin(d.remote.x,d.remote.z,'#44ffff');
 if(d.racing&&d.progress<3){const s=sites[duoRoute[d.progress]];pin(s[4],s[5],'#ffcf62')}
}
