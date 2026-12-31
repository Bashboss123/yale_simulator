// Standing grass near the camera. The campus is divided into four-metre squares and the
// sixty-four squares around the viewer share one buffer: walking forward replaces only
// the squares that came into range. The vertex shader looks the ground up at every root,
// so blades grow exactly where the painted ground is lawn, in the color of that lawn.
const turfCell=4,turfRing=8,turfSide=23,turfFloats=turfSide*turfSide*54;
let turf=null;
// Half-meter squares covered by terraces, flagstones and floors that were built as
// geometry. The painted ground under them may still be lawn, so no tuft grows there.
// One bit for each square of the whole map.
const pavingWide=2*N,turfPaving=new Uint8Array(pavingWide*pavingWide/8);
const pavedAt=(x,z)=>{if(pavingLeft.length)readPaving(Infinity);const k=(Math.floor(2*x)+N)*pavingWide+Math.floor(2*z)+N;return !!(turfPaving[k>>3]&1<<(k&7))};
// Press the grass flat under something laid out on the lawn.
function flattenTurf(x,z,half){
 for(let i=Math.floor(2*(x-half));i<=Math.floor(2*(x+half));i++)for(let j=Math.floor(2*(z-half));j<=Math.floor(2*(z+half));j++){const k=(i+N)*pavingWide+j+N;turfPaving[k>>3]|=1<<(k&7)}
 if(turf)turf.keys.fill('')
}
// Reading every slab takes a third of a second, so it waits until the campus is on screen and
// is then done a little in each frame. Grass appears once it is finished.
const pavingLeft=[];
function readPaving(ms){
 const until=performance.now()+ms;
 while(pavingLeft.length){
  const next=pavingLeft[pavingLeft.length-1],end=Math.min(next.v.length,next.at+27*2000);
  notePaving(next.v,next.at,end);next.at=end;if(end>=next.v.length)pavingLeft.pop();
  if(performance.now()>until)return
 }
}
function notePaving(v,from=0,to=v.length){
 for(let o=from;o<to;o+=27){
  if(v[o+5]<-.5)continue; // the terrain itself
  const ax=v[o],ay=v[o+1],az=v[o+2],bx=v[o+9]-ax,by=v[o+10]-ay,bz=v[o+11]-az,cx=v[o+18]-ax,cy=v[o+19]-ay,cz=v[o+20]-az,up=bz*cx-bx*cz;
  // Level pieces larger than a hand, lying within a step of the ground.
  if(Math.abs(up)<.06||(by*cz-bz*cy)**2+(bx*cy-by*cx)**2>.12*up*up)continue;
  if(Math.abs(ay+(by+cy)/3-ground(ax+(bx+cx)/3,az+(bz+cz)/3))>.4)continue;
  const x0=Math.floor(2*(ax+Math.min(0,bx,cx))),x1=Math.floor(2*(ax+Math.max(0,bx,cx))),z0=Math.floor(2*(az+Math.min(0,bz,cz))),z1=Math.floor(2*(az+Math.max(0,bz,cz)));
  if((x1-x0)*(z1-z0)>40000||x0< -N||z0< -N||x1>=N||z1>=N)continue;
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
   const x=i/2+.25-ax,z=j/2+.25-az,s=(z*cx-x*cz)/up,t=(bz*x-bx*z)/up,m=.3/Math.sqrt(Math.abs(up));
   if(s>-m&&t>-m&&s+t<1+m){const k=(i+N)*pavingWide+j+N;turfPaving[k>>3]|=1<<(k&7)}
  }
 }
}
// Square i,j holds a jittered lattice of tufts, each a small upright card that the
// fragment shader cuts into blades. Heights come from the walking surface.
const turfSeed=(i,j)=>{let s=Math.imul(i,73856093)^Math.imul(j,19349663)^5381;return ()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296};
function sowTurf(i,j,out){
 const random=turfSeed(i,j),x0=i*turfCell,z0=j*turfCell,step=turfCell/turfSide;let t=0;
 for(let a=0;a<turfSide;a++)for(let b=0;b<turfSide;b++){
  const x=x0+(a+random())*step,z=z0+(b+random())*step,open=!onPitch(x,z,.6)&&!heightAt(x,z)&&!hallAt(x,z)&&!pavedAt(x,z)&&!sciPass(x,z)&&!bcUnder(x,z)&&!garageUnder(x,z)&&!onSteps(x,z),y=open?ground(x,z)+.006:0;
  const clump=.5+.5*Math.sin(x*1.7+2.1*Math.sin(z*1.1))*Math.sin(z*1.9+1.7*Math.sin(x*.8));
  const h=open?(.055+.06*clump)*(.8+.5*random()):0,w=open?.06+.06*random():0,turn=6.2832*random(),lean=(random()-.5)*1.1*h,own=Math.floor(random()*64)+.98*random();
  for(let v=0;v<6;v++){
   const right=v===1||v===2||v===3,top=v===2||v===3||v===4;
   out[t++]=x;out[t++]=y;out[t++]=z;
   out[t++]=top?h:0;out[t++]=right?w:-w;out[t++]=120;
   out[t++]=turn;out[t++]=top?lean:0;out[t++]=own
  }
 }
}
function drawTurf(){
 if(pavingLeft.length)return;
 if(!campusActive||snowfall||snowCover>.35||!started||mode===2||!fineSurfaces()||inBass||sciAway||smlHere()>=0&&smlHere()!==12||cam[1]-ground(cam[0],cam[2])>14)return;
 const n=turfRing,I=Math.floor(cam[0]/turfCell+.5)-n/2,J=Math.floor(cam[2]/turfCell+.5)-n/2;
 if(!turf){
  turf={...mesh(new Float32Array(n*n*turfFloats),true),keys:Array(n*n).fill(''),square:new Float32Array(turfFloats)}
 }
 if(turf.world!==buildings){turf.world=buildings;turf.keys.fill('')}
 const stale=[];
 for(let i=I;i<I+n;i++)for(let j=J;j<J+n;j++){
  const slot=((i%n)+n)%n*n+((j%n)+n)%n,key=i+','+j;
  if(turf.keys[slot]!==key)stale.push([slot,key,i,j])
 }
 // New squares appear in the faded outer ring, so two each frame are enough. A jump
 // to another part of campus fills in over a few frames.
 if(stale.length)gl.bindBuffer(gl.ARRAY_BUFFER,turf.id);
 for(const [slot,key,i,j] of stale.slice(0,stale.length>24?16:2)){
  sowTurf(i,j,turf.square);gl.bufferSubData(gl.ARRAY_BUFFER,slot*turfFloats*4,turf.square);turf.keys[slot]=key
 }
 draw(turf)
}
