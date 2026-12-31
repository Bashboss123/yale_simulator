// Traffic lights: placed at mapped junctions, never green both ways, and obeyed
// by cars, shuttles and people without streets locking up.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
assert(trafficLights.length>=90);assert(trafficLights.filter(l=>l.two).length>=80);
// Some of the real ones around campus.
for(const [n,x,z] of [['Elm / College',153,179],['Elm / High',14,103],['Elm / York',-93,43],['Chapel / College',19,422],['Chapel / High',-119,348],['Chapel / York',-229,291],['College / Grove',277,-68]])
 assert(trafficLights.some(l=>Math.hypot(l.x-x,l.z-z)<8),'no light near '+n);
for(const l of trafficLights){
 assert(l.arms.some(a=>a.e));
 for(const a of l.arms)if(a.e)assert(a.e.signal.at>0&&a.e.signal.at<=a.e.len);
 for(const h of l.heads)assert(Number.isFinite(h.x+h.y+h.z)&&!heightAt(h.x,h.z)||h.y-ground(h.x,h.z)>3)
}
// Every pole and lamppost stands on a sidewalk, never in a street or on a traffic island.
{const poles=trafficLights.flatMap(l=>l.arms.filter(a=>a.pole).map(a=>a.pole)),lamps=[...obstacleCells.values()].flat().filter(o=>o.kind==='lamp').map(o=>[o.x,o.z]);
 assert(poles.length>250&&lamps.length>280);
 for(const q of [...poles,...lamps])assert(streetGap(...q)>.3&&!heightAt(...q),'post in the street at '+q);
 assert(poles.every(q=>!onIsland(...q)));console.log(poles.length,'signal poles and',lamps.length,'lampposts, all on sidewalks')}
batch=[];cam=[trafficLights[0].x+20,20,trafficLights[0].z+20];drawSignals();assert(batch.every(Number.isFinite));
const redFor=new Map();let ran=0,met=0,both=0,shown=new Set();const where=new Map(),halts=new Map();let moving=0,count=0,stuck=0,busRan=0;
for(const [x,z] of [[140,-60],[68,250]]){
 [player.x,player.z]=clearPoint(x,z);
 for(let i=0;i<30*75;i++){
  const was=shuttleBuses.map(b=>b.m);
  trafficStep(1/30);for(const b of shuttleBuses)shuttlePhysics(b,1/30);time+=1/30;
  for(const l of trafficLights){const a=lightFor(l,0),b=lightFor(l,1);if(a!=='r'&&b!=='r')both++;shown.add(a+b)}
  shuttleBuses.forEach((b,j)=>{for(const l of b.line.lights)if(was[j]<l.m-3.1&&b.m>=l.m-3.1&&b.m-was[j]<3){met++;if(lightFor(l.ctl,l.phase)==='r')busRan++}});
  // Watched at every step: a car already crossing on yellow has not run the light.
  for(const l of trafficLights)for(const k of [0,1]){const key=l.x+'/'+l.z+'/'+k;redFor.set(key,lightFor(l,k)==='r'?(redFor.get(key)||0)+1/30:0)}
  for(const c of fleet){
   const e=c.e?.signal,old=where.get(c);if(c.parked||!e||Math.hypot(c.x-x,c.z-z)>220){where.delete(c);continue}
   const past=c.t>e.at;if(old&&old.e===c.e&&!old.past&&past&&redFor.get(e.ctl.x+'/'+e.ctl.z+'/'+e.phase)>.5&&c.s>.5)ran++;
   where.set(c,{e:c.e,past})
  }
  if(i%15)continue;
  for(const c of fleet){
   if(c.parked||Math.hypot(c.x-x,c.z-z)>220)continue;
   if(i<600)continue;count++;moving+=c.s;halts.set(c,c.s<.3?(halts.get(c)||0)+.5:0);if(halts.get(c)>40)stuck++
  }
 }
}
console.log('mean speed',(moving/count).toFixed(2),'held over 40s',stuck,'ran red',ran,'shuttles at lights',met,'ran',busRan,[...shown].join(' '));
assert.equal(both,0);assert(shown.has('gr')&&shown.has('rg')&&shown.has('yr')&&shown.has('ry')&&shown.has('rr'));
assert(ran<=1);assert(busRan<=1);assert(moving/count>4.2);assert(stuck<count*.004);
// People wait for the walk signal and then get across.
{const l=trafficLights.find(l=>l.two&&!l.split&&l.arms.filter(a=>a.e).length>2),a=l.arms.find(a=>a.e),side=a.w/2+.4,x=a.node[0]-a.dx*(a.setback-1)-a.dz*side,z=a.node[1]-a.dz*(a.setback-1)+a.dx*side,to=Math.atan2(a.dz,a.dx);
 l.phase=a.phase;l.c='g';l.age=1;l.want=[time,time];const over=Math.atan2(a.dz,a.dx);
 assert(curbWait(x,z,over)||curbWait(x,z,over+PI),'nobody waits');const way=curbWait(x,z,over)?over:over+PI;
 l.phase=1-a.phase;l.c='g';l.age=1;l.want=[-9,-9];assert(!curbWait(x,z,way));
 // The street stays red until they are across.
 l.want[a.phase]=time;l.c='r';l.age=5;lightsStep(.01);assert(l.phase!==a.phase&&l.c==='r')}
// College, Prospect and Grove Streets each get a green of their own, and people one for
// themselves. Cars don't block the middle, and people cross on the paint.
{const l=trafficLights.find(l=>l.split);assert(l&&new Set(l.arms.filter(a=>a.e).map(a=>a.phase)).size===3);
 for(const n of pathNodes)if(Math.hypot(n.x-l.x,n.z-l.z)<26)for(const m of n.adj)if(Math.hypot(m.x-l.x,m.z-l.z)<26&&streetGap((n.x+m.x)/2,(n.z+m.z)/2)<-1)
  assert(crosswalks.some(q=>Math.abs(((n.x+m.x)/2-q.p[0])*q.dz-((n.z+m.z)/2-q.p[1])*q.dx)<1.7),'a way across off the crosswalk');
 [player.x,player.z]=clearPoint(262,-52);const seen=new Set();let held=0,longest=0;const halt=new Map(),reds=[0,0,0];
 for(let i=0;i<30*150;i++){
  time+=1/30;trafficStep(1/30);for(const b of shuttleBuses)shuttlePhysics(b,1/30);streetPeople(1/30);
  if(i%1800<700)l.want[walkTurn]=time; // somebody waits to cross, once a minute
  const green=[0,1,2].filter(k=>lightFor(l,k)!=='r');assert(green.length<2);if(l.c==='g')seen.add(l.phase);
  for(const k of [0,1,2]){reds[k]=green.includes(k)?0:reds[k]+1/30;longest=Math.max(longest,reds[k])}
  if(l.phase===walkTurn&&l.c==='g')assert(!green.length&&[0,1,2].every(k=>walkOpen(l,k)===l.age<lightTimes.walk-.5));
  for(const c of fleet)if(!c.parked&&Math.hypot(c.x-l.x,c.z-l.z)<9){const t=c.s<.3?(halt.get(c)||0)+1/30:0;halt.set(c,t);if(t>4)held++}
 }
 console.log('split junction: greens',[...seen].join(' '),'steps with a car stuck in the middle',held,'longest red',longest.toFixed(0));
 assert(seen.size===4&&held<90&&longest<110)}
console.log('PASS lights at mapped junctions, never green both ways, obeyed by cars, shuttles and people')
`,context)
