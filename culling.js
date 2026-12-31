// Each range stays in its original VBO so street furniture can still be
// updated in place. A range is rejected only if every corner is outside.
function campusRanges(a){
 const spans=[];
 for(let i=0;i<a.length;){
  const from=i,end=Math.min(a.length,i+27*768);
  let l=Infinity,b=l,n=l,r=-l,t=r,f=r;
  for(;i<end;i+=9){
   let x=a[i],y=a[i+1],z=a[i+2];
   if(x<l)l=x;if(x>r)r=x;if(y<b)b=y;if(y>t)t=y;if(z<n)n=z;if(z>f)f=z
  }
  spans.push({start:from/9,end:end/9,l,b,n,r,t,f})
 }
 return spans
}
function campusPlanes(){
 const planes=[];
 for(const axis of [side,up]){
  const w=axis===side?aspect*fov:fov;
  for(const sign of [1,-1]){
   const x=dir[0]*w+sign*axis[0],y=dir[1]*w+sign*axis[1],z=dir[2]*w+sign*axis[2];
   planes.push({x,y,z,d:x*cam[0]+y*cam[1]+z*cam[2]-1})
  }
 }
 return planes
}
function campusVisible(s,planes){
 for(let i=0;i<4;i++){
  const p=planes[i];
  if(p.x*(p.x>0?s.r:s.l)+p.y*(p.y>0?s.t:s.b)+p.z*(p.z>0?s.f:s.n)<p.d)return false
 }
 return true
}
// Does a range reach a square shadow map around x,z? Taller things throw their shadow further.
function shadowReaches(s,x,z,half,lean){
 const lo=s.b-30,hi=s.t-30;
 return s.r-Math.min(lo*lean[0],hi*lean[0])>x-half&&s.l-Math.max(lo*lean[0],hi*lean[0])<x+half&&
        s.f-Math.min(lo*lean[1],hi*lean[1])>z-half&&s.n-Math.max(lo*lean[1],hi*lean[1])<z+half
}
// Can something about r metres across near the ground be left out? Only to the side of the picture,
// where its shadow cannot matter either, and never while looking steeply up or down.
function besideView(x,z,r){
 const u=x-cam[0],v=z-cam[2],far=u*u+v*v;
 if(far<3600||mode===2||Math.abs(dir[1])>.45)return false;
 const w=aspect*fov;
 return Math.abs(u*side[0]+v*side[2])>w*(u*dir[0]+v*dir[2]+18)+r*Math.hypot(1,w)
}
// Buildings hide most of the city behind them, but the surface shader is the slow part of a
// picture and used to run for the hidden walls as well. So the solid walls and roofs near the
// camera first write their depth alone, a twentieth of a percent too far away. The full pass
// then skips what is behind them and comes out the same, point for point.
let coverProgram=null;
const coverReach=300;
const coverVertex=()=>`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 uv;
uniform vec3 cam,side,up,dir;uniform vec2 screen;
void main(){
 float id=uv.z;
 // Only surfaces that never have holes: no ground, leaves, grilles or cut-out signs.
 bool solid=id>.5&&id<34.4&&!(id>10.5&&id<11.5)||id>37.5&&id<45.5||id>105.5&&id<109.5||id>116.5&&id<117.4||id>127.5&&id<128.5;
 vec3 v=pos-cam;
 gl_Position=solid?vec4(dot(side,v)*screen.x,dot(up,v)*screen.y,${nearEdge*.9995},dot(dir,v)):vec4(2.,2.,2.,1.);
}`;
function coverDepth(list,planes){
 if(!clipRange||coverProgram===false)return;
 if(!coverProgram)try{coverProgram=program(coverVertex(),`#version 300 es
void main(){}`)}catch{coverProgram=false;return}
 gl.useProgram(coverProgram);const u=n=>worldLocation(coverProgram,n);
 for(const [n,v] of [['cam',cam],['side',side],['up',up],['dir',dir]])gl.uniform3fv(u(n),v);
 gl.uniform2f(u('screen'),1/(aspect*fov),1/fov);gl.colorMask(false,false,false,false);
 // The round opening over Bass Library's stair is cut by the full shader.
 const hole=bassReady&&naveFrame?bassXZ(...wrightCenter):null,Y=hole&&naveFrame.Y;
 const seen=(s,p)=>campusVisible(s,p)&&!(hole&&s.l<hole[0]+2.2&&s.r>hole[0]-2.2&&s.n<hole[1]+2.2&&s.f>hole[1]-2.2&&s.b<Y+.2&&s.t>Y-.2);
 const count=drawn;
 for(const m of list)if(Math.hypot(m.x-cam[0],m.z-cam[2])<coverReach)drawCampusRanges(m,planes,seen);
 drawn=count;
 gl.colorMask(true,true,true,true);gl.useProgram(prog)
}
function drawCampusRanges(m,planes,seen=campusVisible){
 let first=-1,end=0,bound=false;
 function flush(){
  if(!bound){gl.bindVertexArray(m.vao);bound=true}
  gl.drawArrays(gl.TRIANGLES,first,end-first);
  frameMetrics.calls++;frameMetrics.triangles+=(end-first)/3;drawn+=end-first;first=-1
 }
 for(const s of m.spans){
  if(seen(s,planes)){if(first<0)first=s.start;end=s.end}
  else if(first>=0)flush()
 }
 if(first>=0)flush()
}
