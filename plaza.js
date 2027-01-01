// The raised corner of the Hewitt Quadrangle, in metres along the Beinecke axes.
// Traced from Esri World Imagery (2026): three low steps run along Commons, turn the corner
// by the flagstaff and curve around the rotunda entrance to the wall of the Hewitt staircase.
// The curved bench, the dark disc under the sculpture and the young trees are placed from it too.
const memorialAt=[52.2,-31],flagAt=[58.5,-19.6],plazaDisc=[77.1,-16.4,3.9];
const plazaRise=.405,plazaTread=.4,plazaDeep=3*plazaTread;
const plazaTrees=[[65.4,-24.5,5.4],[66.8,-29.6,5.8],[70.2,-27.2,5.6],[82.7,-18.6,5.9],[82.6,-13.1,5.5]];
// It stops 4 m short of the line to the rotunda doors.
const plazaBench={u:65.1,v:-24.45,r:9.35,from:-124*PI/180,to:-36*PI/180,deep:.8};
const wellArc={u:78,v:-17.6,R:11.4,turn:76*PI/180,sweep:58*PI/180};
// Foot of the lowest step, west to east. The terrace is on the left of travel.
const plazaFoot=(()=>{
 const line=[[17,-27.9],[41.3,-27.9],[41.3,-24.6],[62,-24.6]];
 const [a,b,c]=[[62,-24.6],[64.4,-17.4],[71.9,-11.3]];
 for(let i=1;i<=12;i++){const t=i/12;line.push([0,1].map(k=>(1-t)*(1-t)*a[k]+2*t*(1-t)*b[k]+t*t*c[k]))}
 return line
})();
const plazaSides=plazaFoot.slice(1).map((b,i)=>{const a=plazaFoot[i],l=dist(a,b);return {a,b,l,dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l}});
// Metres in from the foot of the steps, negative out on the plaza.
function plazaIn(u,v){
 let best=Infinity,near=0;
 for(const s of plazaSides){
  const p=u-s.a[0],q=v-s.a[1],t=clamp(p*s.dx+q*s.dz,0,s.l),d=Math.hypot(p-t*s.dx,q-t*s.dz),side=p*s.dz-q*s.dx;
  // At a corner the two sides tie: the one faced more squarely decides.
  if(d<best-1e-6||d<best+1e-6&&Math.abs(side)>Math.abs(near)){best=d;near=side}
 }
 return near<0?-best:best
}
const inWellArc=(u,v)=>{
 const a=u-wellArc.u,b=v-wellArc.v,r=Math.hypot(a,b);
 const t=Math.atan2(b,a);return r>wellArc.R-2.9&&t>wellArc.turn-.28&&t<wellArc.turn+wellArc.sweep+.05
};
function terraceRise(x,z,mesh){
 if(!campusActive||Math.abs(x-bkOrigin[0])>92||Math.abs(z-bkOrigin[1])>62)return 0;
 const [u,v]=bkLocal(x,z);
 if(u<12||u>90||v< -46||v> -4||inWellArc(u,v))return 0;
 const d=v> -11.3&&u>71.9?1e3:plazaIn(u,v);if(d<=0)return 0;
 // It runs out level with the lawn in the west, and falls away behind the staircase.
 const ends=smoothGrade(Math.min((u-12)/8,(-4-v)/8));
 return plazaRise*ends*(mesh?clamp(d/plazaDeep,0,1)-.075*smoothGrade(Math.min(d/.3,(plazaDeep+.5-d)/.4)):Math.ceil(Math.min(3,d/plazaTread)-1e-6)/3)
}
function plazaStepsNear(x,z,reach){
 if(!campusActive||Math.abs(x-bkOrigin[0])>92||Math.abs(z-bkOrigin[1])>62)return false;
 const [u,v]=bkLocal(x,z);
 if(u<10||u>76||v< -34||v> -6)return false;
 const d=plazaIn(u,v);return d>-reach&&d<plazaDeep+reach
}
function plantPlaza(){
 if(!campusActive)return;
 trees=trees.filter(t=>{const [u,v]=bkLocal(t[0],t[1]);return u<18||u>86||v< -40||v>0||u>60&&v> -4});
 for(const [u,v,h] of plazaTrees)trees.push([...hewittXY(u,v),h,1]);
 plantWoodbridge()
}
function drawPlazaTerrace(){
 if(!campusActive)return;
 const stone=[.73,.705,.645],P=(u,v,h)=>{const [x,z]=hewittXY(u,v);return [x,bareGround(x,z)+h,z]};
 const level=(u,v,k)=>plazaRise*smoothGrade(Math.min((u-12)/8,(-4-v)/8))*k/3;
 group(...hewittXY(50,-22));
 // Offset rows of the foot line, mitred where it turns.
 const row=d=>plazaFoot.map((p,i)=>{
  const a=plazaSides[Math.max(0,i-1)],b=plazaSides[Math.min(plazaSides.length-1,i)];
  const nx=a.dz+b.dz,nz=-a.dx-b.dx,k=2/(nx*nx+nz*nz);return [p[0]+nx*k*d,p[1]+nz*k*d]
 });
 for(let k=0;k<3;k++){
  const A=row(k*plazaTread),L=row(k*plazaTread+.045),B=row((k+1)*plazaTread+(k===2?.02:0));
  for(let i=0;i<plazaSides.length;i++){
   const n=Math.max(1,Math.round(plazaSides[i].l/1.6)),at=(r,t)=>[r[i][0]+(r[i+1][0]-r[i][0])*t,r[i][1]+(r[i+1][1]-r[i][1])*t];
   for(let j=0;j<n;j++){
    const t=j/n,q=(j+1)/n,a=at(A,t),b=at(A,q),c=at(L,t),d=at(L,q),e=at(B,t),f=at(B,q),h=(p,m)=>P(...p,level(...p,m)),tone=.96+.015*((i*5+j*3+k*2)%6);
    quad(P(...a,level(...a,k)-.05),P(...b,level(...b,k)-.05),h(b,k+1),h(a,k+1),13,shade(stone,.66*tone));
    quad(h(a,k+1),h(b,k+1),h(d,k+1),h(c,k+1),13,shade(stone,1.2));
    quad(h(c,k+1),h(d,k+1),h(f,k+1),h(e,k+1),13,shade(stone,tone));
    const x=at(L,t+.012/plazaSides[i].l),y=at(B,t+.012/plazaSides[i].l),up=(p,m)=>P(...p,level(...p,m)+.004);
    if(j)quad(up(c,k+1),up(x,k+1),up(y,k+1),up(e,k+1),13,shade(stone,.62))
   }
  }
 }
 // Curved granite bench facing the entrance, dark along its back.
 {
  const {u,v,r,from,to,deep}=plazaBench,n=22,pale=[.80,.79,.755],dark=[.17,.175,.18],lift=(q,h)=>P(...q,plazaRise+h);
  const at=(i,R)=>{const a=from+(to-from)*i/n;return [u+R*Math.cos(a),v+R*Math.sin(a)]};
  for(let i=0;i<n;i++){
   const face=(R,lo,hi,c)=>quad(lift(at(i,R),lo),lift(at(i+1,R),lo),lift(at(i+1,R),hi),lift(at(i,R),hi),13,c);
   const top=(R,S,h,c)=>quad(lift(at(i,R),h),lift(at(i+1,R),h),lift(at(i+1,S),h),lift(at(i,S),h),13,c);
   face(r-deep,-.12,.38,shade(dark,1.5));face(r-deep-.06,.38,.46,pale);top(r-deep-.06,r-deep,.38,shade(pale,.6));
   top(r-deep-.06,r,.46,shade(pale,i%2?1:.95));face(r,.46,.88,dark);top(r,r+.16,.88,shade(dark,1.7));face(r+.16,-.12,.88,dark);
   const a=from+(to-from)*(i+.5)/n,R=r-deep/2+.05,[x,z]=hewittXY(u+R*Math.cos(a),v+R*Math.sin(a)),w=.5+a+PI/2;
   prop(x,z,Math.cos(w),Math.sin(w),(to-from)*R/n+.12,deep+.2,.46)
  }
  for(const i of [0,n]){const q=(R,h)=>lift(at(i,R),h);quad(q(r-deep,-.12),q(r+.16,-.12),q(r+.16,.46),q(r-deep,.46),13,dark);quad(q(r,.46),q(r+.16,.46),q(r+.16,.88),q(r,.88),13,dark)}
 }
 // Dark paved disc with an abstract painted-steel sculpture. An original stand-in, not a copy.
 {
  const [u,v,R]=plazaDisc,n=36,ink=[.235,.24,.25],p=(i,r)=>P(u+r*Math.cos(i*2*PI/n),v+r*Math.sin(i*2*PI/n),plazaRise*smoothGrade(Math.min(1,(-4-v-r*Math.sin(i*2*PI/n))/8))+.035);
  group(...hewittXY(u,v));
  for(let i=0;i<n;i++)for(const [a,b] of [[0,1.3],[1.3,2.6],[2.6,R]])quad(p(i,a),p(i+1,a),p(i+1,b),p(i,b),13,shade(ink,1+.02*(i%3)));
  const red=[.86,.09,.07],S=(x,y,h)=>P(u+x,v+y,plazaRise+.03+h),apex=[0,0,4.1];
  for(const [x,y] of [[1.25,.3],[-.75,1.1],[-.55,-1.15]]){
   const l=Math.hypot(x,y),nx=-y/l*.05,ny=x/l*.05,w=.42;
   for(const s of [-1,1])quad(S(x+nx*s,y+ny*s,0),S(x*(1-w)+nx*s,y*(1-w)+ny*s,0),S(nx*s,ny*s,4.1),S(nx*s+x*.05,ny*s+y*.05,4.1),13,shade(red,s>0?1:.8));
   quad(S(x+nx,y+ny,0),S(x-nx,y-ny,0),S(x*.05-nx,y*.05-ny,4.1),S(x*.05+nx,y*.05+ny,4.1),13,shade(red,.9))
  }
  const rod=(a,b,w,c)=>{for(const [i,j] of [[0,w],[w,0]])quad(S(a[0]-i,a[1]-i,a[2]-j),S(a[0]+i,a[1]+i,a[2]+j),S(b[0]+i,b[1]+i,b[2]+j),S(b[0]-i,b[1]-i,b[2]-j),13,c)};
  rod([-2.7,-1.2,3.55],[1.7,.75,4.55],.028,[.1,.1,.11]);
  const plate=(x,y,h,r,k,c)=>{for(let i=0;i<k;i++){const q=(j)=>{const t=(j+.5)*2*PI/k;return S(x+r*.91*Math.cos(t),y+r*.41*Math.cos(t),h+r*Math.sin(t))};quad(q(i),q(i+1),S(x,y,h),S(x,y,h),13,c)}};
  plate(-2.75,-1.22,3.05,.46,20,[1,.78,.08]);plate(-1.75,-.78,3.3,.44,4,[.06,.27,.68]);plate(-.95,-.42,3.45,.3,20,[.97,.96,.92]);plate(1.75,.78,4.15,.36,20,[.09,.09,.1]);
  prop(...hewittXY(u,v),bkC,bkS,1.7,1.7,2.4)
 }
}
