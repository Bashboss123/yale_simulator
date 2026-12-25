// The player, other players and the roommates. They share the crowd's body and add
// their own clothes, lettering and gifts.
let daypack=true,womanAvatar=false;
const letterStrokes=[[[0,1,.5,.5],[1,1,.5,.5],[.5,.5,.5,0]],[[0,0,.5,1],[.5,1,1,0],[.2,.38,.8,.38]],[[0,1,0,0],[0,0,1,0]],[[0,0,0,1],[0,1,1,1],[0,.5,.84,.5],[0,0,1,0]]];
function avatarRig(world,torso,lean,jacket,tone,hairColor,motor,guest=null,cycle=0,pose=null,stride=0){
 const suite=guest?.suite,runner=guest?.runner;if(runner)jacket=tone;
 const female=guest?!!guest.woman:womanAvatar,pack=!suite&&!runner&&(guest?guest.pack!==false:daypack);
 const bandana=!suite&&!runner&&(guest?!!guest.bandana:questDone(4));
 const navy=[.055,.105,.18],thread=(guest?guest.j:hood)===4?navy:shoe;
 const look={tote:false,phones:false,scarf:false,beard:false,skirt:false,glasses:false,shoes:shoe,headless:!!motor};
 if(suite)Object.assign(look,{top:'tee',legs:suite.pants,cut:{crew:'buzz',fringe:'swept',sweep:'swept',waves:'curls',curl:'curls'}[suite.style],tail:'',moustache:suite.style==='fringe',glasses:suite.style==='sweep'||suite.style==='curl',frame:suite.style==='sweep'?[.31,.211,.145]:null});
 else Object.assign(look,{top:runner?'bare':'hoodie',legs:runner?tone:[.14,.195,.27],cut:female?'tied':'swept',tail:female?'pony':''});
 const rig=crowdRig(world,torso,lean,jacket,tone,hairColor,female?2:0,cycle,-1,pack,pose,stride,look),{cloth,limb,pos,slope}=rig;
 const stroke=(x,h,X,H,w,color,back=1,o=.005)=>{
  const l=Math.hypot(X-x,H-h)||1,u=(H-h)/l*w,v=(x-X)/l*w,at=typeof back==='function'?back:(r,y)=>cloth(r,y,o,back);
  flatPanel(at(x-u,h-v),at(x+u,h+v),at(X+u,H+v),at(X-u,H-v),color)
 };
 if(suite)suiteShirt(suite,(x,h,o)=>cloth(-x,h,o+.003),navy);
 else if(runner){
  // Solid, wraparound black censor bands built into the mesh.
  for(const [lo,hi] of [[-.148,.13],[.297,.528]]){
   const band=[.014,.017,.021],row=h=>[[-.3,-.21],[.3,-.21],[.3,.21],[-.3,.21]].map(([r,f])=>world(r,torso+h,f)),m=row(lo),n=row(hi);
   quad(...m,13,band);quad(...n,13,band);
   for(let k=0;k<4;k++)quad(m[k],m[(k+1)%4],n[(k+1)%4],n[k],13,band)
  }
 }else{
  // Kangaroo pocket and stitched lettering.
  for(const [x,X] of [[-.115,-.04],[-.04,.04],[.04,.115]])flatPanel(cloth(x,.1),cloth(X,.1),cloth(clamp(X,-.078,.078),.215),cloth(clamp(x,-.078,.078),.215),shade(jacket,.86));
  letterStrokes.forEach((g,i)=>{for(const [a,b,c,d] of g)stroke(.098-i*.053-a*.036,.31+b*.066,.098-i*.053-c*.036,.31+d*.066,.0065,thread)});
  if(pack){
   const back=(x,h)=>pos(x,torso+h,slope(h)-.283);
   for(const k of [-1,1])stroke(k*.045,.41,0,.33,.012,shoe,back);
   stroke(0,.33,0,.262,.012,shoe,back)
  }else{
   for(const k of [-1,1])stroke(k*.066,.36,0,.27,.015,thread,-1);
   stroke(0,.27,0,.18,.015,thread,-1)
  }
 }
 if(bandana){
  const blue=!guest&&goldScarf?[1,.64,.064]:[.035,.225,.58],hem=[.94,.962,1],ring=(h,w,d,z)=>Array.from({length:14},(_,i)=>{const a=2*PI*(i+.5)/14;return pos(w*Math.sin(a),torso+h,slope(h)+z+d*Math.cos(a))});
  smoothRows([ring(.5,.128,.112,.008),ring(.535,.112,.106,.008),ring(.575,.09,.088,.008),ring(.59,.068,.068,.008)],blue);
  for(const k of [-1,1]){
   flatPanel(cloth(k*.1,.5,.018),cloth(0,.5,.022),cloth(0,.375,.014),cloth(0,.375,.014),blue);
   stroke(k*.1,.497,0,.377,.004,hem,1,.021);
   limb([[.06+k*.02,torso+.55,slope(.55)-.095],[.06+k*.055,torso+.5,slope(.5)-.15],[.06+k*.07,torso+.44,slope(.44)-.17]],[.014,.026,.03],[blue,blue,hem],.4)
  }
 }
 if(suite&&(suite.style==='crew'||suite.style==='fringe')){
  const leg=rig.leg;
  rig.leg=(i,kh,kf,fh,ff,...turn)=>{leg(i,kh,kf,fh,ff,...turn);suitePlaid(suite,i*.088,kh,kf,fh,ff,torso,limb)}
 }
 return rig
}
function drawNetworkAvatar(r,h){
 if(r.m===3&&typeof drawNetworkVehicle==='function')return drawNetworkVehicle(r,h);
 person(r.x,r.z,r.a,r.cycle,r.m===1,colors[r.j],skins[r.t],hairs[r.k],r.moving,h,r.m===2,null,false,r)
}
