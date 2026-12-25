// Fictional interior. u runs across the High Street facade and d points inward.
let tomb=null;
const haunt={stage:0,age:9,cool:0,elapsed:0,inside:false,ctx:null};
function cryptLocal(x,z){
 if(!tomb||Math.abs(x-tomb.x)>27||Math.abs(z-tomb.z)>27)return null;
 const a=x-tomb.x,b=z-tomb.z;
 return [a*tomb.ux+b*tomb.uz,a*tomb.uz-b*tomb.ux]
}
function tombPass(x,z){
 const q=cryptLocal(x,z);if(!q)return 0;
 const a=Math.abs(q[0]),d=q[1];
 if(d<-.6||d>21.6||a>8.7)return 0;
 if(d<.42)return a<1.04?1:d<0&&a>1.66?0:-1;
 if(a>7.82||d>20.93||d<4.4&&a>1.98||d<4.94&&a>1.51)return -1;
 if(d>17.96&&a<2.06||a>5.22&&a<6.49&&[6.2,11.3,16.4].some(k=>Math.abs(d-k)<.65))return -1;
 return 1
}
function tombLevel(x,z){
 const q=cryptLocal(x,z);if(!q)return null;
 const [u,d]=q;
 if(d>=0&&d<=21.6&&Math.abs(u)<8.7)return tomb.y;
 if(d<0&&d> -1.36&&Math.abs(u)<1.52)return tomb.y-.14*Math.floor(-d/.45);
 return null
}
function cryptRoom(){
 if(mode===2||player.rooftop||!tomb)return false;
 const q=cryptLocal(player.x,player.z);
 return q&&q[1]>.05&&tombPass(player.x,player.z)>0
}
function visitTomb(){
 if(noTeleport())return;
 resetMotion();mode=0;player.h=0;
 [player.x,player.z]=clearPoint(...tomb.at(0,-3.72));
 player.a=heading=Math.atan2(tomb.uz,tomb.ux);look=.04;route=-1;closePanel();refresh();
 toast('Skull and Bones · F to enter',3900)
}
// Faceted cranium, brow, deep sockets, maxilla and articulated jaw.
// P takes horizontal, vertical and forward offsets in head space.
const ivoryBone=[.89,.806,.62],voidBone=[.023,.016,.021],emberBone=[2.35,.092,.024];
function relic(P,jaw=0,eyes=false){
 function oval(x,y,z,w,h,d,c,n=10){
  const p=(i,j)=>{const a=2*PI*i/n,b=PI*(j/5-.5);return P(x+w*Math.cos(a)*Math.cos(b),y+h*Math.sin(b),z+d*Math.sin(a)*Math.cos(b))};
  for(let j=0;j<5;j++)for(let i=0;i<n;i++)quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),13,shade(c,.62+.072*j+.09*Math.sin(i*2*PI/n)))
 }
 oval(0,.15,0,.47,.48,.405,ivoryBone,14);
 oval(0,-.117,.214,.355,.283,.2,ivoryBone);
 oval(0,-.356-jaw,.185,.30,.123,.196,ivoryBone);
 for(const s of [-1,1]){
  oval(s*.324,-.125,.24,.126,.087,.108,ivoryBone,7);
  oval(s*.196,.043,.365,.147,.145,.067,voidBone);
  oval(s*.194,.187,.34,.202,.048,.059,ivoryBone,8);
  if(eyes)oval(s*.196,.036,.434,.038,.044,.023,emberBone,7);
  oval(s*.253,-.252-jaw/2,.115,.056,.174+jaw/2,.079,ivoryBone,6)
 }
 quad(P(-.074,-.183,.429),P(.074,-.183,.429),P(.02,-.037,.429),P(-.02,-.037,.429),13,voidBone);
 quad(P(-.225,-.24,.371),P(.225,-.24,.371),P(.207,-.39-jaw,.368),P(-.207,-.39-jaw,.368),13,voidBone);
 for(let i=-3;i<=3;i++)for(const b of [0,1]){
  const x=i*.061,y=b?-.361-jaw:-.247,z=.432-i*i*.004;
  quad(P(x-.027,y-.04,z),P(x+.027,y-.04,z),P(x+.024,y+.042,z),P(x-.024,y+.042,z),13,b?sand:chalk)
 }
}
function crossedBones(P){
 for(const s of [-1,1]){
  const axis=(t,r,z)=>P(t-s*.52*r,s*.52*t+r,z);
  for(let k=0;k<8;k++){
   const p=(i,t)=>axis(t,.059*Math.sin(i*PI/4),.059*Math.cos(i*PI/4));
   quad(p(k,-.83),p(k,.83),p(k+1,.83),p(k+1,-.83),13,k%3?ivoryBone:sand)
  }
  for(const t of [-.84,.84])for(const r of [-.064,.064])for(let j=0;j<8;j++){
   const a=i=>axis(t+.108*Math.cos(i*PI/4),r+.09*Math.sin(i*PI/4),0);
   for(let z of [-.091,.091])quad(a(j),a(j+1),axis(t,r,z),axis(t,r,z),13,j%3?sand:ivoryBone)
  }
 }
}
function buildTomb(f,pad){
 const m=f.len/2,[x,,z]=f.pt(m,0),[a,,b]=f.pt(m+1,0),ux=a-x,uz=b-z;
 const at=(u,d)=>[x+ux*u+uz*d,z+uz*u-ux*d];
 const y=Math.max(pad+.42,bareGround(x,z)+.42,...[-8,0,8].flatMap(u=>[5,12,21].map(d=>bareGround(...at(u,d))+.115)));
 tomb={x,z,ux,uz,y,at};
 const P=(u,d,h)=>point(at(u,d),y+h),angle=Math.atan2(uz,ux);
 const box=(u,d,h,w,l,v,c,t=13)=>{const [x,z]=at(u,d);cube(x,y+h,z,w,l,v,t,c,angle)};
 const stone=[.485,.446,.455],black=[.083,.067,.092],brass=[.72,.48,.195],wine=[.452,.045,.068],wax=[.98,.838,.57];
 const panel=(u,d,h,k)=>((x,y,z)=>P(u+x*k,d-z*k,h+y*k));
 const floor=(a,b,d,e,h,c)=>quad(P(a,d,h),P(b,d,h),P(b,e,h),P(a,e,h),13,c);
 const candle=(u,d,h,k)=>{
  box(u,d,h,.092,.092,k,wax);box(u,d,h+k,.048,.048,.13,[2.8,1.41,.32])
 };
 // The stone sill meets the rising path. Split the exterior wall around it.
 const top=y-pad+3.22;
 f.face(m,top,f.len,10.4-top,0,15,[.7,.51,.44],3,1.2);
 for(let s of [-1,1]){
  f.face(m+s*(m+1.04)/2,-1,m-1.04,top+1,0,15,[.7,.51,.44],1.54,.74);
  box(s*1.2,.04,-.4,.32,.6,3.82,black);
  box(s*1.09,-.28,0,.074,.09,3.24,brass);
  bronzeSconce(f,m+s*1.49,2.34,.52);
 }
 box(0,.04,3.22,2.7,.57,.21,brass);
 for(let i=0;i<3;i++)box(0,-.225-i*.45,-1.05,2.75+i*.17,.45,1.05-i*.14,ash);
 crossedBones(panel(0,-.85,4.36,.49));relic(panel(0,-.99,4.38,.48));
 for(let j=0;j<22;j++)for(let i=-8;i<8;i++)floor(i,i+1,j,j+1,.008,(i+j)%2?black:[.203,.194,.227]);
 floor(-1.24,1.24,0,18,.021,wine);
 for(let s of [-1,1])for(const w of [1.08,1.18])floor(s*w,s*(w+.026),0,18,.026,brass);
 // Vaulted entry and three bays of the ossuary.
 for(const s of [-1,1]){
  box(s*2.16,2.33,0,.32,4.68,4.42,stone,15);
  box(s*4.86,4.66,0,6.68,.48,7.61,stone,15);
  box(s*8.26,12.97,0,.52,16.9,7.65,stone,15);
  for(const d of [1.35,3.54]){
   box(s*1.79,d,1.14,.45,.51,.12,brass);
   candle(s*1.74,d,1.26,.31)
  }
  for(const d of [6.2,11.3,16.4]){
   const u=s*5.86;
   box(u,d,0,.82,.82,5.14,stone,15);
   for(let h of [.02,.37,4.5,4.89])box(u,d,h,1.18,1.18,.27,h===4.5?brass:black);
   box(u-s*.56,d,1.52,.4,.39,.14,brass);candle(u-s*.63,d,1.66,.39)
  }
  for(let j=0;j<6;j++){
   const d=6.38+j*2.56;
   box(s*7.947,d,.31,.14,2.22,3.89,black);
   for(let h of [.71,1.78,2.86,3.94])box(s*7.69,d,h,.74,2.37,.12,stone);
   for(let k=0;k<3;k++){
    const h=.83+k*1.07;
    const Q=(x,y,z)=>P(s*(7.65-z*.52),d-s*x*.52,h+.27+y*.52);
    if((j+k)%3===0)crossedBones(Q);else relic(Q,.035);
    candle(s*7.47,d+.78,h,.16+.05*k)
   }
  }
 }
 box(0,2.33,4.4,4.6,4.7,.22,black);
 box(0,21.31,0,16.6,.42,7.77,stone,15);
 box(0,12.89,7.61,16.6,17.1,.22,black);
 for(let d of [4.92,6.2,11.3,16.4,20.97]){
  const p=(i,r,z)=>P(r*Math.cos(i*PI/20),d+z,4.86+r*.44*Math.sin(i*PI/20));
  for(let i=0;i<20;i++){
   quad(p(i,5.34,-.17),p(i+1,5.34,-.17),p(i+1,5.34,.17),p(i,5.34,.17),13,black);
   for(let z of [-.17,.17])quad(p(i,5.34,z),p(i+1,5.34,z),p(i+1,6,z),p(i,6,z),13,i%3?ash:stone)
  }
 }
 // Inlaid ritual seal and candle ring suspended over it.
 for(let j=0;j<72;j++){
  const p=(i,r,h)=>P(r*Math.sin(i*PI/36),12.3+r*Math.cos(i*PI/36),h);
  for(let r of [3.08,3.44,3.57])quad(p(j,r,.032),p(j+1,r,.032),p(j+1,r+.052,.032),p(j,r+.052,.032),13,brass);
  if(j%9===0)quad(p(j,3.08,.034),p(j+27,3.08,.034),p(j+27,3,.034),p(j,3,.034),13,brass);
  quad(p(j,1.95,4.05),p(j+1,1.95,4.05),p(j+1,1.95,4.29),p(j,1.95,4.29),13,brass);
  if(j%4===0){
   const u=1.95*Math.sin(j*PI/36),d=12.3+1.95*Math.cos(j*PI/36);
   candle(u,d,4.29,.21);
   if(j%12===0)box(u,d,4.29,.041,.041,3.34,black)
  }
 }
 box(0,20.97,.1,6.44,.15,7.26,wine);
 for(let s of [-1,1])box(s*3.04,20.85,.1,.081,.07,7.24,brass);
 crossedBones(panel(0,20.58,4.11,2.88));
 box(0,19.2,0,3.66,1.93,1.1,stone,15);
 box(0,19.2,1.1,4,2.29,.19,black);
 // Brass numerals on the face of the altar.
 box(0,18.214,.13,2.17,.08,.91,black);
 for(let j=-1;j<=1;j++){
  const x=j*.53;
  for(const h of [.27,.56,.86])box(x,18.16,h,.33,.042,.047,brass);
  box(x+.142,18.16,.56,.047,.042,.33,brass);
  box(x+(j<0?.142:-.142),18.16,.28,.047,.042,.31,brass)
 }
 for(let j=-5;j<=5;j++)candle(j*.34,18.39,1.29,.19+.157*Math.cos(j*3.74));
}
// Short synthesized cues, no downloads or persistent audio loops.
function cryptSound(kind){
 
 try{
  const ctx=haunt.ctx??=new AudioContext();
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  const start=ctx.currentTime;
  const tone=(f,g,v,len,delay,wave)=>{
   const t=start+delay,o=ctx.createOscillator(),a=ctx.createGain();
   o.type=wave;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+len);
   a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(v,t+.033);a.gain.exponentialRampToValueAtTime(.0001,t+len);
   o.connect(a);a.connect(ctx.destination);o.start(t);o.stop(t+len+.02)
  };
  if(!kind){tone(124,33,.095,2,0,'triangle');tone(358,143,.017,1.32,.08,'sawtooth');return}
  if(kind===4){tone(65,58,.06,4,0,'sine');tone(69,65,.042,4,.2,'sine');return}
  if(kind===1){tone(99,52,.075,1.4,0,'sine');tone(91,52,.052,1.9,.19,'sine');return}
  if(kind===2){
   for(let i=0;i<5;i++)tone(123+i*2,42+i*1.5,.034,3.8,i*.085,'triangle');
   for(let i=0;i<3;i++)tone(82,39,.096,.49,.44+i*.71,'sine');
   tone(578,463,.022,2.32,.27,'sine');return
  }
  tone(152,29,.15,1.22,0,'sine');
  for(let j=0;j<4;j++)tone(309+kind*104+j*17,74+j*31,.022,.86+j*.12,j*.021,'sawtooth');
  for(let j=0;j<3;j++)tone(827,365,.025,.19,.33+j*.139,'triangle')
 }catch{}
}
function drawHaunt(){
 drawVigil();
 const {age:t,stage:k}=haunt;
 if(!cryptRoom()||menu)return;
 // Tiny motes drifting up through the circle of candlelight.
 for(let j=0;j<75;j++){
  const a=1.41*j+.12*time,r=1.2+2.71*Math.sin(j*18.34);
  const [x,z]=tomb.at(Math.sin(a)*r,12.3+Math.cos(a)*r);
  const v=(j*.732+time*.33)%5.8;
  const p=(u,h)=>[x+side[0]*u,tomb.y+v+h,z+side[2]*u];
  quad(p(-.012,0),p(0,.022),p(.012,0),p(0,-.016),13,[1.47,.79,.31])
 }
 if(k!==3||t>=1.04)return;
 const rush=1-Math.pow(1-clamp(t/.22,0,1),3),fade=smoothGrade((t-.62)/.42);
 const scale=(.11+.29*rush)*(1-fade)*Math.min(1,aspect);
 const near=.43+(1-rush)*1.66+fade*.79,tilt=(haunt.side*.27)+.042*Math.sin(t*39);
 const px=Math.sin(haunt.offset)*(1-rush)*.88,py=Math.cos(haunt.offset)*(1-rush)*.82;
 function P(x,y,z){
  const u=px+scale*(x*Math.cos(tilt)-y*Math.sin(tilt)),v=py+scale*(x*Math.sin(tilt)+y*Math.cos(tilt)-.06);
  return cam.map((c,i)=>c+dir[i]*(near-z*scale)+side[i]*u+up[i]*v)
 }
 // Ragged cowl, jaw and reaching fingers all move with the head.
 const edge=(i,r,z)=>P(r*Math.cos(i*PI/14),r*1.32*Math.sin(i*PI/14),z);
 for(let i=0;i<28;i++){
  quad(edge(i,.47,.01),edge(i+1,.47,.01),edge(i+1,.78,-.32),edge(i,.78,-.32),13,i%2?[.16,.047,.071]:[.072,.047,.068]);
  quad(edge(i,.47,.01),edge(i+1,.47,.01),P(0,0,-.4),P(0,0,-.4),13,voidBone)
 }
 relic(P,.05+rush*(.22+.053*Math.sin(t*26)),true);
 for(const s of [-1,1])for(let j=0;j<4;j++){
  const x=s*(.51+.09*j),y=-.12-.14*j+.09*Math.sin(t*11+j);
  quad(P(x,-1,.02),P(x+.054,-1,.02),P(x+.049,y,.18),P(x,y,.18),13,ivoryBone);
  quad(P(x,y,.18),P(x+.049,y,.18),P(x+.049-s*.14,y+.114,.29),P(x-s*.14,y+.114,.29),13,chalk)
 }
}
