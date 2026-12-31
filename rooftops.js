// Index the actual building triangles before foliage and street furniture
// are added. Each cell only references nearby roof planes. Use world Y so a
// flat roof stays level when the terrain slopes underneath it.
const roofCells=new Map();
function indexRoofPlanes(){
 roofCells.clear();
 for(const {a:strip} of batches.values())for(let a=strip.view(),i=0;i<a.length;i+=27){
  if(a[i+5]<0)continue;
  const x=a[i],y=a[i+1],z=a[i+2],u=a[i+9]-x,v=a[i+11]-z,w=a[i+18]-x,k=a[i+20]-z;
  const det=u*k-v*w;
  // Thin strips at roof notches still support landings. Keep the area
  // cutoff for small ornament meshes, but only reject degenerate roof tiles.
  const tile=a[i+5]===33||a[i+5]===34;
  if(Math.abs(det)<(tile?1e-6:.075))continue;
  const b=a[i+10]-y,c=a[i+19]-y;
  const gx=(b*k-v*c)/det,gz=(u*c-b*w)/det;
  // Exclude vertical walls, steep spires and tiny decorative edges.
  if(gx*gx+gz*gz>3.5)continue;
  const left=x+Math.min(0,u,w),right=x+Math.max(0,u,w);
  const north=z+Math.min(0,v,k),south=z+Math.max(0,v,k);
  const tri={x,y,z,left,right,north,south,gx,gz,ax:k/det,az:-w/det,bx:-v/det,bz:u/det};
  for(let j=Math.floor(left/12);j<=Math.floor(right/12);j++)
  for(let l=Math.floor(north/12);l<=Math.floor(south/12);l++){
   const id=j*65536+l;
   if(!roofCells.has(id))roofCells.set(id,[]);
   roofCells.get(id).push(tri)
  }
 }
}
function roofY(x,z){
 const list=roofCells.get(Math.floor(x/12)*65536+Math.floor(z/12));
 if(!list)return -Infinity;
 let top=-Infinity;
 for(const p of list){
  if(x<p.left-1e-6||x>p.right+1e-6||z<p.north-1e-6||z>p.south+1e-6)continue;
  const dx=x-p.x,dz=z-p.z,a=p.ax*dx+p.az*dz,b=p.bx*dx+p.bz*dz;
  if(a>=-1e-6&&b>=-1e-6&&a+b<=1.000001)top=Math.max(top,p.y+dx*p.gx+dz*p.gz)
 }
 return top>ground(x,z)+1.8?top:-Infinity
}
function skyline(x,z){
 const roof=roofY(x,z);
 return Number.isFinite(roof)?roof:ground(x,z)+heightAt(x,z)
}
function roofStep(x,z,feet){
 const top=skyline(x,z);
 return top<=feet+.46
}
function walkRoof(p,feet,dt,jumpPressed){
 const groundY=ground(p.x,p.z),floor=roofY(p.x,p.z);
 const leapt=jumpPressed&&leapPress(p,p.supported);
 // Stick to downhill pitches and short steps, but preserve vertical momentum
 // across ledges. A lower roof catches the player before street level.
 let y=feet;
 if(p.supported&&!leapt&&Math.abs(feet-floor)<=.54)y=floor;
 else{
  p.supported=false;
  y+=dt*(p.v-7*dt);p.v-=14*dt;
  if(p.v<=0&&y<=floor&&feet>=floor-.46){
   leapLand(-p.v);y=floor;p.v=0;p.supported=true
  }
 }
 p.h=Math.max(0,y-groundY);
 if(p.h<=.001){if(leap.count)leapLand(-p.v);p.h=p.v=0;p.rooftop=p.supported=false}
}

// Offer direct approaches to the landmark roofs from the map search.
const roofStops=[0,2,3,8,12,19];
function visitRoof(index){
 if(noTeleport())return;
 if(ypd.level)return toast('No flying during a police chase');
 const [,x,z]=sites[index],y=roofY(x,z);
 if(!Number.isFinite(y)){toast('Roof unavailable on this map');return}
 closePanel();route=-1;choose(2);resetMotion();
 Object.assign(player,{x,z,h:y-ground(x,z)+9,a:heading});
 choose(0)
}
