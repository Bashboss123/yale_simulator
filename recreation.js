// Old Campus match and shuttle navigation share the existing touch/keyboard HUD.
let trackedStop=null,shuttleSpeed=0;
function inMatch(){return sessionKind==='ball'}
function matchPanel(preview=false){
 if(!preview&&bb?.peer)return friendPanel();
 const result=preview?'':ballResult();
 panel('match',result||'Bladderball',`
 <div class="scoreBoard">${preview?'Old Campus':ballStatus()}<span>3 v 3</span></div>
 <p>You're on Blue with two computer teammates. Push the giant ball through the gold posts and defend the blue end. First to three wins, or lead when two minutes run out.</p>
 <div class="row">Run <span>WASD or joystick</span></div>
 <div class="row">Aim <span>Drag to look</span></div>
 <div class="row">Kick within 10 feet <span>F or tap Kick</span></div>
 <footer><button id="quitMatch">${preview?'Not now':'Back to campus'}</button>
 ${preview||result?'':'<button id="resumeMatch">Resume</button>'}
 ${preview?'<button id="friendMatch">Play a friend</button>':''}
 <button class="primary" id="startMatch">${preview?'Kick off':result?'Play again':'Restart'}</button></footer>`);
 $('quitMatch').onclick=preview?closePanel:venueLeave;
 if(!preview&&!result)$('resumeMatch').onclick=closePanel;
 if(preview)$('friendMatch').onclick=()=>duoLobby('','ball');
 $('startMatch').onclick=()=>beginSession('ball')
}
function transitTime(s,line=null){
 const n=Math.ceil(shuttleETA(s,line));
 return n<=0?'At stop':n<60?n+'s':Math.floor(n/60)+'m '+n%60+'s'
}
function stopDistance(s){return Math.round(Math.hypot(s.x-player.x,s.z-player.z))}
let transitLine=0;
function transitPanel(){
 if(!shuttleStops.length)return toast('No shuttle service on this map');
 const b=shuttleSeat,closest=l=>l.calls.filter(c=>c.stop).map(c=>c.stop).reduce((a,b)=>stopDistance(a)<=stopDistance(b)?a:b);
 // Open on the line you are riding, or else on one that calls at the nearest stop.
 if(b)transitLine=shuttleRoutes.indexOf(b.line);
 else if(menu!=='transit'){const s=shuttleStops.reduce((a,b)=>stopDistance(a)<=stopDistance(b)?a:b);if(!s.lines.includes(shuttleRoutes[transitLine]))transitLine=shuttleRoutes.indexOf(s.lines[0])}
 const line=shuttleRoutes[transitLine],stops=[...new Set(line.calls.map(c=>c.stop).filter(Boolean))],near=closest(line),pickup=near;
 const css=l=>'rgb('+l.color.map(v=>Math.round(v*255)).join(',')+')';
 // From far away this would be a teleport, so a challenge needs you at the sign.
 const quick=!b&&(!questActive||stopDistance(near)<14)&&!ypd.level&&!duo?.racing&&!sequence&&!driving&&!dorm&&!peal.inside&&!below&&!bkRide&&!bkUp&&!inBass&&!sciAway&&!smlTier&&!player.rooftop&&!resting&&mode===0;
 const label=ypd.level?'Lose the police before boarding.':questActive&&stopDistance(near)>=14?'Walk to a stop to board during a challenge. The nearest on this line is '+near.name+', '+farText(stopDistance(near))+' away.':'Return to street level on foot to board.';
 panel('transit','Yale Shuttle',`
 ${b?'<div class="chapter"><small>ON BOARD · '+line.name.toUpperCase()+'</small><h3>Next · '+b.next.name+'</h3><p>Press F to get off anywhere, or select a stop below to get off there.</p></div><button class="wide" id="seatView">'+(passengerView?'Outside view':'Inside view view')+' · V</button>':
 '<div class="gateModes" id="shuttleTabs">'+shuttleRoutes.map((l,i)=>'<button id="line'+i+'" aria-pressed="'+(i===transitLine)+'" style="border-bottom:4px solid '+css(l)+'">'+l.name.replace(' Line','')+'</button>').join('')+'</div>'+
 (quick?'<button class="primary wide" id="rideNow">Ride the '+line.name+' now · '+pickup.name+'</button><p>Skip the wait and board at the nearest stop. Or track a stop below and press F at its sign to wait for a bus.</p>':'<p>'+label+' You can still track a stop.</p>')}
 <div class="stopList">${stops.map((s,i)=>`<button id="stop${i}" aria-pressed="${s===(b?rideTo:trackedStop)}"><span style="background:${css(line)};color:${line.color[0]+line.color[1]>1.3?'#111':'#fff'}">${i+1}</span><b>${s.name}<small>${b?s===b.stop?'Get off here':s===rideTo?'Drop-off selected':s===b.next?'Next stop':'Select drop-off':farText(stopDistance(s))+(s===near?' · Nearest':'')}</small></b><strong>${b?s===b.stop?'Now':Math.ceil(untilStop(b,s))+'s':transitTime(s,line)}</strong></button>`).join('')}</div>
 <p>Yale’s weekday lines and stops, in the game all day. ${line.name}: ${line.hours}.${line.closed?'':' Stops beyond the edge of the map are left out.'}</p>
 <footer><button id="clearStop">${b?'Cancel drop-off':'Clear marker'}</button><button class="primary" id="backRide">Return</button></footer>`);
 if(!b)shuttleRoutes.forEach((l,i)=>$('line'+i).onclick=()=>{transitLine=i;transitPanel()});
 if(quick)$('rideNow').onclick=()=>{
  if(ypd.level||driving||sequence)return;
  const bus=shuttleSoonest(pickup,line).bus;
  if(bus.stop!==pickup){bus.hold=0;bus.t=line.calls.find(c=>c.stop===pickup).at;shuttleMove(bus,0)}
  closePanel();boardShuttle(bus);transitPanel()
 };
 if(b)$('seatView').onclick=()=>{toggleSeatView();closePanel()};
 stops.forEach((s,i)=>$('stop'+i).onclick=()=>{
  closePanel();
  if(!b){trackedStop=s;mapTarget=-1;return}
  if(b.stop===s)return shuttleExit();
  rideTo=s;toast('Getting off at '+s.name)
 });
 $('clearStop').onclick=()=>{trackedStop=rideTo=null;closePanel()};
 $('backRide').onclick=closePanel
}
function toggleSeatView(){
 passengerView=!passengerView;look=passengerView?-.1:-.29;heading=shuttleView=shuttleSeat.a
}
$('rideMenu').onclick=transitPanel;
function transitPins(c,X,Z,big,w){
 if(!shuttleRoutes.length)return;
 c.save();c.lineWidth=big?4:3;c.lineJoin='round';
 // Lines that share a street run side by side.
 shuttleRoutes.forEach((l,k)=>{
  const o=(k-2)*(big?3:2.2);c.strokeStyle='rgb('+l.color.map(v=>Math.round(v*255)).join(',')+')';c.beginPath();
  l.path.forEach(([x,z],i)=>i&&l.miles[i]-l.miles[i-1]-dist(l.path[i],l.path[i-1])>-1?c.lineTo(X(x)+o,Z(z)+o):c.moveTo(X(x)+o,Z(z)+o));c.stroke()
 });
 c.font='bold 19px system-ui';
 for(const s of shuttleStops){
  const x=X(s.x),z=Z(s.z);
  dot(c,x,z,big?9:7,'#06273d');dot(c,x,z,big?6:5,'#80ffde')
 }
 for(const b of shuttleBuses){
  const x=X(b.x),z=Z(b.z);
  if(b.away)continue;
  c.fillStyle='#06273d';c.fillRect(x-10,z-12,20,24);c.fillStyle='rgb('+b.line.color.map(v=>Math.round(110+v*145)).join(',')+')';c.fillRect(x-8,z-10,16,20);
  c.fillStyle='#06273d';c.fillText('Y',x,z)
 }
 if(trackedStop){
  const x=X(trackedStop.x)-w/2,z=Z(trackedStop.z)-w/2,t=big?1:Math.min(1,(w/2-17)/Math.max(1,Math.hypot(x,z)));
  dot(c,w/2+x*t,w/2+z*t,15,'#fff');dot(c,w/2+x*t,w/2+z*t,11,'#008877')
 }
 c.restore()
}
function matchHUD(){
 $('place').innerHTML='<small>Old Campus</small>Attack '+(bbSide()>0?'gold':'blue');
 $('tags').innerHTML=friendTag();$('goal').hidden=!friendNote();$('goal').textContent=friendNote();
 $('gradesBtn').hidden=$('suiteBtn').hidden=$('mealInfo').hidden=$('smlPlan').hidden=true;
 $('useDoor').hidden=false;$('useDoor').textContent=bbParty()?'Skip · F':'Kick · F';
 mapDraw(false)
}
