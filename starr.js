// Woven broadloom in the Starr reading room. Repeat on the tile boundary.
function starrArt(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const k=canvas.getContext('2d');
 k.fillStyle='#b8aa93';k.fillRect(0,0,512,512);
 const pixels=k.getImageData(0,0,512,512);
 let seed=175;
 const noise=()=>((seed=seed*16807%2147483647)/2147483647-.5);
 for(let y=0;y<512;y++){
  const row=noise()*12;
  for(let x=0;x<512;x++){
   const v=row+noise()*39+((x+y)%2)*7;
   for(let c=0;c<3;c++)pixels.data[(y*512+x)*4+c]+=v
  }
 }
 return pixels
}
function starrRoom(i,a,b,c,d,t,B,P,slab,stop){
 const m=(a+c)/2,L=d-b,r=(c-a)/2,bay=L/11;
 const walnut=[.235,.122,.074],oak=[.432,.256,.157],lip=[.598,.398,.246],brass=[.602,.434,.221],stone=[.836,.785,.697],iron=[.154,.123,.099],lit=[1.72,1.59,1.275],cream=[.949,.913,.833],sides=[-1,1];
 const shadow=[.09,.06,.045],ebony=[.156,.094,.064];
 slab(a,b,2*r,L,.055,[.72,.649,.532]);
 for(let j=0;j<11;j++){
  const z=b+j*bay;
  quad(P(a+1,z,.061),P(c-1,z,.061),P(c-1,z+bay,.061),P(a+1,z+bay,.061),64,white,4,2)
 }
 // Turned fittings, cylinders and square tapered shades.
 function lathe(x,z,n,profile){
  const pos=([h,w],j)=>P(x+w*Math.cos((j+.5)*2*Math.PI/n),z+w*Math.sin((j+.5)*2*Math.PI/n),h);
  for(let k=1;k<profile.length;k++)for(let j=0;j<n;j++){
   const lo=profile[k-1],hi=profile[k];
   quad(pos(lo,j),pos(lo,j+1),pos(hi,j+1),pos(hi,j),13,shade(hi[2],.91+.09*Math.sin(j*2*Math.PI/n)))
  }
 }
 // Dark timber ceiling, pale transverse arches and paired end bays.
 function vault(x,z0,z1,w,segments,h){
  const arc=(j,z,k=0)=>{
   const angle=Math.PI*j/16;
   return P(x-(w-k)*Math.cos(angle),z,9.28+(h-k)*Math.sin(angle)*(1-.16*Math.abs(Math.cos(angle))))
  };
  for(let j=0;j<16;j++){
   quad(arc(j,z0),arc(j+1,z0),arc(j+1,z1),arc(j,z1),13,shade(ebony,.92+.06*(j%3)));
   quad(arc(j,z0,.053),arc(j+.12,z0,.053),arc(j+.12,z1,.053),arc(j,z1,.053),13,walnut);
   for(let q=0;q<=segments;q++){
    const z=z0+q*bay;
    for(const [w,k,col] of [[.185,.17,stone],[.082,.235,cream]]){
     quad(arc(j,z-w,k),arc(j+1,z-w,k),arc(j+1,z+w,k),arc(j,z+w,k),13,col);
     for(const s of sides){
      const y=z+s*w;
      quad(arc(j,y,k),arc(j+1,y,k),arc(j+1,y),arc(j,y),13,shade(stone,.81))
     }
    }
    if(q===0||q===segments){
     const wall=z+(q===0?-.014:.014);
     quad(arc(j,wall),arc(j+1,wall),P(x-w*Math.cos((j+1)*Math.PI/16),wall,13.6),P(x-w*Math.cos(j*Math.PI/16),wall,13.6),13,stone)
    }
   }
  }
 }
 const south=b+2*bay,north=d-2*bay;
 vault(m,south,north,r,7,4.13);
 for(const s of sides){
  vault(m+s*r/2,b,south,r/2,2,3.49);
  vault(m+s*r/2,north,d,r/2,2,3.49)
 }
 for(const z of [south,north]){
  stop(m,z,.76,.76);
  B(m,z,.07,.76,.76,.42,stone);B(m,z,.49,.59,.59,8.39,stone);
  B(m,z,8.88,.75,.75,.26,stone);B(m,z,9.14,.86,.86,.16,cream);
  for(const s of sides)for(const u of sides)B(m+s*.29,z+u*.29,.49,.108,.108,8.39,cream)
 }
 // One atlas row per shelf. Recesses and projecting shelf edges remain visible at a grazing angle.
 function cases(x,z,w,along,faces,rows=8,seed=0){
  const count=Math.round(w/1.09),step=w/count,H=.19+.304*rows,dep=faces.length===2?.71:.445;
  const board=(u,v,y,W,T,h,col)=>along?B(x+v,z+u,y,T,W,h,col):B(x+u,z+v,y,W,T,h,col);
  const pt=(u,v,y)=>along?P(x+v,z+u,y):P(x+u,z+v,y);
  stop(x,z,along?dep:w,along?w:dep);
  board(0,0,.063,w+.05,dep+.064,.129,oak);
  board(0,0,.19,w,dep-.185,H-.19,shadow);
  board(0,0,H,w+.06,dep+.069,.069,oak);
  board(0,0,H+.069,w+.084,dep+.091,.037,lip);
  for(let q=0;q<=count;q++)board(q*step-w/2,0,.183,.052,dep,H-.17,oak);
  for(const s of faces){
   const v=s*dep/2;
   for(let j=0;j<rows;j++){
    const y=.19+j*.304,k=(j+seed)%4;
    board(0,v-s*.044,y,w,.112,.026,oak);
    const low=(k+1)/4-.002,high=k/4+.002;
    const emit=(u,h,vv)=>vertex(pt(u*w-w/2,v-s*.038,h),u*count+.17*seed,vv,75,white);
    emit(0,y+.025,low);emit(1,y+.025,low);emit(1,y+.304,high);
    emit(1,y+.304,high);emit(0,y+.304,high);emit(0,y+.025,low)
   }
   if(rows===8){
    board(0,0,H+.106,w,dep,.13,walnut);
    board(0,0,H+.236,w+.02,dep+.05,.032,lip);
    for(let q=0;q<count*6;q++){
     const u=(q+.5)*step/6-w/2,f=(du,h)=>pt(u+du,v+s*.009,H+h);
     quad(f(-.059,.17),f(0,.105),f(.059,.17),f(0,.236),13,lip);
     quad(f(-.071,.268),f(.071,.268),f(0,.36),f(0,.36),13,oak)
    }
   }
  }
 }
 for(const s of sides){
  const wall=m+s*r,X=wall-s*.385;
  B(X,(b+d)/2,9.12,.55,L,.21,stone);
  B(X,(b+d)/2,8.98,.42,L,.13,cream);
  for(let j=0;j<11;j++){
   const z=b+(j+.5)*bay,gate=s===1&&j===5;
   if(!gate){
    cases(X,z,bay-.38,true,[-s],8,j);
    const p=landmarkFace(naveXY(wall,z+s*2.21),naveXY(wall,z-s*2.21),naveFrame.Y);
    p.lancet(2.21,3.29,3.79,5.54,.184,84,.16);
    B(wall-s*.365,z,3.12,.53,4.07,.17,stone);
    for(const l of [-1,0,1])B(wall-s*.38,z+l*.94,3.29,.182,.105,l?3.69:5.47,stone);
    // Four lancets rise into a pair of pointed lights.
    for(const l of [-1.5,-.5,.5,1.5]){
     const u=z+l*.94,h=Math.abs(l)>1?5.74:6.85;
     for(const sign of sides){
      const curve=(k,w)=>P(wall-s*.479,u+sign*(.47-w)*Math.cos(k*Math.PI/12),h+.99*Math.sin(k*Math.PI/12));
      for(let k=0;k<6;k++)quad(curve(k,0),curve(k+1,0),curve(k+1,.087),curve(k,.087),13,stone)
     }
    }
   }else{
    B(wall-.21,z,3.58,.19,4.46,5.54,stone);
    B(wall-.32,z,3.58,.32,4.56,.19,cream);
    for(const q of sides)B(wall-.35,z+q*2.03,.06,.37,.225,3.54,stone)
   }
   if(j>0){
    const y=z-bay/2;
    B(X,y,.08,.54,.295,9.08,stone);
    B(X-s*.21,y,.38,.23,.16,8.33,cream);
    B(X,y,8.63,.69,.57,.37,stone)
   }
  }
  cases(m+s*3.16,b+.45,3.04,false,[1]);
  cases(m+s*3.16,d-.45,3.04,false,[-1])
 }
 cases(m,d-.45,3.22,false,[-1]);
 // End galleries with oak balusters, coffered fascia and clerestory windows.
 for(const s of sides){
  const wall=s>0?b:d,z=wall+s*1.58;
  B(m,wall+s*.88,3.47,9.94,1.54,.27,walnut);
  B(m,z,3.74,9.94,.14,.31,oak);
  B(m,z,4.59,9.94,.19,.083,lip);
  for(let j=-27;j<=27;j++)B(m+j*.178,z,4.05,.056,.079,.54,oak);
  for(const q of sides){
   const x=m+q*r/2;
   const f=landmarkFace(naveXY(x+s*1.5,wall),naveXY(x-s*1.5,wall),naveFrame.Y);
   f.lancet(1.5,6.59,1.78,3.74,.185,44,.165);
   B(x,wall+s*.391,6.59,.088,.131,3.64,stone);
   // Open aisles on either side of the freestanding reference ranges.
   for(let j=0;j<3;j++){
    const Z=wall+s*(2.65+j*1.74),X=m+q*1.418;
    cases(X,Z,2.77,false,sides,3,j+(q>0?1:0));
    B(X+q*1.36,Z,.155,.073,.737,.985,oak)
   }
  }
 }
 // Two banks facing the Hanke entrance. Keep the cross aisle clear.
 for(const sign of sides)for(let j=0;j<2;j++){
  const Z=38.84+sign*(1.57+1.57*j);
  cases(m,Z,5.35,false,sides,3,j+(sign>0?2:0));
  for(const q of sides){
   B(m+q*2.66,Z,.175,.085,.726,.956,oak);
   B(m+q*2.71,Z,.26,.024,.582,.79,walnut);
   B(m+q*2.728,Z,.30,.016,.515,.70,oak)
  }
  B(m+2.23,Z,1.21,.235,.116,.024,brass);
  B(m+2.23,Z,1.23,.026,.224,.26,cream);
  for(let k=0;k<4;k++)B(m+2.245,Z,1.42-.034*k,.008,k===0?.17:.126,.012,ink)
 }
 function pendant(x,z,y,R){
  B(x,z,y+1.37,.033,.033,11.26-y,iron);
  lathe(x,z,16,[[y+.09,.01],[y+.106,R*.6,lit],[y+.22,R*.66,lit],[y+.28,R*.67,iron]]);
  lathe(x,z,8,[[y+1.29,.02],[y+1.37,.108,brass],[y+1.488,.052,iron]]);
  for(let j=0;j<12;j++){
   const angle=j*Math.PI/6,dx=Math.cos(angle),dz=Math.sin(angle);
   const X=x+R*dx,Z=z+R*dz;
   const ring=(k,h)=>P(x+R*Math.cos(k),z+R*Math.sin(k),h);
   quad(ring(angle,y+.331),ring(angle+Math.PI/6,y+.331),ring(angle+Math.PI/6,y+.442),ring(angle,y+.442),13,iron);
   lathe(X,Z,8,[[y,0],[y,.105,lit],[y+.029,.108,brass],[y+.34,.108,lit],[y+.376,.117,iron]]);
   if(j%3===0){
    const cord=(w,h,k)=>P(x+k*R*dx+w*dz,z+k*R*dz-w*dx,y+h);
    quad(cord(-.013,.432,1),cord(.013,.432,1),cord(.013,1.4,0),cord(-.013,1.4,0),13,iron)
   }
  }
 }
 function lamp(x,z){
  lathe(x,z,8,[[.873,.139],[.91,.14,iron],[.927,.079,brass],[.971,.037,iron],[1.16,.023,brass],[1.199,.082,brass]]);
  lathe(x,z,4,[[1.184,0],[1.184,.32,lit],[1.201,.319,brass],[1.573,.216,[.875,.983,.928]],[1.587,.215,brass],[1.587,0,lit]]);
  for(const u of sides)for(const axis of [0,1]){
   const pt=(v,h)=>axis?P(x+u*(.164-h*.19),z+v,1.519+h):P(x+v,z+u*(.164-h*.19),1.519+h);
   for(let j=-2;j<=2;j++){
    const v=j*.055;
    quad(pt(v-.021,0),pt(v,.022),pt(v+.021,0),pt(v,-.022),13,lit)
   }
  }
 }
 function chair(x,z,s){
  B(x,z,.478,.491,.449,.061,oak);
  for(const q of sides){
   B(x+q*.196,z-s*.182,.066,.054,.054,.419,walnut);
   B(x+q*.196,z+s*.194,.066,.048,.048,.892,walnut)
  }
  B(x,z+s*.194,.933,.496,.057,.096,walnut);
  for(let j=-2;j<=2;j++)B(x+j*.059,z+s*.194,.533,.022,.025,.407,oak)
 }
 function study(x,z,s,k){
  const skin=[[.69,.431,.309],[.407,.235,.164],[.829,.607,.447]][k%3];
  const jacket=[[.174,.23,.29],[.544,.225,.18],[.46,.411,.355],[.209,.309,.246]][k%4];
  const hair=[ebony,walnut,shadow][k%3];
  const seat=z+s*.974;
  lathe(x,seat,8,[[.535,.155],[.883,.208,jacket],[1.083,.227,jacket],[1.159,.079,jacket],[1.216,.059,skin]]);
  lathe(x,seat-s*.065,10,[[1.178,.069],[1.274,.121,skin],[1.337,.133,skin],[1.358,.144,hair],[1.428,.098,hair],[1.452,0,hair]]);
  B(x,seat+s*.017,1.208,.194,.105,.171,hair);
  for(const q of sides){
   B(x+q*.175,z+s*.806,.901,.113,.291,.188,jacket);
   B(x+q*.166,z+s*.532,.889,.117,.302,.099,jacket);
   B(x+q*.147,z+s*.331,.889,.101,.117,.057,skin);
   B(x+q*.097,z+s*.655,.079,.137,.16,.452,[.09,.117,.159])
  }
 }
 function laptop(x,z,s){
  B(x,z+s*.327,.876,.381,.251,.017,iron);
  B(x,z+s*.196,.89,.381,.021,.238,iron);
  B(x,z+s*.209,.902,.352,.007,.211,[.66,.78,.856])
 }
 // The crossing from Hanke and continuous lanes beside both long walls stay clear.
 for(let j=0;j<11;j++){
  const z=b+(j+.5)*bay;
  if(j%2===1)pendant(m,z,5.57,.78);
  if(j%2===0)for(const s of sides)pendant(m+s*3.36,z,5.12,.53);
  if(j===5||j===0||j===10)continue;
  stop(m,z,5.16,2.44);
  B(m,z,.757,5.17,1.297,.091,walnut);
  B(m,z,.848,5.197,1.32,.024,[.395,.224,.142]);
  for(const q of sides){
   B(m+q*2.12,z,.071,.142,1.08,.695,walnut);
   B(m+q*2.12,z,.065,.23,1.151,.09,oak)
  }
  B(m,z,.215,4.22,.12,.107,oak);
  for(let q=-1;q<=1;q++)lamp(m+q*1.8,z);
  for(const s of sides)for(let q=0;q<6;q++){
   const x=m+(q-2.5)*.833,k=17*j+13*q+7*s;
   chair(x,z+s*.974,s);
   if(k%7===0)study(x,z,s,Math.floor(k/7));
   if(k%5===2&&k%7){
    B(x,z+s*.34,.876,.48,.36,.042,[.23,.114,.08]);
    for(const a of sides)B(x+a*.117,z+s*.34,.918,.223,.337,.01,cream);
    B(x+.31,z+s*.245,.878,.018,.186,.018,iron)
   }
   if(k%5===0||k%7===0)laptop(x,z,s);
   else if(k%4===1){
    B(x,z+s*.413,.876,.422,.288,.022,walnut);
    for(const q of sides)B(x+q*.103,z+s*.413,.898,.196,.268,.019,cream)
   }
  }
 }
 return true
}
