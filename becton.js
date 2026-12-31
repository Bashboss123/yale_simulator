// The Becton Center on Prospect Street, from a photograph that shows the whole street
// front: an upper block of deep precast panels stands on six tapered piers, with a
// walkway open to the street behind them. The map gives the outline, and also the path
// that runs under the building. Heights are measured against people in the photograph.
//
// d runs along the street from the south end, u runs in from the street.
const bcBays=27,bcPier=[3.5,7.5,11.5,15.5,19.5,23.5],bcDeep=6.4,bcSpring=3.4,bcPeak=4.5,bcPanels=6.1,bcEave=23.1,bcTop=28.4;
const bcStone=[.71,.685,.64],bcCast=[.80,.77,.715],bcGlass=[.055,.065,.075];
let bcPlan=null;
function bcCut(l,side){
 const out=[];
 for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length],p=side(a),q=side(b);if(p>=0)out.push(a);if(p>=0!==q>=0){const t=p/(p-q);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}
 return out
}
// One outline becomes a block in the air and a smaller ground floor under it.
function splitBecton(o){
 if(o?.name!=='Becton Center'||o.p.length!==8)return [];
 const l=o.p.map((a,i)=>dist(a,o.p[(i+1)%8])),k=l.indexOf(Math.max(...l));let A=o.p[k],B=o.p[(k+1)%8];if(A[1]<B[1])[A,B]=[B,A];
 const L=l[k],c=(B[0]-A[0])/L,s=(B[1]-A[1])/L,m=center(o.p),t=(m[1]-A[1])*c-(m[0]-A[0])*s<0?-1:1;
 const at=(d,u)=>[A[0]+d*c-u*s*t,A[1]+d*s+u*c*t],local=([x,z])=>[(x-A[0])*c+(z-A[1])*s,((z-A[1])*c-(x-A[0])*s)*t];
 bcPlan={a:Math.atan2(s,c),th:Math.atan2(s,c),L,at,local,bay:L/bcBays};
 const base=bcCut(bcCut(o.p.map(local),q=>q[1]-bcDeep),q=>q[0]-2.6).map(q=>at(...q));
 bcPlan.core=base;o.becton='upper';o.h=bcTop;o.min=bcSpring;
 return [{...o,mapRecord:0,becton:'ground',min:0,h:bcSpring,holes:[],color:null,p:base}]
}
const bcUnder=(x,z)=>{if(!bcPlan||Math.abs(x-313)>50||Math.abs(z+167)>50)return false;const [d,u]=bcPlan.local([x,z]);return u>-.4&&u<bcDeep+.3&&d>-.4&&d<bcPlan.L+.3||d>-.4&&d<2.9&&u>0&&u<20};
const bcCubes=()=>bcPier.flatMap((p,i)=>[1.35,2.65].map(k=>[(p+k)*bcPlan.bay,-1.15])).slice(0,-1).concat([[1.2*bcPlan.bay,-1.15]]);
function planBectonWalls(){
 if(!bcPlan||!buildings.some(b=>b.becton))return;
 for(const p of bcPier)courtSolid(bcPlan,p*bcPlan.bay,.62,.95,1,5);
 for(const [d,u] of bcCubes())courtSolid(bcPlan,d,u,.32,.32,.5)
}
function bectonBuild(o){
 if(!o.becton||!bcPlan)return false;
 const {at,local,L,bay,a}=bcPlan,Y=bcPlan.Y??=ground(...at(L/2,3)),K=planKit(at,Y,a),{P,B,frame}=K,full=o.p.map(local),n=full.length,mid=local(center(o.p));
 group(...center(o.p));
 const face=(p,q)=>frame(p,q,[p[0]+q[0]-mid[0],p[1]+q[1]-mid[1]]),low=h=>Math.min(...h.map(q=>bareGround(...at(...q))))-Y-.4;
 if(o.becton==='ground'){
  // Rough concrete walls around the stairs, with dark glass between them.
  const at0=low(full);
  for(let i=0;i<n;i++){
   const p=full[i],q=full[(i+1)%n],l=dist(p,q);if(l<.3)continue;
   const f=face(p,q),open=[],south=Math.abs(p[0]-2.6)<.05&&Math.abs(q[0]-2.6)<.05,street=Math.abs(p[1]-bcDeep)<.05&&Math.abs(q[1]-bcDeep)<.05;
   f.rect(0,l,at0,bcPeak+.3,0,13,shade(bcStone,.9));for(let h=.9;h<4.4;h+=.9)f.rect(0,l,h,h+.02,.012,13,shade(bcStone,.62));
   if(street){for(const [b,w] of [[1.5,2],[5.5,3.1],[9.5,2.4],[13.5,3.1],[17.5,2.4],[21.5,3.1]]){const d=p[0]<q[0]?b*bay-p[0]:p[0]-b*bay;open.push([d,w*bay])}}
   else if(south)open.push([l*.56,l*.72]);
   else if(l>20)for(let k=0;k<8;k++)open.push([(k+.5)*l/8,l/8-1.3]);
   for(const [x,w] of open){
    const g=street||south?.05:.9,H=3.05;f.rect(x-w/2,x+w/2,g,g+H-(street||south?0:.9),.03,20,.8,[w,H]);
    const m=Math.max(2,Math.round(w/1.35));for(let k=0;k<=m;k++)f.box(x-w/2+k*w/m,g,.07,H-(street||south?0:.9),.03,.07,bcGlass);
    f.box(x,g+H-(street||south?0:.9),w+.1,.12,.03,.09,bcGlass);if(street||south)f.box(x,2.2,w,.06,.03,.08,bcGlass);
    if(street&&w>7)for(const s of [-1,1])f.box(x+s*.1,.95,.03,.5,.11,.05,[.66,.67,.68])
   }
  }
  return true
 }
 // The street side steps down to the path that runs under the building.
 const edge=[];for(let i=0;i<n;i++)edge.push([full[i],full[(i+1)%n]]);
 const flat=u=>Math.abs(u)<.05;
 for(const [p,q] of edge){
  const l=dist(p,q),f=face(p,q),street=flat(p[1])&&flat(q[1]);
  if(Math.abs(q[0]-p[0])<Math.abs(q[1]-p[1])||l<20){
   // The ends are blank, cast in tall lifts.
   f.rect(0,l,bcSpring,bcTop,0,13,bcStone);for(let h=bcPanels;h<bcTop-1;h+=(bcEave-bcPanels)/4)f.rect(0,l,h,h+.045,.012,13,shade(bcStone,.6));
   for(let h=bcPanels+2.1;h<bcTop-1;h+=(bcEave-bcPanels)/4)f.rect(0,l,h,h+.02,.012,13,shade(bcStone,.78));
   f.rect(0,l,bcTop-.05,bcTop+.5,.02,13,shade(bcStone,1.04));continue
  }
  const m=street?bcBays:Math.round(l/bay),w=l/m,v=(bcEave-bcPanels)/4,back=-.62;
  // A deep beam carries the panels. On the street it rises between the piers.
  if(!street)f.rect(0,l,bcSpring,bcPanels,0,13,shade(bcStone,.97));
  f.rect(0,l,bcPanels-.05,bcPanels,.02,13,shade(bcStone,.55));
  f.rect(0,l,bcEave,bcTop+.5,0,13,shade(bcStone,1.03));f.rect(0,l,bcEave+.02,bcEave+.07,.012,13,shade(bcStone,.6));
  for(let i=0;i<m;i++){
   const x=(i+.5)*w;
   f.rect(i*w-.015,i*w+.015,bcEave,bcTop+.5,.012,13,shade(bcStone,.66));
   // Triangular pockets under the roof line.
   const pocket=[[x-w*.44,bcTop-.25],[x+w*.44,bcTop-.25],[x+w*.44,bcTop-.4],[x-w*.02,bcTop-1.75]];
   f.poly(pocket,.02,13,shade(bcStone,.34));f.poly([[x-w*.44,bcTop-.25],[x-w*.02,bcTop-1.75],[x-w*.02,bcTop-1.35],[x-w*.3,bcTop-.25]],.03,13,shade(bcStone,.72));
   for(let j=0;j<4;j++){
    const y=bcPanels+j*v,pt=(X,H,z)=>f.pt(x+X*w,y+H*v,z),rect=(X,h0,h1,z)=>[pt(-X,h0,z),pt(X,h0,z),pt(X,h1,z),pt(-X,h1,z)];
    const A=rect(.5,0,1,0),R=rect(.455,.03,.975,.02),C=rect(.33,.3,.80,back);
    // The rim, then four splayed sides down to the glass.
    for(let r=0;r<4;r++){const e=(r+1)%4;quad(A[r],A[e],R[e],R[r],13,shade(bcCast,f.light*1.02));quad(R[r],R[e],C[e],C[r],13,shade(bcCast,f.light*[1.1,.93,.66,.8][r]))}
    quad(...C,13,shade(bcCast,.86*f.light));
    for(const s of [-1,1]){
     const g=[pt(s*.215-.095,.33,back+.02),pt(s*.215+.095,.33,back+.02),pt(s*.215+.095,.70,back+.02),pt(s*.215-.095,.70,back+.02)];
     quad(...g,20,.8,.5,1)
    }
    // An angular fin stands between the two windows.
    const z0=back,z1=.06,k=.062,q=(X,H,z)=>pt(X,H,z),lo=.21,hi=.74,tip=.84;
    quad(q(-k,lo+.06,z1),q(k,lo+.06,z1),q(k,hi,z1),q(-k,hi,z1),13,shade(bcCast,f.light*1.07));
    quad(q(-k,hi,z1),q(k,hi,z1),q(k,tip,z0),q(-k,tip,z0),13,shade(bcCast,f.light*1.14));
    quad(q(-k,lo+.06,z1),q(k,lo+.06,z1),q(k,lo,z0),q(-k,lo,z0),13,shade(bcCast,.52));
    for(const s of [-1,1]){quad(q(s*k,lo+.06,z1),q(s*k,hi,z1),q(s*k,tip,z0),q(s*k,lo,z0),13,shade(bcCast,s>0?.88:.74))}
   }
  }
  if(!street)continue;
  // Folded undersides, highest halfway between the piers.
  const ps=[-3.5,...bcPier,30.5].map(k=>k*bay),line=[[0,bcSpring]];
  for(let i=1;i<ps.length;i++){const c=(ps[i-1]+ps[i])/2,ends=i===1||i===ps.length-1;if(!ends)line.push([c-.35,bcPeak],[c+.35,bcPeak]);if(i<ps.length-1){line.push([ps[i]-.5,bcSpring],[ps[i]+.5,bcSpring])}}
  line.push([L,bcSpring]);
  const flip=p[0]>q[0],X=d=>flip?l-d:d;
  for(let i=1;i<line.length;i++){
   const [d0,h0]=line[i-1],[d1,h1]=line[i];f.poly([[X(d0),h0],[X(d1),h1],[X(d1),bcPanels-.05],[X(d0),bcPanels-.05]],0,13,shade(bcStone,.99));
   for(let k=0;k<4;k++){const u0=k*bcDeep/4,u1=(k+1)*bcDeep/4,g=.86-.05*k;quad(P(d0,u0,h0),P(d1,u0,h1),P(d1,u1,h1),P(d0,u1,h0),13,shade(bcStone,h1>h0?g*1.08:h1<h0?g*.9:g))}
  }
  for(let k=1;k<bcBays;k+=1)f.rect(X(k*bay)-.012,X(k*bay)+.012,bcPeak+.35,bcPanels,.012,13,shade(bcStone,.7));
  // Piers: broad and thick at the pavement, drawn in to a blunt point in the beam.
  for(const k of bcPier){
   const d=k*bay,g=bareGround(...at(d,.4))-Y-.3,ring=(w,u0,u1,r,h)=>[[-w,u1],[-w,u0+r],[-r*.55,u0],[r*.55,u0],[w,u0+r],[w,u1]].map(([x,u])=>P(d+x,u,h));
   const R=[ring(.98,-.42,1.7,.42,g),ring(.80,-.36,1.55,.4,2),ring(.60,-.28,1.4,.36,bcSpring+.15),ring(.36,-.12,1.2,.25,5.35)],tone=[.80,.90,1.08,1.0,.76];
   for(let r=1;r<R.length;r++)for(let e=0;e<5;e++)quad(R[r-1][e],R[r-1][e+1],R[r][e+1],R[r][e],13,shade(bcStone,tone[e]));
   for(let r=1;r<R.length;r++)quad(R[r-1][5],R[r-1][0],R[r][0],R[r][5],13,shade(bcStone,.66));
   for(const e of [1,2,3])quad(R[3][e],R[3][e+1],P(d,.0,5.62),P(d,.0,5.62),13,shade(bcStone,1.1));
  }
 }
 // Underside of the south overhang and the back strip of the walkway.
 const south=bcCut(full,q=>2.7-q[0]).filter(q=>q[1]>-1);const s0=bcCut(south,q=>q[1]-bcDeep+.02);
 for(let i=1;i<s0.length-1;i++)quad(P(...s0[0],bcSpring),P(...s0[i],bcSpring),P(...s0[i+1],bcSpring),P(...s0[i+1],bcSpring),13,shade(bcStone,.78));
 roof2(o.p,Y+bcTop+.1);
 for(const [d,u,w,e,h] of [[L*.24,11,14,8,2.7],[L*.62,11,19,9,3.4],[L*.86,10,7,6,2.1]])B(d,u,bcTop+.1,w,e,h,shade(bcStone,.8));
 // Paving under the block and in front of it, following the ground.
 const pave=(d0,d1,u0,u1)=>{const nd=Math.ceil((d1-d0)/1.6),nu=Math.ceil((u1-u0)/1.6),g=(i,j)=>{const q=at(d0+(d1-d0)*i/nd,u0+(u1-u0)*j/nu);return [q[0],ground(...q)+.035,q[1]]};for(let i=0;i<nd;i++)for(let j=0;j<nu;j++)quad(g(i,j),g(i+1,j),g(i+1,j+1),g(i,j+1),poured,shade([.66,.635,.59],.985+.03*((i*7+j*5)%4)/3))};
 pave(0,L,-.35,bcDeep);pave(0,2.65,bcDeep,19.6);
 // Concrete cubes along the pavement, bicycle hoops and lights under the beams.
 for(const [d,u] of bcCubes()){const g=ground(...at(d,u))-Y;B(d,u,g-.1,.56,.56,.58,shade(bcStone,1.05))}
 for(const b of [7.9,8.3,8.7,9.1,9.5,15.9,16.3,16.7])for(const [x,w,h,v] of [[0,.05,0,.8],[.55,.05,0,.8],[.275,.6,.78,.05]]){const g=ground(...at(b*bay,4.9))-Y;B(b*bay,4.6+x,g+h,.05,w,v,[.34,.35,.37])}
 for(let k=0;k<7;k++){const d=(k*4+1.5)*bay;if(d<L)B(d,3.4,(k===0||k===6?bcSpring:bcPeak)-.09,.5,.5,.06,[1.9,1.75,1.45])}
 return true
}
