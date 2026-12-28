// Use the shipped meshes, including the same triangle index as rooftop landing.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
fallback();special();applyCampus(campusPack);setupCollegeGates();fitPhelps();gymPlan();
indexPassages();indexBuildings();rebuildTerrain(240);refineGround();planWright();prepareSteps();
planHalls();planScience();planCourts();planHillYard();
const ysb=buildings.find(o=>courtModel(o)==='science'),klineBlock=buildings.find(o=>o.name==='Kline Biology Tower');
batches.clear();building(ysb);building(klineBlock);indexRoofPlanes();
const deck=ground(...center(ysb.p))+ysb.h;
function layer([x,z],height){
 const planes=roofCells.get(Math.floor(x/12)*65536+Math.floor(z/12));
 let count=0;
 for(const p of planes){
  const dx=x-p.x,dz=z-p.z,a=p.ax*dx+p.az*dz,b=p.bx*dx+p.bz*dz;
  if(a>0&&b>0&&a+b<1&&Math.abs(height-p.y-dx*p.gx-dz*p.gz)<.001)count++
 }
 assert.equal(count,1,'Missing or overlapping layer at '+[x,z,height])
}
// Shoot across a back wall where a one-sided block would expose the deck.
function rear(i,u,z,y){
 const f=landmarkFace(ysb.p[i],ysb.p[i+1],deck);
 const [x,,v]=f.pt(u,y,z),[X,,V]=f.pt(u,y,z+1);
 let seen=false;
 for(const {a} of batches.values()){
  const m=a.view();
  for(let j=0;j<m.length;j+=27){
   if(m[j+1]<deck-.01)continue;
   const pts=[j,j+9,j+18].map(k=>[(m[k]-x)*(V-v)-(m[k+2]-v)*(X-x),m[k+1]-deck-y,(m[k]-x)*(X-x)+(m[k+2]-v)*(V-v)]);
   if(!pts.every(q=>Math.abs(q[2])<.001))continue;
   const side=pts.map(([a,b],i)=>a*pts[(i+1)%3][1]-b*pts[(i+1)%3][0]);
   if(side.every(v=>v>0)||side.every(v=>v<0))seen=true
  }
 }
 assert(seen,'Open back at '+[i,u,z,y]);
 return [x,v]
}
layer(rear(9,19.2,-35.3,1.14),deck);
layer(rear(4,14.7,-35.7,2.31),deck);
for(let i=0;i<4;i++)for(let j=0;j<3;j++){
 const x=10+8*i,z=-31+8*j;
 rear(9,x+.32,z,3.63);
 const [u,,v]=landmarkFace(ysb.p[9],ysb.p[10],deck).pt(x+.13,0,z+2.38);
 layer([u,v],deck+3.91);
 assert(Math.abs(roofY(u,v)-deck-4.02)<.001)
}
for(let i=-14;i<=14;i++)layer(sci.at(i+.093,-.31),sci.Y+klineBlock.h);
console.log('PASS YSB mechanical and greenhouse backs, roof layers, equipment landings and Kline coping');
`,{...context,TextEncoder})
