// South end of Sterling: the International Room and the Franke Digital Humanities Lab,
// both under canted plaster ceilings with strapwork. Sources:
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
 const ink=[.085,.117,.135],oak=[.44,.25,.145],dark=[.243,.123,.059],wood=[.35,.186,.091],paper=[.91,.852,.71],cream=[.96,.905,.80],gilt=[.76,.55,.26],lit=[1.83,1.52,1.12],steel=[.47,.55,.57],red=[.68,.275,.094];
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
 // Urn-shaped glasses with bronze bands, hung from curved arms below a turned stem.
 function chandelier(x,v,H,r){
  const n=lab?6:8,bronze=[.33,.27,.18],glass=[1.74,1.56,1.2];
  smlTurned(P,x,v,7,[[H-.3,.02],[H-.24,.07,bronze],[H-.16,.03,bronze],[H-.08,.2,bronze],[H+.1,.24,shade(bronze,1.3)],[H+.16,.12,bronze],[H+.5,.05,bronze],[H+1.05,.025,shade(bronze,1.4)],[9.4,.025,bronze]]);
  for(let j=0;j<n;j++){
   const k=j*2*PI/n,U=x+r*Math.cos(k),V=v+r*Math.sin(k);
   smlTurned(P,U,V,7,[[H-.2,.05],[H-.1,.135,glass],[H+.06,.17,glass],[H+.13,.18,bronze],[H+.24,.14,glass],[H+.26,.03,bronze]]);
   for(let q=0;q<3;q++){const p=t=>P(x+(U-x)*(.2+.8*t),v+(V-v)*(.2+.8*t),H+.12+.22*Math.sin(PI*t)),A=p(q/3),Z=p((q+1)/3);quad(A,Z,[Z[0],Z[1]+.035,Z[2]],[A[0],A[1]+.035,A[2]],13,bronze)}
   quad(P(x,v,H+1.05),P(x,v,H+1.08),P(U,V,H+.28),P(U,V,H+.25),13,bronze)
  }
 }
 function chair(x,v,s,turn=false){
  const dx=turn?s:0,dv=turn?0:s;
  const at=(o,r,h)=>P(x-dx*o-dv*r,v-dv*o+dx*r,h),box=(o,r,h,w,l,t,C)=>turn?B(x-dx*o,v+dx*r,h,w,l,t,C):B(x-dv*r,v-dv*o,h,l,w,t,C);
  if(!lab)smlChair((o,r,h,w,l,t,C)=>box(-o,r,h,w,l,t,C),.062,.46,wood,[.115,.10,.10]);
  else{
   // Upholstered shell on a swivel base with castors.
   const wool=[.50,.455,.41];
   for(const w of [[.52,.045],[.045,.52]])box(0,0,.12,...w,.035,ink);for(const [o,r] of [[.25,0],[-.25,0],[0,.25],[0,-.25]])box(o,r,.062,.05,.05,.06,ink);
   smlTurned((u,q,h)=>P(x+u,v+q,h),0,0,6,[[.15,.03],[.44,.03,steel]]);box(.02,0,.44,.46,.47,.06,wool);
   const back=(r,h)=>at(-.2-.05*(1-(r/.24)**2)-(h-.5)*.16,r,h);
   for(let q=0;q<4;q++){const l=-.24+q*.12,r=l+.12,k=[.88,1.04,1.04,.92][q];quad(back(l,.5),back(r,.5),back(r,.94),back(l,.94),13,shade(wool,k));quad(at(-.2,l,.5),at(-.2,r,.5),back(r,.62),back(l,.62),13,shade(wool,.8))}
  }
  const n=Math.abs(Math.round(x*13+v*7));
  if(n%5<2)castAt(P(x,v,.05),P(x-dx,v-dv,.05),lab&&!turn?'type':n%4===3?'talk':deskJobs[n%8],{sit:.5,table:.84,when:inRoom(i)})
 }
 function board(x,v,w,l,H=.805){
  B(x,v,H+.03,w,l,.055,lab?[.50,.30,.165]:oak);
  for(let s of [-1,1])B(x+(w>l?s*(w/2-.2):0),v+(w<=l?s*(l/2-.2):0),.067,w>l?.11:w-.1,w>l?l-.1:.11,H-.067,lab?ink:wood)
 }
 const kit=smlKit(i,B,P,stop),bays=lab?10:5,dx=(W-.5)/bays,sill=3.72;
 slab(a+.38,b+.38,W-.76,L-.76,.062,lab?[.66,.485,.29]:[.225,.275,.335]);
 // The ceiling slopes up from both long walls to a flat crown, with plaster ribs
 // at the piers and low relief between them.
 const fold=[[-1,8.12],[-.74,8.92],[-.42,9.36],[.42,9.36],[.74,8.92],[1,8.12]],at=(x,q,h=0)=>P(x,z+fold[q][0]*L/2,fold[q][1]-h);
 for(let j=0;j<5;j++){
  const deep=Math.hypot((fold[j+1][0]-fold[j][0])*L/2,fold[j+1][1]-fold[j][1]);
  quad(at(a,j),at(c,j),at(c,j+1),at(a,j+1),65,shade([1.06,1.01,.90],[.9,.96,1,.96,.9][j]),Math.round(W/2.6),deep/2.6)
 }
 for(let k=0;k<=bays;k++){
  const X=clamp(a+.25+k*dx,a+.5,c-.5);
  for(let j=0;j<5;j++)for(const [w,h] of [[.34,.09],[.14,.17]]){
   quad(at(X-w,j,h),at(X+w,j,h),at(X+w,j+1,h),at(X-w,j+1,h),13,shade(cream,w<.2?1.05:.98));
   for(const s of [-1,1])quad(at(X+s*w,j,h),at(X+s*w,j,0),at(X+s*w,j+1,0),at(X+s*w,j+1,h),13,shade(cream,.84))
  }
  for(const s of [-1,1]){const V=z+s*(L/2-.3);B(X,V,sill,.72,.36,4.4,shade(cream,.97));B(X,V-s*.06,7.86,.84,.5,.3,cream);B(X,V-s*.04,7.66,.62,.42,.2,shade(cream,.9))}
 }
 for(const f of [kit.south,kit.north])for(let j=0;j<bays;j++){
  // Tall leaded windows between the piers, over panelled book cupboards.
  const X=a+.25+(j+.5)*dx,s=f===kit.south?-1:1,V=z+s*(L/2-.18),shut=s===(lab?1:-1)&&Math.abs(X-door)<dx*.5+1.6,g={x:X,w:Math.min(1.7,dx-.95),h:4.35,top:7.7};
  kit.skin(f,sill,8.2,.2,cream,{holes:lab&&s>0?[]:[g],from:X-dx/2,to:X+dx/2});
  if(!(lab&&s>0))kit.glazed(f,g,{o:.2,lights:2,bars:[5.45,6.6]});
  B(X,V-.05*s,3.36,dx,.42,.14,oak);B(X,V-.09*s,3.5,dx,.5,.1,shade(oak,1.15));kit.crest(f,X-dx/2,X+dx/2,3.6,.52,oak);
  for(let q=0;q<Math.round(dx/.3);q++)f.box(X-dx/2+.15+q*.3,3.16,.17,.15,.3,.06,q%2?shade(oak,1.15):shade(oak,.85));
  if(shut){kit.skin(f,.05,3.4,.2,[.86,.71,.56],{id:linOak,from:X-dx/2,to:X+dx/2});continue}
  B(X,V,.06,dx,.12,3.3,wood);
  if(lab&&s>0){
   // Wall displays alternate with shelves of new books set face out.
   if(j%2){screen(X,V-.14,1.2,1.95,0);kit.face(f,X-dx/2+.2,X+dx/2-.2,.2,.2,1.05,1.05,.27,shade(oak,.95),13,1)}
   else for(let y=0;y<4;y++){f.box(X,.5+y*.62,dx-.3,.04,.2,.34,oak);for(let q=0;q<7;q++){const u=X-dx/2+.34+q*(dx-.62)/6.4;f.box(u,.54+y*.62,.2,.3+.05*((q*3+y)%3),.27,.03,[red,[.24,.34,.42],[.74,.65,.42],[.28,.40,.33],[.83,.80,.72]][(q*2+y*3)%5])}}
  }else book(X,V-.13*s,.31,dx-.19,.28,dark);
  B(X-dx/2+.06,V-.12*s,.06,.16,.44,3.3,oak);B(X,V-.11*s,2.55,dx-.07,.36,.1,oak);
  for(let q=-1;q<=1;q++)B(X+dx*.3*q,V-.2*s,2.7,dx*.27,.02,.42,shade(oak,.88))
 }
 for(const f of [kit.west,kit.east]){
  const g={x:z,w:Math.min(4.2,L*.46),h:4.1,top:8.2},inner=f.doors.length>0;
  kit.panelling(f,3.6,{o:.24,tone:[.86,.71,.56]});kit.skin(f,3.6,8.2,.2,cream,{holes:inner?[]:[g]});kit.skin(f,8.2,9.4,.2,cream);
  if(!inner)kit.glazed(f,g,{o:.2,lights:5,bars:[5.4,6.8]})
 }
 if(!lab){
  // U-shaped seminar arrangement opens onto the 138-inch display.
  const X=mid-1.45;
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
 for(const u of [a+2.82,a+7.7,mid+6.95]){
  board(u,z,1.45,3.28);stop(u,z,2.59,3.28);
  for(const s of [-1,1])for(const k of [-1,0,1])chair(u+s*1.02,z+k*1.06,s,true)
 }
 screen(a+.367,z,1.02,3.36,1);
 for(const U of [a+5.2,mid+7.0]){
  for(const q of [-1,0,1]){B(U+q*.94,b+1.36,.3,.91,.84,.16,shade(red,1.1));B(U+q*.94,b+1,.44,.91,.2,.4,red)}B(U,b+1.32,.12,3,.9,.18,shade(red,.8));
  for(const s of [-1,1])B(U+s*1.45,b+1.35,.12,.14,.9,.5,shade(red,.92));
  stop(U,b+1.32,3,.92)
 }
 return true
}

