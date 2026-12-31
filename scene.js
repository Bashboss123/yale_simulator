function roof(rings,h,t,tint=white){
 // Match the vertex buffer precision before splitting the roof into strips.
 const corners=new Map(),edges=[];
 for(const ring of rings){
  const p=ring.map(([x,z])=>[Math.fround(x),Math.fround(z)]);
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length];
   if(!corners.has(a[1]))corners.set(a[1],[]);
   corners.get(a[1]).push(a[0]);
   if(a[1]!==b[1])edges.push([a,b])
  }
 }
 const zs=[...corners.keys()].sort((a,b)=>a-b);
 for(const xs of corners.values())xs.sort((a,b)=>a-b);
 function put(x,z){vertex([x,h,z],x/7,z/7,t,tint)}
 // Split BOTH sides of a seam at each corner of a notch or courtyard.
 // Without these matching edges, T-junctions can open up in flight.
 function fan(left,right,z,x,v,reverse){
  function span(end){
   if(end<=left)return;
   put(reverse?end:left,z);put(reverse?left:end,z);put(x,v);left=end
  }
  for(const cut of corners.get(z))if(cut<right)span(cut);
  span(right)
 }
 for(let i=1;i<zs.length;i++){
  const z=zs[i-1],v=zs[i],mid=(z+v)/2,active=[];
  for(const [a,b] of edges)if((a[1]>mid)!=(b[1]>mid)){
   const m=(b[0]-a[0])/(b[1]-a[1]);
   const at=k=>k===a[1]?a[0]:k===b[1]?b[0]:Math.fround(a[0]+m*(k-a[1]));
   active.push([at(z),at(v)])
  }
  active.sort((a,b)=>a[0]+a[1]-b[0]-b[1]);
  for(let j=1;j<active.length;j+=2){
   const [a,b]=active[j-1],[c,d]=active[j];
   fan(a,c,z,d,v,false);fan(b,d,v,a,z,true)
  }
 }
}
function building(o){
 fitFaces=[];
 if(o.campus){
  o.fabric=architectureProfile(o);
  if(o===burialGround?.gate){o.fabric.detail="Landmark";cemeteryEnclosure();return}
  if(o.name==='Yale Science Building')hillYsbBuild(o);
  if(dcRange(o)||oldHallBuild(o)||rescoLodge(o)||rescoBuild(o)||saarinenBuild(o))return;
  if(classHallBuild(o)||woodbridgeBuild(o)||galleryBuild(o)||bectonBuild(o)||overpassBuild(o)){o.fabric.detail='Landmark';return}
  if(tsaiBuild(o)||battellBuild(o)||wrightBuild(o)||hillKlineBuild(o)||hillKroonBuild(o)||hillChemBuild(o)||bassBuilding(o)||highArchBuilding(o)||societyBuilding(o)||strathcona(o)||hqBuilding(o)||beineckeBuilding(o)||wlhBuilding(o)||landmarkBuilding(o)||specialScience(o)){o.fabric.detail='Landmark';return}
  if(o.name==='Center Church on the Green'&&o.h===56){
   const base=ground(...center(o.p));civicDetail(o,base,base+56);o.fabric.detail='Steeple';return
  }
 }
 let {p,h,t}=o,[x,z]=center(p),rings=[p,...o.holes||[]];group(x,z);
 let grade=buildingLevels(o),y=grade.y,top=grade.top,local=Math.hypot(x,z)<680;
 let tint=.87+rand()*.16,col=t==1?[tint,.96*tint,.9*tint]:[tint,tint,tint],base=o.min?y+o.min:Math.min(grade.base,y-1);
 if(o.campus){t=o.fabric.id;col=o.fabric.tint}
 if(t==4){
 cube(x,y-1,z,34,21,5,3);for(let v of boxPath(x,z,37,24))cube(v[0],y-1,v[1],2.8,2.8,5,5);
 base=y+4
 }
 if(t==5){spire(x,top,z,7,15);t=7}
 let peaked=!o.campus&&local&&t<=1&&p.length===4&&h<29&&!o.holes?.length&&(Math.min(dist(p[0],p[1]),dist(p[1],p[2]))<25);
 for(let q of rings)for(let i=0;i<q.length;i++){
 let a=q[i],b=q[(i+1)%q.length],l=dist(a,b);if(l<.02)continue;
 if(yorkEdge(o,q,i)){dcYork(o);group(x,z);continue}
 if(o.name==='Davenport College'&&dcEdge(a,b)){dcRoomFront(a,b,top,base);continue}
 if(o.campus&&o.name==='Peabody Museum'&&q===p&&i===3){
  galleryFront(scienceEdges(p,y)[i],y,top,base,col);continue
 }
 for(const [v,w,open] of (o.campus&&!o.min?wallRuns(a,b,l):[[a,b,false]])){
  let rise=open&&o.name==='Phelps Hall'?4.36:3.65;
  if(open)for(const g of gatesHere(...center([v,w]))){
   const [k,j]=g.project(center([v,w]));
   if(!g.free&&k>=g.lo-1.7&&k<=g.hi+1.7&&Math.abs(j)<g.w+.3)rise=g.colonnade?5.68:g.inner?4.18:5.34
  }
  const start=open?Math.max(ground(...v),ground(...w))+rise:Math.max(base,y),len=dist(v,w);
  let skin=o.campus?(collegeMaterial(o,q,i)||t):t;
  const blank=skin===36?40:skin===37?15:skin===25||skin===31?15:skin===28||skin===29?21:32,slim=len<1.75||top-start<2.1;
  if(o.campus&&slim)skin=blank;
  // The churches on the Green have two tiers of tall windows.
  const green=o.name==='Center Church on the Green'||o.name==='United Church on the Green';
  if(o.campus&&!o.min&&!open&&!slim){
   slopeWall(v,w,start,top,Math.min(base,ground(...v)-1,ground(...w)-1),skin,blank,col,Math.max(1,Math.round(len/(green?4.6:3.65))),Math.max(1,Math.round((top-start)/(green?7.4:4.15))),o);
   continue
  }
  if(!open&&start>base)wall(v,w,Math.min(base,ground(...v)-1,ground(...w)-1),start,5,col,len/4,1);
  if(top>start)wall(v,w,start,top,skin,col,Math.max(1,Math.round(len/(t==4?2.7:t==3?6:3.65))),t==4?5:Math.max(1,Math.round((top-start)/4.15)));
 }
 if(!o.campus&&local&&l>2){
 let u=[(b[1]-a[1])*.18/l,(a[0]-b[0])*.18/l],v=[a[0]+u[0],a[1]+u[1]],w=[b[0]+u[0],b[1]+u[1]];
 wall(v,w,top-.45,top+.16,5,[1.21,1.19,1.17],l/4,.2);
 if(t==0&&l>11&&Math.abs(x)<320&&Math.abs(z)<450){
 for(let j=0;j<l-1;j+=7.1){let xx=v[0]+(w[0]-v[0])*j/l,zz=v[1]+(w[1]-v[1])*j/l;
 if(passage(xx,zz)||collegeTunnels.some(g=>dist(g.front,[xx,zz])<3.75||dist(g.end,[xx,zz])<3.75))continue;cube(xx,y-2,zz,.88,.9,h+2.7,5,[1.08,1.08,1.07]);if(j===0)spire(xx,top+.7,zz,.94,1.55,5)}
 }
 }
 }
 if(o.campus){
  const f=o.fabric;
  f.detail=residentialPlans.has(o.name)?'Residential':oldCampusNames.has(o.name)?'Old Campus':hillStudies.has(o.name)?'Science Hill':civicPlans.has(o.name)?'Civic':medicalStyle(o)?'Medical':'Neighborhood';
  const plain=f.detail==='Neighborhood'&&!broadwayRecords.has(o.mapRecord);
  f.pitched=f.detail==='Neighborhood'&&(neighborhoodRoof(o,y,top)||houseRoof(o,y,top));
  if(!f.pitched)roof(rings,top,33,f.roofTint);
  if(f.detail!=='Residential'&&!broadwayRecords.has(o.mapRecord))for(const [v,w,low,high,skin,c,m,n,out,first] of fitFaces)fitWall(o,v,w,low,high,skin,c,m,n,out,first);
  if(plain)for(const q of rings)fitRing(o,q,y,top,col,(a,b)=>wallRuns(a,b,dist(a,b)).some(r=>r[2]));
  if(f.detail==='Neighborhood'){neighborhoodDetail(o,y,top);districtFinish(o,y,top)}
  else{
   collegeDetail(o,y,top);scienceDetail(o,y,top);civicDetail(o,y,top);medicalDetail(o,y,top)
  }
  return
 }
 if(peaked){
 let [a,b,c,d]=p;if(dist(a,b)<dist(b,c))[a,b,c,d]=[b,c,d,a];
 let hh=top+Math.min(5,dist(b,c)*.31),e=point(center([a,d]),hh),f=point(center([b,c]),hh),l=dist(a,b)/5;
 quad(point(a,top),point(b,top),f,e,2,.95,l,1.8);quad(point(c,top),point(d,top),e,f,2,1.22,l,1.8);
 quad(point(b,top),point(c,top),f,f,5);quad(point(d,top),point(a,top),e,e,5);
 for(let j=.13;j<1;j+=.33)cube(e[0]+(f[0]-e[0])*j,top,e[2]+(f[2]-e[2])*j,1.65,1.15,hh-top+1.65,5)
 }else roof(rings,top,o.color?13:t==4?5:2,o.color||white)
}
function tower(){
 let x=H[1],z=H[2],y=ground(x,z);group(x,z);
 let c=[1.12,1.08,1.03];cube(x,y-2,z,13,13,43,15);
 for(let [i,h,w,t] of [[40,2,14,5],[42,7,12.8,5],[49,1,13.6,5],[50,9,12,6],[59,1,12.9,5]])cube(x,y+i,z,w,w,h,t,c);
 for(let i=0;i<4;i++){
 let a=.495+PI/2*i,pt=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+v*Math.cos(a)+u*Math.sin(a)];
 const hf=landmarkFace(pt(6.5,-6.5),pt(-6.5,-6.5),y);
 for(const height of [5.9,15.7,20.5,39.4,41.2,49.3,58.95]){
  hf.band(height,.32,.46,chalk);hf.band(height-.13,.12,.36,ash)
 }
 for(const u of [3.3,6.5,9.7]){
  hf.lancet(u,7,1.32,6.9,.08,18,.14);
  hf.lancet(u,17,.86,2.58,.08,18,.13);
  hf.block(u,50.7,1.12,7.64,.04,.09,charcoal);
  for(let j=0;j<24;j++)hf.face(u,50.84+.3*j,1.09,.1,.185,13,ash)
 }
 for(let j of [-3.3,0,3.3])wall(pt(j-1.35,-6.57),pt(j+1.35,-6.57),y+21,y+38.7,6,[1.2,1.18,1.12],1,2);
 wall(pt(-2.8,-6.56),pt(2.8,-6.56),y+42.6,y+48.2,8,[1.34,1.34,1.34]);
 for(let j of [-5.9,-4.5,4.5]){
 let [u,v]=pt(j,-5.9),w=j===-5.9?1.97:1.05;
 cube(u,y-1,v,w,w,61.4,5,c);cube(u,y+59,v,w+.27,w+.27,2,7,c);spire(u,y+61,v,w,5.1,5)
 }
 for(let j of [-3,-1.5,0,1.5,3]){
 let [u,v]=pt(j,-6);cube(u,y+50,v,.41,.4,11,5,c);spire(u,y+61,v,.46,1.45,5)
 }
 }
 if(campusActive)towerPortal();
}
const grid=new Map(),gkey=(x,z)=>Math.floor(x/32)*1000+Math.floor(z/32);
function indexBuildings(){
 grid.clear();
 for(let o of [...buildings,{p:boxPath(H[1],H[2],14,14),h:66}]){
 // The custom pylons and opening use cemeteryHeight. The survey rectangle
 // extends beyond the stonework and otherwise blocks the covered paths.
 if(o===burialGround?.gate)continue;
 let x=o.p.map(a=>a[0]),z=o.p.map(a=>a[1]);
 for(let i=Math.floor(Math.min(...x)/32);i<=Math.max(...x)/32;i++)for(let j=Math.floor(Math.min(...z)/32);j<=Math.max(...z)/32;j++){let k=i*1000+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(o)}
 }
}
function heightAt(x,z){
 if(memorial&&Math.abs(x-memorial.x)<17&&Math.abs(z-memorial.z)<17){
  const hit=portCollision(x,z);if(hit!==null)return hit
 }
 const cafe=sciPass(x,z)||battellPass(x,z)||wrightPass(x,z)||hillYsbPass(x,z)||hillKroonPass(x,z)||hillChemPass(x,z)||tsPass(x,z);if(cafe)return cafe>0?0:7;
 const dining=dcRoomPass(x,z);if(dining)return dining>0?0:8;
 const galleryHit=galleryPass(x,z);if(galleryHit)return galleryHit>0?0:8;
 if(plazaBarrier(x,z))return 1.26;
 if(campusActive&&gardenBlock(x,z))return Math.abs((x-bkOrigin[0])*bkC+(z-bkOrigin[1])*bkS-33)<8?.74:6;
 const crypt=tombPass(x,z);if(crypt)return crypt>0?0:8;
 const boundary=cemeteryHeight(x,z);if(boundary)return Math.max(0,boundary);
 const fence=boundaryHeight(x,z);if(fence)return fence;
 if(davenportObstacle(x,z)||alleyRail(x,z))return 1.1;
 const court=courtHeight(x,z)||sillWall(x,z);if(court)return court;
 if(tsWall(x,z)||sterlingWallAt(x,z)||wellWall(x,z)||campusActive&&hallStepAt(x,z))return 1.1;
 if(strathconaAt(x,z))return 8;
 if(campusActive){
  const room=hallAt(x,z);if(room)return hallPass(room,x,z)?0:6;
  const arch=highArchPass(x,z);if(arch)return arch>0?0:16;
  const interior=bassPass(x,z)||navePass(x,z)||beineckePass(x,z);
  if(interior)return interior>0?0:7
 }
 let pass=collegeTransit(x,z);
 if(pass===-1)return 6;
 if(pass===1||passage(x,z))return 0;let h=0;for(let o of grid.get(gkey(x,z))||[])if(!(o.min>2.3)&&inside([x,z],o.p)&&!o.holes?.some(p=>inside([x,z],p))){
 if(o.name==='Schwarzman Center'&&courtModel(o)&&commonsOpen(o.p,x,z))continue;
 h=Math.max(h,o.h)
}return h}
// Is there room to walk around here, or is this a gap walled in by its neighbors?
function roomAt(x,z,cells){
 const clear=(a,b)=>!heightAt(a,b)&&!doorBlocks(a,b,.28);
 if(!clear(x,z))return false;
 const seen=new Set(['0,0']),queue=[[0,0]];
 for(let n=0;n<queue.length;n++)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const a=queue[n][0]+i,b=queue[n][1]+j,k=a+','+b;
  if(seen.has(k)||!clear(x+a*.5,z+b*.5))continue;
  if(seen.add(k).size>=cells)return true;
  queue.push([a,b])
 }
 return false
}
function clearPoint(x,z){
 if(roomAt(x,z,24))return [x,z];
 for(let i=1;i<200;i+=1.5)for(let j=0;j<30;j++){let a=x+i*Math.sin(j*2.4),b=z+i*Math.cos(j*2.4);if(roomAt(a,b,90))return [a,b]}return [x,z]
}
// A cast-iron post on a flared base, with a glass lantern under a finial.
function postLamp(x,z){
 const y=ground(x,z),iron=[.075,.08,.085],glass=[1.3,1.22,.98];group(x,z);
 const start=batch.length,P=(a,b,h)=>[x+a,y+h,z+b];
 smlTurned(P,0,0,8,[[-.3,.26],[.14,.26,iron],[.2,.2,iron],[.72,.14,iron],[.78,.18,iron],[.86,.075,iron],[3.8,.055,iron],[3.86,.13,iron],[3.95,.1,iron],[4.3,.19,glass],[4.52,.21,glass],[4.56,.25,iron],[4.72,.13,iron],[4.8,.05,iron],[4.98,.012,iron]]);
 for(let i=0;i<4;i++){const a=(i+.5)*PI/2,p=(d,h,k)=>P(d*Math.cos(a+k),d*Math.sin(a+k),h);quad(p(.115,3.95,-.12),p(.115,3.95,.12),p(.225,4.55,.07),p(.225,4.55,-.07),13,iron)}
 // Panes that light up after dark.
 for(let i=0;i<8;i++){const p=(r,h,k)=>P(r*Math.cos(k*PI/4),r*Math.sin(k*PI/4),h);quad(p(.145,3.99,i),p(.145,3.99,i+1),p(.226,4.53,i+1),p(.226,4.53,i),13,[1.55,1.29,.84])}
 registerLamp(x,z,4.98,start)
}
function landscape(){
 let roadMap=canvas(1800),c=roadMap.getContext('2d',{willReadFrequently:true});c.scale(.5,.5);c.translate(R,R);
 for(let o of lines){c.beginPath();path(c,o.p);c.lineWidth=o.w+3;c.stroke()}
 for(let o of parks)if(o.water||['parking','pitch','paved'].includes(o.kind)){
  c.beginPath();path(c,o.p);c.closePath();
  for(let ring of o.holes||[]){path(c,ring);c.closePath()}
  c.fill('evenodd')
 }
 let pix=c.getImageData(0,0,1800,1800).data,used=new Set(),posts=[];trees=[];
 indexStreets();
 function tree(x,z,h){
 if(davenportClear(x,z)||hallAt(x,z)||yorkNear(x,z,.6)||tsLevel(x,z)!==null||memLevel(x,z)!==null||onSteps(x,z)||onRail(x,z,1.4)||campusActive&&(navePass(x,z)||beineckePass(x,z)||isPlaza(x,z)))return;
 if(collegeTunnels.some(g=>{
  if(Math.abs(x-g.front[0])>29||Math.abs(z-g.front[1])>29)return false;
  const [t,s]=g.project([x,z]);return t>g.lo-g.back-5&&t<g.hi+6&&Math.abs(s)<g.w+1.85
 }))return;
 let ix=(x+R)*.5|0,iz=(z+R)*.5|0,key=Math.floor(x/8)*1000+Math.floor(z/8);
 if((!campusActive&&Math.abs(z-H[2]-(x-H[1])*.82)<6&&x>=H[1]&&x<=H[4])||pix[4*(iz*1800+ix)+3]||campusActive&&(highArchPass(x,z)||bassClear(x,z))||used.has(key)||heightAt(x,z)||heightAt(x+2,z)||heightAt(x,z+2)||Math.hypot(x-H[1],z-H[2])<12)return;
 used.add(key);trees.push([x,z,h]);
 }
 for(let v of streetTrees)if(!courtOwns(v[0],v[1]))tree(...v);for(let v of knownTrees)if(!courtOwns(...v))tree(...v,14);
 for(const c of campusActive?rescoCourts:[])for(const [u,v,h,kind,tint] of c.trees||[]){const p=rescoFrame(c.k).at(u,v);if(heightAt(...p)<2.4&&!passage(...p))trees.push([...p,h,kind??(Math.round(u+v)&1),tint])}
 for(let o of lines)if(o.w>=7){
 for(let i=1;i<o.p.length;i++){let a=o.p[i-1],b=o.p[i],l=dist(a,b),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
 for(let j=6;j<l;j+=22+rand()*18){
 let v=(o.w/2+3.4)*(rand()<.5?1:-1),x=a[0]+dx*j-dz*v,z=a[1]+dz*j+dx*v;
 if(!o.campus&&(!streetTrees.length||Math.abs(x)>620||Math.abs(z)>820))tree(x,z,10+rand()*8);
 if(Math.hypot(x,z)<460&&rand()<.45&&!onSteps(x,z)){
 // Beside one street can be the middle of the next: move those to the sidewalk.
 const at=lampSpot(x,z);if(at&&!posts.some(q=>dist(q,at)<6)){posts.push(at);postLamp(...at)}
 }
 }}}
 if(campusActive)return;
 for(let i=0;i<2150;i++){let x=rand()*N-R,z=rand()*N-R;if(live&&Object.keys(imagery).length>0&&rand()>.46)continue;tree(x,z,10+rand()*10)}
 for(let i=0;i<230;i++){let a=i<80?[352,336,22,39]:i<180?[438,332,47,42]:[362,173,34,33];let [x,z]=P(a[0]+(rand()*2-1)*a[2],a[1]+(rand()*2-1)*a[3]);tree(x,z,13+rand()*10)}
}

function nearGround(){

 // Subdivide the same terrain triangles close to the observer.
 let s=gridStep,step=s/8,X=Math.floor(cam[0]/s)*s,Z=Math.floor(cam[2]/s)*s;
 for(let x=X-s;x<=X+s;x+=s)for(let z=Z-s;z<=Z+s;z+=s){
 if(detailed(x,z)&&!stairCells.size)continue;
 let a=ground(x,z),b=ground(x+s,z),c=ground(x+s,z+s),d=ground(x,z+s);
 function v(i,j){
 let u=x+i*step,w=z+j*step;
 let h=stairCells.size?stairHeight(u,w,true):a+(i>=j?(b-a)*i+(c-b)*j:(d-a)*j+(c-d)*i)/8;
 // The slope outside stays under the library's floor.
 const q=smlXY(u,w);if(q&&smlRooms.some(([,l,m,r,n,t])=>t!=='court'&&q[0]>l-.5&&q[0]<r+.5&&q[1]>m-.5&&q[1]<n+.5))h=Math.min(h,naveFrame.Y-.03);
 vertex([u,h+.012,w],.5+u/N,.5+w/N,-1,white)
 }
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){if(stairCells.size&&gradeFiner(x+(i+.5)*step,z+(j+.5)*step,step))continue;v(i,j);v(i+1,j);v(i+1,j+1);v(i+1,j+1);v(i,j+1);v(i,j)}
 }
}
function build(){
 battell=null;hillKroon=hillChem=hillYsb=tsai=null;dcHall=null;gallery=null;below=false;resetWalks();roamers.length=roommates.length=cast.length=0;tomb=null;memorial=null;halls=[];bassReady=false;resetImpacts();
 patchKey='';naveFrame=null;seed=596;setupCollegeGates();fitPhelps();gymPlan();dcDeep=dcReady=false;porterReset();indexPassages();indexBuildings();for(let m of parts)discard(m);parts=[];batches.clear();
 
 let count=dem||campusGrid?240:144,step=N/count;stairCells.clear();wellStair=null;rebuildTerrain(count);refineGround();planWright();planLevels();prepareSteps();
 planHalls();planScience();planCourts();planHillYard();drawGrade(count,step);setupRescoDoors();
 for(let o of buildings){if(o.campus)fitMark();building(o);if(o.campus&&rescoKeys[o.name])centralDetail(o);else if(o.campus&&!saarinenKeys[o.name]){oldGothic(o);davenportStyle(o);brickDetail(o)}if(o.campus)fitYield(o)}fitMarks=null;if(campusActive){bassInterior();buildShops();highWalk();buildCourts();drawHillYard();drawRescoDoors()}setEntrances();makeTraffic();shuttleBuild();tower();planBelow();passageWalls();vaultPhelps();drawPerimeter();for(const g of collegeTunnels)drawCollegeGate(g);indexRoofPlanes();furnishHalls();deepRooms();drawSteps();landscape();davenportGrounds();davenportAlley();dcLanterns();porterPlan();porterRooms();buildStreetscape();lightPosts();drawHewitt();drawPlazaEdge();drawPlazaTerrace();drawRose();buildWalks();wrightTrees();scienceTrees();sterlingTrees();strathconaTrees();highWalkTrees();plantPlaza();if(sci)sciGround();rebuildGrove(trees);rebuildFittings();
 turfPaving.fill(0);pavingLeft.length=0;
 for(let {x,z,a,nearOnly,reach,bass,low,deep} of batches.values()){
  const points=a.view(),m=mesh(points);if(campusActive&&!reach)pavingLeft.push({v:points,at:0});parts.push({...m,x,z,nearOnly,reach,bass,low,deep,spans:campusRanges(points)});
  for(const o of lampRanges.get(a)||[])o.buffer=m.id;
  lampRanges.delete(a);a.data=null
 }
 lampRanges.clear();placeScooters();
 batches.clear();roomSites=null;updateLand();showStatus()
}

// Use the source's covered path segments for both passage openings and collision.
const portals=new Map();
function indexPassages(){
 planCemetery();
 portals.clear();
 for(const road of lines)if(road.under&&!replacedPassages.has(road))for(let i=1;i<road.p.length;i++){
  const a=road.p[i-1],b=road.p[i],d=dist(a,b);
  if(d<.1)continue;
  const dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d,w=Math.max(1.75,road.w*.55);
  const gate={a,b,d,dx,dz,w};
  for(let x=Math.floor((Math.min(a[0],b[0])-6)/32);x<=Math.floor((Math.max(a[0],b[0])+6)/32);x++)
   for(let z=Math.floor((Math.min(a[1],b[1])-6)/32);z<=Math.floor((Math.max(a[1],b[1])+6)/32);z++){
    const k=x*1000+z;if(!portals.has(k))portals.set(k,[]);portals.get(k).push(gate);
   }
 }
}
function passage(x,z){
 if(phelpsGate?.inside(x,z))return true;
 for(const g of gatesHere(x,z)){
  if(g.free)continue;
  const [t,s]=g.project([x,z]);if(t>=g.lo-1.6&&t<=g.hi+1.6&&Math.abs(s)<g.w+.055)return true
 }
 for(const {a,d,dx,dz,w} of portals.get(gkey(x,z))||[]){
  let u=x-a[0],v=z-a[1],t=dx*u+dz*v;
  if(t>=-2&&t<=d+2&&Math.abs(u*dz-v*dx)<w)return true
 }
 return false
}
function wallRuns(a,b,l){
 const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const nearGate=phelpsGate&&dist(a,phelpsGate.a)<l+25||collegeTunnels.some(g=>dist(a,g.front)<l+6||dist(a,g.end)<l+6);
 let runs=[],n=Math.ceil(l/(nearGate?.11:.4)),p=a,open=false;
 for(let j=0;j<n;j++){
  let next=passage(...at((j+.5)/n));
  if(next!==open){let q=at(j/n);if(j)runs.push([p,q,open]);p=q;open=next}
 }
 runs.push([p,b,open]);return runs
}
// The map runs some covered walks on into the open court. Keep only the part a college stands over.
function coveredPart(a,b){
 if(!campusActive||!rescoOwnerAt(...center([a,b])))return [a,b];
 const n=Math.ceil(dist(a,b)/.2),at=t=>[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n];let i=0,j=n;
 while(i<n/2&&!rescoOwnerAt(...at(i)))i++;
 while(j>n/2&&!rescoOwnerAt(...at(j)))j--;
 // Stop a hand's breadth inside the wall, so that nothing shows around the arch.
 const d=dist(a,b),past=(p,q)=>!rescoOwnerAt(p[0]+(p[0]-q[0])/d*.4,p[1]+(p[1]-q[1])/d*.4);
 if(i||past(a,b))i=Math.min(n/2,i+.1*n/d);if(j<n||past(b,a))j=Math.max(n/2,j-.1*n/d);
 return [at(i),at(j)]
}
function passageWalls(){
 for(const road of lines)if(road.under&&!replacedPassages.has(road))for(let i=1;i<road.p.length;i++){
  const part=coveredPart(road.p[i-1],road.p[i]),[a,b]=part,d=dist(a,b);if(d<.1)continue;
  const dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d,w=Math.max(1.75,road.w*.55);
  group(...center([a,b]));
  const side=(p,s,y)=>[p[0]+s*dz*w,ground(...p)+y,p[1]-s*dx*w];
  // Inside a college the walk keeps the stone or brick of that range, with a paved floor.
  const m=center([a,b]),o=campusActive&&rescoOwnerAt(...m),key=o&&(rescoKeys[o.name]||saarinenKeys[o.name]);
  if(key){
   const [id,col,size]=rescoStyle[key]?rescoWalls[rescoSkin(key,...rescoFrame(key).local(m),true)]:rubble,[fid,fc,fs]=courtStone.flag,n=Math.max(1,Math.ceil(d/2)),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   for(const s of [-1,1])quad(side(a,s,-.3),side(b,s,-.3),side(b,s,3.8),side(a,s,3.8),id,shade(col,.8),d/size,4.1/size);
   // A plastered vault that springs from the walls, crossed by stone ribs.
   const round=!!rescoStyle[key]?.classic,V=12,rise=round?Math.min(1.5,w*.72):Math.min(1.9,w*1.3),R=(w*w+rise*rise)/(2*w),lift=s=>round?rise*Math.sqrt(Math.max(0,1-s*s)):Math.sqrt(Math.max(0,R*R-(Math.abs(s)*w+R-w)**2)),ribs=Math.max(2,Math.round(d/2.6)),near=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   for(let j=0;j<V;j++){
    const p=2*j/V-1,q=p+2/V,h=s=>3.6-rise+lift(s),c=.86+.14*(1-Math.abs(p+q)/2);
    quad(side(a,p,h(p)),side(b,p,h(p)),side(b,q,h(q)),side(a,q,h(q)),13,shade([.66,.62,.54],c));
    for(let i=0;i<=ribs;i++){const m=near(clamp(i/ribs,.12/d,1-.12/d)),o=.11,f=(e,s,k)=>{const y=h(s);return side([m[0]+dx*e,m[1]+dz*e],s*(1-k*.05),y-k*.12)};
     quad(f(-o,p,1),f(o,p,1),f(o,q,1),f(-o,q,1),13,shade([.76,.71,.61],c));for(const e of [-o,o])quad(f(e,p,0),f(e,q,0),f(e,q,1),f(e,p,1),13,shade([.7,.65,.56],c*.85))}
   }
   const sill=.45/d;for(let j=0;j<n;j++){const p=at(j?j/n:-sill),q=at(j<n-1?(j+1)/n:1+sill),g=(p,s)=>{const [x,,z]=side(p,s,0);return [x,ground(x,z)+.045,z]};quad(g(p,-1.12),g(q,-1.12),g(q,1.12),g(p,1.12),fid,fc,d/n/fs,2.24*w/fs)}
   continue
  }
  for(let s of [-1,1])quad(side(a,s,-.3),side(b,s,-.3),side(b,s,3.8),side(a,s,3.8),5,.68,d/4,1);
  quad(side(a,1,3.8),side(b,1,3.8),side(b,-1,3.8),side(a,-1,3.8),5,.48,d/4,1)
 }
}
