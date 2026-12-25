// 320 York St. The two courts and Swensen Tower are separate pieces in the
// Yale map. Keep the outlines intact. Ornament and floor spacing are estimates.
function hqBuilding(o){
 const tower=o.name==='Swensen Tower';
 if(!tower&&o.name!=='Humanities Quadrangle')return false;
 const {p,h}=o,rings=[p,...(o.holes||[])],grade=buildingPad(p),y=grade.pad;
 const brick=[.84,.765,.715];
 const bronze=[.23,.19,.14],gold=[.92,.71,.36],slate=[.29,.33,.36];
 group(...center(p));
 function windowBay(f,x,b,w,v,z=.05,t=21){
  f.face(x,b-.16,w+.31,v+.32,z,13,sand);
  f.face(x,b-.055,w+.11,v+.11,z+.025,13,charcoal);
  f.face(x,b,w,v,z+.052,t);
  f.face(x,b,.085,v,z+.071,13,sand);
  f.face(x,b+v*.69,w,.095,z+.073,13,sand);
  f.block(x,b+v+.12,w+.42,.095,z,.15,chalk);
  f.block(x,b-.21,w+.49,.16,z,.23,chalk);
 }
 function york(f,x){
  // Enclosed loggia with iron-framed glazing, a recessed double door and
  // twelve small stone portrait bosses on the two sides of the archivolt.
  const {block,face,lancet,pier}=f;
  block(x,0,11.8,18.65,0,.39,white,15);
  for(let sign of [-1,1]){
   pier(x+5.47*sign,0,19.45,1.05,1.21,1.23);
   block(x+sign*4.61,.08,.59,7.3,.4,.43,sand);
   block(x+sign*4.61,7.3,.87,.4,.4,.62,chalk)
  }
  lancet(x,.36,8.08,7.52,.44,22,.44);
  for(let j=-5;j<=5;j++){
   let r=Math.abs(j)*.71/4.04;
   block(x+j*.71,.36,.078,3.9+3.61*Math.sqrt(1-r)*(1-.15*r),.525,.085,bronze)
  }
  for(let j=1;j<=3;j++)block(x,.36+j*1.19,8.05,.085,.54,.095,bronze);
  face(x,.15,3.39,3.46,.65,13,bronze);
  for(const s of [-1,1]){
   face(x+s*.819,.32,1.49,3.06,.676,22);
   block(x+s*.23,.84,.056,1.22,.69,.115,gold);
   block(x+s*3.41,1.86,.34,.81,.65,.29,bronze);
   block(x+s*3.41,1.94,.26,.61,.94,.03,[1,.86,.53]);
   for(let i=0;i<6;i++){
    const r=(i+.67)/6,xx=x+s*4.28*(1-r*r),b=4.14+4.03*r*(.85+.15*r*r);
    block(xx,b-.17,.4,.38,.62,.21,ash);
    block(xx,b-.11,.31,.31,.83,.106,chalk);
    block(xx,b-.04,.085,.118,.93,.064,sand)
   }
  }
  block(x,8.55,10.24,.35,.4,.62,chalk);
  for(let j=-2;j<=2;j++){
   lancet(x+j*1.86,9.44,1.48,4.46,.44,18,.13);
   windowBay(f,x+j*1.86,14.84,1.41,2.11,.43)
  }
  block(x,17.77,11.1,.28,.41,.41,chalk);
  for(let j=0;j<4;j++)block(x,.08*j-.36,9.6,.45-j*.005,0,2.12-.36*j,ash);
 }
 function crown(f){
  const L=f.len;
  // Narrow vertical window stacks and a glazed fourteenth floor.
  for(let j=0;j<4;j++){
   const x=(j+.5)*L/4;
   f.face(x,18.3,2.38,h-24.7,.035,15,[.77,.74,.7],.72,10);
   for(let i=0;i<9;i++)windowBay(f,x,18.77+i*3.98,1.86,2.38,.075);
   windowBay(f,x,h-5.25,2.64,3.38,.14,22);
   f.block(x,h-5.25,.09,3.38,.21,.09,sand)
  }
  for(let j=0;j<=4;j++){
   const x=L*j/4,w=j===0||j===4?1.16:.47;
   f.block(x,17.55,w,h-23.52,0,.39,sand);
   f.block(x,h-6.13,w+.17,5.87,0,.52,chalk)
  }
  for(const k of [18.2,h-6.24,h-1.32,h-.23])f.band(k,.28,.73);
  for(let j=0;j<13;j++)f.face((j+.5)*L/13,h-.94,.54,.55,.06,13,ash)
 }
 function wing(f,front,exterior,index){
  const L=f.len,offset=front?13.08:0,n=Math.round((L-offset)/4.22);
  f.band(.25,.53,.22,ash);f.band(5.36,.24,.27);f.band(h-.68,.31,.48);
  f.band(13.03,.126,.19,sand);
  if(front)york(f,6.68);
  for(let j=0;j<n;j++){
   const w=(L-offset)/n,x=offset+(j+.5)*w;
   if(exterior&&j%3===1)f.pier(x-w/2,.2,h-.47,.58,.68);
   if(!exterior||front)f.lancet(x,1.16,w*.61,3.68,.055,18,.14);
   else windowBay(f,x,1.21,w*.61,3.55);
   for(let k=0;k<3;k++)windowBay(f,x,6.21+k*3.83,w*.55,2.52);
  }
  // Hipped slate slopes and stone chimney stacks over the long wings.
  if(!exterior||![0,1,3,4].includes(index))return;
  const {pt,block}=f,a=front?13:0,b=L,r=h+3.85;
  const A=pt(a,h,.21),B=pt(b,h,.21),C=pt(b,h,-10),D=pt(a,h,-10);
  const E=pt(a+4,r,-5),F=pt(b-4,r,-5);
  quad(A,B,F,E,2,[1.43,1.54,1.66],L/6,1.3);
  quad(C,D,E,F,2,[1.12,1.24,1.29],L/6,1.3);
  quad(A,D,E,E,13,slate);quad(B,C,F,F,13,slate);
  for(let u=a+8;u<b-4;u+=16.3){
   block(u,h,2.1,5.17,-4.45,1.35,brick,16);
   block(u,h+5.17,2.42,.29,-4.61,1.67,chalk);
   for(let s=-1;s<=1;s++)block(u+.65*s,h+5.46,.48,.56,-4.07,.51,sand)
  }
 }
 for(const ring of rings){
  const reverse=(ring.reduce((sum,a,i)=>{const b=ring[(i+1)%ring.length];return sum+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===p);
  for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length];
   if(reverse)[a,b]=[b,a];
   const f=landmarkFace(a,b,y),L=f.len;
   if(L<.035)continue;
   const base=tower?17.1:grade.base-y;
   f.face(L/2,base,L,h-base,0,16,brick,L/2.15,(h-base)/2.52);
   if(tower)crown(f);
   else wing(f,ring===p&&i===3&&L>68,ring===p,i)
  }
 }
 roof(rings,y+h,13,slate);
 return true
}
