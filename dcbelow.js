// Davenport's Spitzer Library and the rooms under the two courts: the stair hall, the
// Dive, the theater, the basketball court and the studios. Finishes and furniture follow
// the college's own facilities page and the architects' project photographs of the 2005
// renovation. No plan of this level is published, so positions and sizes are estimates.
// u and v are Davenport's metres (davenportgrounds.js). Heights are above the floor of
// the stair hall, which lies four metres below the passage between the courts.
const bsField=131,bsBlock=132,bsMaple=133,deepShadeLayer=113;
const dcRooms={
 stair:{name:'Stairs to the courtyards',u0:-86.4,u1:-76.1,v0:-2.3,v1:-.5,f:0,c:6.8},
 hall:{name:'Stair Hall',u0:-86.4,u1:-76,v0:-18,v1:-2.3,f:0,c:2.95},
 link:{name:'Lower corridor',u0:-75.6,u1:-32.6,v0:-7.5,v1:-5,f:0,c:2.75},
 turn:{name:'Lower corridor',u0:-32.2,u1:-29.8,v0:-7.5,v1:14,f:0,c:2.75},
 dive:{name:'The Dive',u0:-32.5,u1:-14,v0:14.4,v1:32.8,f:0,c:3.05},
 side:{name:'Corridor to York Street',u0:-13.6,u1:-7.1,v0:15.6,v1:17.4,f:0,c:2.75},
 yorkStair:{name:'Stairs to York Street',u0:-7.1,u1:-5.3,v0:6.3,v1:17.4,f:0,c:7.3},
 gymStair:{name:'Basketball Court',u0:-75.5,u1:-74,v0:-14.7,v1:-7.9,f:-2.6,c:2.75},
 gym:{name:'Basketball Court',u0:-73.6,u1:-55,v0:-23,v1:-8,f:-2.6,c:2.95},
 theater:{name:'Theater',u0:-104.6,u1:-88,v0:-12.6,v1:-4,f:-2.4,c:2.9},
 west:{name:'Studio corridor',u0:-122,u1:-86.8,v0:-17.6,v1:-15.2,f:0,c:2.75},
 studio:{name:'Innovation Studio',u0:-116,u1:-96,v0:-31,v1:-18,f:0,c:2.95},
 clay:{name:'Pottery Studio',u0:-132,u1:-122.4,v0:-21,v1:-9,f:0,c:2.95},
 library:{name:'Spitzer Library',u0:-98,u1:-76,v0:7.4,v1:20.6,f:4.06,c:7.4}
};
// Ways between rooms. `ax` is the direction people walk through; `head` is the top.
const dcWays=[
 {ax:'v',u0:-86.4,u1:-84.7,v0:-2.3,v1:-2.3,head:2.95},
 {ax:'v',u0:-84.7,u1:-76.1,v0:-2.3,v1:-2.3,head:2.95,shut:true},
 {ax:'u',u0:-76,u1:-75.6,v0:-7.2,v1:-5.3,head:2.4},
 {ax:'u',u0:-32.6,u1:-32.2,v0:-7.2,v1:-5.3,head:2.4},
 {ax:'v',u0:-31.9,u1:-30.1,v0:14,v1:14.4,head:2.4},
 {ax:'u',u0:-14,u1:-13.6,v0:15.8,v1:17.2,head:2.3},
 {ax:'u',u0:-7.1,u1:-7.1,v0:15.8,v1:17.2,head:2.3},
 {ax:'v',u0:-75.4,u1:-74.1,v0:-7.9,v1:-7.5,head:2.3},
 {ax:'u',u0:-74,u1:-73.6,v0:-14.6,v1:-13.1,head:-.3,f:-2.6},
 {ax:'u',u0:-88,u1:-86.4,v0:-12.5,v1:-11.1,head:2.25},
 {ax:'u',u0:-86.8,u1:-86.4,v0:-17.4,v1:-15.4,head:2.4},
 {ax:'v',u0:-107,u1:-105.2,v0:-18,v1:-17.6,head:2.3},
 {ax:'u',u0:-122.4,u1:-122,v0:-17.3,v1:-15.5,head:2.3},
 ...[-71,-66.4,-61.8].map(u=>({ax:'v',u0:u,u1:u+3.6,v0:-8,v1:-7.5,f:.85,head:2.35,glass:true,shut:true})),
 {ax:'v',u0:-103.6,u1:-98.4,v0:-18,v1:-17.6,f:.85,head:2.35,glass:true,shut:true}
];
// The three doors that lead out to the open passages. `out` points toward the passage.
const dcDoors=[
 {name:'Davenport · Lower level',u:-77.4,v0:-.5,v1:.08,out:1,room:'stair'},
 {name:'Spitzer Library',u:-83.2,v0:6.6,v1:7.4,out:-1,room:'library'},
 {name:'The Dive & lower level',u:-6.2,v0:5.65,v1:6.3,out:-1,room:'yorkStair'}
].map(d=>({...d,w:.62,angle:0}));
const dcRamps={
 stair:{at:(u,v)=>-u,from:78.6,to:84.5,top:4.06,low:0},
 yorkStair:{at:(u,v)=>v,from:8.5,to:15.4,top:4.62,low:0},
 gymStair:{at:(u,v)=>-v,from:8.8,to:12.8,top:0,low:-2.6},
 theater:{at:(u,v)=>-u,from:89.4,to:97,top:0,low:-2.4}
};
let dcDeep=false,dcY=0,dcReady=false;
const dcBlocks=[],dcShades=[];
function planBelow(){
 dcDeep=false;dcReady=false;if(!campusActive)return;
 const [stairs,books,york]=dcDoors,level=d=>ground(...dcWorld(d.u,d.out>0?d.v1+.7:d.v0-.7))+.06;
 dcY=level(stairs)-4.06;dcRooms.library.f=level(books)-dcY;dcRooms.library.c=dcRooms.library.f+3.35;dcRamps.yorkStair.top=level(york)-dcY;
 for(const d of dcDoors){
  d.angle=0;d.y=level(d);[d.x,d.z]=dcWorld(d.u,d.out>0?d.v1:d.v0);
  for(const g of collegeTunnels){
   const [t,s]=g.project([d.x,d.z]);
   if(t>g.lo&&t<g.hi&&Math.abs(Math.abs(s)-g.w)<.5&&!g.through&&!g.meets){(g.leaves??=[]).push([Math.sign(s),t,d.w,2.2]);dcReady=true}
  }
 }
}
function deepFloor(u,v){
 for(const o of dcWays)if(!o.shut&&u>=o.u0&&u<=o.u1&&v>=o.v0&&v<=o.v1&&(o.u1>o.u0&&o.v1>o.v0))return o.f||0;
 for(const d of dcDoors)if(Math.abs(u-d.u)<=d.w&&v>=Math.min(d.v0,d.v1)-1.2&&v<=d.v1+1.2){
  const r=dcRooms[d.room];if(v<r.v0||v>r.v1)return d.y-dcY
 }
 let best=null,gap=Infinity;
 for(const k in dcRooms){
  const r=dcRooms[k],q=Math.max(r.u0-u,u-r.u1,r.v0-v,v-r.v1,0);
  if(q<gap){gap=q;best=k}
 }
 const s=dcRamps[best];if(!s)return dcRooms[best].f;
 return blend(s.top,s.low,clamp((s.at(u,v)-s.from)/(s.to-s.from),0,1))
}
// Room for somebody `r` wide. The camera passes over furniture but not through walls.
function deepPass(u,v,r=.3,view=false){
 let free=false;
 for(const k in dcRooms){const o=dcRooms[k];if(u>=o.u0+r&&u<=o.u1-r&&v>=o.v0+r&&v<=o.v1-r){free=true;break}}
 if(!free)for(const o of dcWays){
  if(o.shut)continue;
  const x=o.ax==='u',w=r*.8,e=r+.04;
  if(u>=o.u0+(x?-e:w)&&u<=o.u1-(x?-e:w)&&v>=o.v0+(x?w:-e)&&v<=o.v1-(x?w:-e)){free=true;break}
 }
 const beyond=view?4.4:.9;
 if(!free)for(const d of dcDoors)if(Math.abs(u-d.u)<d.w-r*.7&&v>d.v0-r-(d.out<0?beyond:.04)&&v<d.v1+r+(d.out>0?beyond:.04)){free=true;break}
 if(!free)return false;
 return !dcBlocks.some(([i,j,w,l,tall])=>(tall||!view)&&Math.abs(u-i)<w/2+r*.8&&Math.abs(v-j)<l/2+r*.8)
}
const deepMove=(x,z,view=false)=>dcLobby?porterPass(x,z,view):deepPass(...dcLocal(x,z),view?.1:.3,view);
const deepHeight=(x,z)=>dcLobby?porterFloor(x,z):dcY+deepFloor(...dcLocal(x,z));
function deepDoorAt(x,z){
 if(!dcReady||mode||driving||player.rooftop||Math.abs(x-dcOrigin[0])>110||Math.abs(z-dcOrigin[1])>110)return null;
 const [u,v]=dcLocal(x,z);
 return dcDoors.find(d=>Math.abs(u-d.u)<d.w-.2&&v>d.v0-(d.out<0?.4:.05)&&v<d.v1+(d.out>0?.4:.05))||null
}
// Outside, the thickness of the wall at an opened leaf is the only extra place to stand.
function deepTry(x,z){const o=!inBass&&!sciAway&&!below&&porterDoorAt(x,z);if(o)return o.angle>.6;const d=!dcDeep&&!inBass&&!sciAway&&!below&&deepDoorAt(x,z);return d?d.angle>.6:null}
function deepTransition(p){
 if(!dcReady)return false;
 if((dcLobby||!dcDeep)&&porterTransition(p))return true;
 const [u,v]=dcLocal(p.x,p.z);
 if(!dcDeep){
  if(inBass||Math.abs(v)>40||u<-140||u>10)return false;
  const d=deepDoorAt(p.x,p.z);
  if(d&&d.angle>.6&&(d.out>0?v<d.v1+.24:v>d.v0-.24)){
   inBass=dcDeep=true;if(!first)wrightEase={cam:[...cam],yaw,pitch,t:0};if(!d.told){d.told=true;toast(d.room==='library'?'Spitzer Library':'Down to the theater, the Dive and the studios',2600)}
  }
  return dcDeep
 }
 for(const d of dcDoors)if(Math.abs(u-d.u)<d.w&&(d.out>0?v>d.v1+.33&&v<d.v1+2:v<d.v0-.33&&v>d.v0-2)){inBass=dcDeep=false;if(!first)wrightEase={cam:[...cam],yaw,pitch,t:0};return true}
 return true
}
function deepLeaves(dt){
 if(!dcReady)return;
 porterDoors(dt);
 const [u,v]=dcLocal(player.x,player.z),on=!mode&&!driving&&!player.rooftop&&!dorm&&!below&&!shuttleRiding();
 for(const d of dcDoors){
  const near=on&&!dcLobby&&Math.hypot((u-d.u)*.8,v-(d.v0+d.v1)/2)<2.35&&(dcDeep||Math.abs(u-d.u)<1.9);
  d.angle=clamp(d.angle+(near?1:-1)*dt*3.4,0,1.5)
 }
}
const deepShown=()=>dcReady&&(dcDeep||porterOpen()||dcDoors.some(d=>d.angle>0));
const deepSealed=()=>dcLobby?!porterOpen():dcDeep&&!dcDoors.some(d=>d.angle>0);
function deepRoom(){
 if(dcLobby)return porterRoom(...porterLocal(dcLobby,player.x,player.z));
 const [u,v]=dcLocal(player.x,player.z);let best='hall',gap=Infinity;
 for(const k in dcRooms){const r=dcRooms[k],q=Math.max(r.u0-u,u-r.u1,r.v0-v,v-r.v1,0);if(q<gap){gap=q;best=k}}
 return dcRooms[best]
}
function visitDeep(u,v,U,V){
 if(noTeleport())return;
 if(duo?.racing)return toast('Finish the race before travelling');
 resetMotion();mode=0;route=-1;keys={};inBass=dcDeep=true;dcLobby=null;[player.x,player.z]=dcWorld(u,v);
 const [x,z]=dcWorld(U,V);heading=player.a=Math.atan2(x-player.x,player.z-z);look=0;closePanel();refresh();toast(deepRoom().name)
}
const deepTours=[['Spitzer Library',-83.2,9,-90,14],['The Dive',-31,16,-22,24],['Theater',-89.2,-11.8,-100,-9],['Basketball Court',-72.5,-14,-60,-15],['Innovation Studio',-106,-19,-105,-26],['Pottery Studio',-123.4,-16.4,-130,-14],['Lower level',-84.8,-4,-80,-14]];
function deepMap(){
 if(dcLobby)return toast('Davenport · '+deepRoom().name);
 const [u,v]=dcLocal(player.x,player.z),here=deepRoom(),up=here===dcRooms.library;
 let svg='<svg viewBox="-136 -35 135 72" width="100%" style="background:#0a2138;border-radius:12px">';
 const rect=(a,b,c,d,col)=>svg+='<rect x="'+a+'" y="'+b+'" width="'+(c-a)+'" height="'+(d-b)+'" fill="'+col+'"/>';
 for(const k in dcRooms){const r=dcRooms[k];rect(r.u0,r.v0,r.u1,r.v1,/stair/i.test(k)?'#eeb766':(k==='library')===up?'#244967':'#16314a')}
 for(const o of dcWays)if(!o.shut)rect(o.u0-.05,o.v0-.05,o.u1+.05,o.v1+.05,'#244967');
 for(const [a,b,w,l] of dcBlocks)rect(a-w/2,b-l/2,a+w/2,b+l/2,'#7091a8');
 for(const [k,label] of [['hall','Stair hall'],['dive','The Dive'],['gym','Basketball'],['theater','Theater'],['studio','Innovation'],['clay','Pottery'],['library','Spitzer Library']]){const r=dcRooms[k];svg+='<text x="'+(r.u0+r.u1)/2+'" y="'+((r.v0+r.v1)/2+1)+'" text-anchor="middle" fill="white" stroke="#0c2539" stroke-width=".8" paint-order="stroke" font-size="3.2">'+label+'</text>'}
 svg+='<circle cx="'+u+'" cy="'+v+'" r="1.4" stroke="white" stroke-width=".4" fill="#ff6245"/></svg>';
 panel('sml',here.name,svg+'<p>Red marks your position. Gold marks the stairs up to the passage between the courts and to York Street.</p>')
}
const dcRoomLow=()=>!dcLobby&&deepFloor(...dcLocal(player.x,player.z))<2.5;
