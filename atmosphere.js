// Local sun projection. Cache the static depth field between city blocks.
let sunMap=null,weather=0;
function shadows(w,h){
 if(sunMap===false||weather===2||campusSky.strength===0)return;
 if(!sunMap){
  const depth=gl.createTexture(),fb=gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,depth);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  const valid=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(!valid){sunMap=false;return}
  const shader=program(`#version 300 es
  layout(location=0) in vec3 pos;
  layout(location=1) in vec3 uv;
  layout(location=2) in vec3 paint;
  layout(location=3) in vec4 tree;
  layout(location=4) in vec4 tint;
  uniform vec2 origin,slope;uniform vec3 box;uniform float winter;
  out float bare;out vec3 leaf;
  void main(){vec3 p=pos;bare=0.;leaf=uv;if(uv.z>117.5&&uv.z<117.7)leaf=vec3(floor(uv.y/4096.)/4095.,mod(uv.y,4096.)/4095.,116.);
  if(tree.w>1.5){
   float a=tint.w;
   vec2 xz=mat2(cos(a),sin(a),-sin(a),cos(a))*pos.xz;
   p=tree.xyz+tree.w*vec3(xz.x,pos.y,xz.y);
   if(winter>.5&&uv.z>34.&&uv.z<36.&&paint.b<paint.g*.5)bare=1.;
  }
  vec3 v=p-vec3(origin.x,box.y,origin.y);
  gl_Position=vec4((v.xz-v.y*slope)/box.x,-v.y/box.z,1.);}`,
  `#version 300 es
  precision highp float;
  in float bare;in vec3 leaf;uniform highp sampler2DArray art;
  // Bare twigs let most of the sun through.
  void main(){if(leaf.z>115.5&&leaf.z<116.5&&texture(art,vec3(leaf.xy,112.)).a<.46)discard;if(bare>.5&&fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9898,78.233)))*43758.5453)>.2)discard;}`);
  sunMap={fb,shader,depth,x:Infinity,z:Infinity}
 }
 const s=sunMap;
 if(Math.hypot(cam[0]-s.x,cam[2]-s.z)<60&&s.first===parts[0]&&s.minute===clockMinute)return;
 s.minute=clockMinute;s.x=cam[0];s.z=cam[2];s.first=parts[0];
 gl.bindFramebuffer(gl.FRAMEBUFFER,s.fb);gl.viewport(0,0,2048,2048);
 gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(s.shader);
 gl.uniform2fv(worldLocation(s.shader,'slope'),campusSky.slope);
 gl.uniform1f(worldLocation(s.shader,'winter'),season===3?1:0);
 gl.uniform2f(worldLocation(s.shader,'origin'),s.x,s.z);gl.uniform3f(worldLocation(s.shader,'box'),172,30,240);
 const reaches=q=>shadowReaches(q,s.x,s.z,173,campusSky.slope);s.fresh=true;
 for(const m of parts)if(Math.hypot(m.x-s.x,m.z-s.z)<500)drawCampusRanges(m,null,reaches);
 if(graphicsMode!==0)drawGrove(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)
}
// How much stands above each spot, seen from straight up. The surface shader darkens
// corners, arcades and the ground beside walls from it. Drawn again every 30 metres.
let skyMap=null;
function skyShade(w,h){
 if(!sunMap||skyMap===false||graphicsMode===0)return;
 if(!skyMap){
  const depth=gl.createTexture(),fb=gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D,depth);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  const valid=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(!valid){skyMap=false;return}
  skyMap={fb,x:Infinity,z:Infinity}
 }
 const s=skyMap,away=Math.hypot(cam[0]-s.x,cam[2]-s.z);if(away<30&&s.first===parts[0])return;
 // Both maps often come due together. Leave this one for the next frame, so neither is felt.
 const waits=sunMap.fresh;sunMap.fresh=false;if(waits&&away<40&&s.first===parts[0])return;
 s.x=cam[0];s.z=cam[2];s.first=parts[0];const at=n=>worldLocation(sunMap.shader,n);
 gl.bindFramebuffer(gl.FRAMEBUFFER,s.fb);gl.viewport(0,0,2048,2048);
 gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(sunMap.shader);
 gl.uniform2f(at('slope'),0,0);gl.uniform1f(at('winter'),0);gl.uniform2f(at('origin'),s.x,s.z);gl.uniform3f(at('box'),100,30,240);
 const flat=[0,0],reaches=q=>shadowReaches(q,s.x,s.z,101,flat);
 for(const m of parts)if(Math.hypot(m.x-s.x,m.z-s.z)<330)drawCampusRanges(m,null,reaches);
 if(season!==3)drawGrove(true,150);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)
}
// People, cars and doors cast their own sharper shadows close to the camera. This
// small map is drawn again every frame.
let moveMap=null;
const moveReach=27;
function movingShadows(w,h){
 if(!sunMap||graphicsMode===0||weather===2||campusSky.strength===0||moveMap===false||mode===2&&player.h>45){if(moveMap)moveMap.on=false;return}
 if(!moveMap){
  const depth=gl.createTexture(),fb=gl.createFramebuffer();
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,depth);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,1024,1024);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  const valid=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  if(!valid){moveMap=false;return}
  moveMap={fb,on:true}
 }
 // Snap to whole texels so shadow edges hold still while the camera moves.
 const m=moveMap,cell=2*moveReach/1024,l=Math.hypot(dir[0],dir[2])||1,snap=v=>Math.round(v/cell)*cell;
 m.x=snap(cam[0]+dir[0]/l*moveReach*.72);m.z=snap(cam[2]+dir[2]/l*moveReach*.72);m.y=Math.round(cam[1]);m.on=true;
 gl.bindFramebuffer(gl.FRAMEBUFFER,m.fb);gl.viewport(0,0,1024,1024);
 gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(sunMap.shader);
 const at=n=>worldLocation(sunMap.shader,n);
 gl.uniform2fv(at('slope'),campusSky.slope);gl.uniform2f(at('origin'),m.x,m.z);gl.uniform3f(at('box'),moveReach,m.y,60);
 draw(dyn);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)
}
// Particles live entirely on the graphics card. Each one works out where it is
// from its own number and the clock, so nothing is sent or stored per frame.
// Kinds: 0 raindrops, 1 splashes on the ground, 2 snowflakes, 3 drifting leaves.
let particleProgram=null;
const particleVertex=()=>`#version 300 es
precision highp float;
uniform vec3 dir,side,up,cam;
uniform vec4 lanterns[4];
uniform float t,kind,night,shown,level,season;
uniform vec2 screen,fall;
out vec2 at;out vec4 tint;
float rand(float n){return fract(sin(n)*43758.54);}
void main(){
 float i=float(gl_VertexID/6),age=0.;int k=gl_VertexID%6;
 vec2 c=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.);at=c;
 vec3 seed=vec3(rand(i+.13),rand(i+.51),rand(i+.94)),v,world,axis,wide;float box=kind>2.5?30.:kind>1.5?18.:kind>.5?15.:20.;
 if(kind<.5||kind>1.5){
  vec3 wind=kind<.5?vec3(.85,-10.5,.32):kind<2.5?vec3(.55,-1.05-.6*seed.y,.22):vec3(1.1,-.62-.3*seed.x,.5);
  v=mod(seed*box+wind*t-cam+box*.5,box)-box*.5;
 }
 if(kind<.5){
  // A streak along the path of the drop, always turned to face the camera.
  axis=normalize(vec3(.085,-1.05,.032));wide=normalize(cross(axis,normalize(v)));
  float near=length(v);v+=axis*c.y*(.10+.13*seed.z)+wide*c.x*max(.0032,near*.0011);
  tint=vec4(.82,.89,1.,.46*(1.-smoothstep(4.,10.,near))*smoothstep(1.,2.6,near));
 }else if(kind<1.5){
  float turn=t*(1.5+seed.z)+seed.x*9.,cycle=floor(turn);age=fract(turn);
  vec2 where=vec2(rand(i*1.7+cycle*.37),rand(i*2.3+cycle*.61))*box;
  vec2 xz=mod(where-cam.xz+box*.5,box)-box*.5;
  v=vec3(xz.x,level+dot(xz,fall)-cam.y+.03,xz.y);
  float grow=age*4.;bool drop=seed.y>.45;
  // Most splashes are a flat ring. The rest throw a droplet straight up.
  if(drop)v+=vec3(c.x,0.,c.y)*(.015+.085*min(1.,grow*.5));
  else v+=(side*c.x+vec3(0.,1.,0.)*c.y)*.011+vec3((seed.x-.5)*.16*grow,.30*grow-.24*grow*grow,(seed.z-.5)*.16*grow);
  tint=vec4(.80,.88,1.,(drop?.55:.75)*max(0.,1.-grow*(drop?.5:.8))*(1.-smoothstep(4.,7.4,length(xz))));
  if(!drop)at*=.6;else at*=2.;
 }else if(kind<2.5){
  v.xz+=.32*vec2(sin(t*.9+i),cos(t*.7+i*1.3));
  float near=length(v);v+=(side*c.x+up*c.y)*(.013+.015*seed.z)*(1.+.07*near);
  tint=vec4(.96,.98,1.,.9*(1.-smoothstep(6.,9.,near))*smoothstep(.8,1.8,near));
 }else{
  // Leaves stay within a few metres of the ground, where trees drop them.
  v.y=level+dot(v.xz,fall)-cam.y+mod(seed.y*6.5-t*(.62+.3*seed.x),6.5);
  float sway=t*1.7+i*2.4,flip=t*(1.6+1.7*seed.y)+i;
  v.xz+=.8*vec2(sin(sway),cos(sway*.8));v.y+=.22*sin(sway*1.9);
  axis=normalize(vec3(cos(i+t*.6),.5*sin(flip),sin(i+t*.6)));wide=normalize(cross(axis,vec3(sin(flip),cos(flip),.3)));
  // A whole leaf shows or hides at once, judged at its middle.
  bool sunk=cam.y+v.y<level+dot(v.xz,fall)+.05;
  float near=length(v);v+=(axis*c.y*.075+wide*c.x*.046)*(.8+.5*seed.z);
  float pick=rand(i*7.7);
  if(season<.5)tint=vec4(mix(vec3(.97,.72,.80),vec3(.98,.95,.94),step(.5,pick)),(1.-smoothstep(11.,16.,near))*smoothstep(.6,1.4,near));else
  tint=vec4(pick<.4?vec3(.80,.44,.10):pick<.7?vec3(.86,.64,.17):pick<.88?vec3(.64,.22,.09):vec3(.45,.48,.16),(1.-smoothstep(11.,16.,near))*smoothstep(.6,1.4,near));
  if(sunk)tint.a=0.;
 }
 world=cam+v;
 float lamp=0.;for(int k=0;k<4;k++){vec3 d=world-lanterns[k].xyz;lamp+=lanterns[k].w/(1.+.32*dot(d,d));}
 tint.rgb*=mix(1.,kind>2.5?.16:.38,night)+lamp*vec3(2.4,1.8,1.05);
 if(i>=shown)tint.a=0.;
 float d=dot(dir,v);
 gl_Position=tint.a>.004?vec4(dot(side,v)*screen.x,dot(up,v)*screen.y,${clipRange?nearEdge:'(log2(1.+max(0.,d))/6.-1.)*d'},d):vec4(2.,2.,2.,1.);
}`;
const particleFragment=`#version 300 es
precision highp float;
uniform float kind;
in vec2 at;in vec4 tint;out vec4 color;
void main(){
 float a=tint.a,r=length(at);
 if(kind<.5)a*=(1.-abs(at.x))*(1.-at.y*at.y*.8);
 else if(kind<1.5)a*=r>.62&&r<2.1?smoothstep(.95,1.5,r)*smoothstep(2.05,1.75,r):r<.62?1.-r*1.6:0.;
 else if(kind<2.5)a*=1.-smoothstep(.25,1.,r);
 else{
  // Leaf outline with a darker rib.
  float w=(1.-at.y*at.y)*(.75+.25*sin(at.y*9.));
  if(abs(at.x)>w)discard;
  color=vec4(tint.rgb*(.82+.22*at.x)*(abs(at.x)<.07?.7:1.),a);return;
 }
 color=vec4(tint.rgb,a);
}`;
function rain(){
 if(inBass||mode!==2&&!player.rooftop&&hallAt(player.x,player.z))return;
 if(!started||mode===2||campusActive&&(navePass(player.x,player.z)>0||beineckePass(player.x,player.z)>0))return;
 const rich=richLight(),kinds=weather===2?snowfall?[[2,rich?5200:2600]]:[[0,rich?7200:3600],[1,rich?800:0]]:weather<1&&rich&&!(season%2)?[[3,season?430:220]]:[];
 if(!kinds.length)return;
 if(!particleProgram)particleProgram=program(particleVertex(),particleFragment);
 const u=k=>worldLocation(particleProgram,k),x=player.x,z=player.z,y=floorUnder(player);
 gl.useProgram(particleProgram);
 for(const [k,v] of Object.entries({side,up,dir,cam}))gl.uniform3fv(u(k),v);
 gl.uniform1f(u('t'),time%4096);gl.uniform2f(u('screen'),1/(aspect*fov),1/fov);gl.uniform1f(u('night'),campusSky.night);gl.uniform1f(u('season'),season);
 gl.uniform4fv(u('lanterns[0]'),lampData);
 // Splashes lie on the slope of the ground around the player.
 const fx=clamp((ground(x+3,z)-ground(x-3,z))/6,-.4,.4),fz=clamp((ground(x,z+3)-ground(x,z-3))/6,-.4,.4);
 gl.uniform2f(u('fall'),fx,fz);gl.uniform1f(u('level'),y+(cam[0]-x)*fx+(cam[2]-z)*fz);
 gl.bindVertexArray(null);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);
 for(const [kind,n] of kinds)if(n){
  gl.uniform1f(u('kind'),kind);gl.uniform1f(u('shown'),n);gl.drawArrays(gl.TRIANGLES,0,n*6);
  frameMetrics.calls++;frameMetrics.triangles+=2*n
 }
 gl.depthMask(true);gl.disable(gl.BLEND)
}

// Fixed New Haven coordinates. Never ask for the visitor's position.
let weatherBusy=false,weatherStamp=0,snowfall=false,weatherFog=false;
let liveWeather=[0,false,false];
function applyWeather(){[weather,snowfall,weatherFog]=lightPick<0?liveWeather:[0,false,false]}
function newHavenConditions(code){
 if([71,73,75,77,85,86].includes(code))return [2,'Snow',true];
 if(code>=95)return [2,'Thunderstorms'];
 if(code>=51)return [2,code<60?'Drizzle':'Rain'];
 if(code>=45)return [1,'Fog'];
 return [[0,.3,.65,1][code]??1,['Clear','Mostly clear','Partly cloudy','Overcast'][code]||'Cloudy'];
}
function weatherLabel(label){
 $('weatherText').textContent=label;$('weather').title=label+' · Refresh New Haven weather (R)';
 weatherSummary=label;syncClock();$('localSky').textContent=campusSky.label+' ET · '+label
}
async function refreshSky(manual=false){
 if(weatherBusy)return;
 weatherBusy=true;
 try{
  const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude=41.31&longitude=-72.93&current=temperature_2m,weather_code,snow_depth&hourly=precipitation&past_hours=2&forecast_hours=1&temperature_unit=fahrenheit',{cache:'no-store',signal:AbortSignal.timeout(9000)});
  if(!response.ok)throw Error();
  const report=await response.json(),c=report.current;
  if(!Number.isFinite(c.weather_code)||!Number.isFinite(c.temperature_2m)||!(Math.abs(Date.now()-Date.parse(c.time+'Z'))<5400000))throw Error();
  const [sky,name,snow]=newHavenConditions(c.weather_code);
  liveWeather=[sky,!!snow,name==='Fog'];applyWeather();
  // Rain in the last two hours leaves the streets wet on arrival.
  snowDepth=Math.max(0,+c.snow_depth||0);if(!weatherStamp&&!snow&&lightPick<0&&(sky===2||report.hourly?.precipitation?.some(v=>v>.2)))damp=.85;
  weatherStamp=Date.now();
  const label=name+' · '+Math.round(c.temperature_2m)+'°F';
  weatherLabel(label);if(manual)toast('New Haven · '+label)
 }catch{
  if(!weatherStamp||Date.now()-weatherStamp>3600000){liveWeather=[0,false,false];applyWeather();weatherLabel('Offline · Clear')}
  else if(!$('weatherText').textContent.includes('Cached'))weatherLabel('Cached · '+$('weatherText').textContent);
  if(manual)toast('Weather unavailable · '+$('weatherText').textContent)
 }finally{weatherBusy=false}
}
