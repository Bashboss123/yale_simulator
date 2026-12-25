// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
fallback();special();applyCampus(campusPack);rebuildTerrain(240);refineGround();prepareSteps();
setupCollegeGates();fitPhelps();indexPassages();indexBuildings();setEntrances();
const obj=buildings.find(o=>o.name==='Skull and Bones Tomb');
building(obj);setEntrances();play();
planHalls();buildStreetscape();drawHewitt();buildWalks();
console.log('paths',pathNodes.length,'seats',seats.length,'props',lowProps.length);
for(let k of ['x','z'])console.log(k, Math.min(...pathNodes.map(n=>n[k])),Math.max(...pathNodes.map(n=>n[k])));
assert(roamers.length===3);
function advance(input,n){keys=input;while(n--){time+=1/30;tick(1/30);assert(cam.every(Number.isFinite))}keys={}}
const use=()=>onkeydown({code:'KeyF'});
let b=seats.find(b=>!heightAt(b.x+b.s*1.1,b.z-b.c*1.1)&&!heightAt(b.x,b.z));
function bench(){visitSpot([b.x+b.s*1.1,b.z-b.c*1.1],[b.x,b.z],'bench')}
bench();use();assert(resting);advance({},5);basis();batch=[];actors();assert(batch.every(Number.isFinite));use();assert(!resting);
bench();advance({Space:true,KeyW:true},14);advance({},12);console.log('jump',player.h,b.h);assert(perched);advance({KeyW:true},26);assert(!perched);
for(let v of roamers){
 v.pause=5;visitSpot([v.x+2.65,v.z],[v.x,v.z],v.name);advance({},2);basis();batch=[];drawVisitors();assert(batch.length&&batch.every(Number.isFinite));
 if(!v.i){advance({KeyW:true},12);console.log(nearbyAction());use();assert(petTimer>0);advance({},15);batch=[];actors();assert(batch.every(Number.isFinite))}
}
womanAvatar=true;batch=[];actors();assert(batch.every(Number.isFinite));
visitTomb();[player.x,player.z]=tomb.at(4.85,19.61);use();use();assert(below);
advance({KeyW:true},456);console.log(vaultLocal(player.x,player.z),vaultState.stage);assert(vaultState.stage>=2);
batch=[];buildArchive();assert(batch.length&&batch.every(Number.isFinite));advance({KeyS:true},460);use();assert(!below);
console.log('PASS campus interactions')
`,{...context,TextEncoder})
