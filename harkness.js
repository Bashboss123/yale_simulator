// Harkness Tower (James Gamble Rogers, 1917-21), after photographs and Lee Lawrie's sculpture
// records: https://leelawrie.com/works/harkness-tower and
// https://historicbuildingsct.com/harkness-memorial-tower-1917/ . 216 feet: a square shaft, an open
// belfry with a clock of copper bars, an eight-sided stage held by flying buttresses, and a crown.
// Heights are read off photographs, so they are estimates.
const towerClock={h:35.2,out:6.62,r:2.3};
function harknessTower(){
 const x=H[1],z=H[2],y=ground(x,z);group(x,z);
 const skin=15,c=oldStone,mid=[4.15,8.85];
 const spin=(a,u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),z+v*Math.cos(a)+u*Math.sin(a)],solid=(f,x0,x1,h0,h1,o)=>f.face((x0+x1)/2,h0,x1-x0,h1-h0,o,skin,c,(x1-x0)/4,(h1-h0)/4);
 const cap=(ring,h)=>{const m=[x,y+h,z];for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];quad([a[0],y+h,a[1]],[b[0],y+h,b[1]],m,m,13,shade(wornStone,.55))}};
 for(let i=0;i<4;i++){
  const a=.495+PI/2*i,f=landmarkFace(spin(a,6.5,-6.5),spin(a,-6.5,-6.5),y);
  // The foot keeps the footprint that people walk around. Everything above steps back.
  solid(f,0,13,-2,5.6,0);dressedBlock(f,6.5,-1,13,1.55,0,.16,wornStone,.1);dripMold(f,-.1,13.1,5.5,0,.4,.42);
  quad(f.pt(0,5.9,.1),f.pt(13,5.9,.1),f.pt(13,6.7,-.6),f.pt(0,6.7,-.6),13,shade(wornStone,f.light));
  for(const m of mid){
   archedWall(f,m===mid[0]?1.2:6.5,m===mid[0]?6.5:11.8,6.4,15.6,m,1.7,7.6,13.1,-.6,skin,c,.5);windowTracery(f,m,1.7,7.6,13.1,-.85,{glass:1,bars:[10.4]});
   for(const [lo,sill,spring,hi,w] of [[15.6,16.9,18.5,21,1],[21,22.2,24.1,26.5,1.35]]){
    archedWall(f,m===mid[0]?1.2:6.5,m===mid[0]?6.5:11.8,lo,hi,m,w,sill,spring,-.6,skin,c,.55);
    if(lo>20)for(let j=0;j<8;j++)quad(f.pt(m-w/2,sill+.12+j*.36,-.8),f.pt(m+w/2,sill+.12+j*.36,-.8),f.pt(m+w/2,sill+.4+j*.36,-1.08),f.pt(m-w/2,sill+.4+j*.36,-1.08),13,shade([.33,.30,.26],f.light));
    else windowTracery(f,m,w,sill,spring,-.85,{glass:1,g:.09})
   }
  }
  for(const h of [15.4,20.8])dripMold(f,1.2,11.8,h,-.6,.34,.36);
  // The thin buttress between the two bays, all the way up to the parapet.
  for(const [h0,h1,w,d] of [[6.4,20.9,.86,.42],[20.9,30,.74,.34],[30,43,.6,.3]])dressedBlock(f,6.5,h0,w,h1-h0,-.62,d,paleStone,.09);
  // Corner buttresses: five lifts, each smaller, each with a sloped top.
  for(const s of [0,1]){
   const X=q=>s?13-q:q,lifts=[[5.6,10.8,1.5,.5],[10.8,16.2,1.42,.4],[16.2,21.6,1.34,.3],[21.6,27.6,1.26,.2],[27.6,42.4,1.14,.06]];
   for(const [h0,h1,w,o] of lifts){
    const u0=X(-.02-(o>.3?.2:0)),u1=X(w),l=Math.min(u0,u1),r=Math.max(u0,u1);solid(f,l,r,h0,h1,o);
    for(const e of [l,r])quad(f.pt(e,h0,-.62),f.pt(e,h0,o),f.pt(e,h1,o),f.pt(e,h1,-.62),skin,shade(c,f.light*(e===l?.7:.86)),.3,(h1-h0)/4);
    quad(f.pt(l,h1,o),f.pt(r,h1,o),f.pt(r,h1+.75,o-.45),f.pt(l,h1+.75,o-.45),13,shade(paleStone,f.light*1.1));
    stoneRib(f,[[l,h1],[(l+r)/2,h1+1.05],[r,h1]],.16,o-.05,.16,paleStone);leafKnob(f.pt((l+r)/2,h1+1.22,o),.17,paleStone);dripMold(f,l-.04,r+.04,h1-.2,o-.02,.16,.24)
   }
   // Two of Yale's eight worthies on each side.
   canopiedFigure(f,X(.6),33.4,.05,2.35,i*2+s);
   dressedBlock(f,X(.6),40.9,.62,1.2,.02,.12,paleStone,.06)
  }
  // Lanterns on the corner buttresses, and a pair high up that light the carving above.
  for(const s of [0,1])wallLantern(f,s?12.25:.75,3.9,.17,1.15);
  for(const s of [0,1])wallLantern(f,s?12.2:.8,29.6,.1,.8);
  // Balcony below the bells.
  solid(f,1.1,11.9,26.4,28.9,-.6);dripMold(f,1.1,11.9,26.3,-.6,.55,.42);piercedParapet(f,1.2,6.15,26.7,-.22,1.15,7);piercedParapet(f,6.85,11.8,26.7,-.22,1.15,7);
  // The belfry. Both openings run nearly its whole height, and the bells hang behind them.
  for(const m of mid){
   const l=m===mid[0]?1.1:6.5,r=m===mid[0]?6.5:11.9;
   archedWall(f,l,r,28.9,43.8,m,2.75,29.3,38.9,-.72,skin,c,.85);
   windowTracery(f,m,2.75,29.3,38.9,-1.0,{bars:[32.4],g:.17});
   // An ogee hood with leaves climbing to a finial.
   const hood=[];for(let j=0;j<=6;j++){const q=j/6;hood.push([1.52*(1-q)**.8+(q>.6?-.04:0),39.2+3.1*q**.9+(q>.75?(q-.75)*3.4:0)])}
   for(const e of [-1,1]){stoneRib(f,hood.map(([u,h])=>[m+e*u,h]),.16,-.6,.2,paleStone);for(let j=1;j<6;j++)leafKnob(f.pt(m+e*(hood[j][0]+.12),hood[j][1]+.08,-.45),.15,paleStone)}
   leafKnob(f.pt(m,43.55,-.45),.3,paleStone);leafKnob(f.pt(m,43.95,-.45),.17,paleStone)
  }
  for(const e of [1.1,11.9])quad(f.pt(e,28.9,-.72),f.pt(e,43.8,-.72),f.pt(e,43.8,-2),f.pt(e,28.9,-2),skin,shade(c,.6),.3,4);
  dripMold(f,-.1,13.1,43.6,-.3,.5,.45);for(let j=0;j<9;j++){const u=1.9+j*1.15;if(Math.abs(u-6.5)>.3)leafKnob(f.pt(u,43.4,-.42),.16,paleStone)}
  gargoyle(f,6.5,43.75,0,.95);
  piercedParapet(f,1.5,6.2,44.05,-.35,1.35,6);piercedParapet(f,6.8,11.5,44.05,-.35,1.35,6);
  for(const u of [2.8,6.5,10.2])crocketPinnacle(f.pt(u,44,-.42),a,u===6.5?.52:.36,1.7,u===6.5?2.3:1.5,paleStone,3);
  // Corner turrets, with a smaller pinnacle on either side.
  const q=spin(a,-5.75,-5.75);crocketPinnacle([q[0],y+42.3,q[1]],a,1.35,5.6,7.4,wornStone,8);
  for(const [u,v] of [[-4.55,-6],[-6,-4.55]]){const p=spin(a,u,v);crocketPinnacle([p[0],y+42.3,p[1]],a,.62,3.7,3.2,paleStone,4)}
  // A flying buttress from each turret to the eight-sided stage.
  {const p=spin(a,-5.2,-5.2),o=spin(a,-3.05,-3.05),g=landmarkFace(p,o,y),L=dist(p,o),arc=[];for(let j=0;j<=7;j++){const k=j/7;arc.push([L*k,47.2+3.9*Math.sin(k*PI/2)])}
   for(const o2 of [-.17]){stoneRib(g,arc,.42,o2,.34,wornStone);stoneRib(g,arc.map(([u,h])=>[u,h]),.42,.17,-.34,wornStone)}stoneRib(g,arc.map(([u,h])=>[u,h+.27]),.16,-.24,.48,paleStone)}
 }
 const square=[[6.1,-6.1],[-6.1,-6.1],[-6.1,6.1],[6.1,6.1]].map(p=>spin(.495,...p));cap(square,6.6);cap(square,28.95);cap(square,43.95);
 // Bells on their steel frame, in rows behind the clocks.
 const bell=(p,h,r)=>{const g=(k,w)=>Array.from({length:10},(_,i)=>[p[0]+r*w*Math.cos(i*PI/5),y+h+r*k,p[1]+r*w*Math.sin(i*PI/5)]);smoothRows([g(0,1),g(.12,.9),g(.5,.68),g(1.05,.56),g(1.3,.42),g(1.38,0)],[.36,.40,.30],alloyFinish)};
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)bell(spin(.495,-2.7+i*1.8,(j-1)*.5),30.4+j*3.4,.82-.14*j-.05*i);
 for(let j=0;j<4;j++)for(const e of [-1.3,1.3]){const p=spin(.495,-4.6,e),q=spin(.495,4.6,e),f=landmarkFace(p,q,y);f.block(4.6,32+j*3.4,9.2,.2,-.1,.2,[.17,.18,.18])}
 // Eight sides, twice.
 const eight=(r,k)=>{const a=.495+PI/8+k*PI/4,R=r/Math.cos(PI/8);return [x+R*Math.cos(a),z+R*Math.sin(a)]};
 for(const [r,h0,h1,w,sill,spring,g] of [[4.15,43.9,56.6,2.0,46.6,52.7,.14],[3.12,56.6,62.9,1.3,58.5,60.8,.1]]){
  for(let k=0;k<8;k++){
   let p=eight(r,k),q=eight(r,k+1),f=landmarkFace(p,q,y);const n=f.pt(0,0,1);if((n[0]-p[0])*(p[0]-x)+(n[2]-p[1])*(p[1]-z)<0)f=landmarkFace(q,p,y);
   const L=f.len,b=r>4;archedWall(f,0,L,h0,h1,L/2,w,sill,spring,0,skin,c,.55);windowTracery(f,L/2,w,sill,spring,-.25,{bars:b?[49.2]:[],g});
   if(b){for(const e of [-1,1])stoneRib(f,[[L/2+e*1.12,spring+.3],[L/2+e*.62,spring+1.65],[L/2+e*.1,spring+2.35],[L/2,spring+2.9]],.13,-.02,.17,paleStone);leafKnob(f.pt(L/2,spring+3.05,.12),.22,paleStone)}
   dripMold(f,-.05,L+.05,h1-.3,0,.42,.42);dripMold(f,0,L,sill-.5,0,.2,.26);
   if(b)for(let j=0;j<3;j++)leafKnob(f.pt(L*(j+.5)/3,h1-.45,.12),.14,paleStone);
   else{piercedParapet(f,.2,L-.2,h1+.05,-.02,1.1,3);crocketPinnacle(f.pt(L/2,h1+.95,.05),k,.24,.25,.95,paleStone,2)}
   if(b)piercedParapet(f,.25,L-.25,h1+.05,-.05,1.05,4);
   // Shafts at the corners, each ending in a pinnacle. The crown's are the tallest.
   const v=eight(r+.12,k),a=.495+PI/8+k*PI/4;crocketPinnacle([v[0],y+h0,v[1]],a,b?.74:.56,b?12.6:6.4,b?3.3:3.05,wornStone,b?5:5);
   for(const h of b?[48,52.4]:[59.6]){const s=landmarkFace(...[-1,1].map(e=>[v[0]-e*.4*Math.sin(a),v[1]+e*.4*Math.cos(a)]),y),out=s.pt(.4,0,1),inward=(out[0]-v[0])*(v[0]-x)+(out[2]-v[1])*(v[1]-z)<0;const t=inward?landmarkFace(...[1,-1].map(e=>[v[0]-e*.4*Math.sin(a),v[1]+e*.4*Math.cos(a)]),y):s;stoneRib(t,[[0,h],[.4,h+.9],[.8,h]],.13,b?.33:.24,.14,paleStone);leafKnob(t.pt(.4,h+1,b?.42:.32),.15,paleStone);if(b&&h>50)gargoyle(t,.4,h1-.1,.3,1.05)}
  }
  cap(Array.from({length:8},(_,k)=>eight(r,k)),h1-.05)
 }
 // The clock: rings, numerals and minutes cut from copper, open to the bells behind.
 for(let i=0;i<4;i++){
  const a=.495+PI/2*i,f=landmarkFace(spin(a,6.5,-6.5),spin(a,-6.5,-6.5),y),copper=[.34,.60,.53],{h,r,out}=towerClock,o=out-6.5-.06;
  const ring=(q,w,n=32)=>stoneRib(f,Array.from({length:n+1},(_,j)=>[6.5+q*Math.cos(j*2*PI/n),h+q*Math.sin(j*2*PI/n)]),w,o-.08,.08,copper);ring(r,.13);ring(r*.66,.09);ring(r*.12,.1,10);
  const count=[2,3,4,2,3,4,2,3,1,2,3,3],bar=(b,q0,q1,s)=>{const u=Math.sin(b),v=Math.cos(b);stoneRib(f,[[6.5+q0*u+s*v,h+q0*v-s*u],[6.5+q1*u+s*v,h+q1*v-s*u]],.055,o-.07,.06,copper)};
  for(let j=0;j<12;j++){for(let k=0;k<count[(j+11)%12];k++)bar(j*PI/6,r*.68,r*.94,(k-(count[(j+11)%12]-1)/2)*.13);bar((j+.5)*PI/6,r*.66,r,0)}
  for(let j=0;j<4;j++)bar(j*PI/2+PI/4,r*.1,r*.66,0);
  for(const e of [-1,1])f.block(6.5+e*r*.98,h-.09,.5,.18,-.65,.7,[.2,.24,.23])
 }
 if(campusActive)towerPortal()
}
