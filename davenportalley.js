// Davenport's terrace. Between the Upper Court and the long side wing runs a raised walk, one
// story above the court. A pair of curved flights climbs to it, on either side of a landing on
// short round columns. The wing's round white porch stands behind the landing, and a dark green
// door opens below it. All of this follows photographs supplied by the project owner. The Yale
// Library drawing of about 1970 gives the plan: the flights, the steps down to York Street beside
// Entry E and the steps down to the covered way into the Lower Court. OpenStreetMap ways 215319827
// and 215319829 give the line of the curved flights. Heights and the low ranges are estimates.
const dcFlights=[
 // Foot, direction of climb along u, middle and half width across, number of risers.
 {foot:-14.3,way:-1,mid:-21.8,half:2.2,n:14},
 {foot:-79.75,way:1,mid:-21.12,half:2.36,n:17}
];
// The curved pair: center, radius to the middle of the steps, and which side it stands on.
const dcCurves=[{u:-54.9,v:-14.6,way:-1},{u:-51,v:-14.6,way:1}],dcCurveR=2.75,dcCurveHalf=.95,dcCurveN=16;
const dcLead=1.5,dcCurveS=dcLead+dcCurveR*PI/2;
const dcTread=.31,dcBow=.3,dcRise=2.75,dcNotch=[-61,-46.3],dcPorch=[-52.94,-23.5];
// The map draws the college as one block of even height. The photographs show low ranges
// between court and walk, and a taller wing behind, so those become buildings of their own.
function joinAlley(o){
 if(o?.name==='Pierson College'&&o.p.length===13){
  // The map runs this range under the great tower. Two walls on one line flicker, so it ends there.
  const F=rescoFrame('pc');if(dist(F.local(o.p[5]),[5.9,-29.3])<1)o.p.splice(4,4,F.at(7.6,-28.95),F.at(17.95,-29.3));
  return []
 }
 if(o?.name!=='Davenport College'||o.holes.length!==3||o.p.length!==12)return [];
 const lower=o.holes.find(r=>r.length===8);if(!lower)return [];
 const W=list=>list.map(q=>dcWorld(...q)),[a,b,...rest]=o.p;
 o.p=[a,b,...W([[-22.4,-33.87],[-22.4,-27.7],[-8.3,-29],[-8.4,-19.7],[-15.9,-19.6],[-15.9,-15.2],[-11.4,-15.2],[-11.6,22.4],[-73.7,22],[-73.7,17.1],[-75.3,17],[-75.2,-18.72],[-79.8,-18.72],[-79.85,-33.96]]),...rest];
 // Pierson's dining hall closes the end of the Lower Court. The map gives it to Davenport.
 const [l0,l1,l2,l3,l4,l5,l6,l7]=lower,[r0,r1,r2,r3,r4,r5,r6,...r]=rest;
 o.p=[...o.p.slice(0,-rest.length),r0,r1,r2,l5,l4,l3,l2,l1,l0,r6,...r];o.holes=[];
 const make=(range,h,list)=>({...o,mapRecord:0,name:'Davenport '+range,range,h,holes:[],color:null,p:W(list)});
 return [
  make('side wing',15.4,[[-79.85,-23.5],[-22.4,-23.5],[-22.4,-33.9],[-79.85,-33.9]]),
  make('west range',4.3,[[-75.2,-13.35],[-61,-13.4],[-60.95,-18.75],[-75.2,-18.72]]),
  make('east range',4.3,[[-46.3,-13.7],[-15.95,-13.8],[-15.9,-19.6],[-46.3,-19.2]]),
  {...o,mapRecord:0,name:'Pierson dining hall',h:9.9,holes:[],color:null,p:[r3,r4,r5,r6,l0,l7,l6,l5]}
 ]
}
const alleyBase=(u,v)=>bareGround(...dcWorld(u,v));
const alleyFloor=()=>alleyBase(-53,-13)+dcRise;
const alleyStair=id=>id===215319827||id===215319829;
function alleyLocal(x,z){
 if(!campusActive||Math.abs(x-dcOrigin[0]+30)>52||Math.abs(z-dcOrigin[1]+42)>42)return null;
 const p=dcLocal(x,z);return p[0]>-13||p[0]<-80.2||p[1]>-13||p[1]<-29.3?null:p
}
// How far up a curved flight a point is, from 0 at the court to 1 at the landing.
function curveAt(c,u,v){
 const a=(u-c.u)*c.way,b=c.v-v;if(a<-.02||b<-dcLead)return null;
 return b<0?[(dcLead+b)/dcCurveS,a-dcCurveR]:[(dcLead+Math.atan2(b,a)*dcCurveR)/dcCurveS,Math.hypot(a,b)-dcCurveR]
}
function curvePoint(c,s,r){
 const d=s*dcCurveS-dcLead,t=Math.max(0,d)/dcCurveR,R=dcCurveR+r;
 return [c.u+c.way*Math.cos(t)*R,c.v-Math.sin(t)*R-Math.min(0,d)]
}
function flightAt(f,u,v){
 const r=(v-f.mid)/f.half,d=(u-f.foot)*f.way+dcBow*(1-r*r);
 return Math.abs(r)>1.02?null:d<0?0:Math.min(f.n,Math.max(1,Math.ceil(d/dcTread-1e-6)))
}
const flightBase=f=>alleyBase(f.foot-f.way*.9,f.mid);
function alleyLevel(x,z){
 const p=alleyLocal(x,z);if(!p)return null;
 const [u,v]=p,T=alleyFloor();
 if(v>-18.72){
  if(u<dcNotch[0]||u>dcNotch[1])return null;
  for(const c of dcCurves){
   const q=curveAt(c,u,v);if(!q||Math.abs(q[1])>dcCurveHalf)continue;
   return T-dcRise*(1-Math.min(1,Math.max(1,Math.ceil(q[0]*dcCurveN-1e-6))/dcCurveN))
  }
  return v<-16.38&&u>-54.95&&u<-50.95?T:null
 }
 if(Math.hypot(u-dcPorch[0],v-dcPorch[1])<2.22)return T+.13;
 const [york,foot]=dcFlights;
 if(u>-18.8&&v<-24)return null;
 for(const f of [york,foot])if((u-f.foot)*f.way<f.n*dcTread){
  const k=flightAt(f,u,v);if(k===null)return (u-f.foot)*f.way<0?null:T;
  if(!k)return null;const b=flightBase(f);return b+(T-b)*k/f.n
 }
 return T
}
const alleyNear=(x,z,r)=>{
 if(!campusActive||Math.abs(x-dcOrigin[0]+30)>60||Math.abs(z-dcOrigin[1]+42)>50)return false;
 const [u,v]=dcLocal(x,z);return u>-81-r&&u<-12+r&&v>-30-r&&v<-13+r
};
// Railings and walls stand wherever the walk drops to the ground below.
function alleyRail(x,z){
 const p=alleyLocal(x,z);if(!p)return false;
 const [u,v]=p,w=.17;
 if(Math.abs(u+18.86)<w&&v<-24&&v>-29.3||Math.abs(v+24.1)<w&&u<-14.2&&u>-18.9)return true;
 if(v<-19.1||u<dcNotch[0]||u>dcNotch[1])return false;
 if(Math.abs(v+18.75)<w&&(u<-54.9||u>-51)||Math.abs(v+16.38)<w&&u>-54.95&&u<-50.95)return true;
 return dcCurves.some(c=>{const q=curveAt(c,u,v);return q&&q[0]>.03&&Math.abs(Math.abs(q[1])-dcCurveHalf-.12)<w})
}
function davenportAlley(){
 if(!campusActive||!buildings.some(o=>o.range==='side wing'))return;
 group(...dcWorld(-48,-20));
 const T=alleyFloor(),court=T-dcRise,iron=[.055,.065,.065],stone=[.72,.69,.62],blue=[.47,.5,.53],brick=[.6,.36,.28],leaf=[.2,.33,.15],soil=[.27,.21,.15],pearl=[.95,.93,.87],angle=.5;
 const P=(u,v,h)=>point(dcWorld(u,v),h),flat=(a,b,c,d,h,col,m=13)=>quad(P(a,b,h),P(c,b,h),P(c,d,h),P(a,d,h),m,col,Math.abs(c-a)/4,Math.abs(d-b)/4);
 const box=(u,v,h,w,l,t,c,m=13)=>cube(...P(u,v,h),w,l,t,m,c,angle);
 // Bluestone flags laid in uneven courses.
 const grain=(i,j)=>((i*37+j*61+i*j*7)%11)/11;
 const pave=(u0,u1,v0,v1,h=T,L=1.15,W=.8)=>{
  flat(u0,v0,u1,v1,h-.004,shade(blue,.55));
  const n=Math.max(1,Math.round((u1-u0)/L)),k=Math.max(1,Math.round((v1-v0)/W));
  for(let j=0;j<k;j++)for(let i=0;i<=n;i++){
   const w=(u1-u0)/n,l=(v1-v0)/k,off=(j*.37%1)*w,a=Math.max(u0,u0+i*w-off),b=Math.min(u1,u0+(i+1)*w-off);if(b-a<.08)continue;
   const g=grain(i,j);flat(a+.014,v0+j*l+.014,b-.014,v0+(j+1)*l-.014,h,g>.8?[.60,.55,.46]:shade(blue,.84+.32*g))
  }
 };
 // The walk, and under it the garden beds along the walls.
 flat(-74.7,-23.6,-18.75,-18.66,T-.03,shade(brick,.7));flat(-22.7,-29.2,-18.75,-23.5,T-.03,shade(brick,.7));
 pave(-74.6,-18.8,-22.5,-19.75);pave(-55.4,-50.4,-23.5,-22.5);pave(-39.9,-37.3,-23.5,-22.5);pave(-54.95,-50.95,-19.75,-16.3);
 for(const [a,b] of [[-74.6,-55.5],[-50.3,-40],[-37.2,-18.8]])flat(a,-23.5,b,-22.62,T-.002,soil);
 for(const [a,b] of [[-74.6,-55.05],[-50.85,-18.8]])flat(a,-19.65,b,-18.66,T-.002,soil);
 flat(-22.5,-29.2,-18.9,-23.55,T-.002,soil);
 for(const [a,b,v] of [[-74.6,-55.4,-22.56],[-50.4,-39.9,-22.56],[-37.3,-18.8,-22.56],[-74.6,-55,-19.7],[-50.9,-18.8,-19.7]])flat(a,v-.06,b,v+.06,T+.012,brick);
 // The flagged court in front, and the flags at the foot of the York Street steps.
 pave(-61,-46.3,-18.7,-11.7,court+.045,1.5,.95);
 const york=alleyBase(-13.4,-24);
 for(let i=0;i<11;i++)for(let j=0;j<12;j++){
  const a=-18.7+i*.94,b=-29+j*.82,g=(x,y,k)=>P(x,y,Math.max(alleyBase(x,y),york-.05)+k);
  if(a>-8.5||b>-19.9||b>-24.5&&a<-14.5)continue;
  quad(g(a,b,.05),g(a+.94,b,.05),g(a+.94,b+.82,.05),g(a,b+.82,.05),13,shade(blue,.5));quad(...[[a+.02,b+.02],[a+.92,b+.02],[a+.92,b+.8],[a+.02,b+.8]].map(q=>g(q[0],q[1],.058)),13,shade(blue,.84+.3*grain(i,j)))
 }
 // Rounded box shrubs with uneven, lighter tops.
 const shrub=(u,v,q,i)=>{
  const c=shade(leaf,.85+.45*grain(i,3)),n=9,R=.46*q,H=.82*q,bump=(a,b)=>1+.1*Math.sin(a*3.1+i)+.08*Math.cos(b*5.3+i*2.3+a*4.7);
  const at=(a,b)=>{const t=a*2*PI/n,f=b*PI/8-.35,k=bump(a%n,b);return P(u+Math.cos(t)*Math.cos(f)*R*k,v+Math.sin(t)*Math.cos(f)*R*k,T+H*(.42+.55*Math.sin(f)*k))};
  for(let b=0;b<5;b++)for(let a=0;a<n;a++)quad(at(a,b),at(a+1,b),at(a+1,b+1),at(a,b+1),13,shade(c,.62+.13*b+.16*grain(a+i,b)))
 };
 let i=0;
 for(let u=-73.6;u<-19.6;u+=1.9){
  if(!(u>-56.2&&u<-49.6)&&Math.abs(u+38.6)>1.7)shrub(u,-23.08,.72+.35*grain(i,1),i);i++;
  if(u<-61.4||u>-46)shrub(u+.6,-19.15,.6+.3*grain(i,2),i);i++
 }
 for(const [u,v] of [[-20.2,-25.2],[-21.4,-26.6],[-20,-27.7]])shrub(u,v,1.3,i++);
 // Steps with paler nosings.
 const step=(a,b,c,g,m,n,h,rise,k)=>{
  quad(P(...a,h-rise-.02),P(...b,h-rise-.02),P(...b,h),P(...a,h),13,shade(stone,.62));
  quad(P(...a,h),P(...b,h),P(...n,h),P(...m,h),13,shade(stone,1.2));
  quad(P(...m,h),P(...n,h),P(...c,h),P(...g,h),13,shade(stone,.93+.03*(k%3)))
 };
 for(const f of dcFlights){
  const base=flightBase(f),rise=(T-base)/f.n,N=10,W=(q,d)=>{const r=-1+2*q/N;return [f.foot+f.way*(d-dcBow*(1-r*r)),f.mid+r*f.half]};
  for(let k=0;k<f.n;k++)for(let q=0;q<N;q++){const d=k*dcTread,e=k===f.n-1?d+.75:d+dcTread;step(W(q,d),W(q+1,d),W(q+1,e),W(q,e),W(q,d+.05),W(q+1,d+.05),base+(k+1)*rise,rise,q+k*3)}
 }
 // A railing with thin bars between two points, each with its own height.
 const rail=(a,b,ha,hb,{posts=true}={})=>{
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.03)return;const n=[(b[1]-a[1])/L*.022,-(b[0]-a[0])/L*.022],o=(p,k)=>[p[0]+n[0]*k,p[1]+n[1]*k];
  for(const [h,t] of [[.14,.035],[.9,.05]]){
   for(const k of [-1,1])quad(P(...o(a,k),ha+h),P(...o(b,k),hb+h),P(...o(b,k),hb+h+t),P(...o(a,k),ha+h+t),13,iron);
   quad(P(...o(a,-1),ha+h+t),P(...o(b,-1),hb+h+t),P(...o(b,1),hb+h+t),P(...o(a,1),ha+h+t),13,shade(iron,1.7))
  }
  const bars=Math.max(1,Math.round(L/.125));
  for(let j=0;j<bars;j++){const t=(j+.5)/bars;box(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,ha+(hb-ha)*t+.03,.016,.016,.88,iron)}
  if(posts)box(...a,ha,.05,.05,1.02,iron)
 };
 // The curved flights stand on brick, with a stone string under the railing.
 for(const c of dcCurves){
  const N=dcCurveN,rise=dcRise/N,n=5,edge=q=>-dcCurveHalf+2*dcCurveHalf*q/n,at=(k,r)=>curvePoint(c,k/N,r);
  for(let k=0;k<N;k++){
   const h=court+(k+1)*rise,e=.09;
   for(let q=0;q<n;q++)step(at(k,edge(q)),at(k,edge(q+1)),at(k+1,edge(q+1)),at(k+1,edge(q)),at(k+e,edge(q)),at(k+e,edge(q+1)),h,rise,q+k*2);
   for(const s of [-1,1])for(const t of [0,.5]){
    const r=s*(dcCurveHalf+.12),A=at(k+t,r),B=at(k+t+.5,r),I=at(k+t,s*(dcCurveHalf-.01)),J=at(k+t+.5,s*(dcCurveHalf-.01)),ha=court+(k+t+1)*rise+.03,hb=ha+rise/2,low=court-.3;
    quad(P(...A,low),P(...B,low),P(...B,hb-.16),P(...A,ha-.16),17,white,.05,(ha-low)/4);
    quad(P(...A,ha-.16),P(...B,hb-.16),P(...B,hb),P(...A,ha),13,shade(stone,.9));quad(P(...A,ha),P(...B,hb),P(...J,hb),P(...I,ha),13,shade(stone,1.12));quad(P(...I,ha-.3),P(...J,hb-.3),P(...J,hb),P(...I,ha),13,shade(stone,.8));
    rail(at(k+t,s*(dcCurveHalf+.06)),at(k+t+.5,s*(dcCurveHalf+.06)),ha,hb,{posts:!t&&k%4===0})
   }
  }
 }
 // Brick retaining walls with a stone coping and iron on top.
 const wallRun=(a,b,low,top,railed=true)=>{
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/L*.13,-(b[0]-a[0])/L*.13],o=(p,k)=>[p[0]+n[0]*k,p[1]+n[1]*k];
  for(const k of [-1,1])quad(P(...o(a,k),low),P(...o(b,k),low),P(...o(b,k),top),P(...o(a,k),top),17,white,L/4,(top-low)/4);
  quad(P(...o(a,-1.3),top+.1),P(...o(b,-1.3),top+.1),P(...o(b,1.3),top+.1),P(...o(a,1.3),top+.1),13,shade(stone,1.1));
  for(const j of [-1.3,1.3])quad(P(...o(a,j),top-.04),P(...o(b,j),top-.04),P(...o(b,j),top+.1),P(...o(a,j),top+.1),13,shade(stone,.86));
  if(railed)for(let j=0,m=Math.ceil(L/1.6);j<m;j++){const q=t=>[a[0]+(b[0]-a[0])*t/m,a[1]+(b[1]-a[1])*t/m];rail(q(j),q(j+1),top+.1,top+.1)}
 };
 const low=court-.4;
 wallRun([dcNotch[0],-18.75],[-54.95,-18.75],low,T);wallRun([-50.95,-18.75],[dcNotch[1],-18.75],low,T);
 wallRun([-18.86,-29.1],[-18.86,-24.1],york-.4,T);
 {
  const f=dcFlights[0],base=flightBase(f),rise=(T-base)/f.n;
  for(let k=0;k<f.n;k++){const a=[f.foot-k*dcTread,-24.1],b=[a[0]-dcTread,-24.1],h=base+(k+1)*rise+.05;quad(P(...a,york-.4),P(...b,york-.4),P(...b,h+rise),P(...a,h),17,white,.08,.4);quad(P(a[0],-24.2,york-.4),P(b[0],-24.2,york-.4),P(b[0],-24.2,h+rise),P(a[0],-24.2,h),17,white,.08,.4);quad(P(a[0],-24,h),P(b[0],-24,h+rise),P(b[0],-24.22,h+rise),P(a[0],-24.22,h),13,shade(stone,1.1));rail(a,b,h,h+rise,{posts:k%4===0})}
 }
 // The landing: a thick stone edge on short round columns, open underneath.
 const [cx]=dcPorch,turned=(u,v,h,rows,col,n=14)=>{for(let j=1;j<rows.length;j++)for(let k=0;k<n;k++){const q=(i,m)=>{const t=m*2*PI/n;return P(u+rows[i][1]*Math.cos(t),v+rows[i][1]*Math.sin(t),h+rows[i][0])};quad(q(j-1,k),q(j-1,k+1),q(j,k+1),q(j,k),13,shade(rows[j][2]||col,.88+.14*Math.cos((k+.5)*2*PI/n-.8)))}};
 box(cx,-16.52,T-.42,4.3,.5,.42,shade(stone,.92));box(cx,-16.46,T-.14,4.5,.68,.16,shade(stone,1.12));flat(-54.95,-18.7,-50.95,-16.4,T-.42,shade(pearl,.72));
 const column=(u,v,h,H,r,col)=>{box(u,v,h,2.5*r,2.5*r,.1,shade(col,.95));turned(u,v,h,[[.1,r*1.2],[.17,r*1.22],[.22,r*1.02],[H*.4,r],[H-.24,r*.88],[H-.2,r*1.0],[H-.16,r*.9],[H-.1,r*1.2]],col);box(u,v,h+H-.1,2.55*r,2.55*r,.1,col)};
 for(const a of [-1.86,-1.18,1.18,1.86])column(cx+a,-16.56,court+.03,2.31,.19,shade(stone,1.05));
 for(const s of [-1,1])quad(P(cx+s*1.99,-16.6,low),P(cx+s*1.99,-18.75,low),P(cx+s*1.99,-18.75,T-.4),P(cx+s*1.99,-16.6,T-.4),17,white,.55,.7);
 flat(-54.95,-18.7,-50.95,-16.35,court+.05,shade(blue,.8));box(cx,-17.55,T-.62,.24,.24,.2,[1.5,1.24,.72]);
 // The dark green door below, a white frame and a leaded amber light beside it.
 const under=landmarkFace(dcWorld(-54.94,-18.68),dcWorld(-50.94,-18.68),court),D=2-.3;
 under.face(2,0,4,dcRise-.4,.01,17,white,1,.6);
 for(const [a,w,h] of [[-.62,.13,2.36],[.6,.13,2.36],[1.18,.11,2.36]])under.block(D+a,.04,w,h,.0,.1,pearl);
 under.block(D+.28,2.27,1.93,.17,0,.13,pearl);under.face(D,.06,1.1,2.2,.03,13,[.05,.10,.085]);
 for(const s of [-1,1])for(const [y,v] of [[.2,.55],[.88,.72],[1.72,.36]]){under.face(D+s*.24,y,.38,v,.04,13,[.035,.075,.062]);under.face(D+s*.24,y+.03,.32,v-.06,.045,13,[.065,.125,.105])}
 under.face(D+.89,.62,.44,1.6,.03,13,[1.42,.98,.36]);under.face(D+.89,.06,.44,.5,.03,13,pearl);
 for(const [y,q] of [[1.0,.17],[1.42,.17],[1.84,.17]])for(let k=0;k<4;k++){const c=(j,r)=>under.pt(D+.89+Math.cos(j*PI/2)*r,y+Math.sin(j*PI/2)*r*1.25,.045);quad(c(k,q),c(k,q+.018),c(k+1,q+.018),c(k+1,q),13,iron)}
 for(const a of [.82,.96])under.face(D+a,.62,.012,1.6,.042,13,iron);
 dcOpening('H',under,D,.06,{w:.5,h:2.16,low:true,leaf:'green'});
 // Iron along the landing with an urn at each post, and a lantern at both corners.
 for(let j=0;j<4;j++)rail([-54.9+j,-16.4],[-53.9+j,-16.4],T+.02,T+.02);
 const urn=(u,v,h)=>{box(u,v,h,.2,.2,.1,iron);turned(u,v,h+.1,[[0,.09],[.05,.05],[.12,.13],[.26,.16],[.34,.11],[.38,.15],[.41,.08],[.5,.02]],iron,10)};
 const lantern=(u,v,h)=>{turned(u,v,h,[[0,.09],[.12,.045],[.95,.035],[1.0,.09],[1.04,.04]],iron,8);box(u,v,h+1.04,.2,.2,.32,[1.55,1.28,.78]);for(const a of [-1,1])for(const b of [-1,1])box(u+a*.1,v+b*.1,h+1.04,.02,.02,.34,iron);box(u,v,h+1.36,.27,.27,.04,iron);turned(u,v,h+1.4,[[0,.13],[.12,.06],[.16,.02],[.24,.01]],iron,8)};
 for(const u of [-54.9,-50.95]){lantern(u,-16.4,T+1);for(const [a,b] of [[0,-2.35]])urn(u+a,-16.4+b,T+1.05)}
 for(const u of [-53.6,-52.3])urn(u,-16.4,T+.98);
 for(const u of [-60.9,-57.6,-48.2,-46.4])urn(u,-18.75,T+1.08);
 // The round porch: six Ionic columns under a curved entablature.
 const [pu,pv]=dcPorch,H=2.92,R=1.86,ring=(r,h0,h1,r1,col,from=0,to=PI,n=22)=>{for(let k=0;k<n;k++){const q=(j,r,h)=>{const t=from+(to-from)*j/n;return P(pu+r*Math.cos(t),pv+r*Math.sin(t),T+h)};quad(q(k,r,h0),q(k+1,r,h0),q(k+1,r1,h1),q(k,r1,h1),13,shade(col,.9+.14*Math.cos((k+.5)*PI/n-.9)))}};
 ring(2.24,0,.13,2.24,stone);ring(2.24,.13,.131,0,shade(stone,1.1));
 for(const t of [.02,.36,.66,PI-.66,PI-.36,PI-.02]){
  const u=pu+R*Math.cos(t),v=pv+Math.max(.1,R*Math.sin(t));
  box(u,v,T+.13,.4,.4,.08,pearl);turned(u,v,T+.21,[[0,.2],[.06,.21],[.1,.17],[.9,.165],[H-.62,.14],[H-.58,.155]],pearl,14);
  box(u,v,T+H-.38,.36,.3,.07,pearl);for(const s of [-1,1])turned(u+s*.17,v,T+H-.46,[[0,.04],[.02,.075],[.12,.075],[.14,.04]],pearl,8);box(u,v,T+H-.31,.4,.36,.07,pearl)
 }
 ring(R+.2,H-.24,H+.06,R+.2,pearl);ring(R-.2,H-.24,H+.06,R-.2,shade(pearl,.8));ring(R-.2,H-.24,H-.239,R+.2,shade(pearl,.75));
 ring(R+.24,H+.06,H+.1,R+.24,pearl);ring(R+.2,H+.1,H+.26,R+.38,pearl);ring(R+.42,H+.26,H+.38,R+.42,pearl);ring(R+.42,H+.38,H+.381,0,shade(pearl,.86));ring(R-.2,H-.02,H-.019,0,shade(pearl,.82));
 for(let k=0;k<30;k++){const t=(k+.5)*PI/30;box(pu+(R+.27)*Math.cos(t),pv+(R+.27)*Math.sin(t),T+H+.1,.07,.07,.09,pearl)}
 box(pu,pv+.9,T+H-.42,.26,.26,.3,[1.5,1.22,.7]);
 // Its door, under a wide fanlight.
 const f=landmarkFace(dcWorld(pu-2,pv+.12),dcWorld(pu+2,pv+.12),T);
 f.face(2,0,3.2,H-.02,.0,13,pearl);
 for(const s of [-1,1]){f.block(2+s*.93,.13,.24,2.02,.0,.09,pearl);f.face(2+s*1.28,.62,.3,1.45,.02,13,[.16,.22,.25]);for(let k=1;k<4;k++)f.face(2+s*1.28,.62+k*.36,.3,.03,.03,13,pearl)}
 f.face(2,.13,1.5,2.02,.02,13,[.05,.075,.075]);for(const s of [-1,1])for(const [y,v] of [[.28,.56],[.98,.98]])f.face(2+s*.37,y,.52,v,.03,13,[.085,.12,.115]);f.face(2,.13,.03,2.02,.035,13,iron);
 f.block(2,2.15,2.1,.1,0,.1,pearl);
 for(let k=0;k<18;k++){const c=(j,r,z)=>f.pt(2+r*Math.cos(j*PI/18),2.25+r*.6*Math.sin(j*PI/18),z);quad(c(k,.98,.02),c(k+1,.98,.02),c(k+1,0,.02),c(k,0,.02),13,[.17,.23,.26]);quad(c(k,.98,.07),c(k+1,.98,.07),c(k+1,1.1,.07),c(k,1.1,.07),13,pearl);if(k%3===0)quad(c(k-.1,.96,.05),c(k+.1,.96,.05),c(k+.1,.1,.05),c(k-.1,.1,.05),13,pearl)}
 dcOpening('H',f,2,.13,{w:.74,h:2,leaf:'dark',step:.01});
 // White benches on the walk, and a tree in each corner of the court beside the flights.
 for(const [u,a] of [[-58.2,0],[-47.9,0]]){const v=-19.35;box(u,v,T+.42,1.5,.42,.05,pearl);box(u,v+.2,T+.86,1.5,.05,.07,pearl);for(let k=0;k<11;k++)box(u-.68+k*.136,v+.2,T+.46,.035,.03,.42,pearl);for(const s of [-1,1])for(const z of [-.18,.18])box(u+s*.7,v+z,T,.06,.06,.42,pearl)}
 for(const [u,v] of [[-59.9,-16.9],[-47.1,-16.9]])trees.push([...dcWorld(u,v),5.4])
}
// The low ranges and the taller wing around the terrace.
function dcRange(o){
 if(!o.range)return false;
 const y=buildingPad([dcWorld(-60,-8),dcWorld(-50,-8),dcWorld(-50,-4)]).pad,court=alleyFloor()-dcRise,wing=o.range==='side wing',[A,B,C,D]=o.p;
 o.fabric.detail='Residential';group(...center(o.p));
 const pearl=[.973,.942,.845],green=[.10,.17,.15],slate=[.33,.35,.38],brown=[.50,.35,.28],stone=[.72,.69,.62],glass=[.16,.22,.25];
 // One brick front with windows. The first row may be brownstone with white shutters.
 const front=(a,b,base,rows,r,{low=base-1.4,white:pale=true,brownstone=false,keep=()=>true}={})=>{
  const f=landmarkFace(a,b,base),L=f.len,n=Math.max(1,Math.round(L/3.65)),w=L/n;
  if(base>low)f.face(L/2,low-base,L,base-low,0,brownstone?15:17,brownstone?brown:white,L/4,(base-low)/4);
  f.face(L/2,0,L,rows*r,0,26,white,n,rows);
  for(let j=0;j<n;j++)for(let k=0;k<rows;k++){
   const x=(j+.5)*w,h=k*r,[X,,Z]=f.pt(x,0,.12);
   if(brownstone&&!k){for(const [q,s,b,t] of [[-.5,.31,0,1],[.5,.31,0,1]])f.face(x+q*w-(q>0?1:-1)*s*w/4,b*r,s*w/2,t*r,.014,15,brown,.2,.7);f.face(x,0,w*.7,r*.15,.012,15,brown,.6,.12);f.face(x,r*.87,w*.7,r*.13,.012,15,brown,.6,.1)}
   if(!keep(X,Z)&&!k)continue;
   f.block(x,h+r*.17,w*.459,.12,-.007,.158,pearl);f.face(x,h+r*.503,.34*w,.073,.032,13,pearl);f.face(x,h+r*.833,.428*w,.114,.038,13,pearl);
   if(!k&&pale)for(const s of [-1,1]){const t=x+s*.273*w;f.face(t,h+r*.19,w*.138,r*.655,.046,13,[.93,.93,.9]);for(let z=.23;z<.82;z+=.062)f.face(t,h+r*z,w*.112,.05,.058,13,[.74,.75,.73])}
  }
  return f
 };
 // A slate slope between eaves and ridge.
 const slope=(a,b,c,d)=>quad(a,b,c,d,34,slate,dist([a[0],a[2]],[b[0],b[2]])/5,1.3);
 if(wing){
  const T=alleyFloor(),r=(o.h-dcRise)/4,top=T+4*r,L=(p,h)=>point(dcWorld(...p),h);
  const f=front(A,B,T,4,r,{low:T,brownstone:true,keep:(x,z)=>{const u=dcLocal(x,z)[0];return Math.abs(u-dcPorch[0])>1.7&&Math.abs(u+38.6)>1.4}});
  // Only the foot of the alley is low enough to show the wall under the terrace.
  f.face(3.1,court-.4-T,6.2,T-court+.4,0,15,brown,1.6,(T-court+.4)/4);
  front(C,D,T,4,r,{low:court-1.6,brownstone:true});
  for(const [a,b] of [[B,C],[D,A]])front(a,b,T,4,r,{low:court-1.6});
  // Entry G keeps the ordinary doorway of the courts.
  dcEntry(f,41.26,.03,'G');
  for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]]){
   const g=landmarkFace(a,b,T);g.band(4*r-.16,.24,.34,pearl);g.band(4*r-.42,.12,.2,pearl);g.band(r-.05,.12,.09,shade(brown,1.2));
   for(let x=.3;x<g.len;x+=.42)g.face(x,4*r-.3,.2,.13,.24,13,pearl)
  }
  // Hipped slate up to a flat deck with a white lattice railing, and brick chimneys.
  const e=.3,U0=-79.85-e,U1=-22.4+e,V1=-23.5+e,V0=-33.9-e,q=3.1,up=2.5,E=[[U0,V1],[U1,V1],[U1,V0],[U0,V0]],K=[[U0+q,V1-q],[U1-q,V1-q],[U1-q,V0+q],[U0+q,V0+q]];
  for(let k=0;k<4;k++){const m=(k+1)%4;slope(L(E[k],top+.1),L(E[m],top+.1),L(K[m],top+up),L(K[k],top+up))}
  quad(...K.map(p=>L(p,top+up)),13,shade(slate,.75));
  for(let k=0;k<4;k++){
   const m=(k+1)%4,g=landmarkFace(dcWorld(...K[k]),dcWorld(...K[m]),top+up),n=Math.max(1,Math.round(g.len/1.3)),w=g.len/n;
   for(const h of [.08,.72])g.block(g.len/2,h,g.len,.07,-.04,.08,pearl);
   for(let j=0;j<n;j++){g.block(j*w,0,.09,.86,-.05,.1,pearl);const z=0,c=[g.pt(j*w,.15,z),g.pt((j+1)*w,.15,z),g.pt((j+1)*w,.72,z),g.pt(j*w,.72,z)],t=.05;for(const [i0,i1] of [[0,2],[1,3]]){const a=c[i0],b=c[i1];quad([a[0],a[1]-t,a[2]],[b[0],b[1]-t,b[2]],[b[0],b[1]+t,b[2]],[a[0],a[1]+t,a[2]],13,pearl)}}
  }
  for(const u of [-77.6,-63,-41.5,-24.6]){cube(...L([u,-28.7],top+.6),1.5,.95,up+2,17,white,.5);cube(...L([u,-28.7],top+up+2.6),1.7,1.15,.16,13,stone,.5);for(const s of [-.35,.35])cube(...L([u+s,-28.7],top+up+2.76),.3,.3,.34,13,brown,.5)}
  return true
 }
 // A low range: one floor, a gable toward the terrace steps with a chimney on it.
 const west=o.range==='west range',top=court+o.h,rise=2.1,inner=west?-60.97:-46.3,outer=west?-75.2:-15.9,vs=west?-13.38:-13.75,vn=west?-18.74:-19.4,mid=(vs+vn)/2,G=(u,v,h)=>point(dcWorld(u,v),h);
 const f=front(A,B,court+.05,1,o.h-.05,{low:court-1});
 const door=west?'D':'C',n=Math.round(f.len/3.65),w=f.len/n,j=west?2:2;
 dcEntry(f,(j+.5)*w,ground(...dcWorld(west?-68:-35,-12.8))-court-.05,door);
 const back=landmarkFace(dcWorld(Math.max(inner,outer),vn),dcWorld(Math.min(inner,outer),vn),court);back.face(back.len/2,-1,back.len,o.h+1,.01,17,white,back.len/4,1.3);
 const end=west?landmarkFace(dcWorld(inner,vs),dcWorld(inner,vn),court):landmarkFace(dcWorld(inner,vn),dcWorld(inner,vs),court),W=end.len,z=.02;
 end.face(W/2,-1,W,o.h+1,z,17,white,W/4,1.3);quad(end.pt(0,o.h,z),end.pt(W,o.h,z),end.pt(W/2,o.h+rise,z),end.pt(W/2,o.h+rise,z),17,white,1.3,.5);
 for(const s of [0,1]){const a=s?W:0,k=s?1:-1;for(const [d0,d1] of [[-.32,.14]]){quad(end.pt(a+k*.12,o.h-.02,d0),end.pt(a+k*.12,o.h-.02,d1),end.pt(W/2,o.h+rise+.12,d1),end.pt(W/2,o.h+rise+.12,d0),13,shade(stone,1.05));quad(end.pt(a+k*.12,o.h-.2,d1),end.pt(a+k*.12,o.h-.02,d1),end.pt(W/2,o.h+rise+.12,d1),end.pt(W/2,o.h+rise-.06,d1),13,stone)}}
 for(const g of [f,back]){g.band(o.h-(g===f?.23:.18),.2,.26,pearl);for(let x=.3;g===f&&x<g.len;x+=.42)g.face(x,o.h-.34,.2,.11,.2,13,pearl)}
 const cu=inner+(west?-1:1)*.45;cube(...G(cu,mid,court+o.h+.4),.95,1.7,rise+1.1,17,white,.5);cube(...G(cu,mid,top+rise+1.45),1.15,1.9,.16,13,stone,.5);
 for(const [v,s] of [[vs+.3,1],[vn-.3,-1]])slope(G(inner,v,top+.04),G(outer,v,top+.04),G(outer,mid,top+rise),G(inner,mid,top+rise));
 return true
}
// The lettered entries. The plan names E, beside the York Street flight, and J, in the corner of
// the Lower Court. The college's list of rooms puts others below F, I, K and L; where those and
// the letters between them open is estimated, following the walls in order.
const dcEntries=[['A',-11.5,-7],['B',-11.6,13],['F',-75.2,-6.5],['I',-87,-10],['J',-94.5,-23.6],['K',-112,-23.6],['L',-121.6,-4],['E',-8.4,-24.6]];
function dcDoorAt(x,z,w){
 const [u,v]=dcLocal(x,z);
 for(const [k,a,b] of dcEntries)if(Math.hypot(u-a,v-b)<=w/2+.02)return k;
 // C, D, G and H are drawn with their own ranges, and nothing else pretends to be a door.
 return 'none'
}
function entryLetter(f,x,b,k){
 const at=(X,Y)=>f.pt(x+1.95+X,b+1.42+Y,.05),col=[.97,.95,.88];
 f.block(x+1.95,b+1.24,.4,.56,.0,.035,[.09,.15,.13]);f.block(x+1.95,b+1.27,.34,.5,.03,.008,[.12,.2,.17]);
 strokeText(at,k,-.1,-.05,.27,col)
}
// A lettered doorway that opens, on any of Davenport's walls.
function dcEntry(f,x,b,k){
 brickEntry(f,x,b,true);entryLetter(f,x,b,k);dcOpening(k,f,x,b)
}
