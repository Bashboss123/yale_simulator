// Light after dark. Every lamppost, doorway and shop front around the viewer goes into one
// small map of the ground: how bright, which way the light comes from and how high up it
// hangs. The shader looks it up once, so fifty lamps cost no more than one. Headlights
// move, so the nearest few are sent separately.
const glowCells=256,glowReach=320,glowPixels=new Uint8Array(glowCells*glowCells*4),beamData=new Float32Array(24),beamAim=new Float32Array(12);
let glowMap=null,beamCount=0;
function glowSources(x,z){
 const out=[],half=glowReach/2+16;
 for(let i=Math.floor((x-half)/8);i<=Math.floor((x+half)/8);i++)for(let j=Math.floor((z-half)/8);j<=Math.floor((z+half)/8);j++)
  for(const o of obstacleCells.get(i*65536+j)||[])if(o.kind==='lamp'&&!o.broken)out.push([o.x,ground(o.x,o.z)+o.h-.76,o.z,1]);
 for(const o of wallLamps)if(Math.abs(o.x-x)<half&&Math.abs(o.z-z)<half)out.push([o.x,o.y,o.z,.8]);
 for(const d of entrances)if(Math.abs(d.x-x)<half&&Math.abs(d.z-z)<half)out.push([d.x,ground(d.x,d.z)+3,d.z,.34]);
 for(const {eye:e,target:t} of shopStops){
  // A shop window shines onto the sidewalk in front of it.
  const X=t[0]+.35*(e[0]-t[0]),Z=t[1]+.35*(e[1]-t[1]);
  if(Math.abs(X-x)<half&&Math.abs(Z-z)<half)out.push([X,ground(X,Z)+2.4,Z,.27])
 }
 return out
}
function fillGlow(list,x,z,y){
 const n=glowCells,cell=glowReach/n,sum=new Float32Array(n*n*4),reach=Math.ceil(15/cell);
 for(const [X,Y,Z,w] of list){
  const u=(X-x)/cell+n/2-.5,v=(Z-z)/cell+n/2-.5;
  for(let j=Math.max(0,Math.ceil(v-reach));j<=Math.min(n-1,v+reach);j++)for(let i=Math.max(0,Math.ceil(u-reach));i<=Math.min(n-1,u+reach);i++){
   const a=(X-(x+(i+.5-n/2)*cell)),b=(Z-(z+(j+.5-n/2)*cell)),r=a*a+b*b;if(r>225)continue;
   const g=w*(1-r/225)**1.5/(1+.055*(r+4)),l=Math.sqrt(r+3),k=(j*n+i)*4;
   sum[k]+=g;sum[k+1]+=g*a/l;sum[k+2]+=g*b/l;sum[k+3]+=g*Y
  }
 }
 for(let k=0;k<sum.length;k+=4){
  const g=sum[k];if(!g){glowPixels[k]=0;glowPixels[k+1]=glowPixels[k+2]=glowPixels[k+3]=128;continue}
  glowPixels[k]=Math.min(255,g*255);glowPixels[k+1]=128+127*sum[k+1]/g;glowPixels[k+2]=128+127*sum[k+2]/g;glowPixels[k+3]=clamp((sum[k+3]/g-y)*2+128,0,255)
 }
}
function lightTheNight(u,indoors){
 gl.uniform1i(u('glowField'),14);
 const on=campusSky.night>.02&&!indoors&&campusActive;
 if(!on){gl.uniform4f(u('glowSpot'),0,0,0,0);gl.uniform1i(u('beamCount'),0);if(!glowMap)blankGlow();return}
 if(!glowMap)blankGlow();
 const g=glowMap;
 if(!(Math.hypot(cam[0]-g.x,cam[2]-g.z)<38)||g.fallen!==wreckage.length||g.first!==parts[0]){
  g.x=Math.round(cam[0]);g.z=Math.round(cam[2]);g.y=Math.round(ground(g.x,g.z));g.fallen=wreckage.length;g.first=parts[0];
  fillGlow(glowSources(g.x,g.z),g.x,g.z,g.y);
  gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,g.image);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,glowCells,glowCells,gl.RGBA,gl.UNSIGNED_BYTE,glowPixels);gl.activeTexture(gl.TEXTURE1)
 }
 gl.uniform4f(u('glowSpot'),g.x,g.z,g.y,1);
 gatherBeams();gl.uniform1i(u('beamCount'),beamCount);gl.uniform4fv(u('beams[0]'),beamData);gl.uniform2fv(u('beamAim[0]'),beamAim)
}
function blankGlow(){
 glowMap={image:gl.createTexture(),x:1e9,z:1e9,y:0};
 gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_2D,glowMap.image);
 for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,glowCells,glowCells,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.activeTexture(gl.TEXTURE1)
}
// Headlights of the six closest vehicles that could light something in view. A parked car is dark.
function gatherBeams(){
 beamCount=0;const near=[];
 const add=(c,power,nose)=>{
  const x=c.x+nose*Math.sin(c.a),z=c.z-nose*Math.cos(c.a),dx=x-cam[0],dz=z-cam[2],d=Math.hypot(dx,dz);
  if(d<95&&(d<34||dx*dir[0]+dz*dir[2]>-8))near.push([d,x,z,c.a,power*(1-easeAt(d,60,95))])
 };
 if(driving&&lampsLeft(driving))add({x:driving.x,z:driving.z,a:driving.a},lampsLeft(driving),driving.motor?.8:2.1);
 for(const group of [fleet,riders,patrols(),shuttleBuses])for(const c of group)if(c!==driving&&!c.parked&&!c.wreck&&lampsLeft(c))add(c,.85*lampsLeft(c),c.motor?.8:c.next?4.3:2.1);
 if(scoot)add(player,.4,.5);
 near.sort((a,b)=>a[0]-b[0]);
 for(const [,x,z,a,power] of near.slice(0,6)){
  beamData.set([x,ground(x,z)+.7,z,power],beamCount*4);beamAim.set([Math.sin(a),-Math.cos(a)],beamCount*2);beamCount++
 }
}
// Shader side: added to the surface color before haze.
const nightUniforms=`
uniform sampler2D glowField;uniform vec4 glowSpot;
uniform vec4 beams[6];uniform vec2 beamAim[6];uniform int beamCount;
vec2 nightGlow(vec3 at,vec3 n){
 vec2 uv=(at.xz-glowSpot.xy)/${glowReach}.+.5,rim=abs(uv-.5);
 if(glowSpot.w<.5||max(rim.x,rim.y)>.496)return vec2(0.);
 vec4 g=texture(glowField,uv);if(g.r<.004)return vec2(0.);
 float over=at.y-(glowSpot.z+(g.a*255.-128.)*.5);
 vec2 way=(g.gb*255.-128.)/127.;
 float facing=.24+.76*max(0.,.72*max(0.,n.y)+1.05*dot(n.xz,way));
 return vec2((1.-exp(-1.35*g.r))*facing*(1.-smoothstep(-.4,5.,over))*(1.-smoothstep(.40,.496,max(rim.x,rim.y))),0.);
}
vec3 headlights(vec3 at,vec3 n){
 vec3 sum=vec3(0.);
 for(int i=0;i<beamCount;i++){
  vec3 v=at-beams[i].xyz;float ahead=dot(v.xz,beamAim[i]);
  if(ahead<-7.5||ahead>36.||abs(v.y)>5.)continue;
  float across=abs(v.x*beamAim[i].y-v.z*beamAim[i].x);
  // A dipped beam: two pools that merge, a sharp top edge, and a fade with distance.
  float half_=1.05+.32*max(0.,ahead),cone=1.-smoothstep(half_*.45,half_,across);
  float reach=smoothstep(-.2,1.2,ahead)*exp(-.075*max(0.,ahead))*(1.-smoothstep(26.,36.,ahead));
  float low=1.-smoothstep(.15+.012*ahead,.75+.05*ahead,v.y);
  float facing=.42*max(0.,n.y)+.95*max(0.,-dot(n.xz,beamAim[i]));
  sum+=vec3(1.,.93,.80)*beams[i].w*cone*reach*low*facing*1.5;
  // Tail lamps leave a little red on the road.
  float back=-ahead-4.2;if(back>0.&&v.y<1.)sum+=vec3(.34,.016,.01)*beams[i].w*smoothstep(0.,.7,back)*exp(-1.5*back)*(1.-smoothstep(.3,1.7,across))*max(0.,n.y);
 }
 return sum;
}
`;
