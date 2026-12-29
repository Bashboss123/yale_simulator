// Match the same diagonal that build() uses for the visible ground mesh.
// Sample the relief once per lattice point on rebuild, including after a layer switch.
let heightLattice=null,gridStep=15;
function rebuildTerrain(count){
 gridStep=N/count;
 const stride=count+1,h=new Float32Array(stride*stride);
 for(let j=0;j<=count;j++)for(let i=0;i<=count;i++)
  h[j*stride+i]=sampleRelief(i*gridStep-R,j*gridStep-R);
 heightLattice={count,h,stride}
}
function bareGround(x,z){
 if(onHill(x,z))return hillGround(x,z);
 if(detailed(x,z))return detailedGround(x,z);
 if(!heightLattice)return sampleRelief(x,z);
 const {stride,h,count}=heightLattice;
 const fx=clamp((x+R)/gridStep,0,count),fz=clamp((z+R)/gridStep,0,count);
 const i=Math.min(count-1,Math.floor(fx)),j=Math.min(count-1,Math.floor(fz));
 const u=fx-i,v=fz-j,k=j*stride+i;
 return h[k]*(1-Math.max(u,v))+h[k+stride+1]*Math.min(u,v)+
        (u>=v?h[k+1]*(u-v):h[k+stride]*(v-u))
}
function buildingPad(footprint){
 // Include samples along long walls so small decorative notches don't set the elevation.
 const samples=[];let foot=Infinity;
 for(let i=0;i<footprint.length;i++){
  const a=footprint[i],b=footprint[(i+1)%footprint.length],steps=Math.max(1,Math.ceil(dist(a,b)/9));
  for(let k=0;k<steps;k++){
   // A raised or sunken court beside a wall leaves the building's own floors where they are.
   const x=a[0]+(b[0]-a[0])*k/steps,z=a[1]+(b[1]-a[1])*k/steps,y=ground(x,z);samples.push(y-courtRise(x,z));foot=Math.min(foot,y)
  }
 }
 samples.sort((a,b)=>a-b);
 const mid=samples.length>>1;
 return {pad:(samples[mid]+samples[(samples.length-1)>>1])*.5,base:Math.min(samples[0],foot)-.65,high:samples[Math.min(samples.length-1,Math.floor(samples.length*.95))]}
}
// Floor and roof height of a building. On a slope the ground floor of a
// neighborhood building stands at the uphill side, so no wall sinks into the
// hill. The roof keeps its mapped height unless that would leave the uphill
// side with less than two storeys.
const pads=new WeakMap();
function buildingLevels(o){
 let l=pads.get(o);if(l)return l;
 const {pad,base,high}=buildingPad(o.p);l={y:pad,top:pad+o.h,base};
 if(o.campus&&!shopRecords.has(o.mapRecord)&&!keptPads(o)){
  if(o.min){
   const c=center(o.p),host=buildings.find(b=>b.campus&&!b.min&&b!==o&&inside(c,b.p));
   if(host){const h=buildingLevels(host),lift=h.top-buildingPad(host.p).pad-host.h;l.y+=lift;l.top+=lift}
  }else if(high-pad>.15){
   const rise=high-pad;l.y=high;l.top=high+Math.max(o.h-rise,Math.min(o.h,6.6))
  }
 }
 pads.set(o,l);return l
}
// These have doors and details drawn at the level of their own entrance.
const keptPads=o=>residentialPlans.has(o.name)||oldCampusNames.has(o.name)||hillStudies.has(o.name)||civicPlans.has(o.name)||!!medicalStyle(o);
// One stretch of wall. Rows of windows start above the ground on the uphill
// side and carry on below the entrance level on the downhill side.
function slopeWall(a,b,start,top,low,skin,blank,col,bays,rows,o){
 const step=(top-start)/rows,at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],parts=[];
 // Read the ground just outside the wall. Indoors it lies at the building's own level.
 const l0=dist(a,b)||1,nx=.6*(b[1]-a[1])/l0,nz=.6*(a[0]-b[0])/l0,home=p=>inside(p,o.p)&&!(o.holes||[]).some(h=>inside(p,h));
 const soil=t=>{const [x,z]=at(t),p=[x+nx,z+nz],q=[x-nx,z-nz];if(!o)return ground(x,z);const i=home(p),j=home(q);return i===j?ground(x,z):ground(...(i?q:p))};
 let n=0;
 while(n<bays){
  let m=n,first=null;
  while(m<bays){
   const g=Math.max(soil((m+.02)/bays),soil((m+.5)/bays),soil((m+.98)/bays));
   const k=clamp(Math.ceil((g-start-.35)/step),Math.min(0,Math.ceil((low-start)/step)),rows);
   if(first===null)first=k;else if(k!==first)break;
   m++
  }
  parts.push([n,m,first]);n=m
 }
 for(const [i,j,k] of parts){
  const v=at(i/bays),w=at(j/bays),y=start+k*step,l=dist(v,w);
  if(y>low)wall(v,w,low,y,blank,col,Math.max(1,l/3.65),(y-low)/4.15);
  if(k<rows){
   wall(v,w,y,top,skin,col,j-i,rows-k);
   // The side that faces away from the building gets the modeled window parts.
   if(o){const m=center([v,w]),p=home([m[0]+nx,m[1]+nz]),q=home([m[0]-nx,m[1]-nz]);if(p!==q)fitFaces.push([v,w,y,top,skin,col,j-i,rows-k,p?1:-1,k])}
  }
 }
}
// A denser patch covers the sampled district. Its boundary shares the
// coarse triangles' edge interpolation, so there are no cracks.
let detailGrid=null;
function detailed(x,z){return onHill(x,z)||detailGrid&&x>=-150&&x<300&&z>=-285&&z<180}
function refineGround(){
 detailGrid=null;planHill();
 if(!flatCampus||rawRelief||!campusActive)return;
 const h=new Float32Array(91*94);
 for(let i=0;i<=90;i++)for(let j=0;j<=93;j++){
  const x=-150+5*i,z=-285+5*j;
  h[i+91*j]=(i&&j&&i<90&&j<93)?sampleRelief(x,z):ground(x,z)
 }
 detailGrid=h
}
function detailedGround(x,z){
 const a=(x+150)/5,b=(z+285)/5,u=a%1,v=b%1,k=Math.floor(a)+91*Math.floor(b),h=detailGrid;
 return h[k]*(1-Math.max(u,v))+h[k+92]*Math.min(u,v)+(u>=v?h[k+1]*(u-v):h[k+91]*(v-u))
}
