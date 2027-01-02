// Davenport's entries: every door opens as somebody walks up to it, lets them in and lets them
// out again, and Entry G joins the terrace to the green door underneath.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};
// Where Davenport has windows, to see that none is drawn across a door.
const panes=[];{const sash=dcSash;dcSash=(f,x,h,...r)=>{panes.push(f.pt(x,h,0));return sash(f,x,h,...r)}}
start();play();
assert(panes.length>200);for(const o of dcLeaves)for(const p of panes)assert(Math.hypot(p[0]-o.x,p[2]-o.z)>1.5||Math.abs(p[1]-o.y)>2.5,'window across the door of '+o.hall.key);
assert.equal([...dcHalls.keys()].sort().join(''),'117119BCDEFGHJKLN');
const outside=dcLeaves.filter(o=>!o.inner);assert.equal(outside.length,14);
const spot=(o,a,d)=>porterWorld(o.hall,a,d),place=()=>dcLobby?porterFloor(player.x,player.z):floorUnder(player);
const where=o=>porterLocal(o.hall,player.x,player.z).map(q=>q.toFixed(2)).join(', ');
const walkTo=(o,a,d,name)=>{
 let old=null,eye=null;const [x,z]=spot(o,a,d);
 for(let i=0;i<900;i++){
  if(Math.hypot(player.x-x,player.z-z)<.28){keys={};return}
  heading=Math.atan2(x-player.x,player.z-z);keys={KeyW:true};tick(1/30);const h=place();
  if(old!==null)assert(Math.abs(h-old)<.24,name+' floor jumps '+(h-old).toFixed(2)+' at '+where(o));
  if(eye)assert(Math.hypot(cam[0]-eye[0],cam[1]-eye[1],cam[2]-eye[2])<.7,name+' view jumps at '+where(o));
  old=h;eye=[...cam]
 }
 assert.fail(name+' stuck at '+where(o))
};
const settle=()=>{keys={};for(let i=0;i<30;i++)tick(1/30)};
for(const o of outside)for(const view of [false,true]){
 const name='Entry '+o.hall.key+(o.low?' below':'')+(view?' first person':'');
 resetMotion();first=view;player.h=0;[player.x,player.z]=spot(o,o.a,o.d-(o.portal?2.2:1.9));
 heading=Math.atan2(-o.n[0],o.n[1]);armLength=Infinity;settle();assert(!inBass,name+' starts outside');
 assert(Math.abs(place()-o.y)<.6,name+' stands at the door, '+(place()-o.y).toFixed(2));
 walkTo(o,o.a,o.d+1.2,name+' in');assert(inBass&&dcLobby===o.hall,name+' leads inside');assert.equal(dcLow,!!o.low);settle();assert(first,name+' is first person inside');
 settle();walkTo(o,o.a,o.d-1.9,name+' out');assert(!inBass&&!dcLobby,name+' leads out');settle();assert.equal(first,view,name+' gives the old view back');
 // A few steps further in are the rooms of the housing plan, and the same door leads back out.
 if(o.hall.key!=='G'){
  walkTo(o,o.a,o.d+1.2,name+' in again');heading=Math.atan2(-o.hall.n[0],o.hall.n[1]);keys={KeyW:true};for(let i=0;i<90&&!dorm;i++)tick(1/30);keys={};assert(dorm?.house&&dorm.entry===o.hall.key,name+' leads to the rooms');
  const at=[dorm.x,dorm.z];settle();assert(dorm&&dist(at,[dorm.x,dorm.z])<1,name+' waits inside');keys={KeyS:true};for(let i=0;i<150&&dorm;i++)tick(1/30);
  assert(!dorm&&!inBass&&!dcLobby,name+' leads back out');settle();assert.equal(first,view,name+' gives the old view back from the rooms');assert(!heightAt(player.x,player.z),name+' ends in the open')
 }
 // Nobody gets through the wall beside a door.
 const [x,z]=spot(o,o.a+o.w+.45,o.d-1.2);if(!o.portal&&!heightAt(x,z)){[player.x,player.z]=[x,z];heading=Math.atan2(-o.n[0],o.n[1]);keys={KeyW:true};for(let i=0;i<60;i++)tick(1/30);assert(!inBass,name+' has a solid wall beside it');keys={}}
}
// Up from the green door to the round porch by the inside stair, and back by the terrace.
{
 const h=dcHalls.get('G'),low=outside.find(o=>o.hall===h&&o.low),top=outside.find(o=>o.hall===h&&!o.low);
 resetMotion();first=false;[player.x,player.z]=spot(low,0,low.d-2);settle();
 for(const [a,d] of [[0,-6],[low.hall&&dcLeaves.find(q=>q.inner).a,-5.2],[dcLeaves.find(q=>q.inner).a,-3.2],[6.8,-2.6],[6.8,0],[6.8,8.2],[0,8.2],[0,1.4],[0,-2.4]])walkTo(low,a,d,'Entry G');
 assert(!inBass,'out on the terrace');assert(Math.abs(place()-top.y)<.3);
 for(const [u,v] of [[-53,-17.8]]){const [a,d]=porterLocal(h,...dcWorld(u,v));walkTo(low,a,d,'terrace')}
}
// Every suite opens, and the hall is still there afterwards.
for(const hall of dcHalls.values())for(const q of hall.spots){
 resetMotion();dcLobby=hall;inBass=dcDeep=true;dcLow=!!q.low;[player.x,player.z]=porterWorld(hall,q.a,q.d);
 assert(porterPass(player.x,player.z),q.label+' can be stood at');assert(porterSpot(),q.label);doAction();assert(dorm,q.label+' opens');dorm=null;assert.equal(dcLobby,hall)
}
`,{...context,TextEncoder});
console.log('Davenport entries pass');
