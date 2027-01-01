// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();assert(fleet.length>50);console.log('cars',fleet.length,'parked',fleet.filter(c=>c.parked).length);
const midSSS=campusXY(355,-274);assert(roofY(...midSSS)-ground(...midSSS)>38);
for(const u of dcHall.doors){
 visitSpot(dcHall.at(u,-3),dcHall.at(u,5),'Davenport');
 console.log('entry',dcRoomLocal(player.x,player.z),nearestThreshold()?.id);
 assert.equal(nearestThreshold()?.id,'Davenport '+u);useThreshold();
 keys={KeyW:true};for(let j=0;j<220;j++){time+=1/60;tick(1/60)}keys={};
 const d=dcRoomLocal(player.x,player.z)[1];console.log('inside',d);assert(d>1);
 keys={KeyS:true};for(let j=0;j<235;j++){time+=1/60;tick(1/60)}keys={};
 assert(dcRoomLocal(player.x,player.z)[1]<0)
}
for(const u of [4,16,30])assert.equal(dcRoomPass(...dcHall.at(u,dcAisle)),1);for(let u=5;u<39.5;u+=.1)assert.equal(heightAt(...dcHall.at(u,u<11?3.7:5.75)),0);
assert.equal(heightAt(...dcHall.at(dcEnd,5.75)),8);for(let u=39.6;u<48;u+=.1)assert.equal(heightAt(...dcHall.at(u,dcServeDoor)),0);
for(const [u,d] of [[46,10],[4,10],[10.8,10],[dcSplit,3],[dcLob,3],[16.2,9],[30,11.4]])assert.equal(dcRoomPass(...dcHall.at(u,d))<=0,true);
// The Common Room lies toward the Lower Court and the servery toward York Street.
{const far=u=>dcLocal(...dcHall.at(u,4))[0];assert(far(8.91)<far(30)-15&&far(30)<far(46.91)-15)}
visitSpot(dcHall.at(16.25,-3),dcHall.at(16.25,5),'Davenport');
// Stair hall, dining hall, servery, then out by the door near York Street.
for(const [key,done] of [['KeyW',(u,d)=>d>dcAisle-.1],['KeyA',u=>u>39.5],['KeyS',(u,d)=>d<dcServeDoor],['KeyA',u=>u>46.9],['KeyS',(u,d)=>d<-1]]){
 keys={[key]:true};let j=0;for(;j<1500&&!done(...dcRoomLocal(player.x,player.z));j++){time+=1/60;tick(1/60)}
 console.log('walk through',key,dcRoomLocal(player.x,player.z));assert(j<1500)
}
keys={};assert(dcRoomLocal(player.x,player.z)[1]<0&&dcRoomLocal(player.x,player.z)[0]>42);
console.log('Flights',flights.length,new Set(flights.map(f=>f.id)).size);
// Davenport's pair of curved flights belongs to its alley and is walked in test-davenport.cjs.
assert.equal(new Set(flights.map(f=>f.id)).size,126); // both flights at the Art Gallery share one name
assert.equal(hillDEM.length,1476);
const shorter=[];
for(const f of flights){
 assert(Number.isFinite(f.low)&&f.step>0&&f.depth>0);
 const record=stairSurvey.find(row=>row[0]===f.id);
 // As many steps as were counted, or fewer where the map's ground is too flat to hold them.
 if(record?.[4].step_count&&f.n!==+record[4].step_count)shorter.push([f.id,f.n,+record[4].step_count,+f.step.toFixed(3),f.a.map(v=>Math.round(v))]);
}
console.log('fewer steps',JSON.stringify(shorter));assert(shorter.every(([,n,all,h])=>n<all&&n>1&&h>.06&&h<.19));
for(const [name,id] of stepTours){
 if(id===1050642737){ // The porch in front of the rotunda is one curved set of steps, not a flight.
  goSteps(id);assert(dist([player.x,player.z],hallPoint(-19.2,0))<1.5&&!heightAt(player.x,player.z));continue
 }
 const f=flights.find(s=>s.id===id);
 goSteps(id);
 const y=Array.from({length:f.n},(_,i)=>ground(...f.at((i+.5)*f.depth)));
 const error=Math.max(...y.map((v,i)=>Math.abs(v-f.low-(i+1)*f.step)));
 console.log(name,f.n,f.step.toFixed(3),f.depth.toFixed(2),f.low.toFixed(2),error.toFixed(3),heightAt(player.x,player.z));
 assert(!heightAt(player.x,player.z));assert(error<.01)
}
assert.equal(buildings.find(o=>o.name?.includes('Strathcona')).fabric.detail,'Landmark');
roommates.length=0; // nobody stands in the way on the stairs
for(const id of [802073122,802073124,773712629,'Commons terrace','Hewitt']){
 const f=flights.find(s=>s.id===id);
 [player.x,player.z]=f.at(.16);player.a=heading=Math.atan2(f.dx,-f.dz);
 const start=[player.x,player.z];
 const ticks=Math.round((f.length-.42)*60/2.45);
 for(const key of ['KeyW','KeyS']){
  keys={[key]:true};
  for(let i=0;i<ticks;i++){
   if(f.well){
    const [d]=f.local(player.x,player.z),next=f.at(d+(key==='KeyW'?.13:-.13));
    heading=Math.atan2(next[0]-player.x,player.z-next[1])+(key==='KeyS'?PI:0)
   }
   tick(1/60);assert(cam.every(Number.isFinite))}
  console.log(id,key,dist(start,[player.x,player.z]).toFixed(2));
  const target=key==='KeyW'?f.at(f.length-.26):start;
  assert(dist(target,[player.x,player.z])<.2)
 }
}
// The lower Cross Campus stairs have two paved slopes. Exercise both
// directions across the seams as well as the full clear width of each run.
{
 const f=flights.find(s=>s.id===802073124);
 assert(f.ramp>=1.5&&f.landing>=1);
 for(const side of [-1,1]){
  for(const off of [.18,f.ramp/2,f.ramp-.18]){
   for(let d=0;d<f.length+f.landing;d+=.05){
    const pt=f.at(d,side*(f.w/2+off));
    assert(Math.abs(ground(...pt)-f.low-f.rise*Math.min(1,d/f.length))<.001);
    assert(onSteps(...pt)&&!heightAt(...pt),'blocked Sterling ramp '+side+' at '+d);
    if(d>.55&&d<f.length-.55&&off===f.ramp/2)assert(pavedAt(...pt),'missing stone on Sterling ramp '+side)
   }
  }
  const r=side*(f.w/2+f.ramp/2),end=f.length+f.landing;
  for(const d of [0,end])assert(Math.abs(stairHeight(...f.at(d,r),true)-ground(...f.at(d,r)))<.01);
  for(const dir of [1,-1]){
   resetMotion();[player.x,player.z]=f.at(dir===1?-.6:end+.6,r);
   player.a=heading=Math.atan2(dir*f.dx,-dir*f.dz);keys={KeyW:true};
   for(let k=0;k<Math.round((end+1.2)*60/2.45);k++)tick(1/60);
   assert(dist([player.x,player.z],f.at(dir===1?end+.6:-.6,r))<.2,'Sterling ramp traversal '+side+' '+dir)
  }
 }
 keys={};console.log('PASS both Sterling ramps, landings, paving and two-way traversal')
}
const g=phelpsGate;
assert(g&&g.L>19);
const leaf=entrances.find(d=>d.id==='Phelps Gate');
assert(leaf&&!leaf.open&&doorBlocks(leaf.x,leaf.z));
keys={};visitPhelps();
for(let i=0;i<180;i++)tick(1/60);
for(const side of [1,-1]){
 [player.x,player.z]=g.pos(side===1?-2:g.L+2);
 player.a=heading=Math.atan2(g.dx*side,-g.dz*side);
 keys={KeyW:true};
 for(let j=0;j<Math.ceil((g.L+4)*60/2.45);j++){
  if(nearestThreshold()===leaf&&!leaf.open)useThreshold();
  tick(1/60);
 }
 console.log('Phelps',side,g.project(player.x,player.z));assert(Math.abs(g.project(player.x,player.z)[0]-(side===1?g.L+2:-2))<.2);
 keys={};leaf.open=false;leaf.angle=0
}
console.log('PASS mapped stairs, counts, traversal and SSS')
`,context)
