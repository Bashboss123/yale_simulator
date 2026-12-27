// North campus studies. The measured outlines stay authoritative for collisions.
// Silhouettes follow Yale's photographs. Ornament and section profiles are estimates.
// https://yalebulldogs.com/facilities/ingalls-rink/12
// https://sustainability.yale.edu/sites/default/files/kroon1.pdf
// https://som.yale.edu/about/plan-a-visit/about-the-building
// https://nhba.yale.edu/building?id=658
// https://www.astro.yale.edu/faison/lfo/
function scienceEdges(p,y,hole=false){
 const flip=(p.reduce((s,[x,z],i)=>{const b=p[(i+1)%p.length];return s+x*b[1]-z*b[0]},0)>0)!==hole;
 return p.map((a,i)=>{const b=p[(i+1)%p.length];return flip?landmarkFace(b,a,y):landmarkFace(a,b,y)})
}
function specialScience(o){
 if(!o.campus)return false;
 const p=o.p;
 const rink=o.name==='Ingalls Rink'&&p.length===19;
 if(!rink&&!(o.name==='Kroon Hall'&&p.length===10))return false;
 const grade=buildingPad(p),y=grade.pad,B=grade.base-y,fs=scienceEdges(p,y);
 group(...center(p));
 const steel=[.56,.6,.61],snow=[.91,.91,.86],oak=[.61,.39,.23];
 if(rink){
  // Loft the two halves of the Whale between its actual perimeter and the concrete arch.
  const a=p[1],b=p[10],D=dist(a,b),dx=(b[0]-a[0])/D,dz=(b[1]-a[1])/D;
  const local=P=>[(P[0]-a[0])*dx+(P[1]-a[1])*dz,(P[1]-a[1])*dx-(P[0]-a[0])*dz];
  const P=(t,s,h)=>[a[0]+dx*t-dz*s,y+h,a[1]+dz*t+dx*s];
  const arch=t=>19.5-12.1*((t-D*.5)/(.5*D))**2;
  const eave=t=>5.2+2.2*((t-D*.5)/(.5*D))**2;
  // The end strips are vertical clerestories where roof and glass meet.
  for(let i=0;i<p.length;i++){
   let [u,r]=local(p[i]),[v,s]=local(p[(i+1)%p.length]),f=fs[i],L=f.len;
   let n=Math.ceil(L/2);
   f.face(L/2,B,L,1.6-B,0,15,white,L/5,1);
   f.face(L/2,1.6,L,3.58,0,28,[.74,.83,.86],n,1);
   for(let k=0;k<n;k++){
    const A=k/n,C=(k+1)/n;
    const R=(q,w,dh=0)=>{
     let t=u+(v-u)*q,l=r+(s-r)*q;
     const h=eave(t)+(arch(t)-eave(t))*w*w;
     return P(t,l*(1-w),h+dh)
    };
    const F=(q,h)=>P(u+(v-u)*q,r+(s-r)*q,h);
    quad(F(A,5.12),F(C,5.12),R(C,0),R(A,0),28,.83);
    quad(R(A,-.004,-.51),R(C,-.004,-.51),R(C,-.004),R(A,-.004),13,steel);
    f.block(A*L,1.5,.13,eave(u+(v-u)*A)-1.53,-.05,.18,charcoal);
    for(let j=0;j<10;j++){
     let w=j/10,e=(j+1)/10;
     const roofPoint=(q,t,h=0)=>{
      // Elevated roof at the ends, intersecting projecting horns.
      const x=R(q,t,h),l=u+(v-u)*q;
      x[1]+=Math.max(0,1-Math.min(l,D-l)/13)*6.2*t;
      return x
     };
     quad(roofPoint(A,w),roofPoint(C,w),roofPoint(C,e),roofPoint(A,e),13,shade(steel,.64+.32*w+.055*(k%2)));
     quad(roofPoint(A,w,.024),roofPoint(A+.035/n,w,.024),roofPoint(A+.035/n,e,.024),roofPoint(A,e,.024),13,ash)
    }
   }
  }
  for(let i=-4;i<58;i++){
   const rib=(n,s,h=0)=>{
    let t=D*n/54,end=Math.min(t,D-t);
    return P(t,s,arch(t)+1.23+Math.max(0,1-end/13)*6.2+h)
   };
   quad(rib(i,-.61),rib(i,.61),rib(i+1,.61),rib(i+1,-.61),13,snow);
   for(let side of [-.61,.61])quad(rib(i,side),rib(i+1,side),rib(i+1,side,-1.58),rib(i,side,-1.58),15,1.12,.6,.35);
   if(i<0||i>=54)quad(rib(i,-.61,-1.58),rib(i,.61,-1.58),rib(i+1,.61,-1.58),rib(i+1,-.61,-1.58),13,ash)
  }
  for(let t of [0,D]){
   const [x,,z]=P(t,0,0);
   cube(x,y+B,z,1.85,1.86,14-B,15,white,Math.atan2(dz,dx))
  }
  for(let j of [0,1,9,10]){
   const f=fs[j];f.block(f.len/2,3.72,f.len,.32,0,2.65,steel);
   f.face(f.len/2,-.2,4.2,3.85,.18,28,white,2,1)
  }
 }else{
  // Kroon: sandstone sides, oak brise-soleil, arched zinc roof and cell array.
  let rise=5.85,spring=20.2-rise;
  for(let [i,f] of fs.entries()){
   const l=f.len,m=l/2,n=Math.max(1,Math.round(l/3.2));
   f.face(m,B,l,spring-B,0,15,[1.09,.98,.86],l/3,4);
   if(i===0||i===2){
    f.face(m,.1,l,spring-.1,.08,28,white,5,4);
    for(let j=0;j<24;j++){
     const X=t=>m*(1+Math.cos(t*Math.PI/24)),H=t=>spring+rise*Math.sin(t*Math.PI/24);
     quad(f.pt(X(j),spring,.04),f.pt(X(j+1),spring,.04),f.pt(X(j+1),H(j+1),.04),f.pt(X(j),H(j),.04),13,[.21,.34,.39])
    }
    for(let h=3.75;h<20;h+=.37){
     let w=l*Math.sqrt(1-(Math.max(0,h-spring)/rise)**2);
     f.block(m,h,w,.13,.13,.52,oak)
    }
    for(let j=0;j<=10;j++)f.block(j*l/10,0,.14,spring+rise*Math.sqrt(1-(j/5-1)**2),.09,.32,shade(oak,.72));
    f.block(m,3.28,l*.72,.2,0,2.05,steel)
   }else if(l>5){
    for(let j=0;j<4;j++){
     const h=.71+3.49*j;
     f.face(m,h,l-.44,2.33,.03,28,white,n,1);
     f.band(h+2.31,.12,.47,ash)
    }
    for(let j=0;j<=n;j++)f.block(j*l/n,.1,.31,spring-.05,-.04,.24,sand)
   }
   f.band(spring-.16,.28,.49,steel)
  }
  const end=(j,t,h=0)=>fs[j].pt(fs[j].len*.5*(1+(j===0?1:-1)*Math.cos(t)),spring+rise*Math.sin(t)+h,.23);
  function roofPt(t,v,h=0){
   const a=end(0,t,h),b=end(2,t,h);return a.map((x,i)=>x+(b[i]-x)*v)
  }
  for(let i=0;i<32;i++){
   const t=i*Math.PI/32,r=(i+1)*Math.PI/32;
   quad(roofPt(t,0),roofPt(t,1),roofPt(r,1),roofPt(r,0),13,shade(steel,.75+.27*Math.sin(t)));
   if(i>=5&&i<=14)for(let j=2;j<37;j++){
    const a=j/39,b=(j+.95)/39;
    quad(roofPt(t,a,.135),roofPt(t,b,.135),roofPt(r-.006,b,.135),roofPt(r-.006,a,.135),13,[.105,.18,.26+.015*(j%3)])
   }
  }
 }
 return true
}

// Roof monitors and bay spacing are inferred. Entrances keep their mapped clearances.
const hillStudies=new Map([
 ['Peabody Museum','museum'],['Osborn Memorial Laboratories','osborn'],
 ['Sage Hall','sage'],['Sloane Physics Laboratory','sloane'],['Marsh Hall','marsh'],
 ['Malone Center','malone'],['Yale School of Management, Edward P. Evans Hall','evans'],
 ['Yale Health Center','health'],['Kline Geology Laboratory','geo'],
 ['Kline Chemistry Laboratory','chem'],['Leitner Family Observatory and Planetarium','leitner']
]);
function scienceDetail(o,y,top){
 const k=hillStudies.get(o.name);
 if(!o.campus||!k)return false;
 const h=top-y,F=scienceEdges(o.p,y),silver=[.72,.74,.72],bronze=[.43,.33,.23],slate=[.19,.21,.24],
 ivory=[.91,.86,.74],brick=[.51,.24,.17],tint=[.32,.46,.52],copper=[.27,.43,.39];
 group(...center(o.p));
 if(k==='leitner'){
  // Ribbed telescope housing at the south, planetarium shell to the north.
  for(const [a,b,r] of [[627.9,-1282.5,4.1],[631.8,-1305.5,6.56]]){
   const [x,z]=campusXY(a,b);
   const P=(i,j)=>[x+r*Math.cos(i*PI/16)*Math.cos(j*PI/20),top+1.14+r*Math.sin(j*PI/20),z+r*Math.sin(i*PI/16)*Math.cos(j*PI/20)];
   for(let i=0;i<32;i++){
    const A=P(i,0),B=P(i+1,0);
    quad([A[0],top,A[2]],[B[0],top,B[2]],B,A,13,slate);
    for(let j=0;j<10;j++)quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),13,r<5&&(i===0||i===15)?charcoal:shade(silver,.82+.095*(i%2)+j*.02))
   }
  }
 }
 for(let [i,f] of F.entries()){
  const L=f.len,M=L/2,n=Math.max(1,Math.round(L/3.65));
  if(L<1.6)continue;
  if(labStudies.has(o.name)){engineeringEdge(f,k,h);continue}
  if(k==='evans'||k==='malone'||k==='health'){
   const ev=k==='evans',mal=k==='malone',finish=ev?silver:mal?bronze:ivory;
   f.band(h-.38,.49,ev?1.32:.61,finish);
   f.band(h-.67,.23,.44,charcoal);
   for(let j=1;j<(ev?4:mal?7:6);j++)f.band(h*j/(ev?4:mal?7:6)-.08,.17,ev?.26:.38,finish);
   for(let j=0;j<n;j++){
    const x=j*L/n;
    f.block(x,3.9,.105,h-4,-.02,.38,ev?charcoal:finish);
    if(ev&&j%2===1)f.block(x,4,.27,h-4.3,.34,.81,silver);
    if(mal&&i===3)for(let b=0;b<4;b++)f.block(x+b*L/(4*n),5,.075,h-6,.08,.48,bronze)
   }
   if(ev&&i===16)f.block(M,5.15,L*.82,.52,-.05,4.2,silver);
   if(k==='health'&&L>19)for(let j=1;j<5;j++)f.block(M,j*h/6+.4,L,.41,.08,.46,copper);
   continue
  }
  if(k==='geo'||k==='chem'||k==='leitner'){
   f.band(h-.67,.56,.38,sand);f.band(h-.1,.23,.52,silver);
   for(let j=4;j<h-1;j+=4.25)f.band(j,.19,.28,k==='geo'?ivory:ash);
   if(L>28)for(let j=1;j<n;j+=2)f.block(j*L/n,4,.39,h-4,.01,.26,brick);
   if((k==='geo'&&i===1)||(k==='chem'&&i===8)){
    f.block(M,h,L*.68,1.56,-8,5.1,charcoal);
    for(let j=0;j<6;j++)f.block(M,h+.15+j*.24,L*.69,.095,-2.94,.23,silver);
    if(k==='chem')for(let j=-3;j<=3;j++)f.block(M+j*3,h+1.5,.55,2.2,-5,.55,silver)
   }
   continue
  }
  const marsh=k==='marsh',museum=k==='museum',osborn=k==='osborn';
  f.band(h-.59,.39,.44,marsh?ivory:sand);f.band(h-.17,.26,.53,marsh?slate:chalk);
  f.band(4.06,.22,.24,marsh?ivory:chalk);
  if(marsh){
   if(i===0)slateRoof(f,M,.1,L+.36,20.65,h,4.6,slate);
   if(i===1)for(let j of [.16,.84]){
    f.block(L*j,h,1.59,5.49,-7,1.28,brick,17);
    f.block(L*j,h+5.4,1.8,.29,-7.1,1.49,sand)
   }
   for(let x=.25;x<L;x+=.77)f.block(x,h-.8,.32,.23,.03,.35,ivory);
   continue
  }
  if(L<8)continue;
  for(let j=0;j<n;j+=museum?2:3)f.pier(j*L/n,4.3,h-4.05,museum?.89:.56,.49,osborn?1.54:0);
  if(museum&&i===3||osborn&&i===14||k==='sage'&&i===0||k==='sloane'&&i===3){
   const W=museum?11:8;
   f.block(M,4.33,W,h-4.19,.01,.47,sand,15);
   for(let j=-1;j<=1;j++)f.lancet(M+j*W*.278,5.3,W*.226,h-6.9,.53,18,.13);
   slateRoof(f,M,.76,W+.61,museum?13:9,h+.1,museum?5.25:3.93,slate);
   for(let j of [-1,1])f.finial(M+j*W*.5,h+.18,.5,.79,1.95)
  }
  if(k==='sloane'&&i===3){
   const sill=ground(482.19,-708.36)-y,oak=[.49,.254,.115],stone=[.65,.452,.351];
   f.block(M,sill-.21,4.9,.22,0,1.45,stone);
   f.block(M,sill,4.23,3.87,0,.56,stone);
   f.block(M,sill+3.65,4.76,.32,0,.91,copper);
   for(const k of [-1,1]){
    f.block(M+k*1.88,sill,.36,3.6,.52,.29,stone);
    f.block(M+k*.74,sill,1.45,3.13,.56,.121,oak);
    for(const j of [-1,1]){
     f.block(M+k*.74+j*.31,sill+.28,.49,.89,.68,.034,[.31,.164,.09]);
     f.block(M+k*.74+j*.31,sill+1.42,.49,1.48,.68,.039,[.16,.22,.24])
    }
    f.block(M+k*.14,sill+.9,.053,.64,.72,.083,[.8,.57,.3])
   }
  }
  if(k==='sloane'&&L>20)for(let j=0;j<L-1;j+=2.29)f.block(j+.67,h,.98,.68,-.5,.54,sand);
  if(osborn&&L>20)for(let j=5;j<L-3;j+=10.6)f.block(j,h,1.22,2.7,-4,1.4,brick,17)
 }
 if(k==='evans')for(const ring of o.holes)for(const f of scienceEdges(ring,y,true)){
  f.band(h-.41,.48,.91,silver);
  for(let j=0;j<f.len;j+=2.25)f.block(j,4,.12,h-4,0,.29,silver)
 }
 return true
}

// Palette studies. The observed materials inform the models, while colours,
// bay counts and section depths are approximations. Preserve sampled roof hue.
// https://www.cs.yale.edu/homes/hupfer/watson-story.html
// https://sustainability.yale.edu/sites/default/files/chemresearch.pdf
// https://www.loc.gov/pictures/item/2008675044/
// https://danieloliver.gallery/usr/library/documents/main/20201005_breuer-catalogue_proof_compressed.pdf p.27
const labStudies=new Map([
 ['Becton Center',['breuer',29,[1.02,.99,.93]]],
 ['Arthur K. Watson Hall',['watson',27,[1.13,.89,.79]]],
 ['Mason Laboratory',['mason',27,[.95,.81,.73]]],
 ['Dunham Laboratory',['dunham',27,[1.06,.94,.85]]],
 ['Class of 1954 Chemistry Research Building',['research',27,[1.15,.92,.81]]],
 ['Class of 1954 Environmental Science Center',['environment',27,[1.07,1,.96]]],
 ['Greeley Memorial Laboratory',['greeley',29,[.92,.89,.82]]],
 ['Wright Laboratory',['wright',29,[.95,.96,.99]]],
 ['Wright Laboratory West',['west',27,[1.03,1,.89]]],
 ['Electron Accelerator Laboratory',['accelerator',27,[.91,.91,.86]]],
 ['Bass Center',['bass',29,[1.05,1,.93]]],
 ['Greeley Greenhouse',['glass',28,[1.09,1.16,1.09]]],
 ['Experimental Greenhouse',['glass',28,[1.2,1.28,1.21]]],
 ['Display Greenhouse',['glass',28,[1.13,1.21,1.18]]],
 ['Government Greenhouse',['glass',28,[1.11,1.19,1.17]]]
]);
for(const [name,[key]] of labStudies)hillStudies.set(name,key);
const hillColors={
 museum:[31,1.07,.97,.89],osborn:[25,.91,.9,.84],sage:[25,1.03,.98,.87],
 sloane:[31,.96,.88,.79],marsh:[26,1.02,.9,.86],malone:[28,.93,.99,.98],
 evans:[28,1.08,1.17,1.19],health:[28,.97,1.08,1.03],geo:[27,.99,.87,.77],
 chem:[27,1.13,.9,.82],leitner:[29,.99,1,1.07]
};
function scienceFinish(o,profile){
 const key=hillStudies.get(o.name),t=hillColors[key],study=labStudies.get(o.name);
 if(!key)return profile;
 profile.id=t?t[0]:study[1];
 profile.tint=t?t.slice(1):study[2].slice();
 if(key==='glass')profile.roofTint=[.38,.56,.6];
 else if(!o.color)profile.roofTint=['marsh','sage','osborn','watson','museum'].includes(key)?[.27,.3,.33]:[.53,.54,.53];
 return profile
}
function engineeringEdge(f,k,h){
 const {pt,block,face,band,len:L}=f,m=L/2,silver=[.69,.73,.72],terra=[.66,.4,.27];
 if(k==='breuer'){
  // Breuer's projecting precast surrounds, with recessed glazing on four upper levels.
  const n=Math.max(1,Math.round(L/3.15)),w=L/n,v=(h-5.1)/4;
  band(4.8,.33,.94,ash);band(h-.22,.31,.92,sand);
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
   const x=(i+.5)*w,y=5.1+j*v;
   const rect=(W,H,Y,z)=>[pt(x-W,Y,z),pt(x+W,Y,z),pt(x+W,Y+H,z),pt(x-W,Y+H,z)];
   const a=rect(w*.496,v-.04,y,.83),b=rect(w*.34,v*.59,y+v*.22,.84),c=rect(w*.256,v*.45,y+v*.29,.18);
   for(let r=0;r<4;r++){
    const l=(r+1)%4;
    quad(a[r],a[l],b[l],b[r],13,[.69,.67,.62]);
    quad(b[r],b[l],c[l],c[r],13,[chalk,sand,ash,sand][r])
   }
   quad(...c,20,.85,.5,1);
  }
 }else if(k==='watson'){
  band(4.33,.43,.32,terra);band(h-.54,.54,.65,terra);
  const n=Math.max(1,Math.round(L/3.63)),w=L/n;
  for(let i=0;i<n;i++){
   const x=w*(i+.5),r=w*.33,y=h-3.1;
   face(x,y-2.1,2*r,2.12,.14,21);
   for(let j=0;j<12;j++){
    const p=(t,d)=>pt(x+d*Math.cos(t*PI/12),y+d*Math.sin(t*PI/12),.24);
    quad(p(j,r),p(j+1,r),p(j+1,r+.27),p(j,r+.27),13,j%2?terra:sand);
    quad(p(j,r),p(j+1,r),p(0,0),p(0,0),13,charcoal)
   }
   block(x,y-2.21,2*r+.32,.16,.03,.39,terra);
   block(w*i,4.8,.31,h-5.12,.01,.29,terra)
  }
 }else if(k==='greeley'){
  band(h-.5,.49,1.56,sand);
  const n=Math.round(L/6);
  for(let i=0;i<n;i++){
   const x=(i+.5)*L/n;
   block(x,0,.43,h-.45,.03,.57,ash);
   for(let s of [-1,1])quad(pt(x,h-2.41,.54),pt(x+s*1.86,h-.49,.54),pt(x+s*1.27,h-.49,.54),pt(x,h-1.91,.54),13,sand)
  }
 }else if(k==='glass'){
  band(h-.2,.21,.22,silver);
  for(let x=.2;x<L;x+=1.48)block(x,.12,.077,h-.1,0,.15,silver)
 }else{
  const warm=['mason','dunham','environment','research'].includes(k);
  const trim=warm?sand:silver;
  band(h-.52,.42,.47,trim);band(h-.72,.15,.3,charcoal);
  const n=Math.max(1,Math.round(L/({mason:5.1,dunham:4.1,environment:3.78,research:3.3,bass:4.6}[k]||6.5)));
  if(L>6&&h>5){
   for(let i=1;i<n;i++)block(L*i/n,4,.23,h-4.5,.05,.31,warm?terra:ash);
   if(warm||k==='bass')for(let j=4.2;j<h-1;j+=4.18)band(j,.16,.26,trim);
   else face(m,h-3.17,L-.42,2.21,.16,22,[.85,.88,.9],n,1)
  }
 }
}
