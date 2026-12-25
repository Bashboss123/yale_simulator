// Small urban buildings. Add high-level trim only, leaving storefronts,
// bridge clearances and the ground-level collision footprint untouched.
function commercialFinish(o,y,top){
 const {id,detail,r,tint,area}=o.fabric;
 if(o.name||detail!=='Neighborhood'||id===26||id===30)return;
 const edges=scienceEdges(o.p,y).sort((a,b)=>b.len-a.len);
 const f=edges[0],L=f.len,H=top-y,h=H-(o.min||0),p=f.pt;
 const stone=shade([.81,.749,.645],.91+.12*r);
 const metal=r<.29?[.215,.295,.263]:r>.67?[.29,.235,.194]:[.237,.256,.267];
 const rim=shade(metal,1.6),shadeLine=[.112,.119,.122];
 const bays=Math.max(1,Math.round(L/3.65)),span=L/bays;
 // Project a folded metal profile. Depths are local to each exterior wall.
 function flashing(g,b,v,d,c){
  g.face(g.len/2,b,g.len,v,d,13,c);
  quad(g.pt(0,b+v),g.pt(g.len,b+v),g.pt(g.len,b+v,d),g.pt(0,b+v,d),13,shade(c,1.27));
  quad(g.pt(0,b),g.pt(g.len,b),g.pt(g.len,b,d),g.pt(0,b,d),13,shade(c,.48))
 }
 if(h<.95||L<1.5){
  for(const g of edges.slice(0,4))if(g.len>.02)flashing(g,H-.06,.08,.09,metal);
  return
 }
 if(id===32||h<3.7){
  // Utility annexes get individual vent screens below a folded coping.
  const w=Math.min(L*.57,1.65),u=L*(.35+.3*r),v=Math.min(.78,h*.42);
  flashing(f,H-.08,.11,.145,rim);
  f.face(u,H-.41-v,w,v,.084,13,shadeLine);
  for(let k=0;k<5;k++){
   const z=H-.41-v+k*v/5;
   quad(p(u-w/2,z,.155),p(u+w/2,z,.155),p(u+w/2,z+v*.14,.09),p(u-w/2,z+v*.14,.09),13,rim)
  }
  f.face(u,H-.41,w+.12,.069,.158,13,stone);
  return
 }
 if(id===28||id===29){
  // Curtain-wall fins or precast ribs on the structural bay lines.
  const n=Math.min(4,bays+1),d=id===28?.27:.42,c=id===28?rim:shade(stone,.92);
  const base=H-Math.max(.46,h-h/Math.max(1,Math.round(h/4.15)));
  for(let j=0;j<n;j++){
   const x=span*Math.round(j*bays/(n-1)),u=Math.max(.09,Math.min(L-.09,x));
   f.face(u,base,.18,H-base,d,13,c);
   for(const a of [u-.09,u+.09])quad(p(a,base),p(a,H),p(a,H,d),p(a,base,d),13,shade(c,.69))
  }
  flashing(f,H-.1,.12,d+.025,metal);
  return
 }
 if(id===31||id===25){
  // Carved corbels and a dark reveal beneath the projecting stone cornice.
  flashing(f,H-.3,.21,.36,stone);
  f.face(L/2,H-.37,L,.07,.184,13,shadeLine);
  const n=Math.min(6,Math.max(2,Math.round(L/2.3)));
  for(let i=0;i<n;i++){
   const x=(i+.5)*L/n;
   quad(p(x-.09,H-.62,.095),p(x+.09,H-.62,.095),p(x+.155,H-.3,.315),p(x-.155,H-.3,.315),13,stone);
   f.face(x,H-.368,.36,.065,.334,13,shade(stone,1.16))
  }
  return
 }
 const style=Math.floor((area*.13+H*1.9+r*93)%4);
 if(style===0&&h>5.3&&bays>1){
  // Projecting brick piers with contrasting capstones.
  const n=Math.min(bays-1,2);
  for(let k=1;k<=n;k++){
   const u=Math.round(k*bays/(n+1))*span,z=Math.min(H-1.43,(o.min||0)+4.1);
   f.face(u,z,.34,H-z-.5,.215,32,tint,.31,(H-z)/3.8);
   for(const a of [u-.17,u+.17])quad(p(a,z),p(a,H-.5),p(a,H-.5,.215),p(a,z,.215),13,shade(metal,.83));
   f.face(u,H-.53,.49,.16,.24,13,stone)
  }
  flashing(f,H-.26,.16,.33,stone)
 }else if(style===1){
  // Profiled metal gutter, stop ends, offset leader and wall straps.
  flashing(f,H-.19,.16,.315,metal);
  const u=r>.5?L-.23:.23,base=Math.min(H-.83,(o.min||0)+3.79);
  f.face(u,H-.38,.23,.21,.23,13,rim);
  f.face(u,base,.118,H-base-.38,.148,13,metal);
  f.face(u-.036,base,.025,H-base-.38,.151,13,rim);
  for(let k=H-.58,n=0;k>base&&n<5;k-=2.8,n++)f.face(u,k,.19,.06,.164,13,shadeLine);
  if(edges[1]&&edges[1].len<=20)flashing(edges[1],H-.19,.16,.315,metal)
 }else if(style===2){
  // Repeating dentils under a contrasting pressed-metal crown.
  const n=Math.max(2,Math.min(8,Math.round(L/1.23)));
  flashing(f,H-.23,.175,.34,rim);
  f.face(L/2,H-.47,L,.24,.091,13,metal);
  for(let i=0;i<n;i++)f.face((i+.5)*L/n,H-.435,Math.min(.36,.47*L/n),.205,.192,13,stone)
 }else{
  // Wrap the cornice around the principal corner, even on irregular lots.
  for(const g of edges.slice(0,2)){
   if(g.len<.45)continue;
   flashing(g,H-.28,.17,.325,stone);
   g.face(g.len/2,H-.49,g.len,.065,.089,13,metal)
  }
 }
}
