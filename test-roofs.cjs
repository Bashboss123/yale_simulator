// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();assert(fleet.length>50);console.log('cars',fleet.length,'parked',fleet.filter(c=>c.parked).length);
const step=n=>{for(let i=0;i<n;i++){time+=1/60;tick(1/60)}};
const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
function testLanding(i){
 choose(2);player.x=sites[i][1];player.z=sites[i][2];player.h=130;
 const {x,z}=player,y=roofY(x,z);
 assert(Number.isFinite(y));key('Digit1');assert(sequence.onRoof);step(260);
 assert.deepStrictEqual([player.x,player.z],[x,z]);
 assert(player.rooftop&&player.supported&&Math.abs(player.h+ground(x,z)-y)<.001);
 assert(!nearestThreshold());basis();hud();assert($('place').innerHTML.includes('Rooftop'));
 console.log('Landed',sites[i][0],player.h.toFixed(2));
 keys={Space:true};step(12);assert(!player.supported&&player.h+ground(x,z)>y+.5);
 keys={};step(48);assert(player.supported);
 batch=[];actors();assert(batch.every(Number.isFinite));assert(cam.every(Number.isFinite))
}
for(const i of [0,2,8,12,19,3])testLanding(i);
const base=ground(player.x,player.z)+player.h;
const origin=[player.x,player.z];
heading=0;keys={KeyW:true};step(120);
assert(dist(origin,[player.x,player.z])>4.8&&player.supported);
assert(Math.abs(ground(player.x,player.z)+player.h-base)<.001);
key('KeyV');step(1);assert(Math.abs(cam[1]-base-1.69)<.01);key('KeyV');
let left=false;
for(let j=0;j<800;j++){
 step(1);if(!player.supported){left=true;break}
}
console.log('edge',left,player);
assert(left&&player.h>0);step(180);keys={};
assert.equal(player.h,0);assert(!player.rooftop);assert(!heightAt(player.x,player.z));
testLanding(3);jump(0);assert(!player.rooftop&&player.h===0);
map();$('findPlace').oninput({target:{value:'roof'}});visitRoof(3);step(120);
assert(player.supported&&mode===0&&Math.abs(player.h-17.7)<.1);
// Courtyard corners must split both sides of the seam. Test at Float32
// precision, including a long, narrow strip and a triangular end.
batches.clear();batch=new Strip();batches.set('roof',{a:batch});
roof([[[0,0],[12,0],[12,8],[6,11],[0,8]],[[3,2],[9,2],[9,6],[3,6]]],80,33);
roof([[[20,0],[23,0],[23,.01],[20,.01]]],80,33);
const meshData=batch.view(),seams=new Map();
for(let i=0;i<meshData.length;i+=27){
 const [a,b,c]=[0,9,18].map(k=>[meshData[i+k],meshData[i+k+2]]);
 assert((b[0]-a[0])*(c[1]-a[1])>(c[0]-a[0])*(b[1]-a[1]),'degenerate roof triangle');
 for(const [p,q] of [[a,b],[b,c],[c,a]])if(p[1]===2&&q[1]===2){
  const key=[Math.min(p[0],q[0]),Math.max(p[0],q[0])].join(',');
  seams.set(key,(seams.get(key)||0)+1)
 }
}
assert.deepStrictEqual([...seams].sort(),[['0,3',2],['3,9',1],['9,12',2]]);
indexRoofPlanes();
assert.equal(roofY(6,4),-Infinity);assert.equal(roofY(6,9),80);
assert.equal(roofY(21,.005),80);assert.equal(roofY(22,.005),80);
console.log('PASS rooftop walking, landing, jumping, camera, edges, travel and roof seams')
`,context)
