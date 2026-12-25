// The two mapped pavilions have a separate walkable level beneath Cross Campus.
// South threshold from OSM node 7502344062. North door and interior estimated.
const bassOrigin=campusXY(169.4,-133.4),bassDoors=[{u:4.4,v:-23,side:'North'},{u:1.7,v:25.5,side:'South'}];
for(const d of bassDoors)d.name='Bass Library ('+d.side+')';
let wrightHint=false,bassReady=false,inBass=false,bassFloor=0;
const bassFurniture=[];
function bassXZ(u,v){return [bassOrigin[0]+u*bkC-v*bkS,bassOrigin[1]+u*bkS+v*bkC]}
function bassUV(x,z){
 const a=x-bassOrigin[0],b=z-bassOrigin[1];return [a*bkC+b*bkS,b*bkC-a*bkS]
}
function bassClear(x,z){
 if(!bassReady||Math.abs(x-bassOrigin[0])>25||Math.abs(z-bassOrigin[1])>32)return false;
 const [u,v]=bassUV(x,z);
 return bassDoors.some(d=>u>=-5&&u<d.u+5&&Math.abs(v-d.v)<2.2)
}
function bassPass(x,z){
 if(bassReady&&Math.abs(x-bassOrigin[0])<105&&Math.abs(z-bassOrigin[1])<75){
  const [i,j]=bassUV(x,z);
  if(bassCourt(i,j,.32)||Math.hypot(i+99,j-12.15)<2.29)return -1
 }
 if(!bassReady||Math.abs(x-bassOrigin[0])>24||Math.abs(z-bassOrigin[1])>32)return 0;
 const [u,v]=bassUV(x,z);
 for(const d of bassDoors)if(u>=-5&&u<d.u+.23&&Math.abs(v-d.v)<1.81)
  return u>d.u-.96&&Math.abs(v-d.v)<1.21?1:-1;
 return 0
}
// Yale's two-level Bass guide defines the zones. The 2019 renovation moved
// the main collection downstairs. Coordinates below are in the pavilion frame.
let bassLower=false,bassFlight=null,wrightRide=null;
const bassFlights=[[-41,-33],[-22,-30]];
const wrightCenter=[-99,12.15],wrightRise=1.6;
const bassCourts=[-12.5,14.5];
function bassCourt(u,v,pad=0){
 return Math.abs(u+56)<5+pad&&Math.abs(Math.abs(v-1)-13.5)<5+pad
}
function wrightNear(){
 if(!bassReady||!naveFrame||mode||below||dorm||peal.inside||smlTier||player.rooftop||resting||sequence||bassLower||wrightRide)return false;
 const [u,v]=bassUV(player.x,player.z);
 return Math.hypot(u+99,v-12.15)<5.45&&v<13.7&&(inBass||smlHere()>=0)
}
function wrightStart(){
 wrightRide={up:inBass,t:0};
 inBass=true;keys={};joystick=[0,0];player.h=player.v=player.s=0;
 wrightTick(0)
}
function wrightTick(dt){
 const r=wrightRide;
 if(!menu)r.t=Math.min(1,r.t+dt/3.8);
 const k=r.up?1-r.t:r.t,a=-PI/2+k*2*PI,rad=1.31;
 const u=-99+rad*Math.cos(a),v=12.15+rad*Math.sin(a);
 [player.x,player.z]=bassXZ(u,v);
 yaw=heading=player.a=.5+a+PI+(r.up?PI:0);
 pitch=look=r.up?.16:-.38;
 const step=blend(naveFrame.Y,bassFloor+wrightRise,k);
 cam=[player.x,step+1.65,player.z];
 if(!first){
  // Trail behind on the same spiral, looking down at the climber.
  indoorFloor=step;stride=.8;phase+=dt*5;
  const b=a+(r.up?1.15:-1.15),[x,z]=bassXZ(-99+1.55*Math.cos(b),12.15+1.55*Math.sin(b));
  cam=[x,step+2.02+(r.up?-.12:.2),z];yaw=Math.atan2(player.x-x,z-player.z);pitch=-.34
 }
 if(r.t<1)return;
 inBass=!r.up;wrightRide=null;
 [player.x,player.z]=bassXZ(-99,9.36);
 heading=yaw=player.a=.5;look=pitch=-.09;
 cam=[player.x,(inBass?bassFloor+wrightRise:naveFrame.Y)+1.65,player.z];
 toast(inBass?'Wright Reading Room · Turn right at the center aisle for Bass':'Sterling · South aisle',3900)
}
function bassTransition(p){
 if(!bassReady)return;
 const [u,v]=bassUV(p.x,p.z);
 if(!inBass&&!wrightHint&&u< -91&&u> -95&&Math.abs(v-1)<4&&smlHere()===0){
  wrightHint=true;
  toast('To Bass Library · Take the spiral stairs on the left as you enter Sterling',4400)
 }
 if(inBass){
  if(bassFlight){
   const [a,b]=bassFlight,t=(u-a)/(b-a);
   if(t<=0||t>=1){bassLower=t>=1;bassFlight=null}
   return
  }
  if(Math.abs(v-1)<1.2)for(const f of bassFlights){
   const t=(u-f[0])/(f[1]-f[0]);
   if(t>0&&t<1){bassFlight=f;return}
  }
  if(bassLower)return
 }
 for(const d of bassDoors)if(Math.abs(v-d.v)<1.29&&Math.abs(u-d.u)<.6){
  if(!inBass&&u<d.u&&entrances.some(e=>e.id===d.name&&e.angle>=1.26)){
   inBass=true;p.v=p.h=0;toast('Bass Library · Follow the stairs down')
  }else if(inBass&&u>=d.u)inBass=false
 }
}
function bassMove(x,z,view=false){
 const [u,v]=bassUV(x,z);
 if(bassFlight)return Math.abs(v-1)<1.16;
 for(const [a,b] of bassFlights){
  const t=(u-a)/(b-a);
  if(t>0&&t<1&&Math.abs(v-1)<1.81){
   if(view)return !bassLower;
   const [old]=bassUV(player.x,player.z);
   return Math.abs(v-1)<1.16&&Math.abs(old-(bassLower?b:a))<.46
  }
 }
 if(!bassLower){
  for(const d of bassDoors)if(u>=-5&&u<=d.u+.45&&Math.abs(v-d.v)<1.16)return !doorBlocks(x,z,.25);
  if(u< -90){
   if(u< -117.6||Math.abs(v-1)>14.55||Math.hypot(u+99,v-12.15)<2.36)return false
  }else if(u< -70){if(Math.abs(v-1)>2.37)return false}
  else if(u< -65){if(Math.abs(v-1)>7.6)return false}
  else if(u> -4.8||Math.abs(v-1)>21.6&&!(u> -15.6&&Math.abs(v-1)<25.65))return false
 }else if(u< -65.6||u> -8.4||Math.abs(v-1)>21.56)return false;
 return view||!bassFurniture.some(([i,j,w,h,lower])=>lower===bassLower&&Math.abs(u-i)<w*.5+.28&&Math.abs(v-j)<h*.5+.28)
}
function bassHeight(x,z){
 const [u,v]=bassUV(x,z);
 if(bassFlight)return bassFloor-4.05*clamp((u-bassFlight[0])/(bassFlight[1]-bassFlight[0]),0,1);
 if(bassLower)return bassFloor-4.05;
 if(u< -70)return bassFloor+wrightRise*clamp((-u-70)/4,0,1);
 for(const d of bassDoors)if(u> -4.5&&Math.abs(v-d.v)<1.5){
  const t=clamp((d.u-.48-u)/d.run,0,1);
  return d.y+(bassFloor-d.y)*t
 }
 return bassFloor
}
function bassPlace(){
 const [u,v]=bassUV(player.x,player.z);
 if(wrightRide)return 'Sterling · Spiral stair';
 if(bassFlight)return 'Bass · Central stairs';
 if(bassLower)return u> -18?'Bass · Media & classrooms':u< -54?'Bass · Seminar rooms':Math.abs(v-1)>17?'Bass · Group study rooms':Math.abs(v-1)>5?'Bass · Lower stacks':'Bass · Lower reading room';
 if(u< -90)return 'Sterling · Wright Reading Room';
 if(u< -70)return 'Sterling ↔ Bass · Tunnel';
 if(bassCourt(u,v))return 'Bass · Sunken courtyard';
 return u> -16?'Thain Family Café':u< -49?'Bass · Courtyard lobby':v< -5?'Bass · Library Services':'Bass · Courtyard level'
}
function visitBass(d){
 if(noTeleport())return;
 mode=0;resetMotion();route=-1;keys={};
 [player.x,player.z]=bassXZ(d.u+3.75,d.v);
 heading=player.a=Math.atan2(-bkC,bkS);look=-.16;closePanel();refresh();
 toast(d.name+' · Press F and walk downstairs',4200)
}
function bassBuilding(o){
 if(!/^Bass Library \((North|South)\)$/.test(o.name))return false;
 if(bassReady)return true;
 bassReady=true;bassFurniture.length=0;group(...bassOrigin);
 const wood=[.53,.31,.16],oak=[.76,.52,.29],iron=[.106,.132,.14],cream=[.9,.845,.71],lit=[1.62,1.39,.99],navy=[.13,.24,.28];
 const pt=(u,y,v)=>point(bassXZ(u,v),y);
 const box=(u,v,y,w,d,h,c,t=13)=>{let [x,z]=bassXZ(u,v);cube(x,y,z,w,d,h,t,c,.5)};
 for(const d of bassDoors){d.y=ground(...bassXZ(d.u,d.v));d.run=d.u+4.02}
 bassFloor=Math.min(...bassDoors.map(d=>d.y))-4.65;
 const b=bassFloor;
 for(const d of bassDoors){
  const {u,v,y,run}=d,n=Math.ceil((y-b)/.18),a=(u-4.5)/2,L=u+4.5;
  const s=v<0?1:-1;
  // Stair cheeks, handrails and a glazed side wing.
  box(a,v+s*3.72,y-1,L-.47,3.96,4.42,white,15);
  box(a,v+s*3.72,y+3.42,L-.18,4.22,.24,chalk);
  for(let j=0;j<3;j++){
   const z=v+s*(2.25+j*1.34),x=u-.217;
   quad(pt(x,y+.47,z-.56),pt(x,y+.47,z+.56),pt(x,y+3,z+.56),pt(x,y+3,z-.56),21);
   box(x,z,y+.31,.31,1.27,.16,chalk)
  }
  for(const r of [-1,1]){
   box(a,v+r*1.61,b-.1,L,.32,y-b+3.82,white,15);
   box(u,v+1.56*r,y-.62,.59,.56,3.44,chalk);
   box(u,v+1.56*r,y+2.49,.75,.78,.19,cream);
   box(u+.35,v+1.56*r,y+1.61,.25,.23,.58,iron);
   box(u+.38,v+1.56*r,y+1.69,.26,.24,.41,lit);
   box(a,v+1.74*r,y+3.67,L+.58,.39,.26,chalk);
   quad(pt(-4.84,y+3.89,v+r*2),pt(u+.37,y+3.89,v+r*2),pt(u+.37,y+5.08,v),pt(-4.84,y+5.08,v),2,[1.26,1.34,1.4],L/4,1);
   quad(pt(u+.26,y+3.8,v+r*2),pt(u+.26,y+3.8,v),pt(u+.26,y+5.08,v),pt(u+.26,y+5.08,v),15);
   for(let i=0;i<10;i++){
    const P=(j,k)=>pt(u+.31,y+2.57+Math.sin(j*PI/20)*k*.8,v+r*Math.cos(j*PI/20)*k);
    quad(P(i,1.26),P(i,1.69),P(i+1,1.69),P(i+1,1.26),13,i%2?chalk:cream);
    quad(pt(u+.04,y+2.55,v),P(i,1.26),P(i+1,1.26),pt(u+.04,y+2.55,v),13,navy)
   }
   const rail=(i,h)=>pt(u-.48-run*i,y+(b-y)*i+h,v+r*1.29);
   quad(rail(0,.87),rail(1,.87),rail(1,.95),rail(0,.95),13,iron);
   for(let i=0;i<=12;i++)box(u-.48-run*i/12,v+r*1.29,y+(b-y)*i/12-.18,.041,.041,1.12,iron)
  }
  box(-4.68,v,b+3.44,.36,3.61,y-b+.6,white,15);
  quad(pt(-4.54,y+3.69,v-1.6),pt(u,y+3.69,v-1.6),pt(u,y+3.69,v+1.6),pt(-4.54,y+3.69,v+1.6),13,cream);
  box(a,v,y+3.7,L,3.45,.19,sand);
  box(u,v,y+3.53,.51,3.4,.39,chalk);
  box(u-.24,v,y-.13,.49,2.99,.14,ash);
  for(let j=0;j<n;j++){
   let x=u-.48-(j+.5)*run/n,h=y-(j+1)*(y-b)/n;
   box(x,v,h-.24,run/n+.002,2.99,.24,ash);
   box(x-run/n*.39,v,h-.037,.059,2.98,.047,cream)
  }
  box(-4.28,v,b-.22,.57,3,.22,ash)
 }
 return true
}
const bassNames=['Bass Library  →','Sterling Memorial Library','Wright Reading Room','Thain Family Café','Library Services','Lower Level','Courtyard Level','LUX   ET   VERITAS','L06 A & B','L01 A & B','L73','L70','Group Study · L34','Group Study · L30','Sterling  ↑','Bass Library'];
function bassPixels(page){
 const c=document.createElement('canvas');c.width=c.height=512;
 const k=c.getContext('2d');
 if(page===3){
  const img=k.createImageData(512,512);
  let seed=1701;
  for(let j=0;j<512;j++)for(let i=0;i<512;i++){
   seed=Math.imul(seed,1664525)+1013904223|0;
   const alt=((i>>6)^(j>>6))&1;
   const value=111+(seed>>27)+((alt?i:j)%4)*2-(i%64===0||j%64===0?10:0);
   const at=4*(j*512+i);
   img.data[at]=value;img.data[at+1]=value-7;img.data[at+2]=value-17;img.data[at+3]=255
  }
  return img
 }
 if(page===2){
  k.fillStyle='#d4b597';k.fillRect(0,0,512,512);
  for(let j=0;j<24;j++)for(let i=-1;i<8;i++){
   k.fillStyle=['#ab7259','#956148','#a96a50','#b5785e','#99644e'][(i+7+j*17+i*j*3)%5];
   k.fillRect(i*64+j%2*32,j*512/24,62,19.5)
  }
 }else{
  k.fillStyle='#102f49';k.fillRect(0,0,512,512);
  k.fillStyle=k.strokeStyle='#ffe7ac';k.textAlign='center';k.font='bold 34px Georgia';
  for(let i=0;i<8;i++){k.strokeRect(5,64*i+4,502,56);k.fillText(bassNames[page*8+i],256,64*i+43,470)}
 }
 return k.getImageData(0,0,512,512)
}
function bassInterior(){
 if(!bassReady||!naveFrame)return;
 group(...bassOrigin);
 const wood=[.44,.215,.094],oak=[.72,.44,.21],iron=[.12,.15,.17],cream=[.94,.88,.77],paper=[.84,.8,.69],lit=[1.68,1.54,1.29],navy=[.074,.2,.37],gold=[.96,.71,.33],tile=[.68,.63,.53],rug=[.39,.365,.326];
 const pt=(u,v,y)=>point(bassXZ(u,v),y);
 let y=bassFloor,lower=false;
 const box=(u,v,h,w,d,H,c,t=13)=>cube(...pt(u,v,y+h),w,d,H,t,c,.5);
 const block=(u,v,w,d)=>bassFurniture.push([u,v,w,d,lower]);
 function flat(u,v,h,w,d,c){
  quad(pt(u-w/2,v-d/2,y+h),pt(u+w/2,v-d/2,y+h),pt(u+w/2,v+d/2,y+h),pt(u-w/2,v+d/2,y+h),c===rug?81:13,c===rug?white:c,w/4,d/4)
 }
 function panel(u,v,h,w,d,H,c,t=13){box(u,v,h,w,d,H,c,t);flat(u,v,h,w,d,c)}
 function wall(u,v,w,d,brick=false){
  block(u,v,w,d);box(u,v,0,w,d,3.55,brick?white:cream,brick?80:13);
  box(u,v,0,w+.04,d+.04,.16,wood);box(u,v,3.26,w+.065,d+.065,.16,oak)
 }
 function sign(i,u,v,h=2.44,w=3.55,back=i){
  const stair=u===-99;
  box(u,v,h-.035,stair?w+.1:.09,stair?.09:w+.1,.53,wood);
  for(const s of [-1,1]){
   const label=s===1?back:i;
   const V=(a,b)=>vertex(pt(stair?u+a*s*w:u+s*.052,stair?v+s*.052:v-a*s*w,y+h+.46*b),.5+a,(label%8+.98-.96*b)/8,78+(label>>3),white);
   V(-.5,0);V(.5,0);V(.5,1);V(.5,1);V(-.5,1);V(-.5,0)
  }
 }
 function lamp(u,v){
  panel(u,v,3.24,1.67,.73,.18,wood);
  panel(u,v,3.19,1.53,.62,.07,lit)
 }
 function ceiling(u,v,w,d){
  flat(u,v,3.54,w,d,cream);
  for(let i=-w/2+2;i<w/2;i+=4)box(u+i,v,3.48,.034,d,.06,paper)
 }
 function desk(u,v,n=3){
  const w=1.28*n;block(u,v,w,2.94);
  box(u,v,.74,w,1.39,.095,oak);
  for(const s of [-1,1]){
   box(u+s*(w/2-.17),v,0,.14,1.26,.74,wood);
   box(u+s*w*.27,v,.83,.047,.047,.46,iron);
   panel(u+s*w*.27,v,1.22,.68,.27,.095,lit);
   for(let j=0;j<n;j++){
    const x=u+(j-(n-1)/2)*1.28;
    box(x,v+s*1.04,0,.13,.15,.44,wood);
    box(x,v+s*1.04,.44,.57,.57,.09,wood);
    box(x,v+s*1.29,.51,.55,.07,.42,wood);
    const busy=Math.abs(j*2+s*3+Math.floor(u)+Math.floor(v));
    if(busy%5<2){castAt(pt(x,v+s*1.02,y),pt(x,v,y),deskJobs[busy%8],{sit:.47,table:.83,near:2.6,when:()=>inBass});continue}
    if((j+s*3+Math.floor(u))%3===0)box(x,v+s*.45,.84,.34,.24,.05,navy)
   }
  }
 }
 function lounge(u,v){
  block(u,v,3.72,1.58);box(u,v,0,.75,.75,.57,oak);
  for(const s of [-1,1]){
   box(u+s*1.3,v,.1,.96,.96,.4,navy);box(u+s*1.7,v,.5,.2,.96,.49,navy);
   for(const f of [-1,1])box(u+s*1.32,v+f*.43,.48,.89,.16,.23,navy)
  }
 }
 function shelf(u,v,w,d,h=2.12){
  block(u,v,w,d);box(u,v,0,w,d,h,wood);
  for(const s of [-1,1]){
   const P=(a,b)=>pt(u+s*(w/2+.006),v+a*d,y+b);
   quad(P(-.49,.1),P(.49,.1),P(.49,h-.08),P(-.49,h-.08),56,white,Math.max(1,Math.round(d/2.7)),1)
  }
 }
 // South aisle spiral. The top and bottom openings both face the nave.
 const base=bassFloor+wrightRise,top=naveFrame.Y+.047;
 y=base;
 const polar=(a,r,h)=>pt(-99+r*Math.cos(a),12.15+r*Math.sin(a),h);
 for(let i=0;i<32;i++){
  const a=-PI/2+i*PI/16,b=a+PI/16,h=blend(top,base,(i+1)/32);
  quad(polar(a,.42,h),polar(a,2.05,h),polar(b,2.05,h),polar(b,.42,h),13,i%2?tile:paper);
  quad(polar(a,.42,h),polar(a,2.05,h),polar(a,2.05,h+(top-base)/32),polar(a,.42,h+(top-base)/32),13,wood);
  for(const r of [.46,2]){
   box(-99+r*Math.cos(a),12.15+r*Math.sin(a),h-base,.047,.047,1,iron);
   quad(polar(a,r,h+1),polar(b,r,h+.83),polar(b,r,h+.91),polar(a,r,h+1.08),13,oak)
  }
  if(i>2&&i<29){
   box(-99+2.13*Math.cos(a),12.15+2.13*Math.sin(a),top-base,.065,.065,1.08,iron);
   quad(polar(a,2.13,top+.99),polar(b,2.13,top+.99),polar(b,2.13,top+1.09),polar(a,2.13,top+1.09),13,wood)
  }
 }
 box(-99,12.15,0,.66,.66,top-base+1.12,wood);
 sign(15,-99,12.15,top-base+1.1,2.5);sign(14,-99,12.15,1.3,2.6);
 flat(-104,1,0,28,30,rug);
 ceiling(-109.6,1,16.8,30);ceiling(-93.4,1,6.8,30);ceiling(-99, -2.05,4.4,23.9);ceiling(-99,15.23,4.4,1.54);
 wall(-118,1,.16,30,true);
 for(const s of [-1,1]){
  wall(-104,1+s*15,28,.16,true);wall(-90,1+s*8.85,.16,12.3,true);
  for(const u of [-114,-107,-95])for(const d of [5,10]){desk(u,1+s*d);lamp(u,1+s*d)}
  for(const u of [-110,-102,-94])wall(u,1+s*2.84,.62,.62,true)
 }
 for(const u of [-115,-109,-103,-97,-92])lamp(u,1);
 // Gallery to High Street, with a short flight down at the Bass end.
 flat(-82,1,0,16,5.6,tile);ceiling(-80,1,20,5.6);
 for(const s of [-1,1]){
  box(-80,1+s*2.8,-1.6,20,.22,5.15,white,80);
  box(-82,1+s*2.65,0,16,.09,.93,wood);
  for(let u=-88;u<=-75;u+=3){
   box(u,1+s*2.49,.74,1.6,.09,1.49,oak);box(u,1+s*2.49,.81,1.44,.11,1.35,navy);
   for(let j=0;j<4;j++)box(u,1+s*2.49,1.15+j*.16,1.12-j*.16,.13,.035,gold)
  }
 }
 for(let u=-89;u< -70;u+=3.4){lamp(u,1);box(u,1,3.02,.21,5.6,.49,wood)}
 for(let i=0;i<10;i++)box(-73.8+i*.4,1,-(i+1)*.16-.19,.4,5.6,.19,tile);
 box(-70,1,1.94,.18,5.6,1.62,wood);
 y=bassFloor;
 flat(-67.5,1,0,5,16,tile);ceiling(-67.5,1,5,16);
 for(const s of [-1,1]){
  wall(-70,1+s*5.4,.16,5.2);wall(-67.5,1+s*8,5,.16);
  wall(-65,1+s*15,.16,14,true);
  // Open-air light wells set into the plaza, framed by tall dark mullions.
  const v=1+13.5*s;
  flat(-56,v,.016,10,10,paper);
  for(const t of [-1,1]){
   wall(-56+t*5,v,.16,10,true);
   box(-56+t*5,v,3.52,.29,10,ground(...bassXZ(-56+t*5,v))-y-3.52+.8,cream);
   box(-56,v+t*5,3.53,10,.28,ground(...bassXZ(-56,v+t*5))-y-3.53+.8,cream);
   if(t===s)wall(-56,v+t*5,10,.16,true);
   else for(const side of [-1,1]){
    block(-56+3.1*side,v+t*5,3.8,.15);
    box(-56+3.1*side,v+t*5,0,3.8,.16,.61,iron);
    for(let k=0;k<4;k++)box(-56+side*(1.25+1.23*k),v+t*5,.59,.08,.12,2.96,iron)
   }
   if(t===s){box(-56,v+3.75*t,.02,7,.65,.45,oak);block(-56,v+3.75*t,7,.65)}
  }
  lounge(-56,v);lamp(-56,1+5.7*s);
  for(const u of [-63,-49]){wall(u,1+7*s,.74,.74,true);lamp(u,1+13*s)}
 }
 // Split floor plates around the paired stairs, with an open central landing.
 for(let floor=0;floor<=1;floor++){
  lower=!!floor;y=bassFloor-floor*4.05;
  if(lower){flat(-37,1,0,58,44,rug);wall(-66,1,.19,44);wall(-8,1,.19,44)}
  else {
   flat(-57,1,0,16,44,rug);flat(-13.25,1,0,17.5,44,rug);
   for(const s of [-1,1])flat(-35.5,1+s*11.75,0,27,20.5,rug);
   flat(-45,1,0,8,3,tile);flat(-31.5,1,0,3,3,tile)
  }
  if(lower){
   ceiling(-53.5,1,25,44);ceiling(-15,1,14,44);ceiling(-31.5,1,3,3);
   for(const s of [-1,1])ceiling(-31.5,1+s*11.75,19,20.5)
  }else{
   ceiling(-35.25,1,61.5,17);
   for(const s of [-1,1]){
    ceiling(-27.75,1+s*15.25,46.5,13.5);ceiling(-63,1+s*15.25,4,13.5);ceiling(-56,1+s*20.25,10,3.5)
   }
  }
  for(const s of [-1,1]){
   wall(lower?-37:-40.5,1+s*22,lower?58:49,.18,true);
   for(const u of [-46,-39,-32,-25,-18]){
    wall(u,1+s*5.38,.71,.71,true);
    box(u,1+s*5.38,3.03,1.04,1.04,.36,oak);
    lamp(u,1+s*3.55);
    if(!lower)lamp(u,1+s*14.7)
   }
   for(const u of [-46,-32,-18])box(u,1+s*13.6,3.25,.35,16.6,.29,oak)
  }
  for(const u of [-61,-54,-46,-17,-11])lamp(u,1);
  for(const [a,b] of bassFlights){
   const m=(a+b)/2;
   for(const s of [-1,1]){
    box(m,1+s*1.48,0,8,.12,lower?4.05:.33,wood);
    if(!lower){
     for(let i=-4;i<=4;i++)box(m+i,1+s*1.48,.31,.055,.055,.73,iron);
     box(m,1+s*1.48,.99,8,.12,.075,oak)
    }
   }
   if(!lower){
    for(let i=0;i<24;i++)box(blend(a,b,(i+.5)/24),1,-(i+1)*4.05/24-.18,8/24+.003,2.97,.18,tile);
    box(b,1,0,.13,3,1.04,wood)
   }
  }
 }
 // Lower-level classroom banks and enclosed group rooms.
 for(const s of [-1,1]){
  for(const u of [-61,-13]){
   const edge=u===-61?-56:-18;
   wall(u,1+s*6,10,.18);wall(edge,1+s*9,.16,6);wall(edge,1+s*18,.16,8);
   if(u===-61)wall(u,1+s*11,10,.16);
   for(const d of [8.4,14,18.4]){desk(u,1+d*s,3);lamp(u,1+d*s)}
  }
  for(let i=0;i<=4;i++){
   const u=-51+i*7;
   wall(u,1+s*19.75,.15,4.5);
   if(i<4){
    desk(u+3.5,1+s*19.83,2);lamp(u+3.5,1+s*19.83);
    wall(u+2.44,1+s*17.5,4.88,.16)
   }
  }
  for(let j=0;j<12;j++){
   const u=-49+j*2.23;
   if(s<0&&j>=4&&j<9)continue;
   shelf(u,1+s*10.78,.75,8.28);
   if(j===2||j===10){
    // Staff work their way along the stacks. Someone else is just browsing.
    const stop=d=>{const p=pt(u+.92,1+s*10.78+d,y),q=pt(u,1+s*10.78+d,y);return {x:p[0],z:p[2],a:Math.atan2(q[0]-p[0],p[2]-q[2]),job:s>0||j===2?'shelve':'browse'}},first=stop(-2.6);
    castMember(first.x,first.z,first.a,first.job,{y,near:2.6,when:()=>inBass,route:[first,stop(.4),stop(2.9)],stay:14,coat:s>0||j===2?[.1,.2,.34]:colors[j%colors.length]})
   }
  }
  if(s<0){desk(-35,-8);lounge(-35,-12)}
  for(const u of [-48,-41,-34,-27])lamp(u,1+s*10.4);
  lounge(-52,1+s*4.1);lounge(-21,1+s*4.1)
 }
 for(let i=-1;i<=1;i++){
  const v=1+i*2.7;
  box(-10,v,.77,1.38,2.13,.12,oak);box(-10,v,.87,.12,1.09,.74,iron);
  box(-10.07,v,.95,.02,.99,.57,[.3,.61,.77]);block(-10,v,2.85,2.13)
 }
 lower=false;y=bassFloor;
 // Thain and pavilion landings. Keep the north/south promenade clear.
 wall(-4.5,1,.15,44,true);
 for(const s of [-1,1]){
  const end=s<0?-25.95:27;
  wall(-10.25,end,11.5,.15);
  wall(-16,1+s*15.4,.16,21.8);
  flat(-10.25,1+24*s,0,11.5,4.4,tile);ceiling(-10.25,1+24*s,11.5,4.4);
  for(const d of [6,12,18]){lounge(-11.4,1+s*d);lamp(-10,1+s*d)}
  for(const u of [-44,-37,-30,-23]){
   if(s===1||u===-44||u===-23)desk(u,1+s*9.1,4);
   lounge(u,1+s*14);
   // High-backed oak study carrels along the perimeter.
   for(const t of [-1,1]){
    const x=u+t*1.28,v=1+s*19.1;
    block(x,v,2.27,2.7);box(x,v+s*.9,0,2.31,.12,1.69,wood);
    box(x,v+s*.44,.74,2.18,.9,.1,oak);box(x,v+s*.42,1.6,2.26,.97,.09,oak);
    for(const a of [-1,1])box(x+a*1.09,v+s*.45,0,.1,1.13,1.68,oak);
    box(x,v-s*.47,0,.54,.54,.49,wood);box(x,v-s*.72,.49,.58,.09,.51,wood)
   }
  }
  for(const u of [-48,-19]){
   wall(u+(u===-19?1.7:-1.7),1+s*12.9,.14,14.5);
   wall(u,1+s*20.15,3.39,.14);
   for(let j=0;j<4;j++){
    const v=1+s*(7.4+3.63*j);
    wall(u,v-1.73*s,3.39,.14);
    const face=u===-19?-1:1;
    wall(u+1.63*face,v-.64*s,.13,2.18);
    box(u-face*.98,v,.74,.98,2.18,.1,oak);
    block(u-face*.98,v,.98,2.18);
    panel(u,v,3.13,1,.45,.1,lit)
   }
  }
 }
 box(-12,1,0,1.3,4,.99,wood);box(-12,1,1,1.52,4.25,.12,oak);block(-12,1,1.52,4.25);
 for(let i=-1;i<=1;i++)box(-12,1+1.1*i,1.12,.56,.78,.56,iron);
 block(-33.5,-6,11.5,1.59);box(-33.5,-6,0,11.5,1.48,.96,wood);box(-33.5,-6,.96,11.74,1.58,.12,oak);
 for(let i=0;i<3;i++)box(-37+i*3.5,-6,1.08,.93,.12,.61,iron);
 // Library staff at the service desk, and a barista at the Thain counter.
 const on={y,near:2.6,when:()=>inBass};
 castAt(pt(-37,-7.15,y),pt(-37,-6,y),'type',{...on,table:.98,coat:[.1,.2,.34]});
 castAt(pt(-31.5,-7.15,y),pt(-31.5,-6,y),'shelve',{...on,coat:[.32,.12,.14]});
 castAt(pt(-13.2,.2,y),pt(-12,.2,y),'serve',{...on,coat:[.12,.14,.16]});
 castAt(pt(-13.2,1.9,y),pt(-12,1.9,y),'brew',{...on,coat:[.12,.14,.16]});
 for(const u of [-37,-34,-31])shelf(u,-9.55,.78,3.48,1.35);
}
function bassMap(){
 const [u,v]=bassUV(player.x,player.z);
 let svg='<svg viewBox="-120 -28 126 59" width="100%" style="background:#0a2138;border-radius:12px">';
 function rect(x,z,w,d,col){svg+='<rect x="'+(x-w/2)+'" y="'+(z-d/2)+'" width="'+w+'" height="'+d+'" fill="'+col+'"/>'}
 const paper='#244967';
 if(!bassLower){
  rect(-104,1,28,30,paper);rect(-80,1,20,5.6,paper);rect(-67.5,1,5,16,paper);
  rect(-40.5,1,49,44,paper);rect(-10.25,1,11.5,52,paper);
  for(const d of bassDoors)rect((d.u-4.5)/2,d.v,d.u+4.5,3,'#eeb766');
  for(const a of bassCourts)rect(-56,a,10,10,'#41755a');
  rect(-99,12.15,4,4,'#eeb766')
 }else rect(-37,1,58,44,paper);
 for(const [x,z,w,d,l] of bassFurniture)if(l===bassLower)rect(x,z,w,d,'#7091a8');
 for(const [a,b] of bassFlights)rect((a+b)/2,1,8,2.8,'#eeb766');
 const labels=bassLower?[[-96,1,'Lower level'],[-61,1,'L70–73'],[-37,12,'Stacks'],[-37,-11,'Stacks'],[-13,1,'Media']]:[[-104,1,'Wright'],[-80,2,'Tunnel'],[-56,2,'Lobby'],[-33,-13,'Services'],[-33,14,'Study'],[-10,2,'Café']];
 for(const [x,z,label] of labels)svg+='<text x="'+x+'" y="'+z+'" text-anchor="middle" fill="white" stroke="#0c2539" stroke-width=".8" paint-order="stroke" font-size="3.3">'+label+'</text>';
 svg+='<circle cx="'+u+'" cy="'+v+'" r="1.26" stroke="white" stroke-width=".38" fill="#ff6245"/></svg>';
 panel('sml',bassPlace(),svg+'<p>Red marks your position. Gold marks the stairs.</p><p>'+(bassLower?'Climb either central staircase to reach the café and the tunnel to Sterling.':'Walk along either side of the central stairs. The tunnel leads west to Wright Reading Room. Press F by the spiral stair to go up to Sterling.')+'</p>')
}
