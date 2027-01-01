// Which parts of the campus are indoors. Every spot on screen asks this map whether it
// is inside a room, so rooms stay lit and the street stays dark whichever side of the
// door the player stands on. One map covers one building, measured along its own walls
// in steps of 25 cm; it holds the kind of light and the height of the ceiling.
const roomCells=512,roomCell=.25,roomHall=1,roomReading=2,roomPavilion=3;
// Tsai CITY's ellipse: direction of its long axis, center and half lengths. The light
// there stops exactly at the curved glass, so the shader measures the ellipse itself.
const tsD=[.172,-.985],tsC=[334.4,-145.4],tsA=22.9,tsB=8.95;
let roomSites=null;
const smlCeilings={0:16.9,1:13,4:13.2,6:13.2,7:6.5,8:2.8,24:4.45};
function planIndoor(){
 for(const s of roomSites||[])if(s.map)gl.deleteTexture(s.map);
 roomSites=[];
 const add=(kind,X,Z,Y,ux,uz,u0,v0,w,l,ceiling)=>roomSites.push({kind,X,Z,Y,ux,uz,u0,v0,w,l,ceiling,map:null});
 if(naveFrame){
  // The nave's upper windows stand over its arcades, so above the aisles is open air.
  const {X,Z,Y,ux,uz}=naveFrame;
  add(roomReading,X,Z,Y,ux,uz,-45,-10.5,103,99,(u,d)=>{const i=smlIndex(u,d);return i<0||i===12?0:i===0&&(Math.abs(u)>5.8||d>47.1)?9.6:smlCeilings[i]??9.6})
 }
 if(memorial&&halls.length){
  const {x,z,y}=memorial,{dx,dz}=halls[0];
  add(roomHall,x,z,y,dx,dz,-18,-20,100,80,(u,v)=>{
   const X=x+u*dx+v*dz,Z=z+u*dz-v*dx,wool=hallAt(X,Z);
   if(wool?.music){const d=wool.local(X,Z)[0];if(d>=17.9)return d<20?21.7:23}
   if(Math.hypot(u,v)<(u+v>-1?14:9))return 19.9;
   if(Math.abs(u-v)<6.4&&u+v>-20&&u+v<34)return 9; // the vaulted ways to the street and to the plaza
   const h=wool;if(!h)return 0;
   const [,s]=h.local(X,Z);return h.music?20.8:s<-17.2?5.6:20.8
  })
 }
 // The remaining halls measure u along their front and v into the building.
 if(battell)add(roomHall,battell.X,battell.Z,battell.Y,battell.c,battell.s,-60,-60,120,120,(d,u)=>{
  u=-u;return btInside(d,u)?u>6.2?11.1:u<-11.75?4.8:d>29.7?13.8:16.1:0
 });
 if(tsai){
  const [X,Z]=tsC;add(roomPavilion,X,Z,tsai.Y,tsD[0],tsD[1],-26,-26,52,52,(a,v)=>tsRing(a,v,-.3)<1?a> -7.2?8:7.9:0)
 }
 const front=(h,ceiling)=>{
  if(!h)return;
  const [ax,az]=h.at(0,0),[bx,bz]=h.at(1,0),ux=bx-ax,uz=bz-az,[cx,cz]=h.at(0,1),turn=(cx-ax)*uz-(cz-az)*ux;
  add(roomHall,ax,az,h.Y,ux,uz,-70,-70,140,140,(u,v)=>ceiling(u,v*turn))
 };
 // Davenport's Common Room and Dining Hall share one wing and one ceiling line.
 if(dcHall)front({at:dcHall.at,Y:dcHall.level},(u,d)=>u>dcLow0-.2&&u<dcHigh0+.2&&d>.2&&d<(u<dcStep?dcShallow:dcBack)+.2?7.1:0);
 front(hillYsb,(u,d)=>d>=0&&d<18.5&&Math.abs(u)<hillYsb?.W?4.5:0);
 front(hillChem,(u,d)=>d>=0&&d<17&&Math.abs(u)<21.7?4.6:0);
 front(hillKroon,(d,u)=>{const r=Math.abs(u);return d>=0&&d<hillKroon.L&&r<8.67?r<4?19.2-.55*r:17-.84*(r-4):0})
}
function roomMapFor(site){
 const data=new Uint8Array(roomCells*roomCells*2);
 for(let j=0;j<Math.min(roomCells,site.l/roomCell);j++)for(let i=0;i<Math.min(roomCells,site.w/roomCell);i++){
  const h=site.ceiling(site.u0+(i+.5)*roomCell,site.v0+(j+.5)*roomCell);
  if(h){const k=(j*roomCells+i)*2;data[k]=site.kind;data[k+1]=Math.round(h*10)}
 }
 site.map=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,site.map);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,roomCells,roomCells,0,gl.RG,gl.UNSIGNED_BYTE,data);
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST)
}
// The building whose rooms are nearest to the camera, within sight of its doors.
function indoorSite(){
 if(!roomSites)planIndoor();
 let best=null,near=140;
 for(const s of roomSites){
  const x=cam[0]-s.X,z=cam[2]-s.Z,u=x*s.ux+z*s.uz-s.u0,v=x*s.uz-z*s.ux-s.v0;
  const d=Math.hypot(Math.max(0,-u,u-s.w),Math.max(0,-v,v-s.l));
  const c=d+.02*Math.hypot(u-s.w/2,v-s.l/2);if(c<near){near=c;best=s}
 }
 return best
}
function indoorLight(u){
 const s=indoorSite();gl.uniform1i(u('roomMap'),8);
 if(!s)return gl.uniform4f(u('roomSpot'),0,0,0,0);
 gl.activeTexture(gl.TEXTURE8);
 if(s.map)gl.bindTexture(gl.TEXTURE_2D,s.map);else roomMapFor(s);
 gl.activeTexture(gl.TEXTURE1);
 const Y=s.Y+(s.kind===roomReading?2.78*smlTier:0);
 gl.uniform4f(u('roomSpot'),s.X,s.Z,Y,1);gl.uniform4f(u('roomTurn'),s.ux,s.uz,s.u0,s.v0);
 if(s.kind===roomReading){gl.uniform2f(u('naveAxis'),s.ux,s.uz);gl.uniform3f(u('readingLight'),s.X,s.Z,Y)}
}
