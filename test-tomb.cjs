// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
fallback();special();applyCampus(campusPack);rebuildTerrain(240);refineGround();prepareSteps();
setupCollegeGates();fitPhelps();indexPassages();indexBuildings();setEntrances();
const obj=buildings.find(o=>o.name==='Skull and Bones Tomb');
building(obj);setEntrances();play();
const door=entrances.find(d=>d.id==='Skull and Bones');assert(door);
for(const b of batches.values())assert(b.a.view().every(Number.isFinite));
console.log('Floor',tomb.y,'street',ground(...tomb.at(0,-1.4)));
for(let u=-7;u<=7;u+=.5)for(let d=5;d<21;d+=.5){
 const p=tomb.at(u,d);assert(inside(p,obj.p));assert(bareGround(...p)<tomb.y)
}
let results=[];$('places').replaceChildren=()=>{results=[]};$('places').append=b=>results.push(b);
map();$('findPlace').oninput({target:{value:'Skull and Bones'}});assert.equal(results.length,1);results[0].onclick();
const depth=()=>cryptLocal(player.x,player.z)[1];
assert.equal(nearestThreshold(),door);assert(!door.open);
let heard=[];const sound=cryptSound;cryptSound=k=>{heard.push(k)};
function walk(key,n){
 keys=key?{[key]:true}:{};
 for(let i=0;i<n;i++){
  time+=1/30;tick(1/30);assert(cam.every(Number.isFinite));
  if(haunt.age<1){basis();batch=[];drawHaunt();assert(batch.length&&batch.every(Number.isFinite))}
 }
 keys={}
}
walk('KeyW',60);assert(depth()<0);onkeydown({code:'KeyF'});walk('',19);
assert(door.open);walk('KeyW',245);console.log(depth(),haunt.stage);
assert(depth()>17&&depth()<18);assert.equal(haunt.stage,2);assert(cryptRoom());
walk('KeyS',272);assert(depth()<0);assert.deepEqual(heard.filter(k=>k>0&&k<4),[1,2,3]);assert(!cryptRoom());
// J opens and closes the challenge board.
visitTomb();onkeydown({code:'KeyJ'});assert.equal(menu,'quests');onkeydown({code:'KeyJ'});assert(!menu);assert(typeof toggleHaunt==="undefined");heard=[];
walk('KeyW',286);assert(cryptRoom());assert(heard.includes(1));
walk('KeyS',314);assert(!cryptRoom());assert.deepEqual(heard.filter(k=>k>0&&k<4),[1,2,3]);console.log('PASS round trip, all three scares, repeat visit and map');
// Sight, sound, timing and replay checks.
visitTomb();
const face=(x,d)=>{
 const [a,b]=tomb.at(x,d);heading=Math.atan2(a-player.x,player.z-b);look=0
};
const put=(u,d)=>{[player.x,player.z]=tomb.at(u,d)};
const waitHere=n=>{for(let i=0;i<n;i++){time+=1/30;hauntTick(1/30)}};
put(0,5.7);face(0,20);waitHere(1);
const w=haunt.watch;assert(w);
face(w.u,w.d);const initialDepth=w.d;waitHere(13);assert.equal(w.d,initialDepth);
face(0,-1);waitHere(16);assert(w.d<initialDepth);
face(w.u,w.d);waitHere(65);assert.equal(haunt.watch,null);
put(0,9.1);face(0,20);look=.23;waitHere(100);
assert.equal(haunt.stage,2);waitHere(21);assert(haunt.black>.96);
const full=()=>{basis();batch=[];drawHaunt();assert(batch.every(Number.isFinite));return batch.length};
const ritual=full();assert(ritual>200000);
onkeydown({code:"KeyJ"});onkeydown({code:"KeyJ"});assert(!menu&&haunt.black>.96&&haunt.stage===2);
put(0,-2);waitHere(1);
for(let i=0;i<5;i++){
 put(0,.4);face(0,20);waitHere(1);
 for(let j=0;j<100;j++){put(0,.4+j*.174);waitHere(1)}
 assert.equal(haunt.stage,2);
 for(let j=0;j<100;j++){put(0,17.64-j*.174);waitHere(1)}
 assert.equal(haunt.stage,3);put(0,-2);waitHere(1);assert(!haunt.inside&&!haunt.watch&&haunt.stage===0)
}
console.log('PASS gaze freeze, stalking, altar, group geometry, shortcut removal, sprint and replay');
`,{...context,TextEncoder})
