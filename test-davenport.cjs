// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
fallback();special();applyCampus(campusPack);rebuildTerrain(240);refineGround();prepareSteps();
setupCollegeGates();fitPhelps();indexPassages();indexBuildings();setEntrances();
const dc=collegeTunnels.filter(g=>g.index===4);
assert.equal(dc.length,4);
const front=dc.find(g=>!g.inner&&!g.rear),arch=dc.find(g=>g.colonnade),rear=dc.find(g=>g.rear);
assert(arch.w>3&&rear&&front);
for(const g of [front,arch,rear]){
 const d=entrances.find(d=>d.id==='court '+collegeTunnels.indexOf(g));
 assert(!d.open&&doorBlocks(d.x,d.z));
 d.open=true;d.angle=PI/2;
}
for(let t of [arch.lo-.73,arch.hi+.73])for(let s of [-1,1]){
 assert(heightAt(...arch.pos(t,s*2.95)));
 assert.equal(heightAt(...arch.pos(t,s*2.1)),0)
}
function trace(a,b){
 const n=Math.ceil(dist(a,b)*12);
 for(let j=0;j<=n;j++){
  const p=a.map((v,i)=>v+(b[i]-v)*j/n);
  assert(!heightAt(...p)&&!doorBlocks(...p,.25),'Blocked at '+dcLocal(...p))
 }
}
const routeDC=[front.p,front.end,arch.front,arch.end,dcWorld(-92.1,-1.4),dcWorld(-112.5,-21.7),rear.end,rear.p];
for(let i=1;i<routeDC.length;i++)trace(routeDC[i-1],routeDC[i]);
for(let pack of [true,false])for(const [bike,fly,pose] of [[false,false,null],[true,false,null],[true,false,{motor:true}],[false,true,null],[false,false,{mount:.5,crouch:.3}]]){
 daypack=pack;batch=[];
 person(...front.p,1,2,bike,colors[0],skins[1],hairs[1],1,0,fly,pose,true);
 assert(batch.every(Number.isFinite)&&batch.length%27===0&&batch.length>18000);
 console.log(pack,bike,fly,batch.length/27)
}
console.log('PASS Davenport and avatar geometry');
`,{...context,TextEncoder})
