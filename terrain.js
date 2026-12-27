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
 const samples=[];
 for(let i=0;i<footprint.length;i++){
  const a=footprint[i],b=footprint[(i+1)%footprint.length],steps=Math.max(1,Math.ceil(dist(a,b)/9));
  for(let k=0;k<steps;k++)samples.push(ground(a[0]+(b[0]-a[0])*k/steps,a[1]+(b[1]-a[1])*k/steps))
 }
 samples.sort((a,b)=>a-b);
 const mid=samples.length>>1;
 return {pad:(samples[mid]+samples[(samples.length-1)>>1])*.5,base:samples[0]-.65}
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
