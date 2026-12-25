// Elm Street, eastbound. Follow the imported centerline from York to State.
const elmRoute=[],riders=[],tireMarks=[];
let elmLength=0,streetTexture=null,streetCenter=null,streetCanvas=null;
function setupStreets(){
 streetCenter=null;
 elmLength=elmRoute.length=riders.length=tireMarks.length=0;
 if(!campusActive)return;
 let p=campusXY(-44.5,-144.9);
 for(let i=0;i<30;i++){
  const e=roadEdges.find(e=>dist(e.p,p)<.3&&e.dx>.77&&e.dz>.32&&e.dz<.65);
  if(!e)break;
  elmRoute.push({...e,start:elmLength});elmLength+=e.len;p=e.q;
  if(p[0]-campusOrigin[0]>560)break
 }
 if(elmLength<200)return;
 for(let i=0;i<5;i++){
  const r={motor:true,id:i,t:elmLength*i/5,s:12,lift:0,lap:0};
  placeRider(r);riders.push(r)
 }
 // A parked bike by Old Campus stays where it is left.
 const e=elmRoute[1];
 for(const t of [34,45,15]){
  const [x,z]=lanePoint(e,t,4.86);
  if(heightAt(x,z)||vehicleAt(x,z))continue;
  riders.push({motor:true,parked:true,id:5,x,z,a:Math.atan2(e.dx,-e.dz),lift:0,s:0});break
 }
}
function placeRider(r){
 const e=elmRoute.find(o=>o.start+o.len>r.t)||elmRoute.at(-1);
 [r.x,r.z]=lanePoint(e,r.t-e.start,-2.1);
 r.a=Math.atan2(e.dx,-e.dz)
}
function rideElm(dt){
 for(const r of riders){
  if(r.wreck){stepWreck(r,dt);continue}
  if(r===driving||r.parked)continue;
  if(r.rejoin){
   const target={t:r.t};placeRider(target);
   const dx=target.x-r.x,dz=target.z-r.z,d=Math.hypot(dx,dz);
   if(d>.2){
    const step=Math.min(1,dt*4/d);
    r.a=turnTo(r.a,Math.atan2(dx,-dz),Math.min(1,dt*6));
    r.x+=dx*step;r.z+=dz*step;continue
   }
   r.rejoin=false
  }
  const s=Math.sin(r.a),b=Math.cos(r.a);
  function ahead(x,z){
   const u=x-r.x,v=z-r.z,f=u*s-v*b;
   return f>0&&f<6&&Math.abs(u*b+v*s)<1.45
  }
  const stop=(!driving&&mode!==2&&player.h<1&&(Math.hypot(player.x-r.x,player.z-r.z)<2.7||(ahead(player.x,player.z)&&Math.hypot(player.x-r.x,player.z-r.z)<3.15)))||
   fleet.some(c=>ahead(c.x,c.z)&&(c===driving||c.parked||(r.wait||0)<1.2||Math.cos(c.a-r.a)>.5))||riders.some(o=>o!==r&&ahead(o.x,o.z));
  const old={x:r.x,z:r.z,a:r.a,t:r.t,lap:r.lap};
  const on=elmRoute.find(o=>o.start+o.len>r.t)||elmRoute.at(-1),after=elmRoute[elmRoute.indexOf(on)+1];
  const red=redAhead(on,r.t-on.start,after,r.s,1.3);
  // Cars and motorcycles take turns where they cross.
  r.wait=stop&&red>9?(r.wait||0)+dt:Math.max(0,(r.wait||0)-dt);
  r.s=stop?0:Math.min(12,r.s+dt*6,red<Infinity?Math.max(0,(red-.3)*1.1):12);r.t+=r.s*dt;
  if(r.t>=elmLength){r.t-=elmLength;r.lap++}
  placeRider(r);
  if(serviceBarrier(r,old))Object.assign(r,old,{s:0});
  // Vary the stunt on successive passes, staying clear of the College junction.
  const start=(r.id+r.lap)%3===1?325:104;
  const phase=clamp((r.t-start)/58,0,1);
  const pitch=r.s>9?.69*Math.sin(PI*phase)**2:0;
  r.lift+=clamp(pitch-r.lift,-dt*1.7,dt*1.7)
 }
}
function watchElm(){
 if(noTeleport())return;
 choose(0);resetMotion();route=-1;
 const e=elmRoute[1],[x,z]=lanePoint(e,42,8.6);
 [player.x,player.z]=clearPoint(x,z);
 heading=player.a=Math.atan2(e.p[0]-player.x,player.z-e.p[1]);look=-.11;
 first=false;closePanel();refresh();toast('Orange dots are motorcycles · Walk up and press F',4200)
}
function drawMotor(r){
 const {x,z,a}=r,y=ground(x,z),s=Math.sin(a),b=Math.cos(a),start=batch.length;
 const pt=(u,h,f)=>[x+u*b+f*s,y+h,z+u*s-f*b];
 const box=(u,h,f,w,d,k,color)=>{const [X,Y,Z]=pt(u,h,f);cube(X,Y,Z,w,d,k,13,color,a)};
 const steel=[.59,.64,.69],rubber=[.067,.07,.079],paint=paintwork[r.id];
 for(const f of [-.71,.71]){
  const wheel=(i,r,u)=>pt(u,.335+r*Math.sin(i),f+r*Math.cos(i));
  for(let j=0;j<14;j++){
   const i=j*PI/7,k=i+PI/7;
   quad(wheel(i,.335,-.1),wheel(i,.335,.1),wheel(k,.335,.1),wheel(k,.335,-.1),13,rubber);
   for(const u of [-.1,.1]){
    quad(wheel(i,.335,u),wheel(k,.335,u),wheel(k,.226,u),wheel(i,.226,u),13,rubber);
    quad(wheel(i,.226,u),wheel(k,.226,u),wheel(k,0,u),wheel(i,0,u),13,j%2?ink:steel)
   }
  }
 }
 for(const side of [-1,1]){
  const u=side*.125;
  quad(pt(u,.32,.67),pt(u,.32,.76),pt(u,1.06,.38),pt(u,1.06,.29),13,steel);
  box(u,.32,-.37,.07,.73,.08,steel)
 }
 box(0,.35,0,.39,.62,.34,ink);box(0,.62,-.21,.38,.98,.19,paint);
 box(0,.81,-.19,.34,.65,.08,rubber);box(0,.72,.31,.39,.35,.26,paint);
 box(0,1.04,.34,.68,.06,.05,steel);box(0,.84,.54,.25,.13,.16,[1,.95,.73]);
 box(0,.72,-.72,.22,.07,.09,[1,.12,.04]);box(.22,.4,-.55,.12,.64,.12,steel);
 if(r.wreck)return drawWreck(r,start,y);
 if(!r.parked&&!(r===driving&&sequence)){
  const mine=r===driving;
  person(x,z,a,0,true,mine?colors[hood]:ink,mine?skins[skin]:skins[1],ink,false,0,false,{motor:true},mine);
  helmet(x,z,a,paint)
 }
 rotateFall(start,x-.71*s,y+.335,z+.71*b,s,-b,-r.lift);
 if(r.lean)rotateFall(start,x,y,z,b,s,r.lean)
}
function recordTracks(c){
 if(Math.abs(c.slip)<.14||c.s<4){c.track=null;return}
 const s=Math.sin(c.a),b=Math.cos(c.a);
 const strip=[-.91,-.69,.69,.91].map(u=>{
  const x=c.x+u*b-1.32*s,z=c.z+u*s+1.32*b;
  return [x,ground(x,z)+.033,z]
 });
 if(c.track)tireMarks.push({a:c.track,b:strip,t:time});
 c.track=strip;
 if(tireMarks.length>360)tireMarks.shift()
}
function drawStreetMotion(){
 for(const r of riders)if(!(r===driving&&menu==="custom")&&Math.hypot(r.x-cam[0],r.z-cam[2])<145)drawMotor(r);
 drawTireMarks()
}
function drawTireMarks(){
 while(tireMarks.length&&time-tireMarks[0].t>7)tireMarks.shift();
 for(const {a,b,t} of tireMarks){
  const k=.095+.19*((time-t)/7)**2;
  for(const i of [0,2])quad(a[i],a[i+1],b[i+1],b[i],13,[k,k,k])
 }
}

// Keep paint and pavement at 8 texels per metre near the viewer without
// allocating a campus-sized texture. Fade into the overview before the edge.
function streetDetail(u){
 const x=cam[0],z=cam[2];
 if(!streetCenter||Math.max(Math.abs(x-streetCenter[0]),Math.abs(z-streetCenter[1]))>48){
  streetCenter=[Math.round(x/8)*8,Math.round(z/8)*8];
  streetCanvas??=canvas(2048);
  const c=streetCanvas.getContext('2d');
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,2048,2048);
  c.setTransform(8,0,0,8,1024-streetCenter[0]*8,1024-streetCenter[1]*8);
  // The citywide base texture alone spans almost two metres per pixel.
  // Rasterize nearby pedestrian paths alongside vehicle lanes for crisp borders.
  c.lineJoin='round';c.lineCap='round';
  for(const line of lines){
   if(line.w>5||line.under||line.p.length<2)continue;
   c.beginPath();let visible=false;
   for(let i=1;i<line.p.length;i++){
    const [a,b]=line.p[i-1],[h,k]=line.p[i];
    if(Math.min(a,h)>x+137||Math.max(a,h)<x-137||Math.min(b,k)>z+137||Math.max(b,k)<z-137)continue;
    visible=true;c.moveTo(a,b);c.lineTo(h,k)
   }
   if(visible){c.lineWidth=line.w;c.strokeStyle='#c4b7a0';c.stroke()}
  }
  const roads=[];
  for(const l of lines)if(l.w>=8&&!l.under){
   for(let i=1;i<l.p.length;i++){
    const [a,b]=l.p[i-1],[h,k]=l.p[i];
    if(Math.min(a,h)>x+150||Math.max(a,h)<x-150||Math.min(b,k)>z+150||Math.max(b,k)<z-150)continue;
    roads.push({a,b,len:Math.hypot(h-a,k-b),angle:Math.atan2(k-b,h-a),w:l.w,one:l.oneway})
   }
  }
  c.lineCap='round';
  for(const [extra,color] of [[1.14,'#b6b3a8'],[.51,'#807f79'],[0,'#44484b'],[-.88,'#505456']]){
   for(const {a,b,len,angle,w} of roads){
    c.save();c.translate(a,b);c.rotate(angle);c.strokeStyle=color;c.lineWidth=w+extra;
    c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.stroke();c.restore()
   }
  }
  for(const {a,b,len,angle,w,one} of roads){
   if(len<15)continue;
   c.save();c.translate(a,b);c.rotate(angle);
   for(const side of [-1,1]){
    const y=side*(w/2-.6);
    fill(c,'#cac9bb',6,y-.07,len-12,.14);
    for(let j=12;j<len-8;j+=35){
     const g=side*(w/2-.24);
     fill(c,'#292e30',j,g-.19,.86,.38);
     for(let n=0;n<7;n++)fill(c,'#767978',j+.07+n*.115,g-.17,.04,.34)
    }
   }
   if(!one)for(const y of [-.19,.07])fill(c,'#e3b84e',6,y,len-12,.12);
   else if(w>9)for(let j=7;j<len-7;j+=9)fill(c,'#e2dfd3',j,-.09,Math.min(3.1,len-6-j),.18);
   for(let j=19;j<len-10;j+=51){
    dot(c,j,1,.42,'#33383a');dot(c,j,1,.33,'#656765');
    for(let k=-2;k<=2;k++)fill(c,'#414647',j-.2,1+k*.094,.4,.04)
   }
   c.restore()
  }
  for(const {p,dx,dz,w} of crosswalks){
   if(Math.abs(p[0]-x)>150||Math.abs(p[1]-z)>150)continue;
   c.save();c.translate(...p);c.rotate(Math.atan2(dz,dx));
   for(let j=-w/2+.33;j<w/2-.45;j+=1.05)fill(c,'#e2e0d6',j,-1.58,.54,3.16);
   c.restore()
  }
  gl.activeTexture(gl.TEXTURE3);streetTexture??=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,streetTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,streetCanvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,4);
  gl.activeTexture(gl.TEXTURE1)
 }
 gl.uniform1i(u('streets'),3);gl.uniform2fv(u('streetCenter'),streetCenter)
}
