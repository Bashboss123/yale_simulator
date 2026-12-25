// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();assert(parts.length&&$('loading').hidden);beginSession('explore');
assert.equal(shuttleStops.length,10);assert.equal(shuttleBuses.length,9);
transitPanel();$('stop0').onclick();assert(trackedStop===shuttleStops[0]);
for(const stop of shuttleStops){
 assert(shuttleETA(stop)<=45);assert(!heightAt(stop.x,stop.z));
 Object.assign(player,{x:stop.x,z:stop.z});showThreshold();assert(!$('useDoor').hidden);
 useThreshold();for(let i=0;i<1000&&!shuttleRiding();i++)shuttleTick(.05);
 assert(shuttleRiding());choose(2);assert.equal(mode,0);
 for(let i=0;i<135&&shuttleSeat.stop;i++)shuttleTick(.05);
 assert(!shuttleSeat.stop);useThreshold();assert(shuttleBell);
 for(let i=0;i<1800&&shuttleRiding();i++)shuttleTick(.05);
 assert(!shuttleRiding());assert(stopDistance(stop.next)<5)
}
tick(.016);render();hud();batch=[];shuttleDraw();assert(batch.length&&batch.every(Number.isFinite));
console.log('PASS boarding, travel, requested exit at all 10 stops and rendering');
titleScreen();$('ballPlay').onclick();assert(menu==='match');$('startMatch').onclick();assert(inMatch()&&!menu);
choose(2);assert.equal(mode,0);tick(.016);ballTick(.016);render();hud();batch=[];ballDraw();
assert(batch.length&&batch.every(Number.isFinite));assert(ballMarkers().length>=6);
map();assert(menu==='match');$('resumeMatch').onclick();assert(!menu);useThreshold();
for(let i=0;i<3200&&!ballResult();i++)ballTick(.05);
assert(ballResult());console.log('PASS',ballStatus(),ballResult());
matchPanel();$('startMatch').onclick();assert(!ballResult()&&inMatch());
Object.assign(player,bbWorld(0,-2));useThreshold();assert(bb.ball.v>12);
for(let goal=1;goal<=3;goal++){
 Object.assign(bb.ball,{f:20.92,r:0,v:8});ballTick(.03);assert.equal(bb.blue,goal);
 if(goal<3)for(let j=0;j<30;j++)ballTick(.05)
}
assert(ballResult().includes('Blue wins'));matchPanel();closePanel();assert(!started);beginSession('explore');assert(!inMatch()&&!shuttleRiding());hud()
`,context)
