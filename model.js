// Campus plan digitized from the 2025–26 Yale bulletin campus maps.
// Coordinates are east and south in meters. Height is positive up.
const $=s=>document.getElementById(s),PI=Math.PI,rad=PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let seed=12;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const ca=Math.cos(.495),sa=Math.sin(.495),P=(u,v)=>[campusOrigin[0]+2.98*((u-328)*ca-(v-335)*sa),campusOrigin[1]+2.98*((v-335)*ca+(u-328)*sa)];
const buildings=[],lines=[],parks=[],knownTrees=[];
function boxPath(x,z,w,d,a=.495){let c=Math.cos(a),s=Math.sin(a);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(c*i*w-s*j*d)*.5,z+(s*i*w+c*j*d)*.5])}
function block(x,z,w,d,h,t,a=.495){buildings.push({p:boxPath(x,z,w,d,a),h,t})}
const poly=pts=>pts.map(([x,z])=>P(x,z));
function lane(w,...pts){lines.push({p:poly(pts),w})}
function fallback(){
 for(let u of [175,221,257,298,329,387,436,490,551])lane(u==329?5:11,[u,u==329?313:211],[u,566]);
 for(let v of [210,234,287,378,424,469,520,575])lane(v==234?5:12,[v==234?294:110,v],[650,v]);
 lane(9,[328,313],[352,286],[352,211]);lane(11,[110,287],[271,258],[293,236]);lane(10,[246,287],[293,244],[295,51]);lane(14,[390,214],[480,36],[516,-110]);lane(14,[437,212],[544,-118]);lane(10,[332,65],[535,101],[695,152]);lane(9,[399,176],[581,214],[642,213]);lane(11,[304,0],[413,28],[542,70]);lane(8,[275,125],[350,27],[419,-109]);
 for(let u of [259,298,387,437,492])for(let v of [288,378])for(let k=-1;k<=1;k+=2)lane(2.4,[u+k*2,v-4],[u+k*2,v+4]);
 function quad(x,y,w,d){let a=[x+6,y+6],b=[x+w-6,y+6],c=[x+w-6,y+d-6],e=[x+6,y+d-6],o=[x+w*.5,y+d*.5];lane(3.1,a,b,c,e,a);lane(3,a,o,c);lane(3,b,o,e);lane(3.5,[x,y+d*.5],[x+w,y+d*.5]);lane(2.6,[x+w*.5,y],[x+w*.5,y+d]);}
 quad(330,288,56,89);quad(388,288,100,89);quad(351,241,34,45);quad(299,287,29,45);quad(299,334,29,43);quad(291,140,99,68);
 lane(3.8,[330,335],[354,337],[380,340]);lane(4,[340,251],[387,251]);lane(4,[334,353],[360,330],[381,353]);lane(4,[347,377],[347,362],[366,349],[385,349]);
 function b(x,y,w,d,h,t=0,a=.495){block(...P(x,y),w*2.98,d*2.98,h,t,a)}
 function court(x,y,w,d,h=16,t=0){b(x+w/2,y+2.5,w,5,h,t);b(x+w/2,y+d-2.5,w,5,h+1,t);b(x+2.5,y+d/2,5,d-10,h,t);b(x+w-2.5,y+d/2-4,5,d-18,h+1,t)}
 court(301,292,25,39);court(301,335,25,39);court(303,259,21,25);court(330,261,18,22);court(356,273,26,11,14,1);court(304,214,40,16);court(391,240,30,44,16,1);court(440,234,30,48,17,1);
 b(311,246,14,14,38);b(328,246,19,13,21);b(337,250,6,14,25);b(319,255,30,5,16);b(340,250,3,6,26,6);
 b(364,240,14,5,17,1);b(375,275,3,11,16,1);b(369,216,11,6,16);b(362,228,6,12,15);b(381,226,7,8,22);
 b(354,293,38,6,17,1);b(335,302,6,21,17,1);b(335,325,6,21,17);b(335,360,6,25,17,1);b(349,344,5,11,12,1);b(349,360,5,12,13,1);
 b(381,306,6,31,17,1);b(381,336,6,20,15);b(381,360,6,21,16);b(359,372,43,6,17,1);b(373,322,12,6,20,1);
 b(307,359,12,26,14,3);b(287,365,14,17,19,1);b(273,368,12,13,21,3);
 b(279,219,25,17,18);b(269,236,14,12,22);court(268,293,24,34,15,1);
 b(437,339,8,13,14,1);b(437,359,9,12,14,1);b(437,313,9,13,14,1);
 for(let y of [313,339,359])b(437,y+4,2,2,34,5);
 b(442,100,19,22,21,1,.39);b(433,78,27,11,20,1,.39);b(412,72,12,22,18,1,.39);b(458,61,18,15,19,3,.39);b(490,110,25,13,22,3,.39);b(374,74,23,10,21,1,.39);court(332,92,40,28,18);
 for(let [x,y] of [[309,549],[331,562],[349,545],[316,529],[288,568],[303,572],[320,595],[371,555]])b(x,y,14,14,17+rand()*40,3);
 // Fit the built-in, simplified massing to mapped landmark centres.
 for(const [i,w,d,t,a] of [[2,32,41,0,.495],[6,32,18,1,.495],[8,49,66,0,.495],
  [11,60,42,1,.29],[14,61,38,3,.495],[15,38,43,0,.495],[16,43,31,0,.495],
  [17,48,86,3,.32],[18,50,23,3,.29]]){
  let [,x,z,h]=sites[i];block(x,z,w,d,h,t,a);
 }
 buildings.push({p:[[271.6,-228.9],[252.9,-197.4],[283.3,-180.3],[306.6,-220.1],
  [299.9,-223.7],[302.5,-228.4],[301.3,-228.9]].map(a=>campusXY(...a)),h:22.4,t:1});
 for(const road of [
  [[-186,-346],[-197,-434],[-135,-554],[-29,-641],[280,-761],[408,-988]],
  [[262,-439],[337,-604],[433,-778],[527,-1041]],
  [[84,-684],[289,-722],[429,-731],[598,-689],[740,-652]],
  [[525,-562],[599,-744],[671,-961]]
 ])lines.push({p:road.map(v=>campusXY(...v)),w:9});
 for(let i=-12;i<13;i++)for(let j=-12;j<13;j++){
 let x=i*151+62,z=j*151+67;if(Math.abs(x)<655&&Math.abs(z)<920||x>180&&x<850&&z<0&&z>-980)continue;
 for(let k=0;k<5;k++){let X=x+(k%3-1)*40,Z=z+(k<3?-34:31);block(X,Z,19+rand()*16,18+rand()*20,7+rand()*(z>100&&z<600?30:10),rand()>.5?1:3)}
 }
 for(let i=-11;i<=11;i++){let v=i*151-12;for(let s of [-1,1]){lines.push({w:10,p:[[v,s*940],[v,s*1800]]},{w:10,p:[[s*850,v],[s*1800,v]]})}}
}
// Asked hundreds of thousands of times while the campus is built, so it reads by index.
function inside(q,p){
 const x=q[0],z=q[1],n=p.length;let f=false;
 for(let i=0,j=n-1;i<n;j=i++){const b=p[i][1],d=p[j][1];if(b>z!==d>z&&x<(p[j][0]-p[i][0])*(z-b)/(d-b)+p[i][0])f=!f}
 return f
}
function center(p){let x=0,z=0;for(let a of p){x+=a[0];z+=a[1]}return [x/p.length,z/p.length]}
function special(){
 for(let i=buildings.length-1;i>=0;i--){let obj=buildings[i],o=center(obj.p);if([B,K].some(s=>dist(o,s.slice(1,3))<22))buildings.splice(i,1)}
 buildings.push({p:[[182.7,-217.9],[158.7,-230.8],[178.3,-266.6],[202.3,-253.6]].map(a=>campusXY(...a)),h:B[3],t:4});
 block(K[1],K[2],21,51,K[3],3,.27)
}
// Minimal vector-tile protobuf reader, including multipolygons and inner rings.
const str=new TextDecoder();
function read(a,fn){
 let i=0;function num(){let b,n=0,w=1;do{if(i>=a.length)throw Error('Truncated data');b=a[i++];n+=(b&127)*w;w*=128}while(b&128);return n}
 while(i<a.length){
 if(!fn){let ns=[];while(i<a.length)ns.push(num());return ns}
 let tag=num(),t=tag&7,v;if(t===2){let n=num();v=a.subarray(i,i+n);i+=n}else if(t===0)v=num();else if(t===1||t===5){let view=new DataView(a.buffer,a.byteOffset+i);v=t===1?view.getFloat64(0,true):view.getFloat32(0,true);i+=t===1?8:4}else throw Error('Invalid tag');fn(tag>>3,v)
 }return []
}
function tiles(a,tx,ty){
 let bs=[],ls=[],ts=[],ps=[];
 read(a,(tag,layer)=>{
 if(tag!=3)return;let name,ext=4096,keys=[],vals=[],fs=[];
 read(layer,(n,v)=>{if(n==1)name=str.decode(v);if(n==2)fs.push(v);if(n==3)keys.push(str.decode(v));if(n==4)read(v,(f,m)=>vals.push(f==1?str.decode(m):m));if(n==5)ext=v});
 if(!['transportation','building','landcover','park','water','landuse','poi'].includes(name))return;
 for(let feat of fs){
 let tags={},ns=[],type;read(feat,(n,v)=>{if(n==2){let m=read(v);for(let i=0;i<m.length;i+=2)tags[keys[m[i]]]=vals[m[i+1]]}if(n==3)type=v;if(n==4)ns=read(v)});
 let x=0,y=0,k=0,rings=[],p,zz=v=>(v>>>1)^-(v&1);
 while(k<ns.length){let cmd=ns[k++],op=cmd&7;if(op==7)continue;if(op!=1&&op!=2)break;
 for(let j=0;j<(cmd>>3);j++){if(op==1){p=[];rings.push(p)}
 x+=zz(ns[k++]);y+=zz(ns[k++]);let a=(tx+x/ext)/16384*360-180,b=Math.atan(Math.sinh(PI*(1-(ty+y/ext)/8192)))/rad;p.push(xy(a,b))}
 }
 let cls=tags.class||'',obj;
 for(let p of rings){
 if(!p.length)continue;let o=center(p);if(Math.max(...o.map(Math.abs))>R+80)continue;
 if(name=='building'&&p.length>=3){
 let area=p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)/2;
 if(area<0&&obj){obj.holes.push(p);continue}
 if(area<10)continue;
 let h=+tags.render_height||+tags.height||0;
 if(h<=6&&area>260)h=area>800?16:11;
 let t=Math.abs(o[0])<390&&Math.abs(o[1])<375?0:area>950?3:1;
 if(dist(o,sites[1].slice(1,3))<108||dist(o,[222,-10])<70)t=1;
 if(dist(o,sites[8].slice(1,3))<39){h=sites[8][3];t=0}
 if(dist(o,sites[2].slice(1,3))<62){h=Math.max(h,24);t=0}
 obj={p,h:clamp(h||8,3,148),t,holes:[],min:+tags.render_min_height||0};bs.push(obj)
 }else if(name=='transportation'&&type==2&&p.length>1&&tags.brunnel!='tunnel'&&!['rail','transit','aerialway'].includes(cls)){
 let w=({motorway:15,trunk:13,primary:13,secondary:12,tertiary:11,minor:8,service:5,path:2.5,track:3,pier:3})[cls]||3;
 ls.push({p,w})
 }else if(name=='water'&&type==3)ps.push({p,water:true});
 else if(['landcover','park','landuse'].includes(name)&&type==3&&['park','grass','wood','cemetery','garden','forest','meadow','recreation_ground'].includes(cls))ps.push({p});
 else if(tags.subclass=='tree'||cls=='tree')ts.push(p[0])
 }
 }
 });return {bs,ls,ts,ps}
}
let dem=null,imagery={},live=false,air=1,streetTrees=[];
async function loadTrees(){
 const service='https://services1.arcgis.com/7uJv7I3kgh2y7Pe0/ArcGIS/rest/services/New_Haven_Street_Trees_02/FeatureServer/0/query?';
 const query=new URLSearchParams({f:'geojson',geometryType:'esriGeometryEnvelope',geometry:[...geo(-620,820),...geo(620,-820)].join(','),inSR:4326,outSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'DBH,COMM_NAME',where:'1=1',returnGeometry:true});
 let arr=[];
 for(let page=0;page<4;page++){
  query.set('resultOffset',page*1000);query.set('resultRecordCount',1000);
  let r=await fetch(service+query,{signal:AbortSignal.timeout(10000)}),f=(await r.json()).features;
  if(!f?.length)break;
  for(let o of f){if(o.geometry?.type!=='Point')continue;let [x,z]=xy(...o.geometry.coordinates);
   if(Math.abs(x)>625||Math.abs(z)>825)continue;
   arr.push([x,z,clamp(5+Math.sqrt(+o.properties.DBH||10)*2.55,6,22)])
  }
  if(f.length<1000)break
 }
 if(arr.length){streetTrees=arr;dataState.trees=arr.length+' tree records'}
}
function sampleRelief(x,z){
 if(campusGrid){
  const relief=campusGrid(x,z);
  if(rawRelief)return relief;
  return surveyHeight(x,z,relief+wideGround(x,z));
 }
 if(!dem)return 12+Math.max(0,-z*.033+x*.009-5)+2*Math.sin(x*.006)+Math.sin(z*.007);
 let u=clamp((x+R)*512/N-.5,0,510.999),v=clamp((z+R)*512/N-.5,0,510.999),i=(u|0)+512*(v|0);u%=1;v%=1;
 return .30480061*((1-v)*((1-u)*dem[i]+u*dem[i+1])+v*((1-u)*dem[i+512]+u*dem[i+513]))
}
let dataState={map:'21 mapped landmarks · illustrated blocks',dem:'Estimated relief',photo:'Illustrated surface',trees:'Estimated trees'};
function showStatus(){if($('layers'))$('layers').textContent=Object.values(dataState).join('  ·  ')}
async function loadMap(){
 let keys=Object.keys(urls).filter(k=>k.startsWith('map'));
 let all=await Promise.all(keys.map(async k=>{let [_,x,y]=k.split('_');return tiles(await get(k),+x,+y)}));
 let bs=all.flatMap(a=>a.bs),ls=all.flatMap(a=>a.ls);if(bs.length<100||ls.length<100)throw Error('Map unavailable');
 buildings.length=lines.length=0;
 let seen=new Set;
 for(let b of bs){let key=center(b.p).map(Math.round).join(':')+':'+b.h;if(!seen.has(key)){seen.add(key);buildings.push(b)}}
 lines.push(...ls);for(let a of all){parks.push(...a.ps);knownTrees.push(...a.ts)}
 live=true;special();dataState.map=buildings.length.toLocaleString()+' mapped buildings'
}
async function loadDEM(){
 let a=await get('dem'),f=new Float32Array(a.buffer);if(!(f[131328]>0&&f[131328]<260))throw Error('Bad sample');
 for(let i=0;i<f.length;i++)if(!Number.isFinite(f[i])||f[i]>1000||f[i]<-50)f[i]=0;dem=f;dataState.dem='2023 LiDAR terrain'
}
async function photo(k){
 let a=await get(k),b=await createImageBitmap(new Blob([a],{type:'image/jpeg'}));if(b.width<500)throw Error('Empty tile');
 imagery[k]=b;dataState.photo=Object.keys(imagery).length+'/9 aerial tiles';showStatus()
}
