// The crossing of Sterling's nave and what opens from it: the two arms, the Hanke
// Gallery, the stair hall, the passage to the Poorvu Center, the main desk, and the
// casings of every door on the floor. Drawn from
// https://www.yalealumnimagazine.com/articles/3976/sterling-memorial-library-restored (panorama of the crossing),
// https://library.yale.edu/news/celebrating-new-hanke-exhibition-gallery-sterling-library (oak screen and cases),
// https://www.apicellabunton.com/?p=1210 (two entries, leaded glass ceiling, built-in and free cases),
// https://ask.library.yale.edu/faq/175032 (two self-checkout machines at the stack entrance).
// On a wall, Q(t,h,z) places a point: t along it, h up, z from its middle into the room.
const crossOak=[.27,.145,.08],crossDark=[.165,.09,.055],crossRim=[.36,.2,.11],crossBlack=[.075,.075,.08],crossPlaster=[.89,.865,.8],crossLit=[1.72,1.62,1.36];
const crossStoneMould=[[0,.1],[.07,.17],[.095,.17],[.12,.225],[.165,.24],[.18,.3],[.25,.3],[.27,.27],[.27,.12]];
const crossDeepMould=[[0,.1],[.025,.2],[.03,.29],[.1,.285],[.135,.325],[.18,.345],[.25,.345],[.27,.31],[.27,.12]]; // over oak paneling
const crossOakMould=[[0,.2],[.01,.24],[.03,.24],[.04,.29],[.125,.33],[.19,.33],[.215,.305],[.215,.12]];
// A molding swept along a line on a wall. The profile lists [distance to the left
// of the line, height off the wall]; corners are mitred.
function crossSweep(Q,line,profile,color){
 const unit=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l,(b[0]-a[0])/l]};
 const side=line.map((p,i)=>{
  const n=unit(line[Math.max(0,i-1)],line[i]||p),m=unit(p,line[i+1]||p),a=i?n:m,b=i<line.length-1?m:n,k=1+a[0]*b[0]+a[1]*b[1];
  return [(a[0]+b[0])/k,(a[1]+b[1])/k]
 }),at=(i,[k,z])=>Q(line[i][0]+side[i][0]*k,line[i][1]+side[i][1]*k,z);
 for(let j=1;j<profile.length;j++){
  const a=profile[j-1],b=profile[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]),tone=.74+.3*Math.abs(b[0]-a[0])/l-(b[1]<a[1]?.1:0);
  for(let i=1;i<line.length;i++)quad(at(i-1,a),at(i,a),at(i,b),at(i-1,b),13,shade(typeof color==='function'?color(i):color,tone))
 }
}
// A flat outline pulled from e0 to e1. T(x,h,e) places a point.
function crossPrism(T,outline,e0,e1,color,caps=true){
 const n=outline.length,mid=[0,1].map(k=>outline.reduce((s,p)=>s+p[k],0)/n);
 for(let i=0;i<n;i++){
  const a=outline[i],b=outline[(i+1)%n],up=(b[0]-a[0])/(Math.hypot(b[0]-a[0],b[1]-a[1])||1);
  quad(T(...a,e0),T(...b,e0),T(...b,e1),T(...a,e1),13,shade(color,.9+.12*Math.abs(up)));
  if(caps)for(const e of [e0,e1])quad(T(...a,e),T(...b,e),T(...mid,e),T(...mid,e),13,shade(color,.86))
 }
}
// Brightness of a wall by the way it faces, the same as for the walls made of boxes.
function crossTone(Q){
 const {ux,uz}=naveFrame,a=Q(0,0,0),b=Q(0,0,1),x=b[0]-a[0],z=b[2]-a[2],u=x*ux+z*uz,light=.815+.27*Math.max(0,ux*.84+uz*.54);
 return u>.5?.81:u<-.5?.63:x*uz-z*ux<0?light:.79*light
}
// Ashlar between corners [t,h]. Courses line up with the walls of the rooms.
function crossWall(Q,corners,z,tone=crossTone(Q),id=smlAshlar){
 for(const k of [0,1,2,2,3,0]){const [t,h]=corners[k];vertex(Q(t,h,z),t/4,(9.5-h)/4,id,shade(white,tone))}
}
// A four-centred arch with a soft point, from left foot to right foot.
const crossPoint=t=>.64*Math.sqrt(Math.max(0,1-Math.abs(t)**2.4))+.36*(1-Math.abs(t));
function crossArch(m,a,foot,spring,rise,n=12){
 const legs=[];for(let y=foot;y<spring-.2;y+=.46)legs.push(y);
 return [...legs.map(y=>[m-a,y]),...Array.from({length:n+1},(_,k)=>{const t=-Math.cos(Math.PI*k/n);return [m+a*t,spring+rise*crossPoint(t)]}),...legs.reverse().map(y=>[m+a,y])]
}
// Wall between an arch and a level line above it, and a strip beside each foot.
function crossSpandrel(Q,arch,top,z=.134,strip=0){
 for(let i=1;i<arch.length;i++){const [a,b]=[arch[i-1],arch[i]];if(b[0]-a[0]>.001)crossWall(Q,[a,b,[b[0],top],[a[0],top]],z)}
 if(strip)for(const [l,r] of [[arch[0][0]-strip,arch[0][0]],[arch.at(-1)[0],arch.at(-1)[0]+strip]])crossWall(Q,[[l,0],[r,0],[r,top],[l,top]],z)
}
const crossCourses=i=>[[.89,.83,.71],[.845,.755,.6],[.9,.845,.735],[.86,.785,.645]][i%4];
// Rooms with stone walls have molded stone doorways with a pointed head. All other
// rooms, and the leather doors, have oak. The free width and height stay the same.
// Beside a corner the molding is narrower, so that it stays in its own room.
function crossCasing(P,gap,h,paneled){
 const {vertical:v,line,l,r,i,j}=gap,w=r-l,m=(l+r)/2,has=(...a)=>a.includes(i)||a.includes(j);
 const Q=(t,y,z)=>v?P(line+z,t,y):P(t,line+z,y),face=s=>(t,y,z)=>Q(t,y,s*z);
 const stone=h>3&&has(0,10,11,23,25,26,27,28)&&!has(1,6,8,15,16,31)&&!(has(23)&&has(32));
 const rise=Math.min(1.25,w*.42),path=stone?crossArch(m,w/2-.06,.04,h-.05-rise,rise):[[l+.06,.04],[l+.06,h-.04],[r-.06,h-.04],[r-.06,.04]];
 const [p,q]=[i,j].map(k=>smlRooms[k]),e=v?2:1,room=Math.min(l-Math.max(p[e],q[e]),Math.min(p[e+2],q[e+2])-r),wide=Math.min(1,(room+.06)/.27);
 const beside=s=>[i,j].find(k=>((smlRooms[k][3-e]+smlRooms[k][5-e])/2-line)*s>0);
 const mould=s=>(!stone?crossOakMould:paneled(beside(s))?crossDeepMould:crossStoneMould).map(([k,z])=>[k*wide,z]),z=mould(1)[0][1];
 // The courtyard has its own arches on the outside.
 for(const s of [-1,1])if(beside(s)!==12){
  crossSweep(face(s),path,mould(s),stone?crossCourses:crossRim);
  if(stone)crossSpandrel(face(s),path,h+.02,.134,.06)
 }
 for(let k=1;k<path.length;k++)quad(Q(...path[k-1],-z),Q(...path[k],-z),Q(...path[k],z),Q(...path[k-1],z),13,shade(stone?crossCourses(k):crossRim,.72));
 const block=(t,y,a,b,e,c)=>crossPrism((x,q,o)=>Q(t+x,q,o),[[-a/2,y],[a/2,y],[a/2,y+b],[-a/2,y+b]],beside(-1)===12?-.08:-e,beside(1)===12?.08:e,c);
 for(const s of [-1,1])block(m+s*(w/2-.06+wide*(stone?.135:.11)),.04,wide*(stone?.27:.2),stone?.34:.27,stone?.37:.35,stone?nfTan:crossOak);
 if(stone)return;
 // A stepped cornice over the oak head.
 block(m,h+.165,w-.12+.56*wide,.05,.355,crossOak);block(m,h+.215,w-.12+.62*wide,.045,.39,crossRim)
}
// A band of small pierced arches with a crest, in oak.
function crossCrest(Q,from,to,base,h,z,color=crossOak){
 const w=to-from,n=Math.max(2,Math.round(w/.36)),p=w/n;
 quad(Q(from,base,z-.05),Q(to,base,z-.05),Q(to,base+h,z-.05),Q(from,base+h,z-.05),13,shade(crossDark,.6));
 for(const [y,v,g,c] of [[base-.1,.1,z+.05,crossRim],[base,.05,z+.02,color],[base+h-.06,.06,z+.02,color],[base+h,.09,z+.06,crossRim]]){
  quad(Q(from,y,g),Q(to,y,g),Q(to,y+v,g),Q(from,y+v,g),13,c);
  for(const [q,k] of [[y+v,1.12],[y,.6]])quad(Q(from,q,g),Q(to,q,g),Q(to,q,.1),Q(from,q,.1),13,shade(c,k));
  for(const t of [from,to])quad(Q(t,y,g),Q(t,y,.1),Q(t,y+v,.1),Q(t,y+v,g),13,shade(c,.8))
 }
 for(let k=0;k<n;k++){
  const x=from+(k+.5)*p;
  nfBar(Q,nfArch(p*.84,base+.05,base+h*.42,p*.46,3).map(([u,y])=>[u+x,y]),.035,z,.045,color);
  // Leaf points along the crest.
  quad(Q(x-p*.42,base+h+.09,z),Q(x+p*.42,base+h+.09,z),Q(x+p*.12,base+h+.2,z),Q(x-p*.12,base+h+.2,z),13,color);
  quad(Q(x-p*.12,base+h+.2,z),Q(x+p*.12,base+h+.2,z),Q(x,base+h+.29,z),Q(x,base+h+.29,z),13,crossRim)
 }
}
// A carved oak screen: solid panels, leaded lights with pointed heads, buttressed posts.
function crossScreen(Q,from,to,gaps,z=.3){
 let start=from;
 for(const [l,r] of [...gaps.map(g=>[g.l-.15,g.r+.15]),[to,to]]){
  const w=l-start,n=Math.max(1,Math.round(w/.72));
  if(w>.12){
   const at=[[start,.04],[l,.04],[l,3.72],[start,3.72]];quad(...at.map(p=>Q(...p,z-.1)),13,crossDark);
   for(let k=0;k<n&&w>.3;k++){
    const a=start+w*k/n+.06,b=start+w*(k+1)/n-.06,p=(t,h)=>Q(t,h,z-.085);
    quad(p(a,.3),p(b,.3),p(b,1.22),p(a,1.22),linOak,[.62,.52,.47],.5,.5);
    quad(p(a,1.42),p(b,1.42),p(b,3.42),p(a,3.42),18,[.62,.62,.55],.6,1.5);
    const m=(a+b)/2,g=(b-a)/2;
    for(const s of [-1,1])nfBar(Q,nfArch(g,1.42,2.72,g*.62,3).map(([u,h])=>[m+s*g/2+u,h]),.035,z-.02,.06,crossOak);
    nfBar(Q,nfArch(b-a,1.42,2.72,(b-a)*.6,5).map(([u,h])=>[m+u,h]),.05,z,.09,crossRim)
   }
   for(let k=0;k<=n;k++){
    const t=clamp(start+w*k/n,start+.04,l-.04);
    crossPrism((x,h,e)=>Q(t+x,h,e),[[-.045,.04],[.045,.04],[.045,3.72],[-.045,3.72]],.1,z+.02,crossOak);
    crossPrism((x,h,e)=>Q(t+e,h,x),[[z,.04],[z+.11,.04],[z+.11,1.3],[z+.05,1.5],[z+.05,2.6],[z,2.8]],-.032,.032,crossRim)
   }
   for(const [y,v,g] of [[.04,.24,.03],[1.24,.13,.05],[3.45,.12,.02]])crossPrism((x,h,e)=>Q(h,x,e),[[y,start],[y+v,start],[y+v,l],[y,l]],.1,z+g,crossRim)
  }
  start=r
 }
 crossCrest(Q,from,to,3.98,.42,z+.06)
}
// A stepped stone base along the free walls of a room.
function crossBase(P,i,skip=()=>false){
 for(const w of smlWalls)if(w.i===i&&!skip(w)&&w.r-w.l>.7){
  const Q=(t,h,z)=>w.vertical?P(w.line+w.sign*z,t,h):P(t,w.line+w.sign*z,h),l=w.l+.2,r=w.r-.2;
  crossPrism((z,h,t)=>Q(t,h,z),[[.12,.04],[.28,.04],[.28,.2],[.235,.24],[.235,.36],[.17,.43],[.12,.43]],l,r,nfLight)
 }
}
// The stone front over the two arches at the north end of the crossing: buttresses with
// pinnacles, a band of carved panels around a shield, and a pierced parapet.
function crossPortal(Q,from,to,between){
 const prism=(l,r,y,v,z0,z1,c)=>crossPrism((t,h,e)=>Q(t,h,e),[[l,y],[r,y],[r,y+v],[l,y+v]],z0,z1,c);
 const mould=(y,rows,c)=>crossPrism((z,h,e)=>Q(e,y+h,z),rows,from,to,c);
 mould(3.62,[[.12,0],[.3,.03],[.4,.1],[.4,.15],[.12,.17]],nfPale);
 crossWall(Q,[[from,3.79],[to,3.79],[to,4.62],[from,4.62]],.2,.93);
 const n=Math.round((to-from)/.62),w=(to-from)/n,shield=(n>>1);
 for(let k=0;k<n;k++){
  const m=from+(k+.5)*w,g=w*.42;
  nfBar(Q,[[m-g,3.86],[m-g,4.54],[m+g,4.54],[m+g,3.86],[m-g,3.86]],.035,.21,.06,nfLight);
  if(k===shield){
   const S=[[-.2,.24],[.2,.24],[.2,-.02],[.12,-.2],[0,-.29],[-.12,-.2],[-.2,-.02]].map(([u,v])=>[m+u,4.22+v]);
   crossPrism((t,h,e)=>Q(t,h,e),S,.2,.3,nfPale);nfBar(Q,[[m,4.44],[m,3.97]],.03,.3,.03,nfLight);nfBar(Q,[[m-.17,4.26],[m+.17,4.26]],.03,.3,.03,nfLight);continue
  }
  // Four leaves in a ring, turned a little from panel to panel.
  for(let q=0;q<4;q++){const a=q*PI/2+(k%2?PI/4:0),c=Math.cos(a),e=Math.sin(a),f=(r,o,z)=>Q(m+r*c-o*e,4.2+r*e+o*c,z);
   quad(f(.04,0,.225),f(.13,-.065,.24),f(.235,0,.225),f(.13,.065,.24),13,nfPale);quad(f(.04,0,.25),f(.13,-.02,.265),f(.235,0,.25),f(.13,.02,.265),13,nfTan)}
  prism(m-.04,m+.04,4.16,.08,.2,.28,nfPale)
 }
 mould(4.6,[[.12,0],[.27,.02],[.36,.09],[.36,.14],[.12,.16]],nfPale);
 // The parapet: small pointed openings between two rails.
 const p=Math.round((to-from)/.34),v=(to-from)/p;
 for(let k=0;k<p;k++){const m=from+(k+.5)*v;nfBar(Q,nfArch(v*.86,4.76,4.95,v*.5,3).map(([u,h])=>[m+u,h]),.04,.27,.09,k%2?nfLight:nfPale)}
 mould(5.13,[[.17,0],[.36,0],[.38,.04],[.34,.09],[.19,.09],[.15,.04]],nfPale);
 for(const t of [from+.1,...between,to-.1]){
  prism(t-.13,t+.13,.04,.5,.12,.5,nfTan);prism(t-.1,t+.1,.54,1.7,.12,.43,nfLight);
  crossPrism((z,h,e)=>Q(t+e,h,z),[[.12,2.24],[.43,2.24],[.36,2.44],[.36,4.0],[.42,4.06],[.42,5.2],[.12,5.2]],-.09,.09,nfLight);
  nfBar(Q,nfArch(.13,2.6,3.6,.14,2).map(([u,h])=>[t+u,h]),.02,.36,.02,nfTan);
  const top=(x,z,h)=>Q(t+x,h,.27+z);
  for(const [x,z,X,Z] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){quad(top(x*.12,z*.12,5.2),top(X*.12,Z*.12,5.2),top(X*.12,Z*.12,5.32),top(x*.12,z*.12,5.32),13,nfPale);quad(top(x*.1,z*.1,5.32),top(X*.1,Z*.1,5.32),top(X*.012,Z*.012,5.86),top(x*.012,z*.012,5.86),13,nfLight)}
  prism(t-.045,t+.045,5.8,.06,.225,.315,nfPale)
 }
}
// One arm of the crossing: a star vault on clustered shafts, tall windows, an oak
// screen on each long side, and at the south end Starr's leather
// doors under a carved oak canopy.
function crossArm(i,a,b,c,d,t,B,P,slab,stop){
 const south=a<0,m=(a+c)/2,n=(b+d)/2,W=c-a,end=south?a:c,inner=south?c:a,s=south?1:-1,foot=4.15,top=8.95;
 floorSlabs(P,a,b,W,d-b);
 nfVault((x,y,h)=>P(m+x*W/10.5,y,foot+(h-nfFoot)*(top-foot)/(nfCrown-nfFoot)),b,d);
 for(const x of [a+.2,c-.2])for(const y of [b+.2,d-.2]){
  const u=x<m?1:-1,v=y<n?1:-1;
  for(const [e,f,r] of [[0,0,.15],[.21*u,-.04*v,.085],[-.04*u,.21*v,.085]]){
   const rows=[[.04,r+.12],[.22,r+.12,nfTan],[.26,r+.07,nfLight],[.4,r+.07,nfLight],[.47,r,nfPale]];
   for(let h=.47;h<foot-.35;h+=.72)rows.push([Math.min(h+.72,foot-.3),r,Math.round(h/.72)%2?nfLight:nfTan]);
   rows.push([foot-.27,r+.03,nfPale],[foot-.2,r+.02,nfLight],[foot-.05,r+.09,nfLight],[foot+.03,r+.1,nfPale]);
   smlTurned(P,x+e,y+f,8,rows)
  }
 }
 // The wide arch to the nave's side aisle, and the wall over it.
 const g=smlGaps.find(g=>g.i===0&&g.j===i),mid=(g.l+g.r)/2,arch=crossArch(mid,(g.r-g.l)/2-.08,.04,3.35,2.25,18);
 const N=(t,h,z)=>P(inner+z,t,h),S=k=>(t,h,z)=>N(t,h,k*z);
 for(const k of [-1,1]){crossSweep(S(k),arch,crossStoneMould,crossCourses);crossSpandrel(S(k),arch,k===-s?9.4:5.84,.134,.08)}
 for(let k=1;k<arch.length;k++)quad(N(...arch[k-1],-.1),N(...arch[k],-.1),N(...arch[k],.1),N(...arch[k-1],.1),13,shade(crossCourses(k),.72));
 // Tall windows under the vault.
 const orders=w=>[[w,.142],[w-.05,.33],[w-.17,.33],[w-.25,.29],[.05,.29],[0,.285]],glass=[.62,.78,1.0];
 const E=(y,h,z)=>P(end+s*z,(south?39.3:n)+y,h),F=(x,h,z)=>P(m+x,b+z,h);
 nfWindow(E,{w:2.5,foot:5.35,spring:6.35,rise:1.7,lights:3,left:-1.6,right:1.6,top:9.5,orders:orders(.34),glass,tint:crossTone(E)});
 nfWindow(F,{w:1.9,foot:5.0,spring:6.3,rise:1.45,lights:3,left:-1.3,right:1.3,top:9.5,orders:orders(.34),glass:[1.0,1.02,.98],tint:crossTone(F)});
 for(const [q,w,h] of [[E,1.65,5.35],[F,1.35,5]])crossPrism((z,y,t)=>q(t,y,z),[[.12,h-.22],[.2,h-.2],[.4,h-.04],[.4,h+.03],[.12,h+.06]],-w,w,nfPale);
 crossBase(P,i,w=>!w.vertical&&w.line===d||w.vertical&&w.line===inner);
 // An oak screen on both long sides: to the lounge or the courtyard, and to the gallery or the stairs.
 const side=(x,h,z)=>P(x,d-z,h),along=y=>smlGaps.filter(g=>!g.vertical&&g.line===y&&(g.i===i||g.j===i)).sort((p,q)=>p.l-q.l);
 crossScreen((x,h,z)=>P(x,b+z,h),a+.5,c-.5,along(b));
 crossScreen(side,a+.5,c-.5,along(d));
 nfChandelier(P,m,n,top-.2,4.55,.46,8);
 if(south){
  // The canopy: posts, a coved soffit and a pierced front over both leather doors.
  const from=36.72,to=41.88,D=(y,h,z)=>P(a+z,y,h);
  for(const y of [from+.13,39.3,to-.13]){
   const w=y===39.3?.12:.13;
   crossPrism((x,h,e)=>D(y+x,h,e),[[-w,.04],[w,.04],[w,3.98],[-w,3.98]],.1,.38,crossOak);
   crossPrism((z,h,e)=>D(y+e,h,z),[[.38,.04],[.5,.04],[.5,1.1],[.44,1.3],[.44,2.7],[.38,2.95]],-.05,.05,crossRim);
   crossPrism((x,h,e)=>D(y+x,h,e),[[-w-.03,.04],[w+.03,.04],[w+.03,.3],[-w-.03,.3]],.1,.53,crossRim);
   crossPrism((z,h,e)=>D(y+e,h,z),[[.36,3.1],[.44,3.2],[.55,3.62],[.86,3.98],[.36,3.98]],-.055,.055,crossRim)
  }
  for(const [l,r] of [[from,37.22],[38.98,39.62],[41.38,to]])quad(D(l,.04,.15),D(r,.04,.15),D(r,3.98,.15),D(l,3.98,.15),13,crossDark);
  quad(D(from,3.86,.33),D(to,3.86,.33),D(to,4.02,.88),D(from,4.02,.88),linOak,[.5,.42,.38],4,.5);
  for(let k=1;k<12;k++){const y=from+(to-from)*k/12;crossPrism((z,h,e)=>D(y+e,h,z),[[.33,3.8],[.88,3.96],[.88,4.02],[.33,3.86]],-.025,.025,crossOak)}
  crossCrest(D,from,to,4.12,.5,.9);
  for(const y of [from,to])quad(D(y,3.86,.1),D(y,4.02,.95),D(y,4.7,.95),D(y,4.7,.1),13,crossDark);
  quad(D(from,4.7,.1),D(to,4.7,.1),D(to,4.7,.95),D(from,4.7,.95),13,crossOak);
  for(const y of [from+.08,39.3,to-.08])smlTurned(P,a+.93,y,6,[[4.0,.05],[4.06,.085,crossRim],[4.7,.07,crossOak],[4.8,.1,crossRim],[4.95,.05,crossOak],[5.2,.008,crossOak]])
 }else{
  crossPortal((y,h,z)=>P(end-z,y,h),b+.42,d-.24,[40.2])
 }
}
// An open book on a stand: two pages over a low wedge.
function crossBook(P,x,z,h,s,turn=0,cover=[.35,.15,.1]){
 const c=Math.cos(turn),n=Math.sin(turn),q=(u,v,y)=>P(x+u*c-v*n,z+u*n+v*c,h+y);
 for(const e of [-1,1]){
  quad(q(0,-.13*s,.05),q(e*.2*s,-.13*s,.07),q(e*.2*s,.13*s,.02),q(0,.13*s,0),13,[.95,.91,.79]);
  quad(q(0,-.14*s,.045),q(e*.215*s,-.14*s,.055),q(e*.215*s,.14*s,.005),q(0,.14*s,-.01),13,cover);
  for(let k=0;k<5;k++){const v=(-.095+k*.044)*s,y=.053-(k*.044)*.19;quad(q(e*.03*s,v,y+.012),q(e*.17*s,v,y+.018),q(e*.17*s,v+.012*s,y+.016),q(e*.03*s,v+.012*s,y+.01),13,k?[.42,.37,.31]:[.62,.24,.16])}
 }
}
// The Hanke Gallery: oak walls under a barrel vault of leaded glass, lit cases built along two walls, one free
// case, printed panels and lamps on tracks. The nave's rectangle covers its other half.
function crossHanke(i,a,b,c,d,t,B,P,slab,stop){
 const W=c-a,D=d-b,m=(a+c)/2,n=(b+d)/2,H=4.35,linen=[1.04,1.0,.9],blue=[.13,.21,.33],clay=[.5,.22,.17];
 floorSlabs(P,a,b,W,D);
 // A shallow barrel vault of leaded amber glass on oak ribs, along the gallery.
 const spring=3.35,rise=.92,nz=3,nk=10,arch=k=>{const t=-1+2*k/nk;return [n+t*(D/2-.24),spring+rise*Math.sqrt(Math.max(0,1-t*t*.98))]},nx=4,cut=k=>a+.24+(W-.48)*k/nx;
 slab(a,b,W,D,H+.16,crossDark);
 for(let j=0;j<nx;j++)for(let k=0;k<nk;k++){
  const [z0,h0]=arch(k),[z1,h1]=arch(k+1),x0=cut(j)+.07,x1=cut(j+1)-.07;
  smlPatch(P(x0,z0,h0),P(x1,z0,h0),P(x1,z1,h1),P(x0,z1,h1),2,1,.4,[1.3,1.12,.82])
 }
 for(let j=0;j<=nx;j++)for(let k=0;k<nk;k++){
  const [z0,h0]=arch(k),[z1,h1]=arch(k+1),x=cut(j);
  quad(P(x-.08,z0,h0-.1),P(x+.08,z0,h0-.1),P(x+.08,z1,h1-.1),P(x-.08,z1,h1-.1),13,crossRim);
  for(const e of [-.08,.08])quad(P(x+e,z0,h0-.1),P(x+e,z1,h1-.1),P(x+e,z1,h1+.03),P(x+e,z0,h0+.03),13,crossOak)
 }
 for(const k of [3,5,7]){const [z,h]=arch(k);B(m,z,h-.06,W-.4,.06,.07,crossOak)}
 for(const [z,s] of [[b,1],[d,-1]]){B(m,z+s*.19,spring-.24,W,.14,.3,crossRim);B(m,z+s*.24,spring-.02,W,.24,.06,crossOak)}
 // The walls over the springing at both ends.
 for(const x of [a+.14,c-.14])for(let k=0;k<nk;k++){const [z0,h0]=arch(k),[z1,h1]=arch(k+1);quad(P(x,z0,spring-.1),P(x,z1,spring-.1),P(x,z1,Math.max(spring,h1)),P(x,z0,Math.max(spring,h0)),linOak,[.62,.5,.44],.3,.2)}
 // Oak panelling on every free wall, behind the cases.
 for(const w of smlWalls)if(w.i===i&&w.r-w.l>.3){
  const Q=(t,h,z)=>w.vertical?P(w.line+w.sign*z,t,h):P(t,w.line+w.sign*z,h),N=Math.max(1,Math.round((w.r-w.l)/.9));
  for(let k=0;k<N;k++){const l=w.l+(w.r-w.l)*k/N,r=w.l+(w.r-w.l)*(k+1)/N;for(const [y,v] of [[.05,1.05],[1.1,2.15]])quad(Q(l,y,.145),Q(r,y,.145),Q(r,y+v,.145),Q(l,y+v,.145),linOak,[.66,.53,.46],.5,.5)}
 }
 crossBase(P,i,w=>w.vertical&&w.line===a||!w.vertical&&w.line===d);
 // A built-in case: plinth, lit box with linen back, glass shelf and steel frame.
 const built=(Q,x,w,seed)=>{
  const box=(l,r,y,v,z0,z1,c)=>crossPrism((t,h,e)=>Q(t,h,e),[[l,y],[r,y],[r,y+v],[l,y+v]],z0,z1,c),l=x-w/2,r=x+w/2;
  box(l+.04,r-.04,.04,.08,.12,.6,[.03,.03,.035]);box(l,r,.12,.7,.12,.68,[.24,.235,.23]);box(l,r,.82,.04,.12,.7,crossBlack);
  quad(Q(l,.86,.17),Q(r,.86,.17),Q(r,2.42,.17),Q(l,2.42,.17),13,linen);quad(Q(l,.868,.17),Q(r,.868,.17),Q(r,.868,.68),Q(l,.868,.68),13,shade(linen,.94));
  for(const t of [l+.012,r-.012])quad(Q(t,.86,.17),Q(t,.86,.68),Q(t,2.42,.68),Q(t,2.42,.17),13,shade(linen,.8));
  box(l,r,2.42,.16,.12,.7,crossBlack);quad(Q(l+.05,2.415,.2),Q(r-.05,2.415,.2),Q(r-.05,2.415,.34),Q(l+.05,2.415,.34),13,crossLit);
  for(const t of [l+.012,r-.012])box(t-.012,t+.012,.86,1.56,.67,.695,crossBlack);
  box(l+.03,r-.03,1.62,.012,.2,.52,[.62,.74,.72]);
  // Prints on the back, books and pots below, labels along the front.
  for(let k=0;k<Math.round(w/.62);k++){
   const n=Math.round(w/.62),t=l+(k+.5)*w/n,o=(k*3+seed)%4,p=(u,h,z)=>Q(t+u,h,z);
   if(o%2===0){box(t-.17,t+.17,1.76,.46,.175,.195,[.2,.13,.08]);quad(p(-.145,1.785,.2),p(.145,1.785,.2),p(.145,2.195,.2),p(-.145,2.195,.2),13,o?[.72,.66,.5]:[.47,.55,.53]);quad(p(-.08,1.86,.208),p(.08,1.86,.208),p(.05,2.08,.208),p(-.06,2.1,.208),13,o?[.4,.25,.17]:[.8,.68,.42])}
   else{const q=(u,h,z)=>p(u,1.634+h,.36-z);for(const e of [-1,1]){quad(q(0,.1,.1),q(e*.16,.12,.1),q(e*.16,.03,-.1),q(0,.0,-.1),13,[.94,.9,.78]);quad(q(0,.0,.1),q(e*.17,.115,.105),q(e*.17,.02,-.105),q(0,-.005,-.1),13,clay)}}
   if(o<2)for(const e of [-1,1])quad(p(0,.96,.3),p(e*.2,.985,.3),p(e*.2,.885,.55),p(0,.875,.55),13,[.95,.91,.8]);
   else{const rows=[[.87,.05],[.9,.1],[1.0,.13],[1.12,.1],[1.2,.05],[1.24,.065]];for(let e=0;e<8;e++)for(let y=1;y<rows.length;y++){const f=(k,[h,g])=>p(g*Math.cos(k*PI/4),h,.4+g*Math.sin(k*PI/4));quad(f(e,rows[y-1]),f(e+1,rows[y-1]),f(e+1,rows[y]),f(e,rows[y]),13,shade(o===2?[.36,.45,.42]:[.62,.4,.25],.86+.1*Math.sin(e)))}}
   quad(p(-.07,.872,.6),p(.07,.872,.6),p(.07,.905,.57),p(-.07,.905,.57),13,white)
  }
 };
 const back=(x,h,z)=>P(x,d-z,h),west=(z,h,o)=>P(a+o,z,h);
 for(const [x,w] of [[-13.05,1.9],[-10.35,1.9]]){built(back,x,w,w*3+Math.round(-x));stop(x,d-.42,w,.62)}
 built(west,45.15,2.5,2);stop(a+.42,45.15,.62,2.5);
 // Printed panels between and above the cases.
 const panel=(Q,l,r,y,v,col,sheet)=>{
  crossPrism((t,h,e)=>Q(t,h,e),[[l,y],[r,y],[r,y+v],[l,y+v]],.13,.19,col);
  if(sheet)smlPatch(Q(l+.1,y+v*.18,.194),Q(r-.1,y+v*.18,.194),Q(r-.1,y+v*.62,.194),Q(l+.1,y+v*.62,.194),3,1,1,[1,.98,.92]);
  for(let k=0;k<3;k++)quad(Q(l+.1,y+v*(.9-k*.08),.194),Q(l+.1+(r-l-.2)*[.92,.7,.45][k],y+v*(.9-k*.08),.194),Q(l+.1+(r-l-.2)*[.92,.7,.45][k],y+v*(.925-k*.08),.194),Q(l+.1,y+v*(.925-k*.08),.194),13,[.95,.93,.86])
 };
 panel(back,-12.02,-11.38,.5,2.1,blue,true);panel(back,-9.32,-8.8,.5,2.1,clay,false);
 panel(west,43.05,43.75,.5,2.1,clay,true);panel(west,46.55,47.2,.5,2.1,blue,false);
 panel(back,-14.0,-9.4,2.74,.92,blue,false);panel(west,43.9,46.4,2.74,.92,[.7,.66,.57],false);
 // The free case has thin legs and stands well clear of the way from the doors to the nave.
 const x=-12.95,z=45.95,w=1.5,l=.8;
 for(const e of [-1,1])for(const f of [-1,1])B(x+e*(w/2-.03),z+f*(l/2-.03),.05,.035,.035,.8,crossBlack);B(x,z,.83,w,l,.06,crossBlack);B(x,z,.89,w+.03,l+.03,.03,crossBlack);B(x,z,.92,w-.05,l-.05,.012,linen);
 for(const e of [-1,1])for(const f of [-1,1])B(x+e*(w/2-.012),z+f*(l/2-.012),.92,.018,.018,.4,crossBlack);
 for(const e of [-1,1]){B(x,z+e*(l/2-.012),1.31,w,.018,.018,crossBlack);B(x+e*(w/2-.012),z,1.31,.018,l,.018,crossBlack)}
 crossBook(P,x-.42,z,.95,1.15,.1);crossBook(P,x+.12,z+.05,.95,.9,-.15,[.12,.2,.3]);B(x+.52,z-.08,.932,.22,.32,.012,[.8,.7,.52]);B(x+.52,z-.08,.945,.14,.22,.004,[.33,.42,.4]);
 stop(x,z,w,l);
 // Two lamp tracks.
 for(const v of [44.1,46.7]){
  B(m,v,H-.42,W-1.4,.035,.03,crossBlack);for(const e of [-1,1])B(m+e*(W/2-1.1),v,H-.32,.015,.015,.26,crossBlack);
  for(let k=0;k<6;k++){
   const u=a+1.1+(W-2.2)*k/5,lean=v>n?.1:-.1;
   crossPrism((e,h,o)=>P(u+o,v+e,h),[[-.03,H-.4],[.03,H-.4],[lean+.045,H-.62],[lean-.045,H-.62]],-.04,.04,crossBlack);
   quad(P(u-.034,v+lean-.036,H-.624),P(u+.034,v+lean-.036,H-.624),P(u+.034,v+lean+.036,H-.624),P(u-.034,v+lean+.036,H-.624),13,[2,1.85,1.45])
  }
 }
}
// The stair hall beside the desk: a lift in a stone surround, and stairs that turn
// back on themselves behind an arch. The stairs are for looking at only.
function crossStairs(i,a,b,c,d,t,B,P,slab,stop){
 const H=4.2,u0=12.36,m=(a+u0)/2,n=(b+d)/2,step=nfLight,iron=[.09,.085,.08];
 floorSlabs(P,a,b,c-a,d-b);
 slab(a,b,u0-a,d-b,H,crossPlaster);
 for(let k=0;k<5;k++)B(m,b+.5+k*(d-b-1)/4,H-.24,u0-a,.2,.24,crossOak);
 for(const x of [a+.2,u0-.1])B(x,n,H-.3,.2,d-b,.3,crossRim);
 crossBase(P,i,w=>w.vertical?w.line===c:w.line===d);
 // The lift: molded surround, two bronze leaves, a call plate and a floor dial.
 const L=(x,h,z)=>P(x,d-z,h),x=11.2,w=.56,bronze=[.42,.33,.2];
 crossSweep(L,[[x-w,.04],[x-w,2.2],[x+w,2.2],[x+w,.04]],[[0,.15],[0,.2],[.05,.25],[.08,.25],[.11,.31],[.24,.31],[.26,.27],[.26,.12]],nfLight);
 crossPrism((z,h,e)=>L(e,h,z),[[.12,2.46],[.33,2.46],[.38,2.56],[.38,2.62],[.12,2.66]],x-w-.32,x+w+.32,nfPale);
 for(const s of [-1,1]){
  const l=s<0?x-w:x+.006,r=s<0?x-.006:x+w;
  quad(L(l,.05,.155),L(r,.05,.155),L(r,2.2,.155),L(l,2.2,.155),13,bronze);
  for(const [y,v] of [[.18,.8],[1.1,.98]])nfBar(L,[[l+.09,y],[l+.09,y+v],[r-.09,y+v],[r-.09,y],[l+.09,y]],.028,.17,.016,shade(bronze,1.3))
 }
 quad(L(x-.009,.05,.168),L(x+.009,.05,.168),L(x+.009,2.2,.168),L(x-.009,2.2,.168),13,crossBlack);
 quad(L(x-w,.05,.155),L(x+w,.05,.155),L(x+w,.05,.3),L(x-w,.05,.3),13,shade(bronze,.7));
 crossPrism((t,h,e)=>L(t,h,e),[[x+w+.33,1.05],[x+w+.45,1.05],[x+w+.45,1.35],[x+w+.33,1.35]],.13,.15,[.66,.52,.3]);
 for(const y of [1.14,1.26])quad(L(x+w+.37,y-.018,.162),L(x+w+.41,y-.018,.162),L(x+w+.41,y+.018,.162),L(x+w+.37,y+.018,.162),13,[1.5,1.35,.95]);
 for(let k=0;k<8;k++){const p=q=>L(x+.2*Math.cos(q*PI/8),2.7+.2*Math.sin(q*PI/8),.17);quad(p(k),p(k+1),L(x,2.7,.17),L(x,2.7,.17),13,[.66,.52,.3])}
 nfBar(L,[[x,2.7],[x-.1,2.83]],.018,.185,.012,crossBlack);
 // The arch in front of the stairs.
 const Q=(z,h,e)=>P(u0+e,z,h),arch=crossArch(45.35,2.12,.04,2.45,1.35,16);
 for(const s of [-1,1]){
  const F=(z,h,e)=>Q(z,h,s*e);crossSweep(F,arch,crossStoneMould.map(([k,z])=>[k,z*.62]),crossCourses);
  crossSpandrel(F,arch,H,.09);for(const [l,r] of [[b,43.23],[47.47,d]])crossWall(F,[[l,0],[r,0],[r,H],[l,H]],.09)
 }
 for(let k=1;k<arch.length;k++)quad(Q(...arch[k-1],-.062),Q(...arch[k],-.062),Q(...arch[k],.062),Q(...arch[k-1],.062),13,shade(crossCourses(k),.72));
 // The first flight climbs away from the crossing to a landing against the end wall.
 const f0=12.5,f1=13.14,rise=.17,go=.29,from=43.72,N=10,land=from+N*go,top=.05+(N+1)*rise;
 for(let k=0;k<N;k++){const y=.05+(k+1)*rise;B((f0+f1)/2,from+(k+.5)*go,.05,f1-f0,go,y-.09,shade(step,.88));B((f0+f1)/2,from+(k+.5)*go-.015,y-.04,f1-f0+.05,go+.03,.04,nfPale)}
 B((f0+c)/2,(land+d)/2,.05,c-f0,d-land,top-.05,step);
 // The wall between the flights rises with the second one, up into the well.
 const up=z=>top+.95+(land-z)*rise/go;
 for(let z=b+.1;z<land-.01;z+=.3){const e=Math.min(z+.3,land);for(const X of [f1+.02,f1+.12])crossWall((q,h,o)=>P(X-o,q,h),[[z,.05],[e,.05],[e,up(e)],[z,up(z)]],0,.72);quad(P(f1-.03,z,up(z)),P(f1-.03,e,up(e)),P(f1+.17,e,up(e)),P(f1+.17,z,up(z)),13,crossOak);quad(P(f1-.03,z,up(z)-.07),P(f1-.03,e,up(e)-.07),P(f1-.03,e,up(e)),P(f1-.03,z,up(z)),13,crossRim)}
 quad(P(f1+.02,land,.05),P(f1+.12,land,.05),P(f1+.12,land,up(land)),P(f1+.02,land,up(land)),13,nfTan);
 for(let k=0;k<12;k++)B((f1+.12+c)/2,land-(k+.5)*go,top+k*rise,c-f1-.12,go,rise,step);
 // Iron balusters, an oak rail and turned newels on the open side.
 const R=(z,h,e)=>P(f0+.05+e,z,h),line=z=>.05+(z-from)/go*rise+rise;
 for(let k=0;k<N*2;k++){const z=from+(k+.5)*go/2,y=.05+(Math.floor(k/2)+1)*rise;B(f0+.05,z,y,.018,.018,line(z)+.8-y,iron)}
 crossSweep((z,h,e)=>R(z,h,e),[[from-.05,line(from-.05)+.8],[land,line(land)+.8]],[[-.02,-.035],[.05,-.035],[.07,0],[.05,.035],[-.02,.035],[-.02,-.035]],crossRim);
 for(let z=land+.1;z<d-.2;z+=.15)B(f0+.05,z,top,.018,.018,.95,iron);
 crossSweep(R,[[land,top+.95],[d-.13,top+.95]],[[-.02,-.035],[.05,-.035],[.07,0],[.05,.035],[-.02,.035],[-.02,-.035]],crossRim);
 for(const [z,y] of [[from-.08,.05],[land+.02,top-.15]])smlTurned(P,f0+.05,z,8,[[y,.07],[y+.3,.07,crossOak],[y+.34,.045,crossRim],[y+.85,.06,crossOak],[y+1.05,.045,crossOak],[y+1.1,.075,crossRim],[y+1.17,.06,crossRim],[y+1.24,.01,crossOak]]);
 // The well goes on above the ceiling, with a lamp at its head.
 crossWall((q,h,o)=>P(u0+o,q,h),[[b,H-.02],[d,H-.02],[d,7.4],[b,7.4]],0);slab(u0,b,c-u0,d-b,7.4,crossPlaster);
 smlTurned(P,13.1,45.2,10,[[5.5,.02],[5.52,.2,crossLit],[5.72,.24,crossLit],[5.78,.05,iron],[7.4,.012,iron]]);
 stop((u0+c)/2,n,c-u0,d-b);
 smlChandelier(P,10.4,45.4,2.95,H-.2,.36);
 // A bench under a framed plan of the floors.
 for(const e of [-1,1])B(a+.45,45.3+e*.62,.05,.34,.07,.4,crossOak);B(a+.45,45.3,.44,.42,1.6,.05,crossRim);stop(a+.42,45.3,.5,1.6);
 const V=(z,h,e)=>P(a+e,z,h);crossPrism((t,h,e)=>V(t,h,e),[[44.75,1.35],[45.85,1.35],[45.85,2.15],[44.75,2.15]],.13,.17,crossOak);
 quad(V(44.81,1.41,.175),V(45.79,1.41,.175),V(45.79,2.09,.175),V(44.81,2.09,.175),13,[.94,.92,.85]);
 for(const [l,r,y,v,k] of [[44.9,45.02,1.5,.5,.5],[45.05,45.2,1.5,.44,.62],[45.24,45.32,1.5,.5,.78],[45.36,45.7,1.62,.2,.55],[45.36,45.7,1.86,.12,.7]])quad(V(l,y,.178),V(r,y,.178),V(r,y+v,.178),V(l,y+v,.178),13,[k*.8,k*.95,k])
}
// The passage to the Poorvu Center: plaster over a low oak dado, office doors with
// glazed panels on the stack side, slim lamps along a pale ceiling.
function crossPassage(i,a,b,c,d,t,B,P,slab,stop){
 const H=4.12,m=(a+c)/2,W=c-a,wall=crossPlaster,frame=[.5,.33,.19];
 floorSlabs(P,a,b,W,d-b);
 for(const x of [a+.42,c-.42])quad(P(x-.06,b,.07),P(x+.06,b,.07),P(x+.06,d,.07),P(x-.06,d,.07),13,[.38,.31,.24]);
 slab(a,b,W,d-b,H,[.96,.95,.91]);
 const mould=(Q,l,r,rows,col)=>crossPrism((z,h,e)=>Q(e,h,z),rows,l,r,col);
 for(const w of smlWalls)if(w.i===i){
  const Q=(t,h,z)=>w.vertical?P(w.line+w.sign*z,t,h):P(t,w.line+w.sign*z,h),{l,r}=w;
  for(let q=l;q<r-.01;q+=4){const e=Math.min(r,q+4);quad(Q(q,.05,.15),Q(e,.05,.15),Q(e,H,.15),Q(q,H,.15),13,wall)}
  mould(Q,l,r,[[.14,H],[.14,H-.22],[.2,H-.2],[.3,H-.06],[.34,H-.05],[.34,H]],[.93,.915,.86]);
  if(r-l<.5)continue;
  mould(Q,l,r,[[.14,.05],[.2,.05],[.2,.2],[.17,.24],[.14,.24]],crossOak);
  mould(Q,l,r,[[.14,.98],[.18,1.0],[.2,1.04],[.2,1.07],[.14,1.08]],crossRim);
  for(let k=0,n=Math.max(1,Math.round((r-l)/1.9));k<n;k++){const q=l+(r-l)*k/n,e=l+(r-l)*(k+1)/n;quad(Q(q,.24,.162),Q(e,.24,.162),Q(e,.98,.162),Q(q,.98,.162),linOak,[.98,.86,.75],1,.5)}
 }
 // Office doors on the left, each with a glazed panel, a side light and a name slot.
 const L=(z,h,e)=>P(a+e,z,h),glow=[.80,.83,.79];
 for(let k=0;k<7;k++){
  const z=45.6+k*3.55,w=.47,q=(l,r,y,h,e,col,id=13)=>quad(L(l,y,e),L(r,y,e),L(r,h,e),L(l,h,e),id,col);
  q(z-w-.05,z+w+.55,.05,2.2,.158,crossDark);
  crossSweep(L,[[z-w,.05],[z-w,2.14],[z+w+.5,2.14],[z+w+.5,.05]],[[0,.16],[0,.21],[.03,.24],[.09,.24],[.12,.21],[.12,.14]],frame);
  crossPrism((x,h,e)=>L(x,h,e),[[z+w,.05],[z+w+.07,.05],[z+w+.07,2.14],[z+w,2.14]],.15,.22,frame);
  q(z-w,z+w,.06,2.13,.17,[.55,.36,.205]);q(z-w+.14,z+w-.14,1.02,1.98,.176,k%3===1?[.33,.37,.39]:glow);q(z+w+.1,z+w+.47,.14,2.08,.17,k%3===1?[.33,.37,.39]:glow);
  nfBar(L,[[z-w+.14,1.02],[z-w+.14,1.98],[z+w-.14,1.98],[z+w-.14,1.02],[z-w+.14,1.02]],.03,.19,.016,frame);
  nfBar(L,[[z-w+.14,.2],[z-w+.14,.86],[z+w-.14,.86],[z+w-.14,.2],[z-w+.14,.2]],.026,.182,.012,[.43,.275,.155]);
  crossPrism((x,h,e)=>L(x,h,e),[[z+w-.11,1.0],[z+w-.05,1.0],[z+w-.05,1.16],[z+w-.11,1.16]],.17,.18,[.6,.58,.53]);
  crossPrism((x,h,e)=>L(x,h,e),[[z+w-.2,1.075],[z+w-.065,1.075],[z+w-.065,1.095],[z+w-.2,1.095]],.2,.225,[.66,.64,.58]);
  q(z-w-.42,z-w-.17,1.45,1.55,.162,[.2,.27,.36])
 }
 // Notices and benches on the right, between the doors.
 const R=(z,h,e)=>P(c-e,z,h);
 for(const z of [47.9,51.6,58.6,62.6]){
  crossPrism((x,h,e)=>R(x,h,e),[[z-.75,1.3],[z+.75,1.3],[z+.75,2.25],[z-.75,2.25]],.14,.18,frame);
  smlPatch(R(z+.7,1.35,.186),R(z-.7,1.35,.186),R(z-.7,2.2,.186),R(z+.7,2.2,.186),3,1,1,[1,1,.97]);
  B(c-.44,z,.42,.4,1.5,.05,frame);for(const e of [-1,1])for(const f of [-1,1])B(c-.44+f*.15,z+e*.65,.05,.04,.04,.37,crossBlack);stop(c-.42,z,.5,1.5)
 }
 for(let k=0;k<8;k++){
  const z=b+2+k*3.7;
  B(m,z,3.62,.085,2.3,.035,[1.65,1.6,1.45]);B(m,z,3.655,.1,2.34,.045,[.8,.8,.78]);for(const e of [-1,1])B(m,z+e*.9,3.7,.01,.01,H-3.7,[.5,.5,.5]);
  if(k)B(m,z-1.85,H-.13,W,.26,.13,[.93,.915,.86])
 }
}
// The main desk: one oak counter, bowed toward the entrance, with framed panels and
// carved pilasters.
function crossDesk(P){
 const bend=x=>43.21+.83*(x/4.14)**2,half=4.35,N=20;
 const Q=(x,h,z)=>{const k=2*.83*x/4.14**2,l=Math.hypot(1,k);return P(x+k/l*z,bend(x)-z/l,h)};
 const shape=[[-.5,.04],[.47,.04],[.47,.05],[.52,.05],[.52,.15],[.47,.19],[.44,.2],[.44,1.02],[.48,1.04],[.54,1.12],[.6,1.13],[.62,1.16],[.62,1.2],[.6,1.22],[-.55,1.22],[-.55,1.16],[-.5,1.16]];
 for(let i=0;i<N;i++){
  const a=-half+2*half*i/N,b=a+2*half/N,w=b-a;
  for(let j=0;j<shape.length;j++){
   const [z,h]=shape[j],[y,g]=shape[(j+1)%shape.length],flat=Math.abs(g-h)<.03;
   quad(Q(a,h,z),Q(b,h,z),Q(b,g,y),Q(a,g,y),13,shade(j<3?[.12,.14,.17]:j===13?crossRim:crossOak,flat?1.05:.92))
  }
  const l=a+.05,r=b-.05,frame=(o,w,z,d,c)=>nfBar(Q,[[l+o,.27+o],[l+o,.95-o],[r-o,.95-o],[r-o,.27+o],[l+o,.27+o]],w,z,d,c);
  frame(0,.05,.475,.036,crossRim);frame(.05,.02,.46,.02,crossDark);
  quad(Q(l+.1,.37,.452),Q(r-.1,.37,.452),Q(r-.1,.85,.452),Q(l+.1,.85,.452),13,shade(crossOak,1.12));
  if(i%4===0||i===N-1){
   const x=i===N-1?b-.02:a+(i?0:.02);
   crossPrism((u,h,e)=>Q(x+u,h,e),[[-.055,.2],[.055,.2],[.055,1.02],[-.055,1.02]],.43,.505,crossOak);
   for(let k=0;k<6;k++){const y=.32+k*.11;quad(Q(x-.035,y,.51),Q(x,y-.045,.51),Q(x+.035,y,.51),Q(x,y+.045,.51),13,crossRim)}
  }
 }
 for(const s of [-1,1])crossPrism((z,h,e)=>Q(s*half+s*e,h,z),shape,-.001,.03,crossOak)
}
// The round oak desk just inside the entrance, on the right, where a security guard
// greets people. Its place is taken from the 360-degree campus tour.
const guardDesk=[6.15,5.7],guardSpot=[6.86,6.72];
const guardLook={top:'shirt',cut:'officer',legs:[.1,.11,.14],shoes:[.05,.05,.06],belt:[.06,.06,.07],metal:[.8,.83,.88],skirt:false,scarf:false,phones:false,tote:false,glasses:false,beard:false,pack:false,watch:true};
function crossGuard(P,box){
 const [x,z]=guardDesk,n=16,Q=(a,h,r)=>P(x+r*Math.cos(a),z+r*Math.sin(a),h);
 smlTurned(P,x,z,n,[[.04,.84],[.16,.84,crossDark],[.2,.79,crossRim],[.92,.79,crossOak],[.97,.85,crossRim],[1.02,.93,crossRim],[1.07,.93,crossRim],[1.075,.02,shade(crossRim,1.12)]],0);
 for(let k=0;k<n;k++){
  const a=(k+.5)*2*PI/n,w=.125,r=.79,flat=(t,h,o)=>{const c=Math.cos(a),s=Math.sin(a),R=r*Math.cos(PI/n)+o;return P(x+R*c-t*s,z+R*s+t*c,h)};
  nfBar(flat,[[-w,.28],[-w,.7],[0,.84],[w,.7],[w,.28],[-w,.28]],.026,.022,.03,crossRim);
  crossPrism((t,h,o)=>{const b=k*2*PI/n;return P(x+(.79+o)*Math.cos(b)-t*Math.sin(b),z+(.79+o)*Math.sin(b)+t*Math.cos(b),h)},[[-.025,.2],[.025,.2],[.025,.93],[-.025,.93]],-.01,.035,crossOak)
 }
 // A screen turned to the guard, a desk lamp, the visitors' book and a pen.
 const back=Math.atan2(guardSpot[1]-z,guardSpot[0]-x),T=(f,s,h)=>P(x+f*Math.cos(back)-s*Math.sin(back),z+f*Math.sin(back)+s*Math.cos(back),h);
 crossPrism((s,h,f)=>T(f,s,h),[[-.24,1.16],[.24,1.16],[.24,1.47],[-.24,1.47]],-.06,-.03,crossBlack);
 quad(T(-.028,-.22,1.18),T(-.028,.22,1.18),T(-.028,.22,1.45),T(-.028,-.22,1.45),13,[.5,.72,1.05]);
 crossPrism((s,h,f)=>T(f,s,h),[[-.03,1.07],[.03,1.07],[.03,1.2],[-.03,1.2]],-.065,-.05,crossBlack);crossPrism((s,h,f)=>T(f,s,h),[[-.1,1.07],[.1,1.07],[.1,1.085],[-.1,1.085]],-.14,.02,crossBlack);
 const [lx,lz]=[x-.05+.55*Math.sin(back),z-.55*Math.cos(back)];
 smlTurned(P,lx,lz,10,[[1.07,.08],[1.09,.08,[.5,.39,.2]],[1.11,.018,[.5,.39,.2]],[1.34,.016,[.5,.39,.2]],[1.35,.13,[.1,.3,.2]],[1.45,.07,[.13,.36,.25]],[1.46,.01,[.13,.36,.25]]]);
 crossBook(P,x-.38,z-.3,1.085,.95,back-PI/2,[.1,.16,.3]);
 const at=P(guardSpot[0],guardSpot[1],.05);
 castAt(at,P(2.2,0,.05),'guard',{when:()=>!smlTier&&!inBass&&!below,reach:46,table:1.04,woman:0,coat:[.07,.12,.24],look:guardLook})
}
// A self-checkout machine on an oak counter: a slanted touch screen, a reading plate
// for books, a slip printer and a few returned books. It faces the entrance.
function crossKiosk(P,box,x,z){
 const grey=[.72,.73,.72],T=(u,h,v)=>P(x+u,z+v,h);
 box(x,z,.04,2.1,.62,.84,crossOak);box(x,z-.02,.88,2.2,.72,.05,crossRim);
 for(let k=-1;k<=1;k++)box(x+k*.68,z-.315,.16,.56,.03,.62,crossDark);
 smlTurned(P,x,z+.14,8,[[.93,.13],[.955,.13,crossBlack],[.97,.035,crossBlack],[1.24,.03,crossBlack]]);
 crossPrism((v,h,e)=>T(e,h,v),[[-.02,1.17],[.02,1.15],[.16,1.5],[.12,1.52]],-.26,.26,crossBlack);
 const S=(u,k,o)=>T(u,1.17+.35*k,-.02+.14*k-o),face=(l,r,b,t,c,o)=>quad(S(l,b,o),S(r,b,o),S(r,t,o),S(l,t,o),13,c);
 face(-.235,.235,.06,.94,[.25,.48,.86],.006);face(-.235,.235,.8,.94,[.86,.92,1.0],.012);
 face(-.19,.02,.28,.68,[.95,.97,1.0],.012);face(.06,.19,.5,.68,[.5,.85,.55],.012);face(.06,.19,.28,.44,[.95,.8,.42],.012);
 box(x+.52,z-.08,.93,.34,.36,.025,crossBlack);box(x+.52,z-.08,.955,.28,.3,.008,[.35,.45,.5]);
 box(x-.52,z+.04,.93,.2,.24,.15,grey);box(x-.52,z-.085,1.02,.13,.012,.012,crossBlack);box(x-.52,z-.09,.965,.09,.008,.06,white);
 box(x+.82,z+.04,.93,.24,.32,.05,[.13,.25,.35]);box(x+.81,z+.03,.98,.23,.3,.045,[.45,.17,.12]);box(x+.83,z+.05,1.025,.2,.29,.05,[.55,.47,.3])
}
// Two machines stand behind the desk, one in each side bay of the stack screen.
// A post and a low rail divide the bay from the way to the stacks.
function crossCheckout(P,box){
 for(const s of [-1,1]){
  box(s*2.36,46.5,.04,.34,.5,3.28,crossOak);box(s*2.36,46.23,.3,.2,.05,2.6,crossRim);box(s*2.36,45.86,.04,.12,.8,.98,crossOak);box(s*2.36,45.86,1.0,.2,.86,.07,crossRim);
  smlTurned(P,s*2.36,45.46,8,[[.04,.09],[.95,.075,crossOak],[1.1,.1,crossRim],[1.2,.06,crossRim],[1.3,.01,crossOak]]);
  crossKiosk(P,box,s*3.62,46.12)
 }
}
// The lobby behind the mural: low beams over a stone floor, open shelves of held books
// at the far end with the third self-checkout, and the way on to the stack lifts.
function crossLobby(i,a,b,c,d,t,B,P,slab,stop){
 const H=4.3,W=c-a,m=(a+c)/2,n=(b+d)/2;
 floorSlabs(P,a,b,W,d-b);slab(a,b,W,d-b,H,crossPlaster);crossBase(P,i);
 for(const z of [b+.22,d-.22])B(m,z,H-.34,W,.22,.34,crossRim);
 for(let k=0;k<=9;k++)B(a+.2+(W-.4)*k/9,n,H-.27,.24,d-b,.27,crossOak);
 for(const x of [b+1.72,d-1.72])B(m,x,H-.16,W,.14,.16,crossOak);
 // Corbels under the beams.
 for(let k=1;k<9;k++)for(const [z,s] of [[b,1],[d,-1]]){
  const x=a+.2+(W-.4)*k/9;crossPrism((q,h,e)=>P(x+e,z+s*q,h),[[.13,H-.95],[.22,H-.88],[.3,H-.62],[.52,H-.4],[.52,H-.27],[.13,H-.27]],-.09,.09,nfPale)
 }
 for(const x of [-10.9,-3.4,4.4])smlChandelier(P,x,n,2.95,H-.1,.36);
 // Free-standing shelves with books on both sides, each with a paper slip.
 const shelf=(x,z,w)=>{
  B(x,z,.05,w,.04,2.0,crossOak);for(const e of [-1,1])B(x+e*w/2,z,.05,.05,.56,2.08,crossOak);
  B(x,z,2.1,w+.12,.62,.05,crossRim);B(x,z,.05,w,.54,.1,crossDark);
  for(let r=0;r<5;r++){
   const y=.15+r*.39;B(x,z,y,w-.04,.54,.025,crossRim);
   for(const s of [-1,1])for(let k=0,u=-w/2+.06;u<w/2-.26;k++){
    const q=(k*7+r*5+(s>0?3:0)+Math.round(-x*4))%11,p=.042+q*.004,h=y+.245+(q%5)*.022,Q=(t,v,o)=>P(x+u+t,z+s*o,v);
    if(q===4){u+=.17;continue}
    // Only the spine, the top and the open side of a book are ever seen.
    const c=[[.36,.13,.1],[.13,.25,.31],[.2,.27,.17],[.5,.38,.2],[.17,.15,.25],[.56,.5,.4]][q%6];
    quad(Q(0,y+.025,.25),Q(p,y+.025,.25),Q(p,h,.25),Q(0,h,.25),13,c);quad(Q(0,h,.25),Q(p,h,.25),Q(p,h,.04),Q(0,h,.04),13,[.8,.76,.66]);
    if(q%5===3||q===8||q===5)for(const e of [0,p])quad(Q(e,y+.025,.25),Q(e,y+.025,.04),Q(e,h,.04),Q(e,h,.25),13,shade(c,.8));
    if(q%2)quad(Q(p*.15,y+.07,.258),Q(p*.85,y+.07,.258),Q(p*.85,y+.2,.258),Q(p*.15,y+.2,.258),13,[.95,.94,.88]);u+=p+.004
   }
  }
  stop(x,z,w,.6)
 };
 for(const x of [-13.1,-10.5])for(const z of [49.75,51.5])shelf(x,z,2.1);
 crossKiosk(P,B,-5.4,52.5);stop(-5.4,52.46,2.2,.75);
 // Benches against the back of the mural wall, under framed prints.
 for(const x of [-3.5,3.8]){
  const Q=(t,h,z)=>P(t,b+z,h);
  B(x,b+.42,.42,1.7,.42,.05,crossRim);for(const e of [-1,1])B(x+e*.7,b+.42,.05,.08,.34,.38,crossOak);stop(x,b+.42,1.7,.46);
  crossPrism((u,h,e)=>Q(u,h,e),[[x-.8,1.35],[x+.8,1.35],[x+.8,2.35],[x-.8,2.35]],.13,.17,crossOak);
  smlPatch(Q(x-.74,1.41,.18),Q(x+.74,1.41,.18),Q(x+.74,2.29,.18),Q(x-.74,2.29,.18),3,1,1,[1,.98,.9])
 }
}
// Upholstery of the catalog lounge. s is the way the seat faces along u; wide seats
// have three cushions.
function crossSeat(P,x,z,s,color,{wing=false,half=.37,arm=.13}={}){
 const T=(f,h,e)=>P(x+s*f,z+e,h),dark=shade(color,.8),wood=[.2,.1,.055],inside=half-arm;
 // A raked back with round shoulders, and a softer cushion in front of it.
 const H=wing?1.12:.86,w=half-.02,base=wing?.22:.14,rake=(g,low=0)=>(e,h,f)=>T(f-.31-(h-.4)*g+low,h,e);
 const tall=(w,H,y)=>[[-w,y],[w,y],[w,H-.15],[w-.03,H-.07],[w-.1,H-.015],[w*.4,H+.012],[-w*.4,H+.012],[-w+.1,H-.015],[-w+.03,H-.07],[-w,H-.15]];
 crossPrism(rake(.17),tall(w,H,base),-.1,.04,color);
 for(let k=0,n=half>.6?3:1;k<n;k++){const p=2*(inside-.01)/n,o=(k-(n-1)/2)*p;crossPrism((e,h,f)=>rake(.17,.08)(e+o,h,f),tall(p/2-.01,H-.05,.42),-.05,.03,shade(color,1.04))}
 crossPrism(T,[[-.3,wing?.22:.13],[.35,wing?.22:.13],[.36,.31],[-.3,.31]],-half+.03,half-.03,dark);
 for(let k=0,n=half>.6?3:1;k<n;k++){const w=2*inside/n,l=-inside+k*w;crossPrism(T,[[-.22,.31],[.34,.31],[.385,.35],[.38,.41],[.33,.455],[.1,.475],[-.2,.46]],l+.006,l+w-.006,shade(color,1.05))}
 for(const e of [-1,1]){
  const o=e*half,r=e*inside;
  crossPrism(T,wing?[[-.42,.22],[.33,.22],[.34,.46],[.38,.53],[.35,.6],[.26,.62],[-.1,.63],[-.42,.68]]:[[-.4,.13],[.35,.13],[.36,.48],[.39,.54],[.36,.6],[.28,.62],[-.36,.63],[-.4,.6]],Math.min(o,r),Math.max(o,r),shade(color,.95));
  // The rolled top of the arm.
  crossPrism((h,o2,f)=>T(f,h,o2),[[.56,o+e*.025],[.61,o+e*.02],[.64,o-e*.04],[.63,r],[.56,r]],wing?-.12:-.36,.33,color);
  if(wing)crossPrism(T,[[-.4,.62],[-.06,.62],[-.08,.72],[-.13,.86],[-.17,1.0],[-.27,1.09],[-.44,1.1]],Math.min(o,o-e*.075),Math.max(o,o-e*.075),shade(color,.97));
  for(const f of [-.34,.3])smlTurned(P,x+s*f,z+e*(half-.06),6,[[.05,.022],[.1,.02,wood],[wing?.24:.14,.04,wood]])
 }
}
