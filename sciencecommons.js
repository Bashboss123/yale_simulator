// Kline Tower's ground floor, the glass link, Steep Café, the concourse below them and
// the O.C. Marsh Lecture Hall are one connected building on three floors. The upper
// rooms follow the architects' first floor plan, measured against its scale bar:
// https://www.archdaily.com/952876/yale-science-building-pelli-clarke-pelli-architects
// The concourse and the round lecture hall follow the architects' axonometric drawing:
// https://pcparch.com/work/yale-science-building
// u runs north along Kline's east front, v runs east from it. Heights are metres above
// the ground floor.
const sciDrop=-5.1,sciRise=5.4,sciDoorV=50.05;
const marshC=[-8.1,44.6],marshR=12,marshS=[-8.1,33.6],marshPit=sciDrop-2.55,marshTurn=.9;
let sci=null,sciH=0,sciAway=false;
// Two stairs double back at a landing. Only the second also goes down.
const sciLanes=[[6.8,8.2],[8.4,9.8]];
const sciStairs=[{from:14.6,to:9.4,end:8,down:false},{from:18.4,to:23.6,end:25,down:true}];
// Open floor inside the walls: [u0,v0,u1,v1].
const sciMainRooms=[
 [-13.2,-4.9,13.2,-2.2],[-14.9,-8.4,14.9,-4.7],
 [-10.6,-15.9,-8.4,-8.2],[-10.6,-18.7,-8.4,-15.6],[-10.3,-19.9,-8.7,-18.5],
 [8.6,-15.9,10.8,-8.2],[8.6,-18.7,10.8,-15.6],[8.9,-19.9,10.5,-18.5],
 [14.8,-18.7,22.6,-5.4],[11.5,-18.2,15.2,-9.2],[-22.6,-18.7,-15.5,-5.4],[-15.8,-7.3,-14.6,-5.9],
 [-5.9,-2.5,2.7,4.8],[-9.2,4.6,6.2,7.4],[-14.9,7.2,11.5,25.8],
 [-9.2,-1.2,-6.7,4],[-8.7,3.8,-6.8,4.8],[3.4,-1.2,6.2,4],[3.8,3.8,5.7,4.8]];
const sciArcade=[-15.1,-24.1,15.6,-19.4];
// Doorsteps, each running from the floor at a to the pavement at b.
const sciSteps=[
 {u0:-11.2,u1:-9,v0:1.1,v1:2.9,a:-9.7,b:-11.2,k:0},{u0:6,u1:8.2,v0:1.1,v1:2.9,a:6.7,b:8.2,k:0},
 {u0:-7.9,u1:-6.5,v0:25.6,v1:27.9,a:26.4,b:27.9,k:1},{u0:3.7,u1:5.1,v0:25.6,v1:27.9,a:26.4,b:27.9,k:1},
 {u0:15.4,u1:18.8,v0:-24.1,v1:-21.4,a:15.4,b:18.8,k:0}];
const inBox=([a,b,c,d],u,v)=>u>=a&&u<=c&&v>=b&&v<=d;
const onStep=(u,v)=>sciSteps.find(s=>u>=s.u0&&u<=s.u1&&v>=s.v0&&v<=s.v1);
const stairWell=(u,v)=>u>6.7&&u<9.95&&(v>7.9&&v<14.6||v>18.4&&v<25.15);
const southDoor=(u,v)=>u> -26.5&&u< -23.3&&Math.abs(v-sciDoorV)<1.25;
function planScience(){
 sci=steep=hillKline=null;sciAway=false;sciH=0;sciShades.length=0;
 if(!campusActive)return;
 const tower=buildings.find(b=>b.campus&&b.name==='Kline Biology Tower'&&b.p.length===12),glass=buildings.find(b=>courtModel(b)==='pavilion');
 if(!tower||!glass)return;
 const p=tower.p[4],q=tower.p[3],[X,Z]=center([p,q]),a=Math.atan2(q[1]-p[1],q[0]-p[0]),c=Math.cos(a),s=Math.sin(a);
 const at=(u,v)=>[X+c*u-s*v,Z+s*u+c*v],local=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s];
 const Y=Math.max(...[-12,-4,4,10].flatMap(u=>[2,9,14,19,25].map(v=>bareGround(...at(u,v)))))+.11;
 sci={X,Z,Y,a,c,s,at,local,blocks:[],seats:[],entries:[]};
 // The café keeps its own frame, with v counted from its west wall.
 const room=(v0,name)=>{const o=at(0,v0);return {X:o[0],Z:o[1],Y,a,name,blocks:sci.blocks,seats:[],counters:[],guests:[],at:(u,v)=>at(u,v+v0),local:(x,z)=>{const [u,v]=local(x,z);return [u,v-v0]}}};
 steep=room(6.8,'Steep Café');hillKline=room(0,'Kline Tower');
 const marsh=room(0,'Marsh Lecture Hall');sci.marsh=marsh;
 for(const [name,u,v,k,out] of [['Kline Tower · Steep Café',-9.6,2,0,-1],['Kline Tower · Steep Café',6.6,2,0,1],['Steep Café',-7.2,26.3,1,1],['Marsh Lecture Hall',-24,sciDoorV,0,-1]]){
  const o=at(u,v),low=name[0]==='M';
  sci.entries.push({X:o[0],Z:o[1],Y:Y+(low?sciDrop:0),name,local:(x,z)=>{const q=local(x,z),d=[q[0]-u,q[1]-v];return [d[1-k],-out*d[k]]}})
 }
}
// The walk to the lecture hall runs along the side of a hill, so it is cut level from
// side to side, with grass banks above and below. It keeps the natural slope along its
// length, and leaves the ground alone where the hillside stairs cross it.
const marshWalk=[[-24.3,49.7],[-41.9,49.5],[-68,44.55]];
const marshWalkNear=(x,z,reach=5.4)=>{
 if(!sci||Math.abs(x-sci.X)>90||Math.abs(z-sci.Z)>90)return null;
 const [u,v]=sci.local(x,z);let best=null;
 for(let i=1;i<3;i++){
  const [a,b]=marshWalk[i-1],[c,d]=marshWalk[i],k=clamp(((u-a)*(c-a)+(v-b)*(d-b))/((c-a)**2+(d-b)**2),0,1),p=a+(c-a)*k,q=b+(d-b)*k,off=Math.hypot(u-p,v-q);
  if(off<reach&&(!best||off<best.off))best={off,p,q}
 }
 return best
};
const marshWalkFlat=w=>w?(1-smoothGrade(clamp((w.off-1.85)/3.5,0,1)))*smoothGrade(clamp((w.p+68)/5,0,1))*smoothGrade(clamp((Math.abs(w.p+42.6)-1.9)/2.6,0,1)):0;
function marshWalkRise(x,z){
 const w=marshWalkNear(x,z);if(!w)return 0;
 return (bareGround(...sci.at(w.p,w.q))-bareGround(x,z))*marshWalkFlat(w)
}
// 1 on open floor, -1 at walls and furniture, 0 outside the building.
function sciMain(u,v,view=false){
 if(!sci||u< -26||u>19||v< -25||v>28)return 0;
 const step=onStep(u,v);
 if(step||inBox(sciArcade,u,v)||sciMainRooms.some(r=>inBox(r,u,v))){
  if(stairWell(u,v))return view||Math.abs(closest(stairFloors(u,v),0))<.4?1:-1;
  return sci.blocks.some(([a,b,w,d,level,tall])=>!level&&(tall||!view)&&Math.abs(u-a)<w/2+.15&&Math.abs(v-b)<d/2+.15)?-1:1
 }
 return Math.abs(u)<15.45&&v> -24.6&&v<=0||Math.abs(u)<25.3&&v> -21.3&&v< -2.9||u> -9.75&&u<6.75&&v>=0&&v<6.9||u> -15.55&&u<12.15&&v>6.7&&v<26.45?-1:0
}
function sciLevel(x,z){
 if(!sci||Math.abs(x-sci.X)>40||Math.abs(z-sci.Z)>40)return null;
 const [u,v]=sci.local(x,z),step=onStep(u,v);
 if(step){
  const t=clamp(((step.k?v:u)-step.a)/(step.b-step.a),0,1);
  return blend(sci.Y,stairHeight(...sci.at(step.k?u:step.b,step.k?step.b:v)),t)
 }
 return sciMain(u,v)?sci.Y:null
}
function sciPass(x,z){
 if(!sci||Math.abs(x-sci.X)>70||Math.abs(z-sci.Z)>70)return 0;
 const [u,v]=sci.local(x,z);return southDoor(u,v)?1:sciMain(u,v)
}
const steepPass=(x,z)=>sciPass(x,z)&&sci.local(x,z)[1]>6.8&&!onStep(...sci.local(x,z))?sciPass(x,z):0;
// The floor of the lecture hall: a level front, five shallow rows, a cross aisle and
// eight steeper rows, all curved around the middle of the stage.
function marshFloor(u,v){
 const r=Math.hypot(u-marshS[0],v-marshS[1]);
 if(v<38.2&&Math.abs(u-marshS[0])<7.3)return marshPit+.3;
 if(r>=13)return Math.min(sciDrop,marshPit+.65+.2375*(1+Math.floor((r-13)/.95)));
 return marshPit+.13*clamp(Math.floor((r-6.9)/.95),0,5)
}
// Distance along the row and whether a seat fits there.
function marshSeatAt(u,v){
 const x=u-marshS[0],y=v-marshS[1],r=Math.hypot(x,y),q=Math.abs(Math.atan2(x,y)),low=r<11.65;
 if(Math.hypot(Math.abs(u-marshC[0])-11.2*Math.sin(marshTurn),v-marshC[1]-11.2*Math.cos(marshTurn))<1.35)return false;
 if(r<6.9||r>20.6||r>=11.65&&r<13||v<39.4||Math.hypot(u-marshC[0],v-marshC[1])>marshR-.8)return false;
 return Math.abs(r*Math.sin(q-(low?.576:.384)))>.66
}
function marshOpen(u,v,view){
 const x=u-marshC[0],y=v-marshC[1],r=Math.hypot(x,y);
 for(const s of [-1,1]){
  const a=[s*Math.sin(marshTurn),Math.cos(marshTurn)],t=x*a[0]+y*a[1],w=Math.abs(x*a[1]-y*a[0]);
  if(t>marshR-1.2&&t<marshR+1.3&&w<.78)return true
 }
 if(r>marshR-.35||v<34.2)return false;
 if(view)return true;
 if(v<38.2&&Math.abs(x)>4.1&&Math.abs(x)<5.5&&v>35.7&&v<37.1)return false;
 const R=Math.hypot(u-marshS[0],v-marshS[1]),row=((R<11.65?R-6.9:R-13)%.95+.95)%.95;
 return !(row>.47&&marshSeatAt(u,v))
}
const lobbyOpen=(u,v)=>(inBox([-23.4,48.6,12.9,58.2],u,v)||inBox([1.5,32.9,12.9,58.2],u,v))&&Math.hypot(u-marshC[0],v-marshC[1])>marshR+.8;
// Every floor over or under a point, as heights above the ground floor.
function stairFloors(u,v,view=false){
 const out=[],lane=sciLanes.findIndex(([a,b])=>u>a-(view?.2:0)&&u<b+(view?.2:0));
 for(const s of sciStairs){
  const t=(v-s.from)/(s.to-s.from),past=Math.abs(v-s.end)<Math.abs(s.end-s.to)-.02&&(v-s.to)*(s.end-s.to)>=0;
  if(t>=0&&t<1&&lane>=0){
   out.push(lane?sciRise*(1-t/2):sciRise*t/2);
   if(s.down)out.push(lane?sciDrop*t/2:sciDrop*(1-t/2))
  }else if((t>=1&&past)&&u>6.8&&u<9.8){out.push(sciRise/2);if(s.down)out.push(sciDrop/2)}
 }
 return out
}
function sciFloors(u,v,view=false){
 const out=stairFloors(u,v,view);
 const free=level=>!sci.blocks.some(([a,b,w,d,l,tall])=>l===level&&(tall||!view)&&Math.abs(u-a)<w/2+.15&&Math.abs(v-b)<d/2+.15);
 if((inBox([-1.9,7.2,6.2,25.7],u,v)||inBox([6,14.5,9.8,18.5],u,v))&&free(1))out.push(sciRise);
 if(v>16&&(inBox([5.8,16.2,12,33.2],u,v)&&!(u<10&&v>18.4&&v<25.2)||lobbyOpen(u,v))&&free(-1))out.push(sciDrop);
 if(marshOpen(u,v,view)&&(view||free(-1)))out.push(Math.hypot(u-marshC[0],v-marshC[1])<marshR-.2?marshFloor(u,v):sciDrop);
 if(southDoor(u,v)){const q=sci.at(-26.5,v);out.push(blend(stairHeight(...q)-sci.Y,sciDrop,clamp((u+26.5)/2.4,0,1)))}
 if(sciMain(u,v,view)>0)out.push(0);
 return out
}
const closest=(list,h)=>list.reduce((a,b)=>Math.abs(b-h)<Math.abs(a-h)?b:a,Infinity);
// Null leaves the step to the rest of the campus.
function sciTry(x,z){
 if(!sci||mode||player.rooftop||resting||Math.abs(x-sci.X)>75||Math.abs(z-sci.Z)>75)return null;
 const [u,v]=sci.local(x,z);
 if(!sciAway&&!stairWell(u,v)&&!southDoor(u,v))return null;
 const h=sciAway?sciH:ground(player.x,player.z)-sci.Y;
 if(!sciAway&&southDoor(u,v)&&h>-3)return null;
 return Math.abs(closest(sciFloors(u,v),h)-h)<.5||sciAway&&u<=-26.4&&southDoor(u+.2,v)
}
function sciSettle(p){
 if(!sci||mode||p.rooftop)return;
 const [u,v]=sci.local(p.x,p.z);
 if(!sciAway){if(!stairWell(u,v)&&!southDoor(u,v))return;sciH=ground(p.x,p.z)-sci.Y;if(southDoor(u,v)&&sciH>-3)return}
 const near=closest(sciFloors(u,v),sciH);
 if(near<Infinity)sciH=near;
 sciAway=!(near===0&&sciMain(u,v)>0||u< -25.6)
}
const sciFloor=(x,z)=>{const near=closest(sciFloors(...sci.local(x,z),true),sciH);return sci.Y+(Math.abs(near-sciH)<1.7?near:sciH)};
// What the camera may pass through: open floor on this level, over low furniture.
const sciClear=(x,z)=>Math.abs(closest(sciFloors(...sci.local(x,z),true),sciAway?sciH:0)-(sciAway?sciH:0))<1.9;
const sciInside=(x,z)=>{if(sciPass(x,z)<=0)return false;const [u,v]=sci.local(x,z);return !onStep(u,v)&&!inBox(sciArcade,u,v)};
const sciHeadroom=()=>{const [u,v]=sci.local(player.x,player.z);return sciAway?sciH>4?4.2:sciH>marshPit-1&&v>33&&Math.hypot(u-marshC[0],v-marshC[1])<marshR?3.4:2.5:2.8};
function sciPlace(x,z){
 const [u,v]=sci.local(x,z);
 if(sciAway){
  if(sciH>.2)return sciH>5?'Steep Café · Upstairs':'Steep Café · Stairs';
  if(Math.hypot(u-marshC[0],v-marshC[1])<marshR)return 'Marsh Lecture Hall';
  return sciH>-5?'Steep Café · Stairs':v>33?'Marsh Lecture Hall · Lobby':'Science Hill · Concourse'
 }
 return !sciInside(x,z)?'':v>6.8?'Steep Café':v> -1.9?'Kline Tower · Link':'Kline Tower'
}
// Nothing on campus can be seen from the lecture hall and its lobby, away from the
// stair and the south door.
function sciSealed(){
 if(!sciAway||sciH>-3||menu==='custom')return false;
 const [u,v]=sci.local(cam[0],cam[2]);return v>35&&(u>-15||Math.hypot(u-marshC[0],v-marshC[1])<marshR-.5)
}
function sciLowShown(){
 if(!sci||menu==='custom')return false;
 const [u,v]=sci.local(cam[0],cam[2]);
 return sciAway&&sciH<.3||Math.hypot(u-9,v-21)<15&&cam[1]<sci.Y+9||Math.hypot(u+24,v-sciDoorV)<45&&u< -23.5
}
const sciLit=()=>!!sci&&Math.hypot(cam[0]-sci.X,cam[2]-sci.Z)<150;
function hillKlineVisit(){if(sci)visitSpot(sci.at(15,2),sci.at(5,2),'Kline Tower · Go through the glass link, then turn right',.05)}
function steepVisit(){if(sci)visitSpot(sci.at(-18.5,2),sci.at(-8,2),'Steep Café · Go through the glass link, then turn right',.05)}
function marshVisit(){if(sci)visitSpot(sci.at(-34,49.6),sci.at(-24,sciDoorV),'Marsh Lecture Hall · Straight ahead, below the Science Building',.02)}
function marshHere(){
 if(!sciAway)return false;
 const [u,v]=sci.local(player.x,player.z);return Math.hypot(u-marshC[0],v-marshC[1])<marshR
}
// Birches grow in the square planters of the north court.
const courtBeds=[[24.1,9.8],[32.8,9.8],[27.8,14.6],[32.8,14.6],[22.2,19.7],[27.8,19.7],[24.7,23.8],[32.2,23.8]];
function scienceTrees(){
 if(!sci)return;
 trees=trees.filter(([x,z])=>{const [u,v]=sci.local(x,z);return !(u> -27&&u<39&&v> -25&&v<31||u> -40&&u< -22&&Math.abs(v-sciDoorV)<7)});
 courtBeds.forEach(([u,v],i)=>{for(const [x,y,h] of [[-.4,-.3,4.4],[.45,.25,5.2]])trees.push([...sci.at(u+x,v+y),h-.3*(i%3),1])})
}
const bsTerrazzo=129,bsInk=130,sciShadeLayer=81,sciShades=[];
const sciGround=()=>bakeShade(sciShadeLayer,sciShades.map(([u,v,L,D,k])=>[(u-L/2+24)/48*512,(v-D/2+20)/48*512,(u+L/2+24)/48*512,(v+D/2+20)/48*512,k]));
// Rooms share one set of tools. Each level draws into its own part, so the floors below
// ground cost nothing until somebody can see them.
function sciPart(key,reach,low=false){
 const [x,z]=sci.at(0,12);
 if(!batches.has(key))batches.set(key,{x,z,a:new Strip(),reach,low});
 batch=batches.get(key).a
}
function sciKit(floor,level,when=null){
 const at=(u,v,h)=>{const [x,z]=sci.at(u,v);return [x,sci.Y+floor+h,z]};
 return {...roomKit(at,{mark:(u,v,L,D,tall)=>sci.blocks.push([u,v,L,D,level,tall]),shadow:level?null:(u,v,L,D,k)=>sciShades.push([u,v,L,D,k]),when}),at}
}
