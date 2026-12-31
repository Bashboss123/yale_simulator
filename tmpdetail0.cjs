// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
const oldMesh=mesh;
mesh=(a,dynamic)=>{assert(a.length%27===0&&a.every(Number.isFinite));return oldMesh(a,dynamic)};
start();play();choose(0);
assert(campusActive);
assert.equal(entrances.length,63);for(const id of ['Grove Street Cemetery gate','Sterling York Street','Commons','Woolsey Hall','Rotunda west','Rotunda east'])assert(entrances.some(d=>d.id===id));
assert.deepEqual(entrances.filter(d=>d.open||d.angle!==0).map(d=>d.id),['Noah Porter Gate']);
const counts={},rows=[];
for(const b of buildings.filter(o=>o.campus)){
 const f=b.fabric;assert(f&&f.detail&&((f.id>=25&&f.id<=32)||(f.id>=36&&f.id<=39))&&materialNames[f.id]);
 counts[f.detail]=(counts[f.detail]||0)+1;
 if(f.detail==='Neighborhood'){
  assert(Number.isInteger(f.addedTriangles)&&f.addedTriangles>0,'No mesh on record '+b.mapRecord);
  assert(!b.name||f.namedFinish,'Missing study '+b.mapRecord);
 }
 // Davenport's alley ranges and the Watson Center's parts are cut from one block on the map, so they have no record of their own.
 if(b.mapRecord)rows.push([b.name||'',f.detail,f.detail==='Landmark'||f.detail==='Steeple'?'Custom':materialNames[f.id],f.namedFinish||f.pass||'',f.addedTriangles||''])
}
console.log('COUNTS',counts);assert.equal(counts.Residential,39);assert.equal(buildings.find(b=>b.name==='Weir Hall').fabric.detail,'Residential');assert.equal(counts.Neighborhood,2194);
assert.equal(rows.length+1,campusPack.yale.buildings.length);
console.log('COVERAGE',counts);
// Battell Chapel and Lanman-Wright have models of their own.
assert.equal(counts['Old Campus'],12);assert(battell&&wright);assert.equal(counts['Science Hill'],buildings.filter(b=>b.fabric?.detail==='Science Hill'&&hillStudies.has(b.name)).length);
assert(counts['Science Hill']>11);
for(const name of ['Pauli Murray College','Benjamin Franklin College']){
 const b=buildings.find(o=>o.name===name);assert.equal(b.fabric.id,36);assert.equal(collegeMaterial(b,b.p,0),36)
}
const ledger=campusPack.yale.buildings.map((b,i)=>{
 const row=b.n==='Harkness Tower'?['Harkness Tower','Landmark','Custom','Carillon','']:rows.shift();
 // Silliman's two limestone ranges on Wall Street and Grove Street carry no name on the map, and neither does 17 Hillhouse Avenue.
 assert(row[0]===(b.n||'')||!b.n&&['Silliman College','17 Hillhouse Avenue'].includes(row[0]),row[0]);
 return [i+1,...row.slice(0,3),b.h,...row.slice(3)]
});
assert.equal(rows.length,0);
writeLedger(ledger);
console.log('SCENE',parts.reduce((n,m)=>n+m.n/3,0),'static triangles');
for(const d of entrances.filter(d=>!d.fixed&&!d.push).filter((_,i)=>i%3===0)){
 const {x,z,dx,dz}=d;
 assert(doorBlocks(x,z),d.id);
 if(d.kind==='rotor'){
  for(const side of [1,-1]){
   [player.x,player.z]=hewittXY(10.7+side*3.15,0);keys={};useThreshold();assert(bkRide);
   for(let i=0;i<126;i++)tick(1/60);
   assert(!bkRide&&(bkLocal()[0]-10.7)*side< -3)
  }
  continue
 }
 for(const side of [1,-1]){
  const offset=side===1?1.65:d.w+.72;
  inBass=side<0&&d.id.startsWith("Bass ");
  player.x=x-side*dx*offset;player.z=z-side*dz*offset;heading=Math.atan2(side*dx,-side*dz);
  assert.equal(nearestThreshold(),d,d.id+' approach');
  keys={KeyW:true};
  for(let i=0;i<95;i++)tick(1/60);
  keys={};const u=()=>side*((player.x-x)*dx+(player.z-z)*dz);
  assert(u()<0&&u()>-1,d.id+' closed '+u());
  if(side===1)onkeydown({code:'KeyF'});else $('useDoor').onclick();
  assert(d.open,d.id+' key');
  for(let i=0;i<32;i++)tick(1/60);
  assert.equal(Math.abs(d.angle),PI/2);assert(!doorBlocks(x,z));
  keys={KeyW:true};for(let i=0;i<(d.w>3?104:93);i++)tick(1/60);keys={};
  // The porch's stair rails stand 2.8 m straight ahead of two of the rotunda's doors.
  assert(u()>(side<0&&/^Rotunda (Grove|College) /.test(d.id)?2.7:2.85),d.id+' entered '+u());
  assert.equal(nearestThreshold(),d,d.id+' return');
  onkeydown({code:'KeyF'});for(let i=0;i<35;i++)tick(1/60);
  assert(!d.open&&d.angle===0,d.id+' close');
 }
 console.log('Verified',d.id)
}
console.log('PASS all closed, blocked, open, traversed and reclosed');
`,{...context,TextEncoder,writeLedger(ledger){
 const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';
 fs.writeFileSync('building-coverage.csv','Map record,Building,Detail pass,Base material,Height (m),Facade addition,Added facade triangles\n'+ledger.map(row=>row.map(quote).join(',')).join('\n')+'\n');
}})
