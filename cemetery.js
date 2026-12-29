// Grove Street Cemetery. The recess in the survey polygon is the High Street
// gateway. Ironwork along Grove, sandstone around the remaining sides.
// https://www.grovestreetcemetery.org/overview and HABS CONN-275, pp. 5–6.
let burialGround=null;
function planCemetery(){
 burialGround=null;
 if(!campusActive)return;
 const gate=buildings.find(o=>o.campus&&o.p.length===4&&dist(o.p[0],campusXY(194.4,-341.5))<.5);
 const yard=parks.find(o=>o.kind==='cemetery'&&o.p.length===10&&dist(o.p[0],campusXY(49.5,-678.7))<1);
 if(!yard||!gate)return;
 const [a,b]=gate.p,L=dist(a,b),cos=(b[0]-a[0])/L,sin=(b[1]-a[1])/L;
 const at=(u,t=0)=>[a[0]+(u+L/2)*cos+(t+2.25)*sin,a[1]+(u+L/2)*sin-(t+2.25)*cos];
 const [x,z]=at(0),p=yard.p,sides=[];
 // Leave the recessed opening between the two battered pylons.
 for(const i of [8,9,0,1,2,3,4]){
  const a=p[i],b=p[(i+1)%p.length],l=dist(a,b),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
  sides.push({a,l,dx,dz,iron:i===8||i===4,at:(d,s=0)=>[a[0]+d*dx-dz*s,a[1]+d*dz+dx*s]})
 }
 burialGround={gate,sides,at,x,z,cos,sin,half:L/2};
 // The survey contains two slightly offset covered paths through this
 // opening. The modeled stone jambs and lintel replace both tunnel shells.
 for(const road of lines)if(road.under&&road.p.every(p=>dist(p,[x,z])<3.5))replacedPassages.add(road);
 // Aim the label, pin and arrival along the passage, not at the plot centroid.
 const i=sites.findIndex(s=>s[0]==='Grove Street Cemetery');
 if(i>=0){sites[i][1]=x;sites[i][2]=z;approaches[i]=at(0,-3.6)}
}
function cemeteryHeight(x,z){
 const g=burialGround;if(!g)return 0;
 const a=x-g.x,b=z-g.z;
 if(a< -154||a>157||b< -341||b>66)return 0;
 const u=Math.abs(a*g.cos+b*g.sin),t=Math.abs(a*g.sin-b*g.cos);
 if(t<=2.37&&u<=g.half+.15)return u<2.05?-1:8.1;
 for(const side of g.sides){
  const X=x-side.a[0],Z=z-side.a[1];
  if(Math.abs(Z*side.dx-X*side.dz)>.36)continue;
  const along=X*side.dx+Z*side.dz;
  if(along>-.36&&along<side.l+.36)return side.iron?2.32:2.65
 }
 return 0
}
function cemeteryEnclosure(){
 const {sides,at,cos,sin,x,z,half}=burialGround;
 const iron=[.096,.119,.125],rust=[.575,.327,.243],lip=[.74,.506,.39],shadow=[.39,.21,.167];
 for(const wall of sides){
  const {at,l,iron:open}=wall,n=Math.ceil(l/(open?2.65:3.75)),span=l/n;
  const h=open?.36:2.49;
  for(let i=0;i<n;i++){
   const d=i*span,e=(i+1)*span,A=ground(...at(d)),B=ground(...at(e));
   group(...at((d+e)/2));
   const P=(f,s,v)=>point(at(d+span*f,s),blend(A,B,f)+v);
   function course(lo,hi,w,c,t=13){
    for(const j of [-w,w])quad(P(0,j,lo),P(1,j,lo),P(1,j,hi),P(0,j,hi),t,c,span/3,(hi-lo)/3);
    quad(P(0,-w,hi),P(0,w,hi),P(1,w,hi),P(1,-w,hi),13,shade(c,1.1))
   }
   course(-.42,h,.235,shade(rust,.9+.045*(i%4)),15);
   course(h,h+.13,.295,lip);
   if(i===0||!open&&i%4===0){
    const [X,Z]=at(d),angle=Math.atan2(wall.dz,wall.dx);
    cube(X,A-.4,Z,.63,.64,h+.57,13,rust,angle);
    cube(X,A+h+.17,Z,.73,.73,.14,13,lip,angle)
   }
   if(!open)continue;
   // Thin rails and paired spear tips read from both sides of the walk.
   for(const y of [.68,1.87,2.08])course(y,y+.062,.045,iron);
   const [X,Z]=at(d);
   cube(X,A+.44,Z,.114,.114,1.92,13,iron,Math.atan2(wall.dz,wall.dx));
   for(let j=0;j<12;j++){
    const f=(j+.5)/12,w=.018/span;
    quad(P(f-w,0,.46),P(f+w,0,.46),P(f+w,0,2.2),P(f-w,0,2.2),13,iron);
    quad(P(f,0,2.12),P(f+2.75*w,0,2.22),P(f,0,2.36),P(f-2.75*w,0,2.22),13,iron)
   }
  }
 }
 group(x,z);
 const level=ground(x,z),angle=Math.atan2(sin,cos);
 const block=(u,y,w,d,h,c,t=0)=>{const [X,Z]=at(u,t);cube(X,level+y,Z,w,d,h,13,c,angle)};
 // Sloping brownstone pylons, recessed panels, flared cornices and winged disk.
 for(const sign of [-1,1]){
  const mid=sign*(half+2.13)/2,w=half-2.13;
  block(mid,-.48,w+.24,4.68,1.05,shadow);
  for(let j=0;j<13;j++){
   block(mid,.57+j*.494,w-.043*j,4.55-.078*j,.494,shade(rust,.95+.04*(j%3)));
  }
  block(mid,6.99,w-.39,3.85,.17,lip);
  block(mid,7.16,w-.16,4,.53,rust);
  block(mid,7.69,w+.15,4.32,.29,lip);
  block(mid,7.98,w+.22,4.42,.12,shadow);
  block(sign*2.18,.31,.31,3.38,5.32,lip);
  for(const face of [-1,1])for(let j=0;j<6;j++){
   const P=(u,v)=>point(at(sign*(u+j*.32),face*1.635),level+v-.038*j);
   quad(P(.29,6.26),P(.58,6.33),P(.6,5.99),P(.31,5.95),13,lip)
  }
 }
 block(0,5.29,5.2,3.11,.33,shadow);block(0,5.62,5.23,3.24,.91,rust);
 block(0,6.53,5.33,3.55,.2,lip);block(0,6.73,5.43,3.69,.14,rust);
 for(const face of [-1,1])for(let i=0;i<20;i++){
  const P=a=>point(at(.36*Math.cos(a),face*1.655),level+6.11+.36*Math.sin(a));
  const o=point(at(0,face*1.655),level+6.11);
  quad(o,P(i*PI/10),P((i+1)*PI/10),o,13,[.77,.49,.21])
 }
}
