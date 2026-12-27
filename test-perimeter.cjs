// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
fallback();special();applyCampus(campusPack);rebuildTerrain(240);refineGround();prepareSteps();
setupCollegeGates();fitPhelps();indexPassages();indexBuildings();setEntrances();
drawPerimeter();
for(const g of perimeter){
 const d=entrances.find(d=>d.id===g.name);
 assert(d&&doorBlocks(g.x,g.z,.25)!==!!g.porter);
 for(const u of [-g.left,g.right])assert(buildings.some(o=>inside(g.at(u),o.p)),g.name+' fence end');
 for(const s of [-1,1])assert(boundaryHeight(...g.at(s*(g.w+.2)))>2);
 d.angle=PI/2;d.open=true;
 for(let i=-4;i<=7;i+=.1)for(const u of [-.48,0,.48]){
  const a=g.at(u,i);
  assert(!heightAt(...a)&&!doorBlocks(...a,.25),g.name+' at '+i)
 }
 console.log('PASS',g.name)
}
const watson=buildings.find(o=>o.name==='Watson Center');
const levels=watson.p.map(p=>ground(...p));
// The 2023 survey falls about a metre and a half from Prospect Street to the back of the building.
assert(Math.max(...levels)-Math.min(...levels)<1.6);
let slope=0;
for(let x=406;x<=465;x++)for(let z=-538;z<=-462;z++){
 const h=ground(x,z);
 slope=Math.max(slope,Math.hypot(h-ground(x+1,z),h-ground(x,z+1)))
}
console.log('Watson grade',slope);assert(slope<.1);
const colleges=new Set();
for(const o of buildings.filter(b=>b.campus)){
 batches.clear();
 o.fabric=architectureProfile(o);
 if(o.name!=='Davenport College'&&!rescoBuild(o))saarinenBuild(o);
 brickDetail(o);centralDetail(o);
 for(const b of batches.values()){
  assert(b.a.view().every(Number.isFinite));
  if(b.a.length&&o.name.includes('College'))colleges.add(o.name.split(' (')[0])
 }
}
assert.equal(colleges.size,14);console.log('PASS all college detail meshes')
`,context)
