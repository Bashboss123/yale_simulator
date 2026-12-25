// Secondary stonework on five residential colleges. Respect both winding
// directions and restart the fenestration rhythm on each side of a passage.
const oldCourtProfiles=new Map([
 // cap, tint of the recessed quatrefoil, gable rise, number of show bays
 ['Branford College', ['spire',[.13,.27,.27],2.52,5]],
 ['Saybrook College', ['stepped',[.17,.21,.33],2.05,5]],
 ['Jonathan Edwards College', ['gable',[.21,.29,.22],1.97,4]],
 ['Trumbull College', ['spire',[.37,.15,.13],2.31,4]],
 ['Davenport College', ['gable',[.21,.23,.34],2.16,2]]
]);
function oldGothic(o){
 const profile=oldCourtProfiles.get(o.name);
 if(!profile||!o.campus||o.min||o.h<10)return;
 const [cap,glass,rise,limit]=profile;
 const y=buildingPad(o.p).pad,h=o.h,step=h/Math.round(h/4.15);
 const stone=[.81,.776,.69],lip=[.9,.865,.77],splay=[.54,.513,.461];
 const choices=[];
 group(...center(o.p));
 for(const ring of [o.p,...o.holes||[]]){
  const reverse=(ring.reduce((s,a,i)=>{const b=ring[(i+1)%ring.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===o.p);
  for(let i=0;i<ring.length;i++){
   // Davenport's brick courts keep their Georgian dress.
   if(collegeMaterial(o,ring,i)!==25)continue;
   const a=ring[i],b=ring[(i+1)%ring.length],L=dist(a,b);
   if(L<8)continue;
   for(const [left,right,open] of wallRuns(a,b,L)){
    if(open||dist(left,right)<8)continue;
    const f=reverse?landmarkFace(right,left,y):landmarkFace(left,right,y);
    const n=Math.round(f.len/3.65),span=f.len/n;
    let candidate=null;
    for(let k=0;k<n;k++){
     const x=(k+.5)*span,p=f.pt(x,0,.45),q=[p[0],p[2]];
     if(passage(...q)||collegeTunnels.some(g=>dist(g.front,q)<5||dist(g.end,q)<5))continue;
     // Splayed sills and raised transoms match the layer 25 window.
     const w=span*.704;
     f.block(x,step*.193-.088,w,.112,-.02,.226,stone);
     f.face(x,step*.193-.163,w,.076,.027,13,splay);
     f.block(x,step*.435,span*.569,.087,-.012,.103,lip);
     if(k===0||k===n-1)continue;
     const score=Math.min(x,f.len-x);
     if(!candidate||candidate.score<score)candidate={f,x,span,score,q};
    }
    if(candidate)choices.push(candidate)
   }
  }
 }
 // Choose prominent, well-spaced bays. All projection starts above head height.
 const used=[];
 for(const {f,x,q,span} of choices.sort((a,b)=>b.score-a.score)){
  if(used.some(p=>dist(p,q)<15))continue;
  used.push(q);
  const {pt,block,face}=f,w=Math.min(3.08,span*.87),r=w*.5,d=.935;
  const base=h-step;
  // Two carved corbels, a recessed shadow line, leaded window and hood.
  for(const s of [-1,1]){
   const u=x+s*w*.32;
   for(let j=0;j<3;j++)block(u,base-.68+j*.17,.34+j*.1,.179,-.035,.46+j*.235,j===1?splay:stone)
  }
  block(x,base-.17,w+.24,.234,-.025,d+.17,lip);
  block(x,base+.064,w,step-.064,-.04,d+.04,[.96,.96,.97],15);
  face(x,base+.08,w,step-.14,d+.025,25);
  for(let s of [-1,1]){
   block(x+s*(r-.1),base+.08,.19,step-.1,d-.04,.19,stone);
   block(x+s*(r-.1),base+step*.63,.275,.18,d-.05,.255,lip)
  }
  block(x,base+.18*step,w+.09,.14,d-.06,.218,lip);
  block(x,h-.06,w+.28,.182,-.03,d+.23,stone);
  // Twin slate slopes with a limestone verge and recessed four-lobed panel.
  const e=h+.122,t=e+rise,Z=d+.091;
  const tip=pt(x,t,Z);
  quad(pt(x-r,e,Z),pt(x+r,e,Z),tip,tip,15,1,w/4,rise/4);
  for(const s of [-1,1]){
   const u=x+s*r;
   quad(pt(u,e,Z),tip,pt(x,t,-2.4),pt(u,e,-2.4),34,[.42,.46,.52]);
   quad(pt(u,e,Z+.06),pt(x,t,Z+.06),pt(x,t+.2,Z+.06),pt(u+s*.16,e+.05,Z+.06),13,lip);
   if(cap==='stepped')for(let k=0;k<3;k++)block(x+s*r*(k+.5)/3,e,.337,rise*(1-k/3),Z-.27,.36,stone);
  }
  const cy=e+rise*.368;
  function flower(i,scale,depth){
   const a=i*PI/12,R=scale*(.4+.084*Math.cos(4*a));
   return pt(x+Math.cos(a)*R,cy+Math.sin(a)*R,Z+depth)
  }
  for(let j=0;j<24;j++){
   const mid=pt(x,cy,Z+.043);
   quad(mid,flower(j,1,.043),flower(j+1,1,.043),mid,13,shade(glass,j%6<3?.83:1.22));
   quad(flower(j,1,.043),flower(j+1,1,.043),flower(j+1,1.28,.128),flower(j,1.28,.128),13,j<12?stone:lip)
  }
  block(x,t-.09,.32,.36,Z-.31,.397,stone);
  if(cap==='spire')f.finial(x,t+.24,Z-.1,.33,.87);
  if(used.length>=limit)break
 }
}
