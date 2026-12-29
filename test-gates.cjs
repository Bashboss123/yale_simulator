// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();
// Someone on foot may still hold the walk up for a moment, hence the small allowance below.
// Gates only: keep passing cars and motorcycles from stopping the walk at the curb.
fleet.length=riders.length=0;
assert.equal(collegeGates.length,19);
assert.equal(new Set(collegeGates.map(g=>g.name.split(' (')[0])).size,14);
assert.equal(collegeTunnels.length,37);
let results=[];$('places').replaceChildren=()=>{results=[]};$('places').append=b=>results.push(b);
for(const g of collegeGates){
 map(true);
 $('findPlace').oninput({target:{value:g.name}});
 // Silliman has a second gate, on College Street, under its own name.
 assert.equal(results.length,g.name==='Silliman College'?2:1,g.name);
 results[0].onclick();
 assert(dist([player.x,player.z],g.p)<.001);
 assert(!heightAt(...g.p));
 assert(!heightAt(...g.pos(g.hi+4)));
 const steps=Math.ceil((g.hi-g.lo+g.back+4)*30/2.45);
 for(let key of ['KeyW','KeyS']){
  keys={[key]:true};
  for(let k=0;k<steps;k++){
if(nearestThreshold()&&!nearestThreshold().open)onkeydown({code:"KeyF"});   time+=1/30;tick(1/30);
   assert(!heightAt(player.x,player.z));
   assert(cam.every(Number.isFinite));
  }
  keys={};
  assert(dist([player.x,player.z],key==='KeyW'?g.pos(g.hi+4):g.p)<.6,'blocked '+g.name+' '+key)
 }
 console.log('Walked both ways',g.name)
}
for(const g of collegeTunnels){
 for(let k=g.lo-1;k<g.hi+1;k+=.15)for(let j of g.colonnade?dcArches:[-1,0,1].map(s=>s*Math.min(1,g.w-.3)))assert(!heightAt(...g.pos(k,j)),g.name);
 batches.clear();drawCollegeGate(g);
 let meshData=[...batches.values()][0].a.view();assert(meshData.every(Number.isFinite)&&meshData.length%27===0);
 assert(g.inner||meshData.some((n,i)=>i%9===5&&n===gateSignLayer))
}
// Verify every enclosed polygon is reachable from its own college's street approach.
let holes=0;
for(let g of collegeGates){
 const blocks=buildings.filter(b=>b.name===collegePlan[g.index][0]),rings=blocks.flatMap(b=>b.holes);
 if(!rings.length)continue;
 const pts=blocks.flatMap(b=>b.p).concat([g.p]);
 const xx=pts.map(p=>p[0]),zz=pts.map(p=>p[1]);
 const minX=Math.floor(Math.min(...xx))-5,maxX=Math.ceil(Math.max(...xx))+5;
 const minZ=Math.floor(Math.min(...zz))-5,maxZ=Math.ceil(Math.max(...zz))+5;
 const todo=[g.p.map(Math.round)],visited=new Set(),hit=new Set();
 while(todo.length&&hit.size<rings.length){
  const [x,z]=todo.pop();if(x<minX||x>maxX||z<minZ||z>maxZ)continue;
  const k=x*10000+z;if(visited.has(k))continue;visited.add(k);
  if(heightAt(x,z)||heightAt(x+.27,z)||heightAt(x-.27,z)||heightAt(x,z+.27)||heightAt(x,z-.27))continue;
  rings.forEach((r,i)=>{if(!hit.has(i)&&inside([x,z],r))hit.add(i)});
  todo.push([x+1,z],[x-1,z],[x,z+1],[x,z-1])
 }
 console.log(g.name,hit.size,'of',rings.length,'courts');
 assert.equal(hit.size,rings.length,g.name);holes+=hit.size
}
location.search='?inspect=1';installInspection();const api=globalThis.toolkit;
api.gate('JE');assert.equal(api.info.gates.length,19);assert(api.info.treeCalls>0&&api.info.treeTriangles>0);assert(api.info.triangles>0);
const treeCount=groveState.groups.reduce((n,c)=>n+c.ranges.reduce((sum,r)=>sum+r.n,0),0);assert.equal(treeCount,trees.length);
assert(groveModels().vertices.every(Number.isFinite));
keys={Space:true};let apex=0;for(let i=0;i<62;i++){tick(1/60);apex=Math.max(apex,player.h)}assert(apex>1.35&&apex<1.5);assert.equal(player.h,0);
keys={};tick(.016);keys={Space:true};tick(.03);assert(player.h>0);jumpGate(collegeGates[2]);assert.equal(player.h,0);
armLength=.45;keys={};tick(.016);assert(armLength>.45&&armLength<zoom);for(let i=0;i<80;i++)tick(.016);assert(armLength>zoom-.05);
for(let i=1;i<239;i+=7){let x=i*gridStep-R,z=(240-i)*gridStep-R;const s=detailed(x,z)?5:gridStep;
 for(let [u,v] of [[.83,.12],[.23,.73],[.6,.6]]){
  const a=sampleRelief(x,z),b=sampleRelief(x+s,z),c=sampleRelief(x+s,z+s),d=sampleRelief(x,z+s);
  const expected=a+(u>v?(b-a)*u+(c-b)*v:(d-a)*v+(c-d)*u);
  // Sterling's nave has its own level floor, so only outdoor ground follows the terrain.
  const local=smlXY(x+u*s,z+v*s);if(local&&smlIndex(...local)>=0){assert.equal(ground(x+u*s,z+v*s),naveFrame.Y);continue}
  // Science Hill has its own smoothed lattice.
  if(onHill(x+u*s,z+v*s))continue;
  assert(Math.abs(ground(x+u*s,z+v*s)-expected)<.0001)
 }
}
console.log('Jump, camera, tree batching and terrain alignment passed');
console.log('PASS',holes,'enclosed courts and all main approaches');
`,{...context,TextEncoder})
