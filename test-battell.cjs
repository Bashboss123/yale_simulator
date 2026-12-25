// Battell Chapel: both doors open, pews and furniture block, the apse steps climb.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);fleet.length=0;
assert(battell);
const spot=()=>battellLocal(player.x,player.z);
function walkTo(d,u,limit=20){
 const t=battell.at(d,u);let last=ground(player.x,player.z)+player.h;
 for(let i=0;i<limit*60;i++){
  if(dist([player.x,player.z],t)<.25){keys={};player.s=0;return}
  heading=player.a=Math.atan2(t[0]-player.x,player.z-t[1]);keys={KeyW:true};tick(1/60);
  assert(cam.every(Number.isFinite));
  const y=ground(player.x,player.z)+player.h;assert(Math.abs(y-last)<.4,'step '+(y-last)+' at '+spot());last=y
 }
 assert(false,'could not reach '+[d,u]+' from '+spot())
}
battellVisit();assert(spot()[1]>12,'starts on Old Campus');assert.equal(hillRoom(player.x,player.z),'');
basis();
walkTo(btSouth,4);assert.equal(hillRoom(player.x,player.z),'Battell Chapel');assert(underCeiling(player));
walkTo(btSouth,btMid);walkTo(19.4,btMid);walkTo(20.5,-7);walkTo(26,-7);walkTo(30,btMid);
assert(Math.abs(ground(player.x,player.z)-battell.Y-1.02)<.05,'chancel height');
walkTo(26,-7);walkTo(20.5,-7);walkTo(19.4,btMid);walkTo(4,btMid);walkTo(btNorth,-9);walkTo(btNorth,-16.5);
assert.equal(hillRoom(player.x,player.z),'');
// Furniture and walls are solid, aisles are not.
for(const [d,u] of [[12,-8],[12,-1],[23.4,btMid],[29,3.7],[20,-15],[10,9.4],[10,-12.1],[31,7]])assert(heightAt(...battell.at(d,u))>0,'solid '+[d,u]);
for(const [d,u] of [[12,btMid],[12,-10.8],[12,2.3],[26,2.6],[32,btMid]])assert(!heightAt(...battell.at(d,u)),'open '+[d,u]);
const people=cast.filter(m=>battellPass(m.x,m.z)&&battellLocal(m.x,m.z));
assert(people.length>=12);assert(new Set(people.map(m=>m.job)).size>=5);
let found=[];extrasSearch('battell',n=>found.push(n));assert(found.length===1);
console.log('Battell Chapel: both doors, chancel, furniture and',people.length,'people pass')
`,{...context,TextEncoder})
