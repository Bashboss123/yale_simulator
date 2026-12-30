// O.C. Marsh Lecture Hall and the concourse that leads to it from Steep Café. The hall
// is a round room under the south end of the Yale Science Building, as the architects'
// axonometric shows it, and their photograph of the hall is the model for its curved
// maple walls, red seats, whiteboards and white louvred ceiling. The university
// registrar lists 483 seats: https://registrar.yale.edu/ysb-marsh
// Heights, the slope of the floor and the concourse furniture are estimates.
const marshSlide=80,marshSeats=[];
function marshArt(){
 const c=document.createElement('canvas');c.width=c.height=512;const k=c.getContext('2d');
 k.fillStyle='#10233f';k.fillRect(0,0,512,512);k.fillStyle='#f4efe2';k.textAlign='center';k.font='bold 40px Georgia';k.fillText('BRONTOSAURUS',256,74);
 k.font='24px Georgia';k.fillText('Named by O. C. Marsh, Yale, 1879',256,112);
 // A plain skeleton: spine, ribs, legs, skull.
 k.strokeStyle='#e9dfc6';k.lineCap='round';k.lineJoin='round';
 const line=(w,...p)=>{k.lineWidth=w;k.beginPath();k.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)k.lineTo(p[i],p[i+1]);k.stroke()};
 const spine=t=>[34+444*t,t<.3?300-90*Math.sin(t/.3*PI/2)+4:t<.62?214-22*Math.sin((t-.3)/.32*PI):214+150*((t-.62)/.38)**1.5];
 for(let i=0;i<=74;i++){const [x,y]=spine(i/74),[X,Y]=spine(Math.min(1,i/74+.008)),r=i<20?5:i<50?9:9*(1-(i-50)/27);k.save();k.translate(x,y);k.rotate(Math.atan2(Y-y,X-x));k.fillStyle='#e9dfc6';k.fillRect(-2,-r,4,r*1.8);k.restore()}
 for(let i=0;i<13;i++){const t=.31+i*.0165,[x,y]=spine(t),d=70+34*Math.sin((i+1)/14*PI);k.lineWidth=4;k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x-16,y+d*.6,x+5,y+d);k.stroke()}
 for(const [x,y,s] of [[182,226,-1],[206,228,1],[306,212,-1],[332,214,1]]){line(14,x,y,x+s*8,y+78);line(10,x+s*8,y+82,x,y+146);line(8,x-10,y+152,x+10,y+152)}
 line(9,24,306,44,300);line(6,20,314,42,312);k.lineWidth=2;k.strokeStyle='#7d8aa3';line(2,30,392,480,392);
 k.fillStyle='#b9c3d6';k.font='21px Georgia';k.fillText('Jurassic, about 150 million years ago',256,440);k.fillText('22 meters from nose to tail',256,470);
 return k.getImageData(0,0,512,512).data
}
// Casts for the glass cases, .66 m above the floor: an ammonite, a young long-necked
// dinosaur and a trilobite.
function marshCast(K,kind){
 const bone=[.74,.65,.48],stone=[.42,.40,.36],amber=[.60,.42,.25];
 // A tube through points [x,y,z,r].
 const tube=(l,col,n=8)=>K.rows(l.map((p,i)=>{
  const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],d=[0,1,2].map(k=>b[k]-a[k]),L=Math.hypot(...d)||1,t=d.map(e=>e/L),up=Math.abs(t[2])<.9?[0,0,1]:[1,0,0];
  const s=[t[1]*up[2]-t[2]*up[1],t[2]*up[0]-t[0]*up[2],t[0]*up[1]-t[1]*up[0]],S=Math.hypot(...s)||1,e=s.map(q=>q/S),f=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];
  return Array.from({length:n},(_,j)=>{const w=j*2*PI/n;return [0,1,2].map(k=>p[k]+p[3]*(e[k]*Math.cos(w)+f[k]*Math.sin(w)))})
 }),col,matte);
 K.box(0,0,.66,2,.44,.05,[.16,.17,.18]);
 if(kind===0)for(const [x,R] of [[-.5,.43],[.55,.3]]){
  // Ribs swell and shrink along the spiral shell.
  tube(Array.from({length:78},(_,i)=>{const t=i/77,a=t*5.4*PI,r=R*(.06+.94*t**1.25);return [x+(r*.74)*Math.cos(a),.73+R+(r*.74)*Math.sin(a),.02*Math.sin(a),(.012+R*.27*t**1.2)*(i%2?1:.86)]}),x<0?amber:stone);
  K.box(x,0,.71,.2,.16,.05,[.10,.105,.11])
 }else if(kind===1){
  const back=t=>[.95-1.9*t,t<.3?1.36-.3*Math.sin(t/.3*PI/2):1.06+.05*Math.sin((t-.3)/.35*PI)-(t>.65?.24*((t-.65)/.35)**1.3:0)];
  tube(Array.from({length:61},(_,i)=>{const t=i/60,[x,y]=back(t);return [x,y,.05*Math.sin(t*5),(t<.3?.017+.03*t:t<.62?.031:.031*(1-(t-.62)/.4))*(i%2?1:.62)]}),bone,7);
  tube([[.93,1.35,0,.02],[.99,1.37,0,.045],[1.07,1.335,0,.036],[1.13,1.31,0,.012]],bone);
  for(let i=0;i<9;i++){const [x,y]=back(.36+i*.027),d=.17+.09*Math.sin((i+1)/10*PI);for(const s of [-1,1])tube([0,1,2,3,4].map(k=>{const a=k*.62;return [x-.01*k,y-d*(1-Math.cos(a))*.62,s*d*.62*Math.sin(a),.0085]}),bone,5)}
  for(const [x,y] of [[.32,1.04],[-.27,1.05]])for(const s of [-1,1]){const f=s*(x>0?1:-1)*.06;tube([[x,y,s*.05,.026],[x+f*.6,.9,s*.10,.02],[x+f,.8,s*.10,.023],[x+f*.4,.73,s*.10,.019],[x+f*.4+.07,.715,s*.10,.012]],bone,6)}
  for(const x of [.36,-.31])K.box(x,0,.7,.016,.016,.36,[.08,.08,.085])
 }else{
  // The segments of a trilobite lap over one another along the slab.
  K.box(0,0,.71,1.5,.4,.07,stone);
  for(let i=0;i<13;i++){
   const t=i/12,w=.17*(t<.2?.86+.7*t:1.05-.62*((t-.2)/.8)**1.6),x=.6-1.15*t,h=.06+.035*Math.sin((1-t)*PI*.8);
   for(const [z,r,q] of [[0,.42,1.25],[-.68,.36,.8],[.68,.36,.8]])tube([-1,-.5,0,.5,1].map(k=>[x-.02*k*k,.775+h*q*(1-k*k*.8),z*w+k*w*r,(i<2?.052:.034)*(1-.35*k*k)]),amber,6)
  }
  for(const s of [-1,1]){tube([[.66,.85,s*.07,.018],[.63,.87,s*.10,.022],[.58,.85,s*.115,.012]],[.2,.14,.10],7);tube([[.72,.79,s*.05,.008],[.9,.785,s*.13,.007],[1,.783,s*.17,.003]],amber,5)}
 }
}
function drawMarsh(){
 if(!sci)return;
 sciPart('sciLow',120,true);marshSeats.length=0;
 const maple=[1.02,.79,.54],white1=[.95,.94,.91],{black,steel,cream,pale,glowing,soft,oak,board}=fitout,lowNow=()=>sciAway&&sciH<1;
 const C=sciKit(sciDrop,-1,lowNow),{face,sheet,kit,box,whiteWall,strip,stop,turnRing,at}=C,top=3.3;
 const cx=marshC[0],cv=marshC[1];
 // ---- Concourse under the terrace, from the foot of the stairs to the lobby.
 const S=sciDown,well=[S.u0-.1,S.from,S.u1+.12,S.open];
 sheet(5.6,16,12.2,33,0,bsTerrazzo,[1,.965,.9]);
 for(const r of [[5.6,16,12.2,well[1]],[5.6,well[1],well[0],well[3]],[well[2],well[1],12.2,well[3]],[5.6,well[3],12.2,33]])sheet(...r,top,bsTile);
 // The floor above is cut open over the stair, with a white edge.
 for(const [a,b,c,d] of [[well[0],well[1],well[0],well[3]],[well[2],well[1],well[2],well[3]],[well[0],well[1],well[2],well[1]],[well[0],well[3],well[2],well[3]]])face(at(a,b,top),at(c,d,top),at(c,d,-sciDrop-.03),at(a,b,-sciDrop-.03),bsPlain,cream);
 whiteWall(5.6,16,12.2,16);whiteWall(12.2,16,12.2,33);whiteWall(5.6,16,5.6,33);
 // One straight flight of open treads between dark stringers, with nothing below it.
 {
  const D=-sciDrop,n=30,d=(S.to-S.from)/n,p=S.u0,q=S.u1,at0=v=>D*(S.to-v)/(S.to-S.from);
  for(let i=0;i<n;i++)box((p+q)/2,S.from+(i+.5)*d,D*(1-(i+1)/n)+D/n-.07,q-p,d+.03,.07,[.80,.79,.75]);
  for(const x of [p-.04,q+.04]){
   for(const e of [-.03,.03])face(at(x+e,S.from,D-.3),at(x+e,S.to,-.0),at(x+e,S.to,.16),at(x+e,S.from,D+.02),bsPlain,black);
   face(at(x-.03,S.from,D-.3),at(x+.03,S.from,D-.3),at(x+.03,S.to,0),at(x-.03,S.to,0),bsPlain,shade(black,.8));
   // Above the opening the café's own rail takes over.
   const v0=20.2,v1=S.to;for(const [h,t] of [[.95,.05],[.7,.014],[.45,.014],[.22,.014]])face(at(x,v0,at0(v0)+h),at(x,v1,at0(v1)+h),at(x,v1,at0(v1)+h+t),at(x,v0,at0(v0)+h+t),bsPlain,steel);
   for(let i=0;i<=6;i++){const v=blend(v0,v1,i/6);box(x,v,at0(v),.035,.035,.97,steel)}
  }
  // The low end is closed in, so nobody walks into the underside.
  for(const x of [p-.02,q+.02])for(const e of [-.02,.02])face(at(x+e,23,0),at(x+e,S.to-.4,0),at(x+e,S.to-.4,.02),at(x+e,23,at0(23)-.28),bsPlain,cream);
  box((p+q)/2,22.98,0,q-p+.09,.06,at0(23)-.32,cream);
  box((p+q)/2,S.to+.35,.005,q-p,.7,.004,[.55,.54,.52])
 }
 for(const v of [19.6,24])strip(7,v,2.4,top-.03);
 for(const v of [20,24,28.6,31.6])strip(v<26?11.1:8.9,v,v<26?2.6:4,top-.03,v<26);
 // ---- Lobby around the outside of the drum.
 // Floor and ceiling stop at the curved wall.
 const chord=u=>Math.sqrt(Math.max(0,12.1**2-(u-cx)**2)),lobby=(u0,u1,v0,v1)=>{for(const [y,id,c] of [[0,bsTerrazzo,[1,.965,.9]],[top,bsTile,white]])face(at(u0,v0(u0),y),at(u1,v0(u1),y),at(u1,v1(u1),y),at(u0,v1(u0),y),id,c)};
 for(let i=0;i<122;i++){
  const u=-23.6+i*.3,w=u+.3,line=x=>()=>x;
  if(u>4.3){lobby(u,w,line(32.8),line(46));lobby(u,w,line(46),line(58.4));continue}
  lobby(u,w,x=>Math.max(u<1?48:0,cv+chord(x)),line(58.4));if(u>=.9)lobby(u,w,line(32.8),x=>cv-chord(x))
 }
 for(const w of [[1,33,5.6,33],[12.2,33,13,33],[13,33,13,58.3],[-23.6,58.3,13,58.3],[-23.6,52.2,-23.6,58.3]])whiteWall(...w,top);whiteWall(1.3,33,1.3,35,top);whiteWall(-23.6,48.3,-19.55,48.3,top);box(-23.55,51.75,0,.16,1,top,cream);box(-23.55,48.55,0,.16,.55,top,cream);box(-23.55,50,2.62,.16,2.6,top-2.62,cream);
 for(let i=0;i<4;i++)strip(10.6,37+i*5.4,3.6,top-.03,true);for(let i=0;i<5;i++)strip(-19.6+i*5.2,57.2,3.8,top-.03);
 const arc=(t,r,h)=>at(cx+r*Math.sin(t),cv+r*Math.cos(t),h),doorAt=t=>[-marshTurn,marshTurn].some(d=>Math.abs(t-d)<.065);
 const N=120;
 for(let i=0;i<N;i++){
  // Curved maple outside, with a deep reveal at the two pairs of doors.
  const t=-PI+i*2*PI/N,s=t+2*PI/N,m=(t+s)/2,u=cx+12.5*Math.sin(m),v=cv+12.5*Math.cos(m),door=doorAt(m);
  if(u>1.2||v>48){face(arc(t,12.5,door?2.5:0),arc(s,12.5,door?2.5:0),arc(s,12.5,top),arc(t,12.5,top),bsOak,shade(maple,i%4?1:.93));if(!door&&i%2)face(arc(t,12.52,0),arc(t+.004,12.52,0),arc(t+.004,12.52,top),arc(t,12.52,top),bsPlain,[.5,.32,.18])}
 }
 for(const s of [-1,1]){
  const t=s*marshTurn;
  for(const e of [-1,1]){
   const q=t+e*.0665;face(arc(q,11.95,0),arc(q,12.55,0),arc(q,12.55,2.5),arc(q,11.95,2.5),bsOak,maple);
   // The doors stand open against the outside wall.
   const w=t+e*.105,K=kit(cx+12.62*Math.sin(w),cv+12.62*Math.cos(w),-w);K.box(0,0,.02,.8,.05,2.36,shade(maple,.8),bsOak);K.box(-e*.26,.06,.95,.03,.05,.4,steel)
  }
  face(arc(t-.0665,11.95,2.5),arc(t+.0665,11.95,2.5),arc(t+.0665,12.55,2.5),arc(t-.0665,12.55,2.5),bsPlain,cream);
  face(arc(t-.0665,11.9,.004),arc(t+.0665,11.9,.004),arc(t+.0665,12.6,.004),arc(t-.0665,12.6,.004),bsTerrazzo,[1,.965,.9]);
  // Room name in white on a dark plate beside each door.
  const w=t-s*.23,K=kit(cx+12.56*Math.sin(w),cv+12.56*Math.cos(w),-w);K.box(0,0,1.42,1.7,.03,.5,[.10,.11,.13]);
  for(const [text,size,row] of [['O.C. MARSH',.15,1.7],['LECTURE HALL',.105,1.51]])strokeText((a,b)=>K.P(a,b,.03),text,-(text.length*4.1-1.1)*size/8,row,size,[1.3,1.3,1.25])
 }
 let cast0=0;
 // Glass cases with casts of fossils, and benches between them.
 for(const [u,v,turn] of [[11.75,29.5,PI/2],[12.1,38.4,PI/2],[12.1,45.4,PI/2],[12.1,52.4,PI/2],[-3,57.7,0],[-13,57.7,0]]){
  const K=kit(u,v,turn),flat=!turn;K.box(0,0,0,2.4,.62,.62,shade(maple,.85),bsBeam);K.box(0,0,.62,2.42,.64,.04,black);K.box(0,0,2.1,2.42,.64,.05,black);K.box(0,0,2.06,2.2,.4,.03,glowing);
  for(const x of [-1.19,1.19])for(const z of [-.3,.3])K.box(x,z,.66,.025,.025,1.44,black);
  marshCast(K,cast0++%3);
  stop(u,v,flat?2.4:.66,flat?.66:2.4)
 }
 for(const [u,v,t] of [[12.2,41.9,PI/2],[12.2,49,PI/2],[1.6,57.6,0],[-17,57.6,0]]){const K=kit(u,v,t);K.box(0,0,.36,2,.5,.09,maple,bsBeam);for(const x of [-.8,.8])K.box(x,0,0,.08,.44,.36,black);stop(u,v,t?.5:2,t?2:.5)}
 for(const [u,v,q,z,job,sit] of [[12.1,41.5,9,41.5,'phone',.45],[12.1,49.3,9,49.3,'read',.45],[1.3,57.5,1.3,54,'type',.45],[10.7,29.3,11.8,29.4,'wait',0],[-19.2,55.6,-20.6,55.2,'talk',0],[-20.6,55.2,-19.2,55.6,'talk',0],[4.8,51.8,3.6,51.2,'phone',0]])C.person(u,v,q,z,job,sit,.6,{reach:34});
 // Leaflets and pictures along the outer walls.
 for(let i=0;i<5;i++){const v=36+i*4.6,c=[[.16,.30,.48],[.62,.30,.16],[.20,.38,.28],[.52,.43,.22],[.34,.20,.36]][i];if(i%2)continue;box(12.9,v+1.6,1.1,.04,1.2,1.5,black);box(12.875,v+1.6,1.15,.02,1.1,1.4,c)}
 // Glass doors to the hillside.
 for(const v of [48.85,51.2])box(-24.1,v,0,.9,.1,2.6,cream);sheet(-26,48.8,-23.5,51.25,.004,bsTerrazzo,[.8,.78,.74]);sheet(-25,48.8,-23.5,51.25,2.6,bsPlain,pale);

 // ---- The hall.
 const H=sciKit(0,-1,lowNow),h=H.at,F=H.face,pit=marshPit,ceil=-1.05,sx=marshS[0],sv=marshS[1];
 const drum=(t,r,y)=>h(cx+r*Math.sin(t),cv+r*Math.cos(t),y);
 // Walls: tall maple panels in shallow facets.
 for(let i=0;i<N;i++){
  const t=-PI+i*2*PI/N,s=t+2*PI/N,m=(t+s)/2,door=doorAt(m),v=cv+12*Math.cos(m);if(v<33)continue;
  const c=shade(maple,(i%3===0?.95:1.02)*(1+.04*Math.sin(i*2.4))),low=door?sciDrop+2.5:pit-.1;
  F(drum(t,12,low),drum(s,12,low),drum(s,12,ceil),drum(t,12,ceil),bsOak,c);
  if(door)F(drum(t,12,pit-.1),drum(s,12,pit-.1),drum(s,12,sciDrop),drum(t,12,sciDrop),bsOak,c);
  if(i%3===0&&!door)F(drum(t-.0016,11.95,low),drum(t+.0016,11.95,low),drum(t+.0016,11.95,ceil),drum(t-.0016,11.95,ceil),bsPlain,[.42,.26,.14]);
  for(const y of [-3.0,-6.0])if(y>low+.1)F(drum(t,11.95,y),drum(s,11.95,y),drum(s,11.95,y+.03),drum(t,11.95,y+.03),bsPlain,[.60,.40,.23])
 }
 // Raked floor in arcs around the middle of the stage.
 const rug=[.60,.46,.36],level=r=>r<6.9?pit:r<11.65?pit+.13*Math.floor((r-6.9)/.95+1e-6):r<13?pit+.65:Math.min(sciDrop,pit+.65+.2375*(1+Math.floor((r-13)/.95+1e-6)));
 const rings=[.05,...Array.from({length:5},(_,i)=>6.9+i*.95),11.65,...Array.from({length:12},(_,i)=>13+i*.95)],P=(q,r,y)=>h(sx+r*Math.sin(q),sv+r*Math.cos(q),y);
 const edge=q=>11*Math.cos(q)+Math.sqrt(Math.max(0,144-121*Math.sin(q)**2))+.03;
 for(let i=0;i<64;i++){
  const q=-1.52+i*3.04/64,s=q+3.04/64;
  for(let k=0;k<rings.length;k++){
   const r=rings[k],R=rings[k+1]??30,a=Math.min(R,edge(q)),b=Math.min(R,edge(s));if(edge(q)<=r&&edge(s)<=r)break;
   const y=level(r+.01);F(P(q,Math.min(r,a),y),P(s,Math.min(r,b),y),P(s,b,y),P(q,a,y),bsRug,rug);
   if(k)F(P(q,Math.min(r,a),level(r-.01)),P(s,Math.min(r,b),level(r-.01)),P(s,Math.min(r,b),y),P(q,Math.min(r,a),y),bsPlain,[.46,.32,.21])
  }
 }
 // Stage: a low maple platform, whiteboards on a maple wall, and a screen above them.
 const M=H.box,stage=pit+.3;
 M(cx,34.8,pit-.05,14.6,4.3,.35,maple,bsBeam);for(let i=0;i<14;i++)M(cx,32.8+i*.3,stage+.001,14.5,.008,.002,[.55,.36,.2]);
 M(cx,32.72,pit-.1,15,.2,ceil-pit+.1,maple,bsOak);for(let i=-6;i<=6;i++)M(cx+i*1.1,32.82,pit,.03,.08,ceil-pit,[.42,.26,.14]);
 M(cx,32.88,stage+.82,8.5,.1,1.62,shade(maple,1.1),bsBeam);for(let i=-1;i<=1;i++){M(cx+i*2.72,32.95,stage+.92,2.6,.05,1.42,[1.18,1.18,1.15]);M(cx+i*2.72,33,stage+.88,2.6,.08,.04,steel)}
 for(let i=0;i<9;i++)M(cx-3.6+(i%3)*.55,32.985,stage+1.35+(i/3|0)*.3,.34+.1*(i%2),.006,.035,[.12,.22,.5]);for(let i=0;i<14;i++){const t=i/14*2*PI;M(cx+2.7+.42*Math.cos(t),32.985,stage+1.62+.3*Math.sin(t),.1,.006,.035,[.6,.12,.1])}
 M(cx,32.9,stage+2.72,5.5,.06,3.1,black);{const p=(x,y,a,b)=>vertex(h(cx+x,32.94,y),a,b,marshSlide,[1.12,1.12,1.12]),a=-2.68,b=2.68,y=stage+2.78,z=stage+5.76;p(a,y,0,1);p(b,y,1,1);p(b,z,1,0);p(b,z,1,0);p(a,z,0,0);p(a,y,0,1)}
 for(const s of [-1,1]){
  // Red curtains fill the corners beside the wall.
  for(let i=0;i<9;i++)M(cx+s*(5.7+i*.16),33.05+.05*(i%2)+.02*i,stage,.17,.12,ceil-stage-.1,shade([.52,.06,.07],i%2?1:.78));
  // Lecterns.
  M(cx+s*4.8,35.1,stage,1.05,.62,1.02,maple,bsOak);M(cx+s*4.8,35.1,stage+1.02,1.15,.74,.05,shade(maple,.7),bsBeam);M(cx+s*4.8,34.95,stage+1.07,.42,.03,.28,black);M(cx+s*4.8+.35,35.2,stage+1.07,.015,.015,.4,black)
 }
 M(cx,36.05,stage,2.6,.8,.74,shade(maple,.95),bsBeam);M(cx,36.05,stage+.74,2.8,.9,.05,shade(maple,.75),bsBeam);H.stop(cx,36.05,2.8,.9);
 // Seats: red cushions in maple shells on black pedestals, with maple arms.
 const red=[.70,.045,.055],shell=[.86,.60,.33];
 const rows=[...Array.from({length:5},(_,i)=>6.9+i*.95),...Array.from({length:9},(_,i)=>13+i*.95)];let count=0;
 rows.forEach((r0,row)=>{
  const r=r0+.70,y=level(r),n=Math.floor(1.5*r/.53);
  for(let i=-n;i<=n;i++){
   const q=(i+(row%2)*.5)*.53/r,u=sx+r*Math.sin(q),v=sv+r*Math.cos(q);
   if(!marshSeatAt(u,v)||!marshSeatAt(sx+r*Math.sin(q+.25/r),sv+r*Math.cos(q+.25/r))||!marshSeatAt(sx+r*Math.sin(q-.25/r),sv+r*Math.cos(q-.25/r)))continue;
   const K=H.kit(u,v,-q),B=(x,z,y0,L,W,T,c,id)=>K.box(x,z,y+y0,L,W,T,c,id);
   count++;
   const taken=(i*7+row*5+(i<0?3:0)&1023)%11===0&&row!==4,pt=h(u,v,y),look=h(cx+(u-cx)*.2,33.1,y);
   // Empty seats tip up, as they do in the photograph.
   if(taken)B(0,-.04,.38,.47,.44,.1,red);else{const A=(x,yy,z)=>K.P(x,y+yy,z);F(A(-.235,.44,.16),A(.235,.44,.16),A(.235,.86,.02),A(-.235,.86,.02),bsPlain,shell);F(A(-.235,.46,.2),A(.235,.46,.2),A(.235,.88,.07),A(-.235,.88,.07),bsPlain,red);for(const s of [-1,1])F(A(s*.235,.44,.16),A(s*.235,.46,.2),A(s*.235,.88,.07),A(s*.235,.86,.02),bsPlain,shell);F(A(-.235,.86,.02),A(.235,.86,.02),A(.235,.88,.07),A(-.235,.88,.07),bsPlain,red)}
   {const A=(x,yy,z)=>K.P(x,y+yy,z);for(const [z,c,d] of [[.21,red,0],[.29,shell,.02]]){F(A(-.245,.40-d,z),A(.245,.40-d,z),A(.225,.93,z+.11),A(-.225,.93,z+.11),z<.25?bsPlain:bsOak,c)}F(A(-.225,.93,.32),A(.225,.93,.32),A(.225,.93,.40),A(-.225,.93,.40),bsPlain,shell)}
   for(const s of [-1,1])B(s*.27,.0,.60,.05,.40,.035,shade(maple,1.05),bsBeam);B(.27,.16,0,.04,.10,.60,black);B(-.27,.16,0,.04,.10,.60,black);
   if(taken)castMember(pt[0],pt[2],Math.atan2(look[0]-pt[0],pt[2]-look[2]),['write','type','read','type','write','phone'][(i+row*3+60)%6],{y:pt[1],sit:.47,table:.7,near:7,reach:30,when:lowNow,coat:C.coats[(i*5+row+600)%6]});
   else marshSeats.push({x:pt[0],z:pt[2],y:pt[1],a:Math.atan2(look[0]-pt[0],pt[2]-look[2])})
  }
 });
 sci.marsh.count=count;
 // Black rails in front of the upper block, broken at the aisles.
 for(let i=0;i<40;i++){
  const q=-.95+i*.0475,s=q+.0475,r=13.03,y=pit+.8875,m=(q+s)/2;if(edge(m)<r+.4||Math.abs(r*Math.sin(Math.abs(m)-.384))<.75)continue;
  for(const [e,t] of [[.92,.05],[.62,.02],[.34,.02]]){F(P(q,r,y+e),P(s,r,y+e),P(s,r,y+e+t),P(q,r,y+e+t),bsPlain,black);F(P(q,r,y+e+t),P(s,r,y+e+t),P(s,r+.05,y+e+t),P(q,r+.05,y+e+t),bsPlain,black)}
  if(i%2===0){const p=[sx+r*Math.sin(q),sv+r*Math.cos(q)];H.box(p[0],p[1],y-.2,.035,.035,1.15,black)}
 }
 // Handrails run down the middle of each aisle in the upper block.
 for(const s of [-1,1])for(const [r,R] of [[13.4,16.2],[16.9,19.2]]){const q=s*.384;for(const e of [.9,.5])F(P(q,r,level(r)+e),P(q,R,level(R)+e),P(q,R,level(R)+e+.045),P(q,r,level(r)+e+.045),bsPlain,black);for(let i=0;i<=3;i++){const x=blend(r,R,i/3);H.box(sx+x*Math.sin(q),sv+x*Math.cos(q),level(x),.035,.035,.92,black)}}
 // Ceiling: white louvres curve across an elliptical opening, lit from between them.
 const E=[10.1,8.3],ec=43.8,ring=(t,k,y)=>h(cx+E[0]*k*Math.sin(t),ec+E[1]*k*Math.cos(t),y),snow=[1.04,1.0,.93];
 for(let i=0;i<N;i++){
  const t=-PI+i*2*PI/N,s=t+2*PI/N;
  F(ring(t,1,ceil-.55),ring(s,1,ceil-.55),ring(s,1,ceil+.75),ring(t,1,ceil+.75),bsPlain,snow);F(ring(t,1.045,ceil-.5),ring(s,1.045,ceil-.5),ring(s,1,ceil-.55),ring(t,1,ceil-.55),bsPlain,shade(snow,.95));F(ring(t,1.045,ceil-.5),ring(s,1.045,ceil-.5),ring(s,1.045,ceil+.02),ring(t,1.045,ceil+.02),bsPlain,[.92,.80,.64]);
  const o=(a)=>{const p=[cx+E[0]*1.045*Math.sin(a),ec+E[1]*1.045*Math.cos(a)],x=p[0]-cx,y=p[1]-cv,l=Math.hypot(x,y);return [h(p[0],p[1],ceil),h(cx+x/l*12.1,cv+y/l*12.1,ceil)]},[a,b]=o(t),[c,d]=o(s);F(a,c,d,b,bsPlain,[.95,.87,.74])
 }
 for(let k=0;k<9;k++){
  const v0=ec-E[1]+.35+k*1.84,m=20;
  const band=(x,z)=>{const v=v0+z+1.1*(1-(x/E[0])**2)-1.1;return v};
  for(let i=0;i<m;i++){
   const x=-E[0]+i*2*E[0]/m,X=x+2*E[0]/m,inside=(a,b)=>(a/E[0])**2+((b-ec)/E[1])**2<1.02;
   const prof=[[0,.62],[.25,.18],[.62,-.08],[1.05,-.16],[1.4,-.05],[1.62,.16]];
   for(let j=0;j<5;j++){
    const [z,y]=prof[j],[w,t]=prof[j+1],p=band((x+X)/2,(z+w)/2);if(!inside((x+X)/2,p))continue;
    F(h(cx+x,band(x,z),ceil-.05+y),h(cx+X,band(X,z),ceil-.05+y),h(cx+X,band(X,w),ceil-.05+t),h(cx+x,band(x,w),ceil-.05+t),bsPlain,shade(snow,[1.32,1.12,1.0,.90,.80][j]))
   }
  }
 }
 F(h(cx-E[0],ec-E[1],ceil+.74),h(cx+E[0],ec-E[1],ceil+.74),h(cx+E[0],ec+E[1],ceil+.74),h(cx-E[0],ec+E[1],ceil+.74),bsPlain,[1.75,1.6,1.32]);
 for(let i=0;i<16;i++){const t=i*PI/8+.2,x=11.2*Math.sin(t),y=11.2*Math.cos(t);if(cv+y<33.7)continue;if((x/E[0]/1.05)**2+((cv+y-ec)/E[1]/1.05)**2>1.08)H.box(cx+x,cv+y,ceil-.02,.2,.2,.03,glowing)}
 // A lecturer walks between the lectern and the boards.
 const spot=(u,v,q,z,job)=>{const p=h(u,v,stage),t=h(q,z,stage);return {x:p[0],z:p[2],a:Math.atan2(t[0]-p[0],p[2]-t[2]),job}},r=[spot(cx+3.6,35.3,cx+1,42.7,'talk'),spot(cx+.4,34.1,cx+.2,42.7,'talk'),spot(cx-2.6,33.9,cx-2.6,33,'write')];
 castMember(r[0].x,r[0].z,r[0].a,'talk',{y:sci.Y+stage,near:9,reach:40,when:lowNow,route:r,stay:12,coat:[.20,.24,.33],woman:1});
 marshPorch()
}
// The south door of the Yale Science Building, at the bottom of the hill.
function marshPorch(){
 group(...sci.at(-27,sciDoorV));
 const K=sciKit(sciDrop,-3),{black,steel}=fitout,v=sciDoorV,u=-24.72;
 for(const s of [-1,1]){K.box(u,v+s*1.3,-.1,.3,.12,2.8,black);K.box(u,v+s*2.05,-.1,.06,1.4,2.75,[.38,.47,.50]);K.box(u,v+s*2.78,-.1,.3,.12,2.8,black);const D=K.kit(u-.5,v+s*1.2);D.box(0,0,.02,.95,.05,.14,black);D.box(0,0,2.3,.95,.05,.1,black);for(const x of [-.45,.45])D.box(x,0,.02,.06,.05,2.38,black);D.box(-.2,-s*.05,.95,.04,.05,.4,steel)}
 K.box(u,v,2.55,.3,5.7,.16,black);K.box(u-1.35,v,2.72,2.9,6.2,.2,[.17,.235,.27]);K.box(u-1.35,v,2.69,2.7,5.9,.03,[1.5,1.38,1.1]);for(const s of [-1,1])K.box(u-2.6,v+s*2.9,-1.3,.14,.14,4,[.17,.235,.27]);
 K.sheet(-27.6,v-1.88,-24.4,v+1.88,.03,bsLime,[.78,.79,.78]);
 // The name of the hall along the front of the canopy.
 const name='MARSH LECTURE HALL',size=.17;K.box(u-2.83,v,2.7,.05,4,.32,black);strokeText((a,b)=>K.at(u-2.86,v+a,b),name,-(name.length*4.1-1.1)*size/8,2.78,size,[1.35,1.33,1.25])
}
function marshSeatNear(){
 if(!marshHere()||resting)return null;
 let best=1.15,seat=null;for(const b of marshSeats){if(Math.abs(b.y-(sci.Y+sciH))>.45)continue;const d=Math.hypot(b.x-player.x,b.z-player.z);if(d<best){best=d;seat=b}}
 return seat
}
function marshSit(){
 const b=marshSeatNear();if(!b)return false;
 resting={...b,h:.47,dining:'Marsh',returnX:player.x,returnZ:player.z};Object.assign(player,{x:b.x,z:b.z,a:b.a,h:0,s:0,v:0});stride=0;heading=b.a;look=.05;return true
}
