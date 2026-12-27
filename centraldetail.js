// Lanterns, garden beds and one figure in the courts of Berkeley, Hopper and Trumbull.
// Planting and sizes are interpretive. References: Yale College Viewbook (Potty Court),
// Berkeley Facilities (Kroon Garden).
function centralDetail(o){
 const bk=/^Berkeley College \((North|South)\)$/.test(o.name),gh=o.name==='Hopper College',tc=o.name==='Trumbull College';
 if(!(bk||gh||tc)||o.min||o.h<11)return;
 const north=bk&&o.name.includes('North'),ring=gh?o.holes?.[0]:o.p;
 if(ring?.length!==(gh?14:tc?29:north?10:13))return;
 group(...center(o.p));
 const y=buildingPad(o.p).pad,stone=bk?[.83,.754,.63]:[.755,.735,.68],light=[.96,.9,.765],
  dark=[.275,.286,.299],lead=[.093,.135,.146];
 function wall(i){
  const a=ring[i],b=ring[(i+1)%ring.length],f=landmarkFace(a,b,y);
  const [u,,v]=f.pt(f.len/2,0,.05);
  return inside([u,v],ring)===gh?f:landmarkFace(b,a,y)
 }
 function clear(f,x){
  const [u,,v]=f.pt(x,0,.6);
  return !passage(u,v)&&!collegeTunnels.some(g=>Math.min(dist(g.front,[u,v]),dist(g.end,[u,v]))<5)
 }
 // Warm caged wall lanterns. Set the brackets relative to the ground, so
 // they sit at eye level plus clearance on both slopes of Cross Campus.
 for(const i of bk?(north?[2,3,5]:[4,5,6]):gh?[0,1,8,9]:[1,3,5,24,25]){
  const f=wall(i);
  for(const x of [1.42,f.len-1.42]){
   if(!clear(f,x))continue;
   const [u,,v]=f.pt(x,0,.5),b=ground(u,v)-y+2.43;
   f.block(x,b+.32,.135,.49,-.02,.19,lead);
   f.block(x,b+.71,.085,.08,.15,.512,lead);
   f.block(x,b,.32,.51,.413,.31,[1,.825,.44]);
   for(const k of [0,.51])f.block(x,b+k,.427,.07,.36,.423,lead);
   for(const k of [-1,0,1])f.face(x+k*.152,b,.026,.52,.737,13,lead);
   f.block(x,b+.58,.246,.137,.45,.25,lead)
  }
 }
 if(bk){
  // Planting against the side wings, split into short modules at grade.
  // Kroon-inspired raised herb beds and trellises in South, clipped greens in North.
  for(const i of north?[2,5]:[4,6]){
   const g=wall(i);
   for(let j=3;j<g.len-2;j+=3.68){
    if(!clear(g,j))continue;
    const [u,,v]=g.pt(j,0,.41),b=ground(u,v)-y;
    g.block(j,b-.18,3.26,.49,-.02,.86,stone);
    g.block(j,b+.31,3.35,.09,-.02,.92,light);
    g.block(j,b+.403,3.06,.047,.06,.7,[.245,.157,.096]);
    for(let k=-2;k<=2;k++){
     const c=j+k*.59,r=north?.384:.174+.107*Math.cos(k*6.9+j);
     g.block(c,b+.441,.575,r,.129,.55,shade([.195,.356,.152],1+.17*Math.sin(k+j)));
     if(!north)for(let a=-1;a<=1;a++)g.block(c+.15*a,b+.44+r,.098,.096,.36+.126*a,.096,k%2?[.76,.5,.715]:[.942,.816,.396])
    }
    if(!north&&j<4){
     for(let k=-2;k<=2;k++)g.block(j+.61*k,b+.41,.071,1.92,.25,.069,[.393,.275,.166]);
     for(let k=0;k<4;k++)g.block(j,b+.71+k*.46,2.812,.055,.313,.068,[.393,.275,.166])
    }
   }
  }
 }else if(tc){
  // Potty Court occupies the western slot between two wings. A seated,
  // chin-in-hand stone grotesque perches above a stepped wall bracket.
  const f=wall(4),x=f.len/2;
  if(clear(f,x)){
   const block=(u,b,w,v,z,d,c=stone)=>f.block(x+u,b,w,v,z,d,c);
   for(let i=0;i<4;i++)block(0,2.43+i*.153,.52+i*.328,.16,-.01,.38+.36*i,i===3?light:stone);
   block(0,3.04,.816,.46,.219,.65);
   block(0,3.48,.99,.14,.14,.86,light);
   block(0,3.62,.68,.76,.22,.531);
   block(0,4.356,.466,.499,.54,.494,light);
   block(0,4.824,.52,.11,.48,.51,dark);
   block(0,4.496,.077,.165,1.02,.109);
   for(const s of [-1,1]){
    block(s*.117,4.638,.083,.055,1.03,.029,dark);
    block(s*.233,3.63,.274,.26,.62,.631);
    block(s*.233,3.188,.232,.49,1.033,.26);
    block(s*.233,3.134,.265,.128,1.028,.385,dark);
    block(s*.381,3.956,.157,.369,.47,.554);
    block(s*.312,3.927,.153,s<0?.456:.183,.927,.159,light)
   }
   block(-.18,4.293,.293,.119,.89,.172,light)
  }
 }
}
