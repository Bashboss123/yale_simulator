// Davenport's Spitzer Library and lower level: every room can be walked to from the open
// passages, floors never jump, and the view stays with the player through each door.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
assert(dcReady,'the three doors found their passages');
assert.equal(collegeTunnels.reduce((n,g)=>n+(g.leaves?.length||0),0),3);
// Flood the level on a 15 cm grid from the foot of the stairs, then from the library door.
const flood=(u0,v0)=>{
 const S=.15,seen=new Map(),key=(i,j)=>i*4000+j,queue=[[0,0]],at=(i,j)=>[u0+i*S,v0+j*S];seen.set(key(0,0),[u0,v0]);
 while(queue.length){
  const [i,j]=queue.pop(),h=deepFloor(...at(i,j));
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const p=at(i+a,j+b),k=key(i+a,j+b);if(seen.has(k)||!deepPass(...p))continue;
   assert(Math.abs(deepFloor(...p)-h)<.21,'floor jumps near '+p.map(q=>q.toFixed(2)));seen.set(k,p);queue.push([i+a,j+b])
  }
 }
 return [...seen.values()]
};
const lower=flood(-85.5,-1.4),upper=flood(-83.2,9),roomArea=(list,r)=>list.filter(([u,v])=>u>r.u0&&u<r.u1&&v>r.v0&&v<r.v1).length*.0225;
for(const [k,r] of Object.entries(dcRooms)){
 const free=roomArea(k==='library'?upper:lower,r),size=(r.u1-r.u0)*(r.v1-r.v0);
 assert(free>size*(k==='theater'?.35:.3),k+' is open: '+free.toFixed(1)+' of '+size.toFixed(1)+' m2')
}
assert.equal(roomArea(lower,dcRooms.library),0,'the library keeps its own door');
for(const [name,u,v] of deepTours)assert(deepPass(u,v),name+' starts on open floor');
// Through each door and back with the keys, in third person.
const face=(u,v)=>{const [x,z]=dcWorld(u,v);heading=Math.atan2(x-player.x,player.z-z)};
const walkTo=(u,v,name)=>{
 let old=null,eye=null;
 for(let i=0;i<1200;i++){
  if(Math.hypot(dcLocal(player.x,player.z)[0]-u,dcLocal(player.x,player.z)[1]-v)<.3){keys={};return}
  face(u,v);keys={KeyW:true};tick(1/30);const h=dcDeep?deepHeight(player.x,player.z):ground(player.x,player.z);
  if(old!==null)assert(Math.abs(h-old)<.22,name+' floor jumps '+(h-old).toFixed(2));
  if(eye)assert(Math.hypot(cam[0]-eye[0],cam[1]-eye[1],cam[2]-eye[2])<.6,name+' view jumps at '+dcLocal(player.x,player.z).map(q=>q.toFixed(2)));
  old=h;eye=[...cam]
 }
 assert.fail(name+' stuck at '+dcLocal(player.x,player.z).map(q=>q.toFixed(2)))
};
for(const d of dcDoors){
 const s=d.out,open=s>0?d.v1+1.6:d.v0-1.6,within=s>0?d.v0-.8:d.v1+.9;
 resetMotion();first=false;[player.x,player.z]=dcWorld(d.u,open);face(d.u,within);armLength=Infinity;tick(1/30);
 assert(!dcDeep&&!inBass);walkTo(d.u,within,d.name+' in');assert(dcDeep&&inBass,d.name+' leads inside');assert.equal(bassPlace(),dcRooms[d.room].name);
 for(let i=0;i<25;i++)tick(1/30);walkTo(d.u,open,d.name+' out');assert(!dcDeep&&!inBass,d.name+' leads out again')
}
// Down the stairs and into each room, one leg after another.
const legs=(list,name)=>list.forEach(([u,v])=>walkTo(u,v,name));
resetMotion();first=true;inBass=dcDeep=true;[player.x,player.z]=dcWorld(-77.4,-1.4);
legs([[-85.5,-1.4],[-85.5,-4],[-83.2,-6],[-83.2,-11.8],[-88.9,-11.8],[-97.6,-11.8],[-99,-11]],'theater');assert.equal(deepRoom().name,'Theater');assert(Math.abs(deepFloor(...dcLocal(player.x,player.z))+2.4)<.01);
legs([[-97.6,-11.8],[-88.9,-11.8],[-85.6,-11.8],[-85.6,-16.4],[-106.1,-16.4],[-106.1,-20.6]],'studio');assert.equal(deepRoom().name,'Innovation Studio');
legs([[-106.1,-16.4],[-123.6,-16.4]],'pottery');assert.equal(deepRoom().name,'Pottery Studio');
legs([[-85.6,-16.4],[-85.6,-4],[-77,-6.2],[-74.75,-6.2],[-74.75,-13.8],[-72,-13.8]],'court');assert.equal(deepRoom().name,'Basketball Court');
legs([[-74.75,-13.8],[-74.75,-6.2],[-31,-6.2],[-31,15.6]],'the Dive');assert.equal(deepRoom().name,'The Dive');
legs([[-23.5,16],[-19.6,16.4],[-15,16.5],[-6.2,16.5],[-6.2,7.4],[-6.2,4]],'York Street');assert(!dcDeep,'back in the open passage');
assert(Math.abs(player.h)<.01);
`,{...context,TextEncoder});
console.log('Davenport library and lower level pass');
