// Kroon Hall. West porch, oak daylight screen, roof lantern and commons.
// Reference photography: Hopkins Architects, Centerbrook, Yale Planetary Solutions.
// Circulation is compressed into one continuous route up to the vaulted lounge.
let hillKroon=null;
function hillKroonVisit(){
 if(hillKroon)visitSpot(hillKroon.at(-9,0),hillKroon.at(5,0),'Kroon Hall · School of the Environment',.29)
}
function hillKroonLocal(x,z){
 const k=hillKroon;if(!k||Math.abs(x-k.X)>69||Math.abs(z-k.Z)>27)return null;
 const d=(x-k.X)*k.c+(z-k.Z)*k.s,u=(z-k.Z)*k.c-(x-k.X)*k.s;
 if(d< -4||d>k.L+.2||Math.abs(u)>(d<-.22?3.15:8.67))return null;
 return [d,u]
}
function hillKroonPass(x,z){
 const q=hillKroonLocal(x,z);if(!q)return 0;
 const [d,u]=q,r=Math.abs(u);
 if(d<-.22)return r<2.78?1:-1;
 if(d<.51)return r<1.88?1:-1;
 if(d<35.35){
  if(r>4.91)return -1;
  if(d>13.57&&r>1.18&&(r<1.94||d>32.7))return -1
 }else if(r>7.82||d>hillKroon.L-.61)return -1;
 return hillKroon.blocks.some(([a,b,l,w])=>Math.abs(a-d)<l*.5+.16&&Math.abs(b-u)<w*.5+.16)?-1:1
}
function hillKroonLevel(x,z){
 const q=hillKroonLocal(x,z);if(!q)return null;
 const [d,u]=q,k=hillKroon;
 if(d<-.22)return k.Y-.155*clamp(Math.floor((-d-.94)/.51),0,6);
 if(d<35.35&&Math.abs(u)>1.85)return k.Y;
 let n=0;
 for(let j=0;j<3;j++)n+=clamp(Math.ceil((d-14-7*j)/.33),0,18);
 return k.Y+n*.172
}
function hillKroonBuild(o){
 if(!o.campus||o.name!=='Kroon Hall'||o.p.length!==10)return false;
 const p=o.p,[X,Z]=center([p[0],p[1]]),[x,z]=center([p[2],p[3]]),L=Math.hypot(x-X,z-Z),a=Math.atan2(z-Z,x-X),c=Math.cos(a),s=Math.sin(a);
 const at=(d,u)=>[X+d*c-u*s,Z+d*s+u*c],Y=ground(...at(-4,0))+.99,H=.172*54;
 const blocks=[];hillKroon={X,Z,c,s,L,Y,at,blocks};
 group(...at(L/2,0));
 const P=(d,u,h)=>point(at(d,u),Y+h);
 const B=(d,u,h,l,w,v,col)=>cube(...P(d,u,h),l,w,v,13,col,a);
 const W=(d,u,h,l,w,v,col)=>{blocks.push([d,u,l,w]);B(d,u,h,l,w,v,col)};
 const wood=[.72,.474,.29],light=[.86,.63,.41],oak=[.53,.314,.183],ink=[.119,.123,.126],steel=[.41,.45,.47],cream=[.9,.855,.765],led=[1.95,1.76,1.37],glass=[.27,.394,.46];
 const wall=(d,b,t,h,v,col,id=13,n=1)=>quad(P(d,b,h),P(d,t,h),P(d,t,v),P(d,b,v),id,col,n,1);
 const side=(u,b,t,h,v,col,id=13,n=1)=>quad(P(b,u,h),P(t,u,h),P(t,u,v),P(b,u,v),id,col,n,1);
 const deck=(d,e,u,v,h,col)=>quad(P(d,u,h),P(e,u,h),P(e,v,h),P(d,v,h),13,col);
 // Continuous rounded ridge on straight shoulders with deep wood soffits.
 const top=u=>18.95-.93*(Math.sqrt(6+u*u)-Math.sqrt(6));
 for(let i=-16;i<16;i++){
  const u=i*.55,v=u+.55;
  const skin=(b,t,h,col)=>quad(P(b,u,top(u)+h),P(t,u,top(u)+h),P(t,v,top(v)+h),P(b,v,top(v)+h),13,col);
  skin(-1.48,L+1.48,.24,shade(steel,i%2?.85:1));
  skin(-1.48,L+1.48,-.04,shade(light,i%2?.81:.96));
  if(i>=2&&i<14)for(let j=1;j<32;j++)skin(j*2,j*2+1.94,.29,[.115,.19,.241]);
  if(i>=-4&&i<4)skin(7,36,-.08,[1.12,1.42,1.59]);
  for(let j=0;j<16;j++){
   let d=j*L/15;
   skin(d-.13,d+.13,-.44,oak);
   quad(P(d,u,top(u)-.46),P(d,v,top(v)-.46),P(d,v,top(v)),P(d,u,top(u)),13,wood)
  }
  for(const d of [0,L]){
   const cap=d?L+1.48:-1.48;
   quad(P(cap,u,top(u)-.07),P(cap,v,top(v)-.07),P(cap,v,top(v)+.24),P(cap,u,top(u)+.24),13,steel);
   quad(P(d,u,3.16),P(d,v,3.16),P(d,v,top(v)),P(d,u,top(u)),13,Math.abs(u)<8?glass:wood)
  }
 }
 for(const k of [-1,1]){
  const d=k<0?0:L;
  for(let i=0;i<39;i++){
   const y=3.32+.4*i;if(y>7.8&&y<9.62)continue;
   const w=Math.min(8.26,Math.sqrt(Math.max(0,((18.95-y)/.93+Math.sqrt(6))**2-6)));
   B(d+k*.51,0,y,.84,w*2,.084,shade(oak,i%3?.93:1.1))
  }
  for(let j=-6;j<=6;j++){
   const u=j*1.32;
   B(d+k*.54,u,3.2,.97,.086,top(u)-3.25,wood);
   B(d+k*1.04,u,3.2,.045,.052,top(u)-3.25,steel)
  }
  B(d+k*.43,0,3.14,1.42,17.4,.19,steel);
  wall(d,-8.6,8.6,-4,0,cream,15,5);
  if(d){
   wall(d,-8.6,8.6,0,3.22,light);
   // Bring the gable screen through to the lounge side of the glass.
   for(let j=-6;j<=6;j++){
    const u=j*1.32;
    B(L-.095,u,H,.18,.095,top(u)-H-.09,oak)
   }
   for(let h of [H+.14,H+2.86,H+5.22,H+7.44]){
    const w=Math.sqrt(((18.95-h)/.93+Math.sqrt(6))**2-6);
    B(L-.066,0,h,.125,Math.min(16.86,2*w-.2),.075,wood)
   }
  }
  for(let j=0;j<17;j++)B(-.025,k*(2.53+j*.35),0,.18,.344,3.17,shade(wood,.9+.09*Math.sin(j)));
  B(-.12,k*2.29,0,.25,.14,3.19,steel);
  B(-.13,k*2.11,.02,.18,.24,3.1,glass);
  B(-.26,k*2.04,.87,.05,.061,.92,cream);
  B(-.08,k*8.39,-3,.91,.61,15,cream);
  B(-2,k*3.08,-2,4,.38,2.25,cream);
  // Metal rails following the pitch of the six entrance risers.
  for(let i=0;i<=3;i++)B(-.67-i*1.02,k*2.9,-.31*i,.07,.07,.97,steel);
  for(let u of [2.86,2.94])quad(P(-.67,k*u,.93),P(-3.73,k*u,0),P(-3.73,k*u,.075),P(-.67,k*u,1.005),13,steel);
  B(-.91,k*1.34,3.099,.11,2.3,.043,led);
  // Sandstone string courses and deep punched openings.
  side(8.53*k,0,L,-4,12.93,white,15,18);
  for(let j=0;j<18;j++){
   const d=(j+.5)*L/18;
   for(let h of [.52,4.92,9.84]){
    side(k*8.56,d-1.35,d+1.35,h,h+2.29,white,28);
    B(d,k*8.67,h-.12,2.91,.41,.13,cream);
    B(d,k*8.61,h,.058,.18,2.29,steel);
    B(d,k*8.61,h+1.83,2.69,.18,.062,steel)
   }
  }
  B(L/2,k*8.53,12.54,L+2,1.69,.16,ink);
  // Twin galleries along the stair void.
  side(5.2*k,0,35.52,0,H,wood);
  for(let i=0;i<95;i++)B(.18+i*.37,k*5.18,0,.014,.037,3.68,oak);
  for(let j=0;j<7;j++){
   const d=3+j*4.82;
   B(d,k*5.13,0,1.26,.14,2.63,oak);
   B(d,k*5.04,.02,1.11,.11,2.48,wood);
   B(d-.27,k*4.975,.87,.21,.04,1.41,glass);
   B(d-.42,k*4.94,.91,.18,.12,.04,cream);
   B(d+1.45,k*5.07,0,.39,.26,3.75,ash);
   B(d,k*3.9,3.27,3.94,.11,.095,led)
  }
  deck(0,34,2.07*k,5.2*k,3.71,cream);
  side(2.07*k,0,34,3.71,top(2.07),light);
  for(let i=0;i<75;i++)B(.23+.45*i,k*2.052,3.71,.016,.034,14.38,wood);
  B(17,k*2,3.68,34,.19,.21,oak);
  B(24.5,k*1.63,0,21,.31,1.06,wood);
  side(1.64*k,14,35,0,H+.93,wood);
  side(1.46*k,14,35,0,H+.93,light);
  wall(33,k*1.5,k*5.3,0,H,oak);
  // A ruled oak screen closes the side galleries at the stair landing.
  for(let j=0;j<29;j++){
   let u=1.48+(j+.5)*.24;
   B(34.52,k*u,H,1.08,.239,top(u)-H-.036,shade(wood,.925+.067*Math.sin(17*j)))
  }
  B(35.12,k*1.54,H,.16,.14,top(1.54)-H,oak);
  for(let d of [5,10]){
   W(d,k*3.45,0,2.95,.7,.46,oak);
   B(d,k*3.45,.46,3.04,.78,.069,light)
  }
  for(let i=0;i<3;i++){
   const d=14+7*i,h=i*.172*18;
   quad(P(d,k*1.31,h+.91),P(d+5.94,k*1.31,h+4.006),P(d+5.94,k*1.31,h+4.08),P(d,k*1.31,h+.984),13,steel);
   for(let j=0;j<6;j++)B(d+j*1.05,k*1.4,h+.35+.55*j,.11,.21,.11,led)
  }
  side(k*8.47,35,L,H,12.86,wood);
  for(let i=0;i<10;i++){
   let d=36.74+i*3;
   side(k*8.43,d-1.28,d+1.28,H+.56,H+2.93,[1.68,1.68,1.43],28);
   B(d,k*8.07,H+.47,2.69,.75,.09,light);
   B(d,k*5.91,top(5.91)-.19,.26,.26,.16,led)
  }
  for(let d of [40,48,56]){
   deck(d-2.82,d+2.82,k*2.2,k*7.6,H+.015,[.57,.135,.089]);
   W(d,k*4.95,H,1.87,1.11,.41,oak);
   B(d,k*4.95,H+.41,1.99,1.22,.09,light);
   for(let j of [-1,1]){
    W(d+1.74*j,k*4.95,H,.94,3.44,.51,ink);
    B(d+2.14*j,k*4.95,H+.51,.18,3.44,.55,ink);
    for(let l of [-1,0,1])B(d+1.59*j,k*4.95+l*1.11,H+.51,.72,1.089,.11,[.22,.232,.225])
   }
  }
 }
 for(let i=0;i<7;i++)B(-3.745+i*.51,0,-2,.51,5.95,2-(6-i)*.155,cream);
 B(-.215,0,-2,.45,5.95,2,cream);
 deck(0,35,-5.25,5.25,0,[.52,.489,.44]);
 for(let i=0;i<3;i++){
  for(let j=0;j<18;j++){
   const d=14+7*i+(j+.5)*.33,h=(i*18+j+1)*.172;
   B(d,0,0,.33,2.93,h,wood);B(d-.014,0,h-.048,.35,2.94,.048,cream)
  }
  B(20.47+7*i,0,0,1.06,2.94,(i+1)*.172*18,oak)
 }
 for(let i=0;i<56;i++)deck(35,L,-8.5+17*i/56,-8.5+17*(i+1)/56,H,shade(light,.89+.085*Math.sin(i*3.6)));
 return true
}
