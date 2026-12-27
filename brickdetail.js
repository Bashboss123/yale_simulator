// Georgian court elevations. Bay positions follow the embedded outlines, with
// estimated joinery after https://pierson.yale.edu/ and
// https://davenport.yale.edu/about/photos-davenport-college .
function brickDetail(o){
 if(o.name!=='Davenport College'||!o.campus||o.min||o.h>26)return;
 const {p}=o,y=buildingPad(p).pad;
 group(...center(p));
 for(const ring of [p,...o.holes]){
  const flip=(ring.reduce((s,a,j)=>{let b=ring[(j+1)%ring.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===p);
  for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length];
   if(flip)[a,b]=[b,a];
   if(dist(a,b)<9)continue;
   for(const [A,B,open] of wallRuns(a,b,dist(a,b))){
    if(open||dist(A,B)<9)continue;
    const f=landmarkFace(A,B,y),n=Math.round(f.len/3.65),w=f.len/n;
    for(let j=0;j<n;j++){
     const x=(j+.5)*w,[X,,Z]=f.pt(x,0,.12);
     if(passage(X,Z)||collegeTunnels.some(g=>dist([X,Z],g.front)<5.7||dist([X,Z],g.end)<5.7))continue;
     const letter=dcDoorAt(X,Z,w),doorway=letter?letter!=='none':f.len>17&&j===Math.floor(n/2)&&w>3.3;
     if(doorway){const b=ground(X,Z)-y;if(letter)dcEntry(f,x,b,letter);else brickEntry(f,x,b,false)}
    }
   }
  }
 }
}
// Paneled entry bays are flush to the wall.
function brickEntry(f,x,b,dc){
 const ivory=[.98,.946,.865],shadow=[.68,.628,.532],glass=[.135,.21,.234],pine=[.08,.164,.142],brass=[1,.732,.304],slate=[.23,.25,.282];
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
