// Old Campus match and shuttle navigation share the existing touch/keyboard HUD.
let trackedStop=null,shuttleSpeed=0;
function inMatch(){return sessionKind==='ball'}
function matchPanel(preview=false){
 const result=preview?'':ballResult();
 panel('match',result||'Bladderball',`
 <div class="scoreBoard">${preview?'Old Campus':ballStatus()}<span>3 v 3</span></div>
 <p>You're on Blue with two computer teammates. Push the giant ball through the gold posts and defend the blue end. First to three wins, or lead when two minutes run out.</p>
 <div class="row">Run <span>WASD or joystick</span></div>
 <div class="row">Aim <span>Drag to look</span></div>
 <div class="row">Kick within 3 m <span>F or tap Kick</span></div>
 <footer><button id="quitMatch">Game modes</button>
 ${preview||result?'':'<button id="resumeMatch">Resume</button>'}
 <button class="primary" id="startMatch">${preview?'Kick off':result?'Play again':'Restart'}</button></footer>`);
 $('quitMatch').onclick=titleScreen;
 if(!preview&&!result)$('resumeMatch').onclick=closePanel;
 $('startMatch').onclick=()=>beginSession('ball')
}
$('ballPlay').onclick=()=>matchPanel(true);
function transitTime(s){
 const n=Math.ceil(shuttleETA(s));
 return n<=0?'At stop':n<60?n+'s':Math.floor(n/60)+'m '+n%60+'s'
}
function stopDistance(s){return Math.round(Math.hypot(s.x-player.x,s.z-player.z))}
function transitPanel(){
 if(!shuttleStops.length)return toast('No shuttle service on this map');
 const near=shuttleStops.reduce((a,b)=>stopDistance(a)<stopDistance(b)?a:b);
 const b=shuttleSeat;
 const pickup=near;
 const quick=!b&&!ypd.level&&!duo?.racing&&!sequence&&!driving&&!dorm&&!peal.inside&&!below&&!bkRide&&!bkUp&&!inBass&&!smlTier&&!player.rooftop&&!resting&&mode===0;
 const label=ypd.level?'Lose the police before boarding.':'Return to street level on foot to board.';
 panel('transit','Yale Shuttle',`
 ${b?'<div class="chapter"><small>ON BOARD · CAMPUS LOOP</small><h3>Next · '+b.next.name+'</h3><p>Select your stop below to get off automatically.</p></div><button class="wide" id="seatView">'+(passengerView?'Outside view':'Front seat view')+' · V</button>':
 quick?'<button class="primary wide" id="rideNow">Ride now · '+pickup.name+'</button><p>Skip the wait and board at the nearest stop. Or track a stop below and press F at its sign to wait for a bus.</p>':'<p>'+label+' Select a stop to track it.</p>'}
 <div class="stopList">${shuttleStops.map((s,i)=>`<button id="stop${i}" aria-pressed="${s===(b?rideTo:trackedStop)}"><span>${i+1}</span><b>${s.name}<small>${b?s===b.stop?'Get off here':s===rideTo?'Drop-off selected':s===b.next?'Next stop':'Select drop-off':stopDistance(s)+' m'+(s===near?' · Nearest':'')}</small></b><strong>${b?s===b.stop?'Now':Math.ceil((s.at-b.t+shuttleTrip)%shuttleTrip)+'s':transitTime(s)}</strong></button>`).join('')}</div>
 <footer><button id="clearStop">${b?'Cancel drop-off':'Clear marker'}</button><button class="primary" id="backRide">Return</button></footer>`);
 if(quick)$('rideNow').onclick=()=>{
  if(ypd.level||driving||sequence)return;
  const bus=shuttleBuses.reduce((a,b)=>untilStop(a,pickup)<=untilStop(b,pickup)?a:b);
  if(bus.stop!==pickup){bus.hold=0;bus.t=pickup.at;shuttleMove(bus,0)}
  closePanel();boardShuttle(bus);transitPanel()
 };
 if(b)$('seatView').onclick=()=>{toggleSeatView();closePanel()};
 shuttleStops.forEach((s,i)=>$('stop'+i).onclick=()=>{
  closePanel();
  if(!b){trackedStop=s;mapTarget=-1;return}
  if(b.stop===s)return shuttleExit();
  rideTo=s;shuttleBell=false;toast('Getting off at '+s.name)
 });
 $('clearStop').onclick=()=>{trackedStop=rideTo=null;shuttleBell=false;closePanel()};
 $('backRide').onclick=closePanel
}
function untilStop(bus,s){return bus.stop===s?0:(s.at-bus.t+shuttleTrip)%shuttleTrip}
function toggleSeatView(){
 passengerView=!passengerView;look=-.29;heading=shuttleView=shuttleSeat.a
}
$('rideMenu').onclick=transitPanel;
function transitPins(c,X,Z,big,w){
 if(!shuttlePath.length)return;
 c.save();c.strokeStyle='#60e4cfaa';c.lineWidth=big?4:3;c.beginPath();
 shuttlePath.forEach(([x,z],i)=>i?c.lineTo(X(x),Z(z)):c.moveTo(X(x),Z(z)));c.stroke();
 c.font='bold 19px system-ui';
 for(const [i,s] of shuttleStops.entries()){
  const x=X(s.x),z=Z(s.z);
  dot(c,x,z,big?15:7,'#06273d');dot(c,x,z,big?12:5,'#80ffde');
  if(big){c.fillStyle='#06273d';c.fillText(i+1,x,z)}
 }
 for(const b of shuttleBuses){
  const x=X(b.x),z=Z(b.z);
  c.fillStyle='#06273d';c.fillRect(x-10,z-12,20,24);c.fillStyle='#80ffde';c.fillRect(x-8,z-10,16,20);
  c.fillStyle='#06273d';c.fillText('Y',x,z)
 }
 if(trackedStop){
  const x=X(trackedStop.x)-w/2,z=Z(trackedStop.z)-w/2,t=big?1:Math.min(1,(w/2-17)/Math.max(1,Math.hypot(x,z)));
  dot(c,w/2+x*t,w/2+z*t,15,'#fff');dot(c,w/2+x*t,w/2+z*t,11,'#008877')
 }
 c.restore()
}
function matchHUD(){
 $('place').innerHTML='<small>Old Campus</small>Attack gold';
 $('tags').innerHTML='';$('goal').hidden=true;
 $('gradesBtn').hidden=$('suiteBtn').hidden=$('mealInfo').hidden=$('smlPlan').hidden=true;
 $('useDoor').hidden=false;$('useDoor').textContent='Kick · F';
 mapDraw(false)
}
