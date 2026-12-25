// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
fallback();special();applyCampus(campusPack);rebuildTerrain(240);refineGround();prepareSteps();
setupCollegeGates();fitPhelps();indexPassages();indexBuildings();
for(const o of buildings.filter(b=>b.name==='William L. Harkness Hall'||b.name==='Sterling Memorial Library')){
 batches.clear();building(o);assert.equal(o.fabric.detail,'Landmark');
 let n=0;for(const {a} of batches.values()){assert(a.view().every(Number.isFinite));n+=a.length/27}
 console.log(o.name,o.h,n);assert(n>500)
}
assert.equal(leadedGlass().length,512*512*4);
assert.equal(sterlingInscription().length,512*512*4);
const upper=flights.find(f=>f.id===802073122);
for(const s of [-1,1]){
 assert(sterlingWallAt(...upper.at(4,s*8.19)));
 for(let u=0;u<upper.length;u+=.25)assert(!heightAt(...upper.at(u,s*2.24)))
}
let results=[];$('places').replaceChildren=()=>{results=[]};$('places').append=b=>results.push(b);
map();$('findPlace').oninput({target:{value:'WLH'}});assert.equal(results.length,1);results[0].onclick();
assert(!heightAt(player.x,player.z));console.log('WLH lawn',player.x,player.z);
`,{...context,TextEncoder})
