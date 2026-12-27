// The way into Sterling. Behind each carved street door is a bay of a small vaulted
// lobby, then a glazed oak door into the nave. The guard's desk stands between the two
// ways in, a few steps past the glass. Positions are [right, deep] from the front wall.
const entryDoor=2.24,entryWall=[3.2,3.62],entryLeaf=3.3,entryHalf=1.5,entryTop=5.84;
const entryMiddle=[1.05,2.5]; // the arch that joins the two bays of the lobby
const guardDesk=[0,5.9],guardSpot=[0,5.45],guardRing=[.85,1.35];
function entrySolid(u,d){
 const a=Math.abs(u);
 if(d<entryWall[1]+.08){
  if(a<4.56&&a>4.0)return true;
  if(a<.27&&(d<entryMiddle[0]||d>entryMiddle[1]))return true;
  if(d>entryWall[0]-.08&&a<4.56&&Math.abs(a-entryDoor)>1.27)return true;
  return false
 }
 // The desk is closed at the back by the guard's stool.
 if(Math.hypot(u-guardDesk[0],d-guardDesk[1])<guardRing[1]+.08&&d<guardDesk[1]+.62)return true;
 if(a>3.62&&a<3.9&&d<4.95)return true;
 return u>4.4&&u<5.5&&d>4.1&&d<5.05
}
// A door arch as a line of [t,h] around center c, each order k wider than the opening.
function entryArch(c,half,foot,spring,rise,k=0){
 const line=[[c-half-k,foot]];
 for(let i=0;i<=14;i++){const t=i/7-1;line.push([c+t*(half+k),spring+(rise+k)*(1-Math.abs(t)**2.3)])}
 return [...line,[c+half+k,foot]]
}
// A wall with arched openings: plain stone between them, short courses above.
function entryFace(Q,l,r,top,arches,z=0,tone=crossTone(Q)){
 let x=l;
 for(const line of arches){
  if(line[0][0]>x)crossWall(Q,[[x,-.05],[line[0][0],-.05],[line[0][0],top],[x,top]],z,tone);
  for(let i=2;i<line.length-1;i++)crossWall(Q,[line[i-1],line[i],[line[i][0],top],[line[i-1][0],top]],z,tone);
  x=line.at(-1)[0]
 }
 if(r>x)crossWall(Q,[[x,-.05],[r,-.05],[r,top],[x,top]],z,tone)
}
function entryReveal(Q,line,z0,z1,color){
 for(let i=1;i<line.length;i++)quad(Q(...line[i-1],z0),Q(...line[i],z0),Q(...line[i],z1),Q(...line[i-1],z1),13,shade(color,i===1||i===line.length-1?.86:.7))
}
function entryLobby(P,box){
 const [near,far]=entryWall,pale=nfPale,light=nfLight,tan=nfTan,wood=[.23,.125,.07],top=entryTop;
 const nave=(t,h,z)=>P(t,far+z,h),back=(t,h,z)=>P(t,near-z,h),front=(t,h,z)=>P(t,.36+z,h);
 const inner=k=>[-1,1].map(s=>entryArch(s*entryDoor,entryHalf,-.05,2.66,.78,k)),outer=[-1,1].map(s=>entryArch(s*entryDoor,1.72,-.05,3.3,.5));
 // Banded stone toward the nave, with a carved hood over each way in.
 entryFace(nave,-4.45,4.45,top,inner(0),0,.98);entryFace(back,-4.1,4.1,5.2,inner(0));entryFace(front,-4.1,4.1,5.2,outer);
 for(const line of outer)entryReveal(front,line,0,-.3,light);
 for(const line of inner(0))entryReveal(nave,line,0,near-far,light);
 for(const [k,w,z,c] of [[.08,.15,.05,light],[.23,.14,.11,tan],[.37,.13,.17,pale]])for(const line of inner(k))nfBar(nave,line,w,z,z,c);
 for(const line of inner(.23))for(let i=2;i<line.length-2;i++){
  const [t,h]=[(line[i][0]+line[i+1][0])/2,(line[i][1]+line[i+1][1])/2];
  crossPrism(nave,[[t-.055,h-.05],[t+.055,h-.05],[t+.075,h+.03],[t,h+.075],[t-.075,h+.03]],.1,.17,i%2?pale:light,false)
 }
 for(const s of [-1,1])for(const e of [-1,1]){
  const t=s*entryDoor+e*(entryHalf+.23);
  smlTurned(P,t,far+.09,8,[[.02,.24],[.2,.24,tan],[.28,.17,light],[2.5,.17,light],[2.58,.25,pale],[2.78,.27,pale],[2.8,.05,pale]])
 }
 // A row of sunk trefoils and a coping close the wall below the great window.
 for(let i=0;i<13;i++){
  const t=-4.02+i*.67;
  crossPrism(nave,[[t-.27,4.92],[t+.27,4.92],[t+.27,5.5],[t-.27,5.5]],.01,.02,shade(tan,.72),false);
  nfBar(nave,[[t-.28,4.9],[t-.28,5.32],[t-.12,5.45],[t,5.55],[t+.12,5.45],[t+.28,5.32],[t+.28,4.9]],.07,.08,.08,pale)
 }
 for(const [h,v,z,c] of [[4.72,.13,.12,light],[5.6,.24,.16,pale]])crossPrism(nave,[[-4.52,h],[4.52,h],[4.52,h+v],[-4.52,h+v]],-.02,z,c);
 box(0,far/2,top-.02,8.95,far,.06,shade(tan,.8));
 for(const s of [-1,1]){
  const c=s*entryDoor,side=(t,h,z)=>P(s*(4.45+z),t,h),within=(t,h,z)=>P(s*(4.1-z),t,h),mid=(t,h,z)=>P(s*(.17+z),t,h);
  crossWall(side,[[0,-.05],[far,-.05],[far,top],[0,top]],0);
  crossWall(within,[[.3,-.05],[near,-.05],[near,5.2],[.3,5.2]],0);
  // Between the two bays, an arch wide enough to walk through.
  const [m0,m1]=entryMiddle,arch=entryArch((m0+m1)/2,(m1-m0)/2,-.05,2.2,.5);
  entryFace(mid,.3,near,5.2,[arch]);if(s>0)entryReveal(mid,arch,0,-.34,light);
  // Oak frame and head around the glazed leaves.
  const oak=(t,h,z)=>P(t,entryLeaf+z,h);
  for(const e of [-1,1])crossPrism(oak,[[c+e*1.33,0],[c+e*1.5,0],[c+e*1.5,2.8],[c+e*1.33,2.8]],-.09,.09,wood);
  crossPrism(oak,[[c-1.5,2.74],[c+1.5,2.74],[c+1.5,2.88],[c-1.5,2.88]],-.1,.1,shade(wood,1.2));
  const head=inner(0)[s<0?0:1];
  for(let i=2;i<head.length-1;i++)for(const z of [-.05,.05])if(Math.max(head[i-1][1],head[i][1])>2.88){
   const [a,b]=[head[i-1],head[i]];quad(oak(a[0],2.86,z),oak(b[0],2.86,z),oak(b[0],Math.max(2.86,b[1]),z),oak(a[0],Math.max(2.86,a[1]),z),13,shade(wood,i%2?.95:1.08))
  }
  // Ribbed vault over each bay, on carved corbels, with a boss in the middle.
  const u0=.17,u1=4.1,d0=.36,rise=t=>2.62+2.45*Math.max(0,1-Math.abs(t)**2.1)**.55;
  const at=(a,b,h)=>P(s*((u0+u1)/2+a*(u1-u0)/2),(d0+near)/2+b*(near-d0)/2,h),n=10;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
   const q=(i,j)=>{const a=i*2/n-1,b=j*2/n-1;return at(a,b,Math.max(rise(a),rise(b)))};
   const a=Math.abs((i+.5)*2/n-1),b=Math.abs((j+.5)*2/n-1);
   quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),13,shade(light,(a<b?.8:.9)+.05*((i+j)%2)))
  }
  for(const e of [-1,1])for(let i=0;i<16;i++){
   const a=i/8-1,b=(i+1)/8-1;beamBetween(at(a,a*e,rise(a)-.03),at(b,b*e,rise(b)-.03),.13,shade(pale,.96))
  }
  const [mu,md]=[s*(u0+u1)/2,(d0+near)/2];
  smlTurned(P,mu,md,10,[[4.78,.03],[4.82,.17,tan],[4.9,.27,pale],[5.0,.24,light],[5.06,.1,light]]);
  for(const u of [u0+.1,u1-.1])for(const d of [d0+.1,near-.1])smlTurned(P,s*u,d,8,[[2.2,.02],[2.3,.1,tan],[2.42,.12,light],[2.5,.2,pale],[2.66,.21,pale],[2.68,.02,pale]]);
  // Iron grille over the heater, with a trefoil above, on the outer wall.
  crossPrism(within,[[.95,.4],[2.55,.4],[2.55,1.75],[.95,1.75]],.005,.02,[.05,.05,.052],false);
  for(let i=0;i<=8;i++)crossPrism(within,[[.95+i*.2-.012,.4],[.95+i*.2+.012,.4],[.95+i*.2+.012,1.75],[.95+i*.2-.012,1.75]],.02,.035,[.13,.13,.135],false);
  for(let i=0;i<=6;i++)crossPrism(within,[[.95,.42+i*.215],[2.55,.42+i*.215],[2.55,.444+i*.215],[.95,.444+i*.215]],.02,.035,[.13,.13,.135],false);
  nfBar(within,[[.9,.35],[.9,1.8],[2.6,1.8],[2.6,.35],[.9,.35]],.1,.05,.05,pale);
  for(const [x,h] of [[1.64,2.04],[1.86,2.04],[1.75,2.22]])smlRound(within,x,h,.11,.03,shade(tan,.7));
  // Floor mats, inside the lobby and beyond the glass.
  box(c,1.75,.045,2.5,2.3,.012,[.2,.22,.26]);box(c,4.75,.045,1.75,2.1,.012,[.12,.125,.135]);
  // Low oak gate beside the way in, and a card reader on a slim post.
  box(s*3.76,4.28,.03,.1,1.3,.92,wood);box(s*3.76,4.28,.95,.16,1.36,.05,crossRim);
  for(const d of [3.95,4.6])box(s*3.695,d,.2,.03,.48,.62,crossOak);
  box(s*3.76,4.88,.03,.07,.07,1.12,crossBlack);box(s*3.72,4.88,1.12,.16,.13,.2,crossBlack);box(s*3.635,4.88,1.16,.01,.09,.11,[.35,.72,1.05])
 }
 // Book return: a low cabinet with a slanted top and a notice.
 {
  const T=(t,h,z)=>P(4.95+z,4.58+t,h);
  crossPrism((z,h,t)=>T(t,h,z),[[-.45,.03],[.45,.03],[.45,1.18],[-.45,.98]],-.38,.38,crossOak);
  crossPrism((z,h,t)=>T(t,h,z),[[-.5,.97],[.48,1.19],[.48,1.24],[-.5,1.02]],-.42,.42,crossRim);
  crossPrism(T,[[-.27,.62],[.27,.62],[.27,.76],[-.27,.76]],-.47,-.45,crossBlack);
  crossPrism(T,[[-.28,1.07],[.28,1.07],[.28,1.22],[-.28,1.22]],-.34,-.32,pale);
  for(const [a,b] of [[-.2,-.03],[.03,.2]])crossPrism(T,[[a,1.12],[b,1.12],[b,1.17],[a,1.17]],-.345,-.34,crossBlack,false)
 }
 entryGuard(P)
}
function smlRound(Q,x,h,r,z,color){
 const p=i=>Q(x+r*Math.cos(i*PI/5),h+r*Math.sin(i*PI/5),z);
 for(let i=0;i<10;i+=2)quad(Q(x,h,z),p(i),p(i+1),p(i+2),13,color)
}
// A horseshoe desk of dark oak with a pale top, open at the back.
function entryGuard(P){
 const [x,z]=guardDesk,[r0,r1]=guardRing,n=14,a0=PI-.32,a1=2*PI+.32,W=(a,r,h)=>P(x+r*Math.cos(a),z+r*Math.sin(a),h);
 const angle=i=>a0+(a1-a0)*i/n,ring=(ra,ha,rb,hb,c)=>{for(let i=0;i<n;i++)quad(W(angle(i),ra,ha),W(angle(i+1),ra,ha),W(angle(i+1),rb,hb),W(angle(i),rb,hb),13,shade(c,.92+.1*Math.cos(angle(i)-1)))};
 const top=[.62,.44,.27],R=r1-.06;
 ring(R,.03,R,.14,crossDark);ring(R-.03,.14,R-.03,.98,crossOak);ring(R,.88,R,.98,crossRim);ring(R,.88,R-.03,.88,crossRim);
 ring(r1,.98,r1,1.05,crossRim);ring(r1,.98,R-.03,.98,crossDark);ring(r1,1.05,r0,1.05,top);ring(r0,1.05,r0,.98,crossRim);ring(r0,.98,r0+.04,.03,crossDark);
 for(const i of [0,n])quad(W(angle(i),r0,.03),W(angle(i),r1,.03),W(angle(i),r1,1.05),W(angle(i),r0,1.05),13,crossOak);
 // Panels with pointed heads around the front.
 for(let i=0;i<n;i++){
  const a=(angle(i)+angle(i+1))/2,flat=(t,h,o)=>{const c=Math.cos(a),s=Math.sin(a),k=(R-.03)*Math.cos((a1-a0)/n/2)+o;return P(x+k*c-t*s,z+k*s+t*c,h)};
  nfBar(flat,[[-.105,.24],[-.105,.66],[0,.8],[.105,.66],[.105,.24],[-.105,.24]],.026,.022,.03,crossRim)
 }
 // Two screens, a keyboard, papers and the visitors' book. The guard looks toward the doors.
 const at=(u,d,turn)=>(s,h,f)=>P(x+u+s*Math.cos(turn)-f*Math.sin(turn),z+d+s*Math.sin(turn)+f*Math.cos(turn),h);
 for(const [u,d,turn] of [[-.86,-.55,-.95],[.95,-.42,1.1]]){
  const T=at(u,d,turn);
  crossPrism(T,[[-.25,1.15],[.25,1.15],[.25,1.47],[-.25,1.47]],-.03,0,crossBlack);
  quad(T(-.23,1.17,.004),T(.23,1.17,.004),T(.23,1.45,.004),T(-.23,1.45,.004),13,[.5,.72,1.05]);
  crossPrism(T,[[-.03,1.05],[.03,1.05],[.03,1.2],[-.03,1.2]],-.05,-.03,crossBlack);crossPrism(T,[[-.11,1.05],[.11,1.05],[.11,1.065],[-.11,1.065]],-.11,.05,crossBlack)
 }
 crossBook(P,x+.42,z-1.0,1.06,.95,0,[.1,.16,.3]);
 {const T=at(-.36,-1.04,-.2);crossPrism(T,[[-.15,1.052],[.15,1.052],[.15,1.058],[-.15,1.058]],-.11,.11,[.93,.92,.88]);crossPrism(T,[[-.13,1.058],[.14,1.058],[.14,1.063],[-.13,1.063]],-.09,.12,[.99,.98,.95])}
 smlTurned(P,x+.05,z+.42,10,[[.03,.2],[.06,.2,crossBlack],[.08,.03,crossBlack],[.62,.03,[.5,.5,.52]],[.64,.19,crossBlack],[.72,.19,crossBlack],[.73,.01,crossBlack]]);
 const spot=P(guardSpot[0],guardSpot[1],.05);
 castAt(spot,P(0,38,.05),'guard',{when:()=>!smlTier&&!inBass&&!below,reach:46,table:1.02,woman:0,coat:[.07,.12,.24],look:guardLook})
}
