// The two ends are slightly skew to each other. Interpolate corresponding
// points on the actual façade edges instead of extending a path past the walls.
let phelpsGate=null;
function fitPhelps(){
 phelpsGate=null;
 const o=buildings.find(o=>o.campus&&o.name==='Phelps Hall'&&o.p.length===9);
 if(!o)return;
 const p=o.p,a=center([p[1],p[2]]),b=center([p[7],p[8]]);
 const L=dist(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
 const w=2.06;
 const road=lines.find(r=>r.under&&dist(r.p[0],a)<2&&dist(r.p.at(-1),b)<2);
 if(!road)return;
 replacedPassages.add(road);
 const pos=(t,r=0)=>[a[0]+dx*t-dz*r,a[1]+dz*t+dx*r];
 const project=(x,z)=>[(x-a[0])*dx+(z-a[1])*dz,(z-a[1])*dx-(x-a[0])*dz];
 const skew=i=>{
  const [t,r]=project(...p[i]);
  return (t-(i===1?0:L))/r
 };
 const front=skew(1),back=skew(7);
 phelpsGate={a,b,L,dx,dz,w,pos,project,front,back,
  inside(x,z){
   if(Math.abs(x-a[0])>25||Math.abs(z-a[1])>25)return false;
   const [t,r]=project(x,z);
   return Math.abs(r)<w&&t>front*r-.7&&t<L+back*r+.7
  }}
}
function vaultPhelps(){
 if(!phelpsGate)return;
 const {a,L,w,pos,front,back}=phelpsGate;
 group(...a);
 const stone=[.65,.595,.52],keystone=[.84,.78,.68];
 function P(k,r,h){
  const q=pos((1-k)*front*r+k*(L+back*r),r);
  return point(q,ground(...q)+h)
 }
 function roofPoint(k,j,inset=0){
  const t=j*PI/24;
  return P(k,Math.cos(t)*(w-inset),3+Math.sin(t)*(1.08-inset))
 }
 for(let i=0;i<8;i++){
  const l=i/8,u=(i+1)/8;
  for(const side of [-1,1]){
   const r=side*w;
   // Short wall panels keep the near plane from cutting an entire bay.
   for(let j=0;j<4;j++){
    const v=l+j/32,b=v+1/32;
    for(let k=0;k<3;k++){
     const lo=k===0?-.3:k,hi=k+1;
     quad(P(v,r,lo),P(b,r,lo),P(b,r,hi),P(v,r,hi),15,.84,.25,.25)
    }
    for(let k=0;k<3;k++){
     const q=side*w*k/3,t=side*w*(k+1)/3;
     quad(P(v,q,.036),P(b,q,.036),P(b,t,.036),P(v,t,.036),13,shade(stone,(j+k)%2?.96:.91))
    }
   }
   const e=side*(w-.03);
   quad(P(l,e,0),P(u,e,0),P(u,e,.42),P(l,e,.42),13,stone);quad(P(l,e,.42),P(u,e,.42),P(u,r,.42),P(l,r,.42),13,stone);
   if(i%2===0){
    const s=side*(w-.105);
    quad(P(l,s,0),P(l+.012,s,0),P(l+.012,s,3),P(l,s,3),13,keystone)
   }
  }
  for(let j=0;j<24;j++){
   quad(roofPoint(l,j),roofPoint(u,j),roofPoint(u,j+1),roofPoint(l,j+1),13,shade(stone,.68+.17*Math.sin(PI*j/24)));
   if(i%2===0)quad(roofPoint(l,j,.08),roofPoint(l+.012,j,.08),roofPoint(l+.012,j+1,.08),roofPoint(l,j+1,.08),13,keystone)
  }
  if(i%2===1){
   const [x,z]=pos(L*l);
   cube(x,ground(x,z)+3.42,z,.28,.28,.42,13,[1.25,1.09,.72]);
   cube(x,ground(x,z)+3.83,z,.33,.33,.23,13,ink)
  }
 }
}
function visitPhelps(){
 const g=phelpsGate;if(!g||noTeleport())return;
 choose(0);resetMotion();route=-1;
 [player.x,player.z]=clearPoint(...g.pos(-6));heading=player.a=Math.atan2(g.dx,-g.dz);
 first=false;look=.035;closePanel();refresh()
}
