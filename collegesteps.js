// Changes of level in the residential colleges: steps at the gates, raised and sunken lawns and
// the walls that hold them. Places follow the 2023 state aerial and height survey and the
// photographs listed on each college's reference sheet; where a photograph hides the bottom of a
// flight, the number of steps is worked out from the height. Places are in each college's own
// directions (see rescoFrame).

// Ground that stands above (+) or below (-) the map-wide survey: a box, the change in metres and
// how far it takes to fade out past each side: smaller u, smaller v, larger u, larger v.
const courtLevels=[
 {k:'gh',box:[-18.4,-8,7.95,4],d:.36,soft:[.1,5,.1,4.4]},
 {k:'br',box:[-8.55,-36.8,9.65,-31.95],d:.6,soft:[.1,.1,.1,.1]},
 {k:'sy',box:[13.2,-4.3,28.6,12.6],d:-.42,soft:[.1,.1,.1,.1]},
 {k:'je',box:[25.3,-14.6,42.6,1.45],d:.45,soft:[.1,.1,.1,.1]},
 {k:'tc',box:[30,-15.6,34.6,-9.6],d:.75,soft:[1,.1,.1,.1]},
 {k:'td',box:[-20.6,8.95,2.2,30],d:-.45,soft:[.1,.1,.1,8]},
 {k:'pm',box:[-64,-17.4,-38,-8.55],d:.48,soft:[.1,.1,6,.1]},
 {k:'bf',box:[31.65,-51,38.4,-29.2],d:.6,soft:[.1,.1,.1,5]}
];
// Steps: foot, top, width, count, and any of: rise (else the ground at each end decides), fade
// (how far the level ground at each end reaches), landing, rail, cheek (side walls: height, stone).
const courtFlights=[
 {k:'bkN',a:[-8.66,18.4],b:[-8.66,15.9],w:2.7,n:6,rise:.9,fade:5,rail:true,cheek:[.55,'mixed']},
 {k:'bkS',a:[-14.1,-32.7],b:[-14.1,-31.1],w:3,n:4,rise:.56,fade:6,rail:true},
 {k:'gh',a:[12.1,18.95],b:[12.1,18],w:3.1,n:3,rise:.42,fade:7,rail:true,cheek:[.5,'mixed']},
 {k:'br',a:[-10.6,-32],b:[-10.6,-34],w:2.7,n:6,rise:.93,landing:4,cheek:[.62,'mixed']},
 {k:'br',a:[11.7,-32],b:[11.7,-34],w:2.7,n:6,rise:.93,landing:4,cheek:[.62,'mixed']},
 {k:'sy',a:[13.85,6.9],b:[13.1,6.9],w:2.6,n:3},{k:'sy',a:[21,-3.65],b:[21,-4.4],w:2.6,n:3},
 {k:'je',a:[24.5,-7],b:[25.4,-7],w:2.4,n:3},
 {k:'tc',a:[36.2,-12.6],b:[34.55,-12.6],w:2.5,n:5,cheek:[.7,'mixed']},
 {k:'td',a:[-9.8,9.75],b:[-9.8,8.85],w:8.4,n:3},
 {k:'pm',a:[-54,-7.6],b:[-54,-8.65],w:2.5,n:3},
 {k:'bf',a:[30.4,-49.4],b:[31.7,-49.4],w:2.5,n:4,rail:true},{k:'bf',a:[30.4,-30],b:[31.7,-30],w:2.5,n:4,rail:true}
];
const levelCells=new Map();
let courtPlaces=[];
function planLevels(){
 levelCells.clear();courtPlaces=[];if(!campusActive||!buildings.some(b=>b.name==='Branford College'))return;
 for(const q of courtLevels){
  const F=rescoFrame(q.k),[a,b,c,d]=q.box,s=q.soft,pts=[[a-s[0],b-s[1]],[c+s[2],b-s[1]],[c+s[2],d+s[3]],[a-s[0],d+s[3]]].map(p=>F.at(...p)),e={...q,F};courtPlaces.push(e);
  const X=pts.map(p=>p[0]),Z=pts.map(p=>p[1]);
  for(let i=Math.floor(Math.min(...X)/8);i<=Math.floor(Math.max(...X)/8);i++)for(let j=Math.floor(Math.min(...Z)/8);j<=Math.floor(Math.max(...Z)/8);j++){const k=i*65536+j;if(!levelCells.has(k))levelCells.set(k,[]);levelCells.get(k).push(e)}
 }
}
function courtRise(x,z){
 const list=levelCells.get(courtCell(x,z));if(!list)return 0;let h=0;
 for(const {F,box:[a,b,c,d],soft:s,d:rise} of list){
  const [u,v]=F.local([x,z]),k=(t,w)=>t<=0?1:t>=w?0:1-smoothGrade(t/w);
  h+=rise*k(a-u,s[0])*k(b-v,s[1])*k(u-c,s[2])*k(v-d,s[3])
 }
 return h
}
// Fine terrain where a wall or a flight hides the step in the ground.
function courtRefine(x,z,s){
 const m=s*.71;
 return courtPlaces.some(({F,box:[a,b,c,d],soft})=>{
  const [u,v]=F.local([x,z]);if(u<a-m-soft[0]||u>c+m+soft[2]||v<b-m-soft[1]||v>d+m+soft[3])return false;
  if(s>1.3)return true;if(s<.3)return false;
  return Math.abs(u-a)<m+.12&&soft[0]<.2||Math.abs(u-c)<m+.12&&soft[2]<.2||Math.abs(v-b)<m+.12&&soft[1]<.2||Math.abs(v-d)<m+.12&&soft[3]<.2
 })
}
function planCourtSteps(add){
 if(!courtPlaces.length)return;
 for(const q of courtFlights){
  const F=rescoFrame(q.k),L=dist(q.a,q.b),d=[(q.b[0]-q.a[0])/L,(q.b[1]-q.a[1])/L],base=(p,k)=>{const o=F.at(p[0]+d[0]*k,p[1]+d[1]*k);return bareGround(...o)+courtRise(...o)};
  const low=base(q.a,-.12),rise=q.rise||base(q.b,.12)-low,f=add('Court steps',F.at(...q.a),F.at(...q.b),q.w,q.n,low,rise,!!q.rail,true);
  f.tight=q.fade||.4;if(!q.fade)f.side=.05;if(q.landing)f.landing=q.landing;q.f=f
 }
}
// Walls that hold the levels: college, height above the lower side, stone, line.
const levelWalls=[
 ['br',.72,'mixed',[[-8.7,-36.6],[-8.7,-31.75],[9.8,-31.75],[9.8,-36.6]]],
 ['sy',.62,'mixed',[[13.05,-4.45],[19.5,-4.45]]],['sy',.62,'mixed',[[22.5,-4.45],[28.75,-4.45],[28.75,12.75],[13.05,12.75],[13.05,8.4]]],['sy',.62,'mixed',[[13.05,5.4],[13.05,-4.45]]],
 ['je',.95,'dark',[[25.15,-8.4],[25.15,-14.75],[42.75,-14.75],[42.75,1.6],[25.15,1.6],[25.15,-5.6]]],
 ['tc',.95,'mixed',[[34.75,-15.4],[34.75,-14.1]]],['tc',.95,'mixed',[[34.75,-11.1],[34.75,-9.5]]],
 ['td',.95,'red',[[-20.4,8.8],[-14.2,8.8]]],['td',.95,'red',[[-5.4,8.8],[2,8.8]]],
 ['pm',.85,'limestone',[[-62,-8.4],[-55.4,-8.4]]],['pm',.85,'limestone',[[-52.6,-8.4],[-38,-8.4]]],
 ['bf',.95,'rough',[[38,-51.15],[31.5,-51.15],[31.5,-50.8]]],['bf',.95,'rough',[[31.5,-48],[31.5,-31.4]]]
];
function planLevelWalls(){
 for(const [k,h,,l] of levelWalls){const F=rescoFrame(k);for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]];courtSolid(F,(a[0]+b[0])/2,(a[1]+b[1])/2,dist(a,b)/2,.2,h,Math.atan2(b[1]-a[1],b[0]-a[0]))}}
 for(const {k,a,b,w,cheek} of courtFlights)if(cheek)for(const s of [-1,1]){const F=rescoFrame(k),L=dist(a,b),n=[-(b[1]-a[1])/L,(b[0]-a[0])/L],r=s*(w/2+.24);courtSolid(F,(a[0]+b[0])/2+n[0]*r,(a[1]+b[1])/2+n[1]*r,L/2+.2,.16,1,Math.atan2(b[1]-a[1],b[0]-a[0]))}
}
function drawLevels(){
 if(!courtPlaces.length)return;
 const cap=[.82,.79,.72];
 // A wall between two points with a level top, or one that climbs beside a flight.
 const run=(F,a,b,y0,y1,foot,mat,t=.19)=>{
  const L=dist(a,b),n=Math.max(1,Math.round(L/3)),nu=-(b[1]-a[1])/L*t,nv=(b[0]-a[0])/L*t,[id,col,size]=rescoWalls[mat]||rescoWalls.mixed;
  const at=(s,r,y)=>{const [x,z]=F.at(a[0]+(b[0]-a[0])*s+nu*r,a[1]+(b[1]-a[1])*s+nv*r);return [x,y,z]},top=s=>y0+(y1-y0)*s;
  for(let i=0;i<n;i++){
   const s=i/n,e=(i+1)/n,q=L/n/size;
   for(const r of [-1,1]){quad(at(s,r,foot),at(e,r,foot),at(e,r,top(e)),at(s,r,top(s)),id,shade(col,r<0?.92:1.04),q,(top(s)-foot)/size);quad(at(s,r*1.35,top(s)),at(e,r*1.35,top(e)),at(e,r*1.35,top(e)+.1),at(s,r*1.35,top(s)+.1),13,shade(cap,.94));quad(at(s,r,top(s)),at(e,r,top(e)),at(e,r*1.35,top(e)),at(s,r*1.35,top(s)),13,shade(cap,.55))}
   quad(at(s,-1.35,top(s)+.1),at(e,-1.35,top(e)+.1),at(e,1.35,top(e)+.1),at(s,1.35,top(s)+.1),13,shade(cap,1.08))
  }
  for(const [s,o] of [[0,-.06],[1,.06]]){const y=top(s);quad(at(s,-1,foot),at(s,1,foot),at(s,1,y),at(s,-1,y),id,shade(col,.9),2*t/size,(y-foot)/size);quad(at(s+o/L,-1.35,y),at(s+o/L,1.35,y),at(s+o/L,1.35,y+.1),at(s+o/L,-1.35,y+.1),13,shade(cap,.9))}
 };
 for(const [k,h,mat,l] of levelWalls){
  const F=rescoFrame(k);
  for(let i=1;i<l.length;i++){
   const a=l[i-1],b=l[i];group(...F.at((a[0]+b[0])/2,(a[1]+b[1])/2));
   const L=dist(a,b),n=[-(b[1]-a[1])/L*.5,(b[0]-a[0])/L*.5],y=p=>Math.min(...[-1,1].map(s=>ground(...F.at(p[0]+n[0]*s,p[1]+n[1]*s)))),g=[y([a[0]+(b[0]-a[0])*.1,a[1]+(b[1]-a[1])*.1]),y([a[0]+(b[0]-a[0])*.9,a[1]+(b[1]-a[1])*.9])];
   run(F,a,b,g[0]+h,g[1]+h,Math.min(...g)-.4,mat)
  }
 }
 for(const {k,a,b,w,cheek,f} of courtFlights)if(cheek&&f)for(const s of [-1,1]){
  const F=rescoFrame(k),L=dist(a,b),n=[-(b[1]-a[1])/L*s*(w/2+.24),(b[0]-a[0])/L*s*(w/2+.24)],d=[(b[0]-a[0])/L*.2,(b[1]-a[1])/L*.2],end=f.landing?[(b[0]-a[0])/L*2.2,(b[1]-a[1])/L*2.2]:d;
  group(...F.at(...a));run(F,[a[0]+n[0]-d[0],a[1]+n[1]-d[1]],[b[0]+n[0],b[1]+n[1]],f.low+cheek[0]*.8,f.low+f.rise+cheek[0],f.low-.5,cheek[1],.16);
  if(f.landing)run(F,[b[0]+n[0],b[1]+n[1]],[b[0]+n[0]+end[0],b[1]+n[1]+end[1]],f.low+f.rise+cheek[0],f.low+f.rise+cheek[0],f.low-.5,cheek[1],.16)
 }
}
