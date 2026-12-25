// Higher jumps, the front flip, flowing traffic and the mix of car bodies.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);jump(1);
const frame=k=>{keys=k;time+=1/60;tick(1/60);assert(cam.every(Number.isFinite))};
function leapRun(second,shift){
 let top=0,turns=0,n=0;keys={};for(let i=0;i<30;i++)frame({});
 for(;n<200;n++){
  const press=n<4||second&&n>=24&&n<28;
  frame({Space:press,ShiftLeft:!!shift});top=Math.max(top,player.h);
  if(flipping()){turns++;batch=[];actors();assert(batch.length&&batch.every(Number.isFinite))}
  if(n>5&&player.h===0)break
 }
 assert.equal(player.h,0);assert.equal(leap.flip,0);return {top,turns,n}
}
const one=leapRun(false),run=leapRun(false,true),two=leapRun(true);
console.log(one,run,two);
assert(one.top>1.3&&one.turns===0);assert(run.top>one.top+.5);assert(two.top>one.top+.8&&two.turns>20);
// Holding the key never flips, and a third press does nothing.
keys={};frame({});for(let i=0;i<40;i++)frame({Space:true});assert.equal(leap.flip,0);for(let i=0;i<60;i++)frame({});
assert(new Set(fleet.map(c=>c.kind)).size===carStyles.length);assert(fleet.filter(c=>carStyles[c.kind].cute).length>60);assert(fleet.filter(c=>carStyles[c.kind].sport).length>40);
cam=[player.x,ground(player.x,player.z)+2,player.z];
for(let k=0;k<carStyles.length;k++)for(const d of [5,50,100]){batch=[];drawCarBody({x:player.x,z:player.z,a:.4,id:k,kind:k,paint:carPaint(k,k),brake:k%2},d);assert(batch.length&&batch.every(Number.isFinite))}
// Two simulated minutes: streets keep moving and no car stays stuck for long.
let stopped=0,seen=0;
for(let i=0;i<3600;i++){time+=1/30;shuttleBuses.forEach(b=>shuttlePhysics(b,1/30));trafficStep(1/30);if(i>900&&i%30===0)for(const c of fleet)if(!c.parked){seen++;if(c.s<.1)stopped++}}
const near=fleet.filter(c=>Math.hypot(c.x-player.x,c.z-player.z)<300).length;
console.log('stopped share',(stopped/seen).toFixed(3),'cars within 300 m',near);
assert(stopped/seen<.05);assert(near>=2*27); // the release before had 27 here
assert(fleet.every(c=>Number.isFinite(c.x+c.z)));
console.log('PASS leaps, flips, car bodies and traffic flow')
`,{...context,TextEncoder})
