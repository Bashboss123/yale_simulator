// Local sun projection. Cache the static depth field between city blocks.
let sunMap=null,weather=0,rainProgram;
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
  layout(location=3) in vec4 tree;
  layout(location=4) in vec4 tint;
  uniform vec2 origin,slope;uniform vec3 box;
  void main(){vec3 p=pos;
  if(tree.w>1.5){
   float a=tint.w;
   vec2 xz=mat2(cos(a),sin(a),-sin(a),cos(a))*pos.xz;
   p=tree.xyz+tree.w*vec3(xz.x,pos.y,xz.y);
  }
  vec3 v=p-vec3(origin.x,box.y,origin.y);
  gl_Position=vec4((v.xz-v.y*slope)/box.x,-v.y/box.z,1.);}`,
  `#version 300 es
  precision highp float;
  void main(){}`);
  sunMap={fb,shader,depth,x:Infinity,z:Infinity}
 }
 const s=sunMap;
 if(Math.hypot(cam[0]-s.x,cam[2]-s.z)<60&&s.first===parts[0]&&s.minute===clockMinute)return;
 s.minute=clockMinute;s.x=cam[0];s.z=cam[2];s.first=parts[0];
 gl.bindFramebuffer(gl.FRAMEBUFFER,s.fb);gl.viewport(0,0,2048,2048);
 gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(s.shader);
 gl.uniform2fv(gl.getUniformLocation(s.shader,'slope'),campusSky.slope);
 gl.uniform2f(gl.getUniformLocation(s.shader,'origin'),s.x,s.z);gl.uniform3f(gl.getUniformLocation(s.shader,'box'),172,30,240);
 for(const m of parts)if(Math.hypot(m.x-s.x,m.z-s.z)<500)draw(m);
 if(graphicsMode!==0)drawGrove(true);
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
 const at=n=>gl.getUniformLocation(sunMap.shader,n);
 gl.uniform2fv(at('slope'),campusSky.slope);gl.uniform2f(at('origin'),m.x,m.z);gl.uniform3f(at('box'),moveReach,m.y,60);
 draw(dyn);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)
}
function rain(){
 if(inBass||mode!==2&&!player.rooftop&&hallAt(player.x,player.z))return;
 if(weather!==2||!started||mode===2||campusActive&&(navePass(player.x,player.z)>0||beineckePass(player.x,player.z)>0))return;
 if(!rainProgram)rainProgram=program(`#version 300 es
 precision highp float;
 uniform vec3 dir,side,up,cam;
 uniform float t,snow;
 uniform vec2 screen;
 out float alpha;
 float rand(float n){return fract(sin(n)*43758.54);}
 void main(){
 float i=float(gl_VertexID/2),endpt=float(gl_VertexID%2);
 vec3 v=mod(vec3(rand(i+.13),rand(i+.51),rand(i+.94))*20.+mix(vec3(.85,-10.,.32),vec3(.55,-1.48,.22),snow)*t-cam+10.,20.)-10.;
 alpha=.32*(1.-smoothstep(3.,10.,length(v)))*(.35+.65*endpt);
 v.x+=snow*.24*sin(t+i);
 v+=mix(vec3(.022,-.27,.009),vec3(.01,-.032,.01),snow)*endpt;
 alpha*=1.+snow*2.;
 float d=dot(dir,v);
 gl_Position=vec4(dot(side,v)*screen.x,dot(up,v)*screen.y,(log2(1.+max(0.,d))/6.-1.)*d,d);
 }`,`#version 300 es
 precision highp float;
 in float alpha;out vec4 color;
 void main(){color=vec4(.82,.9,1.,alpha);}`);
 gl.useProgram(rainProgram);const u=k=>gl.getUniformLocation(rainProgram,k);
 for(const [k,v] of Object.entries({side,up,dir,cam}))gl.uniform3fv(u(k),v);
 gl.uniform1f(u('snow'),+snowfall);gl.uniform1f(u('t'),time);gl.uniform2f(u('screen'),1/(aspect*fov),1/fov);
 gl.bindVertexArray(null);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 gl.depthMask(false);gl.drawArrays(gl.LINES,0,8400);gl.depthMask(true);gl.disable(gl.BLEND)
}

// Fixed New Haven coordinates. Never ask for the visitor's position.
let weatherBusy=false,weatherStamp=0,snowfall=false,weatherFog=false;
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
  const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude=41.31&longitude=-72.93&current=temperature_2m,weather_code&temperature_unit=fahrenheit',{cache:'no-store',signal:AbortSignal.timeout(9000)});
  if(!response.ok)throw Error();
  const c=(await response.json()).current;
  if(!Number.isFinite(c.weather_code)||!Number.isFinite(c.temperature_2m)||!(Math.abs(Date.now()-Date.parse(c.time+'Z'))<5400000))throw Error();
  const [sky,name,snow]=newHavenConditions(c.weather_code);
  weather=sky;snowfall=!!snow;weatherFog=name==='Fog';weatherStamp=Date.now();
  const label=name+' · '+Math.round(c.temperature_2m)+'°F';
  weatherLabel(label);if(manual)toast('New Haven · '+label)
 }catch{
  if(!weatherStamp||Date.now()-weatherStamp>3600000){weather=0;weatherFog=snowfall=false;weatherLabel('Offline · Clear')}
  else if(!$('weatherText').textContent.includes('Cached'))weatherLabel('Cached · '+$('weatherText').textContent);
  if(manual)toast('Weather unavailable · '+$('weatherText').textContent)
 }finally{weatherBusy=false}
}
