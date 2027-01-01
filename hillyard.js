// The grounds of Science Hill: the stepped lawns and planted terrace north of Steep Café,
// the seat steps and plaza south of it, and the paths and stairs that climb the hill.
// The plan and the levels were read from CT ECO's 2023 aerial photograph and laser survey
// (https://cteco.uconn.edu). The look follows the project owner's photographs. Heights are
// metres above sea level; u and v are the directions of sciencecommons.js. Planting, seats
// and lamps are placed by eye.
const hillOrigin=[544.0515874680486,-678.8304799999413],hillTurn=-1.2987972144807707,hillC=Math.cos(hillTurn),hillS=Math.sin(hillTurn);
const hillAt=(u,v)=>[hillOrigin[0]+hillC*u-hillS*v,hillOrigin[1]+hillS*u+hillC*v];
const hillLocal=(x,z)=>{const a=x-hillOrigin[0],b=z-hillOrigin[1];return [a*hillC+b*hillS,b*hillC-a*hillS]};
// Paths cut level from side to side: half their width, then [u,v,height] along the middle, and
// where the width changes, half the width there. A point without a height lies on the ground.
// Together they are one pavement (see drawHillWalks), so they may meet and cross freely.
const marshWalk=[[-24.3,49.7,20.72],[-28,48.6,20.71],[-41,48,20.67],[-50,46.2,20.46],[-58,44.3,20.33],[-64,42.6,20.38],[-68,41.5,20.3],[-71,41.1,20.18]];
const hillWays=[
 // From the walk below Kroon Hall up the stairs beside the oval lawn, along the café and down past Marsh.
 [1.75,[[-91,-11.15,null,1.3],[-86,-11.5,null,1.65],[-80.6,-12.6,18.08],[-75.3,-13.1,18.36],[-70,-12.3,18.55],[-66,-11.4,18.72],[-62.88,-10.69,18.77],[-60.66,-10.11,19.55],[-58.1,-9.25,19.61],[-55.92,-8.53,20.37],[-53.36,-7.67,20.46],[-51.38,-6.95,21.2],[-48.66,-5.96,21.34],[-46.68,-5.25,22.01],[-40.69,-2.05,22.2],[-39.45,-1.39,22.55],[-37.93,-.63,22.62],[-36.23,.22,23.09],[-33.2,2.8,23.17],[-30.7,5.3,23.3],[-30.3,8.2,23.52],[-29.6,14,23.94],[-29.6,20,24.04],[-29.6,23,24.03],[-30,28.7,23.98,1.45],[-31.93,33.05,23.95,1.45],[-32.9,35.89,22.94,1.45],[-33.6,37.98,22.93,1.45],[-34.54,40.72,21.84,1.45],[-35.18,42.62,21.83,1.45],[-36.14,45.46,20.73,1.45],[-37.3,48.3,20.72,1.45],[-38.59,50.5,20.71,1.45],[-40.34,53.87,19.35,1.45],[-41.17,55.47,19.35,1.45],[-42.55,58.13,18,1.45],[-43.43,59.81,18,1.45],[-44.86,62.56,16.6,1.45],[-45.83,64.43,16.6,1.45],[-47.21,67.09,15.2,1.45],[-48,68.7,15.2,1.45]]],
 [1.9,[[-77.3,40.7,20.07],[-74.39,44.46,20.07],[-71.25,48.61,17.95],[-69.68,50.68,17.89],[-66.66,54.67,15.87],[-61.3,60.7,15.76]]],
 // From Osborn up to the lower corner of the oval lawn, and on to the café plaza.
 [1.55,[[-94,41.85,null,1.3],[-88,41.8,null,1.45],[-82,41.5],[-76.7,41,20.06],[-68.69,40.21,20.08],[-66.99,40.04,20.36],[-64,39.3,20.5],[-58,37.7,21.39],[-55.3,36.6,21.62],[-50,34.3,22.13],[-42,30.7,22.92],[-36.7,27.7,23.48],[-33.7,25.7,23.78],[-31.6,24.6,23.93],[-29.6,22,24.03]]],
 [1.85,marshWalk],
 [1.4,[[-80.6,-12.6,18.08],[-81.7,-4,18.34],[-82.4,5,18.98],[-82.3,14,19.59],[-81.5,20.4,19.91],[-80.7,26.7,20.13],[-77.9,36,20.1],[-76.7,41,20.06]]],
 // Beside Kline Tower, and the two links to Kroon Hall.
 [1.5,[[-65.6,-11.7,18.72],[-64,-13.6,18.9],[-56,-18,19.4],[-48.3,-21.7,19.7],[-43,-25,20.02],[-36,-25.9,20.72],[-32.5,-26.2,21.06],[-28.82,-26.4,21.29,1.2]]],
 [1.2,[[-56.33,-26.4],[-56.4,-22.3,19.13],[-56.4,-21.5,19.41],[-56.2,-18,19.4]]],
 [1.3,[[-75.6,-13.1,18.35],[-75.9,-17,18.1],[-77.4,-20,17.45],[-78.95,-22.05,17.09]]],
 [1.3,[[-65.5,-11.6,18.74],[-65.3,-16],[-65.3,-24.5],[-67.4,-28.6]]],
 // The lower road past Kline Geology.
 [2.3,[[-99,57.75,null,1.25],[-92.4,59.7,null,1.5],[-86,60,null,2.1],[-76,59.8],[-67.5,59.6,15.73],[-61.3,60.7,15.76],[-58,62.7],[-54,64.6],[-50,66.6,15.35],[-47.5,68.4,15.22],[-40,72],[-34,74.6],[-26,78],[-20,81.2],[-14.6,84.2]]],
 [1.2,[[-52.4,70.2,15.03],[-51,67.4,15.3]]]
];
// Where the pavement goes over into the painted walks beyond the hill.
const capAt=(way,last)=>{const l=hillWays[way][1],a=l.at(-last),b=last?l.at(-2):l[1],L=dist(a,b);return [a[0],a[1],(a[0]-b[0])/L,(a[1]-b[1])/L]};
const hillEnds=[[0,0],[2,0],[8,1],[9,0],[9,1],[6,0]].map(q=>capAt(...q)),hillCaps=[...hillEnds,capAt(5,1),capAt(10,0)];
const hillEnd=(u,v)=>{let k=1;for(const [a,b] of hillEnds)k=Math.min(k,Math.hypot(u-a,v-b)/2.6);return smoothGrade(k)};
// The same, piece by piece, each with the box that it lies in.
const hillPieces=hillWays.map(([half,l])=>{
 const us=l.map(p=>p[0]),vs=l.map(p=>p[1]),W=Math.max(half,...l.map(p=>p[3]??0));
 return {half,l,W,box:[Math.min(...us)-W,Math.min(...vs)-W,Math.max(...us)+W,Math.max(...vs)+W]}
});
function levelHillWays(){
 // A walk is no wider than the steps it climbs.
 for(const {l,half} of hillPieces)for(const p of l)for(const [,a,b,w] of hillFlights)if(dist(p,a)<.05||dist(p,b)<.05)p[3]=Math.min(p[3]??half,w/2-.06);
 for(const [,l] of hillWays)for(const p of l)if(p[2]==null||p.free){p.free=true;p[2]=bareGround(...hillAt(p[0],p[1]))}}
const offHill=(u,v)=>u< -104||u> -10||v< -34||v>90;
// How far a point is from the edge of a path, less than nothing on it, and the path's level there.
function wayAt(w,u,v,reach){
 const [a,b,c,d]=w.box;if(u<a-reach||u>c+reach||v<b-reach||v>d+reach)return null;
 let off=Infinity,level=0;const l=w.l;
 for(let i=1;i<l.length;i++){
  const p=l[i-1],q=l[i],x=q[0]-p[0],y=q[1]-p[1],k=clamp(((u-p[0])*x+(v-p[1])*y)/(x*x+y*y),0,1),m=p[3]??w.half,o=Math.hypot(u-p[0]-x*k,v-p[1]-y*k)-m-((q[3]??w.half)-m)*k;
  if(o<off){off=o;level=p[2]+(q[2]-p[2])*k}
 }
 return off>reach?null:[off,level]
}
// Flights of steps: foot, top, width, count, height of the foot and of the top. The first
// four climb beside the oval lawn. Numbers are the stairs' names on the map.
const hillFlights=[
 [775637803,[-62.88,-10.69],[-60.66,-10.11],3.2,5,18.77,19.55],[775637801,[-58.1,-9.25],[-55.92,-8.53],3.2,5,19.61,20.37],
 [775637799,[-53.36,-7.67],[-51.38,-6.95],3.2,5,20.46,21.2],[775637797,[-48.66,-5.96],[-46.68,-5.25],3.2,5,21.34,22.01],
 ['Oval 5',[-40.69,-2.05],[-39.45,-1.39],3.2,2,22.2,22.55],['Oval 6',[-37.93,-.63],[-36.23,.22],3.2,3,22.62,23.09],
 [773712613,[-32.9,35.89],[-31.93,33.05],2.75,7,22.94,23.95],[773712615,[-34.54,40.72],[-33.6,37.98],2.75,7,21.84,22.93],[773712617,[-36.14,45.46],[-35.18,42.62],2.75,7,20.73,21.83],
 [773712623,[-40.34,53.87],[-38.59,50.5],2.75,9,19.35,20.71],[773712625,[-42.55,58.13],[-41.17,55.47],2.75,9,18,19.35],[773712627,[-44.86,62.56],[-43.43,59.81],2.75,9,16.6,18],[773712629,[-47.21,67.09],[-45.83,64.43],2.75,9,15.2,16.6],
 [773712631,[-24.7,26.6],[-21.5,26.6],6.2,7,24.01,25.08],[773712634,[-26,-.65],[-21.5,-.65],2.7,12,23.3,25.08],
 [773712646,[-66.66,54.67],[-69.68,50.68],3.6,13,15.87,17.89],[773712648,[-71.25,48.61],[-74.39,44.46],3.6,14,17.95,20.07],
 [982825072,[-68.69,40.21],[-66.99,40.04],3,3,20.08,20.56],[775637795,[-56.4,-22.3],[-56.4,-21.5],2.5,2,19.13,19.41]
];
const hillApron=1; // the slab at each end of a flight
const hillFlightIds=new Set(hillFlights.map(f=>f[0]));
// How far the paths raise or lower the hillside at a point.
function hillCut(x,z){
 if(!hillGrid)return 0;
 const [u,v]=hillLocal(x,z);if(offHill(u,v))return 0;
 const near=[];let base=null;
 for(const way of hillPieces){
  const q=wayAt(way,u,v,3.4);if(!q)continue;
  base??=bareGround(x,z);near.push([1-smoothGrade(clamp(q[0]/3.4,0,1)),q[1]-base])
 }
 // On a path its own level counts. Where two paths meet they share the difference.
 let sum=0,all=0,most=0;
 near.forEach(([w,rise],i)=>{const p=near.reduce((t,[q],j)=>j===i?t:t*(1.02-q),w);sum+=p*rise;all+=p;most=Math.max(most,w)});
 return all?most*sum/all:0
}
// The grass passes a little below the paths, so that it never shows through them.
const hillWayDip=(x,z)=>{
 if(!hillGrid)return 0;
 const [u,v]=hillLocal(x,z);if(offHill(u,v))return 0;
 let d=0;for(const way of hillPieces){const q=wayAt(way,u,v,.75);if(q)d=Math.max(d,.12*(1-smoothGrade(clamp((q[0]-.05)/.7,0,1))))}
 return d&&d*hillEnd(u,v)
};
const cafeOver=(x,z)=>{if(!hillGrid||Math.abs(x-560)>40||Math.abs(z+680)>40)return false;const [u,v]=hillLocal(x,z);return u>-15.6&&u<12.2&&v>=0&&v<26.5};
const hillWayNear=(x,z,reach)=>{
 if(!hillGrid)return false;
 const [u,v]=hillLocal(x,z);if(offHill(u,v))return false;
 return hillPieces.some(way=>wayAt(way,u,v,reach))
};
// ---- The two courts beside Steep Café. Their outlines, and the level at every point.
const seatRing=[15.8,14],seatR=[39.1,41.1,43.1],southPlaza=25.08;
const ringEdge=(v,R)=>seatRing[0]-Math.sqrt(R*R-(v-seatRing[1])**2);
const lawnEdge=v=>41.2+(v+25)*.1654,upperEdge=v=>71.5+(v+25)*.179; // the slanting edges of the lawns
const yardSouth=[[-9.7,0],[-9.7,6.75],[-15.5,6.75],[-15.5,32.4],[-21.5,32.4],[-21.5,22.7],...Array.from({length:15},(_,i)=>{const v=22.6-i*1.5;return [ringEdge(v,43.1),v]}),[-21.5,1.5],[-21.5,-2.2],[-15.45,-2.2],[-15.45,0]];
const yardNorth=[[8.3,.05],[15.6,.05],[15.6,-2.85],[25.6,-2.85],[25.6,-8],[lawnEdge(-8),-8],[lawnEdge(-25),-25],[90,-25],[90,31.9],[-15.5,31.9],[-15.5,26.4],[12.1,26.4],[12.1,6.75],[8.3,6.75]];
const terraceBox=[18,3.5,40.5,27.6],courtHole=[51.2,-20.8,58.6,-6.2];
const terraceY=25.8,lawnY=25.72,upperY=26.25,gardenY=26.78;
const yardLow=u=>blend(southPlaza,25.2,smoothGrade(clamp((u+15)/25,0,1)))+.25*smoothGrade(clamp((u-42)/22,0,1));
function yardLevel(u,v){
 if(u< -28||u>90||v< -25||v>32.4)return null;
 if(u< -9.7&&inside([u,v],yardSouth)){
  const R=Math.hypot(u-seatRing[0],v-seatRing[1]);
  return u>=-21.5||R<=seatR[0]?southPlaza:R<=seatR[1]?blend(southPlaza,24.62,clamp((R-seatR[0])/.22,0,1)):blend(24.62,24.17,clamp((R-seatR[1])/.22,0,1))
 }
 if(!inside([u,v],yardNorth))return null;
 const low=yardLow(u),floor=v<0?blend(low,bareGround(...hillAt(u,v)),smoothGrade(clamp(-v/8,0,1))):low;
 let y=floor;
 const [a,b,c,d]=terraceBox,in1=Math.min(u-a,c-u,v-b,d-v);
 if(in1>0){
  const up=k=>low+(terraceY-low)*clamp(k,0,1);
  if(u>28&&u<31.7&&v<5.2)return up(Math.ceil((v-b)/.4)/4);
  if(u>32&&u<33.8&&v>25.9)return up(Math.ceil((d-v)/.4)/4);
  return up(in1/.3)
 }
 const west=u-lawnEdge(v);
 if(west>0&&v<=28){
  const step=(top,n,tread)=>low+(top-low)*clamp(Math.ceil((28-v)/tread),0,n)/n,over=upperEdge(v);
  if(u<59.4)y=v>23.6?step(lawnY,3,.45):blend(floor,lawnY,clamp(west/.3,0,1));
  else if(u<61.4)y=blend(lawnY+.04,low,clamp((v-23.6)/4.4,0,1));
  else if(u<(v>23.6?83:over))y=blend(blend(lawnY+.04,upperY,clamp((u-61.4)/.3,0,1)),low,clamp((v-27.7)/.3,0,1));
  else if(v<=23.6&&u<over+2)y=upperY+.02;
  else if(v>23.6&&u<=87.6)y=step(gardenY,9,.489);
  else y=blend(blend(upperY+.02,gardenY,clamp((u-over-2)/.3,0,1)),low,clamp((v-27.7)/.3,0,1))
 }
 if(u>87.6)y=blend(y,bareGround(...hillAt(u,v)),smoothGrade((u-87.6)/2.4));
 return v< -21?blend(bareGround(...hillAt(u,v)),y,smoothGrade((v+25)/4)):y
}
const hillYard=(x,z)=>{
 if(!hillGrid||Math.abs(x-560)>105||Math.abs(z+715)>105)return null;
 return yardLevel(...hillLocal(x,z))
};
// The painted ground passes under the courts, a little below their lowest paving, and
// makes room for the sunken court.
function yardMesh(x,z,base){
 const [u,v]=hillLocal(x,z),[a,b,c,d]=courtHole;
 if(u>a-2.8&&u<c+2.8&&v>b-2.8&&v<d+2.8)return 21.2;
 // Nor may it show through the floors of the café and the link.
 if(u>-15.6&&u<12.2&&v>6.7&&v<26.5||u>-9.8&&u<6.8&&v>=0&&v<6.9)return Math.min(base,25.1);
 const y=yardLevel(u,v);if(y===null)return base;
 for(let i=0;i<8;i++)if(yardLevel(u+.55*Math.cos(i*PI/4),v+.55*Math.sin(i*PI/4))===null)return Math.min(base,y)-.06;
 return Math.min(base,y,25.1)-.28
}
// Does a square of ground straddle the edge of a court?
function yardEdge(x,z,s){
 if(!hillGrid||Math.abs(x-560)>112||Math.abs(z+715)>112)return false;
 let some=false,none=false;
 for(let i=0;i<5;i++)for(let j=0;j<5;j++){const y=yardLevel(...hillLocal(x+s*(i/4-.5)*1.1,z+s*(j/4-.5)*1.1));if(y===null)none=true;else some=true;if(some&&none)return true}
 return false
}
// ---- What is painted and planted, in the manner of the college courts.
const hillPave={p:[[-31.4,.4],[-26,-2],[-26,1],[-28.2,10],[-27.4,22.7],[-24.7,23.4],[-24.7,29.8],[-29.4,30],[-31.4,28.6],[-34,27],[-31.4,16],[-33,6],[-36,1.6]]};
const hillOval=[[-81,14],[-80,3.3],[-77,-9],[-75,-10.8],[-70,-10.6],[-61.3,-8.7],[-53.3,-6],[-46,-3.3],[-39.4,1],[-34.7,6],[-32,12],[-32,16],[-34,21.3],[-37.3,25.3],[-42,28.3],[-50,32],[-58,35.3],[-66.7,38],[-73.4,39],[-75.7,38.3],[-77.4,33.4],[-80,24.7]];
const hillMeadows=[
 [[-66,41.4],[-50,35.7],[-40.7,31.4],[-34.3,28],[-32.2,29.2],[-37.6,45.2],[-39.6,46.3],[-52,44]],
 [[-29.6,31],[-25,30.4],[-25,44.6],[-28.4,46.6],[-34.4,46]],
 [[-72.4,43.6],[-64,44.3],[-53,47.2],[-40.4,50],[-48.4,65.6],[-55,61.6],[-63.2,56]],
 [[-36.4,50.4],[-28.6,50.2],[-25,55.4],[-25,68.4],[-31.4,73],[-45,67]],
 [[-62.4,-13],[-48.8,-19],[-45.2,-5.6],[-54.4,-9]],[[-44,-5.4],[-30,-11.6],[-28.6,-2],[-36.4,-2]]];
rescoPlan.sh={o:hillOrigin,th:hillTurn};
courtStone.concrete=[poured,[.685,.665,.62],1];courtInk.concrete='#c9c0ab';courtInk.meadow='#75844f';courtInk.paver='#b3b5b4';
rescoCourts.push(
 {k:'sh',box:[-84,-24,-9.8,75],base:'lawn',cell:1.25,yard:true,on:[...hillMeadows.map(p=>['meadow',{p}]),
  ['paver',{p:yardSouth}]],
  benches:[[-18.4,5.6,2],[-18.4,10.6,2],[-18.4,17.4,2],[-18.4,22.4,2],[-34.6,17,0],[-46.4,34.4,-1,.42],[-54.6,37.8,-1,.4],[-62.4,40.3,-1,.25],[-83.4,27,2],[-83.6,19,2],[-57,-12,1,.32],[-50.4,-9.8,1,.34],[-46,49,-1,-.2],[-55.6,46.6,-1,-.24],[-54,-3.6,1,.34],[-44,-.2,1,.4],[-41,26.4,-1,.5],[-59,33.4,-1,.38]],
  trees:[[-70,3.3,16,0],[-52.7,1.3,15,0],[-58.7,35.3,8,1],[-80,22.7,14,0],[-44,23.3,12,1],[-51.6,-11.6,6.4,1],[-57,-16,8,0],[-38.6,-8.4,7,1],[-34,-7,6,1],[-27,36,6,1],[-26.6,41.6,7,0],[-45,40,8,1],[-55,41.8,7,0],[-41,37,6,1],[-60,50.4,9,1],[-52,54,10,0],[-46,53.4,7,1],[-55,58,8,1],[-33,56,8,0],[-28,62,9,1],[-36,64,8,1],[-30,70,7,0],[-73,49,9,1],[-80,49,10,0],[-70,-19,8,1],[-80,-19,9,0]]},
 {k:'sh',box:[-9.8,-34,92,42],base:'lawn',cell:1.25,yard:true,on:[['concrete',{w:2.2,l:[[-10,-27.7],[29,-31.2]]}],
  ['concrete',{w:3,l:[[31,-31],[39.6,-25],[42.5,-7.4]]}],['concrete',{w:2.2,l:[[29,-31.2],[80,-31.2],[86,-30.1],[92,-30.1]]}],['concrete',{w:1.5,l:[[41,-25.75],[92,-25.75]]}],['concrete',{w:2,l:[[60.4,-31],[60.4,-25]]}],['concrete',{w:2,l:[[71.7,-31],[72.5,-25]]}],
  ['paver',{p:yardNorth}],['lawn',{p:[[lawnEdge(23.6)+.3,23.6],[59.4,23.6],[59.4,-25],[lawnEdge(-25)+.3,-25]]}],['lawn',{p:[[61.4,23.6],[upperEdge(23.6),23.6],[71.5,-25],[61.4,-25]]}],['concrete',{p:[[59.4,28],[61.4,28],[61.4,-25],[59.4,-25]]}],
  ['gravel',{p:[[upperEdge(23.6)+2,23.6],[87.6,23.6],[87.6,-25],[73.5,-25]]}],['concrete',{p:[[upperEdge(23.6),23.6],[upperEdge(23.6)+2,23.6],[73.5,-25],[71.5,-25]]}],['meadow',[47.7,-24.3,59.2,-2.5]],['meadow',[87.6,-25,90,28]],['meadow',[61.4,23.6,83,28]]],
  beds:[[18.35,26.2,31.7,27.3],[34.1,26.2,40.2,27.3],[39.1,4.9,40.2,26.1],[18.35,4.9,19.4,26.1],[18.35,3.8,27.7,4.8],[32,3.8,40.2,4.8],[61.8,24,82.6,27.5],[88,-24,89.7,23],[47.2,-30,59,-27],[62,-30,70.4,-27],[73.8,-30,86.6,-27],[60,33.6,84,36]],
  tables:[[84.6,-4],[85.2,2.4],[84,-13]],chairs:[[84.4,14.6,.9],[86,14.2,-.6],[84,17,2],[86.2,17.2,3.7],[81,-18,1],[82.6,-17,2.7]],
  benches:[[21,28.3,1],[25,28.3,1],[29,28.3,1],[37.6,28.3,1],[17.3,8,0],[17.3,14,0],[17.3,20,0],[41.3,8,2],[41.3,14,2],[41.3,20,2],[16,31.2,-1],[24,31.2,-1],[34,31.2,-1],[66,31.2,-1],[72,31.2,-1],[78,31.2,-1],[86.8,-8,0],[86.8,8,0],[86.8,20.4,0],[27.5,-2.1,1],[34,-7.2,1],[52,-26.9,1],[66,-26.9,1],[80,-26.9,1]],
  trees:[...[[27.1,8.3],[35.4,8.3],[30.8,13.3],[35.6,13.3],[30.6,18.2],[27.5,22.3],[34.7,22.3]].flatMap(([u,v],i)=>[[u-.4,v-.3,4.4-.3*(i%3),1],[u+.45,v+.25,5.2-.3*(i%3),1]]),[63.6,25.7,4.6,1],[70,25.7,5,1],[76.4,25.7,4.6,1],[81,25.7,4.4,1],[84.8,-19,7,0],[80,-8.6,6.5,1],[85.4,-9,6.5,0],[84.6,8.6,7,1],[86.2,11.4,6,0],[88.8,-14,7,1],[88.8,2,7,0],[88.8,18,7,1],[50,-28.6,7,0],[56,-28.6,8,1],[66,-28.6,7,1],[77,-28.6,7,0],[84,-28.6,8,1],[64,35,6,1],[72,35,6.5,0],[80,35,6,1],[36,-14,9,0],[31,-20,10,1]]});
// Every bench beside a walk stands parallel to it, just off the pavement, and looks onto it.
// Those on the oval lawn line up behind its low wall.
function besideWalk([u,v,way,skew]){
 const nearest=l=>{let best=null;for(let i=1;i<l.length;i++){const [a,b]=l[i-1],[c,e]=l[i],k=clamp(((u-a)*(c-a)+(v-b)*(e-b))/((c-a)**2+(e-b)**2),0,1),x=a+(c-a)*k,y=b+(e-b)*k,d=Math.hypot(u-x,v-y);if(!best||d<best.d)best={d,x,y,t:Math.atan2(e-b,c-a)}}return best};
 let near=null,off=0;
 if(inside([u,v],hillOval)){near=nearest([...hillOval,hillOval[0]]);off=.95}
 else for(const {half,l} of hillPieces){const q=nearest(l);if(!near||q.d-half<near.d-off+.75){near=q;off=half+.75}}
 if(near.d>5)return [u,v,way,skew];
 // Which side of the walk it is on, and the way from there back to the walk.
 let s=Math.sign((u-near.x)*-Math.sin(near.t)+(v-near.y)*Math.cos(near.t))||1;
 const nu=-Math.sin(near.t)*s,nv=Math.cos(near.t)*s;
 return [near.x+nu*off,near.y+nv*off,1,Math.atan2(-nv,-nu)-PI/2]
}
{const c=rescoCourts[rescoCourts.length-2];c.benches=c.benches.map(besideWalk)}
// The map's paths across the hill give way to the measured ones, and people walk those.
function layHillPaths(){
 const at=l=>l.map(p=>hillAt(...p)),box=(q,m=0)=>{const [u,v]=hillLocal(...q);return u> -83.5-m&&u<90.6+m&&v> -31.4-m&&v<79+m};
 const old=lines.filter(o=>o.campus&&o.w<3&&!o.under&&o.p.some(q=>box(q)));if(old.length<20)return;
 const like=old[0],add=(w,l)=>lines.push({...like,w,oneway:false,p:at(l)});
 // Keep the parts that lead away from the hill.
 for(const o of old){
  lines.splice(lines.indexOf(o),1);let run=[];
  const stale=([u,v])=>box(hillAt(u,v))||u> -88&&u<0&&v>8&&v<34||Math.hypot(u+14.6,v-84.3)<1||Math.hypot(u+22.5,v-82.2)<1;
  const flush=()=>{if(run.length>1&&!run.every(q=>stale(hillLocal(...q)))){
   // Stop at the edge of the hill where the first point inside lies far beyond it.
   for(const [e,n] of [[0,1],[run.length-1,run.length-2]])if(box(run[e])&&!box(run[n])){let a=0,b=1;const at=t=>run[n].map((v,i)=>v+(run[e][i]-v)*t);for(let k=0;k<20;k++){const m=(a+b)/2;box(at(m))?b=m:a=m}if(dist(at(b),run[e])>12)run[e]=at(b)}
   lines.push({...o,p:run})}run=[]};
  for(const q of o.p){if(box(q)){if(run.length)run.push(q);flush();run=[q]}else run.push(q)}
  if(run.length>1&&run.some(q=>!box(q)))flush()
 }
 add(3.3,[[-81.1,-11.7],[-75.3,-13.1],[-70,-12.3],[-61.3,-10.3],[-53.3,-7.7],[-46,-5],[-40,-1.7],[-35.3,.7],[-30.7,5.3],[-29.6,14],[-29.6,23],[-31.6,24.6]]);
 add(2.9,[[-31.6,24.6],[-36.7,27.7],[-42,30.7],[-50,34.3],[-58,37.7],[-66.7,40],[-76.7,41],[-78.4,42]]);
 add(2.7,[[-81.1,-11.7],[-81.7,-4],[-82.4,5],[-82.3,14],[-80.7,26.7],[-77.9,36],[-76.7,41]]);
 add(2.75,[[-29.6,27.6],[-31.5,31.7],[-36.3,46],[-37.3,48.3],[-38.3,50],[-47,66.7],[-48.6,69.6]]);
 add(3.6,[[-76.7,41],[-66.7,54.7],[-62,61]]);add(3,[[-26.6,49.4],[-41,48],[-50,46.2],[-58,44.3],[-64,42.6],[-68,41.4]]);
 add(4.6,[[-92,60],[-67.5,59.6],[-58,62.7],[-50,66.6],[-40,72],[-26,78],[-15,84]]);
 add(2.6,[[-75.6,-13.1],[-75.9,-17],[-77.4,-20],[-78.9,-22],[-79,-30],[-81.2,-31.1]]);add(2.7,[[-65.3,-12],[-65.3,-22],[-69,-31]]);add(3,[[-64,-13.6],[-48.3,-21.7],[-43,-25],[-29,-26]]);
 add(4,[[-29.6,27.2],[-20,27.2],[-14,29.4],[12,29.4],[47,29.7],[60.4,29.7],[85.3,29.7],[88,32]]);add(3,[[-29.6,3],[-27,-.6],[-19,-.6],[-19,27]]);
 add(3,[[31,-31],[39.6,-25],[43.6,0],[46.6,20],[47,29.7]]);add(3,[[9,2.4],[16,2.4],[43.6,1.4]]);add(3,[[15,2.4],[15,29.4]]);
 add(2,[[60.4,29.7],[60.4,-31]]);add(2.6,[[85.3,29.7],[85.3,22.4],[82,21],[73,-25],[71.7,-31]]);
 add(2.4,[[-56.3,-23.3],[-56.4,-17.9]]);add(2.4,[[-28.8,-26.4],[-18,-27]]);add(2.4,[[-52.4,70.2],[-50.5,66.4]]);
 add(2.2,[[-18,-27],[31,-31],[60.4,-31],[71.7,-31],[88,-30]]);add(1.5,[[41,-25.75],[88,-25.75]])
}
// The walks of the hill are one pavement of pale concrete, however many of them meet. A fine
// net of triangles is cut along its outline; its edge stands a little above the grass. Flights
// of steps bring their own slabs, and the courts beside the café their own paving.
function drawHillWalks(){
 const S=.5,u0=-104,v0=-34,nu=Math.round(94/S),nv=Math.round(124/S),slab=[.685,.665,.62],round=1.8;
 const joined=hillPieces.map(a=>hillPieces.map(b=>a===b||[a.l[0],a.l.at(-1)].some(p=>[b.l[0],b.l.at(-1)].some(q=>dist(p,q)<.3))));
 const yards=[yardSouth];
 const edgeOf=(p,ring)=>{let m=Infinity;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],x=b[0]-a[0],y=b[1]-a[1],k=clamp(((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1),0,1);m=Math.min(m,Math.hypot(p[0]-a[0]-x*k,p[1]-a[1]-y*k))}return inside(p,ring)?-m:m};
 // Less than nothing on the pavement. Corners between two walks are rounded off.
 const field=(u,v)=>{
  let f=9;const near=[];
  hillPieces.forEach((way,i)=>{const q=wayAt(way,u,v,2);if(q)near.push([q[0]-.05,i])});
  for(const [d] of near)f=Math.min(f,d);
  for(let i=0;i<near.length;i++)for(let j=0;j<i;j++){const [a,m]=near[i],[b,n]=near[j],h=Math.max(round-Math.abs(a-b),0);if(!joined[m][n])f=Math.min(f,Math.min(a,b)-h*h/round/4)}
  if(u> -35&&u< -20&&v> -5&&v<34){f=Math.min(f,edgeOf([u,v],hillPave.p));for(const y of yards)f=Math.max(f,-edgeOf([u,v],y))}
  // Square ends.
  for(const [a,b,x,y] of hillCaps)if(Math.hypot(u-a,v-b)<3.4)f=Math.max(f,(u-a)*x+(v-b)*y);
  return f
 };
 const F=new Float32Array((nu+1)*(nv+1)),H=new Float32Array((nu+1)*(nv+1)).fill(NaN),at=(i,j)=>i*(nv+1)+j;
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)F[at(i,j)]=field(u0+i*S,v0+j*S);
 const flanks=hillFlights.map(([,a,b,w])=>{const L=dist(a,b);return {a,L,w,x:(b[0]-a[0])/L,y:(b[1]-a[1])/L}});
 const lift=(u,v)=>.02+.04*hillEnd(u,v);
 // Next to steps the pavement keeps the level of the ground beside them.
 const beside=(u,v)=>{for(const {a,x,y,L,w} of flanks){const d=(u-a[0])*x+(v-a[1])*y,s=(v-a[1])*x-(u-a[0])*y,R=w/2+.4;if(d>-.02&&d<L+.02&&Math.abs(s)<R)return [a[0]+x*d-y*R*(s<0?-1:1),a[1]+y*d+x*R*(s<0?-1:1)]}return [u,v]};
 const high=(i,j)=>{const k=at(i,j);if(Number.isNaN(H[k])){const u=u0+i*S,v=v0+j*S;H[k]=ground(...hillAt(...beside(u,v)))+lift(u,v)}return H[k]};
 // The steps keep clear: what is left of a piece outside their rectangle.
 const holds=hillFlights.map(([,a,b,w])=>{const L=dist(a,b),x=(b[0]-a[0])/L,y=(b[1]-a[1])/L,A=hillApron-.12,R=w/2-.01,m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  return {m,far:L/2+A+R+1,sides:[[-x,-y,-(a[0]*x+a[1]*y)+A],[x,y,b[0]*x+b[1]*y+A],[-y,x,-a[0]*y+a[1]*x+R],[y,-x,a[0]*y-a[1]*x+R]]}});
 const half=(p,[x,y,k],out)=>{const r=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],s=(a[0]*x+a[1]*y-k)*out,t=(b[0]*x+b[1]*y-k)*out;if(s>=0)r.push(a);if(s>=0!==t>=0){const q=s/(s-t);r.push(a.map((e,n)=>e+(b[n]-e)*q))}}return r};
 const top=([u,v,y])=>{const [x,z]=hillAt(u,v);return [x,y,z]},down=(p,h)=>[p[0],p[1]-h,p[2]];
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  if(F[at(i,j)]>0&&F[at(i+1,j)]>0&&F[at(i,j+1)]>0&&F[at(i+1,j+1)]>0)continue;
  const u=u0+i*S,v=v0+j*S,X=hillAt(u+S/2,v+S/2);if(heightAt(...X)||yardLevel(u+S/2,v+S/2)!==null&&field(u+S/2,v+S/2)>0)continue;
  const c=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>[u0+a*S,v0+b*S,high(a,b),F[at(a,b)]]);group(...X);
  for(const t of [[c[0],c[1],c[2]],[c[0],c[2],c[3]]]){
   const p=[],rim=[];
   for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3];if(a[3]<=0)p.push(a);if(a[3]<=0!==b[3]<=0){const q=a[3]/(a[3]-b[3]),m=a.map((e,n)=>e+(b[n]-e)*q);p.push(m);rim.push(m)}}
   if(p.length<3)continue;
   let parts=[p];
   for(const h of holds){if(Math.hypot(h.m[0]-u,h.m[1]-v)>h.far)continue;const next=[];for(let q of parts){for(const s of h.sides){const o=half(q,s,1);if(o.length>2)next.push(o);q=half(q,s,-1);if(q.length<3)break}}parts=next}
   // Where the slab of a flight cuts in, the pavement shows its edge and not the grass below.
   for(const h of holds)if(Math.hypot(h.m[0]-u,h.m[1]-v)<h.far)for(const q of parts)for(let k=0;k<q.length;k++){
    const a=q[k],b=q[(k+1)%q.length];if(dist(a,b)>.01&&h.sides.some(([x,y,e])=>Math.abs(a[0]*x+a[1]*y-e)<1e-6&&Math.abs(b[0]*x+b[1]*y-e)<1e-6))quad(top(a),top(b),down(top(b),.2),down(top(a),.2),poured,slab)
   }
   for(const q of parts){const r=q.map(top);for(let k=1;k<r.length-1;k++){vertex(r[0],0,0,poured,slab);vertex(r[k],0,0,poured,slab);vertex(r[k+1],0,0,poured,slab)}}
   if(rim.length===2&&parts.length){const [a,b]=rim.map(top),m=[(rim[0][0]+rim[1][0])/2,(rim[0][1]+rim[1][1])/2];if(!holds.some(h=>h.sides.every(([x,y,k])=>m[0]*x+m[1]*y<k)))quad(down(a,.36),down(b,.36),b,a,poured,shade(slab,.78))}
  }
 }
 // Joints across each walk, as deep as a pencil line, following the pavement exactly.
 const surface=(u,v)=>{const a=(u-u0)/S,b=(v-v0)/S,i=Math.floor(a),j=Math.floor(b),x=a-i,y=b-j;return y>x?high(i,j)*(1-y)+high(i,j+1)*(y-x)+high(i+1,j+1)*x:high(i,j)*(1-x)+high(i+1,j)*(x-y)+high(i+1,j+1)*y};
 const clear=(u,v,way)=>field(u,v)<-.03&&!inside([u,v],hillPave.p)&&yardLevel(u,v)===null&&!heightAt(...hillAt(u,v))&&!holds.some(h=>h.sides.every(([x,y,k])=>u*x+v*y<k+.02))&&!hillPieces.some((o,k)=>k<way&&wayAt(o,u,v,0));
 hillPieces.forEach(({l,half:W},way)=>{
  let run=0,next=1.2;
  for(let i=1;i<l.length;i++){
   const a=l[i-1],b=l[i],L=dist(a,b),x=(b[0]-a[0])/L,y=(b[1]-a[1])/L;
   for(;next<run+L;next+=1.7){
    const t=next-run,m=(a[3]??W)+((b[3]??W)-(a[3]??W))*t/L,P=(d,s)=>{const u=a[0]+x*(t+d)-y*s,v=a[1]+y*(t+d)+x*s;return top([u,v,surface(u,v)+.004])},n=Math.ceil(m*2/.25);group(...hillAt(a[0]+x*t,a[1]+y*t));
    for(let k=0;k<n;k++){const s=-m+2*m*k/n,e=-m+2*m*(k+1)/n;if(clear(a[0]+x*t-y*(s+e)/2,a[1]+y*t+x*(s+e)/2,way))quad(P(0,s),P(0,e),P(.022,e),P(.022,s),13,shade(slab,.66))}
   }
   run+=L
  }
 })
}
// ---- Drawing.
function drawHillYard(){
 if(!hillGrid||!sci)return;
 const lime=[.86,.835,.775],seat=[.90,.875,.82],stone=[.79,.765,.70],grit=[.63,.60,.535],black=[.09,.095,.10],steel=[.50,.52,.53],soil=[.27,.21,.16];
 const P=(u,v,y)=>{const [x,z]=hillAt(u,v);return [x,y,z]},rnd=(i,j)=>{const s=Math.sin(i*12.9+j*78.2+3.7)*43758.5;return s-Math.floor(s)};
 const lawnUV=p=>[.5+p[0]/N,.5+p[2]/N];
 // A four-sided piece of ground, corners in turn, cut into n by m; y gives the height.
 const sheet=(q,n,m,y,id,col,size=0)=>{
  const at=(i,j)=>{const s=i/n,t=j/m,f=k=>(q[0][k]*(1-s)+q[1][k]*s)*(1-t)+(q[3][k]*(1-s)+q[2][k]*s)*t,u=f(0),v=f(1);return [P(u,v,typeof y==='function'?y(u,v):y),u,v]};
  for(let i=0;i<n;i++){group(...hillAt(...[0,1].map(k=>(q[0][k]*(1-i/n)+q[1][k]*i/n+q[3][k]*(1-i/n)+q[2][k]*i/n)/2)));
   for(let j=0;j<m;j++){const c=[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)],tone=typeof col==='function'?col(i,j):col;for(const k of [0,1,2,0,2,3]){const [p,u,v]=c[k];vertex(p,...(id===-1?lawnUV(p):[u/(size||1),v/(size||1)]),id,tone)}}}
 };
 // A wall along a line from [u,v] to [u,v], w thick, between two heights.
 const wall=(a,b,w,low,top,col=lime)=>{
  const L=dist(a,b),n=Math.max(1,Math.round(L/2.2)),du=(b[0]-a[0])/L,dv=(b[1]-a[1])/L;group(...hillAt((a[0]+b[0])/2,(a[1]+b[1])/2));
  const p=(t,s,h)=>P(a[0]+du*t-dv*s,a[1]+dv*t+du*s,h),lo=t=>typeof low==='function'?low(a[0]+du*t,a[1]+dv*t):low,hi=t=>typeof top==='function'?top(a[0]+du*t,a[1]+dv*t):top;
  for(let i=0;i<n;i++){
   const t=L*i/n,e=L*(i+1)/n-(i<n-1?.012:0),k=.97+.05*rnd(i,L);
   for(const s of [-w/2,w/2])quad(p(t,s,lo(t)),p(e,s,lo(e)),p(e,s,hi(e)),p(t,s,hi(t)),poured,shade(col,k*.86));
   quad(p(t,-w/2,hi(t)),p(e,-w/2,hi(e)),p(e,w/2,hi(e)),p(t,w/2,hi(t)),poured,shade(col,k))
  }
  for(const t of [0,L])quad(p(t,-w/2,lo(t)),p(t,w/2,lo(t)),p(t,w/2,hi(t)),p(t,-w/2,hi(t)),poured,shade(col,.8))
 };
 // Steps between v0 (foot) and v1 (top), n risers.
 const steps=(u0,u1,v0,v1,n,low,top)=>{
  group(...hillAt((u0+u1)/2,(v0+v1)/2));const d=(v1-v0)/n,r=(top-low)/n;
  for(let i=0;i<n;i++){
   const v=v0+i*d,h=low+(i+1)*r;quad(P(u0,v,h-r-.02),P(u1,v,h-r-.02),P(u1,v,h),P(u0,v,h),13,shade(stone,.72));
   quad(P(u0,v,h),P(u1,v,h),P(u1,v+d*.12,h),P(u0,v+d*.12,h),13,shade(stone,1.13));quad(P(u0,v+d*.12,h),P(u1,v+d*.12,h),P(u1,v+d,h),P(u0,v+d,h),13,shade(stone,.99+.02*(i%2)));
   for(const u of [u0,u1])quad(P(u,v,low-.2),P(u,v+d,low-.2),P(u,v+d,h),P(u,v,h),13,shade(stone,.8))
  }
 };
 const rail=(u,v0,v1,y0,y1)=>{
  const turn=hillTurn;for(const [v,y] of [[v0,y0],[v1,y1]]){const [x,z]=hillAt(u,v);cube(x,y-.1,z,.045,.045,1.02,13,steel,turn)}
  for(const h of [.9,.5]){const a=.022;quad(P(u-a,v0,y0+h),P(u-a,v1,y1+h),P(u+a,v1,y1+h),P(u+a,v0,y0+h),13,shade(steel,1.1));for(const s of [-a,a])quad(P(u+s,v0,y0+h-.04),P(u+s,v1,y1+h-.04),P(u+s,v1,y1+h),P(u+s,v0,y0+h),13,steel)}
 };
 // Long pavers in broken rows, pale and grey, as in the photographs.
 const pavers=(v0,v1,L,R,y=(u,v)=>yardLevel(u,v)??yardLow(u))=>{
  const rows=Math.round((v1-v0)/.62);
  for(let j=0;j<rows;j++){
   const a=v0+(v1-v0)*j/rows,b=v0+(v1-v0)*(j+1)/rows,m=(a+b)/2,l=L(m),r=R(m),n=Math.ceil((r-l)/1.9)+1,off=rnd(j,v0)*1.9;
   for(let i=0;i<n;i++){
    const p=t=>[clamp(l-off+t*1.9,L(a),R(a)),clamp(l-off+t*1.9,L(b),R(b))],[p0,p1]=p(i),[q0,q1]=i===n-1?[R(a),R(b)]:p(i+1);if(q0-p0+q1-p1<.02)continue;
    group(...hillAt((p0+q0)/2,m));const k=rnd(i+j*7,j*3+v0),col=k<.42?[.60,.62,.645]:k<.75?[.71,.72,.725]:[.86,.855,.83],h=(u,v)=>y(clamp(u,L(v)+.001,R(v)-.001),v)+.014;
    quad(P(p0,a,h(p0,a)),P(q0-.012,a,h(q0,a)),P(q1-.012,b-.012,h(q1,b)),P(p1,b-.012,h(p1,b)),13,shade(col,.95+.08*rnd(i,j)))
   }
  }
 };
 const k0=()=>-15.5,edge=v=>lawnEdge(v),T=terraceBox;
 pavers(28,31.88,k0,()=>89.9);pavers(27.62,28,k0,v=>lawnEdge(v));pavers(26.42,27.6,k0,()=>18);pavers(26.42,27.6,()=>40.5,edge);
 pavers(6.78,26.42,()=>12.12,()=>18);pavers(3.5,26.42,()=>40.5,edge);pavers(.08,6.76,()=>8.32,()=>15.6);pavers(.08,3.5,()=>15.6,edge);pavers(3.5,6.78,()=>15.6,()=>18);
 pavers(-2.84,.08,()=>15.62,edge);pavers(-7.98,-2.84,()=>25.62,edge);
 // The plaza south of the café, cut round where the seat steps begin.
 const arc=v=>v>1.6&&v<22.6?ringEdge(v,seatR[0]):-21.5;
 pavers(-2.18,.02,()=>-21.5,()=>-15.46);pavers(.02,6.74,arc,()=>-9.72);pavers(6.74,32.36,arc,()=>-15.48);
 for(const [R0,R1,y,drop] of [[seatR[0],seatR[1],24.62,southPlaza],[seatR[1],seatR[2],24.17,24.62],[seatR[2],seatR[2],23.5,24.17]]){
  const n=26,at=(i,R)=>{const v=1.6+21*i/n;return [ringEdge(v,R),v]};group(...hillAt(-25,12));
  for(let i=0;i<n;i++){
   const a=at(i,R0),b=at(i+1,R0),c=at(i+1,R1),d=at(i,R1),lip=(q,s)=>[q[0]+s,q[1]],tone=.96+.05*rnd(i,R0);
   quad(P(...a,y-.3),P(...b,y-.3),P(...b,drop+.016),P(...a,drop+.016),13,shade(seat,.82*tone));
   if(R1>R0)quad(P(...a,y+.012),P(...b,y+.012),P(...c,y+.012),P(...d,y+.012),13,shade(seat,tone));
   quad(P(...a,drop+.02),P(...b,drop+.02),P(...lip(b,.42),drop+.02),P(...lip(a,.42),drop+.02),13,shade(seat,1.05*tone))
  }
 }
 for(const v of [1.6,22.6])for(const [R0,R1,y] of [[seatR[0],seatR[1],24.62],[seatR[1],seatR[2],24.17]])wall([ringEdge(v,R0),v],[ringEdge(v,R1),v],.24,23.2,y+.45,seat);
 wall([-21.42,23.4],[-21.42,22.6],.24,23.6,southPlaza+.02,seat);wall([-21.5,.72],[-21.5,1.6],.24,23.4,southPlaza+.02,seat);
 // ---- The planted terrace.
 const low=(u,v)=>yardLow(u)-.12;
 sheet([[T[0]+.2,T[1]+.2],[T[2]-.2,T[1]+.2],[T[2]-.2,T[3]-.2],[T[0]+.2,T[3]-.2]],18,20,(u,v)=>terraceY-(u>28&&u<31.7&&v<5.2||u>32&&u<33.8&&v>25.9?.9:0)+.012,13,(i,j)=>shade([.74,.725,.70],.95+.05*rnd(i>>1,j)));
 for(const [a,b] of [[[18,3.5],[28,3.5]],[[31.7,3.5],[40.5,3.5]],[[40.5,3.5],[40.5,27.6]],[[40.5,27.6],[33.8,27.6]],[[32,27.6],[18,27.6]],[[18,27.6],[18,3.5]]])wall(a,b,.42,low,terraceY+.05,seat);
 for(const u of [28,31.7])wall([u,3.5],[u,5.2],.24,low,terraceY+.05,seat);for(const u of [32,33.8])wall([u,25.9],[u,27.6],.24,low,terraceY+.05,seat);
 steps(28.1,31.6,3.5,5.1,4,yardLow(30),terraceY+.012);steps(32.1,33.7,27.6,26,4,yardLow(33),terraceY+.012);
 sheet([[28.1,5.1],[31.6,5.1],[31.6,6.4],[28.1,6.4]],2,1,terraceY+.016,13,[.72,.705,.68]);sheet([[32.1,24.8],[33.7,24.8],[33.7,26],[32.1,26]],1,1,terraceY+.016,13,[.72,.705,.68]);
 for(const u of [28.3,31.4])rail(u,3.4,5.3,yardLow(30),terraceY);for(const u of [32.25,33.55])rail(u,27.7,25.8,yardLow(33),terraceY);
 for(const [i,[u,v]] of [[27.1,8.3],[35.4,8.3],[30.8,13.3],[35.6,13.3],[30.6,18.2],[27.5,22.3],[34.7,22.3]].entries()){
  sheet([[u-1,v-1],[u+1,v-1],[u+1,v+1],[u-1,v+1]],1,1,terraceY+.03,13,soil);
  for(let k=0;k<9;k++)smlShrub((a,b,h)=>P(a,b,terraceY+h),u-.66+(k%3)*.66,v-.66+(k/3|0)*.66,.02,.3,.3+.06*rnd(k,i),k*3.1+i,[.36,.47,.22]);
  for(const s of [-1,1]){wall([u+s*1.04,v-1.08],[u+s*1.04,v+1.08],.08,terraceY,terraceY+.06,stone);wall([u-1.08,v+s*1.04],[u+1.08,v+s*1.04],.08,terraceY,terraceY+.06,stone)}
 }
 // Folded steel tables with a bench on either side.
 const table=(u,v,turn,y)=>{
  const c=Math.cos(turn),s=Math.sin(turn),B=(a,b,h,w,d,t)=>{const [x,z]=hillAt(u+a*c-b*s,v+a*s+b*c);cube(x,y+h,z,w,d,t,13,black,hillTurn+turn)};group(...hillAt(u,v));
  B(0,0,.7,1.9,.85,.07);for(const k of [-1,1]){B(0,k*.85,.42,1.9,.36,.06);B(k*.7,0,0,.09,.6,.7);B(k*.7,0,.34,.08,1.75,.07)}
  const [x,z]=hillAt(u,v),a=hillTurn+turn;prop(x,z,Math.cos(a),Math.sin(a),1.9,.85,.77);
  // Sit on either bench with the legs under the table.
  for(const k of [-1,1]){const [X,Z]=hillAt(u-k*.85*s,v+k*.85*c);prop(X,Z,k*Math.cos(a),k*Math.sin(a),1.9,.36,.48,true);seats.at(-1).table=true}
 };
 for(const [u,v,t] of [[24,11,0],[24,16.7,.2],[33.2,16.4,0],[37.4,18.6,0],[30.4,21.8,0],[23.6,21.4,-.15]])table(u,v,t,terraceY);
 for(const [u,v] of [[82.6,9],[84.2,-1],[81.4,4]])table(u,v,PI/2,gardenY);
 // Slim posts under a flat round shade.
 for(const [u,v] of [[21.4,7.4],[21.4,23.6],[37.8,10.6],[37.8,23.6],[25,29.8],[49,30.6],[70,31.2],[83.4,20.4],[86.8,-14]]){
  const [x,z]=hillAt(u,v),y=ground(x,z);group(x,z);cube(x,y,z,.12,.12,5.1,13,black);
  for(let k=0;k<12;k++){const e=k*PI/6,f=e+PI/6,R=(b,r,h)=>[x+r*Math.cos(b),y+5.1+h,z+r*Math.sin(b)];quad(R(e,.48,.06),R(f,.48,.06),R(f,0,.12),R(e,0,.12),13,black);quad(R(e,.44,0),R(f,.44,0),R(f,0,0),R(e,0,0),13,[1.6,1.45,1.15]);quad(R(e,.48,0),R(f,.48,0),R(f,.48,.06),R(e,.48,.06),13,black)}
 }
 // ---- The lawns, each a step above the last. Open ends run out to the ground as it lies.
 const own=(u,v)=>yardLevel(clamp(u,41.3,89.98),clamp(v,-24.98,31.85))+.014,[hu0,hv0,hu1,hv1]=courtHole,kerb=.32;
 const lawn=(q,n,m)=>sheet(q,n,m,own,-1,white),E=v=>lawnEdge(v)+kerb;
 lawn([[E(-2.5),-2.5],[59.4,-2.5],[59.4,23.6],[E(23.6),23.6]],6,12);lawn([[E(-24.98),-24.98],[47.7,-24.98],[47.7,-2.5],[E(-2.5),-2.5]],3,12);
 lawn([[61.7,-24.98],[71.5,-24.98],[upperEdge(23.6),23.6],[61.7,23.6]],6,24);
 sheet([[59.4,-24.98],[61.4,-24.98],[61.4,23.6],[59.4,23.6]],1,24,own,poured,(i,j)=>shade(lime,.95+.04*(j%2)));sheet([[59.4,23.6],[61.4,23.6],[61.4,28],[59.4,28]],1,4,own,poured,shade(lime,.97));
 sheet([[71.5,-24.98],[73.5,-24.98],[upperEdge(23.6)+2,23.6],[upperEdge(23.6),23.6]],1,24,own,poured,(i,j)=>shade(lime,.95+.04*(j%2)));
 sheet([[73.8,-24.98],[87.58,-24.98],[87.58,23.6],[upperEdge(23.6)+2.3,23.6]],6,24,own,13,(i,j)=>shade(grit,.97+.05*rnd(i,j)));
 sheet([[87.6,-24.98],[89.98,-24.98],[89.98,28],[87.6,28]],2,26,(u,v)=>yardLevel(Math.max(u,87.62),clamp(v,-24.98,31.8))+.01,-1,white);
 sheet([[61.7,23.6],[82.98,23.6],[82.98,27.7],[61.7,27.7]],10,2,upperY+.01,-1,white);
 const under=(u,v)=>(yardLevel(clamp(u,41.3,89.9),clamp(v,-24.9,31.8))??25.2)-.8,span=(a,b,f,top)=>{const n=9;for(let i=0;i<n;i++){const v=a+(b-a)*i/n,w=a+(b-a)*(i+1)/n;wall([f(v),v],[f(w),w],kerb,24.6,top,lime)}};
 const rise=(y,s)=>(u,v)=>v< -21?own(u+s,v)+.03:y+.03;
 span(-24.9,23.6,v=>lawnEdge(v)+.16,rise(lawnY,.3));span(-24.9,27.9,()=>61.56,rise(upperY,.3));span(-24.9,23.6,v=>upperEdge(v)+2.15,rise(gardenY,.3));
 wall([61.4,27.84],[83,27.84],.32,24.8,upperY+.05);wall([83,23.6],[83,28],.24,24.8,gardenY+.05);wall([87.6,23.6],[87.6,28],.24,24.8,gardenY+.05);wall([lawnEdge(26)+.1,23.6],[lawnEdge(28),27.9],.24,24.8,lawnY+.05);
 sheet([[lawnEdge(23.6)+.3,23.6],[59.4,23.6],[59.4,26.65],[lawnEdge(26.65),26.65]],4,2,lawnY+.014,13,(i,j)=>shade(stone,.98+.03*((i+j)%2)));
 steps(lawnEdge(28)+.1,59.4,28,26.65,3,yardLow(54),lawnY+.014);steps(83.1,87.5,28,23.6,9,yardLow(85),gardenY+.012);
 for(const u of [83.4,87.2])rail(u,28.1,23.4,yardLow(85),gardenY);for(const u of [59.5,61.3])rail(u,28,23.6,yardLow(60),lawnY+.04);
 // ---- The sunken court: a curb, a planted border, a rail, and a room's depth of air.
 const Y=lawnY+.02;
 for(const [a,b] of [[[47.7,-24.3],[47.7,-2.5]],[[47.7,-2.5],[59.2,-2.5]],[[59.2,-2.5],[59.2,-24.3]],[[59.2,-24.3],[47.7,-24.3]]])wall(a,b,.42,25,Y+.16,lime);
 for(const q of [[[47.9,-24.1],[hu0,-24.1],[hu0,-2.7],[47.9,-2.7]],[[hu0,-24.1],[59,-24.1],[59,hv0],[hu0,hv0]],[[hu0,hv1],[59,hv1],[59,-2.7],[hu0,-2.7]],[[hu1,hv0],[59,hv0],[59,hv1],[hu1,hv1]]])sheet(q,2,3,Y,13,soil);
 sheet([[47.7,-24.98],[59.4,-24.98],[59.4,-24.3],[47.7,-24.3]],4,1,own,-1,white);
 for(let v=-23.4;v<-2.9;v+=1.05)for(const u of [48.7,49.8,50.6])if(rnd(u,v)>.12)smlShrub((a,b,h)=>P(a,b,Y+h),u,v+rnd(v,u)*.4,0,.42+.14*rnd(u,v),.55+.35*rnd(v,u),u*3+v,[[.33,.43,.2],[.42,.40,.2],[.29,.39,.22]][Math.floor(rnd(v,u+2)*3)]);
 for(let u=51.6;u<58.8;u+=1.05)for(const v of [-23.2,-22,-4.9,-3.6])smlShrub((a,b,h)=>P(a,b,Y+h),u,v,0,.45,.6+.3*rnd(u,v),u+v*2,[.34,.42,.21]);
 const hole=[[hu0,hv0],[hu1,hv0],[hu1,hv1],[hu0,hv1]];group(...hillAt(55,-13));
 hole.forEach((a,i)=>{
  const b=hole[(i+1)%4],L=dist(a,b),n=Math.round(L/1.5),p=(t,y)=>P(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,y);
  for(let k=0;k<n;k++){
   quad(p(k/n,22.2),p((k+.98)/n,22.2),p((k+.98)/n,Y+.12),p(k/n,Y+.12),13,shade([.62,.60,.56],.94+.05*(k%2)));
   if(i===1||i===3)quad(p((k+.12)/n,22.4),p((k+.88)/n,22.4),p((k+.88)/n,24.7),p((k+.12)/n,24.7),13,[.23,.30,.33])
  }
  const m=Math.round(L/1.2);for(let k=0;k<m;k++){const q=p(k/m,Y);cube(q[0],q[1],q[2],.04,.04,1.12,13,black,hillTurn)}
  for(const h of [1.1,.92,.74,.56,.38,.2])quad(p(0,Y+h),p(1,Y+h),p(1,Y+h+.022),p(0,Y+h+.022),13,black)
 });
 sheet(hole,5,8,22.25,13,(i,j)=>shade([.60,.585,.55],.95+.04*((i+j)%2)));
 // ---- The oval lawn: a pale curb that holds it up beside the climbing path.
 for(let i=0;i<hillOval.length;i++){
  const a=hillOval[i],b=hillOval[(i+1)%hillOval.length],L=dist(a,b),n=Math.max(1,Math.round(L/1.6)),climb=i>=3&&i<=9,h=climb?.34:.13,w=climb?.46:.3;
  for(let k=0;k<n;k++){const q=t=>[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n],g=(u,v)=>ground(...hillAt(u,v));wall(q(k),q(k+1),w,(u,v)=>g(u,v)-.35,(u,v)=>Math.max(g(u,v),g(u-1.1,v+2.4*(climb?1:0)))+h,lime)}
 }
 drawHillWalks();
 // Meadow plants stand thick on the banks between the paths.
 for(const [m,ring] of hillMeadows.entries()){
  const us=ring.map(p=>p[0]),vs=ring.map(p=>p[1]);let i=0;
  for(let u=Math.min(...us);u<Math.max(...us);u+=.86)for(let v=Math.min(...vs);v<Math.max(...vs);v+=.86){
   i++;const a=u+rnd(i,m),b=v+rnd(m+5,i),[x,z]=hillAt(a,b);
   if(!inside([a,b],ring)||heightAt(x,z)||yardLevel(a,b)!==null||hillWayNear(x,z,1.1)||onSteps(x,z))continue;
   // A clump of tall grass and stems: slim leaves that lean out from one root.
   const y=ground(x,z)-.05,tall=.42+.42*rnd(i,m+2)+(m>3?.2:0),tone=[[.38,.50,.20],[.46,.55,.25],[.33,.45,.19],[.58,.56,.30]][Math.floor(rnd(i,m+9)*4)];group(x,z);
   for(let k=0;k<12;k++){
    const t=k*2.4+6*rnd(i,3),r=.42*rnd(k,i),X=x+r*Math.cos(t),Z=z+r*Math.sin(t),w=.016+.014*rnd(i,k+4),h=tall*(.6+.5*rnd(k+3,i)),o=.12+.3*rnd(i+1,k),c=Math.cos(t),d=Math.sin(t),col=shade(tone,.8+.4*rnd(k,i+1)),q=[X+o*c,y+h,Z+o*d],n=[X+o*c*.35,y+h*.6,Z+o*d*.35];
    vertex([X-d*w,y,Z+c*w],0,0,13,shade(col,.55));vertex([X+d*w,y,Z-c*w],1,0,13,shade(col,.55));vertex([n[0]+d*w*.8,n[1],n[2]-c*w*.8],1,1,13,col);
    vertex([X-d*w,y,Z+c*w],0,0,13,shade(col,.55));vertex([n[0]+d*w*.8,n[1],n[2]-c*w*.8],1,1,13,col);vertex([n[0]-d*w*.8,n[1],n[2]+c*w*.8],0,1,13,col);
    vertex([n[0]-d*w*.8,n[1],n[2]+c*w*.8],0,0,13,col);vertex([n[0]+d*w*.8,n[1],n[2]-c*w*.8],1,0,13,col);vertex(q,.5,1,13,shade(col,1.15))
   }
  }
 }
 for(const [u,v] of [[-64.5,-14.2],[-54.6,-10.8],[-46.2,-8],[-36.6,-3.4],[-33.6,29.6],[-38.4,43.6],[-41.6,51.6],[-49.6,64.4],[-45,34.8],[-60,40.6],[-79,43.4],[-84,12],[-50.4,48.4],[-63,45],[-29.4,20.4],[-29.2,7.6],[43.6,-27.4],[74.6,-28.6],[90.8,30]])if(!heightAt(...hillAt(u,v)))postLamp(...hillAt(u,v))
}
// What stops a walker: the rail round the sunken court, and the tall walls beside the steps.
function planHillYard(){
 if(!hillGrid||!sci)return;
 const F=rescoFrame('sh'),[a,b,c,d]=courtHole;
 courtSolid(F,(a+c)/2,(b+d)/2,(c-a)/2+.05,(d-b)/2+.05,2.6);
 for(const v of [1.6,22.6])courtSolid(F,ringEdge(v,41.1),v,2,.14,1.1);
 courtSolid(F,83,25.8,.1,2.2,1.4)
}
