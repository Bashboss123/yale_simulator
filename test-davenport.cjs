// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
fallback();special();applyCampus(campusPack);rebuildTerrain(240);refineGround();prepareSteps();
setupCollegeGates();fitPhelps();indexPassages();indexBuildings();setEntrances();
const dc=collegeTunnels.filter(g=>g.index===4);
assert.equal(dc.length,6);
const front=dc.find(g=>!g.inner&&!g.rear),arch=dc.find(g=>g.colonnade),rear=dc.find(g=>g.rear);
assert(arch.w>3&&rear&&front);
assert(!entrances.some(d=>d.id==='court '+collegeTunnels.indexOf(arch)),'the arches stand open');
for(const g of [front,rear]){
 const d=entrances.find(d=>d.id==='court '+collegeTunnels.indexOf(g));
 assert(!d.open&&doorBlocks(d.x,d.z));
 d.open=true;d.angle=PI/2;
}
for(let t of [arch.lo-.1,arch.hi+.1]){
 for(const s of [-1.1,1.1,-3.6,3.6])assert(heightAt(...arch.pos(t,s)),'a pier at '+s);
 for(const s of dcArches)assert.equal(heightAt(...arch.pos(t,s)),0)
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
// The side alley from every way in, up and down its steps without a leap.
const sideGate=dc.find(g=>g.meets),gateway=entrances.find(d=>d.id==='court '+collegeTunnels.indexOf(sideGate));
assert(!gateway.open&&doorBlocks(gateway.x,gateway.z));gateway.open=true;gateway.angle=PI/2;
const bend=c=>[0,.2,.4,.6,.8,1].map(t=>curvePoint(c,t,0));
for(const way of [
 [[-57.65,-11],...bend(dcCurves[0]),[-53,-17.6],[-53,-21.2],[-16.8,-21.2],[-13.6,-21.2],[-13.6,-11]],
 [[-48.25,-11],...bend(dcCurves[1]),[-53,-17.6],[-53,-21.2],[-78,-21.2],[-83.4,-21.1],[-92,-21.5]],
 [[-83.4,-36],[-83.4,-21.1],[-92,-21.5]]
]){
 const p=way.map(q=>dcWorld(...q));let last=ground(...p[0]);
 for(let i=1;i<p.length;i++){
  trace(p[i-1],p[i]);
  const n=Math.ceil(dist(p[i-1],p[i])*12);
  for(let j=1;j<=n;j++){const h=ground(...p[i-1].map((a,k)=>a+(p[i][k]-a)*j/n));assert(Math.abs(h-last)<.21,'Step of '+(h-last).toFixed(2)+' near '+dcLocal(...p[i]));last=h}
 }
}
assert(ground(...dcWorld(-53,-21))>ground(...dcWorld(-53,-12))+2.4,'the terrace stands a story above the court');
for(const [u,v] of [[-53,-16.38],[-60,-18.75],[-48,-18.75],...dcCurves.flatMap(c=>[-1,1].map(q=>curvePoint(c,.5,q*(dcCurveHalf+.12))))])assert(heightAt(...dcWorld(u,v)),'a railing at '+[u,v]);

for(let pack of [true,false])for(const [bike,fly,pose] of [[false,false,null],[true,false,null],[true,false,{motor:true}],[false,true,null],[false,false,{mount:.5,crouch:.3}]]){
 daypack=pack;batch=[];
 person(...front.p,1,2,bike,colors[0],skins[1],hairs[1],1,0,fly,pose,true);
 assert(batch.every(Number.isFinite)&&batch.length%27===0&&batch.length>18000);
 console.log(pack,bike,fly,batch.length/27)
}
console.log('PASS Davenport and avatar geometry');
`,{...context,TextEncoder})
