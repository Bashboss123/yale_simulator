// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();assert(parts.length&&$('loading').hidden);beginSession('explore');
assert.equal(shuttleRoutes.length,5);assert(shuttleStops.length>45);assert(shuttleBuses.length>=15);
// The published order around Old Campus and up Prospect Street.
const names=l=>shuttleRoutes.find(r=>r.name===l).calls.filter(c=>c.stop).map(c=>c.stop.name);
for(const [l,seq] of [['Blue Line',['College / Wall (S)','Phelps Gate','College / Crown','College / George','LEPH / 60 College','Congress / Cedar','333 Cedar','129 York','180 York (A&A)','Elm / York','College / Wall (N)','Becton / 15 Prospect']],['Orange Line',['Audubon / Orange','Grove / Whitney','Grove / Temple','College / Wall (S)','Phelps Gate']],['Red Line',['State St Station','Court / Olive','Olive / Chapel','Chapel / Church','Chapel / College','College / Wall (N)','Wall / Church']]]){const n=names(l),i=n.indexOf(seq[0]);assert(i>=0);for(let k=0;k<seq.length;k++)assert.equal(n[(i+k)%n.length],seq[k],l)}
// Buses follow streets, on the right, and never jump. Two garages span a street.
const overStreet=b=>roadEdges.some(e=>{const t=(b.x-e.p[0])*e.dx+(b.z-e.p[1])*e.dz;return t>=0&&t<=e.len&&Math.abs((b.x-e.p[0])*e.dz-(b.z-e.p[1])*e.dx)<e.w*.5&&[-2,0,2].some(k=>heightAt(...lanePoint(e,t+k,0)))});
for(const b of shuttleBuses){const keep=b.t;let last=null;for(let i=0;i<b.line.trip*4;i++){shuttleMove(b,.25);if(b.away){last=null;continue}assert(Number.isFinite(b.x+b.z+b.a));assert(!heightAt(b.x,b.z)||overStreet(b),b.line.name+' in a building at '+b.m);if(last)assert(Math.hypot(b.x-last[0],b.z-last[1])<4.2,b.line.name+' jumps at '+b.m);last=[b.x,b.z]}b.t=keep;shuttleMove(b,0)}
transitPanel();$('line0').onclick();$('stop0').onclick();assert(trackedStop===shuttleRoutes[0].calls.find(c=>c.stop).stop);
for(const stop of shuttleStops.filter((s,i)=>i%5===0)){
 assert(shuttleETA(stop)<=280,stop.name+shuttleETA(stop));assert(!heightAt(stop.x,stop.z));
 Object.assign(player,{x:stop.x,z:stop.z});showThreshold();assert(!$('useDoor').hidden);
 useThreshold();for(let i=0;i<9000&&!shuttleRiding();i++)(time+=.05,lightsStep(.05),shuttleTick(.05));
 assert(shuttleRiding());const after=shuttleSeat.next;choose(2);assert.equal(mode,0);
 for(let i=0;i<135&&shuttleSeat.stop;i++)(time+=.05,lightsStep(.05),shuttleTick(.05));
 assert(!shuttleSeat.stop);assert.equal(shuttleHint(),'Get off here');rideTo=after;
 for(let i=0;i<9000&&shuttleRiding();i++)(time+=.05,lightsStep(.05),shuttleTick(.05));
 assert(!shuttleRiding());assert(stopDistance(after)<5)
}
tick(.016);render();hud();batch=[];shuttleDraw();assert(batch.length&&batch.every(Number.isFinite));
console.log('PASS boarding, travel, requested exit at stops on every line and rendering');
titleScreen();matchPanel(true);assert(menu==='match');$('startMatch').onclick();assert(inMatch()&&!menu);
choose(2);assert.equal(mode,0);tick(.016);ballTick(.016);render();hud();batch=[];ballDraw();
assert(batch.length&&batch.every(Number.isFinite));assert(ballMarkers().length>=6);
map();assert(menu==='match');$('resumeMatch').onclick();assert(!menu);useThreshold();
for(let i=0;i<3200&&!ballResult();i++)ballTick(.05);
assert(ballResult());console.log('PASS',ballStatus(),ballResult());
matchPanel();$('startMatch').onclick();assert(!ballResult()&&inMatch());
Object.assign(player,bbWorld(0,-2));useThreshold();assert(bb.ball.v>12);
for(let goal=1;goal<=3;goal++){
 Object.assign(bb.ball,{f:20.92,r:0,v:8});ballTick(.03);assert.equal(bb.blue,goal);
 assert(bbParty()&&!ballResult(),'the last goal is celebrated too');for(let j=0;j<100;j++)ballTick(.05)
}
assert(ballResult().includes('Blue wins'));matchPanel();closePanel();assert(!started);beginSession('explore');assert(!inMatch()&&!shuttleRiding());hud()
`,context)
