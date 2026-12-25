// West courtyard elevation and public study gallery. Dimensions inside are interpretive.
// Study and lab references: Pelli Clarke Pelli project photographs, Yale News DSC_7549,
// Yale Quantitative Biology yale-sciences-building-160113, and Yale Alumni Magazine IMG_8028.
let hillYsb=null;
function hillYsbLevel(x,z){
 const h=hillYsb;
 if(!h||Math.abs(x-h.X)>35||Math.abs(z-h.Z)>35)return null;
 const [u,d]=h.local(x,z);
 if(Math.abs(u)>h.W||d>18.5||d< -3.55)return null;
 if(d<0){
  if(Math.abs(u)>3.52)return null;
  const low=stairHeight(...h.at(u,-3.55));
  return h.Y+(h.Y-low)*d/3.55
 }
 return h.Y
}
function hillYsbPass(x,z){
 if(hillYsbLevel(x,z)===null)return 0;
 const {local,W,blocks}=hillYsb,[u,d]=local(x,z);
 if(d<-.42)return 1;
 if(Math.abs(u)>W-.39||d>18.1||(d<.42&&Math.abs(u)>1.63))return -1;
 for(const [a,b,l,w] of blocks)if(Math.abs(u-a)<l/2+.14&&Math.abs(d-b)<w/2+.14)return -1;
 return 1
}
function hillYsbVisit(){
 if(hillYsb)visitSpot(hillYsb.at(0,-6.2),hillYsb.at(0,8),'Yale Science Building · Enter the study gallery',.065)
}
function hillYsbBuild(o){
 if(courtModel(o)!=='science')return false;
 const p=o.p,y=ground(...center(p)),f=landmarkFace(p[3],p[4],y),L=f.len,w=L/15;
 const a=Math.atan2(p[4][1]-p[3][1],p[4][0]-p[3][0]),C=Math.cos(a),S=Math.sin(a);
 const m=4.5*w,[X,,Z]=f.pt(m,0),Y=stairHeight(X,Z)+.36,W=w*3.5;
 const at=(u,d)=>[X+u*C+d*S,Z+u*S-d*C];
 const local=(x,z)=>[(x-X)*C+(z-Z)*S,(x-X)*S-(z-Z)*C],blocks=[];
 hillYsb={at,local,X,Z,W,Y,blocks,name:'Yale Science Building'};
 group(X,Z);
 const P=(u,d,h)=>point(at(u,d),Y+h);
 const B=(u,d,h,l,r,v,col)=>cube(...P(u,d,h),l,r,v,13,col,a);
 const Q=(u,v,l,r,h,col,id=13,U=1,V=1)=>quad(P(u,l,h),P(v,l,h),P(v,r,h),P(u,r,h),id,col,U,V);
 const tile=[.72,.706,.652],iron=[.095,.135,.153],oak=[.71,.433,.233],birch=[.87,.674,.455],slate=[.21,.28,.3],wine=[.66,.18,.12],sun=[1.76,1.58,1.27],oxide=[.6,.25,.155],light=[.88,.893,.86];
 const {face,block}=f,H=o.h,dy=(H-.45)/7,T=dy*2-(Y-y);
 // The hill rises one full storey above the lower east elevation.
 face(L/2,-5,L,Y-y+4.99,0,13,slate);
 for(let i=0;i<15;i++){
  const x=w*(i+.5);
  if(i<1||i>7)face(x,Y-y,w,T,0,22,[1.16,1.12,1.04]);
  else if(i!==4){
   block(x,Y-y,w,.18,-.1,.24,iron);
   for(let k of [-1,1])block(x+k*w/6,Y-y,.068,T,-.06,.12,iron);
   block(x,Y-y+2.75,w,.083,-.09,.16,iron);
   for(let j=0;j<7;j++)block(x,Y-y+3.08+j*.148,w,.046,.02,.13,oak)
  }
 }
 for(let j=2;j<7;j++){
  face(L/2,dy*j,L,dy,0,22,[1.08,1.175,1.16],15,1);
  block(L/2,dy*j,L,.52,.017,.11,slate);
  for(let k=0;k<4;k++){
   const h=dy*j-1.133+.431*k;
   block(L/2,h,L,.151,.39,.58,oxide);
   block(L/2,h+.127,L,.026,.965,.02,[.86,.439,.259])
  }
  for(let i=0;i<15;i++)block((i+.5)*w,dy*j-1.15,.078,1.46,.07,.74,iron)
 }
 for(let i=0;i<=15;i++){
  const x=clamp(i*w,.17,L-.17);
  block(x,-2,.33,H+2,.02,.41,iron);
  block(x,-1.8,.413,H+1.81,.46,.414,oxide);
  block(x+.155,-1.77,.079,H+1.78,.859,.041,[.93,.49,.266])
 }
 block(L/2,H-.54,L,.61,0,.88,iron);
 // Paired sliding leaves parked either side of the open center.
 B(0,-1.48,3.63,9.05,3.76,.24,iron);B(0,-1.42,3.55,8.92,3.62,.08,oak);
 for(const k of [-1,1]){
  B(2.22*k,0,0,.85,.1,3.54,slate);
  B(1.82*k,0,0,.091,.21,3.54,iron);
  B(1.97*k,-.095,.74,.04,.07,1.02,light);
  B(k*2.14,-2,3.5,2.84,.115,.055,sun)
 }
 B(0,0,2.98,5.41,.25,.55,iron);
 // Recessed central sensor, sliding-door rails and sunshade fascia.
 B(0,-.165,2.954,.37,.21,.086,slate);
 B(0,-.282,2.971,.11,.028,.027,sun);
 B(0,-3.36,3.61,9.13,.1,.31,oxide);
 for(const k of [-1,1]){
  B(k*4.51,-1.47,3.61,.1,3.74,.31,oxide);
  B(k*2.24,-.129,1.08,.22,.057,.37,iron);
  B(k*2.24,-.166,1.29,.138,.024,.041,sun);
  B(k*2.22,-.104,.125,.82,.032,.25,iron);
 }
 for(let j=-1;j<=1;j++)B(0,j*.055,.012,3.59,.024,.017,slate);
 // Backlit YSB monogram at the entrance.
 const glyph=['10001 01110 11110','01010 10000 10001','00100 01110 11110','00100 00001 10001','00100 11110 11110'];
 glyph.forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch==='1')B((i-8)*.076,-.14,3.4-j*.08,.077,.033,.081,sun)}));
 for(let k=-4;k<4;k++){
  const V=(u,v)=>point(at(u,v),hillYsbLevel(...at(u,v))+.014);
  const x=k*.87;
  quad(V(x,-3.549),V(x+.87,-3.549),V(x+.87,0),V(x,0),15,white,.25,1)
 }
 // Limestone floor and acoustical timber ceiling; preserve west-facing views.
 for(let j=0;j<10;j++){
  const d=j*1.85;
  Q(-W,W,d,d+1.85,0,shade(tile,j%2?.99:1));Q(-W,W,d,d+.014,.003,slate);
  Q(-W,W,d,d+1.85,T,light);
  if(j<3)Q(-W,W,d,d+1.85,T-.02,birch);
  for(let i=-4;i<=4;i++)B(i*4,d+.925,T-.096,.103,1.74,.067,sun)
 }
 for(let j=-9;j<=9;j++)Q(j*1.94,j*1.94+.012,0,18.5,.004,slate);
 for(let j=0;j<37;j++)B(0,j*.15,T-.11,W*2,.076,.11,oak);
 for(const k of [-1,1]){
  B(k*W,9.25,0,.19,18.5,T,light);
  for(let j=0;j<18;j++)B(k*(W-.13),.5+j,0,.08,.042,T,oak);
  for(let u of [w*1.5,w*2.5])for(let d of [5.65,12.22]){
   B(k*u,d,0,.43,.43,T,light);B(k*u,d,0,.47,.47,.23,slate);
   blocks.push([k*u,d,.43,.43])
  }
 }
 B(0,18.5,0,2*W,.2,T,light);
 // Acoustic timber reveals and recessed laboratory doorway.
 for(let k of [-1,1]){
  B(k*1.81,18.19,0,.12,.29,3.16,oak);
  B(k*.115,18.099,.83,.045,.078,.88,iron);
  B(k*.115,18.034,.88,.035,.078,.79,light)
 }
 B(0,18.19,3.07,3.74,.29,.11,oak);
 B(0,18.024,3.017,3.43,.051,.053,sun);
 // Window study groups and upholstered red chairs.
 for(let u of [-15,-10,-5,5,10,15]){
  blocks.push([u,2.43,3.5,1.76]);
  B(u,2.43,.48,1.28,.79,.073,birch);
  B(u,2.43,0,.13,.13,.48,iron);B(u,2.43,0,.72,.47,.05,iron);
  for(let k of [-1,1]){
   const x=u+k*1.29;
   B(x,2.43,.1,.92,.9,.37,slate);
   B(x,2.43,.41,.91,.96,.14,wine);
   B(x+.41*k,2.43,.37,.16,.98,.64,wine);
   for(let j of [-1,1])B(x,2.43+.44*j,.35,.89,.13,.38,wine)
  }
 }
 // Group study spaces have pale timber tables, power rails and laptop screens.
 for(let u of [-13,-6,6,13]){
  blocks.push([u,8.72,4.45,2.72]);
  B(u,8.72,.76,4.38,1.44,.097,birch);B(u,8.72,.86,3.33,.087,.03,iron);
  for(let k of [-1,1]){
   B(u+1.93*k,8.72,0,.097,1.23,.76,iron);
   for(let j=-1;j<=1;j++){
    let x=u+1.39*j,d=8.72+k*.99;
    B(x,d,0,.33,.29,.43,iron);B(x,d,.43,.57,.57,.09,slate);
    B(x,d+k*.257,.47,.55,.068,.42,slate);
    if(j===k){B(x,8.72+.37*k,.862,.5,.32,.027,iron);B(x,8.72+.23*k,.874,.5,.034,.31,slate)}
   }
  }
 }
 // Lab overlooks behind low sills and window mullions.
 for(let k of [-1,1]){
  const u=k*(W+2)/2;
  blocks.push([u,15.65,W-2,5.58]);
  B(u,12.95,0,W-2,.16,.72,light);
  B(u,12.95,.72,W-2,.22,.075,iron);
  B(u,12.95,3.34,W-2,.16,T-3.34,light);
  for(let j=0;j<=8;j++)B(k*(2+j*(W-2)/8),12.95,.71,.07,.12,2.65,iron);
  for(let j=0;j<3;j++){
   let x=k*(4.8+j*5.19);
   B(x,15.62,.04,3.83,1.2,.83,j%2?oak:light);
   B(x,15.62,.87,4.07,1.28,.09,iron);
   for(let t of [-1,1]){
    B(x+t*1.83,15.7,.96,.089,.14,1.65,light);
    B(x+t*1.44,15.4,.99,.55,.47,.38,light)
   }
   for(let t of [1.52,2.04]){
    B(x,15.72,t,3.69,.37,.064,light);
    for(let b=-4;b<=4;b++){
     B(x+b*.341,15.69,t+.065,.166,.162,.21,[light,wine,oak,slate][(b+5+j)%4])
    }
   }
   B(x,15.68,2.55,3.87,.48,.086,sun)
  }
 }
 B(0,18.33,0,3.55,.19,3.07,iron);
 for(let k of [-1,1])B(k*.78,18.211,0,1.52,.11,2.74,[.48,.53,.54]);
 return false
}
