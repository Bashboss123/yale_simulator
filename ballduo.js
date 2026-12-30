// Bladderball for two people. The host plays Blue and keeps the ball, the score and the four
// computer players. The guest plays Gold, sees the same match a moment later, and moves the
// ball at once on their own screen, so that a kick never waits for the network.
// Host to guest: ['st', state…]. Guest to host: ['me', place, kicks…]. Both: 'away', 'again', 'campus'.
const friendRate=.045,friendQuiet=4,friendGone=15,friendStart=3;
function friendMatch(d){
 if(typeof d.campus!=='boolean')d.campus=!!d.live;
 const back=venueBack;
 Object.assign(d,{ball:true,cars:false,racing:false,ready:false,peerReady:false,askBall:false,peerBall:false,again:false,friendAgain:false,remote:null,away:false,friendAway:false,heard:performance.now(),sendAt:0});
 duo=null;ballPeer=d;beginSession('ball');duo=d;venueBack=back;d.live=true;
 bb.wait=friendStart;bb.friend={r:0,f:bbSide()*5,R:0,F:bbSide()*5,a:bbAngle+(bbSide()>0?PI:0),h:0,s:0,step:0,j:0,t:0,k:0,woman:false};
 if(document.hidden)friendAway(d,true);
 sessionHUD();refresh();
 toast('Connected · You’re '+(d.host?'Blue':'Gold')+' · Kick-off in '+friendStart,3000)
}
const friendNumbers=(v,n)=>v.length===n&&v.slice(1).every(Number.isFinite);
const short=v=>Math.round(v*100)/100;
function friendReceive(d,v){
 const m=bb;if(!m||m.peer!==d)return;
 if(v[0]==='away'){d.friendAway=!!v[1];d.heard=performance.now();return}
 if(v[0]==='again'){d.friendAgain=true;if(d.again)friendRematch(d);else if(menu==='match')friendPanel();return}
 if(v[0]==='campus')return friendCampus(d,false);
 if(v[0]==='bye')return friendLost(d);
 if(v[0]==='flip'){if(m.friend)m.friend.flip=.001;return}
 if(v[0]==='me'&&d.host){
  if(!friendNumbers(v,14))return;
  const [,serve,r,f,a,h,s,run,kicks,aim,j,t,k,woman]=v;
  if(Math.abs(r)>12.5||Math.abs(f)>21.5||h<-.1||h>6||s<0||s>13||Math.abs(a)>1e5||Math.abs(aim)>1e5||!colors[j]||!skins[t]||!hairs[k])return;
  d.heard=performance.now();
  Object.assign(m.friend,{a,h,s,run:clamp(run,0,1),j,t,k,woman:!!woman});
  // A place from before the last kick-off is out of date.
  if(serve===m.serve){
   const o=m.friend,dt=(d.heard-(o.when||0))/1000;
   if(dt>.004&&dt<.4)Object.assign(o,{U:clamp((r-o.R)/dt,-12,12),V:clamp((f-o.F)/dt,-12,12)});else o.U=o.V=0;
   Object.assign(o,{R:r,F:f,when:d.heard})
  }
  if(kicks!==m.friend.kicks){if(m.friend.kicks!==undefined&&kicks>m.friend.kicks&&serve===m.serve)m.friend.kick=aim;m.friend.kicks=kicks}
  return
 }
 if(v[0]==='goal'&&!d.host)return goalHeard(d,v);
 if(v[0]==='st'&&!d.host){
  if(!friendNumbers(v,34))return;
  const [,serve,left,wait,blue,gold,over,r,f,h,u,w,z]=v,bots=v.slice(13,29),[R,F,a,H,s]=v.slice(29);
  if([r,f,...bots.filter((_,i)=>i%4<2),R,F].some(n=>Math.abs(n)>23)||left<0||left>120||wait<0||wait>9||![blue,gold].every(n=>Number.isInteger(n)&&n>=0&&n<=3)||h<-.1||h>9||[u,w,z].some(n=>Math.abs(n)>30))return;
  d.heard=performance.now();
  if(serve!==m.seen){
   if(m.seen!==undefined){const old=[m.left,m.blue,m.gold,m.wait];bbServe();[m.left,m.blue,m.gold,m.wait]=old}
   m.seen=serve;Object.assign(m.ball,{r,f,h,u,v:w,w:z})
  }
  if(blue+gold>m.blue+m.gold&&!over){const team=blue>m.blue?1:-1,{who}=goalScorer(team);goalScored(team,who,false,blue,gold)}
  Object.assign(m,{left,wait,blue,gold,truth:{r,f,h,u,v:w,w:z,when:d.heard}});
  [0,1,3,4].forEach((i,n)=>{const p=m.bots[i],[x,y,turn,run]=bots.slice(n*4,n*4+4);p.R=x;p.F=y;p.A=turn;p.run=clamp(run,0,1)});
  Object.assign(m.friend,{R,F,a,h:clamp(H,0,6),s:clamp(s,0,13),run:clamp(s/3.5,0,1)});
  const look=v[33];m.friend.look=look;Object.assign(m.friend,{j:look%64%colors.length,t:Math.floor(look/64)%64%skins.length,k:Math.floor(look/4096)%64%hairs.length,woman:look>=262144});
  if(over&&!m.result)bbFinish();
 }
}
// The host says who scored. 5 is the host and 6 the guest, the rest are computer players.
function goalTell(d){const p=bb.party;if(p)duoSend(d,['goal',p.team,p.who==='me'?5:p.who==='friend'?6:p.who,+p.own,p.blue,p.gold])}
function goalHeard(d,v){
 const [,team,who,own,blue,gold]=v,m=bb;
 if(!friendNumbers(v,6)||![1,-1].includes(team)||![0,1,3,4,5,6].includes(who)||![blue,gold].every(n=>Number.isInteger(n)&&n>=0&&n<=3)||(who<2||who===5)!==(team===1))return;
 d.heard=performance.now();goalScored(team,who===5?'friend':who===6?'me':who,!!own,blue,gold)
}
const friendLook=()=>hood+64*skin+4096*hair+262144*+!!womanAvatar;
// The host counts the friend's touches as well as its own.
function friendPlays(m,b){
 const o=m.friend,p=m.bots[2],age=Math.min(.15,(performance.now()-(o.when||0))/1000);
 p.r=clamp(o.R+(o.U||0)*age,-11.8,11.8);p.f=clamp(o.F+(o.V||0)*age,-20.8,20.8);
 if(o.kick!==undefined){if(bbShot(b,{...p,h:o.h,s:o.s},o.kick,-1,3.9)){bbTouched('friend',-1);o.hold=performance.now()+300}o.kick=undefined}
 if(!(o.hold>performance.now())&&bbShove(b,{...p,h:o.h},o.U||0,o.V||0))bbTouched('friend',-1)
}
// Returns true when there is nothing for the host's own rules to do.
function ballShared(dt){
 const m=bb,d=m.peer,o=m.friend,now=performance.now(),quiet=(now-d.heard)/1000;
 if(!o)return true;
 const cut=d.channel?.readyState!=='open'||['disconnected','failed','closed'].includes(d.pc?.connectionState);
 if(quiet>(cut?5:d.friendAway?300:friendGone)){friendLost(d);return true}
 d.quiet=quiet>friendQuiet&&!d.friendAway;
 const ease=1-Math.exp(-dt*14),still=d.friendAway||d.quiet;
 const x=o.r,y=o.f;o.r+=(o.R-o.r)*ease;o.f+=(o.F-o.f)*ease;if(Math.hypot(o.R-o.r,o.F-o.f)>4){o.r=o.R;o.f=o.F}
 o.step+=Math.hypot(o.r-x,o.f-y)*2.65;
 o.up=(o.up||0)+((o.h-(o.last??o.h))/Math.max(dt,.001)-(o.up||0))*(1-Math.exp(-16*dt));o.last=o.h;
 if(o.flip){o.flip+=dt/.6;if(o.flip>=1)o.flip=0}
 if(now>=d.sendAt){d.sendAt=now+friendRate*1000;friendSend(d)}
 if(d.host)return still;
 const p=bbLocal();p.r=clamp(p.r,-11.8,11.8);p.f=clamp(p.f,-20.8,20.8);Object.assign(player,bbWorld(p.r,p.f));
 m.cool=Math.max(0,m.cool-dt);
 for(const q of m.bots){
  if(q.R===undefined)continue;
  const u=q.r,v=q.f;q.r+=(q.R-q.r)*ease;q.f+=(q.F-q.f)*ease;q.step+=Math.hypot(q.r-u,q.f-v)*2.65;q.a+=Math.atan2(Math.sin(q.A-q.a),Math.cos(q.A-q.a))*ease
 }
 if(m.wait||still||!m.truth){m.last=p;return true}
 // Play on locally, and lean toward what the host says.
 const b=m.ball,t=m.truth;
 if(m.cool<.28)bbShove(b,{...p,h:player.h},(p.r-m.last.r)/dt,(p.f-m.last.f)/dt);
 m.last=p;bbRoll(b,dt);
 const age=Math.min(.25,(now-t.when)/1000),R=t.r+t.u*age,F=t.f+t.v*age,gap=Math.hypot(R-b.r,F-b.f);
 // Give one's own kick time to reach the host and come back.
 const k=gap>5?1:1-Math.exp(-dt*(m.cool>.2?1.2:Math.hypot(p.r-b.r,p.f-b.f)<2.4?5:10));
 b.r+=(R-b.r)*k;b.f+=(F-b.f)*k;b.h+=(t.h-b.h)*k;b.u+=(t.u-b.u)*k;b.v+=(t.v-b.v)*k;b.w+=(t.w-b.w)*k;
 return true
}
function friendSend(d){
 const m=bb,p=bbLocal();
 if(!d.host)return duoSend(d,['me',m.seen??0,short(p.r),short(p.f),short(player.a),short(player.h),short(Math.max(0,player.s)),short(stride),m.shot?.n||0,short(m.shot?.a||0),hood,skin,hair,+!!womanAvatar]);
 const b=m.ball;
 duoSend(d,['st',m.serve,short(m.left),short(m.wait),m.blue,m.gold,+!!m.result,...[b.r,b.f,b.h,b.u,b.v,b.w].map(short),...[0,1,3,4].flatMap(i=>[m.bots[i].r,m.bots[i].f,m.bots[i].a,m.bots[i].run].map(short)),short(p.r),short(p.f),short(player.a),short(player.h),friendLook()])
}
function drawFriend(){
 const o=bb?.friend;if(!o)return;
 const {x,z}=bbWorld(o.r,o.f);
 const from=batch.length,leapt={lift:clamp(o.h*1.8,0,1),flip:o.flip||0,v:o.up||0,squash:0};
 goalPerson('friend',x,z,o.a,(h,pose)=>person(x,z,o.a,o.step,false,bbSide()>0?bbGold:bbBlue,skins[o.t],hairs[o.k],o.run||0,o.h+h,false,pose,false,{woman:o.woman,pack:false,j:0,leap:leapt}));
 flipAround(from,x,ground(x,z)+o.h+.88,z,o.a,leapt.flip);
 cube(x,ground(x,z)+o.h+2.26+Math.sin(time*3)*.065,z,.19,.19,.17,13,[.1,1.5,1.8],time)
}
function friendTag(){
 const o=bb?.friend;if(!o||menu)return '';
 const q=bbWorld(o.r,o.f),v=[q.x-cam[0],ground(q.x,q.z)+o.h+2.7-cam[1],q.z-cam[2]],dep=dot3(v,dir);if(dep<1)return '';
 return '<div class="pin" style="color:#7ffaff;left:'+50*(1+dot3(v,side)/(dep*aspect*fov))+'%;top:'+50*(1-dot3(v,up)/(dep*fov))+'%">Friend</div>'
}
function friendNote(){
 const d=bb?.peer;if(!d||bb.result)return '';
 return d.friendAway?'Paused · Your friend switched away':d.quiet?'Weak connection · Waiting for your friend':!bb.party&&bb.wait>0?'Kick-off in '+Math.ceil(bb.wait):''
}
function friendPanel(){
 const m=bb,d=m.peer,mine=bbSide()>0,won=mine?m.blue>m.gold:m.gold>m.blue,title=!m.result?'Bladderball with a friend':m.blue===m.gold?'It’s a draw':won?'You won!':'Your friend won';
 panel('match',title,'<div class="scoreBoard">'+ballStatus()+'<span>'+(mine?'You’re Blue':'You’re Gold')+'</span></div>'+
 '<p>'+(m.result?(d.again?'Waiting for your friend…':d.friendAgain?'Your friend wants to play again.':'Play again with the same friend, or head back.'):'The match goes on while this is open. Push the ball through the '+(mine?'gold':'blue')+' posts and defend the '+(mine?'blue':'gold')+' end.')+'</p>'+
 '<footer><button id="friendLeave">'+(d.campus?'Explore together':'Leave the room')+'</button><button class="primary" id="friendGo" '+(m.result&&d.again?'disabled':'')+'>'+(m.result?d.friendAgain?'Accept rematch':'Rematch':'Resume')+'</button></footer>');
 $('friendLeave').onclick=()=>d.campus?friendCampus(d,true):venueLeave();
 $('friendGo').onclick=()=>{
  if(!m.result)return closePanel();
  d.again=true;duoSend(d,['again']);if(d.friendAgain)friendRematch(d);else friendPanel()
 }
}
const friendRematch=friendMatch;
// A room that began as exploring together goes back to that.
function friendCampus(d,tell){
 if(tell)duoSend(d,['campus']);
 if(!d.campus)return friendLost(d);
 d.ball=false;d.askBall=d.peerBall=d.again=d.friendAgain=false;d.remote=null;d.sendAt=0;bb=null;
 duo=null;beginSession('multi');duo=d;d.live=true;sessionHUD();toast('Back on campus together',2500)
}
function friendLost(d){
 const m=bb;if(!m||m.peer!==d)return;
 const score=ballStatus(),over=m.result;goalHush();m.peer=null;m.result=over||'Your friend left';d.live=false;
 leaveDuo();
 panel('match',over?'Your friend left':'Your friend left the match','<div class="scoreBoard">'+score+'</div><p>The connection to your friend has ended. You can open a new room or play against the computer.</p><footer><button id="friendBack">Back to campus</button><button id="friendRoom">New room</button><button class="primary" id="friendSolo">Play the computer</button></footer>');
 $('friendBack').onclick=venueLeave;$('friendRoom').onclick=()=>{const g=venueBack;venueLeave();venueBack=g;duoLobby('','ball')};$('friendSolo').onclick=()=>beginSession('ball')
}
function friendAway(d,away){d.away=away;duoSend(d,['away',+away]);d.heard=performance.now()}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{const d=bb?.peer;if(d?.live)friendAway(d,document.hidden)});
// Closing the tab says goodbye, so that the friend is not left waiting.
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('pagehide',e=>{const d=bb?.peer;if(d?.live&&!e.persisted)duoSend(d,['bye'])});
