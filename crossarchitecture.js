// William L. Harkness Hall. The recess between the two south pavilions
// follows vertices 2–3. The return at 5 faces Sterling across the lawn.
// Reference: bridgeandtunnelclub.com/.../yale/20harknesshall.jpg
function wlhBuilding(o){
 if(o.name!=='William L. Harkness Hall'||o.p.length!==16)return false;
 const p=o.p,{pad:y,base}=buildingPad(p),eave=14.55;
 const sill=[.49,.445,.37],trim=[.77,.722,.615],dark=[.20,.198,.175];
 group(...center(p));
 for(let i=0;i<p.length;i++){
  const f=landmarkFace(p[(i+1)%p.length],p[i],y),{len:L,block:B,face:F,band}=f;
  const pavilion=i===0||i===4,main=i===2||i===5;
  const h=pavilion?19.3:eave;
  F(L/2,base-y,L,h+y-base,0,15,[1.07,1.04,.99],L/4,h/4);
  band(.16,.52,.21,sill);band(h-.46,.4,.36,sill);band(h-.07,.16,.46,trim);
  if(L<3.2)continue;
  const n=i===2?7:i===5?10:pavilion?3:Math.max(1,Math.round(L/4.2)),w=(L-.62)/n;
  for(let j=0;j<=n;j++){
   const x=.31+j*w;
   if(main||pavilion){
    B(x,.49,.6,h-1,-.03,.47,trim,15);
    B(x,.22,.72,5.87,0,.56,white,15);
    B(x,6.09,.78,.22,.02,.63,sill);
    B(x,12.63,.76,.22,0,.54,trim);
    B(x,13.24,.34,.31,.4,.32,dark)
   }
   if(j===n)break;
   const a=x+w/2;
   const door=(pavilion&&j===1)||(i===5&&j===4)||(i===6&&j===1);
   if(door){
    const v=ground(...[f.pt(a,0)[0],f.pt(a,0)[2]])-y;
    f.lancet(a,v,2.83,4.95,.08,19,.29);
    for(let k=0;k<3;k++){
     const r=1.42+.14*k;
     archivolt(f,a,v+3.02,r,1.94+k*.12,.34+.11*k,.135);
     for(let s of [-1,1])B(a+s*(r+.06),v,.14,3.04,.14,.2+.11*k,k===1?sill:trim)
    }
    B(a,v+5.42,4.12,.2,0,.76,trim);
    for(let s of [-1,1])bronzeSconce(f,a+s*1.97,v+2.61,.38);
    B(a,v+1.04,2.4,.05,.166,.056,dark);
    B(a,v, .065,3.97,.16,.06,dark)
   }
   for(const row of [0,1]){
    if(door&&!row)continue;
    const bottom=row?7.97:1.13,bw=Math.min(w*.61,2.56),bh=row?3.85:4.12;
    B(a,bottom-.19,bw+.38,.19,.01,.34,sill);
    F(a,bottom,bw+.22,bh+.08,.052,13,dark);
    F(a,bottom,bw,bh,.068,44,[.82,.82,.78],1,1);
    for(let k=0;k<4;k++)B(a+bw*(k/3-.5),bottom,.115,bh,.08,.15,trim);
    B(a,bottom+bh*.6,bw,.108,.08,.14,trim);
    if(row)for(let k=-1;k<=1;k++)archivolt(f,a+k*bw/3,bottom+bh-.52,bw/6-.05,.5,.229,.077);
    B(a,bottom+bh+.05,bw+.36,.17,0,.29,trim);
    if(main)for(let k=-1;k<=1;k++)B(a+k*bw/3,5.6,.09,2.17,.013,.064,sill)
   }
   if(pavilion){
    F(a,15.01,1.56,3.14,.12,44);
    for(let k=-1;k<=1;k++)B(a+k*.78,14.96,.14,3.26,.13,.21,trim);
    B(a,18.24,1.93,.16,0,.31,trim);
    B(x,19.25,1.88,.67,-.34,.72,white,15)
   }
  }
  if(pavilion){
   B(L/2,eave,L,4.75,-6.1,6.09,white,15);
   F(L/2,eave,L,4.75,-6.11,15,white,L/4,1.2)
  }
  if(main){
   const depth=i===2?12.5:11.1;
   for(const [d,col] of [[0,[.31,.326,.34]],[-depth,[.226,.24,.26]]]){
    const Q=(x,z,t)=>f.pt(x,t,z);
    quad(Q(0,d,eave),Q(L,d,eave),Q(L,-depth/2,19.1),Q(0,-depth/2,19.1),13,col)
   }
   for(const end of [0,L]){
    const peak=f.pt(end,19.1,-depth/2);
    quad(f.pt(end,eave,0),f.pt(end,eave,-depth),peak,peak,15,.89,3,1.3)
   }
   B(L/2,19,L,.22,-depth/2-.14,.28,dark);
   for(let k=0;k<n;k++)B(.31+w*(k+.5),14.69,1.8,.36,-.73,.57,sill);
   for(let x of [L*.27,L*.73]){
    B(x,17.39,1.24,4.21,-depth*.5-1.1,2.2,white,15);
    F(x,17.39,1.24,4.21,-depth*.5-1.1,15,white,.31,1.05);
    B(x,21.57,1.42,.25,-depth*.5-1.19,2.38,dark)
   }
  }
 }
 roof([p],y+eave,13,[.254,.262,.26]);
 return true
}
// One atlas layer for clear, small rectangular leaded panes.
function leadedGlass(){
 const a=new Uint8Array(512*512*4);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const i=4*(512*y+x),k=Math.floor(x*12/512),j=y>>5;
  const c=12*Math.sin(k*53+j*9)+19*(1-y/512);
  const bar=x*12%512<33||y%32<2;
  a[i]=bar?30:47+c;a[i+1]=bar?33:62+c;a[i+2]=bar?35:69+c;a[i+3]=bar?255:198
 }
 return a
}
function sterlingInscription(){
 const c=canvas(512).getContext('2d');
 c.fillStyle='#bcae94';c.fillRect(0,0,512,512);
 c.scale(1,11);c.font='bold 30px Georgia,serif';c.textAlign='center';
 for(const [v,t] of [[35,'#e0d3b6'],[33,'#493e31']]){
  c.fillStyle=t;c.fillText('STERLING  MEMORIAL  LIBRARY',256,v,500)
 }
 return c.getImageData(0,0,512,512).data
}
// The east elevation has three long lights on each outer pier and seven
// in the centre. The stair turrets have different heights and crowns.
// See Yale Reflections photo_for_olson_-_sterling and Wikimedia 54105136782.
function sterlingStack(f,h){
 const {len:L,face:F,block:B,band,pt}=f,m=L/2;
 const pale=[.76,.712,.61],lead=[.22,.242,.245],dark=[.35,.323,.28];
 const long=L>26;
 band(18.4,.34,.36);band(h-1.15,.33,.33,sand);
 const groups=long?[[.155,3],[.5,7],[.845,3]]:[[.5,6]];
 for(const [center,count] of groups){
  const pitch=long?L*.055:L*.111;
  for(let j=0;j<count;j++){
   const x=L*center+pitch*(j-(count-1)*.5),w=pitch*.52;
   F(x,19.55,w+.23,19.95,.06,13,dark);
   F(x,19.67,w,19.76,.094,44,[1.38,1.35,1.36],.34,4);
   for(let k=1;k<11;k++)B(x,19.65+1.78*k,w,.19,.097,.103,lead);
   for(let s of [-1,1]){
    B(x+s*(w*.5+.061),19.48,.123,20.11,.04,.218,pale);
    B(x+s*pitch/2,19.02,.19,25.36,.02,.31,sand)
   }
   archivolt(f,x,38.87,w*.5,.88,.258,.139);
   f.lancet(x,15.29,w,3.04,.13,44,.12);
   for(let k=0;k<3;k++)F(x+(k-1)*.31,43.1,.195,.79,.09,13,dark)
  }
 }
 for(const s of [-1,1]){
  for(const k of long?[.31,.463]:[.416]){
   const x=m+s*L*k,w=long?2.63:2.2;
   B(x,17.11,w,h-16.1,0,.61,white,15);
   B(x,41.74,w+.09,.24,0,.73,pale);
   B(x,h+.91,w+.25,.23,-.43,1.2,sand)
  }
 }
 for(let i=-4;i<=4;i++)B(m+1.62*i,h-.4,1.15,.65,-.32,.84,pale)
}
function stackCrown(f,h){
 const {len:L,block:B,face:F,pt}=f;
 for(const s of [-1,1]){
  const x=L*(s<0?.338:.665),z=-5.3,t=h+(s<0?5.4:8.4);
  const p=(i,r,v)=>pt(x+r*Math.cos(i*PI/4),v,z+r*Math.sin(i*PI/4));
  for(let i=0;i<8;i++){
   quad(p(i,2.04,h),p(i+1,2.04,h),p(i+1,1.62,t),p(i,1.62,t),15,.86+i%3*.086, .46,1.6);
   quad(p(i,1.68,t),p(i+1,1.68,t),p(i,.02,t+(s<0?2.96:.59)),p(i,.02,t+(s<0?2.96:.59)),13,s<0?metal:ash);
   const a=i*PI/4;
   B(x+1.62*Math.cos(a),t-2.21,.26,2.81,z+1.62*Math.sin(a),.3,sand)
  }
  B(x,t,.137,s<0?4.11:5.31,z,.14,charcoal);
  if(s>0){
   B(x,t+3.17,2.56,.12,z,.13,charcoal);
   for(let j of [-1,1])B(x+j*.94,t+2.91,.16,.64,z,.15,metal)
  }
 }
 for(let i=-4;i<=4;i++)B(L*.5+i*.61,h,.48,1.77,-3.1,1.45,metal);
}
function sterlingScreen(f){
 const {len:L,block:B,face:F}=f,m=L/2;
 F(m,18.13,6.42,.523,1.72,45);
 for(let i=-6;i<=6;i++){
  const a=m+i*.725;
  B(a,19.46,.68,2.56,1.68,.25,ash);
  for(let k of [-1,0,1])B(a+k*.196,19.63+Math.abs(k)*.32,.117,2.15-Math.abs(k)*.32,1.91,.21,sand);
  B(a,21.19,.7,.49,2.1,.22,[.405,.37,.311]);
  f.finial(a,21.67,2.15,.65,.64)
 }
 for(const s of [-1,1]){
  for(let k=0;k<4;k++){
   const x=m+s*(7.86+.24*k);
   B(x,-.46,1.43,22.64-k*4.11,0,1.85+.43*k,white,15);
   B(x,22.14-k*4.11,1.56,.24,.01,2.06+.43*k,sand)
  }
  bronzeSconce(f,m+s*4.54,2.85,2.56);
  // Narrow stone shafts and pendant bosses down the mullion.
  for(let j=0;j<5;j++){
   B(m+s*.12,7.36+1.16*j,.135,.94,.45,.21,ash);
   B(m+s*.12,7.29+1.16*j,.22,.14,.44,.31,chalk)
  }
 }
 // Openwork foils in the head of the great window.
 for(const [x,y,r] of [[0,13.95,.74],[-1.53,12.69,.64],[1.53,12.69,.64]]){
  for(let j=0;j<28;j++){
   const p=(k,w)=>{const a=k*PI/14,d=r*(.84+.135*Math.cos(4*a))+w;return f.pt(m+x+d*Math.cos(a),y+d*Math.sin(a),.59)};
   quad(p(j,0),p(j+1,0),p(j+1,.082),p(j,.082),13,sand)
  }
 }
}
function cloisterReturn(f,base){
 const {len:L,block:B,face:F}=f;
 F(L/2,base,L,7.6-base,0,15,white,L/4,2);
 const n=Math.max(3,Math.round(L/1.38));
 for(let j=0;j<n;j++){
  const a=(j+.5)*L/n;
  f.lancet(a,.92,L/n-.28,3.49,.1,44,.105);
  B(a,.84,.06,2.89,.2,.16,sand)
 }
 f.band(.63,.23,.45);f.band(4.48,.29,.44);f.band(7.38,.28,.36);
 quad(f.pt(0,7.57,.02),f.pt(L,7.57,.02),f.pt(L,7.57,-5.15),f.pt(0,7.57,-5.15),13,ash)
}
function sterlingWallAt(x,z){
 if(!naveFrame||Math.abs(x-naveFrame.X)>24||Math.abs(z-naveFrame.Z)>24)return false;
 const f=stairCells.get(stairKey(x,z))?.find(s=>s.id===802073122);
 if(!f)return false;
 const a=x-f.a[0],b=z-f.a[1],u=a*f.dx+b*f.dz,r=Math.abs(b*f.dx-a*f.dz);
 return (u>-.48&&u<f.length+.48&&Math.abs(r-f.w/2-.29)<.46)||
   (Math.abs(u+.18)<.31&&r>f.w/2&&r<f.w/2+7.17)
}
function sterlingTerrace(f){
 const {length:L,w,low,rise,dx,dz,at}=f,angle=Math.atan2(dz,dx);
 const y=d=>low+rise*d/L;
 for(const s of [-1,1]){
  const edge=s*(w/2+.29);
  for(let j=0;j<6;j++){
   const u=L*(j+.5)/6,[x,z]=at(u,edge);
   cube(x,y(u)-.57,z,L/6+.012,.59,1.26,15,white,angle);
   cube(x,y(u)+.68,z,L/6+.026,.72,.123,13,sand,angle)
  }
  for(let u of [0,L]){
   const [x,z]=at(u,edge);
   cube(x,y(u)-.64,z,.93,.93,1.6,15,white,angle);
   cube(x,y(u)+.955,z,1.12,1.12,.152,13,chalk,angle);
   cube(x,y(u)+1.106,z,.89,.89,.082,13,sand,angle)
  }
  const [x,z]=at(-.18,edge+s*3.58);
  cube(x,low-.42,z,.48,6.6,1.14,15,white,angle);
  cube(x,low+.71,z,.61,6.64,.14,13,chalk,angle);
  const lamp=landmarkFace(at(-.35,edge+s*3.58-.5),at(-.35,edge+s*3.58+.5),low);
  lamp.block(.5,-.25,.138,3.65,0,.16,charcoal);
  lamp.block(.5,0,.33,.66,-.09,.34,charcoal);
  bronzeSconce(lamp,.5,3.42,-.51)
 }
}

// Mouldings, carved bosses and the projecting canopies of the High Street front.
function sterlingCarving(f){
 const {pt:P,block:B,len}=f,m=len/2;
 const buff=[.77,.697,.578],shadow=[.31,.27,.214],pale=[.91,.863,.762],dark=[.129,.121,.089];
 const flute=(x,h,z,r,H,col)=>{
  for(let j=0;j<10;j++){
   const v=(i,y)=>P(x+r*Math.cos(i*PI/5),y,z+r*Math.sin(i*PI/5));
   quad(v(j,h),v(j+1,h),v(j+1,h+H),v(j,h+H),13,shade(col,.83+.155*Math.cos(j*PI/5)))
  }
 };
 function hood(x,h,z,w,H){
  B(x,h,w,H,z,.11,shadow);
  for(const s of [-1,1]){
   flute(x+s*w*.43,h,z+.19,.068,H,buff);
   f.finial(x+s*w*.43,h+H,z+.16,.18,.5);
   for(let i=0;i<8;i++){
    const q=(k,a)=>P(x+s*w*.41*(1-k*k/64),h+H-.59+k*.087+a,z+.25);
    quad(q(i,0),q(i+1,0),q(i+1,.09),q(i,.09),13,pale)
   }
  }
  B(x,h-.16,w+.11,.17,z-.02,.43,buff);
  B(x,h+H,w+.17,.124,z-.04,.54,pale);
  for(let i=-1;i<=1;i++)B(x+i*w*.32,h+H-.164,.127,.206,z+.27,.13,buff)
 }
 for(const s of [-1,1]){
  const a=m+2.24*s;
  // Recessed lanterns in the four jambs.
  for(const t of [-1,1]){
   const x=a+t*1.738;
   B(x,1.36,.157,1.028,1.77,.161,dark);
   B(x,1.41,.136,.81,1.935,.058,[1.65,1.36,.734]);
   for(const h of [1.43,1.834,2.2])B(x,h,.18,.034,1.935,.095,dark);
   f.finial(x,2.37,1.86,.17,.23);
   for(let j=0;j<4;j++){
    const z=.51+j*.444;
    flute(a+t*(1.722+j*.124),.14,z,.072,3.2,j%2?buff:pale);
    B(a+t*(1.722+j*.124),.09,.194,.29,z-.12,.23,buff)
   }
  }
  // Faceted hoods follow the pointed inner opening.
  for(let j=0;j<3;j++){
   for(let k=-18;k<18;k++){
    const q=(i,r)=>P(a+i*.124,3.36+1.45*Math.sqrt(1-Math.abs(i/18)**1.32)+j*.093+r,2.16-.04*j);
    quad(q(k,0),q(k+1,0),q(k+1,.079),q(k,.079),13,j===1?shadow:pale)
   }
  }
  for(let k=-4;k<=4;k++){
   const x=a+k*.418,h=3.44+1.10*(1-(k/5)**2);
   B(x,h,.15,.137,2.046,.17,ash);B(x,h+.115,.201,.071,2.04,.21,pale)
  }
  const x=m+s*5.44;
  for(const [h,H,z] of [[.52,4.1,1.58],[8.99,3.22,1.61],[15.1,3.88,1.61]]){
   for(let i=-1;i<=1;i++)hood(x+.52*i,h,z,.482,H)
  }
  for(const y of [1.18,2.61,3.82,5.28,7.83,8.49,13.23,14.28,19.92,22.11]){
   B(m+s*6.46,y,2.92,.123,1.548,.218,ash)
  }
  // Voussoirs, separated by narrow dark joints, around the great arch.
  for(let j=0;j<14;j++){
   const t=j/14;
   const q=(v,r,z)=>P(m+s*(4.61+r)*(1-v*v),11.19+(6.16+r)*v*(.85+.15*v*v),z);
   quad(q(t,0,1.86),q(t+.07,0,1.86),q(t+.07,.238,1.86),q(t,.238,1.86),13,j%2?buff:pale);
   const [X,Y,Z]=q(t+.035,.09,1.86);
   const u=m+s*4.7*(1-(t+.035)**2);
   B(u,Y-f.pt(0,0)[1],.173,.185,1.86,.14,ash)
  }
  for(let j=0;j<3;j++){
   const x=m+s*(j+.5)*1.045;
   for(const h of [7.7,9.54,10.82])B(x,h,.94,.06,.3,.083,shadow);
   for(const k of [-1,1])flute(x+.46*k,6.89,.46,.041,4.33,buff);
   for(let n=0;n<3;n++){
    const h=11.37+n*.807;
    if(h>14.5-j*.81)continue;
    for(let i=0;i<24;i++){
     const q=(k,r)=>{let a=k*PI/12,R=.348+.067*Math.cos(4*a)+r;return P(x+R*Math.cos(a),h+R*Math.sin(a),.675)};
     quad(q(i,0),q(i+1,0),q(i+1,.061),q(i,.061),13,pale)
    }
   }
  }
 }
 for(let j=-3;j<=3;j++){
  const x=m+j*1.21;
  hood(x,19.26,2.33,1.097,2.81);
  for(let k=-1;k<=1;k++)flute(x+.24*k,19.31,2.51,.063,2.24-.31*Math.abs(k),buff);
  f.finial(x,22.14,2.55,1.04,.85)
 }
}
