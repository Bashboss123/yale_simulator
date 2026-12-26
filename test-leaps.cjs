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
// Fences and low walls: solid on foot, cleared by one jump, from either side.
{
 const spots=[],bkXZ=(u,v)=>[bkOrigin[0]+u*bkC-v*bkS,bkOrigin[1]+u*bkS+v*bkC];
 for(const g of perimeter)if(!g.porter)for(const s of [-1,1])spots.push([g.name,g.at(s*(g.w+1.9)),g.dx,g.dz]);
 for(const [a,b,c,d] of plazaWalls){const m=bkXZ((a+c)/2,(b+d)/2),l=Math.hypot(c-a,d-b);if(l<2)continue;const e=[-(d-b)/l,(c-a)/l],n=bkXZ((a+c)/2+e[0],(b+d)/2+e[1]);spots.push(['plaza wall',m,n[0]-m[0],n[1]-m[1]])}
 let crossed=0,tried=0;
 for(const [name,[x,z],dx,dz] of spots)for(const k of [-1,1]){
  const side=()=>((player.x-x)*dx+(player.z-z)*dz)*k,from=[x-k*dx*2,z-k*dz*2],to=[x+k*dx*2,z+k*dz*2];
  if([.7,1,1.5,2,2.5].some(q=>heightAt(x-k*dx*q,z-k*dz*q)||heightAt(x+k*dx*q,z+k*dz*q)||Number.isFinite(supportAt(x-k*dx*q,z-k*dz*q))||Number.isFinite(supportAt(x+k*dx*q,z+k*dz*q)))||!heightAt(x,z))continue;
  tried++;const start=()=>{[player.x,player.z]=from;player.h=player.v=player.s=0;perched=false;heading=player.a=Math.atan2(k*dx,-k*dz);keys={};frame({})};
  start();for(let i=0;i<80;i++)frame({KeyW:true});assert(side()<0,'walked through '+name);
  start();for(let i=0;i<150&&!(side()>1&&player.h===0);i++)frame({KeyW:true,Space:i>=20&&i<25});
  if(side()>.5)crossed++;else console.log('stuck at',name,side(),player.h)
 }
 console.log('fences and walls jumped',crossed,'of',tried);assert(tried>=6&&crossed===tried);
 choose(0);jump(1);
}
assert(new Set(fleet.map(c=>c.kind)).size===carStyles.length);assert(fleet.filter(c=>carStyles[c.kind].cute).length>60);assert(fleet.filter(c=>carStyles[c.kind].sport).length>40);
cam=[player.x,ground(player.x,player.z)+2,player.z];
for(let k=0;k<carStyles.length;k++)for(const d of [5,50,100]){batch=[];drawCarBody({x:player.x,z:player.z,a:.4,id:k,kind:k,paint:carPaint(k,k),brake:k%2},d);assert(batch.length&&batch.every(Number.isFinite))}
// Two simulated minutes: many cars nearby and no groups. Cars waiting at a red
// light are counted apart from the ones that are held up by traffic.
let stopped=0,waiting=0,seen=0,tail=0,rows=0;const quick=[],calm=[];
for(let i=0;i<3600;i++){
 time+=1/30;shuttleBuses.forEach(b=>shuttlePhysics(b,1/30));policeStep(1/30);trafficStep(1/30);
 if(i<=900||i%30)continue;
 const near=fleet.filter(c=>!c.parked&&Math.hypot(c.x-player.x,c.z-player.z)<300);rows++;
 // Speeds come from every car on the map, since only a few sports cars are nearby.
 for(const c of fleet)if(!c.parked&&!c.queue)(carStyles[c.kind].sport?quick:calm).push(c.s);
 for(const c of near){
  seen++;if(c.queue){waiting++;continue}
  if(c.s<.3)stopped++;
  if(near.some(o=>{
   const dx=o.x-c.x,dz=o.z-c.z,ahead=dx*Math.sin(c.a)-dz*Math.cos(c.a);
   // Lining up behind cars at a red light is not bunching.
   return o!==c&&!o.queue&&Math.cos(o.a-c.a)>.7&&ahead>0&&ahead<11&&Math.abs(dx*Math.cos(c.a)+dz*Math.sin(c.a))<2.5
  }))tail++
 }
}
const mean=l=>l.reduce((a,b)=>a+b,0)/l.length,count=seen/rows;
console.log('cars within 300 m',count.toFixed(0),'waiting at lights',(waiting/seen).toFixed(3),'held up',(stopped/seen).toFixed(3),'close behind another',(tail/seen).toFixed(3),'speeds',mean(quick).toFixed(1),mean(calm).toFixed(1));
// Cars set off from a green light in groups, so 13 to 17% of them are close behind
// another. Before the lights it was 19% with fewer than half as many cars.
assert(count>90);assert(waiting/seen<.35);assert(stopped/seen<.08);assert(tail/seen<.2);assert(mean(quick)>1.15*mean(calm));
assert(fleet.every(c=>Number.isFinite(c.x+c.z)));
console.log('PASS leaps, flips, car bodies and traffic flow')
`,{...context,TextEncoder})
