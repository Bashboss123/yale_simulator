// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();assert(naveFrame);$('runPlay').onclick();assert.equal(menu,'runCard');$('runGo').onclick();
assert(runningNave());runTick(.05);hud();render();
runPanel();runTick(.05);assert.equal(sprintRun.pause,2.45);$('runResume').onclick();
const visited=new Set();let distance=0,speed=0;
for(let i=0;i<5;i++){
 const r=sprintRun;
 assert.equal(r.level,i);assert(r.stage.speed>speed);speed=r.stage.speed;
 assert(r.length>130);distance+=r.length;
 if(i)assert.deepEqual(r.stage.path[0],runStages[i-1].path.at(-1));
 for(let j=0;j<1600&&!r.done;j++){
  const n=r.rows.find(o=>!o.passed);
  if(n)runLane(Math.sign(n.lane-r.lane));
  runTick(.05);
  if(!(j%150)){batch=[];actors();assert((batch.length>0||r.back<1.15)&&batch.every(Number.isFinite));runHUD()}
  visited.add(smlHere());
  assert(smlHere()>=0&&navePass(player.x,player.z)>0,'player '+i+' at '+r.progress);
  // The seam between two rooms is a few centimetres wide.
  assert([[0,0],[.1,0],[-.1,0],[0,.1],[0,-.1]].some(([x,z])=>navePass(cam[0]+x,cam[2]+z)>0),'camera '+i+' at '+r.progress);
 }
 assert(r.done&&r.score===10);assert.equal(menu,'runCard');
 console.log('Level',i+1,r.length.toFixed(1),'m in',r.elapsed.toFixed(1),'s');
 $('runGo').onclick();
}
console.log('Tour',distance,'m',Array.from(visited));
assert(visited.size===31&&speed>=16&&distance>1000);
assert.equal(sprintRun.level,0);
while(!sprintRun.done){
 const r=sprintRun,n=r.rows.find(o=>!o.passed);
 if(n)runLane(Math.sign((r.hits%2?n.cart:n.boxes)-r.lane));
 runTick(.05)
}
assert.equal(sprintRun.hits,10);$('runGo').onclick();assert.equal(sprintRun.level,0);
runPanel();$('runHome').onclick();assert(!started&&!runningNave());beginSession('explore');tick(.016);render();hud();
// At 60 frames a second the camera never jumps or whips around.
for(let level=0;level<5;level++){
 runNext=level;beginSession('run');const r=sprintRun;r.pause=0;
 let old=[...cam],angle=yaw;
 while(!r.done){
  const n=r.rows.find(o=>!o.passed);if(n)runLane(Math.sign(n.lane-r.lane));
  runTick(1/60);
  assert(Math.hypot(cam[0]-old[0],cam[2]-old[2])<.85,'jump on level '+(level+1)+' at '+r.progress);
  assert(Math.abs(Math.atan2(Math.sin(yaw-angle),Math.cos(yaw-angle)))<.08);
  old=[...cam];angle=yaw
 }
 assert.equal(r.score,10)
}
titleScreen();
console.log('PASS full relay, dodges, pause, collisions, replay, return to Explore')
`,context)
