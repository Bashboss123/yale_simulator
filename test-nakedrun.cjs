// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
const pilot=r=>{const n=r.rows.find(o=>!o.passed);if(!n)return;const t=(n.at-r.progress)/r.v;if(n.kind==='gap')runLane(Math.sign(n.lane-r.lane));else if(t<.33){if(n.kind==='jump'){if(!r.up)runJump()}else if(!r.duck)runDuck()}};
start();assert(naveFrame);runPanel(true);assert.equal(menu,'runCard');$('runGo').onclick();
assert(runningNave());runTick(.05);hud();render();
runPanel();runTick(.05);assert.equal(sprintRun.pause,2.45);$('runResume').onclick();
const visited=new Set();let distance=0,speed=0;
for(let i=0;i<5;i++){
 const r=sprintRun;
 assert.equal(r.level,i);assert(r.stage.speed>speed);speed=r.stage.speed;
 assert(r.length>250&&r.length<330);distance+=r.length;
 for(let j=0;j<1600&&!r.done;j++){
  pilot(r);runTick(.05);
  if(!(j%150)){batch=[];actors();assert((batch.length>0||r.back<1.15)&&batch.every(Number.isFinite));runHUD()}
  visited.add(wrightRide?bassPlace():inBass?bassPlace():'nave '+smlHere());
  // Both the runner and the camera stay on open floor, except on the spiral itself.
  const open=(x,z,y)=>{const old=inBass;inBass=y<naveFrame.Y-2;const ok=inBass?bassMove(x,z,true):navePass(x,z)>0;inBass=old;return ok};
  if(!wrightRide){assert(open(player.x,player.z,floorUnder(player)),'player '+i+' at '+r.progress);assert(Math.hypot(...bassUV(cam[0],cam[2]).map((v,k)=>v-wrightCenter[k]))<2.6||open(cam[0],cam[2],cam[1]-2.1),'camera '+i+' at '+r.progress)}
 }
 assert(r.done&&!r.caught&&r.hits===0&&r.score===r.rows.length);assert.equal(menu,'runCard');
 assert(runStars[i]>=2&&runScores[i]===10);
 console.log('  candy',r.candy,'of',r.sweets.length,'students',r.crowd.filter(o=>o.fed).length,'kinds',r.rows.map(o=>o.kind[0]).join(''));
 console.log('Level',i+1,r.length.toFixed(1),'m in',r.elapsed.toFixed(1),'s');
 $('runGo').onclick();
}
console.log('Tour',distance,'m',Array.from(visited));
assert(['nave 0','Sterling · Spiral stair','Sterling · Wright Reading Room','Sterling ↔ Bass · Tunnel','Thain Family Café','Bass · Courtyard level'].every(k=>visited.has(k))&&speed>=12&&distance>1200);
assert.equal(sprintRun.level,0);
// Three hits end the run, a caught runner cannot move, and retry stays on the level.
{const r=sprintRun;for(let j=0;j<4000&&!r.done;j++){const n=r.rows.find(o=>!o.passed);if(n?.kind==='gap')runLane(Math.sign((r.hits%2?n.cart:n.boxes)-r.lane));runTick(.05)}
assert(r.done&&r.caught&&r.hits===3&&r.lead===0);assert.equal(menu,'runCard')}
$('runGo').onclick();assert.equal(sprintRun.level,0);
// Four clean dodges win back a hit. A sugar rush smashes through whatever is ahead.
{const r=sprintRun;r.pause=0;while(r.rows.filter(o=>o.passed).length<2){const n=r.rows.find(o=>!o.passed);runLane(Math.sign((n.hit||r.hits?n.lane:n.boxes)-r.lane));runTick(1/60)}
assert(r.hits>=1&&r.lead===3-r.hits);const lead=r.lead;while(r.lead===lead&&!r.done){pilot(r);runTick(1/60)}assert.equal(r.lead,lead+1);
r.sugar=runSugar-1;r.rush=0;runTreat({n:0});assert(r.rush===4&&r.sugar===0);const hits=r.hits,row=r.rows.find(o=>!o.passed);r.lane=r.x=row.boxes??0;while(!row.passed){runTick(1/60)}assert(r.hits===hits&&r.rush>0);
// A press in the air is kept only just before landing, and down cuts a jump short.
r.up=false;r.h=r.duck=0;runJump();assert(r.up);runTick(.2);assert(r.h>.7);runJump();assert(!r.again);runDuck();assert(!r.up&&r.h===0&&r.duck>0)}
$('runGo').onclick?.();runNext=0;beginSession('run');
runPanel();$('runHome').onclick();assert(!started&&!runningNave()&&!inBass&&!wrightRide);beginSession('explore');tick(.016);render();hud();
// At 60 frames a second the camera never jumps or whips around.
for(let level=0;level<5;level++){
 runNext=level;beginSession('run');const r=sprintRun;r.pause=0;
 let old=[...cam],angle=yaw,quick=0;
 while(!r.done){
  pilot(r);runTick(1/60);
  assert(Math.hypot(cam[0]-old[0],cam[2]-old[2])<.85,'jump on level '+(level+1)+' at '+r.progress);
  assert(Math.abs(Math.atan2(Math.sin(yaw-angle),Math.cos(yaw-angle)))<.08,'whip on level '+(level+1)+' at '+r.progress.toFixed(1)+' '+(yaw-angle).toFixed(3)+' rush '+r.rush.toFixed(1)+' v '+r.v.toFixed(1));
  old=[...cam];angle=yaw
 }
 assert.equal(r.score,r.rows.length)
}
titleScreen();
console.log('PASS full relay, dodges, pause, collisions, replay, return to Explore')
`,context)
