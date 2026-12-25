// Court walks follow embedded OSM paths. Millstone placement, heraldic
// designs and masonry dimensions are illustrative.
// branford.yale.edu/about/history and saybrook.yale.edu/about-saybrook/courtyards
function westDetail(o){
 const br=o.name==='Branford College',sy=o.name==='Saybrook College',
       je=o.name==='Jonathan Edwards College',weir=o.name==='Weir Hall';
 if(!(br||sy||je||weir)||o.min||!o.campus)return;
 group(...center(o.p));
 const y=buildingPad(o.p).pad,h=o.h,ivory=[.88,.823,.705],buff=[.692,.615,.512],
       lead=[.189,.22,.223],blue=[.09,.21,.355],gold=[.97,.755,.32],red=[.553,.146,.115];
 // Weir Hall's salvaged Alumni Hall towers along the sculpture garden.
 if(weir){
  const f=landmarkFace(o.p[2],o.p[1],y);
  for(const x of [2.1,f.len-2.1]){
   const [X,,Z]=f.pt(x,0,-2.05);
   if(!inside([X,Z],o.p))continue;
   const ring=Array.from({length:8},(_,i)=>[X+2.04*Math.cos(i*PI/4),Z+2.04*Math.sin(i*PI/4)]);
   for(let i=0;i<8;i++){
    const g=landmarkFace(ring[(i+1)%8],ring[i],y);
    g.face(g.len/2,h-.08,g.len,4.32,0,15,[.92,.76,.66],.46,1);
    g.band(h+.29,.24,.19,buff);
    g.lancet(g.len/2,h+1,.63,2.08,.02,18,.095);
    g.band(h+3.7,.31,.22,ivory);
    g.block(g.len/2,h+4,.82,.89,-.21,.38,buff);
    g.block(g.len/2,h+4.87,.93,.14,-.25,.47,ivory)
   }
   for(let i=1;i<7;i++)quad(point(ring[0],y+h+4.18),point(ring[i],y+h+4.18),point(ring[i+1],y+h+4.18),point(ring[0],y+h+4.18),13,lead)
  }
  return
 }
 function paving(X,Z,dy=.035){
  const p=campusXY(X,Z);
  return point(p,ground(...p)+dy)
 }
 // Two runs of individually jointed flags conform to the walking plane.
 function walk(path,w){
  for(let j=2;j<path.length;j+=2){
   const x=path[j-2],z=path[j-1],u=path[j]-x,v=path[j+1]-z,L=Math.hypot(u,v),n=Math.ceil(L/1.19);
   const pt=(t,s)=>paving(x+(u*t-v*s)/L,z+(v*t+u*s)/L,.033+j*.00036);
   for(let k=0;k<n;k++)for(let side of [-1,1]){
    const l=.012+k*L/n,r=(k+1)*L/n-.012,m=side*.012,b=side*w*.5;
    quad(pt(l,m),pt(l,b),pt(r,b),pt(r,m),13,shade(je?[.59,.575,.541]:[.675,.639,.58],.955+.054*Math.sin(k*81+j*17+side)))
   }
  }
 }
 function millstone(x,z){
  const pt=(i,r,h)=>paving(x+r*Math.cos(i*PI/18),z+r*Math.sin(i*PI/18),h);
  for(let i=0;i<36;i++){
   const a=i+.02,b=i+.98;
   quad(pt(i,.95,.061),pt(i+1,.95,.061),pt(i+1,.11,.061),pt(i,.11,.061),13,lead);
   quad(pt(a,.89,.069),pt(b,.89,.069),pt(b-.7,.166,.069),pt(a-.7,.166,.069),13,shade(buff,.96+.063*Math.sin(i*14)));
   quad(pt(i,.165,.074),pt(i+1,.165,.074),pt(i+1,.101,.074),pt(i,.101,.074),13,ivory);
   quad(pt(i,.11,.057),pt(i+1,.11,.057),pt(i,0,.057),pt(i,0,.057),13,lead)
  }
 }
 if(br){
  walk([-6,-14.8,-65.4,-45.4,-57.7,-58.5,-39,-61.9,-31.2,-61.5,-11.2,-50,-5.4,-41.4,-1.7,-30,-1.5,-22.7,-6,-14.8],2.16);
  millstone(-31.2,-61.5)
 }else if(sy){
  walk([29.7,-78,18.9,-60.3,0,-71,6.6,-82.8,25.2,-71.7],2.03);
  walk([-32.1,-101.5,-23.9,-81.3,-16.7,-93.2,-32.1,-101.5],2.04);
  walk([-39.2,-90.9,-23.9,-81.3],2);
  millstone(-23.9,-81.3);millstone(18.9,-60.3)
 }else{
  walk([-103,11,-61,33,-66,42,-45,52,-41,44],1.98);
  walk([-112,27,-72,48,-68,48,-66,42],1.98)
 }
 const cours=h/Math.round(h/4.15);
 for(const ring of sy?o.holes||[]:[o.p]){
  const reverse=(ring.reduce((s,a,i)=>{const b=ring[(i+1)%ring.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===o.p);
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],L=dist(a,b);
   if(L<11)continue;
   for(const [u,v,open] of wallRuns(a,b,L)){
    if(open||dist(u,v)<8)continue;
    const f=reverse?landmarkFace(v,u,y):landmarkFace(u,v,y);
    const n=Math.round(f.len/3.65),w=f.len/n;
    for(let j=0;j<n;j++){
     const x=(j+.5)*w,[X,,Z]=f.pt(x,0,.32);
     if(passage(X,Z)||collegeTunnels.some(g=>dist([X,Z],g.front)<4.8||dist([X,Z],g.end)<4.8))continue;
     if(sy){
      // Polychrome armorial shields in the spandrels.
      if(j%2)continue;
      const b=cours*1.99;
      f.block(x,b-.59,1.07,1.24,-.01,.187,buff);
      const p=(t,z,d)=>f.pt(x+t,b+z,d);
      for(const [r,d,c] of [[.49,.19,ivory],[.407,.212,j%4?red:blue]]){
       f.face(x,b-r*.31,2*r,1.35*r,d,13,c);
       quad(p(-r,-.31*r,d),p(r,-.31*r,d),p(0,-1.24*r,d),p(0,-1.24*r,d),13,c)
      }
      for(const s of [-1,1])quad(p(0,.24,.23),p(.38*s,.014,.23),p(.38*s,-.12,.23),p(0,.105,.23),13,gold);
      f.block(x,b+.58,1.26,.112,-.01,.277,ivory)
     }else if(br){
      // Paired stone tracery and warm brick spandrels facing Great Court.
      if(i<18||j%3===0)continue;
      f.face(x,cours*.865,w*.9,cours*.28,.026,17,[.86,.735,.691]);
      for(const s of [-1,1])f.lancet(x+s*w*.155,cours*1.21,w*.276,cours*.593,.06,18,.105);
      f.block(x,cours*1.12,w*.765,.135,-.02,.294,ivory)
     }else{
      // JE's shallow projecting oriels get corbelled bases and leaded lights.
      if(j%4===1&&j<n-1){
       for(let k=0;k<3;k++)f.block(x,3.64+k*.17,1.64+k*.37,.173,-.014,.39+k*.21,k===2?ivory:buff);
       for(const s of [-1,1])f.block(x+s*.357,4.44,.084,3.52,.714,.096,ivory);
       f.block(x,6.71,2.14,.113,.716,.106,ivory);
       f.block(x,8.52,2.88,.113,.01,.97,lead)
      }else{
       f.block(x,cours*.813,w*.74,.122,-.01,.205,ivory);
       for(const s of [-1,1])f.block(x+s*w*.35,cours*.756,.125,cours*.061,-.01,.173,buff)
      }
     }
    }
   }
  }
 }
}
