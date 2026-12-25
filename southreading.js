// South end of Sterling. Sources:
// library.yale.edu/visit-and-study/visit-information/host-event-sterling-memorial-library
// www.apicellabunton.com/project/digital-humanities-lab-yale-university/
// dhq-static.digitalhumanities.org/pdf/000479.pdf, figs. 2–3.
// Original atlas: projection, digital exhibit and perforated glass film.
function southArt(){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 fill(0,0,512,256,'#f1e7d1');
 fill(0,0,512,44,'#133458');g.fillStyle='#fff7e2';g.font='22px Georgia';g.fillText('International Room    /    Yale Library',18,30);
 for(let i=0;i<16;i++)fill(15+32*i,55,1,188,'#c1cabb');
 for(let i=0;i<7;i++)fill(15,55+31*i,482,1,'#c1cabb');
 const land=(p)=>{g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.closePath();g.fillStyle='#5a827c';g.fill()};
 land([29,98,63,74,108,68,143,85,174,84,154,104,120,110,95,136,134,158,100,151,74,119,48,92]);
 land([122,149,146,153,180,169,157,182,137,224,139,181,119,164]);
 land([164,65,199,57,195,80,174,88]);
 land([206,129,222,111,249,112,270,139,296,149,278,171,261,204,249,204,234,157,214,152]);
 land([210,104,254,74,292,71,349,56,461,79,418,100,384,125,388,149,351,121,333,152,313,116,285,140,271,112,245,103]);
 land([395,184,422,165,450,195,441,213,421,199,394,201]);
 fill(0,256,512,128,'#0f2a40');
 for(let i=0;i<8;i++)fill(12,271+10*i,22+17*((i*3)%5),5,'#84c8c2');
 for(let k=0;k<27;k++){
  const y=321+41*Math.sin(k*23),x=134+13*k;
  g.strokeStyle='#577784';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(275,316,134+13*((k*11)%27),341);g.stroke();
  fill(x-3,y-3,7,7,k%2?'#e5bf69':'#87c7de')
 }
 for(let i=0;i<35;i++)for(let j=0;j<9;j++)if((i*7+j*5+i*j)%11<3)fill(13+i*14,389+j*13,4,9,'#a6bbbf');
 return g.getImageData(0,0,512,512)
}
function southReading(i,a,b,c,d,t,B,P,slab,stop,book){
 const lab=i===13,mid=(a+c)/2,z=(b+d)/2,W=c-a,L=d-b,door=lab?-16.6:-33;
 const ink=[.085,.117,.135],oak=[.44,.25,.145],dark=[.243,.123,.059],wood=[.35,.186,.091],paper=[.91,.852,.71],cream=[.83,.768,.655],gilt=[.76,.55,.26],lit=[1.83,1.52,1.12],steel=[.47,.55,.57],red=[.68,.275,.094];
 // Faces look into the room. axis is the direction of the panel's right edge.
 function art(x,v,h,dx,dv,H,y0,y1){
  const put=(u,q)=>vertex(P(x+(u-.5)*dx,v+(u-.5)*dv,h+H*q),.01+u*.98,(y1+(y0-y1)*q)/512,66,white);
  put(0,0);put(1,0);put(1,1);put(0,0);put(1,1);put(0,1)
 }
 function screen(x,v,h,w,axis){
  const X=axis===0?1:0,D=axis===0?0:axis;
  B(x,v,h,w*X+.075,w*Math.abs(D)+.075,w*.496,ink);
  art(x+.044*D,v-.044*X,h+.035,w*X,w*D,w*.496-.07,259,381)
 }
 function chandelier(x,v,H,r){
  B(x,v,H,.055,.055,9.4-H,ink);
  for(let j=0;j<8;j++){
   const k=j*Math.PI/4,U=x+r*Math.cos(k),V=v+r*Math.sin(k);
   B(U,V,H,.135,.135,.42,lit);
   B(U,V,H-.082,.19,.19,.085,gilt);
   quad(P(U,V,H-.08),P(U,V,H),P(x,v,H+.27),P(x,v,H+.16),13,ink)
  }
  B(x,v,H-.2,.36,.36,.55,gilt)
 }
 function chair(x,v,s,turn=false){
  const dx=turn?s:0,dv=turn?0:s;
  B(x,v,.095,.068,.068,.41,ink);
  B(x,v,.09,.45,.39,.052,ink);
  B(x,v,.48,.5,.5,.095,lab?steel:dark);
  B(x+.21*dx,v+.21*dv,.56,turn?.092:.49,turn?.49:.092,.53,lab?ink:wood);
  const n=Math.abs(Math.round(x*13+v*7));
  if(n%5<2)castAt(P(x,v,.05),P(x-dx,v-dv,.05),lab&&!turn?'type':n%4===3?'talk':deskJobs[n%8],{sit:.5,table:.84,when:inRoom(i)})
 }
 function board(x,v,w,l,H=.805){
  B(x,v,H,w,l,.085,lab?cream:oak);
  for(let s of [-1,1])B(x+(w>l?s*(w/2-.2):0),v+(w<=l?s*(l/2-.2):0),.067,w>l?.11:w-.1,w>l?l-.1:.11,H-.067,lab?ink:wood)
 }
 slab(a,b,W,L,9.44,cream);
 slab(a+.38,b+.38,W-.76,L-.76,.058,lab?[.42,.382,.325]:[.38,.208,.154]);
 for(let k=0;k<=(lab?6:4);k++){
  const X=a+.3+(W-.6)*k/(lab?6:4);
  B(X,z,9.04,.26,L,.37,wood);
  B(X,z,8.97,.38,L,.09,oak);
  for(let side of [-1,1]){
   const V=z+side*(L*.5-.34);
   B(X,V,2.9,.38,.37,6.2,dark);
   for(let j=0;j<3;j++)B(X,V-side*.2*j,8.1+.27*j,.43,.52,.28,oak)
  }
 }
 for(let j=-2;j<=2;j++)B(mid,z+j*L*.196,9.14,W,.15,.25,wood);
 // Leaded upper lights above the wood book cupboards.
 for(let s of [-1,1]){
  const V=z+s*(L/2-.18),count=lab?10:5,dx=(W-.5)/count;
  B(mid,V,3.72,W,.19,.4,dark);B(mid,V-.1*s,3.64,W,.22,.085,gilt);
  for(let j=0;j<count;j++){
   const X=a+.25+(j+.5)*dx;
   if(s===(lab?1:-1)&&Math.abs(X-door)<dx*.5+1.6)continue;
   B(X,V,.06,dx,.12,3.55,wood);
   if(lab&&s>0){
    screen(X,V-.14,1.15,1.91,0);
    for(let k=-1;k<=1;k++)B(X+k*.51,V-.17,2.41,.36,.11,.47,[red,steel,gilt][k+1])
   }else book(X,V-.13*s,.31,dx-.19,.28,dark);
   B(X,V-.11*s,2.55,dx-.07,.36,.12,oak);
   for(let k=-1;k<=1;k++)B(X+.75*k,V-.095*s,2.8,.62,.1,.61,oak);
   if(lab&&s>0)continue;
   B(X,V,4.25,dx-.49,.16,3.81,white,18);
   for(let k=-1;k<=1;k++)B(X+.52*k,V-.115*s,4.23,.058,.085,3.9,cream);
   B(X,V-.115*s,6.21,dx-.43,.093,.083,cream);
   B(X,V-.14*s,4.09,dx-.28,.36,.15,paper)
  }
 }
 for(const side of [-1,1]){
  const X=mid+side*(W/2-.16);
  B(X,z,.05,.12,L,3.67,dark);
  B(X-.13*side,z,3.64,.31,L,.22,oak);
  for(let k=-1;k<=1;k++){
   const V=z+k*L*.265;
   B(X,V,4,.17,L*.234,4.48,white,18);
   B(X-.11*side,V,4,.08,.08,4.48,cream);
   B(X-.11*side,V,6.35,.08,L*.25,.08,cream)
  }
 }
 if(!lab){
  // U-shaped seminar arrangement opens onto the 138-inch display.
  const X=mid-.9;
  for(const s of [-1,1]){
   const V=z+s*1.18;
   board(X,V,8.2,.81);stop(X,V+s*.28,8.2,1.46);
   for(let k=-4;k<=4;k++){
    chair(X+.88*k,V+s*.69,s);
    B(X+.88*k,V,.897,.28,.36,.019,paper);
    B(X+.88*k,V-s*.29,.896,.17,.062,.028,ink)
   }
  }
  board(X+4.5,z,.8,3.17);stop(X+4.8,z,1.49,3.19);
  for(let k=0;k<4;k++)chair(X+5.18,z+(k-1.5)*.79,1,true);
  B(a+.35,z,1.21,.16,3.19,1.89,ink);
  art(a+.435,z,1.3,0,3.05,1.72,3,252);
  B(mid,z,3.68,.39,.33,.18,paper);B(mid,z,3.86,.056,.056,5.45,ink);
  for(const s of [-1,1])chandelier(mid+3.8*s,z,5.2,.76);
  return true
 }
 // Low foyer and relocated carved service desk.
 slab(c-5.33,b+.2,5.08,L-.4,3.91,wood);
 B(c-2.81,z-1.94,.08,3.46,1.08,.97,dark);
 B(c-2.81,z-1.94,1.05,3.6,1.17,.087,oak);
 for(let j=-2;j<=2;j++)B(c-2.81+.63*j,z-1.38,.23,.55,.055,.65,oak);
 stop(c-2.81,z-1.94,3.61,1.16);
 for(const x of [a+3.2,a+8.3,a+13.4,a+18.5,a+23.6])chandelier(x,z,5.47,.72);
 // Frameless sightlines through the steel Special Projects Cube. Perforations
 // leave transparent areas in the cutout pass without alpha sorting.
 const X=mid+1,V=z-.53;
 for(const s of [-1,1]){
  for(const h of [.08,3.16]){
   B(X+3.24*s,V,h,.086,4.38,.117,ink);
   B(X,V+2.18*s,h,6.54,.084,.117,ink)
  }
  for(let j=-2;j<=2;j++)B(X+1.62*j,V+2.18*s,.08,.05,.05,3.16,ink);
  for(let j=-1;j<=1;j++)B(X+3.24*s,V+1.09*j,.08,.05,.05,3.16,ink);
  for(let j=-1;j<=1;j++)art(X+j*2.16,V+2.175*s,1.08,2.16,0,.59,385,509);
  for(let j of [-1,1])art(X+3.235*s,V+j*1.09,1.08,0,2.18,.59,385,509);
  for(const side of [-1,1]){
   const U=X+1.42*s,D=V+side*1.52;
   board(U,D,2.48,.85);chair(U,D-.79*side,-side);
   B(U,D,.89,.09,.12,.44,ink);screen(U,D,1.16,1.03,0);
   B(U,D-side*.32,.904,.5,.16,.033,ink)
  }
 }
 for(const s of [-1,1]){
  // Glass cube doors and paired steel pulls.
  for(const q of [-1,1]){
   const U=X+s*3.24,D=V+q*.104;
   B(U+s*.09,D,.87,.036,.034,.75,steel);
   for(const h of [.91,1.58])B(U+s*.046,D,h,.105,.036,.035,steel)
  }
  for(let j=-3;j<=3;j++)B(X+j*.83,V+s*1.99,3.07,.66,.12,.048,lit)
 }
 stop(X,V,6.57,4.42);
 for(const u of [a+3.47,a+6.94,mid+7.71]){
  board(u,z,1.45,3.28);stop(u,z,2.59,3.28);
  for(const s of [-1,1])for(const k of [-1,0,1])chair(u+s*1.02,z+k*1.06,s,true)
 }
 screen(a+.367,z,1.02,3.36,1);
 for(const U of [a+4.76,mid+7.78]){
  B(U,b+1.32,.12,3,.92,.46,red);B(U,b+.93,.57,3,.21,.62,red);
  for(const s of [-1,1])B(U+s*1.41,b+1.35,.49,.21,.85,.34,red);
  stop(U,b+1.32,3,.92)
 }
 return true
}

