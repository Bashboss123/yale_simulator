// All coordinates are metres. Faces are parameterized along actual surveyed edges.
// Only matching named parts opt in. Campus polygons still govern collision and maps.
const landmarkLayers=24;
const chalk=[.84,.8,.7],sand=[.71,.65,.54],ash=[.5,.46,.39],charcoal=[.16,.19,.21],metal=[.27,.36,.35];
function detailPixels(n){
 const px=new Uint8ClampedArray(512*512*4);
 const noise=(x,y)=>((Math.imul((x+93)^Math.imul(y+81,9337),134775813)>>>15)%997)/997;
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
  let r,g,b,k=(j*512+i)*4,t=noise(i,j)-.5;
  if(n<=17){
   const h=n===15?32:16,row=j/h|0,w=n===15?(row%3?64:128):64,xx=(i+row%2*w/2)%512;
   const s=xx%w,y=j%h,f=noise(xx/w|0,row)-.5;
   let v=f*(n===15?39:28)+14*t+2*Math.sin(i*.23+j*.03);
   if(n===15){r=172+v;g=163+v;b=147+v}
   else if(n===16){r=166+v;g=126+v;b=92+v}
   else{r=137+v;g=65+v*.73;b=48+v*.54}
   if(y<1.8||s<1.6){r=104+t*10;g=95+t*10;b=85+t*10}
   else if(y===2){r+=17;g+=16;b+=14}
  }else if(n===18){
   // Leaded lights, alternating diamond panes, transoms and carved tracery.
   let x=i%128,v=(i+j*2)%64,u=(i-j*2+1024)%64,st=noise((i+j*2)>>6,(i-j*2)>>6);
   let light=23*st+16*Math.sin(j/149)+t*7;
   r=34+light;g=51+light;b=65+light;
   if(st>.92){r+=59;g+=24;b-=9}
   if(v<3||u<3){r=25;g=33;b=36}
   if(x<9||x>121||j%166<8){r=164;g=152;b=130}
   if(j<182&&j>65&&Math.abs(Math.hypot(x-64,(j-181)*.53)-58)<5){r=200;g=188;b=165}
   if(j<74&&Math.abs(Math.hypot(x-64,j-38)-28)<5){r=188;g=178;b=156}
  }else if(n===19){
   let x=i%256,y=j%118,v=12*t+10*Math.sin(i*1.4)+6*Math.cos(i*.32);
   r=88+v;g=50+v*.7;b=30+v*.5;
   if(x<10||y<9||x>246){r=38;g=25;b=18}
   if(x>23&&x<233&&y>22&&y<103){r*=.67;g*=.67;b*=.67}
   if((j>221&&j<239||j>420&&j<438)&&x<164){r=30;g=29;b=25}
   if(Math.abs(i-256)>17&&Math.abs(i-256)<30&&j>300&&j<350){r=211;g=162;b=78}
  }else if(n===20){
   let x=i%128,y=j/512,v=21*noise(i>>7,0)+8*Math.sin(i*.028+j*.007);
   r=90-64*y+v;g=130-86*y+v;b=148-84*y+v;
   if(j<45||j>478||x<7||j>341&&j<349){r=39;g=39;b=40}
   if(x===7||x===8){r=157;g=145;b=134}
   if(j<90){r*=.72;g*=.72;b*=.72}
  }else if(n===22){
   // Cool sky, reflected treetops, warm light strips and vertical mullions.
   const u=i%128,v=j/512,l=noise(i>>7,3),q=14*l+7*Math.sin(i*.025)+t*3;
   r=99-54*v+q;g=157-78*v+q;b=184-91*v+q;
   if(v>.52+.048*Math.cos(i*.04)+.018*Math.sin(i*.23)){r*=.74;g*=.82;b*=.74}
   if(l>.54&&v>.27){r+=49;g+=22;b-=6}
   if((j===157||j===158||j===159)&&u>13&&u<116){r=255;g=220;b=162}
   if(u<4||j>505||j<5||j>366&&j<371){r=36;g=51;b=55}
   if(u===4||u===5){r=151;g=164;b=169}
  }else{
   let x=i%128,y=j%128;
   const v=12*noise(i>>7,j>>7)+20*Math.cos(j*.005);
   r=48+v;g=66+v;b=72+v;
   if(x<6||y<7){r=24;g=28;b=30}
   if(i<12||i>500||Math.abs(i-256)<10||j<13||j>500){r=180;g=169;b=144}
  }
  px[k]=r;px[k+1]=g;px[k+2]=b;px[k+3]=255
 }
 return px
}
function landmarkFace(a,b,y){
 let len=dist(a,b),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
 // Positive depth faces outside. Normalize winding so the same trim works on any edge.
 const pt=(x,h,z=0)=>[a[0]+dx*x-dz*z,y+h,a[1]+dz*x+dx*z];
 const light=.815+.27*Math.max(0,dx*.84+dz*.54);
 function face(x,h,w,v,z,t,c=white,u=1,r=1){
  quad(pt(x-w/2,h,z),pt(x+w/2,h,z),pt(x+w/2,h+v,z),pt(x-w/2,h+v,z),t,shade(c,light),u,r)
 }
 function block(x,h,w,v,z,d,c=chalk,t=13){
  const l=x-w/2,r=x+w/2,f=z+d,k=h+v;
  face(x,h,w,v,f,t,c,t==13?1:w/4,t==13?1:v/4);
  for(const i of [l,r])quad(pt(i,h,z),pt(i,h,f),pt(i,k,f),pt(i,k,z),t,shade(c,i===l?.63:.81),t==13?1:d/4,t==13?1:v/4);
  quad(pt(l,k,z),pt(r,k,z),pt(r,k,f),pt(l,k,f),13,c);
  quad(pt(l,h,z),pt(r,h,z),pt(r,h,f),pt(l,h,f),13,shade(c,.54))
 }
 function band(h,v=.26,d=.29,c=chalk){block(len/2,h,len+.02,v,-.035,d,c)}
 function finial(x,h,z,w,v){
  const p=[pt(x-w/2,h,z-w/2),pt(x+w/2,h,z-w/2),pt(x+w/2,h,z+w/2),pt(x-w/2,h,z+w/2)],q=pt(x,h+v,z);
  for(let j=0;j<4;j++)quad(p[j],p[(j+1)%4],q,q,13,shade(chalk,[.59,.77,1,.83][j]));
  block(x,h+v-.09,.16,.24,z-.08,.16)
 }
 function pier(x,h,v,w,d,tip=0){
  block(x,h,w,v,-.05,d,sand);
  block(x,h,w*.55,v-.2,d-.06,.13,chalk);
  block(x,h+v-.41,w+.18,.31,-.05,d+.24);
  if(tip)finial(x,h+v-.1,d*.5,w,tip)
 }
 // Pointed Gothic openings, built in layers for a shadowed reveal and raised archivolt.
 function lancet(x,h,w,v,z=.05,t=18,trim=.17){
  const rise=Math.min(.69*w,v*.48),spring=h+v-rise;
  function archLayer(offset,depth,color,mat){
   let half=w/2+offset;
   const P=(q,high)=>pt(x+half*q,high?spring+(rise+offset)*Math.sqrt(Math.max(0,1-Math.abs(q)))*(1-.15*Math.abs(q)):h-offset,depth);
   function put(q,top){const p=P(q,top);vertex(p,(q+1)/2,top?1-(p[1]-y-h+offset)/(v+2*offset):1,mat,shade(color,light))}
   let steps=w>4?20:10;
   for(let i=0;i<steps;i++){
    let u=i*2/steps-1,r=(i+1)*2/steps-1;
    put(u,0);put(r,0);put(r,1);put(r,1);put(u,1);put(u,0)
   }
  }
  archLayer(trim*1.24,z,ash,13);archLayer(trim,z+.026,chalk,13);
  archLayer(trim*.43,z+.05,charcoal,13);archLayer(0,z+.075,white,t);
  block(x,h-trim*1.34,w+trim*3,.19,z,.27,chalk)
 }
 function canopy(x,h,w,d){
  quad(pt(x-w/2,h,d),pt(x+w/2,h,d),pt(x+w/2,h+.68,0),pt(x-w/2,h+.68,0),13,[.055,.17,.37]);
  block(x,h-.24,w,.25,d-.06,.1,[.035,.103,.245]);
  block(x,h-.24,w,.036,d+.045,.04,[.87,.74,.46])
 }
 return {pt,len,face,block,band,pier,finial,lancet,canopy}
}
// Construct a pitched roof from a pair of eaves in a local facade frame.
function slateRoof(f,x,z,w,d,h,r,c){
 const A=f.pt(x-w/2,h,z),B=f.pt(x+w/2,h,z),C=f.pt(x+w/2,h,z-d),D=f.pt(x-w/2,h,z-d);
 const E=f.pt(x,h+r,z),F=f.pt(x,h+r,z-d);
 quad(A,D,F,E,2,shade(c,2.7),d/5,w/8);quad(B,C,F,E,2,shade(c,3.45),d/5,w/8);
 quad(A,B,E,E,15,1,w/5,r/4);quad(D,C,F,F,15,.83,w/5,r/4);
 f.block(x,h+r-.05,.28,.22,z-d,d,metal);
 for(let j=2;j<d-1;j+=3.8)for(let side of [-1,1]){
  const e=x+side*w*.5;
  quad(f.pt(e,h+.055,z-j),f.pt(x,h+r+.055,z-j),f.pt(x,h+r+.055,z-j-.105),f.pt(e,h+.055,z-j-.105),13,metal)
 }
}
function stoneWings(f,h,t,inside){
 const {len:L,face,band,pier,block}=f;
 if(L<2.9)return;
 const gym=t===16;
 band(.44,.55,.19,ash);band(h-.76,.44,.43);band(h-1.08,.26,.26,ash);
 if(L<4)return;
 let n=Math.max(1,Math.round(L/(gym?6.1:5.2))),w=L/n;
 band(gym?6.7:5.25,.31,.32);
 for(let i=0;i<n;i++){
  const x=(i+.5)*w;
  face(x,1.45,w*.53,gym?4.65:3.28,.065,21,white,1,1);
  face(x,gym?7.7:6.1,w*.69,h-(gym?9.45:7.95),.085,6,[1.09,1.06,1]);
  if(!inside&&i>0){
   pier(i*w,.3,h+.56,.86,.85,i%3===1?1.1:0);
   block(i*w,.2,1.17,5.05,.1,1.14,sand)
  }
 }
}
// High Street elevation, based on the Yale viewbook (pp. 74–75) and
// Yale Library's architectural history. Small reliefs are stylized.
// Projecting carved ribs. Vary the limestone voussoirs and return their
// intrados to the glass plane so the reveals read from the side too.
function archivolt(f,x,spring,r,rise,z,gauge){
 for(const side of [-1,1]){
  const P=(t,d,depth)=>f.pt(x+side*(r+d)*(1-t*t),spring+(rise+d)*t*(.85+.15*t*t),depth);
  for(let i=0;i<10;i++){
   const a=i/10,b=a+.098;
   quad(P(a,0,z),P(b,0,z),P(b,gauge,z),P(a,gauge,z),13,i%3?sand:chalk);
   quad(P(a,0,z),P(b,0,z),P(b,0,z-.13),P(a,0,z-.13),13,ash);
   quad(P(a,gauge,z),P(b,gauge,z),P(b,gauge,z-.13),P(a,gauge,z-.13),13,chalk)
  }
 }
}
function bronzeSconce(f,x,y,z){
 const {pt,block}=f,dark=[.14,.16,.15];
 block(x,y-.27,.26,.87,z,.12,dark);
 block(x,y-.18,.09,.11,z,.64,metal);
 block(x,y-.16,.1,.17,z+.53,.1,dark);
 const P=(i,r,h)=>pt(x+r*Math.cos(PI*i/3),y+h,z+.58+r*Math.sin(PI*i/3));
 for(let i=0;i<6;i++){
  quad(P(i,.16,0),P(i+1,.16,0),P(i+1,.235,.62),P(i,.235,.62),13,[1.68,1.38,.82]);
  quad(P(i,.18,0),P(i+.16,.18,0),P(i+.16,.25,.62),P(i,.25,.62),13,dark);
  quad(P(i,.28,.62),P(i+1,.28,.62),P(i+1,.04,.84),P(i,.04,.84),13,i%2?metal:dark)
 }
 block(x,y+.81,.08,.16,z+.54,.08,dark)
}
function sterlingFront(f,h,c){
 const {len:L,pt,face,block,band,pier}=f;
 const w=(L-2)/4;
 // The projecting reading rooms have four large traceried bays, a deep
 // horizontal parapet, stepped buttresses and a much lower basement register.
 band(.42,.56,.26,ash);band(4.3,.32,.44);band(h-1.44,.39,.45,ash);
 band(h-.97,.24,.54);band(h-.18,.31,.52);
 for(let i=0;i<=4;i++){
  let x=1+i*w;
  pier(x,.3,h+1.1,1.27,1.26,1.5);
  block(x,.21,1.71,4.22,.08,1.75,sand);
  block(x,4.41,1.84,.24,.02,1.94);
  block(x,4.61,1.44,5.68,.07,1.49,sand);
  block(x,10.21,1.55,.2,.01,1.67);
  for(let d of [-.45,.45])block(x+d,11.3,.15,6.18,1.12,.32);
  if(i===4)continue;
  x+=w/2;
  const span=w-1.95;
  face(x,1.23,span,2.6,.04,21);
  block(x,4.98,span+.53,9.99,.01,.22,ash);
  face(x,5.22,span,9.5,.26,18);
  for(let j=-1;j<=1;j++)block(x+span*j/4,5.2,.145,9.59,.27,.18);
  for(let k of [5.02,9.51,13.1,14.69])block(x,k,span+.48,.19,.21,.31);
  for(let j=0;j<4;j++){
   let u=x+(j-1.5)*span/4;
   archivolt(f,u,13.54,span/8-.096,.99,.435,.083);
   block(u,5.23,.053,7.84,.276,.058,sand)
  }
  for(const j of [-1,1])block(x+j*span*.5,5.12,.14,9.61,.18,.31);
  for(let j=-1;j<=1;j++)block(x+j*w/3,h+.09,w*.22,.56,-.27,.62,sand)
 }
 // Low slate pitched roof parallel to the front, behind the stone parapet.
 for(const [z,tint] of [[-.6,2.7],[-18,3.4]])
  quad(pt(0,h+.06,z),pt(L,h+.06,z),pt(L,h+3.15,-9),pt(0,h+3.15,-9),2,shade(c,tint),L/5,2);
 block(L/2,h+3.1,L,.15,-9.15,.3,metal)
}
function sterlingEntry(f,c){
 const {pt,len:L,face,block,pier,lancet,finial}=f,m=L/2;
 // High Street reference: Yale Library's 1932 entrance photograph
 // https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/nave
 // Stone screen conceals the nave roof. Six stained lights are recessed
 // behind a series of archivolts, above two shallow segmental portals.
 buildNave(f);
 slateRoof(f,m,-2.6,L-.35,48,17.14,4.55,c);
 block(m,16.87,L,6.18,-3.25,3.27,white,15);
 face(m,16.87,L,6.18,-3.26,15,white,L/4,1.55);
 block(m,22.78,L+.1,.37,-3.31,3.85,sand);
 const bronze=[.24,.22,.17],darkStone=[.39,.36,.31];
 function niche(x,y,w,v,z){
  block(x,y,w,v,z,.19,ash);
  for(let i of [-1,0,1])block(x+i*w*.34,y+.08,w*.095,v-.09,z+.18,.17,sand);
  block(x,y+v-.26,w+.08,.29,z,.48,darkStone);
  for(let i of [-2,-1,0,1,2])block(x+i*w*.19,y+v-.52,w*.1,.31,z+.35,.16,ash);
  finial(x,y+v,z+.21,w*.95,w*1.25)
 }
 for(const side of [-1,1]){
  const x=m+side*6.83;
  block(x,-.5,4.18,23.41,.01,1.56,white,15);
  block(x,22.58,4.23,.49,.05,1.85,sand);
  block(x,8.7,4.2,.22,1.4,.38,ash);
  for(let k=-2;k<=2;k++)block(x+k*.77,21.9,.44,.68,1.51,.26,ash);
  niche(m+side*5.61,9.69,1.49,3.14,1.56);
  niche(m+side*5.61,16.25,1.14,2.87,1.56);
  const post=m+side*4.89;
  block(post,-.31,.98,8.42,.04,2.21,sand);
  block(post,.04,1.17,.61,1.62,.82,ash);
  niche(post,5.34,.97,2.55,2.21);
  for(let k of [-1,1])block(post+k*.28,.43,.135,4.92,2.2,.23);
  for(let h of [1.03,2.4,4.91,5.22])block(post,h,1.04,.16,1.74,.76)
 }
 // The recessed great window and the stepped soffit of its pointed arch.
 lancet(m,6.54,6.27,8.49,.045,18,.09);
 for(let j=-3;j<=3;j++){
  const x=m+j*1.045;
  block(x,6.15,j===0?.28:.13,8.61-Math.abs(j)*.95,.12,.32,sand)
 }
 for(let j=-2.5;j<=2.5;j++){
  const x=m+j*1.045;
  face(x,6.69,.89,4.26,.18,44,[1.52,1.49,1.37],.42,1);
  for(let row=0;row<2;row++){
   const h=11.55+row*1.24;
   if(row&&Math.abs(j)>2)continue;
   for(let k=0;k<16;k++){
    const P=(i,r)=>pt(x+r*Math.cos(i*PI/8),h+1.34*r*Math.sin(i*PI/8),.36);
    quad(P(k,.36),P(k+1,.36),P(k+1,.46),P(k,.46),13,sand)
   }
  }
  archivolt(f,x,11.75,.468,2.81-.91*Math.abs(j),.43,.074)
 }
 for(let j=0;j<10;j++){
  const r=3.18+j*.157,z=.42+j*.155;
  archivolt(f,m,11.19,r,3.9+j*.251,z,.17);
  for(let side of [-1,1])block(m+side*(r+.08),6.33,.17,4.87,z-.16,.16,j%3===1?ash:sand)
 }
 block(m,17.59,9.66,5.33,.035,1.64,white,15);
 sterlingScreen(f);
 // Double doors retain the moving oak leaves and original clearance.
 for(let side of [-1,1]){
  const x=m+side*2.24;
  block(x,3.58,3.73,.94,.01,.07,bronze);
  block(x,4.68,4.47,1.92,.04,2.01,sand);
  for(let j=0;j<6;j++){
   const r=1.69+.107*j,z=.34+j*.34;
   for(let sign of [-1,1])block(x+sign*(r+.055),-.29,.116,3.65,z-.35,.36,j%2?ash:sand);
   const P=(i,a,d)=>pt(x+(r+a)*i,3.36+(.43+j*.19+a)*(1-i*i),d);
   for(let k=-10;k<10;k++){
    const u=k/10,v=u+.1;
    quad(P(u,0,z),P(v,0,z),P(v,.19,z),P(u,.19,z),13,j%2?chalk:sand);
    quad(P(u,0,z),P(v,0,z),P(v,0,z-.345),P(u,0,z-.345),13,j%2?ash:darkStone);
    quad(P(u,.19,z-.01),P(v,.19,z-.01),P(v,1.5,z-.01),P(u,1.5,z-.01),13,sand)
   }
  }
  for(let k=-1;k<=1;k++){
   const u=x+k*1.31;
   block(u,4.91,1.22,1.69,2.04,.12,ash);
   block(u,5,1.11,1.53,2.15,.05,sand);
   for(let t=-2;t<=2;t++)block(u+t*.186,5.19,.091,.48+.16*((k+t+3)%4),2.19,.068,chalk);
   block(u,6.52,1.29,.17,2.02,.27)
  }
  for(let i=0;i<4;i++){
   const z=2.47+i*.61;
   block(m+side*5.17,0,.074,1.02,z,.08,charcoal);
   if(i<3)block(m+side*5.17,1,.087,.087,z,.62,charcoal)
  }
 }
 block(m,-.61,.78,7.66,-.08,2.49,sand);
 block(m,.13,1.01,.46,1.9,.71,ash);
 block(m,3.29,.92,.28,2.24,.56);
 block(m,3.57,.61,1.61,2.4,.29,sand);
 for(let j=-2;j<=2;j++)block(m+j*.11,3.58,.065,1.03,2.68,.13);
 block(m,5.15,.47,.54,2.42,.31,ash);
 block(m,5.19,.33,.34,2.72,.11);
 for(let side of [-1,1])block(m+side*.18,4.68,.35,.34,2.67,.24);
 niche(m,5.77,.76,1.45,2.31);scholarPortal(f);sterlingCarving(f)
}
function gymEntry(f,h){
 const {len:L,lancet,block,canopy,face,pier}=f,m=L*.5;
 for(let j of [-1,1]){
  pier(m+j*5,0,h+.65,1.18,1,1.48);
  for(let k of [7.1,10.25,13.35]){
   let x=m+j*k;
   face(x,1.3,1.8,4.5,.09,21);
   lancet(x,7.54,2.08,13,.11,18,.19);
   block(x,7.54,.1,12.64,.19,.15);
   for(let v of [10.8,14.2,17.6])block(x,v,2.22,.12,.19,.18);
   archivolt(f,x,19.105,1.04,1.435,.34,.13);
  }
 }
 lancet(m,.43,7.52,11.68,.12,18,.52);
 for(let j=-1;j<=1;j++)face(m+j*2.18,.17,2.06,4.29,.33,19);
 canopy(m,4.44,8.76,2.81);
 archivolt(f,m,6.921,3.76,5.189,.53,.36);
 for(let j=-2;j<=2;j++){
  block(m+j*1.25,4.85,.145,6.95-1.26*Math.abs(j),.21,.21);
  block(m+j*1.35,12.81,.14,8.93,.104,.22)
 }
 for(const side of [-1,1]){
  bronzeSconce(f,m+side*5,3.14,1.13);
  block(m+side*4.23,.05,.13,4.18,2.54,.15,metal)
 }
 for(let i=-5;i<=5;i++)block(m+i*.78,4.21,.036,.22,2.855,.025,[.82,.7,.5]);
 for(let y of [15.8,18.83,21.74])block(m,y,6.96,.15,.08,.33);
 face(m,12.78,6.74,8.97,.09,6,[1.13,1.13,1.13]);
 block(m,12.41,8.41,.29,0,.42);
 for(let j of [-1,1])block(m+j*4.45,1.2,.14,6.9,.89,.14,metal)
}
function gymPavilion(f,h){
 const {len:L,lancet,block,canopy,pier}=f,m=L*.5;
 block(m,h-.2,L,4.45,-7,7.01,white,16);
 for(let j of [-1,1])pier(m+j*(m-.7),0,h+5.4,1.34,1.33,1.37);
 lancet(m,7.82,L*.52,17.42,.14,18,.32);
 lancet(m,.43,3.88,6.35,.15,19,.36);canopy(m,3.67,5.91,2.3);
 for(let i=-2;i<=2;i++)block(m+i*2.08,h+4,2.1,1.25-Math.abs(i)*.38,-.69,1.13);
 block(m,7.05,L,.47,-.07,.55)
}
function gymTower(f,h){
 const {len:L,face,block,pier,band,lancet}=f;
 const n=L>22?5:4,w=(L-3.36)/n;
 for(const y of [24.3,28,41.42,h-8,h-2.5,h-.38])band(y,.39,.5);
 for(let i=0;i<n;i++){
  const x=1.68+(i+.5)*w;
  face(x,24.85,w*.66,2.64,.071,21);
  lancet(x,28.97,w*.65,11.91,.06,18,.19);
  lancet(x,42.21,w*.65,9.85,.06,18,.19);
  for(let y of [29,42.26]){
   block(x,y,.135,y===29?11.52:9.4,.15,.2);
   block(x,y+4.2,w*.68,.145,.15,.22)
  }
  for(let r of [-1,1])face(x+r*w*.171,h-7.16,w*.26,4.19,.08,6);
  block(x,h-.06,w*.61,.8,-.35,.65);
 }
 for(let i=0;i<=n;i++){
  let x=1.68+i*w;
  pier(x,23.3,h-22.25+(i===0||i===n?.5:0),1.01,.95,.75);
  block(x,23.25,1.32,5.5,.11,1.1,sand)
 }
 for(let x of [.42,L-.42])block(x,23.2,.82,h-21.48,-.36,.91,sand)
}
function kline(f,h,i){
 const {pt,len:L,band,face,block}=f;
 // Recessed curtain wall behind the rounded brick shafts.
 const broad=i===3||i===9,end=i===0||i===6;
 const bays=broad?6:end?3:L>7?2:0;
 if(!bays){band(h-.44,.44,.19,sand);return}
 const pitch=L/bays,level=(h-15.6)/12;
 face(L/2,.13,L,7.74,.065,20,[.68,.74,.78],bays,1);
 for(let k=0;k<12;k++){
  const y=7.92+k*level;
  face(L/2,y,L,level-.48,.06,20,[.83,.9,.94],bays,1);
  block(L/2,y+level-.61,L,.48,0,.45,[.56,.46,.4]);
  face(L/2,y+level-.18,L,.19,.46,13,[.79,.71,.6]);
 }
 // Bronze vertical glazing bars with projecting caps and recessed dark
 // undersides below each floor slab.
 for(let k=1;k<=12;k++)block(L/2,7.92+k*level-.71,L,.11,.05,.31,charcoal);
 for(let b=0;b<bays;b++){
  const x=(b+.5)*pitch;
  for(let k=-1;k<=1;k++){
   const u=x+k*pitch*.25;
   block(u,.14,.07,h-8.09,.061,.116,charcoal);
   block(u,h-7.32,.078,6.19,.062,.16,metal);
  }
  block(x,h-2.24,pitch,.095,.08,.18,metal)
 }
 // Panoramic top floor and its overhanging cornice.
 face(L/2,h-7.6,L,6.54,.06,20,[1.17,1.15,1.12],bays,1);
 band(h-7.89,.55,.81);band(h-1.11,.74,.92,ash);band(h-.36,.36,.96,sand);
 for(let b=0;b<=bays;b++){
  let x=clamp(b*pitch,.56,L-.56);
  const R=(b===0||b===bays) ? .72 : .83;
  const at=(a,y,r)=>pt(x+r*Math.cos(a),y,.02+r*Math.sin(a));
  for(let j=0;j<8;j++){
   let a=PI*j/8,b=a+PI/8;
   const tone=.64+.5*Math.max(0,Math.cos(a-1));
   for(let [bot,top,r] of [[-2,7.92,R*1.19],[7.92,h-7.86,R]]){
    quad(at(a,bot,r),at(b,bot,r),at(b,top,r),at(a,top,r),17,tone,.115,(top-bot)/3.6)
   }
  }
  block(x,h-7.6,.43,6.67,-.02,.53,ash);
  block(x,7.36,2*R+.33,.6,-.01,1.02,sand);
 }
 if(broad){
  block(L/2,4.32,8,.39,-.04,2.3,metal);
  face(L/2,0,5.9,4.2,.15,20,white,2,1);
  for(const k of [-1,1]){
   const x=L/2+k*2.1;
   block(L/2+k*3.56,-.96,.13,5.44,2,.13,metal);
   block(x,0,2.27,3.35,.16,.17,charcoal);
   for(const j of [-1,1]){
    face(x+j*.535,.16,.97,3.06,.345,22,white,.25,1);
    block(x+j*.118,1.03,.04,.76,.35,.09,[.91,.77,.48]);
   }
   block(x,4.246,1.78,.074,1.07,.14,[1.6,1.36,.93])
  }
 }
}
function landmarkBuilding(o){
 const kind=courtModel(o);if(kind)return courts(o,kind);
 const lib=o.name==='Sterling Memorial Library',gym=o.name==='Payne Whitney Gym',kt=o.name==='Kline Biology Tower';
 if(!lib&&!gym&&!kt)return false;
 const tower=o.h>34,p=o.p,[x,z]=center(p),h=o.h;
 const y=lib&&!tower&&p.length===27?ground(...center([p[21],p[22]])):ground(x,z),mat=lib?15:gym?16:17;
 group(x,z);
 const rings=[p,...o.holes||[]];
 for(const ring of rings){
  const reverse=(ring.reduce((s,a,i)=>{let b=ring[(i+1)%ring.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===p);
  for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length];if(reverse)[a,b]=[b,a];
   if(dist(a,b)<.025)continue;
   if(lib&&!tower&&ring!==p)continue;
   const f=landmarkFace(a,b,y),L=f.len,base=tower&&!kt?(lib?16:22):Math.min(-2,ground(...a)-y-1,ground(...b)-y-1);
   if(lib&&!tower&&p.length===27&&ring===p&&[19,20,22,23].includes(i)){
    cloisterReturn(f,base);continue
   }
   if(lib&&!tower&&ring===p&&i===21&&L>16){
    f.face(L/2,3.96,L,h-3.96,0,mat,white,L/4,(h-3.96)/4);
    for(const j of [-1,1])f.face(L/2+j*(L/2+4.06)/2,base,L/2-4.06,3.96-base,0,mat,white,1,1.6);
    f.face(L/2,base,.84,3.96-base,0,mat,white,.25,1.6)
   }else f.face(L/2,base,L,h-base,0,mat,white,L/4,(h-base)/4);
   if(kt)kline(f,h,i);
   else if(tower){if(lib){sterlingStack(f,h);if(i===1)stackCrown(f,h)}else gymTower(f,h)}
   else if(lib&&ring===p&&i===21&&L>16)sterlingEntry(f,o.color||charcoal);
   else if(lib&&ring===p&&(i===17||i===25)&&L>26)sterlingFront(f,h,o.color||charcoal);
   else if(gym&&i===15&&L>26)gymEntry(f,h);
   else if(gym&&(i===13||i===17)&&L>10)gymPavilion(f,h);
   else stoneWings(f,h,mat,ring!==p);
   if(gym&&!tower&&(i===11||i===19)){
    for(let j=0;j<4;j++){
     let cx=(j+.5)*L/4;
     f.block(cx,h+.03,L/4-3,.77,-44,37,ash);
     for(let k=0;k<8;k++)f.block(cx,h+.78,L/4-3.5,.12,-43.4+k*4.53,4.16,[.44,.54,.56])
    }
   }
  }
 }
 if(lib&&!tower&&p.length===27){
  // Cut back the high roof over both low entrance galleries.
  const q=p.slice(),corner=(a,b)=>[a[0]-.873*b,a[1]-.487*b];
  q[19]=corner(p[19],9.6);q[20]=corner(p[20],9.6);
  q[23]=corner(p[23],9.6);q[24]=corner(p[24],9.6);
  for(const [a,b] of [[18,19],[19,20],[23,24],[24,25]]){
   const f=landmarkFace(q[b],q[a],y);
   f.face(f.len/2,7.5,f.len,9.5,0,15,white,f.len/4,2.4);
   f.band(16.65,.39,.34)
  }
  roof([q,[[11.2,5.8],[38.6,5.8],[38.6,35],[11.2,35]].map(v=>naveXY(...v)),[[-16,53],[20,53],[20,70],[-16,70]].map(v=>naveXY(...v))],y+h,13,o.color||charcoal)
 }else roof(rings,y+h,13,o.color||charcoal);
 if(lib&&!tower&&p.length===27){
  // Separate ridges along the Wall Street range and the west side of the stacks.
  const north=landmarkFace(p[13],p[12],y);
  slateRoof(north,north.len/2,-2,55,15,h+.03,3.7,o.color||charcoal);
  const back=landmarkFace(p[9],p[8],y);
  for(let x of [11,28,40]){
   back.block(x,h,1.9,3.6,-5,2.1,white,15);
   back.block(x,h+3.45,2.28,.37,-5.19,2.48)
  }
 }
 if(kt){
  let f=landmarkFace(p[0],p[1],y);
  // Mechanical enclosures and roof screen, aligned to the short end.
  f.block(f.len/2,h+.01,12,1.25,8,34,ash);
  for(let k=0;k<4;k++)f.block(f.len/2,h+1.26,9,.45,10+7.8*k,6.4,[.67,.68,.65])
 }
 return true
}
