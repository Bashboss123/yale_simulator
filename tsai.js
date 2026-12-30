// Tsai Center for Innovative Thinking, Weiss/Manfredi, 2020. Plan measured from the
// architects' ground floor drawing and finishes from their photographs, both at
// globaldesignnews.com and architecturalrecord.com/articles/14857. The outline is the
// ellipse on OpenStreetMap. a runs north along the building, b runs east across it.
const tsY=10.43,tsUp=3.55,tsTop=8,tsPane=119.45;
const tsSpan=N;
let tsai=null,tsaiPanes=null;
const tsXZ=(a,b)=>[tsC[0]+a*tsD[0]-b*tsD[1],tsC[1]+a*tsD[1]+b*tsD[0]];
function tsLocal(x,z){const i=x-tsC[0],j=z-tsC[1];return [i*tsD[0]+j*tsD[1],j*tsD[0]-i*tsD[1]]}
const tsRing=(a,b,k=0)=>(a/(tsA-k))**2+(b/(tsB-k))**2;
// The plaza is a level terrace above the lawns. It falls away in a grass bank to the south.
function tsLevel(x,z){
 if(!tsai)return null;
 const [a,b]=tsLocal(x,z);
 if(a< -34||a>23.2||b< -20||b>20.6)return null;
 if(tsRing(a,b)<1.03)return tsai.Y;
 if(a>20.4)return null;
 if(b< -12.95&&a> -16.4||b>11.1&&a> -22&&(a<2.95||a>6.9||b>14.3))return null;
 const da=Math.max(0,-27-a),db=b< -12.95?-12.95-b:a< -22?Math.max(0,b-13.8):Math.max(0,b-11.1)*2.05,d=Math.hypot(da,db)/6.5;
 // Beside the wall at its south-east corner the yard keeps its own level.
 const beside=b>13.8?1:0;
 return d>=1||beside===1?null:blend(tsai.Y,bareGround(x,z),1-(1-smoothGrade(d))*(1-beside))
}
// 1 inside and clear, -1 blocked, 0 outside.
function tsPass(x,z){
 if(!tsai||Math.abs(x-tsC[0])>26||Math.abs(z-tsC[1])>27)return 0;
 const [a,b]=tsLocal(x,z),r=Math.abs(b),e=tsRing(a,b);
 const door=a>.22&&a<3.2;
 if(r<9.7&&r>4&&a> -3.8&&a<3.65)return door?1:-1;
 if(e>1.035)return 0;
 if(tsRing(a,b,.75)>1)return -1;
 if(door)return 1;
 if(a<0){
  if(a> -6.4&&r>3.65)return -1;
  if(a> -4.2&&(r>2.2&&r<2.95||a< -3.5&&r<1.22))return -1;
  if(a< -6.4&&tsRing(a,b,1.75)>1)return -1
 }else{
  if(a>15.6&&a<16&&r>.72)return -1;
  if(a<15.8&&r>4.1-Math.max(0,a-3.8)*.21)return -1;
  const s=((a-3.4)/7.9)**2+(b/2.85)**2;
  if(a<11.4&&s<1.06&&s>.70)return -1;
  if(Math.hypot(a-8.1,b)<1.45)return -1
 }
 return tsai.blocks.some(([u,v,l,w])=>Math.abs(a-u)<l/2+.14&&Math.abs(b-v)<w/2+.14)?-1:1
}
function tsWall(x,z){
 if(!tsai)return false;
 const [a,b]=tsLocal(x,z);return a> -21.6&&a<.5&&Math.abs(b-11.1)<.24
}
// The curved glass is laid over everything already drawn, so rooms and people show through.
function drawPanes(){
 if(!tsai||mode===2||sciAway||below||Math.hypot(cam[0]-tsC[0],cam[2]-tsC[1])>420)return;
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);
 draw(tsai.panes);
 gl.depthMask(true);gl.disable(gl.BLEND)
}
function tsaiVisit(){if(tsai)visitSpot(tsXZ(1.7,10.3),tsXZ(1.7,0),'Tsai CITY · Walk in',.03)}
function tsaiBuild(o){
 if(o.name!=='Tsai CITY')return false;
 if(tsaiPanes)discard(tsaiPanes);
 const blocks=[],Y=tsY,angle=Math.atan2(tsD[1],tsD[0]);
 tsai={Y,blocks};group(...tsC);
 const P=(a,b,h)=>point(tsXZ(a,b),Y+h),box=(a,b,h,l,w,v,c,id=13)=>cube(...P(a,b,h),l,w,v,id,c,angle),
  flat=(a0,b0,a1,b1,h,c)=>quad(P(a0,b0,h),P(a1,b0,h),P(a1,b1,h),P(a0,b1,h),13,c),
  wall=(a0,b0,a1,b1,h0,h1,c)=>quad(P(a0,b0,h0),P(a1,b1,h0),P(a1,b1,h1),P(a0,b0,h1),13,c),
  turned=(a,b,rows,c,id=matte,n=12)=>smoothRows(rows.map(([h,r])=>Array.from({length:n},(_,j)=>P(a+r*Math.cos(j*2*PI/n),b+r*Math.sin(j*2*PI/n),h))),c,id);
 const white=[.86,.86,.84],metal=[.60,.62,.64],steel=[.32,.33,.35],black=[.05,.055,.06],yellow=[.90,.60,.07],orange=[.86,.24,.07],wood=[.80,.62,.40],conc=[.50,.50,.49],glow=[2.1,1.95,1.6],grey=[.42,.43,.44];
 // Points at equal steps along the ellipse, for the glass, its joints and the columns.
 const N=272,ring=[];
 {const M=2880,run=[0];let p=[tsA,0];
  for(let i=1;i<=M;i++){const t=i*2*PI/M,q=[tsA*Math.cos(t),tsB*Math.sin(t)];run.push(run[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]));p=q}
  for(let k=0,i=0;k<N;k++){const s=run[M]*k/N;while(run[i+1]<s)i++;const t=(i+(s-run[i])/(run[i+1]-run[i]))*2*PI/M,l=Math.hypot(tsB*Math.cos(t),tsA*Math.sin(t));ring.push([tsA*Math.cos(t),tsB*Math.sin(t),tsB*Math.cos(t)/l,tsA*Math.sin(t)/l])}}
 // Each wave of the glass spans two panes.
 const skin=(o,h,wave=.17)=>ring.map(([a,b,u,v],k)=>{const d=o+wave*Math.cos(k*PI/4);return P(a+u*d,b+v*d,h)});
 const inDoor=k=>{const a=ring[k%N][0];return a> -3.75&&a<3.6};
 const solid=batch;batch=new Strip();
 smoothRows([skin(0,.34),skin(0,3.42)],[.80,.86,.88],(k,i)=>inDoor(i)||inDoor(i+1)?0:tsPane);
 smoothRows([skin(0,3.42),skin(0,tsTop-.12)],[.80,.86,.88],tsPane);
 const glazing=batch;batch=solid;
 for(let k=2;k<N;k+=4){
  const [a,b,u,v]=ring[k],w=.021,q=(s,h,d)=>P(a+u*d-v*s,b+v*d+u*s,h),low=inDoor(k)?3.42:.34;
  quad(q(-w,low,.012),q(w,low,.012),q(w,tsTop-.1,.012),q(-w,tsTop-.1,.012),13,black)
 }
 // Roof edge and curb follow the same wave.
 const lip=(rows,c,skip)=>smoothRows(rows.map(([o,h])=>skin(o,h)),c,skip?(k,i)=>inDoor(i)||inDoor(i+1)?0:matte:matte);
 lip([[-.5,tsTop-.14],[.1,tsTop-.14],[.17,tsTop-.08],[.17,tsTop+.14],[.08,tsTop+.2],[-.5,tsTop+.2]],metal);
 lip([[-.4,.33],[.12,.35],[.2,.3],[.2,.12],[.05,.02],[-.12,0],[-.12,-.7]],[.66,.66,.65],true);
 const oval=(k,h,c)=>{for(let i=0;i<N;i+=4){const j=(i+4)%N,s=1-k/tsB;quad(P(ring[i][0]*s,ring[i][1]*s,h),P(ring[j][0]*s,ring[j][1]*s,h),P(0,ring[j][1]*s*.1,h),P(0,ring[i][1]*s*.1,h),13,c)}};
 oval(.3,tsTop+.18,[.74,.74,.72]);oval(.34,tsTop-.16,white);
 // Skylight over the breakout ring, and a low plant screen.
 turned(8.1,0,[[tsTop+.18,1.7],[tsTop+.55,1.7],[tsTop+.6,1.55],[tsTop+.62,0]],[.55,.68,.74],gloss,24);
 for(let i=-3;i<=2;i++)for(const s of [-1,1])box(-9+i*2.1,s*1.5,tsTop+.3,1.9,1.1,.05,[.07,.10,.17]);
 // Columns stand just inside the glass.
 for(let k=0;k<N;k+=N/34){const [a,b]=ring[Math.floor(k)];if(a> -4.2&&a<4)continue;turned(a*.945,b*.90,[[0,.085],[tsTop-.16,.085]],white)}
 // Polished concrete floor with saw cuts, and a white ledge under the studio glass.
 oval(.1,.03,conc);
 for(let a=-20;a<=20;a+=2.4){const b=.9*tsB*Math.sqrt(1-(a/tsA)**2);flat(a,-b,a+.015,b,.034,shade(conc,.72))}
 for(const b of [-6,-3.6,-1.2,1.2,3.6,6]){const a=.93*tsA*Math.sqrt(1-(b/tsB)**2);flat(-a,b,a,b+.015,.034,shade(conc,.72))}
 const ledge=ring.map((r,i)=>[...r,i]).filter(r=>r[0]< -6.6).sort((p,q)=>p[4]-q[4]);
 const run=(f,h,k)=>ledge.map(([a,b,u,v])=>P(a-u*k,b-v*k,h));
 smoothRows([run(0,.02,1.15),run(0,.42,1.15),run(0,.45,1.1),ledge.map(([a,b,u,v,i])=>{const o=.17*Math.cos(i*PI/4)-.03;return P(a+u*o,b+v*o,.45)})],white,matte,false);
 // Yellow curtains: drawn along the core on both floors, gathered beside the studio columns.
 const curtain=(from,to,h0,h1,c)=>{const l=[];for(let i=from;i<=to;i+=.5){const p=ring[Math.floor(i)%N],q=ring[(Math.floor(i)+1)%N],f=i%1,o=.42+.055*Math.sin(i*4.3);l.push([p[0]+(q[0]-p[0])*f-p[2]*o,p[1]+(q[1]-p[1])*f-p[3]*o])}
  smoothRows([h0,h1].map(h=>l.map(([a,b])=>P(a,b,h))),c,matte,false)};
 const at=(a,s)=>{let best=0,d=9e9;ring.forEach((r,i)=>{const e=Math.abs(r[0]-a)+(r[1]*s<0?99:0);if(e<d){d=e;best=i}});return best};
 for(const s of [-1,1])for(const [a0,a1,h] of [[3.9,15.6,.3],[-3.6,3.6,4.2],[-6.8,-3.9,.3]]){let i=at(a0,s),j=at(a1,s);if(i>j)[i,j]=[j,i];curtain(i,j,h,tsTop-.16,yellow)}
 for(let k=0;k<N;k+=8)if(ring[k][0]< -8)curtain(k,k+1.5,.5,tsTop-.16,yellow);
 // Dark metal portals through both sides, with sliding doors standing open.
 for(const s of [-1,1]){
  const out=9.32,plate=[.13,.135,.145];
  for(const a of [-3.7,3.56])wall(a,s*3.9,a,s*out,0,3.42,plate);
  for(const [a,b] of [[-3.7,0],[3.34,3.56]])wall(a,s*out,b,s*out,0,3.42,plate);
  wall(0,s*out,3.34,s*out,2.62,3.42,plate);flat(-3.7,s*8.2,3.56,s*out,3.42,plate);flat(-3.7,s*3.9,3.56,s*out,3.38,white);
  for(const a of [.03,3.31])wall(a,s*4,a,s*out,0,2.62,[.52,.53,.54]);
  // The mat lies on the concrete floor, so it needs its own height.
  flat(0,s*4,3.34,s*out+s*.1,.05,[.23,.235,.24]);wall(0,s*(out+.1),3.34,s*(out+.1),-.02,.05,[.23,.235,.24]);
  for(const b of [7.35,4.35]){
   box(1.67,s*b,2.62,3.3,.12,.12,plate);
   for(const e of [-1,1]){const a=1.67+e*1.42;box(a,s*b,.04,.05,.06,2.58,steel);box(a+e*.2,s*b,.04,.05,.05,2.58,steel);
    box(1.67+e*.62*2.3,s*b,1.02,.03,.12,.3,metal)}
  }
  for(const b of [5.3,6.6,8.3])box(1.67,s*b,3.33,.5,.12,.04,glow)
 }
 // Rooms beside the studio: yellow fronts, glass doors and a wall screen.
 for(const s of [-1,1]){
  const q=[[-6.2,7.25],[-4.4,3.75],[0,3.95]];
  wall(q[0][0],s*q[0][1],q[1][0],s*q[1][1],0,tsUp,yellow);wall(q[1][0],s*q[1][1],q[2][0],s*q[2][1],0,tsUp,white);
  const F=(t,h,o=.03)=>{const [a,b]=q[0],[c,d]=q[1];return P(a+(c-a)*t-o*.9,s*(b+(d-b)*t)-s*o*.4,h)};
  const plate=(t,u,h,k,c,o)=>quad(F(t,h,o),F(u,h,o),F(u,k,o),F(t,k,o),13,c);
  plate(.12,.62,1.15,2.25,black,.05);plate(.135,.605,1.19,2.21,[.20,.32,.42],.07);
  plate(.70,.95,0,2.4,black,.03);plate(.72,.93,.06,2.34,[.42,.50,.52],.05);
  box(-2.2,s*3.86,0,.95,.05,2.4,black);box(-2.2,s*3.84,.06,.85,.05,2.3,[.42,.50,.52])
 }
 // Lounge behind the studio: two padded benches, stools and round tables.
 const stool=(a,b,c,r=.27)=>{turned(a,b,[[.03,r*.9],[.08,r],[.36,r],[.42,r*.92],[.43,0]],c)};
 const round=(a,b,r=.42,c=white)=>{turned(a,b,[[0,.24],[.03,.24],[.05,.035],[.66,.035]],steel,matte,8);turned(a,b,[[.66,r],[.7,r],[.701,0]],c,matte,16)};
 for(const s of [-1,1]){
  box(-1.95,s*2.62,.02,3.6,.6,.4,[.55,.56,.57]);box(-1.95,s*2.84,.42,3.6,.16,.5,yellow);
  round(-2.9,s*1.85,.36);round(-1.1,s*1.85,.36);stool(-2.2,s*1.45,orange);stool(-.5,s*1.4,yellow);stool(-3.3,s*1.2,[.5,.52,.54])
 }
 box(-3.85,0,.02,.12,2.3,1.9,white);box(-3.93,0,.7,.03,1.9,1,black);
 // Breakout ring: a curved bench around a lit well with a skylight above.
 const bench=(k0,k1,h0,h1,c)=>{const l=(k,h)=>Array.from({length:25},(_,i)=>{const t=(i/24-.5)*PI;return P(3.55+7.75*k*Math.cos(t),2.8*k*Math.sin(t),h)});smoothRows([l(k0,h0),l(k0,h1),l(k1,h1),l(k1,h0)],c,matte,false)};
 bench(.84,.99,.02,.42,[.58,.59,.60]);bench(.965,1,.42,.95,yellow);
 turned(8.1,0,[[.02,1.25],[.52,1.25],[.56,1.2],[.56,1.02],[.3,1]],white,matte,28);turned(8.1,0,[[.34,1.02],[.341,0]],[.60,.72,.78],gloss,24);
 for(const [a,b] of [[4.6,1.15],[4.7,-1.1],[6.1,1.25],[6.1,-1.25]]){round(a,b,.36);stool(a+.55,b*.55,orange);stool(a-.5,b*.75,yellow);blocks.push([a,b,.5,.5])}
 // Core walls, reception desk and the stair behind it.
 const edge=a=>4.1-Math.max(0,a-3.8)*.21;
 for(const s of [-1,1]){
  const gap=s<0?[6.2,11.4]:[0,0];
  for(let a=3.56;a<15.7;a+=1.02){const b=Math.min(15.8,a+1.02),m=(a+b)/2,desk=m>gap[0]&&m<gap[1];
   if(!desk)wall(a,s*edge(a),b,s*edge(b),0,tsUp,s<0&&m<6.2?yellow:white);
   else{wall(a,s*edge(a),b,s*edge(b),0,1.05,wood);wall(a,s*(edge(a)+2.6),b,s*(edge(b)+2.6),0,tsUp,yellow);quad(P(a,s*(edge(a)-.05),1.06),P(b,s*(edge(b)-.05),1.06),P(b,s*(edge(b)+.7),1.06),P(a,s*(edge(a)+.7),1.06),13,white);wall(a,s*edge(a),b,s*edge(b),2.75,tsUp,white)}}
 }
 for(const a of [6.2,11.4])wall(a,-edge(a),a,-edge(a)-2.6,0,tsUp,white);
 for(const [a,w] of [[7.4,.6],[9.4,.6]]){box(a,-edge(a)-.42,1.07,.5,.06,.36,black);box(a,-edge(a)-.42,1.07,.06,.06,.1,steel)}
 for(const a of [5,8.2,12.4]){const b=edge(a);box(a,b-.02,0,1,.05,2.35,[.42,.43,.45]);box(a+.36,b-.06,1,.12,.03,.03,metal)}
 // Conference room behind glass at the north end.
 for(const s of [-1,1]){wall(15.8,s*.76,15.8,s*5.6,0,.12,black);wall(15.8,s*.76,15.8,s*5.6,2.5,tsUp,white);for(let b=.78;b<5.4;b+=1.15)box(15.8,s*b,0,.06,.05,2.5,black);box(15.8+.34,s*.72,.05,.68,.04,2.4,steel)}
 wall(15.8,-.76,15.8,.76,2.5,tsUp,white);
 box(18.55,0,.70,1.35,5,.05,white);for(const b of [-1.7,1.7])box(18.55,b,.02,.7,.12,.68,steel);blocks.push([18.55,0,1.4,5.1]);
 const chair=(a,b,t,c,wheels=true)=>{
  const Q=(x,y,h)=>P(a+x*Math.cos(t)-y*Math.sin(t),b+x*Math.sin(t)+y*Math.cos(t),h),bend=(f,n=9)=>Array.from({length:n},(_,i)=>f(i/(n-1)*2-1));
  // A moulded shell: the seat turns up into a curved back. x points away from the table.
  smoothRows([[-.23,.45,.2],[-.1,.43,.23],[.1,.43,.24],[.2,.47,.24],[.245,.6,.235],[.27,.86,.2]].map(([x,h,w],k)=>bend(s=>Q(x-(k>2?.07*s*s:0),s*w,h+(k<4?.035*s*s:0)))),c,matte,false);
  if(wheels){smoothRows([[.06,.022],[.43,.022]].map(([h,r])=>Array.from({length:6},(_,j)=>Q(r*Math.cos(j*PI/3),r*Math.sin(j*PI/3),h))),metal);for(let k=0;k<5;k++){const u=k*2*PI/5,p=(d,e,h)=>Q(d*Math.cos(u)-e*Math.sin(u),d*Math.sin(u)+e*Math.cos(u),h);quad(p(0,-.02,.1),p(.27,-.015,.07),p(.27,.015,.07),p(0,.02,.1),13,metal)}}
  else for(const [x,y] of [[-.19,-.19],[-.19,.19],[.2,-.19],[.2,.19]])quad(Q(x*1.15-.014,y*1.15,0),Q(x*1.15+.014,y*1.15,0),Q(x+.014,y,.44),Q(x-.014,y,.44),13,wood)
 };
 const seat=(a,b,t,job)=>{const p=P(a,b,0);p[1]=Y;castAt(p,P(a-Math.cos(t),b-Math.sin(t),0),job,{sit:.46,table:.72,reach:46})};
 for(let k=-2;k<=2;k++)for(const s of [-1,1]){chair(18.55+s*.98,k*.95,s>0?0:PI,black);if((k*3+s+9)%4===0)seat(18.55+s*.95,k*.95,s>0?0:PI,'talk')}
 // Studio: rolling tables with mixed chairs, whiteboards, and armchairs along the ledge.
 const jobs=['type','write','talk','type','read','sip'];let n=0;
 for(const [a,b,t,l] of [[-18.2,.35,.05,1.35],[-17.1,-2,-.1,1.35],[-14.1,-1.4,.15,1.35],[-12.7,1.35,0,1.4],[-11.1,-3.6,.1,1.4],[-7.7,-4,0,1.4],[-15.2,2.7,.45,1.4],[-9.3,3.65,0,2.6],[-8.6,-1,0,1.7]]){
  const c=Math.cos(t),s=Math.sin(t),q=(x,y)=>[a+x*c-y*s,b+x*s+y*c],W=.72;
  const top=(h,k)=>[[-l/2,-W/2],[l/2,-W/2],[l/2,W/2],[-l/2,W/2]].map(([x,y])=>P(...q(x,y),h));
  const hi=top(.74),lo=top(.705);quad(...hi,13,wood);quad(...lo,13,shade(wood,.6));for(let i=0;i<4;i++)quad(lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i],13,shade(wood,.8));
  for(const x of [-l*.36,l*.36]){const [u,v]=q(x,0);turned(u,v,[[.08,.03],[.7,.03]],metal,matte,6);const e=[q(x,-.3),q(x,.3)];quad(P(e[0][0]-.03,e[0][1],.07),P(e[0][0]+.03,e[0][1],.07),P(e[1][0]+.03,e[1][1],.07),P(e[1][0]-.03,e[1][1],.07),13,metal)}
  blocks.push([a,b,l+.05,W+.2]);
  const m=Math.round(l/.68);
  for(let i=0;i<m;i++)for(const y of [-1,1]){const [u,v]=q(((i+.5)/m-.5)*l,y*.66),r=t+y*PI/2;chair(u,v,r,[orange,wood,yellow][n%3]);if(n%5<2)seat(u,v,r,jobs[n%6]);n++}
 }
 for(const [a,b,t] of [[-6.9,1.9,0],[-13.2,-3.2,.9],[-16.6,2.1,1.1],[-10.2,1.9,PI/2]]){
  const c=Math.cos(t)*.75,s=Math.sin(t)*.75;wall(a-c,b-s,a+c,b+s,.55,1.85,[1.12,1.12,1.12]);for(const e of [-1,1]){box(a+e*c,b+e*s,.02,.05,.05,1.86,metal);box(a+e*c,b+e*s,.03,.4,.4,.03,metal)}
  for(let j=0;j<5;j++){const u=-.55+j*.17;wall(a+c*u,b+s*u-.012,a+c*(u+.5),b+s*(u+.5)-.012,1.6-j*.16,1.615-j*.16,[[.1,.3,.7],[.8,.2,.1],[.15,.15,.15]][j%3])}
  blocks.push([a,b,Math.abs(c)*2+.1,Math.abs(s)*2+.1])
 }
 for(let k=0;k<N;k++){
  const [a,b,u,v]=ring[k];if(a> -7.6||k%4!==0||Math.floor(k/4)%2)continue;
  const x=a-u*1.62,y=b-v*1.62,t=Math.atan2(v,u);
  if(Math.floor(k/8)%3===1)round(x,y,.32);else{chair(x,y,t,yellow,false);if(Math.floor(k/8)%6===2)seat(x,y,t,'phone')}
 }
 // Upper floor: a white slab with a sweeping edge over the studio.
 const front=b=>-7.2-3.1*Math.min(1.4,(b/6.6)**2),lim=a=>tsB*.93*Math.sqrt(Math.max(0,1-(a/(tsA*.965))**2));
 const cut=[];for(let i=0;i<=24;i++){const b=(i/12-1)*7.55;cut.push([front(b),b])}
 smoothRows([[.25,tsUp],[-.02,tsUp],[-.06,tsUp+.06],[-.06,tsUp+.56],[0,tsUp+.62],[.25,tsUp+.62]].map(([o,h])=>cut.map(([a,b])=>P(a+o,b,h))),white,matte,false);
 for(let i=0;i<24;i++)for(const [h,c] of [[tsUp,white],[tsUp+.62,shade(conc,1.05)]]){const [a,b]=cut[i],[d,e]=cut[i+1];quad(P(a,b,h),P(d,e,h),P(0,e,h),P(0,b,h),13,c)}
 for(let a=0;a<21;a+=1.5){const e=Math.min(21.4,a+1.5);for(const [h,c] of [[tsUp,white],[tsUp+.62,shade(conc,1.05)]])for(const s of [-1,1]){
  const inner=x=>{const r=1.3**2-(x-8.1)**2;return r>0?Math.sqrt(r):0};const cuts=a>5.9&&a<9.1?8:2;for(let k=0;k<cuts;k++){const x=a+(e-a)*k/cuts,y=a+(e-a)*(k+1)/cuts;quad(P(x,s*inner(x),h),P(y,s*inner(y),h),P(y,s*lim(y),h),P(x,s*lim(x),h),13,c)}}}
 turned(8.1,0,[[tsUp,1.32],[tsUp+.62,1.32]],white,matte,24);
 batch=glazing;smoothRows([tsUp+.62,tsUp+1.66].map(h=>cut.map(([a,b])=>P(a+.12,b,h))),[.8,.86,.88],tsPane,false);
 tsaiPanes=tsai.panes=mesh(glazing.view());batch=solid;
 smoothRows([[-.03,tsUp+1.66],[.03,tsUp+1.7],[.03,tsUp+1.66]].map(([o,h])=>cut.map(([a,b])=>P(a+.12+o,b,h))),metal,matte,false);
 for(const s of [-1,1]){round(-5,s*2.4,.4);chair(-5.7,s*2.4,PI,orange)}
 for(const s of [-1,1])wall(-2.5,s*2.6,14,s*2,tsUp+.62,tsTop-.16,s<0?yellow:white);wall(-2.5,-2.6,-2.5,2.6,tsUp+.62,tsTop-.16,white);
 // Downlights in both ceilings.
 for(let a=-18;a<=19;a+=3.1)for(let b=-6.2;b<=6.3;b+=3.1){if(tsRing(a,b,1.6)>1)continue;const under=a>front(b)+.5;if(under&&Math.hypot(a-8.1,b)<1.7)continue;for(const h of under?[tsUp-.012,tsTop-.172]:[tsTop-.172])quad(P(a-.1,b-.1,h),P(a+.1,b-.1,h),P(a+.1,b+.1,h),P(a-.1,b+.1,h),13,glow)}
 // Terrace: long pavers in three greys, a bank of grass, a parapet over the lower yard.
 const tones=[[.66,.63,.60],[.60,.575,.555],[.70,.655,.62]],top=(a,b)=>P(a,b,0);
 for(let i=0;i<40;i++)for(let j=0;j<27;j++){
  const a=-27+i*1.185,b=-12.95+j*.968,e=a+1.185,f=b+.968,m=(a+e)/2,k=(b+f)/2;
  if(a< -27.01||e>20.5||k>11.1&&(m> -22.2)||tsRing(m,k,.7)<1&&!(Math.abs(k)>8.4)||m> -16.6&&k< -12.6)continue;
  quad(P(a+.012,b+.012,-.004),P(e-.012,b+.012,-.004),P(e-.012,Math.min(f,a> -22?11.1:13.8)-.012,-.004),P(a+.012,Math.min(f,a> -22?11.1:13.8)-.012,-.004),13,shade(tones[(i*7+j*5+(i*j)%4)%3],.93+.03*((i*3+j)%5)))
 }
 flat(-27,-12.95,-22,13.8,-.02,[.36,.35,.34]);flat(-22,-12.95,20.5,11.1,-.02,[.36,.35,.34]);
 const soil=(a,b)=>{const [x,z]=tsXZ(a,b);return [x,(tsLevel(x,z)??bareGround(x,z)-.03)+.015,z]};
 const turf=(a0,b0,a1,b1)=>{const q=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(([a,b])=>soil(a,b));for(const i of [0,1,2,0,2,3])vertex(q[i],.5+q[i][0]/N0,.5+q[i][2]/N0,-1,[1,1,1])},N0=tsSpan;
 for(let a=-33.5;a< -27.01;a+=1.083)for(let b=-19.4;b<20;b+=1.1)turf(a,b,Math.min(-27,a+1.083),b+1.1);
 for(let a=-27;a< -16.5;a+=1.05)for(let b=-19.45;b< -13;b+=1.083)turf(a,b,a+1.05,b+1.083);
 for(let a=-27;a< -22.1;a+=1)for(let b=13.8;b<20;b+=1.1)turf(a,b,a+1,b+1.1);
 for(let a=2.96;a<6.8;a+=.985)for(let b=11.1;b<14.2;b+=.8)turf(a,b,a+.985,b+.8);
 const concrete=[.70,.685,.655];
 wall(-22,11.12,.6,11.12,-2.6,.02,concrete);wall(-22,11.12,-22,11.4,-2.6,.02,concrete);wall(20.5,-12,20.5,11.1,-.7,0,concrete);
 box(-10.8,11.1,0,21.8,.3,1.02,concrete);box(-10.8,11.1,1.02,21.9,.4,.07,shade(concrete,1.12));
 wall(6.9,11.1,20.5,11.1,-.9,0,concrete);
 // Planting beds with a stone rim on the north side, and café tables on the terrace.
 for(const s of [-1,1]){
  const bed=t=>[11+8.6*t,s*(11-(s>0?.2:0)-2.6*Math.sin(PI*Math.min(1,t*.62+.38)))],n=12;
  for(let i=0;i<n;i++){const [a,b]=bed(i/n),[c,d]=bed((i+1)/n),e=s*10.9;if(tsRing(a,b,-.9)<1||tsRing(c,d,-.9)<1)continue;
   quad(P(a,b,.38),P(c,d,.38),P(c,e,.38),P(a,e,.38),13,[.20,.17,.12]);wall(a,b,c,d,0,.45,concrete);quad(P(a,b,.45),P(c,d,.45),P(c,d+s*.28,.45),P(a,b+s*.28,.45),13,shade(concrete,1.1));
   for(let k=0;k<3;k++){const u=a+(k*.37%1)*.7,v=b+(e-b)*(.3+.25*k),r=.28+.1*((i+k)%3);turned(u,v,[[.3,r*.5],[.5,r],[.75,r*.95],[.95,r*.5],[1.02,0]],[[.20,.33,.12],[.30,.40,.16],[.42,.36,.15]][(i+k)%3],matte,7)}
   blocks.push([(a+c)/2,(b+e)/2,Math.abs(c-a),Math.abs(e-b)])}
 }
 for(const [a,b] of [[-25,-8],[-24.6,-3],[-25.2,3.6],[-24.8,8.4],[-20.5,9.2],[-21,-9.6]]){round(a,b,.45,metal);for(let k=0;k<3;k++){const t=k*2.09+a;chair(a+.8*Math.cos(t),b+.8*Math.sin(t),t,[.16,.17,.18],false)}tsai.tables=(tsai.tables||[]).concat([[a,b]])}
 return true
}
