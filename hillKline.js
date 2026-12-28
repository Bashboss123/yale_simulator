// Kline Tower. The ground floor follows the architects' plan in sciencecommons.js: an
// open arcade of round brick columns, a glass wall set back behind it, and a two-storey
// hall between the elevators and the link to Steep. Finishes follow the renovation
// photographs: https://capitalprojects.yale.edu/project/kline-tower-renovation
// The plan leaves the use of the side rooms open, so their furniture is a guess.
let hillKline=null;
const kbBrick=[.80,.68,.64],kbHigh=7.2,kbLow=3.35;
const kbOutline=[[-15.3,0],[15.3,0],[15.3,-3],[25,-3],[25,-21.1],[15.3,-21.1],[15.3,-24.4],[-15.3,-24.4],[-15.3,-21.1],[-25,-21.1],[-25,-3],[-15.3,-3]];
function kbColumns(){
 const out=[];
 for(let i=0;i<10;i++)for(const v of [-.8,-23.4])out.push([-14.4+i*3.2,v]);
 for(const s of [-1,1]){
  for(const v of [-4,-20.1])for(const u of [14.4,17.6,20.8,24])out.push([s*u,v]);
  for(const v of [-7.22,-10.44,-13.66,-16.88])out.push([s*24,v])
 }
 return out
}
function hillKlineBuild(o){
 if(!sci||!o.campus||o.name!=='Kline Biology Tower'||o.p.length!==12)return false;
 o.fabric=architectureProfile(o);o.fabric.detail='Landmark';
 const {at,Y,a}=sci,h=o.h,P=(u,v,y)=>point(at(u,v),Y+y);
 const iron=[.15,.136,.124],bronze=[.368,.265,.216],ice=[.77,.85,.89],stoneBand=[.47,.42,.4],brick=[.49,.53,.66];
 group(...at(0,-12));
 // Round brick columns run from the pavement to the crown.
 for(const [u,v] of kbColumns()){
  const base=Math.min(-.6,ground(...at(u,v))-Y-.6);
  for(let j=0;j<14;j++){
   const q=(i,y)=>P(u+.76*Math.cos(i*PI/7),v+.76*Math.sin(i*PI/7),y),tone=shade(brick,.94+.2*Math.cos((j+.5)*PI/7-.6));
   for(const [y,t] of [[base,7.3],[7.3,30],[30,54],[54,h-.3]])quad(q(j,y),q(j+1,y),q(j+1,t),q(j,t),17,shade(tone,y<7?1.3:1),.12,(t-y)/3)
  }
 }
 const rise=(h-14.45)/12;
 kbOutline.forEach((p,i)=>{
  const q=kbOutline[(i+1)%12],f=landmarkFace(at(...p),at(...q),Y),{len:L,face,block}=f,m=L/2,z=-.72;
  const along=kbColumns().map(([u,v])=>{const x=u-p[0],y=v-p[1],d=[(q[0]-p[0])/L,(q[1]-p[1])/L];return [x*d[0]+y*d[1],-x*d[1]+y*d[0]]}).filter(([x,d])=>d<0&&d>-1.3&&x>-.2&&x<L+.2).map(c=>c[0]).sort((x,y)=>x-y);
  const n=Math.max(1,Math.round(L/3.2));
  // Windows between the columns, above a sandstone sill on each floor.
  face(m,7.4,L,h-7.4,z,20,ice,n,13);
  for(let j=0;j<12;j++){
   const y=7.4+j*rise;
   block(m,y,L,1.17,z,.3,stoneBand);block(m,y+1.16,L,.14,z,.44,bronze);block(m,y-.11,L,.11,z,.32,iron);
   face(m,y+1.32,L,rise-1.34,z+.03,20,shade(ice,1+.16*Math.sin(j*17)),n,1);
   for(let k=0;k<n;k++)if((j*13+k*3+i)%9===0)face((k+.5)*L/n,y+1.36,L/n-1.7,rise-1.47,z+.045,20,[2.2,1.68,1.14])
  }
  along.forEach((x,k)=>{
   const e=along[k+1];if(e===undefined||e-x<2)return;
   for(let j=1;j<4;j++)block(x+j*(e-x)/4,7.43,.061,h-7.93,z,.17,iron)
  });
  // The hill falls away to the south, so brick walls carry the arcade floor there.
  for(let k=0;k<Math.ceil(L/6);k++){
   const x0=k*L/Math.ceil(L/6),x1=(k+1)*L/Math.ceil(L/6),low=Math.min(...[x0,x1].map(x=>ground(f.pt(x,0,.4)[0],f.pt(x,0,.4)[2])-Y))-.8;
   if(low<-.9){face((x0+x1)/2,low,x1-x0,-low-.02,-.02,17,shade(brick,1.05),(x1-x0)/3,-low/3);block((x0+x1)/2,-.24,x1-x0,.24,-.05,.12,stoneBand)}
  }
  // Tall meeting rooms at the crown, under a deep dark cornice.
  face(m,h-7,L,6.48,z+.05,20,[1.24,1.23,1.26],n,1);
  block(m,h-7.22,L+.02,.32,z,.62,bronze);block(m,h-.73,L+.1,.52,z,.82,iron);
  block(m,7.05,L,.4,z,.6,stoneBand)
 });
 for(const [u0,v0,u1,v1] of [[-24.6,-20.8,24.6,-3.3],[-14.9,-24.1,14.9,-20.8],[-14.9,-3.3,14.9,-.3]])quad(P(u0,v0,7.3),P(u1,v0,7.3),P(u1,v1,7.3),P(u0,v1,7.3),13,[.80,.77,.71]);
 const deck=scienceCoping(kbOutline.map(q=>at(...q)),Y+h,.72,.14,-.21,0,ash);
 roof([deck],Y+h,13,o.color||ash);
 klineGround();
 return true
}
function klineGround(){
 sciPart('science',170);
 const {black,steel,oak,cream,pale,board,glowing,soft,blue,leather}=fitout,X=sciKit(0,0,()=>!sciAway);
 const {face,sheet,kit,brickWall,whiteWall,panelled,tub,club,drum,pedestal,deskChair,longTable,ringLamp,person,strip,box,stop,pouf,lowCase,at,under}=X;
 const bronze=[.42,.335,.285],coffer=[.84,.53,.29],flat=(u0,v0,u1,v1,h,id,c)=>sheet(u0,v0,u1,v1,h,id,c);
 // Pale terrazzo indoors, granite pavers under the arcade.
 for(const r of [[-23,-19,23,-5],[-13.4,-5,13.4,-1.7],[-9.6,-1.7,6.4,6.8]])flat(...r,0,bsTerrazzo,[1.06,1.05,1.02]);
 flat(-15.3,-24.4,15.3,-19,0,bsLime,[.74,.76,.78]);for(const s of [-1,1])flat(s*23,-21,s*25,-3,-.02,bsLime,[.74,.76,.78]);
 // Glass wall: dark steel frames from floor to soffit, with a deep rail at door height.
 const curtain=(u0,v0,u1,v1,gaps=[],H=7.28)=>{
  const L=Math.hypot(u1-u0,v1-v0),K=kit((u0+u1)/2,(v0+v1)/2,Math.atan2(v1-v0,u1-u0)),n=Math.max(1,Math.round(L/1.07));
  const clear=x=>gaps.some(([a,b])=>x>a&&x<b);
  for(let i=0;i<=n;i++){const d=i*L/n,low=clear(d)?2.75:0;K.box(d-L/2,0,low,i%3?.07:.13,.17,H-low,black)}
  for(const [y,t] of [[0,.12],[2.66,.1],[3.28,.16],[H-.16,.16]]){
   if(y>2||!gaps.length){K.box(0,0,y,L,.18,t,black);continue}
   let x=0;for(const [a,b] of [...gaps,[L,L]]){if(a>x)K.box((x+a)/2-L/2,0,y,a-x,.18,t,black);x=b}
  }
 };
 const east=-1.72,north=-18.95;
 curtain(-13.4,-5,-13.4,east);curtain(13.4,-5,13.4,east);curtain(-13.4,east,-9.6,east);curtain(6.4,east,13.4,east);
 curtain(-23,-5,-15,-5);curtain(15,-5,23,-5);curtain(-23,-19,-23,-5);curtain(23,-19,23,-5);
 curtain(-23,north,23,north,[[12.3,14.4],[31.7,33.6]]);
 // The tall hall. A bronze band runs around it above the openings, with a clerestory.
 const hall=[-14.9,-8.75,14.9,east];
 for(let i=0;i<20;i++)for(let j=0;j<5;j++){
  const u=-14.9+i*1.49,v=-8.75+j*1.406;
  if(j===4&&(i<1||i>18))continue;
  box(u+.745,v+.703,kbHigh-.08,1.40,1.31,.06,shade(coffer,.93+.1*Math.sin(i*2.1+j*3.7)),bsBeam);
  if(i%4===1&&j%2===0)box(u+.06,v+.06,kbHigh-.12,.13,.13,.04,glowing)
 }
 flat(...hall,kbHigh+.02,bsPlain,[.98,.95,.88]);
 for(const s of [-1,1])box(s*14.98,-6.9,0,.12,.4,kbHigh,black);
 const band=(u0,v0,u1,v1)=>{
  const L=Math.hypot(u1-u0,v1-v0),K=kit((u0+u1)/2,(v0+v1)/2,Math.atan2(v1-v0,u1-u0));K.box(0,0,3.2,L,.3,1.62,bronze);K.box(0,0,3.12,L,.34,.1,black);
  for(let i=1;i<Math.round(L/2.13);i++)for(const z of [-1,1])K.box(-L/2+i*2.13,z*.152,3.22,.014,.01,1.58,black)
 };
 band(-9.6,east,6.4,east);
 for(let i=0;i<=15;i++)box(-9.6+i*16/15,east,4.8,i%3?.07:.13,.17,kbHigh-4.8,black);box(-1.6,east,5.02,16,.16,.08,black);
 // Little spotlights clip onto the band.
 for(let i=0;i<5;i++){const u=-8+i*3.2;box(u,east-.3,4.86,.04,.3,.04,steel);box(u,east-.46,4.78,.13,.18,.13,steel);box(u,east-.555,4.8,.09,.012,.09,glowing)}
 // Elevators and the two corridors to the west doors.
 const back=-8.78;
 for(const [a,b] of [[-14.9,-10.95],[-8.05,8.25],[11.15,14.9]]){
  if(a<11)box((a+b)/2,back,0,b-a,.16,kbHigh,kbBrick,bsBrick);
  else box((a+b)/2,back,kbLow,b-a,.16,kbHigh-kbLow,kbBrick,bsBrick)
 }
 for(const u of [-9.5,9.7])box(u,back,2.95,2.95,.16,kbHigh-2.95,kbBrick,bsBrick);
 for(const u of [-2.6,.2,3]){
  box(u,back+.1,0,1.72,.08,2.5,steel);for(const s of [-1,1])box(u+s*.325,back+.145,.02,.63,.03,2.2,[.74,.75,.76]);
  box(u,back+.15,2.27,.34,.02,.11,black);box(u,back+.162,2.29,.26,.01,.07,[1.9,.7,.3]);box(u+1.02,back+.12,1.02,.12,.03,.26,black)
 }
 box(-5.9,back+.13,1.15,2.1,.05,1.2,black);box(-5.9,back+.16,1.19,2.02,.01,1.12,[.24,.40,.72]);
 for(let i=0;i<5;i++)box(-6.45+(i%2)*.1,back+.168,1.34+i*.18,.7+.16*(i%3),.006,.05,[1.2,1.2,1.15]);
 for(const [u,s] of [[-9.5,-1],[9.7,1]]){
  whiteWall(u-1.36,-18.9,u-1.36,-8.8,kbLow);whiteWall(u+1.36,-18.9,u+1.36,-8.8,kbLow);flat(u-1.4,-18.95,u+1.4,-8.75,3.15,bsTile);
  // Bronze-framed doors stand open at both ends of the wind lobby.
  for(const v of [north,-15.7]){
   for(const t of [-1,1]){box(u+t*1.02,v,0,.12,.16,2.75,black);const D=kit(u+t*.95,v+.46,PI/2);D.box(0,0,.02,.9,.05,.16,black);D.box(0,0,2.4,.9,.05,.12,black);for(const x of [-.43,.43])D.box(x,0,.02,.06,.05,2.5,black);D.box(-.3,t*.05,.95,.04,.05,.36,steel)}
   box(u,v,2.55,2.16,.16,.2,black)
  }
  for(const v of [-13.6,-11])box(u+s*1.27,v,0,.05,1,2.15,[.62,.42,.26],bsOak);
  strip(u,-12.4,5,3.12,true)
 }
 // Glass wall and door between the hall and the corner classroom.
 whiteWall(-14.95,-18.9,-14.95,-8.75,kbLow);box(-14.95,-5.2,0,.2,.5,kbLow,kbBrick,bsBrick);box(-14.95,-8.1,0,.2,1.5,kbLow,kbBrick,bsBrick);
 box(-14.95,-6.9,2.4,.2,4,kbHigh-2.4,kbBrick,bsBrick);box(-15.3,-7.32,.02,.9,.05,2.3,[.62,.42,.26],bsOak);
 flat(-22.95,-18.95,-15,-5,kbLow,bsTile);flat(-22.9,-18.9,-15,-5.1,.006,bsRug,[.70,.80,.98]);
 for(const v of [-16.4,-13.5,-10.6])longTable(-19.4,v,5,{top:[.70,.52,.33],chairs:deskChair,pick:v<-15?1:2,hub:false});
 box(-19,-18.8,.95,6.2,.05,1.5,board);for(let i=0;i<11;i++)box(-21.4+i*.44,-18.768,1.3+.28*((i*7)%4),.3,.004,.03,[.9,.92,.9]);
 {const p=at(-17.6,-18.1,0),q=at(-18.6,-14,0);castMember(p[0],p[2],Math.atan2(q[0]-p[0],p[2]-q[2]),'talk',{y:p[1],reach:40,near:2.6,when:X.here.when,coat:[.42,.41,.44]})}
 // Window lounge behind brick piers, open to the north end of the hall.
 flat(11.1,-18.95,23,-5,kbLow,bsTile);box(15,-6.9,kbLow,.14,3.8,kbHigh-kbLow,kbBrick,bsBrick);
 flat(15.3,-18.9,22.95,-5.1,.006,bsRug,[.70,.80,.98]);whiteWall(11.75,-9.05,13.6,-9.05,kbLow);
 for(const v of [-16.1,-11.55,-8.4]){box(14.4,v,0,1.5,1.5,kbLow,kbBrick,bsBrick);stop(14.4,v,1.5,1.5,true)}
 for(const [v,s] of [[-16.6,1],[-12,-1],[-8,1]]){
  drum(20.2,v,.62,.42,[.2,.2,.21]);tub(21.5,v-.5,-PI/2-.3,[.18,.33,.46]);tub(21.5,v+.7,-PI/2+.3,[.18,.33,.46]);tub(18.9,v+.2*s,PI/2,[.18,.33,.46]);
  person(21.5,v-.5,20.2,v,s>0?'type':'read',.44,.6);if(s>0)person(18.9,v+.2,20.2,v,'phone',.44,.6)
 }
 longTable(17.4,-14.3,2,{chairs:deskChair,top:[.70,.52,.33],pick:3,hub:false});longTable(17.4,-9.9,2,{chairs:deskChair,top:[.70,.52,.33],pick:2,hub:false});
 for(const v of [-16.6,-12,-7.6])ringLamp(18.6,v,kbLow,.6);
 lowCase(12.1,-17.6,12.1,-10.4);
 // Benches and a low table look out through the corner glass.
 for(const s of [-1,1]){
  box(s*11.4,-3.1,.1,2.4,.78,.34,[.34,.13,.13]);box(s*11.4,-2.75,.44,2.4,.16,.42,[.34,.13,.13]);box(s*11.4,-3.1,0,2.2,.6,.1,black);stop(s*11.4,-3.05,2.5,.9);
  pedestal(s*11.4,-4.35,.4,.42,black);person(s*11+.2,-3.2,s*11.2,-5,s>0?'read':'phone',.44,.5)
 }
 // ---- The link: glass sides, a low white ceiling and one long skylight.
 const L0=-9.55,L1=6.5,low=3.12;
 flat(L0,-1.9,L1,6.9,low,bsPlain,pale);for(const v of [1.4,4.4,6.2])strip(-1.5,v,6.8,low-.03);
 for(const [u0,u1,out] of [[L0,-6.42,-1],[3.16,L1,1]]){
  const wall=out<0?u0:u1,inner=out<0?u1:u0;
  // Outside wall with a pair of doors standing open.
  for(const v of [-.2,1.02,2.98,4.3,5.5,6.8])box(wall,v,0,.12,.1,low,black);box(wall,3.3,low-.42,.14,7.1,.42,black);box(wall,3.3,2.45,.12,7.1,.09,black);
  for(const [p,q] of [[-1.7,1],[3,6.8]])box(wall,(p+q)/2,0,.14,q-p,.12,black);
  for(const s of [-1,1]){const D=kit(wall-out*.46,2+s*.95);D.box(0,0,.02,.88,.05,.15,black);D.box(0,0,2.34,.88,.05,.1,black);for(const x of [-.42,.42])D.box(x,0,.02,.055,.05,2.4,black);D.box(out*.25,-s*.05,.95,.04,.05,.36,steel)}
  // Glass between the wind lobby and the link.
  for(const v of [-1.6,-.3,1,2.3,3.4,4.3])box(inner,v,0,.08,.12,low,black);box(inner,1.35,0,.1,6,.1,black);box(inner,1.35,2.45,.1,6,.08,black);stop(inner,1.35,.14,6);
  const m=(u0+u1)/2;for(const s of [-1,1])box(m+s*1.02,4.3,0,.1,.12,low,black);box(m,4.3,2.45,Math.abs(u1-u0),.12,.09,black);
  for(const [p,q] of out<0?[[-9.5,-8.75],[-6.75,-6.42]]:[[3.16,3.75],[5.75,6.5]]){box((p+q)/2,4.3,0,q-p,.12,.1,black);stop((p+q)/2,4.3,q-p,.14)}
  box(m,1.6,.004,2.2,3.6,.012,[.12,.125,.13])
 }
 for(const [u,v] of kbColumns())sci.blocks.push([u,v,1.4,1.4,0,true]);
 // Welcome desk with rounded ends.
 {const K=kit(-1.5,2.3),ring=(r,h)=>Array.from({length:20},(_,i)=>{const t=i*PI/10;return [r*Math.cos(t),h,Math.sign(Math.sin(t))*.75+r*Math.sin(t)]});
  K.rows([ring(.62,0),ring(.66,.06),ring(.66,1.02)],[.30,.13,.09]);K.rows([ring(.72,1.02),ring(.74,1.05),ring(.72,1.09),ring(.01,1.095)],[.95,.94,.90]);
  box(-1.5,2.2,1.1,.5,.05,.34,black);box(-1.5,2.8,1.1,.3,.22,.03,black);stop(-1.5,2.3,1.4,2.8)}
 person(-2.75,2.2,-1.5,2.2,'type',0,1.05,{coat:[.1,.19,.36]});
 for(const u of [-5.7,2.45]){box(u,1.6,.08,.8,1.9,.36,[.34,.13,.13]);box(u,1.6,0,.66,1.7,.08,black);stop(u,1.6,.85,1.95)}
 person(-5.7,1.2,-3,1.2,'phone',.46,.6);
 // Passers-by cross the hall between the lounge, the elevators and the link.
 const spot=(u,v,q,z,job)=>{const p=at(u,v,0),t=at(q,z,0);return {x:p[0],z:p[2],a:Math.atan2(t[0]-p[0],p[2]-t[2]),job}};
 for(const [r,n] of [[[spot(.2,-7.6,.2,-8.7,'wait'),spot(8.6,-5,14,-5,'phone'),spot(5.2,-3.4,5.2,-1.8,'talk')],11],[[spot(-9.5,-6,-9.5,-9,'phone'),spot(-3.4,-6.4,-2.6,-8.7,'wait')],14],[[spot(9.7,-6.8,9.7,-10,'wait'),spot(12.2,-6,14,-6,'phone')],9]])castMember(r[0].x,r[0].z,r[0].a,r[0].job,{y:sci.Y,reach:46,near:3,when:X.here.when,route:r,stay:n});
 // Roof and fascia of the link, one storey high between the two buildings.
 group(...sci.at(0,3));
 {const M=sciKit(0,0).box,dark=[.105,.11,.115];M(-1.5,3.35,low+.1,17,7.3,.95,dark);M(-1.5,3.35,4.17,16.4,6.9,.1,[.5,.51,.52]);for(const s of [-1,1])M(-1.5+s*8.1,3.35,low+.02,2.2,7.1,.12,[.72,.47,.32])}
}
