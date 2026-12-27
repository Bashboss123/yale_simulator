// Davenport's side alley. The Yale Library drawing of about 1970 shows a walk between the long
// side wing and the Upper Court, with a flight at the York Street end beside Entry E, a pair of
// curved flights from the Upper Court, and a flight at the foot into the covered way to the Lower
// Court. OpenStreetMap ways 215319827 and 215319829 give the line of the curved flights, and the
// surveyed heights at their ends put the alley .7 to .9 m below the court. The rest is estimated.
const dcFlights=[
 // Foot, direction of climb along u, middle and half width across, number of risers.
 {foot:-16.42,way:1,mid:-21.4,half:2.6,n:7},
 {foot:-78.1,way:-1,mid:-21.1,half:2.45,n:4}
];
// The curved pair: center, radius to the middle of the steps, and which side it stands on.
const dcCurves=[{u:-54.9,v:-14.6,way:-1},{u:-51,v:-14.6,way:1}],dcCurveR=2.75,dcCurveHalf=.95,dcCurveN=6;
const dcTread=.31,dcBow=.3,dcDrop=.86,dcNotch=[-61,-46.35];
// The map stores the alley and the court as two openings that only touch. They are one space.
function joinAlley(o){
 if(o?.name!=='Davenport College'||o.holes.length!==3)return;
 const alley=o.holes.find(r=>r.length===6),lower=o.holes.find(r=>r.length===8),upper=o.holes.find(r=>r.length===12);
 if(!alley||!lower||!upper)return;
 const [P,Q]=[alley[2],alley[3]],meet=(a,b)=>{
  // Carry the notch's side wall on to the alley's near wall.
  const d=[b[0]-a[0],b[1]-a[1]],e=[Q[0]-P[0],Q[1]-P[1]],k=((P[0]-a[0])*e[1]-(P[1]-a[1])*e[0])/(d[0]*e[1]-d[1]*e[0]);
  return [a[0]+k*d[0],a[1]+k*d[1]]
 };
 const court=[...upper.slice(0,8),meet(upper[7],upper[8]),alley[3],alley[4],alley[5],alley[0],alley[1],alley[2],meet(upper[10],upper[9]),upper[10],upper[11]];
 o.holes=[lower,court]
}
const alleyBase=(u,v)=>bareGround(...dcWorld(u,v));
const alleyFloor=()=>alleyBase(-53,-15)-dcDrop;
const alleyStair=id=>id===215319827||id===215319829;
function alleyLocal(x,z){
 if(!campusActive||Math.abs(x-dcOrigin[0]+30)>52||Math.abs(z-dcOrigin[1]+42)>42)return null;
 const p=dcLocal(x,z);return p[0]>-13||p[0]<-80.2||p[1]>-13||p[1]<-29.3?null:p
}
// How far down a curved flight a point is, from 0 at the court to 1 at the foot.
function curveAt(c,u,v){
 const a=(u-c.u)*c.way,b=c.v-v,r=Math.hypot(a,b)-dcCurveR;
 return b<-.02||a<-.02?null:[Math.atan2(b,a)/(PI/2),r]
}
function alleyLevel(x,z){
 const p=alleyLocal(x,z);if(!p)return null;
 const [u,v]=p,T=alleyFloor();
 if(v>-18.72){
  if(u<dcNotch[0]||u>dcNotch[1])return null;
  for(const c of dcCurves){
   const q=curveAt(c,u,v);if(!q||Math.abs(q[1])>dcCurveHalf)continue;
   return T+dcDrop*(1-Math.min(1,Math.ceil(q[0]*dcCurveN+1e-6)/dcCurveN))
  }
  return v<-16.3&&u>-54.95&&u<-50.95?T:null
 }
 for(const f of dcFlights){
  const r=(v-f.mid)/f.half,d=(u-f.foot)*f.way+dcBow*(1-r*r);if(d<0)continue;
  const top=alleyBase(f.foot+f.way*2.6,f.mid),k=Math.ceil(d/dcTread-1e-6);
  return k<=f.n?T+Math.max(1,k)*(top-T)/f.n:null
 }
 return T
}
// The ground itself drops under the alley and the flights.
function alleyDig(x,z){
 const p=alleyLocal(x,z);if(!p)return 0;
 const [u,v]=p;
 return v<-18.5?u<-14.6&&u>-79.6?2:0:u>dcNotch[0]-.4&&u<dcNotch[1]+.4&&v<-15.7?2:0
}
const alleyNear=(x,z,r)=>{
 if(!campusActive||Math.abs(x-dcOrigin[0]+30)>60||Math.abs(z-dcOrigin[1]+42)>50)return false;
 const [u,v]=dcLocal(x,z);return u>-81-r&&u<-12+r&&v>-30-r&&v<-13+r
};
// Railings stand on the retaining walls wherever the ground drops.
function alleyRail(x,z){
 const p=alleyLocal(x,z);if(!p)return false;
 const [u,v]=p,w=.17;
 if(Math.abs(u+15.35)<w&&v<-24&&v>-29.3||Math.abs(v+24)<w&&u<-14.2&&u>-16.6)return true;
 if(v<-19.1||u<dcNotch[0]||u>dcNotch[1])return false;
 if(Math.abs(v+18.75)<w&&(u<-54.4||u>-51.5)||Math.abs(v+16.38)<w&&u>-54.95&&u<-50.95)return true;
 return dcCurves.some(c=>{const q=curveAt(c,u,v);return q&&q[0]>.05&&Math.abs(Math.abs(q[1])-dcCurveHalf-.12)<w})
}
function davenportAlley(){
 if(!campusActive||!buildings.some(o=>o.campus&&o.name==='Davenport College'))return;
 group(...dcWorld(-48,-20));
 const T=alleyFloor(),court=T+dcDrop,iron=[.08,.1,.095],stone=[.72,.68,.6],blue=[.47,.5,.53],brick=[.6,.36,.28],leaf=[.2,.33,.15];
 const P=(u,v,h)=>point(dcWorld(u,v),h),flat=(a,b,c,d,h,col,m=13)=>quad(P(a,b,h),P(c,b,h),P(c,d,h),P(a,d,h),m,col,Math.abs(c-a)/4,Math.abs(d-b)/4);
 const box=(u,v,h,w,l,t,c,m=13)=>cube(...P(u,v,h),w,l,t,m,c,.5);
 // Bluestone flags down the middle, laid in uneven courses, between brick margins and beds.
 const grain=(i,j)=>((i*37+j*61+i*j*7)%11)/11;
 const pave=(u0,u1,v0,v1)=>{
  flat(u0,v0,u1,v1,T-.004,shade(blue,.55));
  const n=Math.max(1,Math.round((u1-u0)/1.15)),k=Math.max(1,Math.round((v1-v0)/.8));
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){
   const w=(u1-u0)/n,l=(v1-v0)/k,off=j%2?w*.36:0,a=Math.max(u0,u0+i*w-off),b=i===n-1?u1:u0+(i+1)*w-off;
   flat(a+.018,v0+j*l+.018,b-.018,v0+(j+1)*l-.018,T,shade(blue,.86+.3*grain(i,j)))
  }
 };
 flat(-79.6,-23.7,-15.4,-18.6,T-.03,shade(brick,.7));flat(-22.7,-29.2,-15.4,-23.6,T-.03,shade(brick,.7));flat(-58,-19.7,-48,-16.2,T-.03,shade(brick,.7));
 pave(-77.3,-15.5,-22.4,-19.95);
 // Flags at the foot of the York Street flight, outside Entry E.
 for(let i=0;i<7;i++)for(let j=0;j<12;j++){
  const a=-14.7+i*.94,b=-29+j*.82,g=(x,y)=>P(x,y,alleyBase(x,y)+.055);
  if(b>-19.9&&(a>-9||a<-14.6))continue;
  quad(g(a,b),g(a+.94,b),g(a+.94,b+.82),g(a,b+.82),13,shade(blue,.5));quad(...[[a+.02,b+.02],[a+.92,b+.02],[a+.92,b+.8],[a+.02,b+.8]].map(q=>P(q[0],q[1],alleyBase(...q)+.062)),13,shade(blue,.84+.3*grain(i,j)))
 }
 for(const [a,b] of [[-77.3,-15.5]])for(const v of [-22.62,-19.73]){flat(a,v-.11,b,v+.11,T+.012,brick)}
 for(const [a,b,c,d] of [[-77.3,-15.5,-23.62,-22.73],[-22.6,-15.5,-29.2,-23.6]]){flat(a,c,b,d,T-.002,[.27,.21,.15])}
 // The near bed stops where the walk opens to the foot of the curved flights.
 for(const [a,b] of [[-78,-55.6],[-50.3,-16.4]])flat(a,-19.62,b,-18.6,T-.002,[.27,.21,.15]);
 pave(-55.6,-50.3,-19.62,-16.4);
 // Rounded box shrubs with uneven, lighter tops.
 const shrub=(u,v,q,i)=>{
  const c=shade(leaf,.85+.45*grain(i,3)),n=9,R=.46*q,H=.82*q,bump=(a,b)=>1+.1*Math.sin(a*3.1+i)+.08*Math.cos(b*5.3+i*2.3+a*4.7);
  const at=(a,b)=>{const t=a*2*PI/n,f=b*PI/8-.35,k=bump(a%n,b);return P(u+Math.cos(t)*Math.cos(f)*R*k,v+Math.sin(t)*Math.cos(f)*R*k,T+H*(.42+.55*Math.sin(f)*k))};
  for(let b=0;b<5;b++)for(let a=0;a<n;a++)quad(at(a,b),at(a+1,b),at(a+1,b+1),at(a,b+1),13,shade(c,.62+.13*b+.16*grain(a+i,b)))
 };
 let i=0;
 for(let u=-75.5;u<-17;u+=1.9){shrub(u,-23.12,.8+.4*grain(i,1),i);i++;if(u<-56.8||u>-50)shrub(u+.6,-19.15,.7+.35*grain(i,2),i);i++}
 for(const [u,v] of [[-17.2,-25.2],[-19.4,-26.6],[-17,-27.7],[-20.9,-24.9]])shrub(u,v,1.35,i++);
 // Bowed steps with paler nosings.
 const step=(a,b,c,g,m,n,h,rise,k)=>{
  quad(P(...a,h-rise-.02),P(...b,h-rise-.02),P(...b,h),P(...a,h),13,shade(stone,.66));
  quad(P(...a,h),P(...b,h),P(...n,h),P(...m,h),13,shade(stone,1.22));
  quad(P(...m,h),P(...n,h),P(...c,h),P(...g,h),13,shade(stone,.95+.03*(k%3)))
 };
 for(const f of dcFlights){
  const top=alleyBase(f.foot+f.way*2.6,f.mid),rise=(top-T)/f.n,N=10,W=(q,d)=>{const r=-1+2*q/N;return [f.foot+f.way*(d-dcBow*(1-r*r)),f.mid+r*f.half]};
  for(let k=0;k<f.n;k++)for(let q=0;q<N;q++){const d=k*dcTread,e=k===f.n-1?d+.7:d+dcTread;step(W(q,d),W(q+1,d),W(q+1,e),W(q,e),W(q,d+.05),W(q+1,d+.05),T+(k+1)*rise,rise,q+k*3)}
 }
 const arc=(c,t,r)=>[c.u+c.way*Math.cos(t*PI/2)*(dcCurveR+r),c.v-Math.sin(t*PI/2)*(dcCurveR+r)];
 for(const c of dcCurves){
  const rise=dcDrop/dcCurveN,n=5;
  for(let k=0;k<dcCurveN;k++)for(let q=0;q<n;q++){
   // Each tread is entered from below, so its riser is on the alley side.
   const t0=k/dcCurveN,t1=(k+1)/dcCurveN,h=court-(k+1)*rise,r=i=>-dcCurveHalf+2*dcCurveHalf*i/n,e=.018;
   if(k===dcCurveN-1)continue;
   step(arc(c,t1,r(q)),arc(c,t1,r(q+1)),arc(c,t0,r(q+1)),arc(c,t0,r(q)),arc(c,t1-e,r(q)),arc(c,t1-e,r(q+1)),h,rise,q+k*2)
  }
  for(let q=0;q<n;q++){const r=i=>-dcCurveHalf+2*dcCurveHalf*i/n,a=arc(c,0,r(q)),b=arc(c,0,r(q+1));quad(P(...a,court-rise-.02),P(...b,court-rise-.02),P(...b,court+.01),P(...a,court+.01),13,shade(stone,.66))}
 }
 // The court's own level carried over the corners the flights leave: turf edged in stone.
 const turf=[.33,.42,.17],[A,B]=dcNotch,edge=(u)=>{
  for(const c of dcCurves){const d=(u-c.u)*c.way;if(d<=0)continue;const o=dcCurveR+dcCurveHalf,i=dcCurveR-dcCurveHalf;return d>o?null:[c.v-Math.sqrt(o*o-d*d),d<i?c.v-Math.sqrt(i*i-d*d):null]}
  return [-18.75,-16.38]
 };
 const cut=150;for(let k=0;k<cut;k++){
  const a=A+(B-A)*k/cut,b=A+(B-A)*(k+1)/cut,m=(a+b)/2,s=edge(m),at=(u,i)=>(edge(u)||edge(m)||[0,0])[i];
  const strip=(p,q,r,t,c)=>{
   const g=[P(a,p,court+.03),P(b,q,court+.03),P(b,r,court+.03),P(a,t,court+.03)];
   if(c!==turf)return quad(...g,13,c);
   for(const i of [0,1,2,2,3,0])vertex(g[i],.5+g[i][0]/N,.5+g[i][2]/N,-1,white)
  };
  if(!s){strip(-18.72,-18.72,-14.4,-14.4,turf);continue}
  if(m<-54.9||m>-51)strip(-18.72,-18.72,at(b,0)||-14.62,at(a,0)||-14.62,turf);
  if(s[1]===null){strip(-14.62,-14.62,-14.3,-14.3,stone);continue}
  strip(at(a,1)??-14.62,at(b,1)??-14.62,-14.4,-14.4,turf)
 }
 // Retaining walls in brick with a stone coping, and iron railings on top.
 const wallRun=(pts,low,top,face=1)=>{
  for(let i=1;i<pts.length;i++){
   const [a,b]=[pts[i-1],pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/L*.13,-(b[0]-a[0])/L*.13],o=(p,k)=>[p[0]+n[0]*k,p[1]+n[1]*k];
   for(const k of [-1,1])quad(P(...o(a,k),low),P(...o(b,k),low),P(...o(b,k),top),P(...o(a,k),top),17,[1,1,1],L/4,(top-low)/4);
   for(const [k,h] of [[1.25,top+.1]]){
    quad(P(...o(a,-k),h),P(...o(b,-k),h),P(...o(b,k),h),P(...o(a,k),h),13,shade(stone,1.1));
    for(const j of [-k,k])quad(P(...o(a,j),h-.12),P(...o(b,j),h-.12),P(...o(b,j),h),P(...o(a,j),h),13,shade(stone,.86))
   }
   const bars=Math.max(1,Math.round(L/.14));
   for(const h of [.2,.98])for(const k of [-.17,.17])quad(P(...o(a,k),top+h),P(...o(b,k),top+h),P(...o(b,k),top+h+.045),P(...o(a,k),top+h+.045),13,iron);
   quad(P(...o(a,-.17),top+1.025),P(...o(b,-.17),top+1.025),P(...o(b,.17),top+1.025),P(...o(a,.17),top+1.025),13,shade(iron,1.6));
   for(let j=0;j<bars;j++){const t=(j+.5)/bars;box(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,top+.1,.02,.02,.9,iron)}
  }
 };
 const low=T-.4;
 for(const c of dcCurves)for(const r of [-dcCurveHalf-.12,dcCurveHalf+.12])wallRun(Array.from({length:11},(_,i)=>arc(c,.04+.96*i/10,r)),low,court);
 wallRun([[-54.9,-16.38],[-51,-16.38]],low,court);wallRun([[A,-18.75],[-54.6,-18.75]],low,court);wallRun([[-51.3,-18.75],[B,-18.75]],low,court);
 const york=alleyBase(-14.5,-26);wallRun([[-15.35,-29.1],[-15.35,-24]],low,york);wallRun([[-15.35,-24],[-14.2,-24]],low,york);
 // A brownstone base with half windows lights the rooms below the side wings.
 const brown=[.56,.41,.33],base=(u0,u1,v,k)=>{
  const h=Math.max(court,alleyBase(u1,v))+.12,n=Math.max(1,Math.round((u1-u0)/3.65)),w=(u1-u0)/n;
  quad(P(u0,v+k*.05,low),P(u1,v+k*.05,low),P(u1,v+k*.05,h),P(u0,v+k*.05,h),15,brown,(u1-u0)/4,.4);
  quad(P(u0,v,h),P(u1,v,h),P(u1,v+k*.09,h),P(u0,v+k*.09,h),13,shade(brown,1.25));quad(P(u0,v+k*.09,h-.1),P(u1,v+k*.09,h-.1),P(u1,v+k*.09,h),P(u0,v+k*.09,h),13,shade(brown,1.12));
  for(let i=0;i<n;i++){const u=u0+(i+.5)*w;box(u,v+k*.07,T+.26,1.3,.07,.6,shade(stone,.95));box(u,v+k*.1,T+.32,1.12,.05,.48,[.12,.15,.17]);for(const d of [-.28,0,.28])box(u+d,v+k*.12,T+.32,.03,.04,.48,stone)}
 };
 base(-78,-22.5,-23.5,1);base(-78,A,-18.85,-1);base(B,-16.5,-19.3,-1);
 // Lanterns on the long wing.
 for(const u of [-28,-44,-54,-68]){box(u,-23.3,T+2.95,.2,.3,.42,[1.5,1.2,.65]);box(u,-23.3,T+3.36,.28,.38,.07,iron);box(u,-23.4,T+2.9,.24,.34,.05,iron)}
}
// The lettered entries. The plan names E, beside the York Street flight, and J, in the corner of
// the Lower Court. The college's list of rooms puts others below F, I, K and L; where those and
// the letters between them open is estimated, following the walls in order.
const dcEntries=[['A',-11.5,-7],['B',-11.6,13],['C',-31,-13.6],['D',-67,-13.4],['E',-19.5,-19.5],['F',-75.2,-6.5],['G',-37,-23.5],['H',-64,-23.5],['I',-87,-10],['J',-94.5,-23.6],['K',-112,-23.6],['L',-121.6,-4]];
function dcDoorAt(x,z,w){
 const [u,v]=dcLocal(x,z);
 for(const [k,a,b] of dcEntries)if(Math.hypot(u-a,v-b)<=w/2+.02)return k;
 // Only the south walls, where the dining hall and Pierson stand, keep a plain door.
 return v>4?'':'none'
}
function entryLetter(f,x,b,k){
 const at=(X,Y)=>f.pt(x+1.95+X,b+1.42+Y,.05),col=[.97,.95,.88];
 f.block(x+1.95,b+1.24,.4,.56,.0,.035,[.09,.15,.13]);f.block(x+1.95,b+1.27,.34,.5,.03,.008,[.12,.2,.17]);
 strokeText(at,k,-.1,-.05,.27,col)
}
