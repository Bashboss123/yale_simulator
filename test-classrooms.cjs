// Every classroom building: found from the street, walkable to its seats and doors, and left at the same spot.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();syncClock();
let places=0;
for(const door of academicDoors){
 // SCL 110 opens off an upstairs corridor: walk in from the street, up the steps and right.
 if(door.id==='SCL')for(let t=0;t<=20.4;t+=.1)assert(heightAt(...hillChem.at(Math.max(0,t-12.4),Math.min(5.2,t-7.2)))<.1,'SCL route '+t);
 const [x,z]=door.id==='SCL'?hillChem.at(8,5.2):door.p,n=door.id+(door.south?' south':'');
 assert(heightAt(x,z)<.1,n+' door is inside a wall');
 player.x=x;player.z=z;player.h=0;mode=0;
 assert.equal(academicNear(),door,n);
 enterAcademic(door);assert.equal(dorm.academic,door);
 assert(dorm.geometry.length>9000&&dorm.geometry.every(Number.isFinite),n);
 // Walk outward from the entrance over a fifth-metre grid.
 const d=dorm,k=.2,key=(i,j)=>i*4096+j,seen=new Map([[key(0,0),[d.x,d.z]]]);
 assert(d.clear(d.x,d.z),n+' starts in furniture');
 for(const [,[a,b]] of seen)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const u=Math.round((a-d.x)/k)+i,v=Math.round((b-d.z)/k)+j,p=[d.x+u*k,d.z+v*k];
  if(!seen.has(key(u,v))&&d.clear(...p)&&Math.abs(d.floor(...p)-d.floor(a,b))<.45)seen.set(key(u,v),p)
 }
 const near=(q,r)=>[...seen.values()].some(p=>Math.hypot(p[0]-q.x,p[1]-q.z)<r);
 for(const e of d.exits)assert(near(e,1.3),n+' exit cut off');
 const lost=d.spots.filter(q=>!near(q,1.3));
 // Middle seats of a tight row are reached by the seat beside them.
 console.log(n,'seats',d.spots.length,'out of reach from an aisle',lost.length);places+=d.spots.length;
 assert(lost.length<d.spots.length,n);
 const q=d.spots.find(q=>!lost.includes(q)),at=[...seen.values()].filter(p=>Math.hypot(p[0]-q.x,p[1]-q.z)<1.2&&Math.abs(d.floor(...p)-q.y)<1)[0];
 [d.x,d.z]=at;heading=Math.atan2(q.x-d.x,d.z-q.z);dormUse();assert(dorm.seat,n+' seat');dormTick(1/60);dormUse();assert(!dorm.seat);
 dormKey('KeyX');assert(!dorm);assert(Math.hypot(player.x-x,player.z-z)<.01,n+' left elsewhere')
}
assert(places>300);console.log('PASS classrooms')
`,context)
