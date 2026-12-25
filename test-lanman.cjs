// Lanman-Wright Hall: the broad steps climb into a raised court with solid walls.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);fleet.length=0;
assert(wright);assert(!flights.some(f=>{const l=wrightLocal(...f.a);return l&&l[0]>14&&l[0]<28&&Math.abs(l[1]+8.6)<2}),'old stair removed');
const spot=()=>wrightLocal(player.x,player.z);
function walkTo(d,u,limit=20){
 const t=wright.at(d,u);let last=ground(player.x,player.z)+player.h;
 for(let i=0;i<limit*60;i++){
  if(dist([player.x,player.z],t)<.25){keys={};player.s=0;return}
  heading=player.a=Math.atan2(t[0]-player.x,player.z-t[1]);keys={KeyW:true};tick(1/60);assert(cam.every(Number.isFinite));
  const y=ground(player.x,player.z)+player.h;assert(Math.abs(y-last)<.4,'step '+(y-last)+' at '+spot());last=y
 }
 assert(false,'could not reach '+[d,u]+' from '+spot())
}
wrightVisit();const low=ground(player.x,player.z);
walkTo(23,wrMid-1);walkTo(12,wrMid-1);walkTo(4,wrMid);
assert(Math.abs(ground(player.x,player.z)-wright.Y-wrCourt)<.01);assert(ground(player.x,player.z)-low>1.2);
walkTo(4,-13);walkTo(12,wrMid-1);walkTo(23,wrMid-1);
// Balustrades, building walls and pier lions are solid.
for(const [d,u] of [[wrEdge,-15.5],[wrEdge,-2],[-3,-9],[10,3],[10,-20],[19,wrMid+wrWide+.3]])assert(heightAt(...wright.at(d,u))>0,'solid '+[d,u]);
for(const [d,u] of [[8,-9],[16,-15],[18.5,-9]])assert(!heightAt(...wright.at(d,u)),'open '+[d,u]);
let found=[];extrasSearch('lanman',n=>found.push(n));assert(found.length===1);
// Two court trees grow from the terrace, clear of the steps and the search pass's path.
const planted=trees.map(t=>[wrightLocal(t[0],t[1]),t]).filter(([l])=>l&&l[0]>0&&l[0]<31&&l[1]>-19&&l[1]<14);
assert.equal(planted.length,3);assert.equal(planted.filter(([l,t])=>l[0]<wrEdge&&Math.abs(ground(t[0],t[1])-wright.Y-wrCourt)<.02).length,2);
console.log('Lanman-Wright: steps, raised court, walls and search pass')
`,{...context,TextEncoder})
