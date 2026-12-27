// The covered way from the Upper Court to the Lower Court. Each end is a screen of three round
// brownstone arches, and a stone balcony hangs over the one in the Upper Court, after a
// photograph supplied by the project owner. Sizes are estimated.
const dcArches=[-2.2,0,2.2],dcArchR=.86;
function dcLoggia(g){
 const {pos,lo,hi}=g,brown=[.53,.385,.325],pale=[.66,.50,.43],pearl=[.93,.90,.82],spring=2.35,top=4.55,m=4.3,Z=.55,B=-.35,R=dcArchR,N=14;
 const face=shade(brown,.7);
 for(const [t0,way] of [[lo,-1],[hi,1]]){
  // f faces the court. x runs along the wall from the middle of the screen.
  const base=ground(...pos(t0)),probe=landmarkFace(pos(t0,-m),pos(t0,m),base),q=probe.pt(m,0,1),out=(q[0]-pos(t0)[0])*g.dx+(q[2]-pos(t0)[1])*g.dz;
  const f=out*way>0?probe:landmarkFace(pos(t0,m),pos(t0,-m),base);
  const block=(x,h,w,v,z,d,c=brown,k=13)=>f.block(m+x,h,w,v,z,d,c,k);
  const pier=(x,w)=>{
   block(x,-.6,w,spring+.6,B,Z-B,brown,15);block(x,-.6,w+.12,.86,B-.05,Z-B+.1,shade(brown,.9));block(x,.26,w+.07,.07,B-.03,Z-B+.06,pale);
   block(x,spring-.2,w+.12,.2,B-.05,Z-B+.1,pale)
  };
  for(const s of [-1,1]){pier(s*1.1,.48);pier(s*3.67,1.22)}
  for(const c of dcArches)for(let k=0;k<N;k++){
   const P=(j,r,z)=>f.pt(m+c+r*Math.cos(j*PI/N),spring+r*Math.sin(j*PI/N),z),E=(j,z)=>f.pt(m+c+1.1*clamp(1.25*Math.cos(j*PI/N),-1,1),j===0||j===N?spring:top,z);
   for(const z of [Z,B])quad(P(k,R,z),P(k+1,R,z),E(k+1,z),E(k,z),13,face);
   if(k===0||k===N-1){const s=k?-1:1;for(const z of [Z,B])quad(f.pt(m+c+s*1.1,spring,z),f.pt(m+c+s*1.1,top,z),P(k?N-1:1,R,z),P(k?N-1:1,R,z),13,face)}
   quad(P(k,R,B),P(k,R,Z),P(k+1,R,Z),P(k+1,R,B),13,shade(brown,k%2?.72:.64));
   quad(P(k,R,Z+.05),P(k+1,R,Z+.05),P(k+1,R+.2,Z+.05),P(k,R+.2,Z+.05),13,shade(pale,k%2?.97:1.04));quad(P(k,R+.2,Z),P(k,R+.2,Z+.05),P(k+1,R+.2,Z+.05),P(k+1,R+.2,Z),13,shade(pale,1.12));quad(P(k,R,Z),P(k,R,Z+.05),P(k+1,R,Z+.05),P(k+1,R,Z),13,shade(pale,.6))
  }
  // Courses of cut stone, broken where the arches pass.
  const joint=shade(brown,.52),open=(x,h)=>dcArches.some(c=>Math.hypot(x-c,h-spring)<R+.22);
  for(let j=0;j<6;j++){
   const h=spring+.36*j+.3;if(h>top-.05)break;
   for(let x=-3.25;x<3.25;x+=.13)if(!open(x+.065,h))for(const z of [Z+.006,B-.006])f.face(m+x+.065,h,.132,.016,z,13,joint);
   for(let x=-3.1+.45*(j%2);x<3.25;x+=.9)if(!open(x,h-.18)&&!open(x,h-.34)&&!open(x,h))for(const z of [Z+.006,B-.006])f.face(m+x,h-.35,.016,.35,z,13,joint)
  }
  for(const s of [-1,1])block(s*3.79,spring,.98,top-spring,B,Z-B,brown,15);
  for(const c of dcArches)block(c,spring+R-.04,.22,.42,Z,.16,pale);
  block(0,top-.02,8.72,.17,B,Z-B+.1,shade(brown,.95));block(0,top+.15,8.8,.11,B,Z-B+.2,pale);
  for(const z of [.012,B])f.face(m,top+.2,6.75,1.05,z,17,white,1.7,.3);
  if(way>0)continue;
  // Balcony: a slab on carved brackets, turned balusters between square posts.
  const y=top+.28,W=4.2,D=1.05;
  block(0,y,W,.2,0,Z+D-.05,pearl);block(0,y+.2,W+.12,.07,0,Z+D+.02,pearl);
  for(const s of [-1,1]){
   for(let k=0;k<4;k++)block(s*1.5,y-.14-k*.15,.4-.03*k,.15,Z-.05,D-.12-k*.24,shade(pearl,.95-.05*k));
   block(s*(W/2-.12),y+.27,.24,.82,Z+D-.3,.24,pearl);
   for(let k=0;k<5;k++)block(s*(W/2-.12),y+.38,.1,.55,.12+k*.23,.1,pearl);
   block(s*(W/2-.12),y+.95,.22,.14,0,Z+D-.08,pearl);block(s*(W/2-.12),y+.27,.2,.1,0,Z+D-.08,pearl)
  }
  for(const x of [-.7,.7])block(x,y+.27,.22,.82,Z+D-.29,.22,pearl);
  block(0,y+.95,W,.14,Z+D-.31,.26,pearl);block(0,y+.27,W-.3,.1,Z+D-.29,.22,pearl);
  for(let k=0;k<22;k++){const x=-1.9+k*3.8/21;block(x,y+.37,.07,.58,Z+D-.23,.08,pearl);block(x,y+.44,.12,.2,Z+D-.25,.13,pearl)}
 }
}
