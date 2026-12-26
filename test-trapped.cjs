// Nobody gets stuck inside a vehicle: police cars, shuttles, cars and bikes, moving or parked.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();menu=null;
// Freeze the traffic, so each vehicle stays where the test puts it.
trafficStep=policeStep=()=>{};shuttleRiding=()=>false;
const elm=roadEdges.filter(e=>e.len>40&&e.w>8&&e.next.length).find(e=>{const [x,z]=lanePoint(e,e.len/2);
 return [-6,-3,0,3,6].every(i=>[-6,-3,0,3,6].every(j=>!heightAt(x+i,z+j)))&&!vehicleAt(x,z)});
const [X,Z]=lanePoint(elm,elm.len/2),A=Math.atan2(elm.dx,-elm.dz);
const car=fleet.find(c=>!c.parked),parked=fleet.find(c=>c.parked)||car,bus=shuttleBuses[0],bike=riders[0];
const cruiser={ypd:true,id:0,e:elm,t:elm.len/2,x:X,z:Z,a:A,paint:[.89,.925,.97],s:0};
fleet.length=riders.length=shuttleBuses.length=ypd.cars.length=0;
let n=0;
for(const [name,group,c] of [['police car',ypd.cars,cruiser],['shuttle',shuttleBuses,bus],['car',fleet,car],['parked car',fleet,parked],['motorbike',riders,bike]]){
 assert(c,name);group.push(c);Object.assign(c,{x:X,z:Z,a:A,s:0,wreck:null});
 const [w,l]=vehicleReach(c);
 for(const m of [0,1])for(const side of [-.9,-.4,0,.4,.9])for(const front of [-.95,-.5,0,.5,.95])for(const key of ['KeyW','Space',null]){
  mode=m;[player.x,player.z]=localXZ(X,Z,A,side*w,front*l);player.h=player.v=player.s=0;player.rooftop=false;heading=player.a=A;
  assert(vehicleAt(player.x,player.z),name+' starts inside');keys=key?{[key]:true}:{};
  let i=0;while(i<90&&vehicleAt(player.x,player.z)){tick(1/60);i++}
  assert(i<90,name+' holds the player at '+side+','+front);assert(!heightAt(player.x,player.z));n++;
  // And it stays solid: walking back does not get in.
  heading=player.a=Math.atan2(X-player.x,player.z-Z);keys={KeyW:true};
  for(let k=0;k<40;k++)tick(1/60);assert(!vehicleAt(player.x,player.z)||mode===1,name+' lets the player back in')
 }
 // Running jumps from every side never end inside.
 for(let k=0;k<12;k++){
  mode=0;const a=k*PI/6;player.x=X+8*Math.sin(a);player.z=Z-8*Math.cos(a);if(heightAt(player.x,player.z))continue;
  player.h=player.v=0;heading=player.a=a+PI;
  for(let t=0;t<200;t++){keys={KeyW:true,ShiftLeft:true,Space:t%26<3};tick(1/60)}
  keys={};for(let t=0;t<60;t++)tick(1/60);
  assert(!vehicleAt(player.x,player.z),name+' traps a jump from '+k);n++
 }
 // One that rolls over the player pushes them along instead of swallowing them.
 mode=0;[player.x,player.z]=localXZ(X,Z,A,.3,l+.6);player.h=player.v=0;keys={};c.s=5;
 for(let t=0;t<70;t++){c.x+=5/60*Math.sin(A);c.z-=5/60*Math.cos(A);tick(1/60)}
 c.s=0;for(let t=0;t<60;t++)tick(1/60);
 assert(!vehicleAt(player.x,player.z),name+' rolls over the player');n++;
 group.length=0
}
console.log('PASS nobody stays inside a vehicle in',n,'tries')
`,context)
