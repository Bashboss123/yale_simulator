// Factual landmark coordinates from the Yale 30-Day Map Challenge campus/yale.json.
// OSM contributors (ODbL 1.0). East and south offsets in metres from the dataset origin.
const campusBase='https://yale-30-day-map-challenge.vercel.app/campus/';
const campusOrigin=xy(-72.929483,41.309406);
const campusXY=(x,z)=>[campusOrigin[0]+x,campusOrigin[1]+z];
const landmarks=[
 ['Harkness Tower',1,.6,65.8,73.1,59.7,'Branford College'],
 ['Old Campus',73.1,59.7,0,97,86,'Phelps Gate'],
 ['Sterling Memorial Library',60.9,-206.4,45.7,130.25,-153.44,'Cross Campus'],
 ['Beinecke Library',180.5,-242.2,17.7,202,-230.48,'Hewitt Quadrangle'],
 ['Cross Campus',178.6,-119.4,0,164,-128,'College Street'],
 ['Woolsey Hall',280.1,-207.9,25.4,249,-185,'Grove Street'],
 ['Battell Chapel',160.9,-1.6,26,128,15,'Old Campus'],
 ['Yale University Art Gallery',-106.3,110.8,31,-115,145,'Chapel Street'],
 ['Payne Whitney Gym',-119.9,-485.2,62.8,-76.88,-435.11,'Tower Parkway'],
 ['New Haven Green',203.4,152.9,0,232,170,'Downtown'],
 ['Grove Street Cemetery',204.1,-484.6,0,198.65,-335.03,'Grove Street'],
 ['Peabody Museum',689.3,-730.6,30.9,642,-699,'Whitney Avenue'],
 ['Kline Biology Tower',581.1,-870.2,77,598.3,-932.45,'Science Hill'],
 null,
 ['Yale Center for British Art',-115.2,166.9,22,-102,142,'Chapel Street'],
 ['Schwarzman Center',259.9,-261.8,31.9,217,-222,'Hewitt Quadrangle'],
 ['Sterling Law Building',112.6,-294.6,24.9,68,-258,'Wall Street'],
 ['Ingalls Rink',374.3,-817.5,19.5,332,-777,'Sachem Street'],
 ['Kroon Hall',512.8,-816.9,20.2,480,-811,'Science Hill'],
 ['Yale Science Building',656.3,-888.6,35.8,589,-913,'Science Hill'],
 ['Yale Science Building Pavilion',606,-861.8,13.5,591,-831,'Science Hill'],
 ['Humanities Quadrangle',9,-320,61,36,-281.58,'York Street']
];
const sites=landmarks.map(row=>{
 if(!row)return ['Yale School of Medicine',...P(329,565),26,...P(333,580),'Cedar Street'];
 const [name,x,z,h,u,v,zone]=row;
 return [name,...campusXY(x,z),Math.max(1,h),...campusXY(u,v),zone];
});
const H=sites[0],B=sites[3],K=sites[12];
let rawRelief=false,flatCampus=false;
let campusActive=false,campusGrid=null,campusPlaces=[],crosswalks=[];
const campusFiles=['yale','terrain','roof-colours'];
// Convert the flat coordinate pairs and preserve polygon interiors.
function campusPlan(data,colors){
 const {origin,buildings:bs,roads,trees:ts,areas,bounds}=data;
 if(!origin||!Number.isFinite(origin.lat)||!Number.isFinite(origin.lon)||Math.abs(origin.lon+72.929483)>.00001||Math.abs(origin.lat-41.309406)>.00001||
 ![bs,roads,areas,ts,bounds].every(Array.isArray)||!bs.length||!roads.length||ts.length%3||bounds.length!==4)throw Error('Unexpected campus format');
 function pos(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>5000||Math.abs(z)>5000)throw Error('Bad campus coordinates');
  return campusXY(x,z);
 }
 function points(p,min=3){
  if(!Array.isArray(p)||p.length<min*2||p.length%2||p.length>30000)throw Error('Bad geometry');
  let out=[];for(let i=0;i<p.length;i+=2)out.push(pos(p[i],p[i+1]));return out;
 }
 const valid=(p,n=3)=>Array.isArray(p)&&p.length>=n*2&&p.length%2===0;
 const holes=o=>Array.isArray(o.o)?o.o.filter(p=>valid(p)).map(p=>points(p)):[];

 const rgb=colors?.n===bs.length&&colors.c?.length===bs.length?colors.c:[];
 let blocks=bs.map((o,i)=>{
  if(!valid(o.p))return null;
  const p=points(o.p),h=clamp(Number(o.h)||8,1,180);
  let t=o.n==='Beinecke Library'?4:/Kline Biology|Kroon Hall|British Art/.test(o.n)?3:
    /Woolsey|Connecticut Hall|Phelps Hall/.test(o.n)?1:o.y?0:h>23?3:1;
  const code=rgb[i],color=/^[a-f0-9]{6}$/i.test(code)?[0,2,4].map(j=>parseInt(code.slice(j,j+2),16)/255):null;
  return {mapRecord:i+1,p,h,t,holes:holes(o),min:clamp(+o.m||0,0,h-.1),color,name:o.n};
 }).filter(Boolean);
 // These footprints share a line with the building beside them. Drawn on exactly the same
 // plane the two walls would flicker, so the smaller one steps in by a hand's width.
 // It keeps the finish chosen from its original outline.
 for(const o of blocks)if([2100,2270,2271,2303].includes(o.mapRecord)){o.drawn=o.p;o.p=stepIn(o.p,.05)}
 blocks.push(...blocks.flatMap(joinAlley),...blocks.flatMap(splitWatson),...blocks.flatMap(splitGallery),...blocks.flatMap(splitBecton));
 let paths=roads.filter(o=>valid(o.p,2)).map(o=>({p:points(o.p,2),under:!!o.u,oneway:!!o.o,w:[2.4,4.8,8,11.5][o.k]||3}));
 if(!blocks.length||!paths.length)throw Error("No map geometry");
 let greens=areas.filter(o=>valid(o.p)).map(o=>({p:points(o.p),holes:holes(o),kind:o.k,water:o.k==='water'}));
 let forest=[];
 for(let i=0;i<ts.length;i+=3)forest.push([...pos(ts[i],ts[i+1]),clamp((Number(ts[i+2])||4)*2.8,5,23)]);
 const crossings=(data.crossings||[]).filter(o=>[o.hx,o.hz,o.w].every(Number.isFinite))
  .map(o=>({p:pos(o.x,o.z),dx:o.hx,dz:o.hz,w:clamp(o.w,2,24)}));
 const places=(data.places||[]).filter(o=>typeof o.n==='string').map(o=>({name:o.n,p:pos(o.x,o.z),aliases:Array.isArray(o.a)?o.a:[]}));
 let [x,z]=pos(bounds[0],bounds[1]),[u,v]=pos(bounds[2],bounds[3]);
 if(!(x<u&&z<v))throw Error('Bad campus bounds');
 // Junctions with traffic lights, plus Tower Parkway at Dixwell, which
 // OpenStreetMap marks but the junction list leaves out.
 const signals=(data.junctions||[]).filter(j=>j.c==='signal').map(j=>pos(j.x,j.z));
 if(signals.length)signals.push(pos(-77,-457));
 return {signals,blocks,paths,greens,forest,crossings,places,x,z,u,v};
}
function readRelief(d){
 if(!d||d.nx!==434||d.nz!==384||d.step!==30||d.x0!==-6500||d.z0!==-7000)return null;
 let a=decode(d.h);if(a.length!==2*d.nx*d.nz)return null;
 const buf=new DataView(a.buffer);
 const sample=i=>buf.getInt16(i*2,true)*.1;
 function height(x,z){
  let u=clamp((x-campusOrigin[0]-d.x0)/d.step,0,d.nx-1.001),v=clamp((z-campusOrigin[1]-d.z0)/d.step,0,d.nz-1.001);
  let i=Math.floor(v)*d.nx+Math.floor(u);u%=1;v%=1;
  return (1-v)*(sample(i)*(1-u)+sample(i+1)*u)+v*(sample(i+d.nx)*(1-u)+sample(i+d.nx+1)*u);
 }
 // Reject implausible units or orientation instead of burying the player.
 let hill=height(K[1],K[2]),base=height(H[1],H[2]);
 if(base===0&&hill===0){
  // The supplied far-field relief deliberately leaves the central rectangle flat.
  height.flat=true;
  return height;
 }
 return base>1&&base<30&&hill>base+4&&hill<85?height:null;
}
// The same outline with every wall moved toward the inside.
function stepIn(p,by){
 const n=p.length,turn=p.reduce((k,a,i)=>k+a[0]*p[(i+1)%n][1]-p[(i+1)%n][0]*a[1],0)<0?-1:1;
 const wall=i=>{const a=p[(i+n)%n],b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l*turn,(b[0]-a[0])/l*turn]};
 return p.map((q,i)=>{
  const a=wall(i-1),b=wall(i),k=by/Math.max(.3,1+a[0]*b[0]+a[1]*b[1]);
  return [q[0]+(a[0]+b[0])*k,q[1]+(a[1]+b[1])*k]
 })
}
function applyCampus(pack){
 const plan=campusPlan(pack.yale,pack['roof-colours']);
 let relief=null;try{relief=readRelief(pack.terrain)}catch{}
 const {x,z,u,v,blocks,paths,greens,forest,places,crossings,signals}=plan;
 const outside=([a,b])=>a<x-15||a>u+15||b<z-15||b>v+15;
 const border=buildings.filter(o=>!o.campus&&o.p.every(outside));
 const outskirts=lines.filter(o=>!o.campus&&o.p.every(outside)&&outside(center(o.p)));
 buildings.length=lines.length=parks.length=knownTrees.length=0;
 buildings.push(...border);lines.push(...outskirts);
 for(let o of blocks){o.campus=true;if(o.name!=='Harkness Tower')buildings.push(o)}
 // Courtyard walks as wide as they measure on aerial photographs, where the map gives none.
 const walkWidth={'Benjamin Franklin College':3.6,'Pauli Murray College':3,'Pierson College':3.2,'Timothy Dwight College':3.3,'Branford College':3.4,'Saybrook College':2.9,'Hopper College':2.8,'Jonathan Edwards College':2.9};
 const courtWalks=blocks.filter(o=>walkWidth[o.name]).flatMap(o=>o.holes.map(p=>({p,w:walkWidth[o.name]})));
 for(let o of paths)if(o.w<3&&!o.under){const m=o.p[o.p.length>>1],a=o.p[(o.p.length>>1)-1],c=courtWalks.find(q=>inside(center([m,a]),q.p));if(c)o.w=c.w}
 for(let o of paths){o.campus=true;lines.push(o)}
 for(let o of greens)parks.push(o);
 layHillPaths();laySilliman();
 addSocietyNames(places);streetTrees=forest;campusPlaces=places;crosswalks=crossings;signalSpots=signals;campusGrid=relief;flatCampus=!!relief?.flat;rawRelief=!flatCampus;
 campusActive=live=true;
 dataState.map='Yale 30-Day Map Challenge · '+blocks.length.toLocaleString()+' building records · '+paths.length.toLocaleString()+' paths and roads';
 dataState.trees=forest.length.toLocaleString()+' tree records';
 setTerrainStatus();
 dataState.roofs=blocks.some(b=>b.color)?'2023 roof colors':'Modeled roofs';
}
async function getCampus(){
 const fetchLayer=async key=>{
  const r=await fetch(campusBase+key+'.json',{signal:AbortSignal.timeout(15000),credentials:'omit'});
  if(!r.ok)throw Error('Unavailable layer');
  return r.json();
 };
 const yale=await fetchLayer('yale');
 const [terrain,colors]=await Promise.all(campusFiles.slice(1).map(k=>fetchLayer(k).catch(()=>null)));
 return {yale,terrain,'roof-colours':colors};
}
const approaches=sites.map(s=>s.slice(4,6));
function rebuildCampus(){
 build();populate();
 sites.forEach((s,i)=>{[s[4],s[5]]=clearPoint(...approaches[i])});
 if(player.rooftop&&Number.isFinite(roofY(player.x,player.z)))player.h=roofY(player.x,player.z)-ground(player.x,player.z);
 else if(mode!==2){if(player.rooftop)resetMotion();[player.x,player.z]=clearPoint(player.x,player.z)}
 if(menu==='map')map();
}

function setTerrainStatus(){
 dataState.dem=flatCampus?(rawRelief?'Uploaded grid · flat campus':'CT ECO · 2023 survey across the map'):campusGrid?'CT ECO terrain · 30 m grid':dem?'2023 LiDAR terrain':'Estimated relief';
}
