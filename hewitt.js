// Hewitt Quadrangle, metres along the Beinecke axes. Dimensions are estimates
// in the plaza's 1.3208 m module. The garden aperture matches gl.js exactly.
// References: Yale 'Honoring Yale veterans', Schwarzman Center 'Exterior Spaces',
// Smithsonian inventory of Noguchi's Garden (Pyramid, Sun, and Cube).
function hewittXY(u,v){
 return [bkOrigin[0]+u*bkC-v*bkS,bkOrigin[1]+u*bkS+v*bkC]
}
const flagV=-12;
function gardenBlock(x,z){
 if(!campusActive)return false;
 const a=x-bkOrigin[0],b=z-bkOrigin[1];
 if(a<5||a>65||b< -28||b>54)return false;
 const u=a*bkC+b*bkS,v=b*bkC-a*bkS;
 return (Math.abs(u-33)<7.9248&&Math.abs(v)<11.8872)||
  (Math.abs(u-49)<3.28&&Math.abs(v+24)<1.58)||
  (Math.abs(u-49)<1.03&&Math.abs(v-flagV)<1.03)
}
function drawHewitt(){
 if(!campusActive)return;
 const m=1.3208,W=6*m,D=9*m,floor=-4.57;
 const marble=[.969,.952,.901],edge=[.78,.778,.742],metal=[.172,.184,.18],
  slate=[.277,.303,.297],lime=[.787,.744,.644],gold=[.861,.658,.293];
 let y=ground(...hewittXY(33,0));const P=(u,v,h)=>point(hewittXY(u,v),y+h);
 function B(u,v,w,d,h,k,c,material=13){
  const [x,z]=hewittXY(u,v);cube(x,y+h,z,w,d,k,material,c,.5)
 }
 function support(u,v,w,d,h){prop(...hewittXY(u,v),bkC,bkS,w,d,h)}
 group(...hewittXY(33,0));
 // Perimeter granite slab returns over the dark exhibition level.
 for(let s of [-1,1])for(const longitudinal of [false,true]){
  const span=longitudinal?D:W,r=longitudinal?W:D;
  const box=(x,l,w,d,h,k,c)=>{
   const u=longitudinal?33+s*l:33+x,v=longitudinal?x:s*l;
   B(u,v,longitudinal?d:w,longitudinal?w:d,h,k,c)
  };
  box(0,r+.27,2*span+1.04,.54,floor-.3,5.52,edge);
  box(0,r+.21,2*span+1.13,.632,.637,.106,marble);
  box(0,r+.19,2*span+.35,.47,-.8,.88,slate);
  box(0,r+.18,2*span+.25,.42,floor,.37,slate);
  if(longitudinal)support(33+s*(r+.25),0,.62,2*span+1.08,.743);
  else support(33,s*(r+.25),2*span+.1,.62,.743);
  const n=longitudinal?18:12;
  for(let i=0;i<n;i++){
   const x=-span+m*(i+.5);
   const glass=[.106,.165,.176];
   box(x,r,m-.016,.074,floor+.27,3.59,shade(glass,.87+.18*Math.sin(i*7)));
   box(x-m/2,r-.053,.058,.098,floor+.27,3.59,metal);
   box(x,r-.04,m,.045,-1.21,.058,metal);
   box(x-m/2,r+.214,.015,.625,.739,.006,slate);
   if(i%3!==1)box(x,r-.046,m*.71,.017,-1.54,.037,[1.36,1.18,.78])
  }
 }
 // Scored white marble paving, including diagonal incisions.
 for(let i=-6;i<6;i++)for(let j=-9;j<9;j++){
  const x=33+i*m,v=j*m;
  quad(P(x,v,floor),P(x+m-.014,v,floor),P(x+m-.014,v+m-.014,floor),P(x,v+m-.014,floor),10,shade(marble,.953+.022*Math.cos(i*13+j*3)),.4,.4)
 }
 B(33,0,2*W,2*D,floor-.11,.104,slate);
 for(let s of [-1,1]){
  quad(P(33-W,s*D,floor+.01),P(33-W+.04,s*D,floor+.01),P(33+W,-s*D,floor+.01),P(33+W-.04,-s*D,floor+.01),13,edge)
 }
 // Three solids in the sunken court. A low square pyramid, the pierced sun,
 // and a cube whose body diagonal is vertical.
 const pv=(i,h)=>P(33+3.35*Math.cos(i*PI/2),-6.4+3.35*Math.sin(i*PI/2),floor+h);
 for(let i=0;i<4;i++){
  const tip=P(33,-6.4,floor+2.46);
  quad(pv(i,0),pv(i+1,0),tip,tip,10,shade(marble,[1.04,.91,.79,.94][i]))
 }
 const ring=(i,r,t)=>P(35.14+t,1.42+Math.cos(i*PI/22)*r,floor+1.89+Math.sin(i*PI/22)*r);
 for(let i=0;i<44;i++){
  for(let s of [-1,1]){
   const face=(k,r,t)=>ring(k,r,s*t);
   quad(face(i,.87,.38),face(i,1.85,.38),face(i+1,1.85,.38),face(i+1,.87,.38),13,marble);
   quad(face(i,1.85,.38),face(i,1.93,.31),face(i+1,1.93,.31),face(i+1,1.85,.38),13,edge)
  }
  for(let r of [.87,1.93]){
   const t=r<1?.38:.31;
   quad(ring(i,r,-t),ring(i,r,t),ring(i+1,r,t),ring(i+1,r,-t),13,shade(edge,.87+.15*Math.sin(i*PI/22)))
  }
 }
 const corner=(a,b,c)=>P(30.1+(a-b)*.87,6.05+(a+b-2*c)*.502,floor+2.09+(a+b+c)*.707);
 for(let i=0;i<3;i++)for(let s of [1,-1]){
  const at=(a,b)=>i===0?corner(s,a,b):i===1?corner(b,s,a):corner(a,b,s);
  quad(at(1,1),at(-1,1),at(-1,-1),at(1,-1),10,shade(marble,(s>0?1:.68)*(1-i*.088)))
 }
 // War memorial on the colonnade axis. A slate chest, limestone lid,
 // recessed dedication, carved swags and stepped plinth.
 y=ground(...hewittXY(49,-24));
 group(...hewittXY(49,-24));
 const C=(w,d,h,k,c)=>B(49,-24,w,d,h,k,c);
 C(10.6,6.31,-.21,.36,edge);C(9.48,5.17,.15,.16,lime);C(8.39,4.13,.31,.17,edge);
 support(49,-24,10.6,6.31,.15);support(49,-24,9.48,5.17,.31);support(49,-24,8.39,4.13,.48);
 C(6.67,3.17,.48,.34,lime);C(6.21,2.81,.82,.22,slate);C(6.02,2.62,1.04,1.74,lime);
 C(6.24,2.79,2.78,.15,edge);C(6.54,2.99,2.93,.22,lime);C(6.09,2.68,3.15,.19,slate);
 C(5.81,2.4,3.34,.18,edge);C(5.22,2.01,3.52,.12,lime);
 for(let s of [-1,1]){
  const face=(x,h,d)=>P(49+s*x,-24+s*(1.315+d),h);
  B(49,-24+1.33*s,4.39,.058,1.28,1.31,slate);
  for(let j of [-1,1]){
   B(49+j*2.61,-24+s*1.34,.57,.18,1.08,1.67,edge);
   for(let n=-1;n<=1;n++)B(49+j*2.61+n*.14,-24+s*1.45,.065,.069,1.15,1.43,lime);
   B(49+j*2.61,-24+s*1.4,.69,.33,2.58,.15,lime)
  }
  for(let j=-2;j<=2;j++)for(let i=0;i<12;i++){
   const p=(k,t)=>face(.88*j+(k/12-.5)*.85,2.76-Math.sin(k*PI/12)*.203+t,.114);
   quad(p(i,0),p(i+1,0),p(i+1,.066),p(i,.066),13,i%2?edge:lime)
  }
  // Engraved numerals on both long elevations.
  const glyphs=['0110000','1111011','0110000','0110011','0000001','0110000','1111011','0110000','1111111'];
  glyphs.forEach((g,i)=>{
   const x=(i-4)*.375;
   const seg=[[0,2,1,2],[1,2,1,1],[1,1,1,0],[0,0,1,0],[0,1,0,0],[0,2,0,1],[0,1,1,1]];
   for(let j=0;j<7;j++)if(g[j]==='1'){
    const [a,b,c,d]=seg[j],p=(a,b,r,t)=>face(x+.204*(a-.5)+r,1.63+.257*b+t,.052);
    const w=a===c?.016:0,v=b===d?.016:0;
    quad(p(a,b,-w,-v),p(c,d,-w,-v),p(c,d,w,v),p(a,b,w,v),13,lime)
   }
  })
 }
 y=ground(...hewittXY(49,flagV));
 // Ledyard Flagstaff, with bronze bands and a gilded finial.
 for(const [w,h,k,c] of [[2.83,-.13,.38,edge],[2.25,.25,.26,lime],[1.72,.51,1.22,slate],[1.96,1.73,.21,lime],[1.26,1.94,.61,metal],[.31,2.55,23.67,metal],[.21,26.22,1.1,gold]]){
  B(49,flagV,w,w,h,k,c)
 }
 for(const h of [2.58,2.83,3.14,4.02,26.19])B(49,flagV,.43,.43,h,.15,gold)
}
// Cloth follows the pole's attachment edge. Shared sample grid keeps the
// canton, stripes and star field together as the fabric ripples.
function drawLedyard(){
 if(!campusActive)return;
 const [x,z]=hewittXY(49,flagV);
 if(Math.hypot(x-cam[0],z-cam[2])>180)return;
 const y=ground(...hewittXY(33,0))+25.91;
 const pt=(u,v,n=0)=>{
  const flap=u*6-time*3.1+v*.8;
  const s=.15+4.81*u,t=n+u*(.54*Math.sin(flap)+.13*Math.sin(2.6*flap));
  return [x+s*bkC-t*bkS,y-v*2.56-u*(.35+.128*Math.cos(flap)),z+s*bkS+t*bkC]
 };
 const paper=[.98,.975,.915],red=[.72,.075,.164],blue=[.07,.15,.33];
 for(let i=0;i<15;i++)for(let j=0;j<13;j++){
  const a=i/15,b=(i+1)/15,h=j/13,k=(j+1)/13;
  quad(pt(a,h),pt(b,h),pt(b,k),pt(a,k),13,i<6&&j<7?blue:j%2?paper:red)
 }
 for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
  const u=(i+1+(j%2)/2)*.4/7,v=(j+1)*7/130;
  for(const n of [.013,-.013])quad(pt(u-.009,v,n),pt(u,v-.017,n),pt(u+.009,v,n),pt(u,v+.017,n),13,paper)
 }
}

// The Wall Street parapet stops short of the Cross Campus approach.
// End returns and the long run share rendering and collision dimensions.
const plazaWalls=[[-21.75,29.45,42,29.45],[41.64,29.45,41.64,24.85],[-21.4,29.45,-21.4,-23.8]];
const plazaPosts=[44.45,47,52.1,54.65,57.2];
function plazaBarrier(x,z){
 if(!campusActive||Math.abs(x-bkOrigin[0])>64||Math.abs(z-bkOrigin[1])>67)return false;
 const [u,v]=bkLocal(x,z);
 for(const [a,b,c,d] of plazaWalls){
  if(Math.abs(u-clamp(u,Math.min(a,c),Math.max(a,c)))<.42&&Math.abs(v-clamp(v,Math.min(b,d),Math.max(b,d)))<.42)return true
 }
 return Math.abs(v-30.12)<.18&&plazaPosts.some(q=>Math.abs(u-q)<.18)
}
function drawPlazaEdge(){
 if(!campusActive)return;
 const dark=[.16,.178,.18],cap=[.938,.93,.892],base=[.687,.682,.649];
 for(const [a,b,c,d] of plazaWalls){
  const L=Math.hypot(c-a,d-b),n=Math.ceil(L/2.64),step=L/n,angle=.5+Math.atan2(d-b,c-a);
  group(...hewittXY(a,b));
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,[x,z]=hewittXY(a+(c-a)*t,b+(d-b)*t),y=ground(x,z);
   const slab=(h,w,l,height,color)=>cube(x,y+h,z,l,w,height,13,color,angle);
   slab(-.38,.695,step+.01,1.5,base);
   slab(.085,.716,step-.014,1.075,shade([.828,.819,.786],.97+.028*Math.cos(i*5)));
   slab(1.158,.757,step-.009,.095,cap);
  }
 }
 // Small blue library plaque facing the approach.
 const [x,z]=hewittXY(42.04,25.77),y=ground(x,z);
 cube(x,y+.55,z,.067,.55,.48,13,[.036,.132,.292],.5);
 for(let i=0;i<4;i++){
  const [X,Z]=hewittXY(42.08,25.77);
  cube(X,y+.68+i*.075,Z,.018,i===3?.39:.245,.022,13,cap,.5)
 }
 for(const u of plazaPosts){
  const [x,z]=hewittXY(u,30.12),y=ground(x,z);
  for(const [r,h,H,col] of [[.115,-.07,.145,base],[.078,.07,.84,dark],[.085,.91,.056,[.28,.29,.27]]]){
   const pt=(i,k)=>[x+r*Math.cos(i*PI/6),y+k,z+r*Math.sin(i*PI/6)];
   for(let i=0;i<12;i++){
    quad(pt(i,h),pt(i+1,h),pt(i+1,h+H),pt(i,h+H),13,col);
    quad(pt(i,h+H),pt(i+1,h+H),[x,y+h+H,z],[x,y+h+H,z],13,col)
   }
  }
 }
}
// The top landing carries the memorial. Its ends blend back to plaza level
// along the unobstructed side approaches, leaving the curved stair independent.
function terraceRise(x,z,mesh){
 if(!campusActive||Math.abs(x-bkOrigin[0])>85||Math.abs(z-bkOrigin[1])>44)return 0;
 const [u,v]=bkLocal(x,z);
 if(u<14||u>67||v< -38||v> -14.55)return 0;
 const run=clamp((-14.55-v)/1.86,0,1);
 return .405*smoothGrade(Math.min((u-14)/5,(67-u)/4,(38+v)/10))*(mesh?run:Math.ceil(run*3)/3)
}
