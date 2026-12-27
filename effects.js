// Bright-light, water and reflection passes used by gl.js.
// Bloom works on a picture that keeps values brighter than white. It is shrunk in
// steps, softened, then added back, so a lamp glows by how bright it really is.
let hdrFormat=null;
function hdrTargets(){
 if(hdrFormat===null){
  const wide=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
  hdrFormat=wide?[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]:false
 }
 return hdrFormat
}
// The wide picture is used only while the computer holds its frame rate.
const richLight=()=>graphicsMode>0&&fineSurfaces()&&!!hdrTargets();
const bloomDown=`#version 300 es
precision highp float;
uniform sampler2D from;uniform vec2 texel;uniform float first,floorLight;
in vec2 q;out vec4 color;
vec3 tap(vec2 p){return min(textureLod(from,p,0.).rgb,vec3(24.));}
// Average small groups by brightness first, so one hot pixel cannot sparkle.
vec4 calm(vec3 c){return vec4(c,1.)/(1.+.12*max(c.r,max(c.g,c.b)));}
void main(){
 vec2 p=q*.5+.5;
 vec3 a=tap(p+texel*vec2(-1.,-1.)),b=tap(p+texel*vec2(1.,-1.)),c=tap(p+texel*vec2(-1.,1.)),d=tap(p+texel);
 vec3 e=tap(p),f=tap(p+texel*vec2(-2.,0.)),g=tap(p+texel*vec2(2.,0.)),h=tap(p+texel*vec2(0.,-2.)),i=tap(p+texel*vec2(0.,2.));
 if(first>.5){
  vec4 s=calm(a)+calm(b)+calm(c)+calm(d)+calm(e)+.5*(calm(f)+calm(g)+calm(h)+calm(i));
  vec3 v=s.rgb/s.a;float top=max(v.r,max(v.g,v.b)),soft=clamp(top-floorLight+.18,0.,.36);
  color=vec4(v*max(top-floorLight,soft*soft/.72)/max(top,.0001),1.);
 }else color=vec4((a+b+c+d)*.17+e*.12+(f+g+h+i)*.05,1.);
}`;
const bloomUp=`#version 300 es
precision highp float;
uniform sampler2D from;uniform vec2 texel;uniform float gain;
in vec2 q;out vec4 color;
void main(){
 vec2 p=q*.5+.5;vec3 s=textureLod(from,p,0.).rgb*4.;
 for(int i=0;i<4;i++){
  vec2 o=vec2(i<2?-1.:1.,i%2==0?-1.:1.);
  s+=textureLod(from,p+texel*o,0.).rgb;s+=2.*textureLod(from,p+texel*(i<2?vec2(o.y,0.):vec2(0.,o.y)),0.).rgb;
 }
 color=vec4(s/16.*gain,1.);
}`;
let bloom=null;
// Rooms are painted in light colors under strong lamps, so indoors only the lamps
// themselves may glow. Outdoors at night a much fainter light is enough.
let bloomFloor=1.02,bloomRoom=0,bloomClock=0;
function steadyGlow(indoors){
 const step=clamp(time-bloomClock,0,.1);bloomClock=time;
 bloomRoom=step?clamp(bloomRoom+(indoors?2.5:-2.5)*step,0,1):+!!indoors;
 bloomFloor=blend(blend(1.02,.80,campusSky.night),1.75,bloomRoom)
}
// Is this point in the open, or inside a building or an archway?
function underRoof([x,y,z]){
 if(!campusActive)return false;
 if(sci&&steepPass(x,z)>0)return true;
 for(const o of grid.get(gkey(x,z))||[])if(inside([x,z],o.p)&&!o.holes?.some(p=>inside([x,z],p))&&y<ground(x,z)+o.h)return true;
 return false
}
function effectTexture(unit,w,h,[inner,format,type],mips=false){
 const image=gl.createTexture();gl.activeTexture(gl['TEXTURE'+unit]);gl.bindTexture(gl.TEXTURE_2D,image);
 gl.texImage2D(gl.TEXTURE_2D,0,inner,w,h,0,format,type,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 return image
}
function bloomTargets(w,h){
 const step=graphicsMode===2?2:4,key=w+','+h+','+step;
 if(bloom&&bloom.key===key)return bloom;
 if(!bloom)bloom={down:program(skyV,bloomDown),up:program(skyV,bloomUp),steps:[]};
 for(const s of bloom.steps){gl.deleteTexture(s.image);gl.deleteFramebuffer(s.fb)}
 bloom.key=key;bloom.steps=[];
 for(let k=0,a=Math.ceil(w/step),b=Math.ceil(h/step);k<6&&Math.min(a,b)>5;k++,a=Math.ceil(a/2),b=Math.ceil(b/2)){
  const fb=gl.createFramebuffer(),image=effectTexture(9,a,b,hdrTargets());
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0);
  bloom.steps.push({fb,image,w:a,h:b})
 }
 return bloom
}
// Leaves the finished glow bound to texture unit 9.
function drawBloom(source,w,h){
 const {down,up,steps}=bloomTargets(w,h),pass=()=>{gl.drawArrays(gl.TRIANGLES,0,3);frameMetrics.calls++;frameMetrics.triangles++};
 gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE9);
 gl.useProgram(down);gl.uniform1i(worldLocation(down,'from'),9);gl.uniform1f(worldLocation(down,'floorLight'),bloomFloor);
 let from=source,a=w,b=h;
 steps.forEach((s,k)=>{
  gl.bindFramebuffer(gl.FRAMEBUFFER,s.fb);gl.viewport(0,0,s.w,s.h);gl.bindTexture(gl.TEXTURE_2D,from);
  const wide=k?1:a/s.w/2;
  gl.uniform2f(worldLocation(down,'texel'),wide/a,wide/b);gl.uniform1f(worldLocation(down,'first'),k?0:1);pass();
  from=s.image;a=s.w;b=s.h
 });
 gl.useProgram(up);gl.uniform1i(worldLocation(up,'from'),9);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 for(let k=steps.length-1;k>0;k--){
  const s=steps[k],t=steps[k-1];
  gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.viewport(0,0,t.w,t.h);gl.bindTexture(gl.TEXTURE_2D,s.image);
  gl.uniform2f(worldLocation(up,'texel'),1/s.w,1/s.h);gl.uniform1f(worldLocation(up,'gain'),.82);pass()
 }
 gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,steps[0].image);gl.viewport(0,0,w,h)
}
// A tiling normal map of small wind ripples, made once from a sum of waves that
// all fit the tile a whole number of times.
let waveMap=null;
function waveNormals(n=128){
 const out=new Uint8Array(n*n*4),waves=[];let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<26;i++){const a=(rnd()-.5)*2.5,k=2+Math.floor(rnd()*13),x=Math.round(k*Math.cos(a)),y=Math.round(k*Math.sin(a));if(x||y)waves.push([x,y,rnd()*6.283,1/Math.pow(Math.hypot(x,y),1.05)])}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let u=0,v=0;for(const [x,y,p,a] of waves){const c=Math.cos(6.28318*(x*i+y*j)/n+p)*a;u+=c*x;v+=c*y}
  const k=(j*n+i)*4;out[k]=clamp(128+u*13,0,255);out[k+1]=clamp(128+v*13,0,255);out[k+2]=255;out[k+3]=255
 }
 return out
}
function bindWaves(){
 gl.activeTexture(gl.TEXTURE11);
 if(!waveMap){
  waveMap=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,waveMap);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,waveNormals());gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 }else gl.bindTexture(gl.TEXTURE_2D,waveMap)
}
// Real water: the Women's Table and the fountain in the Selin court. The nearest
// one in view gets a true mirror image, drawn from below its surface.
function nearWater(){
 if(!richLight()||!campusActive||!started||mode===2||below||dorm||inBass||sciAway||peal.inside)return null;
 const list=[];
 const [x,z]=roseCenter;list.push({x,z,y:ground(x,z)+.93,reach:24});
 if(naveFrame&&smlHere()===12){const [a,b]=naveXY(smlCourt.u,smlCourt.d);list.push({x:a,z:b,y:naveFrame.Y+.965,reach:18})}
 let best=null;
 for(const w of list){
  const dx=w.x-cam[0],dz=w.z-cam[2],d=Math.hypot(dx,dz);
  if(d>w.reach||cam[1]<w.y+.15||dx*dir[0]+dz*dir[2]<-2.5)continue;
  if(!best||d<best.d)best={...w,d}
 }
 return best
}
let mirror=null;
function mirrorTarget(w,h){
 const a=Math.max(64,Math.round(w*(graphicsMode===2?.6:.4))),b=Math.max(64,Math.round(h*(graphicsMode===2?.6:.4)));
 if(mirror&&mirror.w===a&&mirror.h===b)return mirror;
 if(mirror){gl.deleteTexture(mirror.image);gl.deleteRenderbuffer(mirror.depth);gl.deleteFramebuffer(mirror.fb)}
 mirror={w:a,h:b,fb:gl.createFramebuffer(),image:effectTexture(10,a,b,hdrTargets()),depth:gl.createRenderbuffer()};
 gl.bindFramebuffer(gl.FRAMEBUFFER,mirror.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirror.image,0);
 gl.bindRenderbuffer(gl.RENDERBUFFER,mirror.depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,a,b);
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirror.depth);
 return mirror
}
// The part of the picture the water covers. Nothing else needs a reflection.
function waterBounds(p,m){
 let x0=1,x1=-1,y0=1,y1=-1;
 for(let i=0;i<8;i++){
  const v=[p.x+(i&1?5:-5)-cam[0],p.y+(i&4?.3:-.3)-cam[1],p.z+(i&2?5:-5)-cam[2]],d=dot3(dir,v);
  if(d<.4)return [0,0,m.w,m.h];
  const a=dot3(side,v)/(d*aspect*fov),b=dot3(up,v)/(d*fov);x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)
 }
 const at=(v,n)=>Math.round(clamp(v*.5+.5,0,1)*n),a=at(x0-.08,m.w),b=at(y0-.08,m.h);
 return [a,b,Math.max(1,at(x1+.08,m.w)-a),Math.max(1,at(y1+.08,m.h)-b)]
}
// Turn the camera upside down through the water, draw, and put it back.
let mirroring=false;
function drawMirrorView(water,w,h,scene){
 const m=mirrorTarget(w,h),area=waterBounds(water,m),kept=[cam,dir,up,side],turn=v=>[v[0],-v[1],v[2]];
 gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,null);
 cam=[cam[0],2*water.y-cam[1],cam[2]];dir=turn(dir);up=turn(up);side=turn(side);mirroring=true;
 gl.bindFramebuffer(gl.FRAMEBUFFER,m.fb);gl.viewport(0,0,m.w,m.h);
 gl.enable(gl.SCISSOR_TEST);gl.scissor(...area);gl.clear(gl.DEPTH_BUFFER_BIT);
 try{scene(water)}finally{[cam,dir,up,side]=kept;mirroring=false;gl.disable(gl.SCISSOR_TEST)}
 gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,m.image);gl.viewport(0,0,w,h)
}
