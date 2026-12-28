// Local frame aligned with the four corners of the uploaded Beinecke outline.
// Ground level is walkable. Stairs and mezzanine share this coordinate frame.
const bkOrigin=campusXY(180.5,-242.225),bkC=Math.cos(.5),bkS=Math.sin(.5);
const bkCases=[[-6.3,13.6,4.25,1.2],[6.3,13.6,4.25,1.2],
 [-6.3,-13.6,4.25,1.2],[6.3,-13.6,4.25,1.2]];
for(const s of [-1,1])for(const j of [-1,0,1])if(s<0)bkCases.push([s*8.44,j*6.1,1.1,3.35]);
function beineckePass(x,z){
 if(!campusActive)return 0;
 const a=x-bkOrigin[0],b=z-bkOrigin[1];
 if(Math.abs(a)>25||Math.abs(b)>26)return 0;
 const signed=a*bkC+b*bkS,u=Math.abs(signed),v=-a*bkS+b*bkC,w=Math.abs(v);
 if(u>13.85||w>20.62)return 0;
 if(u<5.06&&w<9.51||u>10.91&&u<13.36&&w>17.67&&w<20.18)return -1;
 if(Math.abs(u-10.7)<.34&&w<17.96&&(signed<0||w>1.81)||Math.abs(w-17.6)<.34&&u<11)return -1;
 if(signed>5.64&&signed<9.43&&w>=bkStart&&w<bkEnd&&!bkStairs(signed,v))return -1;
 for(const [i,j,W,D] of bkCases)if(Math.abs(signed-i)<W/2+.26&&Math.abs(v-j)<D/2+.26)return -1;
 return 1
}
// Procedural shelves let the tower display thousands of volumes without
// adding a mesh per book. Layer 11 uses the renderer's alpha-test for glass.
function beineckePixels(n){
 const out=new Uint8ClampedArray(512*512*4);
 let seed=436;
 function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
 const palette=[[118,51,34],[101,54,30],[152,89,42],[193,148,89],[67,52,37],[151,55,36],[37,75,64],[35,47,64],[177,112,56]];
 if(n===9){
  for(let row=0;row<8;row++){
   for(let left=0;left<512;){
    const w=6+Math.floor(10*rand()),gap=4+Math.floor(17*rand()),c=palette[Math.floor(rand()*palette.length)],gold=rand()>.16;
    for(let y=0;y<64;y++)for(let x=0;x<w&&x+left<512;x++){
     const k=((row*64+y)*512+x+left)*4;
     const t=y>=60?[67,49,34]:y<gap?[28,23,21]:gold&&(y===gap+4||y===gap+13||y===55)?[234,179,79]:c;
     let light=(.76+.47*Math.sin(Math.PI*(x+.4)/w)+rand()*.16)*(x===0?.48:1);
     for(let i=0;i<3;i++)out[k+i]=t[i]*light+[15,20,23][i];
     out[k+3]=255
    }
    left+=w
   }
  }
  return out
 }
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
  const k=(512*j+i)*4;
  if(n===11){
   const d=(i+Math.floor(j*.47))%512;
   out[k]=166;out[k+1]=201;out[k+2]=213;
   out[k+3]=d<3||d>44&&d<50||i<2||j<2?160:0
  }else{
   const x=i*.01227185,y=j*.01227185;
   const wave=Math.sin(3*x+2*y)+.63*Math.sin(5*y-x)+.32*Math.sin(6*x+9*y)+.11*Math.sin(24*x-18*y);
   const v=10*wave+rand()*9-27*Math.exp(-13*Math.abs(wave+.5))-15*Math.abs(Math.sin(x+y));
   out[k]=249+v*.58;out[k+1]=235+v*.81;out[k+2]=208+v;out[k+3]=255
  }
 }
 return out
}
function beineckeBuilding(o){
 if(o.name!=='Beinecke Library'||o.p.length!==4)return false;
 const [cx,cz]=bkOrigin,y=ground(cx,cz),top=o.h,base=top-13.6;
 const stone=[.68,.66,.62],steel=[.23,.24,.25],brass=[.67,.5,.26],wood=[.36,.21,.12],glow=[1.38,1.17,.79];
 const pt=(x,h,z)=>[cx+bkC*x-bkS*z,y+h,cz+bkS*x+bkC*z];
 function box(x,z,w,d,b,h,c){
  const [a,,g]=pt(x,b,z);
  cube(a,y+b,g,w,d,h,13,c,.5)
 }
 function flat(x,z,w,d,h,c,t=13){
  quad(pt(x-w/2,h,z-d/2),pt(x+w/2,h,z-d/2),pt(x+w/2,h,z+d/2),pt(x-w/2,h,z+d/2),t,c)
 }
 group(cx,cz);
 flat(0,0,27.2,40.8,.035,[.6,.56,.5]);
 flat(0,0,21.4,35.2,.046,[.8,.75,.66]);
 for(let j=-8;j<=8;j++)flat(0,j*2,21.4,.021,.049,stone);
 for(let j=-5;j<=5;j++)flat(j*2,0,.021,35.2,.05,stone);
 for(let i of [-1,1])for(let j of [-1,1]){
  box(i*12.15,j*18.95,1.83,1.83,-.18,base+.19,stone);
  box(i*12.15,j*18.95,2.31,2.31,base-.55,.55,steel)
 }
 // Ceiling and porch soffits. The center stays open to the six stack floors.
 flat(0,0,27.2,40.8,top,stone);
 flat(0,0,27.2,40.8,top-.23,[.97,.88,.72]);
 
 for(let i of [-1,1]){
  flat(0,i*16.3,27.2,8.2,base-.29,[.46,.42,.35]);
  flat(i*11.4,0,4.4,24.4,base-.29,[.46,.42,.35]);
  for(let k=-6;k<=6;k++)flat(i*9.6,k*2,.24,.24,base-.302,glow);
  for(let k=-4;k<=4;k++)flat(k*2,i*15.8,.24,.24,base-.302,glow);
 }
 for(let side=0;side<4;side++){
  const long=side%2===1,sign=side<2?1:-1;
  const P=(u,h,d)=>long?pt(sign*d,h,-sign*u):pt(sign*u,h,sign*d);
  const Q=(u,h,d,w,v,t,c,repeat=1)=>quad(P(u-w/2,h,d),P(u+w/2,h,d),P(u+w/2,h+v,d),P(u-w/2,h+v,d),t,c,repeat,1);
  const bar=(x,d,w,depth,b,h,c)=>long?box(sign*d,-sign*x,depth,w,b,h,c):box(sign*x,sign*d,w,depth,b,h,c);
  const N=long?15:10,R=long?13.6:20.4;
  for(let j=0;j<5;j++)for(let i=0;i<N;i++){
   const u=(i+.5-N/2)*2.72,h=base+(j+.5)*2.72;
   const shadeFactor=.97+.035*Math.sin(i*13+j*31);
   Q(u,h-1.36,R-.28,2.72,2.72,10,shade(white,shadeFactor));
   Q(u,h-1.36,R-.315,2.72,2.72,10,shade([1.24,.89,.56],shadeFactor));
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
   for(let k=0;k<4;k++){
    const point=(index,s,d)=>{let [a,b]=corners[index%4];return P(u+a*s,h+b*s,d)};
    for(let inward=0;inward<2;inward++){
     const d=inward?R-.61:R,r=inward?R-.33:R-.26;
     quad(point(k,1.36,d),point(k+1,1.36,d),point(k+1,1.12,r),point(k,1.12,r),13,
      shade(inward?[.62,.53,.42]:stone,[1.26,1.06,.61,.87][k]))
    }
   }
  }
  const W=long?35.2:21.4,D=long?10.7:17.6;
  for(let s of [-1,1]){
   const gap=side===1?2.14:0;
   Q(s*(W/4+gap/2),.06,D,W/2-gap,base-.06,11,white,5);
   if(gap){
    bar(s*gap,D,.12,.17,.06,base-.06,steel);
    bar(s*2.18,D+.75,.12,1.54,2.68,.11,brass);
    bar(s*2.18,D+1.48,.08,.11,0,2.7,brass);
    bar(s*1.868,D,.54,.08,.06,2.64,steel)
   }
  }
  const n=long?16:10;
  for(let i=0;i<=n;i++){
   const u=W*(i/n-.5);
   if(side===1&&Math.abs(u)<2.14)continue;
   bar(u,D,.079,.128,0,base,steel)
  }
  bar(0,D,W,.14,2.69,.1,steel);
  if(side===1){bar(0,D,4.25,.15,2.83,.98,steel);bar(0,D+.75,4.54,1.65,2.77,.09,brass)}
  // Gallery edge and metal railings.
  // Bronze mullions, illuminated shelves, and reflected streaks on the enclosure.
  const tw=long?18.4:9.5,td=long?4.75:9.2;
  for(let floor=0;floor<6;floor++){
   const b=.27+floor*2.83;
   Q(0,b,td,tw,2.84,9,[1.22,1.13,1],long?7:4);
   Q(0,b,td+.043,tw,2.83,11,[.82,.87,.91],long?7:4);
   bar(0,td+.04,tw+.16,.16,b,.155,steel);
   bar(0,td+.1,tw+.1,.08,b+.156,.035,glow)
  }
  bar(0,td,tw,.23,0,.31,steel);
  const bays=long?14:8;
  for(let k=0;k<=bays;k++)bar(tw*(k/bays-.5),td+.06,.065,.13,.15,17.19,steel);
  bar(0,td,tw+.2,.25,17.21,top-.23-17.21,steel) // stop beneath the roof slab
 }
 buildMezzanine(pt,box,flat);
 // Museum cases with leather covers, open pages and gilt-edged vitrines.
 for(const [x,z,w,d] of bkCases){
  box(x,z,w-.29,d-.29,.05,.76,wood);
  box(x,z,w,d,.81,.1,steel);
  const along=w>d;
  for(let i=-1;i<=1;i++){
   const X=x+(along?i*1.19:0),Z=z+(along?0:i*.96);
   box(X,Z,.71,.53,.92,.064,i===1?wood:[.43,.15,.1]);
   for(let s of [-1,1]){
    box(X+s*.164,Z,.31,.49,.985,.038,[.95,.85,.62]);
    for(let j=-4;j<=4;j++)flat(X+s*.164,Z+j*.04,.21,.011,1.026,wood)
   }
  }
  flat(x,z,w,d,1.28,white,11);
  for(const i of [-1,1]){
   box(x+i*w/2,z,.024,d,1.28,.03,brass);
   box(x,z+i*d/2,w,.024,1.28,.03,brass);
   for(const j of [-1,1])box(x+i*w/2,z+j*d/2,.026,.026,.9,.38,brass)
  }
 }
 return true
}
