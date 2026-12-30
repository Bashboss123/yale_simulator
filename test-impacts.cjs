// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();assert(fleet.length>50);console.log('cars',fleet.length,'parked',fleet.filter(c=>c.parked).length);
const step=n=>{for(let i=0;i<n;i++){time+=1/60;tick(1/60)}};
const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
const props=Array.from(obstacleCells.values()).flat();
console.log('props',props.length,'trees',trees.length,'lamps',props.filter(o=>o.kind==='lamp').length);
assert.equal(props.filter(o=>o.kind==='tree').length,trees.length);
const targets=[props.find(o=>o.kind==='tree'),props.find(o=>o.h===4.98),props.find(o=>o.h===4.59)];
const finite=fn=>{batch=[];fn();assert(batch.length&&batch.every(Number.isFinite))};
for(const o of targets){
 assert(o&&o.shape.length);if(o.kind==='lamp')assert(o.buffer);
 cam=[o.x,0,o.z];mode=2;player.h=o.h+3;
 collideStreet(o.x,o.z,o.x-1,o.z,0,40);assert(!o.broken);
 mode=0;player.h=0;
 // On foot a tree comes down but a lamppost stays. A car takes the lamppost too.
 if(o.kind==='lamp'){collideStreet(o.x,o.z,o.x-1,o.z,0,3);assert(!o.broken);mode=3}
 collideStreet(o.x,o.z,o.x-1,o.z,0,3);
 assert(o.broken);assert.equal(falling.length,1);finite(drawFalls);
 impactClock+=.27;finite(drawFalls);
 collideStreet(o.x,o.z,o.x-1,o.z,0,3);assert.equal(falling.length,1);
 streetPeople(4.3);assert.equal(falling.length,0)
}
const w={p:[player.x,player.z],q:[player.x+12,player.z],off:0,len:12,c:2,a:1.57};
walkers=[w];time=0;shownAt=[1e9,0];streetPeople(0);assert(nearPeople.includes(w));
mode=3;collideStreet(w.x+.85,w.z+2.08,w.x+.85,w.z+2.32,0,23);
assert(w.hit&&reaction.w===w&&reaction.words);const initial=w.hit.y;
for(let i=0;i<20;i++)streetPeople(1/60);
assert(w.hit.y>initial+1);finite(drawPeople);
for(let i=0;i<800;i++)streetPeople(1/60);assert(!w.hit);
mode=0;keys={KeyW:true};heading=0;walkers=[];
const tmp={...targets[0],broken:false,x:player.x,z:player.z-.65};indexObstacle(tmp);
// A lamppost stops somebody on foot. A tree still comes down.
{const was=[player.x,player.z];step(9);if(tmp.kind==='lamp')assert(!tmp.broken&&Math.hypot(player.x-tmp.x,player.z-tmp.z)>tmp.r+.1);else assert(tmp.broken)}keys={};resetImpacts();assert(!obstacleCells.size&&!falling.length);
// Hit between endpoints, followed by a near miss. Exercise cell boundaries.
const tree={...targets[0],x:8,z:0,broken:false};indexObstacle(tree);
collideStreet(12,1.6,4,1.6,0,12);assert(!tree.broken);
collideStreet(12,0,4,0,0,12);assert(tree.broken);assert.equal(wreckage.length,1);
streetPeople(5);assert(!falling.length);cam=[8,2,1];finite(drawFalls);
const pedestrian={x:3,z:0,c:0,face:0,off:0};nearPeople.push(pedestrian);
collideStreet(6,0,0,0,0,19);assert(pedestrian.hit);
const hit=pedestrian.hit;hit.rest=1;hit.age=2;
collideStreet(6,0,0,0,0,19);assert(pedestrian.hit!==hit);
console.log('PASS sweep, near miss, debris cleanup, second impact');
console.log('PASS tree and lamp geometry, airborne clearance, walking, car corner, pedestrian launch and recovery')
`,context)
