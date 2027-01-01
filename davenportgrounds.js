// OSM court boundaries 215319835/837. Upper park loop 139753875/887,
// lower fork 215319824/826, garden spur 981830407. The York and rear
// approaches meet the door axes. All numbers here are local metres.
const dcOrigin=campusXY(-96,-87.45),dcC=Math.cos(.5),dcS=Math.sin(.5);
const dcLocal=(x,z)=>[(x-dcOrigin[0])*dcC+(z-dcOrigin[1])*dcS,(z-dcOrigin[1])*dcC-(x-dcOrigin[0])*dcS];
const dcWorld=(u,v)=>[dcOrigin[0]+dcC*u-dcS*v,dcOrigin[1]+dcS*u+dcC*v];
const dcLawns=[
 [[-15.9,-15.1],[-11.4,-15.2],[-11.5,22.4],[-18.8,22.4],[-18.8,21.8],[-73.8,21.9],[-73.8,17],[-75.3,17],[-75.2,-13.3],[-61,-13.4],[-61,-11.6],[-46.3,-11.6],[-46.4,-13.7],[-15.9,-13.5]],
 [[-87.1,7],[-86.8,-23.7],[-124.3,-23.7],[-124.3,-16.6],[-121.1,-16.6],[-122.5,7.9],[-114.3,7.9],[-114.3,5.8],[-94.6,5.8],[-94.6,7]]
];
const dcWalks=[
 [3.3,[[-16.6,18.6],[-16.6,22.4]]],[3.3,[[-47.3,19.55],[-47.3,22.2]]],
 [3,[[-50.6,19.8],[-50.1,-10.4],[-26.4,-9.7],[-21.5,-6.4],[-19,-3.7],[-16.5,.1],[-15.8,3.4],[-16.3,6.5],[-17.3,8.9],[-18.5,11.2],[-22.3,16.6],[-25.8,19.3],[-50.6,19.8],[-66.1,19.3],[-69.6,14.8],[-72.5,8.4],[-72.4,3.5],[-70.6,-1.7],[-66.4,-7.2],[-61.9,-10],[-57.1,-10.3],[-50.1,-10.4]]],
 [2.6,[[-25.8,19.3],[-15.8,18.9],[-15.8,3.4],[-15.3,-10.4],[-26.4,-9.7]]],
 [1.83,[[-66.1,19.3],[-73.8,19.8]]],[1.91,[[-61.9,-10],[-77.6,-10.2]]],
 [2.1,[[-15.3,-10.4],[-13.7,-13.2],[-13.6,-16]]],[1.9,[[-48.25,-10.4],[-48.25,-12.2]]],[1.9,[[-57.65,-10.4],[-57.65,-12.2]]],[3.1,[[-15.8,3.4],[-11.3,3.5]]],[3.8,[[-72.4,3.5],[-78.1,3.3]]],
 [2.32,[[-86.9,3.1],[-92.1,-1.4],[-101.5,-10.8],[-112.5,-21.7]]],
 [2.24,[[-86.9,-21.8],[-92.7,-21.5],[-112.5,-21.7],[-124.3,-21.2]]],
 [1.88,[[-92.1,-1.4],[-92.7,-21.5]]],
 [1.28,[[-113.6,-1.5],[-113.2,-.2],[-112.3,.2],[-109.8,-.7],[-107.4,-2.2],[-104.8,-4.8],[-102.5,-9.5],[-101.5,-10.8]]]
];
function davenportClear(x,z){
 if(!campusActive||Math.abs(x-dcOrigin[0]+61)>69||Math.abs(z-dcOrigin[1]+28)>58)return false;
 const p=dcLocal(x,z);return dcLawns.some(poly=>inside(p,poly))
}
function davenportPlan(c,mask){
 c.save();
 if(!mask){c.translate(-96,-87.45);c.rotate(.5)}
 for(const poly of dcLawns){
  c.beginPath();path(c,poly);c.closePath();c.fillStyle=mask?'#00ff00':'#819957';c.fill()
 }
 c.lineJoin='round';c.lineCap='round';
 for(const border of [true,false]){
  c.strokeStyle=mask?(border?'#0000ff':'#ff0000'):(border?'#716660':'#b8a899');
  for(const [w,pts] of dcWalks){c.beginPath();path(c,pts);c.lineWidth=w+(border?.24:0);c.stroke()}
 }
 c.restore()
}
function davenportMask(){
 const c=canvas(512).getContext('2d');
 c.fillStyle='black';c.fillRect(0,0,512,512);c.scale(4,4);c.translate(128,64);
 davenportPlan(c,true);
 return c.getImageData(0,0,512,512).data
}
const davenportShader=`
 if(survey.z>.5 && p.x< -90. && p.x> -224. && p.y< -59. && p.y> -176.){
  vec2 dc=p+vec2(96.,87.45);
  vec2 dq=vec2(dot(dc,vec2(.87758256,.47942554)),dot(dc,vec2(-.47942554,.87758256)));
  vec3 dm=texture(art,vec3(dq/128.+vec2(1.,.5),43.)).rgb;
  vec2 slab=dq/vec2(.94,.56);
  slab.x+=.5*mod(floor(slab.y),2.);
  float joint=min(abs(fract(slab.x+.5)-.5),abs(fract(slab.y+.5)-.5));
  float aa=clamp(length(fwidth(p)),.002,.45);
  float variation=fract(sin(dot(floor(slab),vec2(21.21,45.52)))*3452.17);
  vec3 flag=vec3(.68,.63,.56)*(.9+.16*variation+.25*(grain.r-.5));
  flag*=1.-.27*(1.-smoothstep(.004,.019+aa*.4,joint))*(.04/(aa+.04));
  vec3 turf=vec3(.457,.57,.255)*(.51+grain.r*.96+.26*(texture(art,vec3(p*2.,14.)).r-.5));
  float ambient=clamp(dot(base,vec3(.5)),.67,1.);
  soil=mix(soil,(turf*dm.g+flag*dm.r+vec3(.365,.303,.241)*dm.b)*ambient, smoothstep(.1,.9,dm.g+dm.r+dm.b));
 }
`;
// Lower courtyard furniture is documented at davenport.yale.edu. Two seats
// follow OSM nodes 9080799971/72. Furniture finishes and exact siting estimated.
const dcSeats=[[-109.6,-11.7],[-109.5,-6.6]];
function davenportGrounds(){
 if(!campusActive)return;
 group(...dcWorld(-105,-10));
 for(const [x,z,h] of streetTrees){
  if(!davenportClear(x,z))continue;
  const [u,v]=dcLocal(x,z);
  // The view from the lawn to the gate and tower is open in photographs.
  if(u>-45&&Math.abs(v-3.6)<7)continue;
  if(dcSeats.some(([a,b])=>Math.hypot(a-u,b-v)<1.45))continue;
  if(dcWalks.some(([w,p])=>p.slice(1).some(([i,j],k)=>{
   const [a,b]=p[k],m=i-a,n=j-b,t=clamp(((u-a)*m+(v-b)*n)/(m*m+n*n),0,1);
   return Math.hypot(u-a-m*t,v-b-n*t)<w/2+.61
  })))continue;
  if(!heightAt(x,z)&&!onSteps(x,z))trees.push([x,z,h])
 }
 const oak=[.565,.336,.174],iron=[.12,.163,.145],flax=[.905,.799,.598],navy=[.122,.265,.385];
 const at=(u,v)=>ground(...dcWorld(u,v)),pt=(u,v,h)=>point(dcWorld(u,v),h);
 const box=(u,v,h,l,w,t,c)=>cube(...pt(u,v,h),l,w,t,13,c,.5);
 for(const [u,v] of dcSeats){
  const b=at(u,v);prop(...dcWorld(u,v),-dcS,dcC,1.93,.51,.489,true);const start=batch.length;
  for(const k of [-1,1]){
   box(u,v+k*.76,b-.13,.43,.076,.57,iron);
   box(u-.218,v+k*.76,b+.37,.078,.072,.56,iron);
   box(u,v+k*.76,b+.645,.485,.072,.059,iron)
  }
  for(let i=0;i<5;i++)box(u-.2+i*.105,v,b+.431,.086,1.93,.058,oak);
  for(let i=0;i<4;i++)box(u-.165,v,b+.549+i*.111,.061,1.93,.091,oak);
  registerBench(start)
 }
 prop(...dcWorld(-114.7,-8.9),dcC,dcS,2.42,1.97,.823);
 const a=-114.7,b=-8.9,y=at(a,b);
 for(let i=-3;i<=3;i++)box(a,b+.118*i,y+.755,2.38,.107,.068,shade(oak,1+i*.034));
 for(const k of [-1,1]){
  box(a+.823*k,b,y+.319,.114,2.03,.092,iron);
  box(a+.823*k,b,y-.135,.117,.635,.9,iron);
  for(const s of [-1,1]){
   box(a,b+k*.859+s*.083,y+.413,2.38,.149,.058,oak);
   box(a+.823*k,b+s*.859,y-.116,.104,.105,.455,iron)
  }
 }
 for(const [u,v] of [[-117.4,-3.86],[-115.9,-14.13]]){
  const h=at(u,v);
  for(const k of [-1,1]){
   box(u+k*2.12,v,h-.16,.138,.14,1.9,oak);
   box(u+k*2.12,v,h+1.74,.168,.174,.06,iron)
  }
  const q=(t,s)=>pt(u+2.12*t,v+s*.56*Math.min(1,(1-Math.abs(t))*3),h+.44+1.018*t*t+.152*s*s*(1-t*t));
  for(let i=0;i<18;i++)for(let j=0;j<8;j++){
   const l=i/9-1,r=(i+1)/9-1,m=j/4-1,n=(j+1)/4-1;
   quad(q(l,m),q(r,m),q(r,n),q(l,n),13,shade(j%3?navy:flax,.83+.17*Math.cos(i*.49)))
  }
 }
}
function davenportObstacle(x,z){
 if(!campusActive||Math.abs(x-dcOrigin[0]+93)>19||Math.abs(z-dcOrigin[1]+60)>19)return false;
 const [u,v]=dcLocal(x,z);
 if(Math.abs(u+114.7)<1.27&&Math.abs(v+8.9)<1.09)return true;
 if(dcSeats.some(([a,b])=>Math.abs(u-a)<.34&&Math.abs(v-b)<1.03))return true;
 return [[-117.4,-3.86],[-115.9,-14.13]].some(([a,b])=>Math.abs(u-a)<2.24&&Math.abs(v-b)<.65)
}
