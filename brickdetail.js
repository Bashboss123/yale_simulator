// Georgian court elevations. Bay positions follow the embedded outlines, with
// estimated joinery after https://pierson.yale.edu/ and
// https://davenport.yale.edu/about/photos-davenport-college .
function brickDetail(o){
 const pc=o.name==='Pierson College',dc=o.name==='Davenport College';
 if(!(pc||dc)||!o.campus||o.min||o.h>26)return;
 const {p,h}=o,y=buildingPad(p).pad,levels=Math.round(h/4.15),floor=h/levels;
 const ivory=[.98,.946,.865],shadow=[.68,.628,.532],glass=[.135,.21,.234],pine=[.08,.164,.142],brass=[1,.732,.304],slate=[.23,.25,.282];
 group(...center(p));
 // Paneled entry bays are flush to the wall, separate from usable portals.
 function entry(f,x,b){
  const F=(u,z,w,v,d,c)=>f.face(x+u,b+z,w,v,d,13,c);
  const B=(u,z,w,v,d,c)=>f.block(x+u,b+z,w,v,.064,d-.064,c);
  B(0,-.15,2.55,3.14,.104,ivory);
  F(0,.025,1.62,2.39,.121,pine);
  F(0,.02,.04,2.4,.14,glass);
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    F(s*.406,.153+.75*j,.624,.64,.144,[.196,.285,.239]);
    F(s*.406,.183+.75*j,.55,.58,.151,pine)
   }
   F(s*.103,1.08,.084,.1,.162,brass);
   B(s*1.04,-.09,.31,2.73,.237,ivory);
   B(s*1.04,-.095,.396,.408,.284,shadow);
   B(s*1.04,2.29,.423,.146,.287,shadow);
   // Projecting copper lanterns, with a small amber pane.
   B(s*1.478,1.88,.245,.48,.295,pine);
   F(s*1.478,1.932,.176,.336,.302,[.993,.823,.54]);
   B(s*1.478,2.32,.322,.074,.342,slate)
  }
  B(0,2.405,2.79,.147,.338,ivory);
  if(dc){
   // Semicircular fanlight with radial glazing bars and keystone.
   const a=(j,r,d)=>f.pt(x+r*Math.cos(j*PI/20),b+2.55+r*.85*Math.sin(j*PI/20),d);
   for(let j=0;j<20;j++){
    quad(a(j,1.21,.188),a(j+1,1.21,.188),a(j+1,1.02,.188),a(j,1.02,.188),13,ivory);
    quad(a(j,1.02,.167),a(j+1,1.02,.167),a(0,0,.167),a(0,0,.167),13,glass);
    if(j&&j%2===0)quad(a(j-.108,1.02,.179),a(j+.108,1.02,.179),a(j+.5,.17,.179),a(j-.5,.17,.179),13,ivory)
   }
   B(0,3.38,.224,.286,.266,shadow)
  }else{
   const q=(i,r)=>f.pt(x+i,b+2.55+r,.246);
   quad(q(-1.372,0),q(1.372,0),q(0,.77),q(0,.77),13,shadow);
   for(const s of [-1,1])quad(q(s*1.42,0),q(s*1.42,.128),q(0,.9),q(0,.768),13,ivory)
  }
 }
 for(const ring of pc?[p]:(o.holes||[]).slice(1)){
  const flip=(ring.reduce((s,a,j)=>{let b=ring[(j+1)%ring.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===p);
  for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length];
   if(flip)[a,b]=[b,a];
   if(dist(a,b)<10)continue;
   for(const [A,B,open] of wallRuns(a,b,dist(a,b))){
    if(open||dist(A,B)<10)continue;
    const f=landmarkFace(A,B,y),n=Math.round(f.len/3.65),w=f.len/n;
    for(let j=0;j<n;j++){
     const x=(j+.5)*w,[X,,Z]=f.pt(x,0,.12);
     if(passage(X,Z)||collegeTunnels.some(g=>dist([X,Z],g.front)<5.7||dist([X,Z],g.end)<5.7))continue;
     const [fx,,fz]=f.pt(x,0,1.12);
     const court=dc||(campusOrigin[0]-224-X)*(fx-X)+(campusOrigin[1]-76-Z)*(fz-Z)>0;
     const doorway=court&&f.len>17&&j===Math.floor(n/2)&&w>3.3;
     if(doorway)entry(f,x,ground(X,Z)-y);
     if(dc)continue;
     // Pierson's dark shutters and pale lintels continue around the wings.
     for(let k=doorway?1:0;k<levels;k++){
      const z=k*floor;
      for(const s of [-1,1]){
       const u=x+s*.277*w;
       f.face(u,z+floor*.19,.121*w,.653*floor,.034,13,pine);
       for(const t of [.205,.512,.81])f.face(u,z+t*floor,.119*w,.071,.05,13,[.176,.251,.221])
      }
      f.face(x,z+floor*.51,.36*w,.072,.037,13,ivory);
      f.face(x,z+floor*.839,.452*w,.133,.044,13,ivory);
      if(k)f.face(x,z+floor*.157,.471*w,.124,.06,13,ivory)
     }
     // Close the sides and top of the existing gabled dormers.
     if(j%2&&j<n-1&&dist(A,B)>14){
      const [u,,v]=f.pt(x,h,-1.55);
      if(!inside([u,v],p))continue;
      const q=(s,d,e)=>f.pt(x+s,h+e,d);
      for(const s of [-1,1]){
       quad(q(s*.89,.016,1.71),q(0,.016,2.435),q(0,-3.15,2.435),q(s*.89,-2.34,1.71),13,shade(slate,s===1?1.16:.93));
       quad(q(s*.89,.016,1.71),q(0,.016,2.435),q(0,.016,2.317),q(s*.89,.016,1.592),13,ivory)
      }
      f.face(x,h+.217,.044,1.14,-.155,13,ivory);
      f.face(x,h+.793,1.03,.052,-.156,13,ivory)
     }
    }
   }
  }
 }
}
