// Prospect Walk and Canal Street. The mapped colleges are single-height
// polygons. Reconstruct their towers on the projecting wings, preserving
// the surveyed passages. Heights other than Bass Tower are estimates.
function northDetail(o){
 const pm=o.name==='Pauli Murray College';
 if((!pm&&o.name!=='Benjamin Franklin College')||o.min||o.h<12||!o.holes?.length)return;
 const y=buildingPad(o.p).pad,stone=[.91,.85,.74],bronze=[.26,.21,.15];
 const [x,z]=pm?campusXY(345,-673.3):campusXY(363.7,-532.6);
 if(!inside([x,z],o.p)||o.holes.some(p=>inside([x,z],p)))return;
 const angle=.185,w=pm?11.4:10.7,top=pm?53.7:31.2;
 group(x,z);
 const plan=boxPath(x,z,w,w,angle).reverse();
 solid(plan,y+o.h-.45,y+top,40,white,5);
 for(let i=0;i<4;i++){
  const f=landmarkFace(plan[i],plan[(i+1)%4],y);
  // Limestone belt courses, narrow paired windows and a recessed belfry.
  const stages=pm?4:1;
  for(let k=0;k<stages;k++){
   const low=19.9+k*6.1;
   for(const side of [-1,1]){
    const u=w/2+side*w*.18;
    f.block(u,low,2.34,3.84,-.02,.16,stone);
    for(const s of [-1,1])f.face(u+s*.53,low+.17,.91,3.47,.158,18);
    f.block(u,low+2.54,2.18,.12,.15,.08,stone);
    f.block(u,low-.09,2.66,.2,-.01,.41,stone)
   }
   f.band(low+4.63,.19,.22,sand)
  }
  const base=pm?44.7:25.1;
  f.band(base-.55,.41,.59,stone);
  for(let j=-1;j<=1;j++){
   const u=w/2+j*2.1;
   f.lancet(u,base+.35,1.61,top-base-1.35,.18,pm?21:18,.2);
   if(pm)for(let m=0;m<12;m++)f.block(u,base+.58+m*.49,1.64,.13,.2,.15,charcoal);
   else f.face(u,base+.34,.115,3.79,.27,13,stone)
  }
  f.band(top-.74,.28,.34,sand);
  f.band(top-.39,.4,.58,stone);
  for(let j=1;j<5;j++)f.block(j*w/5,top,1.19,.82,-.43,.71,stone);
  // Clustered corner shafts ending in a taller pinnacle on Murray.
  for(const u of [.45,w-.45]){
   f.block(u,16,1.04,top-15.1,-.24,.79,white,40);
   f.block(u,16,.32,top-15.1,.49,.23,stone);
   for(const h of [base-.53,top-.4,top+.73])f.block(u,h,1.38,.29,-.39,1.26,stone)
  }
  f.finial(.18,top+1.02,-.16,1.43,pm?3.1:1.6)
 }
 // Hall windows on the inner long walls. Keep all projections above
 // the door heads and avoid the neighboring tunnel arches.
 for(const [court,edge] of pm?[[2,14],[3,1],[4,1]]:[[0,3],[1,2],[2,2],[3,11]]){
  const ring=o.holes[court];if(!ring?.[edge])continue;
  let a=ring[edge],b=ring[(edge+1)%ring.length];
  if(ring.reduce((area,v,i)=>{const n=ring[(i+1)%ring.length];return area+v[0]*n[1]-v[1]*n[0]},0)<0)[a,b]=[b,a];
  const f=landmarkFace(a,b,y),L=f.len;
  group(...center([a,b]));
  for(const j of [-1,0,1]){
   const u=L/2+4.22*j,[X,,Z]=f.pt(u,0,.9);
   if(!inside([X,Z],ring)||collegeTunnels.some(g=>Math.min(dist([X,Z],g.front),dist([X,Z],g.end))<5))continue;
   const base=5.05,H=pm?6.85:6.1;
   f.block(u,base,3.77,H+.57,-.02,.72,white,40);
   f.block(u,base-.19,3.96,.28,-.01,.92,stone);
   f.block(u,base+H+.53,4,.21,-.01,.95,stone);
   for(const s of [-1,1])f.block(u+s*1.78,base,.23,H+.52,.69,.16,stone);
   if(pm){
    for(let k=-1;k<=1;k++)f.lancet(u+1.05*k,base+.41,.83,H-.42*Math.abs(k),.77,18,.105);
    f.face(u,base+3,3.29,.14,.87,13,stone)
   }else{
    f.face(u,base+.27,3.29,H-.04,.72,18);
    for(let k=-1;k<=1;k++)f.block(u+.82*k,base+.24,.12,H,.718,.14,stone);
    for(const v of [2.15,4.35])f.block(u,base+v,3.35,.15,.716,.15,stone);
    for(let k=-1;k<=1;k++)f.face(u+.92*k,base+H+.29,.55,.16,.72,13,bronze)
   }
  }
 }
}
