// People, curved cars and motorcycles, life on the lawns and standing grass.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);tick(.02);weather=0;campusSky={...campusSky,night:0};
const gathered=f=>{batch=[];f();const v=batch;batch=[];return v};
// Every number is finite, corners carry a unit normal, and sizes make sense.
function sound(v,name){
 let low=[1e9,1e9,1e9],high=[-1e9,-1e9,-1e9],round=0;
 assert(v.length&&v.length%27===0,name);
 for(let i=0;i<v.length;i+=9){
  for(let k=0;k<9;k++)assert(Number.isFinite(v[i+k]),name+' has a broken corner');
  if(rounded(v[i+5])){round++;assert(Math.abs(Math.hypot(v[i+6],v[i+7],v[i+8])-1)<.01,name+' normal')}
  for(let k=0;k<3;k++){low[k]=Math.min(low[k],v[i+k]);high[k]=Math.max(high[k],v[i+k])}
 }
 return {size:high.map((q,k)=>q-low[k]),low,round:round/(v.length/9),n:v.length/9}
}
// People: the right height at every distance, cheaper from far away, seldom alike.
const X=24,Z=246,G=ground(X,Z),kinds=new Set();let person3=[];
for(const far of [4,15,60]){
 cam=[X+far,G+1.6,Z];
 const q=sound(gathered(()=>person(X,Z,.4,1,false,colors[1],skins[2],hairs[1],1)),'person at '+far+' m');
 assert(q.size[1]>1.65&&q.size[1]<2.1&&q.size[0]<1.3&&Math.abs(q.low[1]-G)<.12,'height '+q.size);person3.push(q.n)
}
assert(person3[0]>2*person3[1]&&person3[1]>person3[2]);
for(let n=0;n<60;n++){const l=lifeLook(n),d=dressed(...l,n%2);kinds.add([d.cut,d.top,d.legs,d.shoes,l[0]].join())}
assert(kinds.size>34,'only '+kinds.size+' outfits');
// Up close, everybody has the detail of the main character, and the same build.
{
 cam=[X+3,G+1.6,Z];const size=f=>{closePeople=finePeople=0;return sound(gathered(f),'model')},hero=size(()=>person(X,Z,.4,0,false,colors[0],skins[0],hairs[0],0,0,false,null,true));
 for(let n=0;n<40;n++){const l=lifeLook(n),q=size(()=>person(X,Z,.4,0,false,...l,0,0,false,{easy:true,woman:n%2}));assert(q.n>.62*hero.n&&q.n<2.2*hero.n,'detail '+q.n+' beside '+hero.n);assert(q.size[1]>.91*hero.size[1]&&q.size[1]<1.15*hero.size[1],'build '+q.size[1])}
 // The player's own model never changes with the crowd's.
 assert.equal(hero.n,24612)
}
cam=[X+3,G+1.6,Z];
for(const pose of [{sit:.45},{ground:'cross'},{ground:true},{motor:true},{easy:true,gaze:.9,talk:true,smile:true},{easy:true,look:ypdLook},{easy:true,woman:2,look:leaderLooks[1].look}])
 for(const woman of [0,1])sound(gathered(()=>person(X,Z,1,2,!!pose.motor,colors[0],skins[0],hairs[0],0,0,false,{woman,...pose})),JSON.stringify(pose).slice(0,40));
for(const f of [()=>drawDan(X,Z,0,1,1),()=>drawLeader(X,Z,0,1,1,true),()=>drawLeader(X,Z,0,1,0,false)])sound(gathered(f),'visitor');
console.log('people',person3.join(' > '),'corners,',kinds.size,'of 60 outfits differ');
// Cars: a curved body for each model, cheaper with distance, on the ground.
const seen=new Map();for(const c of fleet)if(!seen.has(carStyle(c).name))seen.set(carStyle(c).name,c);
assert(seen.size>=6);
for(const [name,c] of seen){
 const n=[8,50,110].map(d=>{const q=sound(gathered(()=>drawCarBody({...c,x:X,z:Z,a:0,door:0},d)),name);assert(q.size[0]>1.5&&q.size[0]<2.6&&q.size[2]>2.8&&q.size[2]<6.6&&q.size[1]<2.7,name+' '+q.size);return q.n});
 assert(n[0]>1.8*n[1]&&n[1]>1.3*n[2],name+' '+n)
}
for(const near of [true,false]){const q=sound(gathered(()=>bikeBody((r,h,f)=>[X+r,G+h,Z-f],paintwork[0],near)),'motorcycle');assert(q.size[2]>1.9&&q.size[2]<2.4&&q.size[1]<1.4)}
console.log('cars',[...seen.keys()].join(', '));
// Scenes around campus: all kinds, in the open, moving, and gone in the rain.
while(lifeQueue.length)lifeQueue.shift()();
const tally={};for(const q of lifeScenes)tally[q.kind]=(tally[q.kind]||0)+1;
for(const k of ['chat','picnic','read','laptop','lie','disc','photo','jog','dog','tour'])assert(tally[k],k);
let total=0;
for(const q of lifeScenes){
 if(!q.route)assert(!heightAt(q.x,q.z),q.kind+' stands in a building');
 const looks=new Set();
 for(const t of [.4,3,4.1,61,200]){
  lifePeople.length=0;cam=[0,1e4,0];const v=gathered(()=>(lifeGroup={},lifeDraw)[q.kind]({...q,reach:1e9},t));sound(v,q.kind);looks.add(v.reduce((a,b,i)=>(a*31+b*(i%7+1))%1e9,0));
  assert(lifePeople.length);for(const p of lifePeople)assert(!heightAt(p.x,p.z),q.kind+' at '+t+' s walks through a wall');if(t===3)total+=lifePeople.length
 }
 assert(looks.size>1,q.kind+' stands still')
}
const one=lifeScenes.find(q=>q.kind==='chat');player.x=one.x;player.z=one.z+3;cam=[one.x,ground(one.x,one.z)+1.7,one.z+4];dir=[0,0,-1];
assert(gathered(drawLife).length>9000);const q0=lifePeople[0],p0={x:q0.x+.1,z:q0.z,h:0};makeWay(p0);assert(Math.hypot(p0.x-q0.x,p0.z-q0.z)>.4,'walks through people');
weather=2;assert.equal(gathered(drawLife).length,0);weather=0;
console.log('scenes',JSON.stringify(tally),total,'people');
// Grass: rooted at ground level on open lawn, none on terraces or indoors.
const square=new Float32Array(turfFloats);
// The Bladderball pitch is mown, so look beside it.
let tx=X;while(onPitch(tx,Z,14))tx+=turfCell;
sowTurf(Math.floor(tx/turfCell),Math.floor(Z/turfCell),square);let tall=0,lawn=0;
for(let i=0;i<square.length;i+=9){const x=square[i],z=square[i+2];if(onPitch(x,z,.6)){assert(!(square[i+3]>0),'grass on the pitch');continue}lawn++;if(square[i+3]>0){tall++;assert(Math.abs(square[i+1]-ground(x,z))<.02&&square[i+3]<.16)}}
assert(lawn>200&&tall>.4*lawn,tall+' of '+lawn);
const again=new Float32Array(turfFloats);sowTurf(Math.floor(tx/turfCell),Math.floor(Z/turfCell),again);assert.deepEqual([...again.slice(0,90)],[...square.slice(0,90)]);
const [sx,sz]=steep.at(0,5);sowTurf(Math.floor(sx/turfCell),Math.floor(sz/turfCell),square);
let indoors=0;for(let i=0;i<square.length;i+=54)if(square[i+3+18]>0&&(heightAt(square[i],square[i+2])||pavedAt(square[i],square[i+2])||sciPass(square[i],square[i+2])))indoors++;assert.equal(indoors,0);
assert(sciPass(sx,sz));const rug=lifeScenes.find(q=>q.kind==='picnic');assert(pavedAt(rug.x+1.2,rug.z-1.2)&&!pavedAt(rug.x+3,rug.z));
console.log('PASS people, cars, scenes and grass')
`,{...context,TextEncoder})
