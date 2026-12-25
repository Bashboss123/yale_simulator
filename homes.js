// Each address gets its own street-facing bays. Sample road centrelines once,
// since the geometric centre of the longest wall often faces a side alley.
let homeRoadAnchor,homeRoadGrid;
function homeFront(o,y){
 const key=(x,z)=>Math.floor(x/36)*65536+Math.floor(z/36);
 if(!homeRoadGrid||homeRoadAnchor!==lines[lines.length-1]){
  homeRoadAnchor=lines[lines.length-1];homeRoadGrid=new Map();
  for(const l of lines)if(l.campus&&!l.under&&l.w>=4.8){
   for(let i=1;i<l.p.length;i++){
    const a=l.p[i-1],b=l.p[i],n=Math.ceil(dist(a,b)/7);
    for(let j=0;j<n;j++){
     const t=(j+.5)/n,x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]),k=key(x,z);
     if(!homeRoadGrid.has(k))homeRoadGrid.set(k,[]);
     homeRoadGrid.get(k).push([x,z])
    }
   }
  }
 }
 const edges=scienceEdges(o.p,y).filter(f=>f.len>.05).sort((a,b)=>b.len-a.len);
 let best=-Infinity,front=edges[0];
 for(const f of edges){
  if(f.len<2)break;
  const m=f.len/2,[x,,z]=f.pt(m,0),[u,,v]=f.pt(m,0,1),k=key(x,z);
  let score=Math.min(f.len,14)*.65,bonus=0;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const samples=homeRoadGrid.get(k+i*65536+j);
   if(samples)for(const [a,b] of samples){
    const dx=a-x,dz=b-z,d=Math.sqrt(dx*dx+dz*dz);
    if(d>1&&d<44)bonus=Math.max(bonus,(44-d)*((u-x)*dx+(v-z)*dz)/d)
   }
  }
  if(score+bonus>best){
   const [a,,b]=f.pt(m,0,.28);
   if(!passage(a,b)&&!heightAt(a,b)){front=f;best=score+bonus}
  }
 }
 return [front,front===edges[0]]
}
function homeFinish(o,y,top){
 const {id,r,detail}=o.fabric;
 if(o.name||detail!=='Neighborhood'||(id!==26&&id!==30))return;
 const [f,primary]=homeFront(o,y),L=f.len,h=top-y,wood=id===30;
 const rows=Math.max(1,Math.round(h/4.15)),storey=h/rows;
 const bays=Math.max(1,Math.round(L/3.65)),span=L/bays;
 const seed=(r*397.7)%1,trim=wood?[.94,.91,.81]:[.77,.71,.62];
 const paint=[[.12,.26,.235],[.14,.21,.3],[.4,.145,.118],[.32,.34,.21],[.25,.225,.19]][Math.floor(seed*5)];
 const iron=[.11,.13,.14],P=f.pt;
 // Keep projected trim away from the existing centred door surround.
 let picks=[];
 for(let i=0;i<bays;i++){
  if(primary&&i===Math.floor(bays/2)&&rows===1)continue;
  const u=(i+.5)*span,[x,,z]=P(u,0,.4);
  if(!passage(x,z))picks.push(u)
 }
 const row=rows>1?1+Math.floor((rows-1)*(r*19%1)):0;
 const base=row*storey;
 if(!picks.length||L<2||o.min){
  // Tiny outbuildings or single-bay entrances get returned eaves.
  f.block(L/2,h-.18,L,.13,.08,.255,trim);
  for(const s of [.11,.89])f.face(s*L,h-.47,.092,.29,.113,13,paint);
  return
 }
 const u=picks[Math.floor(seed*picks.length)];
 const sill=base+storey*(wood?110:94)/512;
 if(!wood&&seed<.6&&row){
  // Shallow Juliet balcony with stone sill, iron balusters, double rails
  // and returns into the wall. No collision beyond the upper window.
  const w=.255*span,H=Math.min(.97,.27*storey),d=.42;
  quad(P(u-w,sill),P(u+w,sill),P(u+w,sill,d),P(u-w,sill,d),13,trim);
  f.face(u,sill-.135,2*w,.135,d,13,shade(trim,.86));
  for(const a of [H-.036,H-.188])f.face(u,sill+a,w*2,.04,d,13,iron);
  for(let i=-2;i<=2;i++)f.face(u+w*i*.48,sill,.033,H,d+.007,13,iron);
  for(const sign of [-1,1]){
   const x=u+sign*w*.96;
   quad(P(x,sill+H),P(x,sill+H,d),P(x,sill+H-.044,d),P(x,sill+H-.044),13,iron)
  }
 }else if(seed>.72){
  // Tapered window boxes with a turned lip and irregular banks of greenery.
  const w=span*(wood?.25:.22),depth=.34,s=sill-.052;
  f.face(u,s-.23,w*2,.23,depth,13,paint);
  f.face(u,s-.054,w*2+.04,.061,depth+.025,13,trim);
  quad(P(u-w,s),P(u+w,s),P(u+w,s,depth),P(u-w,s,depth),13,[.105,.155,.091]);
  for(const x of [u-w,u+w])quad(P(x,s),P(x,s,depth),P(x,s-.23,depth),P(x,s-.23),13,paint);
  for(let i=0;i<5;i++){
   const x=u+w*(i-2)*.37,H=.13+.12*Math.sin(i*2+seed*52)**2,d=.29+.03*Math.cos(i*6.7);
   quad(P(x-.27*w,s,d),P(x+.26*w,s,d),P(x+.13*w,s+.8*H,d-.13),P(x-.12*w,s+H,d-.11),13,shade([.18,.33,.139],.83+.12*(i%3)))
  }
 }else{
  // Paired traditional canvas hoods, with a darker valance and end cheeks.
  const choice=picks.length>1?[picks[0],picks[picks.length-1]]:[u];
  const cap=base+storey*(wood?425:442)/512;
  for(const x of choice){
   const w=span*(wood?.302:.259),d=.59+.245*seed,b=cap-.36;
   quad(P(x-w,cap),P(x+w,cap),P(x+w,b,d),P(x-w,b,d),13,paint);
   f.face(x,b-.145,2*w,.145,d,13,shade(paint,.75));
   f.face(x,b-.124,2*w,.023,d+.009,13,trim);
   for(const a of [x-w,x+w])quad(P(a,cap),P(a,b,d),P(a,b-.145,d),P(a,b-.145),13,shade(paint,.63))
  }
 }
}
