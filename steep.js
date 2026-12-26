// Steep Café, in the glass pavilion between Kline Tower and the Yale Science Building.
// Walls, counters, stairs and furniture stand where the architects' first floor plan
// puts them (see sciencecommons.js). The look of the counter, the oak ceilings and the
// chairs follows the owner's photographs. The upper level is not on that plan, so its
// size comes from the stairs and its furniture is a guess.
let steep=null;
function hospitalityArt(i){
 const g=canvas(512).getContext('2d'),orange='#f0612a',royal='#2137c4';
 g.fillStyle=i===91?'#e2b58c':i===90||i===92?royal:'#162931';g.fillRect(0,0,512,512);
 if(i===91){
  // Oak ceiling coffers. Fine slats with dark gaps inside every frame.
  for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=128){
   g.fillStyle='#6b432a';g.fillRect(x+8,y+8,112,112);
   for(let j=0;j<10;j++){g.fillStyle=(j+x/128+y/128)%3?'#c98f63':'#d29a6e';g.fillRect(x+8,y+9+j*11.2,112,7.4)}
  }
 }else if(i===90){
  // Café wordmark with curling orange steam on a blue screen.
  g.strokeStyle='#ff7a35';g.lineWidth=15;g.lineCap='round';
  for(let k=0;k<4;k++){g.beginPath();g.arc(256,226,42+k*25,-PI*(.93-k*.05),-PI*(.12+k*.09));g.stroke()}
  g.fillStyle='#fff';g.textAlign='center';g.font='bold 124px Arial';g.fillText('STEEP',256,356,440);
  g.font='34px Arial';g.fillText('C A F É',256,418)
 }else if(i===92){
  // Two blue menu screens side by side.
  g.fillStyle='#0b1240';g.fillRect(253,0,6,512);
  g.fillStyle='#fff';
  const board=(x,title,rows)=>{
   g.textAlign='left';g.font='bold 34px Arial';g.fillText(title,x+18,54,220);g.fillStyle='#ff9a5c';g.fillRect(x+18,68,216,4);g.fillStyle='#fff';
   g.font='bold 25px Arial';rows.forEach(([name,price],k)=>{
    g.textAlign='left';g.fillText(name,x+18,112+k*47,160);g.textAlign='right';g.fillText(price,x+236,112+k*47)})
  };
  board(0,'coffee & tea',[['Espresso','3.50'],['Cappuccino','4.50'],['Latte','4.75'],['Mocha','5.00'],['Cold brew','4.50'],['Matcha','4.95'],['Chai','4.75'],['House tea','3.25']]);
  board(258,'pizza & panini',[['Cheese','4.00'],['Pepperoni','4.50'],['Veggie','4.50'],['Caprese','8.75'],['Italian','9.25'],['Soup','5.50'],['Croissant','3.95'],['Muffin','3.50']])
 }else{
  g.textAlign='center';g.fillStyle='#fff1cd';
  const lines=[['PASTA','FRESHLY MADE'],['GRILL','FROM THE HEARTH'],['BOWLS','GRAINS  &  GREENS'],['PIZZA','WOOD FIRED']][i-93];
  lines.forEach((l,j)=>{g.font=(j?'36':'78')+'px Georgia';g.fillText(l,256,253+j*89,462)});
  g.strokeStyle='#d3a962';g.lineWidth=4;g.strokeRect(12,15,488,482)
 }
 return g.getImageData(0,0,512,512).data
}
const steepTop=11.2,mezz=[-1.9,7.1,6.3,25.9];
const steepWest=6.8,steepEast=26.3,steepSouth=-15.4,steepNorth=12;
// Glass on all four sides, a wide copper canopy and the grey plant room above it.
function steepShell(){
 const {at,a,Y}=sci;group(...at(-1.7,16));
 const X=sciKit(0,0),{kit,box}=X,black=[.085,.09,.1],copper=[.74,.44,.27],grey=[.50,.52,.53];
 const side=(u0,v0,u1,v1,gaps=[])=>{
  const L=Math.hypot(u1-u0,v1-v0),K=kit((u0+u1)/2,(v0+v1)/2,Math.atan2(v1-v0,u1-u0)),n=Math.round(L/1.7),open=x=>gaps.some(([p,q])=>x>p&&x<q);
  for(let i=0;i<=n;i++){const x=i*L/n,b=open(x)?2.8:0;K.box(x-L/2,0,b,.085,.2,steepTop+.3-b,black)}
  K.box(0,0,5.55,L,.18,.12,black);K.box(0,0,steepTop,L,.22,.35,black);
  for(const [p,q] of gaps){K.box((p+q)/2-L/2,0,2.75,q-p,.2,.12,black);for(const x of [p,q])K.box(x-L/2,0,0,.1,.22,2.8,black)}
  let x=0;for(const [p,q] of [...gaps,[L,L]]){if(p>x)K.box((x+p)/2-L/2,0,-.4,p-x,.24,.56,black);x=q}
  // Thin printed lines shade the upper panes.
  for(let y=7.4;y<steepTop-.1;y+=.3)K.box(0,0,y,L,.02,.022,[.80,.70,.62])
 };
 side(steepSouth,steepWest,steepSouth,steepEast);side(steepNorth,steepWest,steepNorth,steepEast);
 side(steepSouth,steepEast,steepNorth,steepEast,[[7.2,9.2],[18.8,20.8]]);
 side(steepSouth,steepWest,-9.6,steepWest);side(6.4,steepWest,steepNorth,steepWest);
 // Copper coffers continue outside as the canopy.
 const m=[(steepSouth+steepNorth)/2,(steepWest+steepEast)/2],W=steepNorth-steepSouth,D=steepEast-steepWest,E=2.7,h=steepTop+.36;
 for(const s of [-1,1]){box(m[0],m[1]+s*(D/2+E/2),h+.16,W+2*E,E,.14,shade(copper,.82));box(m[0]+s*(W/2+E/2),m[1],h+.16,E,D,.14,shade(copper,.82))}
 for(const s of [-1,1]){
  for(let i=0;i<=22;i++)box(steepSouth-E+i*(W+2*E)/22,m[1]+s*(D/2+E/2),h,.11,E,.17,copper);
  for(const k of [.1,1.3,2.55])box(m[0],m[1]+s*(D/2+k),h,W+2*E,.11,.17,copper);
  for(let i=0;i<=13;i++)box(m[0]+s*(W/2+E/2),steepWest+i*D/13,h,E,.11,.17,copper);
  for(const k of [.1,1.3,2.55])box(m[0]+s*(W/2+k),m[1],h,.11,D,.17,copper);
  box(m[0],m[1]+s*(D/2+E),h-.03,W+2*E+.1,.1,.36,shade(copper,.62));box(m[0]+s*(W/2+E),m[1],h-.03,.1,D+2*E,.36,shade(copper,.62))
 }
 box(m[0],m[1],h+.3,W-.4,D-.4,1.75,grey);for(let y=.35;y<1.9;y+=.38)box(m[0],m[1],h+y,W-.34,D-.34,.03,shade(grey,.72));
 for(const u of [-7.5,3.4]){box(u,m[1],h+2.05,3.8,D-4,.75,shade(grey,.9));box(u,m[1],h+2.8,3.4,D-4.4,.05,[.42,.6,.63])}
 // Doorsteps to the terrace on the east side.
 for(const d of sciSteps)if(d.k&&d.b>27)X.face(at3(d.u0,d.a),at3(d.u1,d.a),at3(d.u1,d.b),at3(d.u0,d.b),bsLime,[.80,.81,.80]);
 for(const d of sciSteps)if(!d.k)X.face(at3(d.a,d.v0),at3(d.b,d.v0),at3(d.b,d.v1),at3(d.a,d.v1),bsLime,[.80,.81,.80]);
 function at3(u,v){const [x,z]=at(u,v);return [x,(sciLevel(x,z)??Y)+.012,z]}
}
function drawSteep(){
 if(!sci)return;
 steepShell();sciPart('science',170);
 const seen=()=>!sciAway||sciH>-3,X=sciKit(0,0,seen);
 const {face,sheet,kit,tub,pouf,drum,pedestal,pillow,turnRing,box,stop,under,at}=X;
 const {black,steel,oak,cream,pale,glowing,soft,board}=fitout;
 const teal=[.05,.30,.33],amber=[.80,.42,.14],navy=[.08,.15,.27],beige=[.70,.64,.55],lime=[.62,.62,.10],umber=[.20,.105,.075],clay=[.66,.39,.27],rust=[.62,.17,.055],neon=[2.4,.85,.22],dark=[.075,.08,.088];
 const screen=(u,v,w,h,H,id,s=1,k=1.5)=>{const p=(x,y,a,b)=>vertex(at(u+s*x,v,y),a,b,id,[k,k,k]);p(-w/2,h,0,1);p(w/2,h,1,1);p(w/2,h+H,1,0);p(w/2,h+H,1,0);p(-w/2,h+H,0,0);p(-w/2,h,0,1)};
 // Terracotta boards under the tables meet pale terrazzo along a curved seam.
 const seam=v=>-3.1+.55*Math.sin(v*.33+.4);
 for(let v=steepWest;v<steepEast-.01;v+=.65){
  const w=v+.65;for(let k=0;k<4;k++){const p=v+k*.1625,q=p+.1625;face(at(steepSouth,p,0),at(seam(p),p,0),at(seam(q),q,0),at(steepSouth,q,0),bsBeam,shade(clay,.90+.17*X.speckOf(p*3.1)))}
  const cut=v+.33>sciStairs[1].from&&v+.33<sciStairs[1].end+.02;
  for(const [p,q] of cut?[[null,8.3],[9.9,steepNorth]]:[[null,steepNorth]])face(at(p??seam(v),v,0),at(q,v,0),at(q,w,0),at(p??seam(w),w,0),bsTerrazzo,[1.0,.965,.90])
 }
 // Coffered oak ceiling with slats inside every frame.
 const nu=11,nv=8,cu=(steepNorth-steepSouth)/nu,cv=(steepEast-steepWest)/nv,ceil=[.86,.56,.35];
 sheet(steepSouth,steepWest,steepNorth,steepEast,steepTop+.02,bsPlain,[.30,.17,.10]);
 for(let i=0;i<=nu;i++)box(steepSouth+i*cu,(steepWest+steepEast)/2,steepTop-.24,.17,steepEast-steepWest,.24,ceil,bsBeam);
 for(let j=0;j<=nv;j++)box((steepSouth+steepNorth)/2,steepWest+j*cv,steepTop-.24,steepNorth-steepSouth,.17,.24,ceil,bsBeam);
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  const u=steepSouth+(i+.5)*cu,v=steepWest+(j+.5)*cv,turn=(i+j)%2;
  box(u,v,steepTop-.16,.09,cv,.14,shade(ceil,.95),bsBeam);box(u,v,steepTop-.16,cu,.09,.14,shade(ceil,.95),bsBeam);
  for(let k=0;k<9;k++){const t=(k+.5)/9-.5;turn?box(u+t*(cu-.2),v,steepTop-.1,.12,cv-.2,.07,shade(ceil,.90+.05*(k%3)),bsBeam):box(u,v+t*(cv-.2),steepTop-.1,cu-.2,.12,.07,shade(ceil,.90+.05*(k%3)),bsBeam)}
  if(i%3===1&&j%3===1)box(u,v,steepTop-.2,.16,.16,.05,glowing)
 }
 // Slim steel columns stand just inside the glass.
 for(const v of [7.95,25])for(const u of [-14.1,-9.2,-4.2,10.6]){if(v<8&&u===-9.2)continue;kit(u,v).rows([turnRing(.13,0,12),turnRing(.13,steepTop-.2,12)],[.66,.66,.64]);stop(u,v,.3,.3,true)}
 // ---- Servery. The kitchen backs onto the link behind a wall of long black tile.
 const front=11.05;
 box(2,8.95,0,7.5,4,4.75,dark);stop(2,8.95,7.5,4.1,true);
 face(at(-1.76,front,0),at(5.76,front,0),at(5.76,front,4.4),at(-1.76,front,4.4),bsInk,white);
 for(const s of [-1,1]){const u=2+s*3.77;face(at(u,6.95,0),at(u,front,0),at(u,front,4.4),at(u,6.95,4.4),bsInk,white)}
 box(5,front+.02,0,.95,.06,2.2,[.30,.31,.32]);box(5.32,front+.07,1,.04,.05,.3,steel);
 for(const [u,w,id] of [[-.65,1.9,92],[1.27,1.9,92],[3.19,1.9,90]]){box(u,front+.07,2.55,w+.02,.1,1.3,black);screen(u,front+.128,w-.04,2.6,1.2,id)}
 box(2.1,front+.42,0,5.4,.76,.92,steel);box(2.1,front+.42,.92,5.5,.8,.04,[.80,.81,.82]);stop(2.1,front+.4,5.5,.8);
 // Red espresso machine, grinders, urns and stacked cups along the back.
 const red=[.60,.045,.035],white1=[.95,.94,.90],cup=(u,v,h,r,H,c)=>kit(u,v).rows([turnRing(r*.8,h,9),turnRing(r,h+H,9),turnRing(.01,h+H+.002,9)],c);
 box(.6,front+.38,.96,1.25,.6,.2,black);box(.6,front+.38,1.16,1.2,.56,.36,red);box(.6,front+.38,1.52,1.25,.58,.05,steel);
 for(const k of [-.36,0,.36]){box(.6+k,front+.73,1.3,.13,.14,.09,steel);cup(.6+k,front+.73,1.17,.04,.1,white1)}
 for(const u of [-.55,-.15]){box(u,front+.38,.96,.27,.3,.42,red);cup(u,front+.38,1.38,.13,.3,[.33,.19,.12]);box(u,front+.38,1.68,.24,.24,.04,black)}
 for(let j=0;j<4;j++){cup(1.75+j*.5,front+.38,.96,.17,.44,steel);cup(1.75+j*.5,front+.38,1.4,.13,.05,black)}
 for(let k=0;k<14;k++)cup(3.75+(k>>1)*.16,front+.3+(k%2)*.13,.96,.05,.16+.1*(k%3),white1);
 // The counter wraps around the staff on three sides: steel base, thin orange light,
 // copper panels and a pale stone top with glass guards.
 const counter=(u0,v0,u1,v1,out)=>{
  const L=Math.hypot(u1-u0,v1-v0),K=kit((u0+u1)/2,(v0+v1)/2,Math.atan2(v1-v0,u1-u0)),D=.8,n=Math.max(1,Math.round(L/1.9)),z=out*D/2;
  K.box(0,-out*.04,0,L,D-.08,.17,[.42,.43,.44]);K.box(0,0,.2,L,D,.76,rust);K.box(0,0,.175,L+.01,D+.03,.03,neon);K.box(0,0,.925,L+.01,D+.02,.03,shade(neon,.55));
  for(let i=0;i<=n;i++)K.box(-L/2+i*L/n,z+out*.008,.2,.022,.02,.74,shade(rust,.45));
  K.box(0,0,.96,L+.12,D+.16,.075,[.84,.82,.78],bsLime);
  const flat=Math.abs(v1-v0)<.01;stop((u0+u1)/2,(v0+v1)/2,flat?L+.1:D+.12,flat?D+.12:L+.1,false,.7);
  return {K,L,out}
 };
 const guard=({K,L,out},a,b)=>{
  const n=Math.max(1,Math.round((b-a)/1.15));
  for(let i=0;i<=n;i++)K.box(a+i*(b-a)/n,out*.2,1.035,.022,.022,.36,steel);
  K.box((a+b)/2,out*.05,1.395,b-a+.03,.36,.014,[.66,.80,.80]);for(const h of [1.10,1.22,1.33])K.box((a+b)/2,out*.2,h,b-a,.008,.008,[.55,.66,.68])
 };
 const main=counter(-1.7,15.8,5.7,15.8,1),south=counter(-1.35,11.3,-1.35,15.4,1),north=counter(5.35,13,5.35,15.4,-1);
 guard(main,-3.5,-.4);guard(main,1.2,3.4);guard(south,-1.8,1.7);
 // Trays of pizza, pastries, panini, fruit and the ordering screens.
 for(let i=0;i<5;i++){const u=-1.05+i*.62;box(u,15.75,1.035,.54,.42,.025,[.52,.34,.2]);for(let j=0;j<6;j++)box(u-.17+(j%3)*.17,15.65+(j/3|0)*.2,1.06,.145,.17,.022,j%3===i%3?[.86,.60,.25]:[.80,.32,.14]);box(u,16.02,1.035,.1,.02,.07,white1)}
 for(let i=0;i<7;i++)for(let j=0;j<2;j++)cup(-1.42+j*.26,11.8+i*.5,1.035,.10,.08,[[.78,.5,.24],[.5,.29,.17],[.92,.74,.45]][(i+j)%3]);
 cup(3.9,15.75,1.035,.2,.09,black);for(let k=0;k<7;k++)cup(3.9+.11*Math.cos(k),15.75+.11*Math.sin(k),1.11,.05,.09,k%2?[.95,.75,.12]:[.8,.13,.08]);
 for(let k=0;k<9;k++)box(4.5+(k%3)*.21,15.6+(k/3|0)*.18,1.035,.17,.14,.19,[[.86,.12,.12],[.13,.24,.66],[.96,.76,.14],[.18,.5,.3]][k%4]);
 // Island for the staff.
 box(2,13.25,0,3.4,1.25,.9,[.32,.33,.34]);box(2,13.25,.9,3.5,1.35,.05,steel);stop(2,13.25,3.5,1.35);for(let k=0;k<6;k++)cup(.8+k*.45,13.2,.95,.11,.2,k%2?steel:white1);
 // Dark crates and wire racks of snacks in front of the counter.
 for(let i=0;i<3;i++){const u=-1.1+i*1.05;box(u,16.52,.05,.86,.44,.38,[.18,.09,.07]);for(let k=0;k<5;k++)box(u-.3+k*.15,16.52,.4,.13,.3,.1,[[.8,.16,.12],[.9,.72,.2],[.2,.34,.7],[.9,.9,.86]][(k+i)%4]);stop(u,16.52,.86,.46)}
 for(const u of [2.5,3.3]){for(const [x,z] of [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])box(u+x,16.55+z,.04,.02,.02,1.5,black);for(const y of [.25,.72,1.2]){box(u,16.55,y,.42,.42,.02,black);for(const s of [-1,1]){box(u+s*.2,16.55,y+.14,.012,.42,.012,black);box(u,16.55+s*.2,y+.14,.42,.012,.012,black)}for(let k=0;k<6;k++)cup(u-.12+(k%3)*.12,16.48+(k/3|0)*.14,y+.02,.055,.12,[[.85,.15,.12],[.2,.5,.3],[.9,.9,.88],[.2,.3,.6]][(k+y*7|0)%4])}stop(u,16.55,.45,.45)}
 // Order and checkout: a small table past the very end of the counter, with four tall black screens close together on top
 // and bags of snacks on every side. The orders come out at the end of the main counter.
 {
  const cu=5.3,cv=18.35,L=1.5,D=.95,tint=[[.93,.76,.10],[.84,.13,.10],[.95,.93,.88],[.11,.33,.70],[.93,.44,.09],[.18,.55,.28],[.52,.18,.50]];
  box(cu,cv,0,L-.1,D-.1,.1,[.80,.80,.79]);box(cu,cv,.1,L-.16,D-.16,.78,black);box(cu,cv,.88,L+.1,D+.1,.06,[.95,.94,.92],bsLime);stop(cu,cv,L+.1,D+.1,false,.8);
  const bags=(a,b,c,d,x,z,seed)=>{
   const l=Math.hypot(c-a,d-b),n=Math.round(l/.17),e=[(c-a)/l,(d-b)/l];
   for(const [q,h] of [[0,.14],[1,.39],[2,.63]]){
    const g=(t,o,y)=>at(a+e[0]*t+x*o,b+e[1]*t+z*o,y);
    face(g(0,-.03,h),g(l,-.03,h),g(l,.09,h),g(0,.09,h),bsPlain,steel);face(g(0,.09,h),g(l,.09,h),g(l,.09,h+.035),g(0,.09,h+.035),bsPlain,steel);
    for(let k=0;k<n;k++){
     const t=(k+.5)*l/n,w=l/n*.45,lean=.015*((k*7+q*3)%3),c0=tint[(k>>1)*3+q*2+seed&7]||tint[(k+q)%7],r=(o,y,f=1)=>[g(t-w*f,o,h+y),g(t+w*f,o,h+y)];
     // Each bag bulges in the middle and is pinched flat at the top.
     const [A,B]=r(.03,.035),[C,E]=r(.075,.10,1.03),[F,G]=r(.04-lean,.185,.96),[H,I]=r(.03-lean,.205,.96);
     face(A,B,E,C,bsPlain,shade(c0,.82));face(C,E,G,F,bsPlain,c0);face(F,G,I,H,bsPlain,shade(c0,1.2));
     const [J,K]=r(.077,.105,.5),[M,N]=r(.06,.15,.5);face(J,K,N,M,bsPlain,tint[(k+q+3)%7])
    }
   }
  };
  bags(cu-L/2+.1,cv-D/2+.08,cu+L/2-.1,cv-D/2+.08,0,-1,0);bags(cu+L/2-.1,cv+D/2-.08,cu-L/2+.1,cv+D/2-.08,0,1,3);
  bags(cu-L/2+.08,cv+D/2-.12,cu-L/2+.08,cv-D/2+.12,-1,0,5);bags(cu+L/2-.08,cv-D/2+.12,cu+L/2-.08,cv+D/2-.12,1,0,2);
  const kiosk=(u,s)=>{
   const v=cv+s*.2,q=(x,z,h)=>at(u+x,v+s*z,h),lit=(x,z,h,a,b)=>vertex(q(x,z,h),a,b,92,[1.25,1.25,1.25]);
   box(u,v,.94,.3,.34,.025,black);
   // The screen leans back on a wedge-shaped stand with a card reader at its side.
   for(const x of [-1,1])face(q(x*.05,.08,.96),q(x*.05,-.14,.96),q(x*.05,-.12,1.4),q(x*.05,.02,1.5),bsPlain,dark);
   face(q(-.05,-.14,.96),q(.05,-.14,.96),q(.05,-.12,1.4),q(-.05,-.12,1.4),bsPlain,black);
   const F=[[-.19,.145,1.04],[.19,.145,1.04],[.19,-.04,1.68],[-.19,-.04,1.68]],B=F.map(([x,z,h])=>[x,z-.05,h-.015]);
   face(...F.map(k=>q(...k)),bsPlain,black);face(...B.map(k=>q(...k)),bsPlain,dark);for(let k=0;k<4;k++)face(q(...F[k]),q(...F[(k+1)%4]),q(...B[(k+1)%4]),q(...B[k]),bsPlain,black);
   const G=[[-.165,.147,1.075],[.165,.147,1.075],[.165,-.026,1.65],[-.165,-.026,1.65]],m=s>0?[0,.49,.49,0]:[.49,0,0,.49];
   for(const k of [0,1,2,0,2,3])lit(...G[k],m[k],k<2?1:0);
   box(u+.25,v+s*.04,.94,.02,.02,.3,black);box(u+.25,v+s*.08,1.22,.09,.03,.15,black)
  };
  for(const [u,s] of [[cu-.36,-1],[cu+.3,-1],[cu-.36,1],[cu+.3,1]])kiosk(u,s);
  for(let k=0;k<6;k++)box(cu-.66+(k%2)*.07,cv-.2+k*.07,.945,.07,.08,.05,tint[k%7]);
  // Hanging signs face the way in on both sides.
  const sign=(u,v,w,h,text,size)=>{
   for(const x of [-1,1])box(u,v+x*(w/2-.15),h+.34,.015,.015,.95,black);box(u,v,h,.05,w,.34,navy);
   const long=(text.length*4.1-1.1)*size/4;
   for(const s of [-1,1])strokeText((a,b)=>at(u+s*.03,v-s*a,b),text,-long/2,h+.17-size/2,size,[1.5,1.5,1.48])
  };
  sign(cu-.6,cv,2,2.62,'ORDER / CHECKOUT',.13);sign(5.3,16.15,1.05,2.5,'PICK UP',.11)
 }
 // Napkins, milk and lids, then the elevator with a dark oak surround.
 box(.6,21.05,0,4.6,.72,.9,umber,bsBeam);box(.6,21.05,.9,4.7,.8,.05,[.84,.82,.78],bsLime);stop(.6,21.05,4.7,.8);for(let k=0;k<4;k++)cup(-1+k*.35,21,.95,.09,.24,steel);for(let k=0;k<5;k++)box(1+k*.36,21.05,.95,.26,.3,.1+.05*(k%3),k%2?white1:[.55,.38,.24]);
 box(.75,23.95,0,5,4.1,4.75,[.52,.32,.20],bsOak);stop(.75,23.95,5,4.1,true);box(4.15,24.2,0,.2,3.6,4.75,[.52,.32,.20],bsOak);stop(5.6,24.2,.3,3.6,true);box(5.6,24.2,0,.2,3.6,4.75,[.52,.32,.20],bsOak);
 box(.8,21.86,0,1.6,.08,2.35,steel);for(const s of [-1,1])box(.8+s*.32,21.82,.02,.61,.03,2.15,[.74,.75,.76]);box(1.85,21.85,1.02,.12,.03,.26,black);
 // ---- Wave of oak fins under the upper level.
 const edge=v=>-4.35+.85*Math.sin(v*.40+.6)+.3*Math.sin(v*.9),rise=(u,v)=>3.72+.30*Math.sin(v*.62+u*.30)+.13*Math.sin(v*1.13-u*.21),fin=[.80,.52,.32];
 for(let v=steepWest+.3;v<steepEast-.4;v+=.6)face(at(Math.min(edge(v),-1.9),v,4.42),at(6.3,v,4.42),at(6.3,v+.6,4.42),at(Math.min(edge(v+.6),-1.9),v+.6,4.42),bsPlain,[.12,.075,.05]);
 for(let i=0;i<43;i++){
  const u=-5.5+i*.28;
  for(let j=0;j<30;j++){
   const v=steepWest+.3+j*.63,w=v+.63;if(u<Math.max(edge(v),edge(w)))continue;
   const y=rise(u,v),z=rise(u,w),c=shade(fin,.92+.1*Math.sin(j*.6+i));
   for(const s of [-1,1])face(at(u+s*.024,v,y),at(u+s*.024,w,z),at(u+s*.024,w,z+.26),at(u+s*.024,v,y+.26),bsBeam,shade(c,.9));
   face(at(u-.024,v,y),at(u+.024,v,y),at(u+.024,w,z),at(u-.024,w,z),bsBeam,shade(c,1.12));
   if((i*5+j*3)%26===0)box(u+.14,(v+w)/2,Math.max(y,z)+.16,.17,.34,.03,glowing)
  }
 }
 for(let j=0;j<45;j++){const v=steepWest+.3+j*.42,w=v+.42,p=edge(v),q=edge(w);face(at(p,v,rise(p,v)-.02),at(q,w,rise(q,w)-.02),at(q,w,4.5),at(p,v,4.5),bsBeam,shade(fin,1.05));face(at(p,v,4.5),at(q,w,4.5),at(-1.9,w,4.72),at(-1.9,v,4.72),bsPlain,[.86,.80,.72])}
 // ---- Upper level and its bridge to the two stairs.
 const up=sciKit(sciRise,1,()=>!sciAway||sciH>-3);
 box((mezz[0]+mezz[2])/2,(mezz[1]+mezz[3])/2,4.72,mezz[2]-mezz[0],mezz[3]-mezz[1],.67,cream);up.sheet(...mezz,0,bsRug,[.80,.86,.98]);
 box(8.05,16.5,4.9,3.6,3.9,.49,cream);up.sheet(6.3,14.55,9.85,18.45,0,bsTerrazzo,[1,.965,.9]);
 const rail=(K,x0,x1,z=0)=>{const n=Math.max(1,Math.round(Math.abs(x1-x0)/1.2));for(let i=0;i<=n;i++)K.box(x0+i*(x1-x0)/n,z,-.3,.035,.05,1.36,steel);K.box((x0+x1)/2,z,1.05,Math.abs(x1-x0),.07,.05,steel);for(const h of [.12,.4,.68,.92])K.box((x0+x1)/2,z,h,Math.abs(x1-x0),.012,.012,[.72,.80,.82])};
 {const R=(u0,v0,u1,v1)=>{const L=Math.hypot(u1-u0,v1-v0);rail(up.kit((u0+u1)/2,(v0+v1)/2,Math.atan2(v1-v0,u1-u0)),-L/2,L/2)};
  R(-1.95,7.1,-1.95,25.9);R(6.35,7.1,6.35,14.5);R(6.35,18.5,6.35,25.9);R(9.9,14.5,9.9,18.5);R(-1.9,7.1,6.3,7.1);R(-1.9,25.9,6.3,25.9);
  // The lower flights pass under the bridge ends, so only the way down is left open.
  R(6.35,14.58,8.3,14.58);R(6.35,18.42,8.3,18.42)}
 up.box(.75,23.95,0,5,4.1,2.7,[.52,.32,.20],bsOak);up.stop(.75,23.95,5,4.1,true);up.box(.8,21.86,0,1.6,.08,2.35,steel);for(const s of [-1,1])up.box(.8+s*.32,21.82,.02,.61,.03,2.15,[.74,.75,.76]);
 for(const [v,s] of [[9.2,1],[13,-1],[17.2,1]]){
  up.drum(1.4,v,.55,.42,[.2,.2,.21]);for(const [x,z,t] of [[-1.25,-.25,PI/2],[1.25,.3,-PI/2],[.1,1.15*s,s>0?0:PI]]){up.tub(1.4+x,v+z,t,x<0?teal:navy)}
  up.person(.15,v-.25,1.4,v,s>0?'type':'read',.44,.6);if(s>0)up.person(2.65,v+.3,1.4,v,'phone',.44,.6)
 }
 // ---- Two stairs with dark stringers and pale treads double back at a landing.
 const G=sciKit(0,0);
 const flight=(lane,v0,v1,y0,y1)=>{
  const [p,q]=sciLanes[lane],u=(p+q)/2,n=Math.round(Math.abs(y1-y0)/.169),d=(v1-v0)/n;
  for(let i=0;i<n;i++){const y=y0+(i+1)*(y1-y0)/n,top=y1>y0?y:y0+i*(y1-y0)/n;box(u,v0+(i+.5)*d,top-.06,q-p-.06,Math.abs(d)+.03,.06,[.80,.79,.75],bsTerrazzo)}
  for(const x of [p-.02,q+.02]){
   const A=at(x,v0,y0-.24),B=at(x,v1,y1-.24),C=at(x,v1,y1+.12),D=at(x,v0,y0+.12);face(A,B,C,D,bsPlain,dark);
   for(const [h,t,c] of [[1.0,.05,steel],[.75,.014,steel],[.5,.014,steel],[.27,.014,steel]])face(at(x,v0,y0+h),at(x,v1,y1+h),at(x,v1,y1+h+t),at(x,v0,y0+h+t),bsPlain,c);
   for(let i=0;i<=4;i++)box(x,blend(v0,v1,i/4),blend(y0,y1,i/4),.035,.035,1.02,steel)
  }
 };
 const landing=(v0,v1,y)=>{const m=(v0+v1)/2;box(8.3,m,y-.2,3.1,Math.abs(v1-v0),.2,[.80,.79,.75],bsTerrazzo);for(const s of [-1,1]){box(8.3+s*1.52,m,y,.03,Math.abs(v1-v0),1.05,[.60,.72,.74]);box(8.3+s*1.52,m,y+1.02,.06,Math.abs(v1-v0),.05,steel)}box(8.3,v1,y+1.02,3.1,.06,.05,steel);for(const h of [.3,.55,.8])box(8.3,v1,y+h,3.1,.014,.014,steel)};
 for(const s of sciStairs){flight(0,s.from,s.to,0,sciRise/2);flight(1,s.to,s.from,sciRise/2,sciRise);landing(s.to,s.end,sciRise/2)}
 // The way down to the concourse starts beside the second stair.
 for(const [u,v0,v1] of [[8.32,18.4,25.1],[9.93,18.4,25.1]]){box(u,(v0+v1)/2,-.02,.07,v1-v0,.12,dark);box(u,(v0+v1)/2,1,.06,v1-v0,.05,steel);for(let i=0;i<=5;i++)box(u,blend(v0,v1,i/5),.1,.035,.035,.92,steel);for(const h of [.3,.55,.8])box(u,(v0+v1)/2,h,.012,v1-v0,.012,steel)}
 box(9.12,25.1,1,1.65,.06,.05,steel);box(9.12,25.1,0,1.65,.08,.12,dark);
 box(9.1,17.3,2.62,1.9,.05,.34,[.10,.18,.33]);for(let k=0;k<9;k++)box(8.42+k*.17,17.33,2.75,k%4===3?.04:.11,.006,.09,[1.4,1.4,1.35]);for(const x of [-.8,.8])box(9.1+x,17.3,2.96,.015,.015,1.9,black);
 // ---- Furniture, from the plan.
 const jobs=['type','talk','read','type','eat','write','sip','type','phone','read'];let n=0;
 const place=(u,v,q,z,h,table,taken)=>{
  n++;if(taken){steep.guests.push(X.person(u,v,q,z,jobs[(n*7)%10],h,table,{reach:46,hall:steep.name}));return}
  const [x,,y]=at(u,v,0),[X1,,Z1]=at(q,z,0);steep.seats.push({x,z:y,a:Math.atan2(X1-x,y-Z1),h,dining:steep.name})
 };
 const chair=(u,v,q,z,col,table,taken,seat=.46)=>{tub(u,v,Math.atan2(q-u,v-z),col,{high:.82,arm:.62});place(u,v,q,z,seat,table,taken)};
 const high=(u,v,q,z,col,taken)=>{
  const K=kit(u,v,Math.atan2(q-u,v-z)),T=Array.from({length:11},(_,i)=>-1.75+i*.35),ring=(r,h)=>T.map(t=>[r*Math.sin(t),h(t),r*Math.cos(t)]),lip=t=>.84+.2*Math.max(0,Math.cos(t*.9));
  K.rows([ring(.2,()=>.68),ring(.255,()=>.76),ring(.275,lip),ring(.25,t=>lip(t)+.01),ring(.225,()=>.78)],col,matte,false);K.rows([turnRing(.17,.68,12),turnRing(.235,.71,12),turnRing(.22,.765,12),turnRing(.01,.775,12)],shade(col,1.08));
  for(const x of [-1,1])for(const z of [-1,1])K.box(x*.19,z*.18,0,.024,.024,.72,black);for(const s of [-1,1]){K.box(s*.19,0,.26,.018,.36,.018,black);K.box(0,s*.18,.26,.38,.018,.018,black)}
  stop(u,v,.46,.46,false,.5);place(u,v,q,z,.76,1.01,taken)
 };
 // Pairs of armchairs along the south glass, each with a small round table.
 [10.4,13.4,16.4,19.6,22.8].forEach((v,i)=>{
  pedestal(-14.55,v,.3,.5,white1);chair(-13.75,v-.72,-14.4,v,i%2?amber:teal,.5,i%3!==1);chair(-13.6,v+.72,-14.4,v,i%2?teal:navy,.5,i%2===0)
 });
 // Two long tables in dark oak with rounded ends and high stools on both sides.
 for(const [k,m] of [[0,12.6],[1,20.4]]){
  const L=6.1,W=1.05,ring=(r,h)=>Array.from({length:24},(_,i)=>{const t=(i+.5)*PI/12;return [r*Math.cos(t),h,Math.sign(Math.sin(t))*(L/2-W/2)+r*Math.sin(t)]});
  kit(-10.5,m).rows([ring(W/2-.02,.95),ring(W/2,.965),ring(W/2,1.015),ring(W/2-.02,1.025),ring(.01,1.026)],umber);
  for(const z of [-1.6,0,1.6])box(-10.5,m+z,0,.8,.1,.95,umber,bsOak);box(-10.5,m,.8,.12,4,.14,umber,bsBeam);stop(-10.5,m,W,L,false,.8);
  for(const z of [-1.9,-.6,.7,2])box(-10.5,m+z,1.027,.12,.12,.09,black);
  for(const s of [-1,1])for(let j=0;j<4;j++)high(-10.5+s*.86,m-2.25+j*1.5,-10.5,m-2.25+j*1.5,(j+k)%3===2?navy:teal,(k*7+j*3+(s>0?1:0))%7<4)
 }
 // Square white tables between the long tables and the counter.
 [13.1,15.5,18,20.4].forEach((v,i)=>{
  for(const [u,w,seats] of [[-7.75,.75,[0]],[-5.35,1.7,[-.43,.43]]]){
   box(u,v,.72,w,.75,.04,[.98,.97,.94]);kit(u,v).rows([turnRing(.05,.03,10),turnRing(.04,.72,10)],black);box(u,v,0,Math.max(.5,w*.6),.5,.025,black);stop(u,v,w,.75,false,.5);
   for(const x of seats)for(const s of [-1,1])chair(u+x,v+s*.76,u+x,v,(i*3+(x>0?1:0)+(s>0?2:0))%6===5?amber:teal,.74,(i*5+(x>0?2:0)+(s>0?1:0)*3)%5<3)
  }
 });
 // Beige sofas, charcoal ottomans and a lime pouf by the way in.
 const soft1=(u,v,L,D)=>{const K=kit(u,v);pillow(K,0,0,.1,L,D,.34,.05,beige)},cushion=(u,v,a,c)=>{const K=kit(u,v,a);pillow(K,0,0,.45,.46,.17,.4,.06,c)};
 soft1(-5.9,8.15,3.6,.95);pillow(kit(-5.9,7.8),0,0,.42,3.6,.26,.42,.06,beige);soft1(-7.25,9.65,.95,2);pillow(kit(-7.62,9.65),0,0,.42,.26,2,.42,.06,beige);stop(-5.9,8.1,3.6,.95,false,.8);stop(-7.3,9.6,.95,2,false,.8);
 for(const [u,v,t,c] of [[-6.6,8.0,.2,lime],[-5.2,7.98,-.15,lime],[-7.42,10.1,PI/2,[.15,.15,.16]]])cushion(u,v,t,c);
 for(const u of [-5.75,-4.7]){pillow(kit(u,9.75),0,0,.05,.94,.94,.36,.05,[.15,.155,.165]);stop(u,9.75,.94,.94)}pouf(-3.75,8.9,lime,.27);
 place(-6,8.25,-6,9.6,.44,.5,true);place(-7.15,9.6,-5.8,9.6,.44,.5,false);
 // Small tables by the west and east glass, and two armchairs at the end of the aisle.
 for(const [u,v,q] of [[-12.6,7.85,1],[-10.2,7.85,0],[-12.6,25.35,0],[-10.2,25.35,1],[-5.6,25.35,1],[-2.9,25.35,0]]){
  box(u,v,.72,.72,.68,.04,[.98,.97,.94]);kit(u,v).rows([turnRing(.05,.03,10),turnRing(.04,.72,10)],black);box(u,v,0,.46,.46,.025,black);stop(u,v,.7,.68);
  for(const s of [-1,1])if(!(u< -5&&u> -6&&s<0))chair(u+s*.8,v,u,v,teal,.74,(q+(s>0?1:0))%2===0)
 }
 pedestal(-6.1,22.95,.34,.5,white1);chair(-7,22.95,-6.1,22.95,amber,.5,true);chair(-5.2,22.95,-6.1,22.95,teal,.5,false);
 // North side, behind the stairs: high shelf, two small tables and three armchairs.
 box(10.9,8.05,1.0,1.7,.4,.06,umber,bsBeam);
 for(const v of [11.2,13.4,15.7])for(const s of [0]){box(11.2,v,.72,.7,.7,.04,[.98,.97,.94]);kit(11.2,v).rows([turnRing(.05,.03,10),turnRing(.04,.72,10)],black);box(11.2,v,0,.46,.46,.025,black);stop(11.2,v,.7,.7);chair(11.2,v-.78,11.2,v,navy,.74,v<12||v>15);if(v<13)chair(11.2,v+.78,11.2,v,teal,.74,false)}
 for(const v of [18.8,21.2,23.4]){chair(11.25,v,9.5,v,v>20&&v<22?amber:teal,.5,v<20)}
 // ---- People behind and in front of the counter.
 const spot=(u,v,q,z,job)=>{const p=at(u,v,0),t=at(q,z,0);return {x:p[0],z:p[2],a:Math.atan2(t[0]-p[0],p[2]-t[2]),job}},apron={y:sci.Y,reach:46,hall:steep.name,when:seen,coat:[.05,.075,.16]};
 const staff=(route,o)=>castMember(route[0].x,route[0].z,route[0].a,route[0].job,{...apron,...o,route:route.length>1?route:null});
 staff([spot(.6,12.35,.6,11.4,'brew'),spot(1,14.85,1,15.8,'serve'),spot(2.6,12.35,2.6,11.4,'brew')],{woman:1,stay:9});
 staff([spot(-.4,14.85,-.4,15.8,'serve')],{woman:0});staff([spot(3.4,14.85,3.4,15.8,'serve'),spot(4.2,12.35,4.2,11.4,'brew')],{woman:0,stay:11});
 [[.2,17.3,.2,15.8,'wait'],[4.94,19.3,4.94,18.5,'wait'],[5.62,19.35,5.6,18.5,'phone'],[3.7,19.1,4.6,18.6,'wait'],[2.6,18.7,4,18.5,'phone'],[4.9,17.15,5.3,16,'wait'],[-2.9,16.9,-1.7,15.9,'wait']].forEach(([u,v,q,z,job],i)=>steep.guests.push(castMember(spot(u,v,q,z,job).x,spot(u,v,q,z,job).z,spot(u,v,q,z,job).a,job,{...apron,coat:colors[(i*2+1)%colors.length],woman:(i+1)%2})));
 for(const [u,v] of [[2,15.95],[5.3,18.35]]){const [x,,z]=at(u,v,0);steep.counters.push({x,z,a:sci.a})}
 steepTerrace()
}
// North court: patterned pavers inside planted borders, birches in square beds, black
// tables and tall disc lamps, set out from the same plan.
function steepTerrace(){
 const {at,a}=sci,c=Math.cos(a),s=Math.sin(a);group(...at(28,16));
 const G=(u,v,h=0)=>{const q=at(u,v);return [q[0],ground(...q)+h,q[1]]},B=(u,v,h,w,d,t,col,turn=0)=>{const q=at(u,v);cube(q[0],ground(...q)+h,q[1],w,d,t,13,col,a+turn)};
 const black=[.09,.095,.105],stone=[.8,.78,.73],soil=[.30,.24,.18];
 const inBed=(u,v)=>courtBeds.some(([x,y])=>Math.abs(u-x)<1.05&&Math.abs(v-y)<1.05);
 for(let i=0;i<14;i++)for(let j=0;j<18;j++){
  const u=20.1+i*1.1,v=6.5+j*1.11,q=(x,y)=>G(x,y,.05);
  quad(q(u,v),q(u+1.1,v),q(u+1.1,v+1.11),q(u,v+1.11),15,shade((i*5+j*3)%7===0?[.74,.78,.86]:[.95,.97,1.0],.92+.03*((i*3+j)%5)),.5,.5)
 }
 const shrub=(u,v,r,k)=>B(u,v,.04,r*1.8,r*1.8,r*1.15,shade([.22,.36,.15],.82+.12*(k%4)),k*.7);
 // The border is planted between two low granite kerbs.
 const run=(u0,v0,u1,v1)=>{const n=Math.max(1,Math.round(Math.hypot(u1-u0,v1-v0)/.62));for(let i=0;i<=n;i++)for(const k of [-.5,.05,.6]){const t=i/n,x=blend(u0,u1,t),y=blend(v0,v1,t),f=Math.abs(v1-v0)>Math.abs(u1-u0);shrub(x+(f?k:0),y+(f?0:k),.27+.05*((i*3+(k*4|0)+8)%4),i+(k>0?1:0)+4)}};
 run(19.1,6,19.1,27);run(36.8,6,36.8,27);run(20,5.4,24.6,5.4);run(29.6,5.4,36,5.4);run(20,27.8,28.8,27.8);run(32,27.8,36,27.8);
 for(const [u,v,w,d] of [[18.1,16.5,.26,23],[38,16.5,.26,23],[21.5,4.4,6.8,.26],[33.7,4.4,8.4,.26],[23.5,28.9,10.8,.26],[35,28.9,6,.26]])for(let i=0;i<4;i++)B(u+(w>d?(i-1.5)*w/4:0),v+(w>d?0:(i-1.5)*d/4),-.15,w>d?w/4+.02:w,w>d?d:d/4+.02,.5,stone);
 for(const [i,[u,v]] of courtBeds.entries()){
  B(u,v,.055,2.1,2.1,.03,soil);for(let k=0;k<9;k++)shrub(u-.7+(k%3)*.7,v-.7+(k/3|0)*.7,.17+.04*((k+i)%3),k+i);for(const s of [-1,1]){B(u+s*1.07,v,.03,.08,2.2,.08,stone);B(u,v+s*1.07,.03,2.2,.08,.08,stone)}
  prop(...at(u,v),c,s,1,1,.3,false)
 }
 // Angular one-piece tables and benches.
 for(const [u,v,t] of [[24.4,17,0],[30.3,18.4,0],[29.8,11.7,0],[22.4,12.8,0]]){
  B(u,v,.7,1.9,.85,.07,black);for(const k of [-1,1]){B(u,v+k*.85,.42,1.9,.36,.06,black);B(u+k*.7,v,0,.09,.6,.7,black);B(u+k*.7,v,.34,.08,1.75,.07,black)}
  prop(...at(u,v),c,s,1.9,2,.77,true)
 }
 for(const u of [20.7,35])for(const v of [7.4,16.5,25.6]){
  B(u,v,0,.12,.12,5.1,black);const q=at(u,v),y=ground(...q)+5.1;
  for(let k=0;k<12;k++){
   const e=k*PI/6,f=e+PI/6,R=(b,r,h)=>[q[0]+r*Math.cos(b),y+h,q[1]+r*Math.sin(b)];
   quad(R(e,.48,.06),R(f,.48,.06),R(f,0,.12),R(e,0,.12),13,black);quad(R(e,.44,0),R(f,.44,0),R(f,0,0),R(e,0,0),13,[1.6,1.45,1.15]);quad(R(e,.48,0),R(f,.48,0),R(f,.48,.06),R(e,.48,.06),13,black)
  }
 }
}
