// Gilmore is the former second court. The upper deck has its own collision
// surface so circulation to the stack side and the ground entrance stays open.
let gilUp=false;
const gilDesks=[];
function gilRise(x,z){
 const q=smlXY(x,z);if(!q)return 0;
 const [u,d]=q;
 if(gilUp)return 4.14;
 if(u<21||u>29||Math.abs(d-57.8)>1.57)return 0;
 return Math.min(23,Math.ceil((29-u)*23/8))*.18
}
function gilWalk(x,z){
 const [u,d]=smlXY(x,z),[a,b]=smlXY(player.x,player.z);
 const mid=Math.abs(d-57.8),on=a>=21&&a<=29&&Math.abs(b-57.8)<1.6;
 if(gilUp){
  if(u>21)return mid<1.24;
  if(u<10.65||d<50.18||d>65.4||u>20.65&&mid>1.24)return false;
  return !gilDesks.some(([X,D,w,l])=>Math.abs(u-X)<w&&Math.abs(d-D)<l)
 }
 if(on){
  if(u<21)return mid<1.24;
  if(u<29)return mid<1.24;
 }
 if(u>=20.82&&u<=29&&mid<1.73)return a>=29&&mid<1.24;
 return null
}
function gilStep(p){
 const q=smlXY(p.x,p.z);if(!q)return;
 const [u,d]=q;
 if(u>=21||u<10||d<49.6||d>66){gilUp=false;return}
 if(u>20.78&&Math.abs(d-57.8)<1.26&&gilOnFlight)gilUp=true
}
let gilOnFlight=false;
function specialRoom(i,a,b,c,d,t,B,P,slab,stop,book){
 const oak=[.5,.287,.152],wood=[.32,.171,.083],ink=[.124,.162,.17],gold=[.87,.62,.26],lamp=[1.77,1.56,1.13],paper=[.91,.84,.68],green=[.067,.275,.206],steel=[.52,.45,.375],stone=[.76,.69,.56];
 const W=c-a,L=d-b,m=(a+c)/2,n=(b+d)/2;
 function desk(x,z,len,base=0,score=false){
  B(x,z,base+.81,1.44,len,.095,oak);
  for(const s of [-1,1]){
   B(x,z+s*(len/2-.29),base+.06,1.22,.16,.76,wood);
   for(let k=z-len/2+.64;k<z+len/2;k+=1.35){
    smlChair((X,Z,h,w,l,H,C)=>B(x+s*(.98+X),k+Z,h,w,l,H,C),base+.08,.42,wood,score?[.12,.22,.39]:[.3,.12,.09]);
    B(x+s*.4,k,base+.91,.38,.54,.031,paper);
    if(score){
     B(x+s*.126,k,base+.91,.063,.47,.056,ink);
     const sheet=(u,v)=>P(x+s*(.4+v),k+s*u,base+.945);
     gilTile(sheet(-.25,.18),sheet(.25,.18),sheet(.25,-.18),sheet(-.25,-.18),0)
    }
   }
   const D=z+s*len*.24;
   B(x,D,base+.91,.043,.043,.51,gold);
   B(x,D,base+1.4,.23,.64,.068,lamp);
   B(x,D,base+1.47,.3,.69,.12,score?steel:green)
  }
  if(base)gilDesks.push([x,z,1.38,len/2+.2]);else stop(x,z,2.49,len)
 }
 function ring(x,z,y,r){
  B(x,z,y,.04,.04,9.44-y,ink);
  for(let k=0;k<12;k++){
   const u=x+r*Math.sin(k*PI/6),v=z+r*Math.cos(k*PI/6);
   B(u,v,y-.16,.145,.145,.38,lamp);
   for(const h of [y-.2,y+.23])B(u,v,h,.22,.22,.05,ink);
   B(u,v,y+.28,.023,.023,9.15-y,ink)
  }
 }
 if(t==='music'){
  gilDesks.length=0;
  slab(a+.25,b+.25,W-.5,L-.5,.067,[.37,.368,.319]);
  for(let x=10.25;x<43;x+=2.25)for(let z=49.9;z<64.1;z+=2.25){
   const F=(i,j)=>P(x+2.25*i,z+2.25*j,.073);
   gilTile(F(0,0),F(1,0),F(1,1),F(0,1),2,[.88,.93,.92])
  }
  // Shallow roof, longitudinal clerestories and tapered steel bents.
  const profile=k=>[n+L*.5*Math.sin(k),6.47+8.46*Math.cos(k)];
  for(let k=-16;k<16;k++){
   const [v,h]=profile(k*PI/32),[u,y]=profile((k+1)*PI/32);
   const glass=Math.abs(k+.5)>8&&Math.abs(k+.5)<13;
   if(glass)for(let j=0;j<29;j++){
    const x=a+W*j/28;
    quad(P(x-.033,v,h-.041),P(x+.033,v,h-.041),P(x+.033,u,y-.041),P(x-.033,u,y-.041),13,steel)
   }
   quad(P(a,v,h),P(c,v,h),P(c,u,y),P(a,u,y),13,glass?[1.44,1.61,1.72]:[.84,.809,.72]);
   B(m,v,h-.1,W,.084,.135,steel)
  }
  for(let j=0;j<=7;j++){
   const x=a+.41+(W-.82)*j/7;
   for(let k=-16;k<16;k++){
    const [v,h]=profile(k*PI/32),[u,y]=profile((k+1)*PI/32),r=.21+.33*Math.abs(k)/16;
    for(const side of [-.115,.115])quad(P(x+side,v,h),P(x+side,u,y),P(x+side,u,y-(.21+.33*Math.abs(k+1)/16)),P(x+side,v,h-r),13,steel);
    const R=.21+.33*Math.abs(k+1)/16;
    quad(P(x-.19,v,h-r),P(x+.19,v,h-r),P(x+.19,u,y-R),P(x-.19,u,y-R),13,[.36,.3,.245]);
    for(const s of [-1,1])quad(P(x+s*.19,v,h-r),P(x+s*.19,u,y-R),P(x+s*.19,u,y-R+.08),P(x+s*.19,v,h-r+.08),13,steel)
   }
   for(const side of [-1,1])B(x,n+side*(L/2-.25),.05,.37,.46,6.61,steel)
  }
  for(const x of [a+.18,c-.18])B(x,n,9.4,.11,L,5.65,white,smlBuff);
  // The retained windows sit below the spring of the new steel roof.
  function bay(x,z,toward,h){
   const F=(u,v,e=0)=>P(x+u,z+toward*e,h+v);
   gilTile(F(-1,0),F(1,0),F(1,2.45),F(-1,2.45),1,[.91,.94,.94]);
   B(x,z,.0+h-.17,2.48,.5,.17,stone);
   for(const side of [-1,1]){
    B(x+side*1.08,z,h,.17,.28,2.45,stone);
    for(let j=0;j<8;j++){
     const arc=(i,r)=>F(side*r*Math.cos(i*PI/16),2.45+r*1.16*Math.sin(i*PI/16),.11);
     quad(arc(j,1),arc(j+1,1),arc(j+1,1.19),arc(j,1.19),13,stone);
     quad(arc(j,1),arc(j+1,1),F(0,2.45,.11),F(0,2.45,.11),13,[.47,.57,.61])
    }
   }
   for(let j=-1;j<=1;j++)B(x+j*.49,z+toward*.13,h,.079,.13,j===0?3.59:3.37,stone);
   B(x,z+toward*.13,h+1.84,2.06,.15,.088,stone)
  }
  for(let j=0;j<7;j++){
   const x=a+.41+(W-.82)*(j+.5)/7;
   bay(x,b+.29,1,x<18?5.01:2.33);
   if(x>29)bay(x,d-.29,-1,2.33)
  }
  for(const X of [a+.3,c-.3]){
   const sign=X<m?1:-1;
   for(const z of [52.95,57.8,62.65]){
    const V=(u,h)=>P(X,z+u,h);
    gilTile(V(-1.13,6.22),V(1.13,6.22),V(1.13,9.48),V(-1.13,9.48),1);
    for(let k=-2;k<=2;k++)B(X+sign*.05,z+.57*k,6.19,.21,.098,3.35,stone);
    for(const y of [6.07,9.45])B(X,z,y,.4,2.62,.14,stone)
   }
  }
  // Raised gallery and private carrels.
  B(15.57,n,3.86,10.86,L-.35,.32,oak);
  for(const x of [11.5,16.8,20.4])for(const z of [51,64.6]){
   B(x,z,.08,.29,.29,3.79,steel);stop(x,z,.29,.29)
  }
  for(const z of [53.15,62.45])for(const x of [13.25,17.6]){
   desk(x,z,3.02,4.14,true);
   B(x,z,5.04,.09,3.04,.72,oak);
   for(let j=-1;j<=1;j++)B(x,z+1.5*j,5.04,1.48,.062,.6,oak)
  }
  for(const s of [-1,1]){
   B(20.86,n+s*4.77,5.16,.11,6.37,.11,oak);
   for(let k=0;k<13;k++)B(20.86,n+s*(1.58+k*.52),4.18,.05,.06,1.02,steel)
  }
  // Twenty-three 18 cm risers. Leave the lower floor clear under the gallery.
  for(let k=0;k<23;k++){
   const x=29-(k+.5)*8/23,y=(k+1)*.18;
   B(x,n,y-.225,.352,3.1,.267,[.318,.325,.311]);
   const tread=(u,v)=>P(x+u,n+v,y+.045);
   gilTile(tread(-.171,-1.51),tread(.171,-1.51),tread(.171,1.51),tread(-.171,1.51),2);
   B(x+.155,n,y+.043,.034,3.08,.015,gold);
   for(const s of [-1,1]){
    const D=n+s*1.54;
    B(x,D,.05,.355,.112,y+.06,k%4===3?wood:oak);
    if(k%3===0)B(x,D,y,.065,.065,1.06,steel);
    const rail=(X,Y)=>P(X,D,Y);
    // Narrow green edges imply clear glass while retaining stair sightlines.
    if(k%3===0)B(x,D,y+.07,.018,.034,.92,[.296,.57,.55]);
    quad(rail(x-.177,y+.22),rail(x+.177,y+.04),rail(x+.177,y+.085),rail(x-.177,y+.265),13,[.38,.58,.58]);
    for(const v of [-.048,.048])quad(P(x-.177,D+v,y+1.13),P(x+.177,D+v,y+.95),P(x+.177,D+v,y+1.06),P(x-.177,D+v,y+1.24),13,oak);
    quad(rail(x-.177,y+1.12),rail(x+.177,y+.94),rail(x+.177,y+1),rail(x-.177,y+1.18),13,steel)
   }
  }
  for(const x of [24,28.6,33.2,37.8,41.4])for(const z of [52.95,62.65]){
   desk(x,z,3.62,0,true);
   // An oak pylon and a pole carry each broad reflector.
   B(x,z,.91,.17,.3,.62,wood);B(x,z,1.5,.07,.07,3.62,[.68,.67,.62]);
   for(let j=0;j<16;j++){
    const t=j*PI/8,u=t+PI/8;
    const Q=(r,h)=>P(x+.49*Math.cos(r),z+.49*Math.sin(r),h);
    quad(Q(t,5.1),Q(u,5.1),Q(u,5.28),Q(t,5.28),13,steel);
    quad(Q(t,5.1),Q(u,5.1),P(x,z,5.07),P(x,z,5.07),13,lamp)
   }
  }
  for(const x of [12,16.2,19.45]){
   book(x,62,.09,.54,5.08,wood);stop(x,62,.54,5.08)
  }
  B(12.84,53.48,.08,3.31,1.16,1.04,oak);stop(12.84,53.48,3.31,1.16);
  for(const x of [12,13.6]){B(x,53.4,1.11,.14,.14,.31,ink);B(x,53.41,1.38,.78,.09,.49,ink)}
  return true
 }
 if(t==='scores'){
  slab(a,b,W,L,8.7,stone);
  B(m,69.71,.1,W,.19,3.4,wood);B(m,69.34,2.31,W,.55,.095,oak);
  for(let j=0;j<6;j++){
   const x=12+j*3.12;
   for(const h of [2.5,3.58]){
    B(x,69.67,h,2.9,.16,1.03,oak);
    gilTile(P(x-1.32,69.57,h+.06),P(x+1.32,69.57,h+.06),P(x+1.32,69.57,h+.98),P(x-1.32,69.57,h+.98),3)
   }
   B(x,68,4.3,.034,.034,4.4,ink);B(x,68,4.21,2.15,.25,.09,lamp)
  }
  for(let x=12;x<28;x+=3.12){book(x,69,.07,2.96,.5,wood);stop(x,69,2.96,.5)}
  return true
 }
 if(t==='starr'){
  slab(a,b,W,L,14.33,stone);slab(a+.65,b+.75,W-1.3,L-1.5,.063,[.416,.254,.187]);
  for(let k=0;k<8;k++){
   const z=b+(k+.5)*L/8;
   B(m,z,12.7,W,.34,.58,wood);
   for(const s of [-1,1]){
    const x=m+s*2.42;
    desk(x,z,4.9);
    B(x,z,6.14,.044,.044,6.57,ink);
    B(x,z,5.68,.45,.45,.7,lamp);B(x,z,6.39,.53,.53,.12,ink)
   }
  }
  return true
 }
 if(t==='club'){
  slab(a,b,W,L,9.46,paper);slab(a+1,b+1,W-2,L-2,.08,[.37,.241,.182]);
  for(let j=0;j<5;j++){
   const x=a+(j+.5)*W/5;
   ring(x,n,5.88,.71);
   if(j===2||j===3){desk(x,n,6);continue}
   for(const z of [n-3.62,n+3.62])for(const side of [-1,1]){
    const X=x+side*1.12;
    B(X,z,.11,1.08,1.26,.44,green);B(X+side*.48,z,.5,.24,1.26,.83,green);
    for(const k of [-1,1])B(X,z+k*.56,.48,1.08,.17,.33,green);
    stop(X,z,1.08,1.26);
    if(side>0){
     B(x,z,.11,.69,.76,.54,wood);B(x,z,.65,.055,.055,.58,gold);
     B(x,z,1.15,.46,.46,.39,lamp);stop(x,z,.69,.76)
    }
   }
  }
  return true
 }
 if(t==='lounge'){
  slab(a,b,W,L,5.83,stone);
  for(const z of [10,17.5,25,32])desk(m,z,3.1);
  return true
 }
 if(t==='court'){
  for(let k=1;k<14;k++)B(m,b+2*k,.05,W,.025,.023,stone);
  for(const [x,z,h] of [[24,20,8],[33,29,5],[16,28,5]]){
   B(x,z,.08,.48,.52,h,wood);stop(x,z,.52,.52);
   for(let k=0;k<14;k++){
    const U=x+2.06*Math.sin(k*2.4),D=z+2.08*Math.cos(k*2.4),Y=h+1.5*Math.sin(k);
    for(let j=0;j<6;j++){
     const leaf=(r,v)=>P(U+r*Math.cos(v),D+r*Math.sin(v),Y);
     quad(leaf(2,j*PI/3),leaf(2,(j+1)*PI/3),P(U,D,Y+1.84),P(U,D,Y+1.84),13,[.17,.34+.035*(k%4),.15])
    }
   }
  }
  for(let k=0;k<32;k++){
   const x=24+2.46*Math.cos(k*PI/16),z=20+2.46*Math.sin(k*PI/16);
   B(x,z,.48,.57,.57,.15,oak);B(x,z,.08,.16,.16,.41,ink);stop(x,z,.57,.57)
  }
  return true
 }
 return false
}

function visitGilmore(){
 visitSpot(naveXY(39.1,57.8),naveXY(20,57.8),'Irving S. Gilmore Music Library',.185)
}
// Gilmore, light court infill. Photo references
// https://www.hoadleymartinez.com/yale-music-library
// https://www.yalealumnimagazine.com/blog_posts/4242-music-to-the-eyes
function gilArt(){
 const g=canvas(512).getContext('2d');
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 rect(0,0,256,256,'#fff4d5');g.fillStyle='#282119';g.font='bold 17px Georgia';g.textAlign='center';g.fillText('Andante',128,24);
 for(let j=0;j<6;j++){
  const y=38+j*36;
  for(let k=0;k<5;k++)rect(15,y+4*k,226,1,'#594938');
  for(let k=0;k<16;k++){
   const X=25+k*13,Y=y+18-2*((k*k+j*11+k*j)%10);
   g.fillStyle='#27201d';g.beginPath();g.ellipse(X,Y,3.7,2.5,-.31,0,2*Math.PI);g.fill();
   rect(X+2,Y-13,1.55,13,'#191613');
   if(k%4===3)rect(X+7,y,1.5,17,'#30251e')
  }
 }
 rect(256,0,256,256,'#3d4143');
 for(let j=0;j<26;j++)for(let k=-1;k<15;k++){
  const x=256+19*k+(j%2)*9.5,y=j*10+5;
  g.fillStyle=['#a3b2b6','#d1dae0','#c6b58e','#abc4ca','#adc1c7','#c5ccd5'][(k*k+j*7+k*j+90)%6];
  if(x<265||x>503)continue;
  g.beginPath();g.moveTo(x,y-8.8);g.lineTo(x+8.3,y);g.lineTo(x,y+8.8);g.lineTo(x-8.3,y);g.fill()
 }
 for(let y=0;y<256;y+=3)for(let x=0;x<256;x+=4){
  const v=(x*11+y*13+x*y*3)%19;
  rect(x,y+256,4,3,'rgb('+(84+v)+','+(80+v)+','+(74+v)+')')
 }
 rect(256,256,256,256,'#ece5d0');
 for(let j=0;j<3;j++){
  const x=263+j*82;
  rect(x,263,78,242,['#284853','#842f25','#343747'][j]);
  rect(x+5,270,68,225,'#ead49c');rect(x+7,273,64,220,['#284853','#842f25','#343747'][j]);
  g.fillStyle='#f6e8c3';g.font='bold 13px Georgia';g.fillText(['BACH','DEBUSSY','PRICE'][j],x+39,320,60);
  g.font='italic 10px Georgia';g.fillText(['Suites','Préludes','Sonata'][j],x+39,345);
  for(let k=0;k<5;k++)rect(x+18,393+k*4,42,1,'#ddba74')
 }
 return g.getImageData(0,0,512,512)
}
function gilTile(a,b,c,d,slot,tint=white){
 const u=(slot%2)*.5+.009,v=Math.floor(slot/2)*.5+.009;
 const V=(p,i,j)=>vertex(p,u+.482*i,v+.482*j,68,tint);
 V(a,0,1);V(b,1,1);V(c,1,0);V(c,1,0);V(d,0,0);V(a,0,1)
}

