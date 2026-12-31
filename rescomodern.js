// Morse and Ezra Stiles, by Eero Saarinen: rubble set in concrete, mostly blank, with narrow
// windows stacked from the ground to the parapet in the notches between the walls.
// Heights from the 2023 state laser survey. Photographs: sah-archipedia.org/node/83402,
// kierantimberlake.com/page/morse-and-ezra-stiles-residential-colleges,
// architecturalrecord.com/articles/7573-morse-and-ezra-stiles-colleges. The exact places of
// single windows, and the sculptures, are simplified.
const saarinenKeys={'Morse College':'mc','Ezra Stiles College':'es'};
const rubble=[106.35,[.92,.90,.88],2.3],saarinenCap=[.64,.62,.59],bronze=[.085,.08,.075];
// Parts of the long footprint, as the corners where each part begins and ends on the outline.
const saarinenParts={
 mc:[{h:12.8,cut:[[-28,-18],[-22,-17]],roof:[.90,.91,.92]},{h:8.4,cut:[[-22,-17],[-32,3],[-43,-2],[-28,-18]],roof:[.55,.57,.58],hall:1},{h:12.6,cut:[[-32,3],[-43,-2]],roof:[.90,.91,.92]}],
 es:[{h:12.8,cut:[[32,11],[26,11]],roof:[.52,.52,.54]},{h:8.4,cut:[[26,11],[17,36],[27,37],[32,11]],roof:[.76,.76,.75],hall:1},{h:12.6,cut:[[17,36],[27,37]],roof:[.52,.52,.54]}]
};
// Join parapet stones at the angle bisector. Running rectangular slabs past
// every turn leaves two coplanar tops, especially on the zigzag towers.
function saarinenCoping(f,poly,i,h,back=.5,front=.1){
 const n=poly.length,L=f.len;
 function miter(x,q){
  const a=f.at(x),b=f.at(x?x-1:1),c=f.at(x,1),u=q[0]-a[0],v=q[1]-a[1];
  const along=u*(b[0]-a[0])+v*(b[1]-a[1]),out=u*(c[0]-a[0])+v*(c[1]-a[1]);
  // Limit the cut on short returns so the inside edge cannot invert.
  const len=dist(a,q),k=.49*Math.min(L,len)/back;
  return clamp(out/Math.max(.001,len-along),-k,k)
 }
 const l=miter(0,poly[(i+n-1)%n]),r=miter(L,poly[(i+2)%n]);
 const ends=z=>[l*z,L-r*z],p=y=>[...ends(-back).map(x=>f.pt(x,y,-back)),...ends(front).reverse().map(x=>f.pt(x,y,front))];
 const a=p(h),b=p(h+.16);
 quad(...a,13,shade(saarinenCap,.55));quad(...b,13,shade(saarinenCap,1.08));
 for(const i of [0,2])quad(a[i],a[i+1],b[i+1],b[i],13,shade(saarinenCap,i?f.light:.78))
}
function saarinenBuild(o){
 const key=o.campus&&!o.min&&saarinenKeys[o.name];if(!key)return false;
 const F=rescoFrame(key),{pad:Y,base}=buildingPad(o.p),low=Math.min(base-Y,-1),ring=o.p.map(F.local),n=ring.length,[cu,cv]=center(ring);
 o.fabric.detail='Residential';group(...center(o.p));
 const f0=planKit(F.at,Y,F.th),within=(u,v)=>inside([u,v],ring);
 const near=q=>ring.reduce((b,p,i)=>dist(p,q)<dist(ring[b],q)?i:b,0);
 // Walk the outline between two corners, in whichever direction stays clear of the others.
 const way=(a,b,avoid)=>{const go=s=>{const l=[a];for(let i=a;i!==b;)l.push(i=(i+s+n)%n);return l},x=go(1),y=go(-1);return avoid.length?avoid.some(k=>x.includes(k))?y:x:x.length>y.length?x:y};
 let parts;
 if(n>40)parts=saarinenParts[key].map(({h,cut,roof,hall})=>{
  const c=cut.map(near);
  // A pair of corners leaves the hall on the other side; the hall itself has two stretches.
  const other=near(key==='mc'?[-27,2]:[18,23]);
  return {h,roof,hall,line:c.length===2?way(c[0],c[1],[other]):[...way(c[0],c[1],[c[2],c[3]]),...way(c[2],c[3],[c[0],c[1]])],breaks:c}
 });
 else{
  const tall=o.h>25,low=o.h<11,h=tall?key==='mc'?37.8:28.9:low?key==='mc'?6.8:7.1:14.4;
  parts=[{h,roof:key==='mc'&&!low?[.90,.91,.92]:[.60,.60,.60],tall,line:ring.map((_,i)=>i),breaks:[],whole:1}]
 }
 const front=(u,v,m)=>key==='mc'?m[0]>.45&&v>-15&&v<3:m[0]<-.45&&v>12&&v<31;
 for(const part of parts){
  const {h,line,roof:tint,hall,tall}=part,poly=line.map(i=>ring[i]),P=(u,v,e)=>{const [x,z]=F.at(u,v);return [x,Y+e,z]};
  roof([poly.map(q=>F.at(...q))],Y+h,13,tint);
  poly.forEach((A,i)=>{
   const B=poly[(i+1)%poly.length],L=dist(A,B);if(L<.05)return;
   const real=part.whole||Math.abs(line[i]-line[(i+1)%line.length])%(n-2)===1,m=[(A[0]+B[0])/2,(A[1]+B[1])/2];
   let nn=[-(B[1]-A[1])/L,(B[0]-A[0])/L];if(inside([m[0]+nn[0]*.1,m[1]+nn[1]*.1],poly))nn=[-nn[0],-nn[1]];
   const f=f0.frame(A,B,[m[0]+nn[0]*9,m[1]+nn[1]*9]),top=h+.55;
   if(!real){if(!hall)f.rect(0,L,8.2,top,0,...rubble);return}
   const voids=[];let at=0;
   for(const [v,w,open] of wallRuns(F.at(...A),F.at(...B),L)){const l=dist(v,w);if(open){const t=Math.max(ground(...v),ground(...w))+3.65-Y;voids.push({x:at+l/2,w:l,h:low-1,v:t-low+1,top:t})}at+=l}
   const holes=[],foot=Math.min(0,...[.2,.8].map(t=>ground(...F.at(...f.at(L*t,.6)))-Y));
   if(hall&&front(...m,nn)){
    const k=Math.max(1,Math.round(L/2.9)),b=L/k;for(let j=0;j<k;j++)if(b>1.5)holes.push({x:(j+.5)*b,h:.25+foot,w:b-.75,v:7.3-foot,bay:1})
   }else if(!hall){
    const s=rescoHash(Math.round(m[0]),Math.round(m[1])),add=(x,w)=>holes.push({x,h:.5+foot,w,v:h-.9-foot});
    if(L>1.15&&L<3.5)add(L/2,Math.min(1.5,L-.5));else if(L>=3.5&&L<7)(s<.72)&&add(s<.36?1.25:L-1.25,1.15);else if(L>=7){const k=tall?1:Math.round(L/5);for(let j=0;j<k;j++)add((j+.5+(s-.5)*.4)*L/k,tall?.85:1.2)}
   }
   const M=holes.filter(q=>!voids.some(g=>Math.abs(g.x-q.x)<(g.w+q.w)/2+.3));
   rescoWall(f,0,L,low,[[0,top],[L,top]],M,voids,rubble,q=>{
    const z=q.bay?-.35:-.6,l=q.x-q.w/2,r=q.x+q.w/2,side=(x,t)=>quad(f.pt(x,q.h,0),f.pt(x,q.h,z),f.pt(x,q.h+q.v,z),f.pt(x,q.h+q.v,0),13,shade([.50,.44,.39],t));
    side(l,.6);side(r,.8);quad(f.pt(l,q.h,0),f.pt(r,q.h,0),f.pt(r,q.h,z),f.pt(l,q.h,z),13,saarinenCap);
    const k=q.bay?1:Math.max(1,Math.round(q.v/3.1)),s=q.v/k;
    for(let j=0;j<k;j++){
     const y=q.h+j*s,t=q.bay?s:s-.62;rescoPane++;
     const U=rescoPane%29,V=rescoPane*7%13,c=[[l,y,U,V+1],[r,y,U+1,V+1],[r,y+t,U+1,V],[l,y+t,U,V]];for(const e of [0,1,2,0,2,3])vertex(f.pt(c[e][0],c[e][1],z),c[e][2],c[e][3],44,[4,q.bay?2:q.w>1.2?2:1,q.bay?5:2]);
     if(!q.bay)f.box(q.x,y+t,q.w,.62,z,.1,bronze)
    }
    f.box(l+.05,q.h,.1,q.v,z,.12,bronze);f.box(r-.05,q.h,.1,q.v,z,.12,bronze)
   });
   if(hall&&front(...m,nn)){const k=Math.max(1,Math.round(L/2.9)),b=L/k;for(let j=0;j<=k;j++){const x=j*b;f.box(x,low,.72,h+.75-low,-.1,1,rubble[1],rubble[0]);f.box(x,h+.75,.8,.12,-.14,1.08,saarinenCap)}}
   f.rect(0,L,h-.05,top,-.42,rubble[0],shade(rubble[1],.8),2.3);saarinenCoping(f,poly,i,top)
  });
  if(tall){
   // Higher block in the middle of each tower.
   const [a,b,c,d,H]=key==='mc'?[34.4,-38.6,41.4,-22.6,40.3]:[-20.8,-28.6,-13.2,-18.8,31.4],q=[[a,b],[c,b],[c,d],[a,d]];
   roof([q.map(p=>F.at(...p))],Y+H,13,tint);
   q.forEach((A,i)=>{const B=q[(i+1)%4],f=f0.frame(A,B,[(A[0]+B[0])*5-9*(a+c)/2,(A[1]+B[1])*5-9*(b+d)/2]),L=f.len;f.rect(0,L,h-.1,H+.5,0,...rubble);f.rect(0,L,H-.05,H+.5,-.4,rubble[0],shade(rubble[1],.8),2.3);saarinenCoping(f,q,i,H+.5,.48,.08)})
  }
  if(hall)for(let i=0;i<4;i++){
   // Three-sided skylights on the dining hall.
   const [u,v]=key==='mc'?[-34.5-i*1.7,-13.5+i*4]:[28-i*.9,21+i*3.3],t=(k,r,e)=>P(u+r*Math.cos(k*2*PI/3+.4),v+r*Math.sin(k*2*PI/3+.4),h+e);if(!inside([u,v],poly))continue;
   for(let k=0;k<3;k++)quad(t(k,1.4,0),t(k+1,1.4,0),t(k+1,.02,1.5),t(k,.02,1.5),13,k?[.30,.42,.47]:[.46,.60,.66])
  }
 }
 return true
}
// Skylights, sculptures, steps and the wooden terrace in the two courts.
function saarinenCourt(k){
 const F=rescoFrame(k),P=(u,v,h)=>{const [x,z]=F.at(u,v);return [x,ground(x,z)+h,z]},cast=[.62,.56,.50];
 const slab=(p,h,t,id,col,size=1)=>{const y=Math.max(...p.map(q=>P(...q,0)[1])),g=(q,e)=>{const [x,z]=F.at(...q);return [x,y+e,z]};for(let i=1;i<p.length-1;i++)quad(g(p[0],h+t),g(p[i],h+t),g(p[i+1],h+t),g(p[i+1],h+t),id,shade(col,1.1));p.forEach((a,i)=>{const b=p[(i+1)%p.length];quad(g(a,h-.7),g(b,h-.7),g(b,h+t),g(a,h+t),id,shade(col,.72+.08*(i%4)),dist(a,b)/size,(t+.7)/size)})};
 const block=(u,v,h,l,w,t,a=0,col=cast,id=13)=>{const c=Math.cos(a)/2,s=Math.sin(a)/2,q=(i,j)=>[u+i*l*c-j*w*s,v+i*l*s+j*w*c],y=P(u,v,0)[1],g=(p,e)=>{const [x,z]=F.at(...p);return [x,y+e,z]},p=[q(-1,-1),q(1,-1),q(1,1),q(-1,1)];quad(...p.map(i=>g(i,h+t)),id,shade(col,1.12));quad(...p.map(i=>g(i,h)),id,shade(col,.5));p.forEach((i,j)=>quad(g(i,h),g(p[(j+1)%4],h),g(p[(j+1)%4],h+t),g(i,h+t),id,shade(col,.74+.09*j)))};
 // Tilted triangles of glass on low concrete wedges.
 const sky=(u,v,r,a)=>{const t=(i,q)=>[u+q*Math.cos(a+i*2*PI/3),v+q*Math.sin(a+i*2*PI/3)],e=[.35,.5,1.5],A=[0,1,2].map(i=>P(...t(i,r),e[i])),I=[0,1,2].map(i=>P(...t(i,r*.8),e[i]+.03));for(let i=0;i<3;i++){const j=(i+1)%3;quad(P(...t(i,r),-.2),P(...t(j,r),-.2),A[j],A[i],13,shade(saarinenCap,.75+.1*i));quad(A[i],A[j],I[j],I[i],13,saarinenCap)}quad(I[0],I[1],I[2],I[2],13,[.50,.68,.76]);courtSolid(F,u,v,r*.6,r*.6,1.1)};
 if(k==='mc'){
  sky(-6.4,-14.6,1.7,.4);sky(-3.2,-12.9,1.7,2.2);sky(.1,-14.2,1.6,1.1);
  block(-14,7,-.3,2.6,1.7,.9,.3,rubble[1],rubble[0]);block(-14,7,.6,1.5,.7,.9,.5);block(-14.3,7,1.5,.8,.9,.8,.1);block(-13.4,7.1,1.3,.6,.6,.6,.8);courtSolid(F,-14,7,1.3,.85,2.6,.3);
  block(22,-15,-.2,1.6,1.2,.5,.2);block(22,-15,.3,.7,.8,1.5,.5,[.72,.60,.46]);block(22.1,-15,1.5,1.4,.6,.5,.2,[.72,.60,.46]);courtSolid(F,22,-15,.8,.6,2,.2)
 }else{
  sky(11.8,-4.2,1.6,.3);sky(13,-1.2,1.6,1.7);sky(16,-1,1.4,2.6);
  // The wooden terrace, a slab of slate with water over it, and broad steps.
  const wood=[.47,.34,.24];for(let i=0;i<9;i++){const v=15.4+i*.96,l=13.2+(i>6?.2:0),r=19.8-i*.3;slab([[l,v],[r,v],[r,v+.9],[l,v+.9]],.02,.08,13,shade(wood,.95+.05*(i%3)))}
  slab([[15,10.6],[18.4,12.8],[13.6,15],[11.6,13.4]],.1,.22,13,[.20,.25,.28]);courtSolid(F,14.8,12.9,2,1.4,.45,.5);
  for(let i=0;i<4;i++)block(9.6+i*.9,21,.02,.92,4.4-i*.2,.62-i*.15,0,[.66,.63,.58]);courtSolid(F,10,21,.9,2.2,.6);
  block(9.2,16.3,-.2,3.6,2.4,.5,.4,[.66,.63,.58]);block(9.2,16.3,.3,.55,.55,1.9,.4,[.76,.72,.65]);block(9.2,16.3,2.2,2.3,.8,.95,.4,[.76,.72,.65]);block(8.2,17,.3,.8,.6,.5,.4,[.76,.72,.65]);courtSolid(F,9.2,16.3,1.9,1.3,2.9,.4);
  block(0,20.5,-.3,1.7,1.3,.8,.2,rubble[1],rubble[0]);block(0,20.5,.5,.6,.5,.7,.2);
  // A folded boat: two leaning sides that meet in a keel, and a dark hollow between them.
  {const a=.2,c=Math.cos(a),s=Math.sin(a),B=(x,z,h)=>P(x*c-z*s,20.5+x*s+z*c,h),n=8,R=Array.from({length:n+1},(_,j)=>{const x=-1.4+2.8*j/n,t=x/1.4;return {x,w:.55*(1-t*t)+.02,rim:1.95+.5*t*t,keel:1.15+.75*t**4}});
   for(let i=0;i<n;i++){const p=R[i],q=R[i+1];for(const z of [-1,1]){quad(B(p.x,z*p.w,p.rim),B(q.x,z*q.w,q.rim),B(q.x,0,q.keel),B(p.x,0,p.keel),13,shade(cast,z>0?.84:1.04));quad(B(p.x,z*p.w,p.rim),B(q.x,z*q.w,q.rim),B(q.x,0,q.rim-.28),B(p.x,0,p.rim-.28),13,shade(cast,.62))}}}courtSolid(F,0,20.5,1.2,.7,2.3,.2)
 }
}
