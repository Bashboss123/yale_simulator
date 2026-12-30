// Walk through Kline Tower, Steep Café, the concourse and the lecture hall in one trip.
// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);
const spot=()=>sci.local(player.x,player.z),at=()=>spot().map(v=>v.toFixed(2))+' h '+sciH.toFixed(2)+(sciAway?' away':'');
// Steer straight at each point in turn.
const go=(...points)=>{
 for(const [u,v,h] of points){
  let n=0;keys={KeyW:true};
  for(;n<1500;n++){const [a,b]=spot();if(Math.hypot(a-u,b-v)<.12)break;const [x,z]=sci.at(u,v);heading=Math.atan2(x-player.x,player.z-z);tick(1/60);assert(cam.every(Number.isFinite))}
  keys={};assert(n<1500,'stuck at '+at()+' on the way to '+[u,v]);
  if(h!==undefined)assert(Math.abs((sciAway?sciH:ground(player.x,player.z)-sci.Y)-h)<.12,'height '+at()+' at '+[u,v]+', expected '+h)
 }
};
const place=name=>assert.equal(hillRoom(player.x,player.z),name,at());
// Kline Tower: in by the south door of the link, out through the arcade.
steepVisit();assert.equal(hillRoom(player.x,player.z),'');tick(.016);basis();assert(hillEntryPin(player,[]).includes('Steep'));
go([-10,2,0],[-7.8,2.2,0],[-7.8,5.5,0],[-3.4,5.5]);place('Kline Tower · Link');
go([-3.2,.6],[-3.2,-4,0]);place('Kline Tower');
go([12.6,-6],[17,-6.2]);place('Kline Tower');go([12.6,-6],[9.7,-6.6],[9.7,-17,0],[9.7,-21.6,0]);place('');go([13,-22.7],[20,-22.7]);place('');
hillKlineVisit();go([4.9,2],[4.8,5.5],[1,5.6]);place('Kline Tower · Link');
go([.2,3],[.1,-4],[-3.2,-6.9],[-13.6,-6.6],[-16,-6.6]);place('Kline Tower');
// The café: order at the counter, sit down, and leave by a terrace door.
steepVisit();go([-7.8,2.2],[-7.8,5.5],[-3,6.2],[-2.9,12],[-2.6,17.2]);place('Steep Café');
go([1.7,17.35]);assert.equal(nearbyAction(),'Choose a meal');useThreshold();$('meal1').onclick();assert(carryingTray());
const open=steep.seats.map(b=>{for(let r=.6;r<1.6;r+=.2)for(let t=-1.2;t<1.3;t+=.3){[player.x,player.z]=[b.x-r*Math.sin(b.a+t),b.z+r*Math.cos(b.a+t)];if(!heightAt(player.x,player.z)&&nearbyAction()==='Sit and eat'&&diningSeat(steep)===b)return [player.x,player.z]}}).filter(Boolean);
assert(open.length>.8*steep.seats.length,open.length+' of '+steep.seats.length+' free seats can be used');[player.x,player.z]=open[0];
useThreshold();assert(resting);tick(.016);useThreshold();assert(!resting);
[player.x,player.z]=sci.at(-2.7,21);go([-3.2,24],[-7.2,24.2],[-7.2,28.4]);place('');go([-7.2,24.2]);place('Steep Café');
assert(heightAt(...sci.at(5.3,18.35))&&!heightAt(...sci.at(3.4,18.6))&&heightAt(...sci.at(-6.75,16.1))&&heightAt(...sci.at(2,9)),'order table, long table and kitchen are solid');
// Up one stair, along the upper level, down the other, and on down to the concourse.
[player.x,player.z]=sci.at(-2.7,17.3);go([6.2,17.2],[7.5,16.6,0],[7.5,12],[7.5,8.7,2.7],[9.1,8.7,2.7],[9.1,12],[9.1,16.4,5.4]);place('Steep Café · Upstairs');
go([4.8,16.4,5.4],[4.9,20],[4.8,16.4],[9.1,16.6,5.4],[9.1,24.3,2.7],[7.5,24.3,2.7],[7.5,17.2,0]);assert(!sciAway,at());place('Steep Café');
go([9.2,17.3,0],[9.2,21]);assert(sciAway);go([9.2,22.7,-2.55],[9.2,27.6,sciDrop],[7,27.6],[7,17.3,sciDrop]);place('Science Hill · Concourse');
go([11,17.3],[11,27],[9,34,sciDrop],[8,44]);place('Marsh Lecture Hall · Lobby');
// Into the round hall, down an aisle to the stage, and up to a seat.
go([4.6,53.4],[1.3,50.76,sciDrop],[-.4,49.4]);place('Marsh Lecture Hall');
const aisle=(r,t)=>[marshS[0]+r*Math.sin(t),marshS[1]+r*Math.cos(t)];
go(aisle(18.3,.384),aisle(13.4,.384),aisle(12.3,.384),aisle(12.3,.576),aisle(8,.576),[-5,38.3,marshPit],[-10.3,37.4],[-10.3,36.1],[-10.3,33.9,marshPit+.3]);place('Marsh Lecture Hall');
go([-10.3,37.4]);let sat=false;for(const b of marshSeats){player.x=b.x;player.z=b.z;sciH=b.y-sci.Y;if(marshSeatNear()){sat=true;break}}
assert(sat);assert.equal(nearbyAction(),'Take a seat');useThreshold();assert(resting);tick(.016);assert(cam.every(Number.isFinite));useThreshold();assert(!resting);
assert(marshSeats.length>300&&Math.abs(sci.marsh.count-483)<90,'seats '+sci.marsh.count);
// The walk outside is level from side to side, and the banks beside it are not cliffs.
for(let i=1;i<marshWalk.length;i++)for(let k=0;k<=1;k+=.04){
 const [a,b]=marshWalk[i-1],[c,d]=marshWalk[i],l=Math.hypot(c-a,d-b),u=a+(c-a)*k,v=b+(d-b)*k;
 if(u> -27||u< -62||Math.abs(u+37.3)<4.6)continue;
 const y=o=>ground(...sci.at(u-(d-b)/l*o,v+(c-a)/l*o)),low=Math.min(...[-1.5,-.7,0,.7,1.5].map(y)),high=Math.max(...[-1.5,-.7,0,.7,1.5].map(y));
 assert(high-low<.13,'the walk leans '+(high-low).toFixed(2)+' at '+u.toFixed(1));
 for(let o=-7;o<7;o+=.25)assert(Math.abs(y(o+.25)-y(o))<.25,'bank at '+[u,o])
}
// Out by the other doors and the south entrance, onto the hillside.
[player.x,player.z]=sci.at(...aisle(12.3,-.384));sciAway=true;sciH=marshPit+.65;
go(aisle(13.4,-.384),aisle(18.3,-.384),[-16.05,49.65],[-17.5,50.76],[-20.8,53.4],[-21.8,50.2,sciDrop],[-25,50.05],[-31,49.8]);assert(!sciAway,at());place('');
go([-25,50.05],[-21.8,50.2,sciDrop]);assert(sciAway);place('Marsh Lecture Hall · Lobby');
// The view stays low behind the walker through the south door, both ways.
for(const [from,to] of [[[-33,48.7],[-20.6,50.4]],[[-20.6,50.9],[-33,48.9]]]){
 [player.x,player.z]=sci.at(...from);sciAway=from[0]>-25;sciH=sciAway?sciDrop:0;const end=sci.at(...to);let n=0;
 while(dist([player.x,player.z],end)>.6&&n++<400){heading=Math.atan2(end[0]-player.x,player.z-end[1]);keys={KeyW:true};time+=1/30;tick(1/30);
  const c=sci.local(cam[0],cam[2]);assert(cam[1]-sci.Y<-2.4&&cam[1]-sci.Y>-5,'the view jumps to '+(cam[1]-sci.Y).toFixed(1)+' at '+at());
  if(n>12)assert(Math.hypot(cam[0]-player.x,cam[2]-player.z)>1,'the view closes in at '+at()+' camera '+c.map(v=>v.toFixed(1)))}
 assert(n<400,'walked through the south door')
}
keys={};
// The lobby is open all the way round the back of the hall, and it has a floor.
[player.x,player.z]=sci.at(-20.6,53.4);sciAway=true;sciH=sciDrop;go([-14,56],[-8.1,56.6],[-2,56],[4.6,53.4]);
for(let u=1.7;u<4.3;u+=.1)for(const s of [-1,1])for(const r of [12.9,13.4]){const v=marshC[1]+s*Math.sqrt(r*r-(u-marshC[0])**2);if(v>33.2)assert(sciFloors(u,v).includes(sciDrop)||sci.blocks.some(b=>b[4]===-1&&Math.abs(b[0]-u)<b[2]/2+.2&&Math.abs(b[1]-v)<b[3]/2+.2),'floor at '+[u,v])}
// The lawn stays under the café floor.
for(let u=-15;u<12;u+=1.5)for(let v=7;v<26;v+=1.5)assert(stairHeight(...sci.at(u,v),true)<sci.Y-.1,'lawn shows at '+[u,v]);
resetMotion();assert(!sciAway);
assert(cast.every(m=>m.coat&&m.tone&&m.hair&&m.job&&Number.isFinite(m.x+m.z+m.a)),'everyone is dressed and has something to do');
for(const q of ['oc marsh','o.c. marsh','o c marsh','marsh','lecture hall']){const r=[];extrasSearch(q,n=>r.push(n));assert(r.includes('O.C. Marsh Lecture Hall · Walk in'),q)}
// Under Becton the walkway is open from end to end, and the piers are solid.
{
 const {at,L,bay}=bcPlan;sciAway=false;[player.x,player.z]=at(3,4);let n=0;keys={KeyW:true};const end=at(L-3,4);
 for(;n<3000&&dist([player.x,player.z],end)>.5;n++){heading=Math.atan2(end[0]-player.x,player.z-end[1]);tick(1/60)}keys={};assert(n<3000,'stopped under Becton at '+bcPlan.local([player.x,player.z]));
 for(const p of bcPier){assert(heightAt(...at(p*bay,.5)));assert(!heightAt(...at((p+2)*bay,.5)))}
 assert(heightAt(...at(L/2,12)));assert.equal(buildings.filter(b=>b.becton).length,2)
}
console.log('PASS Kline Tower, link, Steep, both stairs, concourse, lecture hall ('+sci.marsh.count+' seats) and south door');
`,{...context,TextEncoder})
