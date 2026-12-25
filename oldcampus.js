// Old Campus. Eaves reference indices in the Yale map's surveyed polygons.
// The third dimension, ornament and colors are interpretive. Historical references
// https://nhba.yale.edu/building?id=233 and https://nhba.yale.edu/building?id=368
// [vertex count, eave, wing depth, roof rise, dormers, trim family, chimney stacks].
const oldCampusPlans={
 'Connecticut Hall':[4,1,13.1,4.1,5,'colonial',4],
 'McClellan Hall':[4,0,13.4,3.85,4,'colonial',4],
 'Battell Chapel':[17,13,18.1,7.4,0,'chapel',0],
 'Phelps Hall':[9,1,0,0,0,'gate',0],
 'Durfee Building':[4,1,12.6,5.2,8,'victorian',5],
 'Farnam Hall':[11,1,10.7,4.35,7,'victorian',4],
 'Lawrence Hall':[5,1,11.8,4.9,6,'brown',3],
 'Welch Hall':[4,0,13.3,5.1,5,'brown',4],
 'Vanderbilt Hall':[16,1,13.0,4.5,5,'tudor',4],
 'Lanman-Wright Hall':[10,3,12.1,4.5,6,'tudor',3],
 'Bingham Hall':[18,2,9.4,3.6,3,'tudor',2],
 'Dwight Hall & Memorial Chapel':[22,21,13.6,5.4,0,'chapel',0],
 'Linsly-Chittenden Hall':[17,4,12.3,5.3,2,'brown',2],
 'Street Hall':[19,0,10.4,4.4,4,'victorian',3]
};
const oldCampusNames=new Set(Object.keys(oldCampusPlans));
// Yale Visitor Center, https://visitorcenter.yale.edu/tours/architecture-of-yale
// The supplied footprint says "Lawrence" for Lawrance. Keep the source key.
// Approximate palettes. The roof hue from the aerial survey takes precedence.
const oldCampusColors={
 'Connecticut Hall':[26,1.07,.94,.89],
 'McClellan Hall':[26,.93,.91,.94],
 'Battell Chapel':[31,.81,.69,.61],
 'Phelps Hall':[25,.88,.68,.60],
 'Durfee Building':[26,.98,.84,.83],
 'Farnam Hall':[26,1,.9,.89],
 'Lawrence Hall':[26,.92,.81,.82],
 'Welch Hall':[31,.87,.69,.61],
 'Vanderbilt Hall':[25,.89,.81,.76],
 'Lanman-Wright Hall':[25,.96,.94,.92],
 'Bingham Hall':[25,.84,.79,.73],
 'Dwight Hall & Memorial Chapel':[25,.74,.57,.49],
 'Linsly-Chittenden Hall':[31,.91,.82,.76],
 'Street Hall':[31,.8,.69,.64]
};
function oldCampusFinish(o,profile){
 if(o.campus&&oldCampusNames.has(o.name)){
  const [id,...tint]=oldCampusColors[o.name];
  profile.id=id;profile.tint=tint;
  if(!o.color)profile.roofTint=id===26?[.31,.32,.35]:[.34,.36,.38]
 }
 return profile
}
function oldCampusDetail(o,y,top){
 const plan=oldCampusPlans[o.name];if(!o.campus||!plan||o.p.length!==plan[0])return;
 const [n,edge,D,H,num,style,stacks]=plan,{p,name}=o,h=top-y;
 const colonial=style==='colonial',chapel=style==='chapel',gate=style==='gate',tudor=style==='tudor';
 const battell=name==='Battell Chapel',sturgis=['Durfee Building','Farnam Hall','Lawrence Hall'].includes(name);
 const trim=battell?[.48,.54,.61]:colonial?[.92,.89,.81]:tudor||gate?chalk:[.74,.61,.47],slate=[.22,.25,.28],brown=[.51,.32,.236],iron=[.095,.109,.119],wood=[.25,.132,.08];
 const rev=p.reduce((sum,[x,z],i)=>sum+x*p[(i+1)%n][1]-z*p[(i+1)%n][0],0)>0;
 const face=i=>landmarkFace(p[(i+Number(rev))%n],p[(i+1-Number(rev))%n],y);
 const main=face(edge),L=main.len;
 function crown(f,x,w,base,peak,stone){
  const a=f.pt(x-w/2,base,.33),b=f.pt(x+w/2,base,.33),q=f.pt(x,base+peak,.33);
  quad(a,b,q,q,stone?15:13,stone?[.9,.81,.72]:trim,w/4,peak/4);
  for(let k of [-1,1]){
   const T=(xx,yy)=>f.pt(x+xx*k,base+yy,.381);
   quad(T(w*.5,0),T(0,peak),T(0,peak+.23),T(w*.5+.18,.16),13,trim)
  }
 }
 function portal(f,x){
  // Wall detail only. The active Phelps passage gets separate open jambs below.
  const w=colonial?1.48:1.82,hh=colonial?2.73:3.05;
  f.block(x,-.22,w+.76,hh+.48,-.01,.19,trim);
  f.face(x,0,w+.1,hh,.192,13,iron);
  for(let j of [-1,1]){
   const a=x+j*w/4;
   f.face(a,.02,w/2-.02,hh-.47,.212,13,wood);
   for(let b of [.21,1.15])f.face(a,b,w*.36,.74,.217,13,[.177,.098,.061]);
   f.block(a-j*.24,1.04,.07,.11,.22,.086,[.91,.74,.39])
  }
  f.face(x,hh-.4,w,.36,.231,21);
  f.block(x,hh+.15,w+1.11,.19,-.04,.49,trim);
  for(let j of [-1,1])f.block(x+j*(w/2+.19),-.4,.23,hh+.61,.12,.21,trim);
  crown(f,x,w+.98,hh+.31,colonial?.55:1.15,!colonial)
 }
 function turret(f,x,base,r,rise,cone){
  const pt=(j,k,v)=>f.pt(x+r*k*Math.cos(j*PI/4),v,-.15+r*k*Math.sin(j*PI/4));
  for(let j=0;j<8;j++){
   const strip=(k,b,t,v,u=13,c=trim)=>quad(pt(j,k,b),pt(j+1,k,b),pt(j+1,t,v),pt(j,t,v),u,shade(c,.78+.22*Math.sin(.7*j+1)),.5,Math.max(.2,(v-b)/4));
   strip(1,base,1,rise,gate?106:15,gate?[.80,.62,.545]:brown);
   strip(1,rise-.5,1.2,rise-.22);strip(1.2,rise-.22,1.2,rise);
   strip(1.2,rise,0,rise+cone,cone?2:13,cone?white:trim);
   for(let k=base+3.55;k<rise-1;k+=4.25)strip(1.035,k,1.035,k+.15)
  }
 }
 // Ogee copper caps on the four gate turrets, weathered green.
 function copperDome(f,x,h){
  const R=[[1.28,0],[1.36,.32],[1.3,.85],[1.02,1.45],[.62,1.95],[.27,2.3],[.1,2.75],[.05,3.5]],C=[.50,.74,.66];
  for(let i=1;i<R.length;i++)for(let j=0;j<12;j++){
   const p=(k,[r,v])=>f.pt(x+r*Math.cos(k*PI/6),h+v,-.15+r*Math.sin(k*PI/6));
   quad(p(j,R[i-1]),p(j+1,R[i-1]),p(j+1,R[i]),p(j,R[i]),13,shade(C,.82+.2*Math.sin(j*.52+1)+(j%2?.03:-.03)))
  }
 }
 // Both sides of the main gate keep the central walk-through open.
 function phelps(f){
  const m=f.len/2;
  const q=f.pt(m,0),base=ground(q[0],q[2])-y;
  const radius=phelpsGate?.w||1.75;
  for(const k of [-1,1]){
   turret(f,m+6.24*k,-.8,1.06,h+1.32,0);copperDome(f,m+6.24*k,h+1.32);
   f.block(m+k*(radius+.35),base-.55,.7,3.57,-.012,.49,trim);
   f.block(m+k*(radius+.38),base+2.84,.82,.22,.022,.59,trim);
   for(let j=0;j<12;j++){
    const at=(t,r)=>f.pt(m+k*Math.cos(t*PI/24)*r,base+3+Math.sin(t*PI/24)*(1.08+r-radius),.49);
    quad(at(j,radius),at(j+1,radius),at(j+1,radius+.53),at(j,radius+.53),13,shade(trim,j%2?.88:1));
    const lip=t=>f.pt(m+k*Math.cos(t*PI/24)*radius,base+3+Math.sin(t*PI/24)*1.08,-.025);
    quad(at(j,radius),at(j+1,radius),lip(j+1),lip(j),13,ash);
    const cap=t=>f.pt(m+k*Math.cos(t*PI/24)*radius,base+4.95,.025);
    quad(lip(j),lip(j+1),cap(j+1),cap(j),15,1,.12,.42)
   }
  }
  f.block(m,base+4.17,.46,.57,.46,.14,trim);
  f.block(m,base+4.77,9,.22,0,.57,trim);
  for(let i=-2;i<=2;i++)f.lancet(m+1.75*i,5.23,1.25,5.76,.17,18,.12);
  f.block(m,11.42,9.35,.52,-.02,.74,trim);
  for(let j=-4;j<=4;j++)f.block(m+j,11.97,.52,.64,0,.61,trim);
  for(let k=0;k<3;k++)for(let i=-1;i<=1;i++)f.face(m+3.65*i,13.32+5.16*k,2.84,4,.12,21)
 }
 for(let i=0;i<n;i++){
  const f=face(i),l=f.len;
  if(l<2.55)continue;
  f.band(h-.67,.38,.42,trim);f.band(h-.94,.19,.23,colonial?ash:slate);
  if(gate){
   for(let x=.65;x<l;x+=1.61)f.block(x,h-.03,.89,.86,-.41,.58,trim);
   if(i===1||i===7)phelps(f);
   continue
  }
  if(l<6)continue;
  f.band(.23,.44,.24,ash);
  if(!colonial)f.band(4.03,.2,.24,trim);
  if(chapel){
   const bays=Math.max(1,Math.round(l/5.22)),b=l/bays;
   for(let j=0;j<bays;j++){
    let x=(j+.5)*b;
    f.block(x,.82,b-.025,h-1.79,-.04,.11,brown,15);
    f.lancet(x,1.92,b*.68,h-4.4,.13,18,.23);
    // Stone tracery and blue Ohio sandstone on Battell; simpler brownstone
    // strapwork on the narrower former library windows.
    const post=battell?trim:[.51,.4,.32],W=b*.68;
    f.block(x,1.88,W+.57,.22,.16,.32,post);
    for(let k of battell?[-1,0,1]:[0])f.block(x+k*.245*W,2.03,.087,h-4.77-.39*W*Math.abs(k),.15,.19,post);
    for(let q of battell?[.34,.66]:[.49])f.block(x,1.96+(h-4.4)*q,W,.119,.15,.22,post);
    if(j)f.pier(j*b,-.28,h+.97,.75,.73,1.15)
   }
   continue
  }
  let bays=Math.max(1,Math.round(l/3.65)),step=l/bays;
  if(name==='Street Hall'){
   for(let k=0;k<4;k++)f.band(h-1.32-.19*k,.17,.186,k%2?ash:chalk)
  }
  if(sturgis&&l>13){
   const floors=Math.round(h/4.15),pitch=h/floors;
   for(let k=1;k<floors;k++){
    f.band(pitch*k-.12,.17,.188,brown);
    f.band(pitch*k+.05,.073,.194,trim)
   }
   // Contrasting masonry heads below the eaves.
   for(let j=0;j<bays;j++){
    const a=(j+.5)*step;
    for(let k=0;k<9;k++){
     const arc=(i,r)=>f.pt(a+Math.cos(i*PI/9)*r,h-1.26+.51*Math.sin(i*PI/9)*r,.268);
     quad(arc(k,.96),arc(k+1,.96),arc(k+1,1.23),arc(k,1.23),13,k%2?trim:brown)
    }
   }
  }
  if(colonial){
   for(let j=.23;j<l-.12;j+=.52)f.block(j,h-.83,.151,.22,.21,.25,trim);
   for(let x of [.19,l-.19])for(let j=0;j<Math.floor((h-1.55)/.64);j++)
    f.face(x,.72+j*.64,.337,.201,.033,17,[1.28,1.14,1.06])
  }
  if(l>=18){
   for(let j=1;j<bays;j++){
    if(colonial){f.block(j*step,h-.96,.29,.38,.08,.41,trim);continue}
    if(j%3===1){
     f.block(j*step,.15,.44,h-.26,-.05,.48,tudor?trim:brown);
     for(let k=4.1;k<h;k+=4.2)f.block(j*step,k,.58,.24,.04,.53,trim)
    }
   }
   if(colonial||l>30){
    for(const j of colonial?[1,bays-2]:[Math.floor(bays/2)])portal(f,(j+.5)*step)
   }
   if(tudor)for(let j=0;j<bays;j+=4){
    const x=(j+.5)*step;
    f.block(x,4.33,step*.91,h-4.76,.01,.61,trim,15);
    const count=Math.max(2,Math.round(h/4.15)-1);
    for(let k=0;k<count;k++)f.face(x,4.85+(h-4.76)*k/count,step*.78,(h-4.76)/count-.97,.64,21);
    crown(f,x,step*.89,h-.53,1.58,true)
   }
  }
 }
 if(gate)return;
 // Local ridge, slate slopes and matching brick end gables.
 function ridge(f,w,depth,rise,offset=0){
  const P=(u,z,v)=>f.pt(offset+u,h+v,-z),r=depth*.5;
  for(const a of [0,depth]){
   let C=(s,v)=>[P(0,s,v),P(w,s,v)];
   const m=a*.6+r*.4;
   const [e,b]=C(a,.025),[q,t]=C(r,rise);
   if(colonial){
    let [u,v]=C(m,rise*.72);
    quad(e,b,v,u,2,white,w/5,1);quad(u,v,t,q,2,white,w/5,1);
    for(let x of [0,w])quad(P(x,a,0),P(x,m,rise*.72),P(x,r,rise),P(x,r,0),17,white,1.7,1)
   }else{
    quad(e,b,t,q,2,white,w/5,1.6);
    for(let x of [0,w])quad(P(x,a,0),P(x,r,rise),P(x,r,0),P(x,r,0),15,tudor?white:sand,2,1.34)
   }
  }
  f.block(offset+w/2,h+rise-.03,w,.18,-r-.12,.24,metal)
 }
 ridge(main,L,D,H);
 if(name==='Vanderbilt Hall'){ridge(face(0),23,12,3.81);ridge(face(2),23,12,3.81,12)}
 if(name==='Lanman-Wright Hall'){ridge(face(0),22,12,3.52);ridge(face(4),29,10,3.75)}
 if(name==='Bingham Hall')ridge(face(17),19,10,3.58);
 if(name==='Linsly-Chittenden Hall')ridge(face(11),22,10,3.83);
 if(name==='Street Hall')turret(main,L-1.28,2,1.21,h+1.92,4.15);
 if(name==='Lawrence Hall'){
  // College Street is edge 1. Its end towers have unequal silhouettes.
  turret(main,2.34,-.24,1.76,h+2.19,5.16);
  turret(main,L-2.17,-.24,1.46,h+1.08,4.22);
  for(let j of [-1,1])turret(main,L*.5+j*2.42,3.8,.63,h+1.74,2.76)
 }
 if(name==='Welch Hall')for(const x of [1.85,L-1.85])turret(main,x,3.74,1.31,h+1.1,4.5);
 if(name==='Durfee Building'||name==='Farnam Hall'){
  for(const x of [2.1,L-2.1])turret(main,x,3.8,1.29,h+1.5,4.8)
 }
 if(name==='Battell Chapel'){
  const f=face(5),m=f.len/2;
  f.block(m,h-.08,7.5,4.7,-7.5,7.82,brown,15);
  for(let j=-1;j<=1;j++)f.lancet(m+1.85*j,h+.68,1.1,2.93,.41,18,.15);
  f.block(m,h+4.5,8,.35,-7.68,8.02,trim);
  for(let j of [-1,1])turret(f,m+3.5*j,1,.58,h+5,1.75)
 }
 for(let i=0;i<stacks;i++){
  let x=L*(i+.5)/stacks;
  main.block(x,h+.06,1.52,H+1.21,-D/2-.58,1.16,white,17);
  main.block(x,h+H+1,1.78,.29,-D/2-.72,1.44,brown);
  for(let j of [-1,1])main.block(x+j*.41,h+H+1.29,.41,.34,-D/2-.2,.4,brown)
 }
 for(let i=0;i<num;i++)for(let sign of [-1,1]){
  const x=L*(i+.5)/num,z=sign>0?-.54:-D+.54,w=colonial?1.49:1.82;
  const [a,,b]=main.pt(x-w/2*sign,0,z),[c,,d]=main.pt(x+w/2*sign,0,z);
  const f=landmarkFace([a,b],[c,d],y),v=colonial?2.03:2.36;
  f.block(w/2,h+.03,w,v,-1.85,1.93,trim);
  f.face(w/2,h+.34,w*.74,v-.51,.12,21);
  slateRoof(f,w/2,.28,w+.13,2.13,h+v,.82,slate)
 }
}
