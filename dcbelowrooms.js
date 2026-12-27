// Everything that stands in the rooms of dcbelow.js. Built once, into one mesh of its own.
function deepRooms(){
 if(!dcReady)return;
 const mid=dcWorld(-68,0),part={x:mid[0],z:mid[1],a:new Strip(),reach:150,deep:true},saved=batch;
 batches.set('dcbelow',part);batch=part.a;dcBlocks.length=dcShades.length=0;
 let floor=0;
 const at=(u,v,h)=>{const [x,z]=dcWorld(u,v);return [x,dcY+floor+h,z]},{oak,dark,black,steel,leather,cream,glowing}=fitout;
 const kitOf=roomKit(at,{mark:(u,v,L,D,tall)=>dcBlocks.push([u,v,L,D,!!tall]),shadow:(u,v,L,D,k)=>dcShades.push([u,v,L,D,k]),when:()=>dcDeep});
 const {face,sheet,kit,stop,under,box,pillow,club,slatChair,drum,pouf,turnRing,person,speckOf}=kitOf;
 const white=[.93,.92,.88],grey=[.31,.32,.325],walnut=[.36,.155,.085],red=[.66,.035,.05],granite=[.60,.59,.565],stoneTint=[1,1,1],trim=[.17,.175,.18];
 const R=dcRooms;
 // One wall of a room: x runs along it, z comes out into the room, L is its length.
 const side=(r,k)=>k==='n'?{K:kit(r.u0,r.v0,0),L:r.u1-r.u0}:k==='s'?{K:kit(r.u1,r.v1,PI),L:r.u1-r.u0}:k==='w'?{K:kit(r.u0,r.v1,-PI/2),L:r.v1-r.v0}:{K:kit(r.u1,r.v0,PI/2),L:r.v1-r.v0};
 const run=(r,k,a,b)=>k==='n'?[a-r.u0,b-r.u0]:k==='s'?[r.u1-b,r.u1-a]:k==='w'?[r.v1-b,r.v1-a]:[a-r.v0,b-r.v0];
 function cuts(r,k){
  const list=[],ns=k==='n'||k==='s',edge={n:r.v0,s:r.v1,w:r.u0,e:r.u1}[k];
  for(const o of dcWays)if((o.ax==='v')===ns&&[ns?o.v0:o.u0,ns?o.v1:o.u1].some(q=>Math.abs(q-edge)<.03)){
   const lo=ns?o.u0:o.v0,hi=ns?o.u1:o.v1;if(lo<(ns?r.u1:r.v1)&&hi>(ns?r.u0:r.v0))list.push([...run(r,k,lo,hi),o.f||0,o.head])
  }
  for(const d of dcDoors)if(R[d.room]===r&&k===(d.out>0?'s':'n'))list.push([...run(r,k,d.u-d.w,d.u+d.w),d.y-dcY,d.y-dcY+2.14]);
  return list.sort((a,b)=>a[0]-b[0])
 }
 // A wall with its openings left out. Bands are [from height, to height, finish, color].
 function wall(r,k,id,col,base=trim){
  const {K,L}=side(r,k),low=r.f,high=r.c;let from=0;
  const piece=(a,b,h,t)=>{if(b-a>.01&&t-h>.01)face(K.P(a,h,0),K.P(b,h,0),K.P(b,t,0),K.P(a,t,0),id,col)};
  const skirt=(a,b)=>{if(base&&b-a>.05&&!dcRamps[Object.keys(R).find(n=>R[n]===r)])K.box((a+b)/2,.015,low,b-a,.03,.12,base)};
  for(const [a,b,h,t] of cuts(r,k)){const p=Math.max(0,a),q=Math.min(L,b);piece(from,p,low,high);if(h<low+.1)skirt(from,p);else skirt(from,q);piece(p,q,low,h);piece(p,q,t,high);from=q}
  piece(from,L,low,high);skirt(from,L);return K
 }
 const shell=(r,id,col,base)=>['n','s','w','e'].forEach(k=>wall(r,k,id,col,base));
 const ground=(r,id,col=stoneTint)=>sheet(r.u0,r.v0,r.u1,r.v1,r.f,id,col),lid=(r,id,col)=>sheet(r.u0,r.v0,r.u1,r.v1,r.c,id,col);
 // Linings of the openings between rooms.
 for(const o of dcWays){
  if(o.u0===o.u1||o.v0===o.v1)continue;
  const f=o.f||0,t=o.head,x=o.ax==='u',P=at,c=o.glass?trim:shade(white,.8);
  sheet(o.u0,o.v0,o.u1,o.v1,f,o.glass?bsPlain:bsSlate,o.glass?trim:stoneTint);sheet(o.u0,o.v0,o.u1,o.v1,t,bsPlain,shade(white,.6));
  for(const s of [0,1]){const u=s?o.u1:o.u0,v=s?o.v1:o.v0;if(x)face(P(o.u0,v,f),P(o.u1,v,f),P(o.u1,v,t),P(o.u0,v,t),bsPlain,c);else face(P(u,o.v0,f),P(u,o.v1,f),P(u,o.v1,t),P(u,o.v0,t),bsPlain,c)}
  for(const s of [0,1])for(const e of [0,1]){
   const u=x?(s?o.u1+.02:o.u0-.02):(e?o.u1:o.u0),v=x?(e?o.v1:o.v0):(s?o.v1+.02:o.v0-.02);
   box(u,v,f,x?.05:.09,x?.09:.05,t-f+.09,trim);if(!e)box((x?u:(o.u0+o.u1)/2),(x?(o.v0+o.v1)/2:v),t,x?.05:o.u1-o.u0,x?o.v1-o.v0:.05,.09,trim)
  }
  if(o.glass){const m=(o.v0+o.v1)/2,n=Math.round((o.u1-o.u0)/1.2);for(let i=0;i<=n;i++)box(o.u0+(o.u1-o.u0)*i/n,m,f,.06,.08,t-f,trim);box((o.u0+o.u1)/2,m,f+.02,o.u1-o.u0,.07,.05,trim)}
 }
 // Linings and thresholds of the three doors to the open passages.
 for(const d of dcDoors){
  const h=d.y-dcY,a=d.u-d.w,b=d.u+d.w,wood=d.room==='library'?walnut:shade(white,.8);
  sheet(a,d.v0,b,d.v1,h+.004,bsLime);sheet(a,d.v0,b,d.v1,h+2.14,bsPlain,shade(wood,.7));
  for(const u of [a,b])face(at(u,d.v0,h),at(u,d.v1,h),at(u,d.v1,h+2.14),at(u,d.v0,h+2.14),bsPlain,wood)
 }
 const strip=(u,v,H,L,turn=false)=>{box(u,v,H-.09,turn?.16:L,turn?L:.16,.09,trim);box(u,v,H-.1,turn?.12:L-.06,turn?L-.06:.12,.012,[1.8,1.78,1.66])};
 const can=(u,v,H)=>{const K=kit(u,v),A=turnRing(.13,H-.012,12).map(p=>K.P(...p)),c=K.P(0,H-.012,0);for(let i=0;i<12;i++){batch.push(...c,0,0,bsPlain,1.8,1.72,1.5);batch.push(...A[i],0,0,bsPlain,1.8,1.72,1.5);batch.push(...A[(i+1)%12],0,0,bsPlain,1.8,1.72,1.5)}};
 // A bar between two points of the room, for rails, stringers and pipes.
 function bar(a,b,w,h,col,id=bsPlain){
  const du=b[0]-a[0],dv=b[1]-a[1],L=Math.hypot(du,dv)||1,s=[-dv/L*w/2,du/L*w/2],q=(p,i,j)=>at(p[0]+i*s[0],p[1]+i*s[1],p[2]+j*h/2);
  for(const [i,j,k,l] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])face(q(a,i,j),q(b,i,j),q(b,k,l),q(a,k,l),id,col);
  for(const p of [a,b])face(q(p,-1,-1),q(p,1,-1),q(p,1,1),q(p,-1,1),id,col)
 }
 // A straight flight: granite treads on steel stringers, wooden rails on steel posts.
 function flight(name,lo,hi,{open=false,rails=[lo,hi],tread=granite}={}){
  const s=dcRamps[name],along=(t,c,h)=>name==='yorkStair'?[c,t,h]:name==='gymStair'?[c,-t,h]:[-t,c,h];
  const n=Math.round((s.top-s.low)/.17),d=(s.to-s.from)/n,rise=(s.top-s.low)/n,m=(lo+hi)/2;
  const block=(t,c,h,len,wide,tall,col,id=bsPlain)=>{const p=along(t,c,h);box(p[0],p[1],h,name==='yorkStair'||name==='gymStair'?wide:len,name==='yorkStair'||name==='gymStair'?len:wide,tall,col,id)};
  for(let i=0;i<n;i++){const h=s.top-(i+1)*rise,t=s.from+(i+.5)*d;block(t,m,open?h-.05:h-.6,d+.03,hi-lo-.04,open?.05:.6,shade(tread,.94+.06*(i%2)));block(t-d/2+.03,m,h,.05,hi-lo-.06,.004,shade(tread,.62))}
  if(open)for(const c of [lo,hi])bar(along(s.from-.1,c,s.top-.16),along(s.to,c,s.low+.04),.07,.3,trim);
  for(const c of rails){
   for(let i=0;i<=n;i+=4)block(s.from+i*d,c,s.top-i*rise-(open?.3:0),.045,.045,1+(open?.3:0),trim);
   bar(along(s.from-.35,c,s.top+.95),along(s.from,c,s.top+.95),.06,.07,oak,bsBeam);bar(along(s.from,c,s.top+.95),along(s.to,c,s.low+.95),.06,.07,oak,bsBeam);bar(along(s.to,c,s.low+.95),along(s.to+.35,c,s.low+.95),.06,.07,oak,bsBeam);
   for(const y of [.3,.55])bar(along(s.from,c,s.top+y),along(s.to,c,s.low+y),.02,.025,steel)
  }
 }
 const field=(r,k,a,b,h,t)=>{const {K}=side(r,k),[p,q]=run(r,k,a,b);K.box((p+q)/2,.05,r.f+h,q-p,.1,t-h,stoneTint,bsField);K.box((p+q)/2,.07,r.f,q-p,.16,h,granite,bsLime)};
 // ---- Stair hall, with the granite and steel stair up to the passage between the courts.
 {
  const r=R.hall,s=R.stair;
  ground(r,bsBlock);sheet(s.u0,s.v0,s.u1,s.v1,0,bsBlock);sheet(-78.6,s.v0,s.u1,s.v1,4.06,bsPlain,granite);sheet(-78.6,s.v0,s.u1,s.v1,3.86,bsPlain,white);
  shell(r,bsPlain,white);for(const k of ['s','w','e'])wall(s,k,bsPlain,white);wall(s,'n',bsPlain,white);
  sheet(r.u0,r.v0,r.u1,r.v1,r.c,bsPlain,white);sheet(s.u0,s.v0,s.u1,s.v1,s.c,bsPlain,white);
  face(at(-78.6,-2.3,3.86),at(-78.6,-.5,3.86),at(-78.6,-.5,4.06),at(-78.6,-2.3,4.06),bsPlain,trim);
  flight('stair',-2.24,-.56,{open:true});
  for(const u of [-84.6,-82.5,-80.4,-78.6,-76.2])box(u,-2.36,0,.1,.1,u< -84?1.1:2.95,trim);
  bar([-78.6,-2.24,5.01],[-76.15,-2.24,5.01],.06,.07,oak,bsBeam);for(const y of [.3,.6])bar([-78.6,-2.24,4.06+y],[-76.15,-2.24,4.06+y],.02,.025,steel);
  dcBlocks.push([-80.4,-2.3,8.4,.16,true]);
  field(r,'w',-13.6,-10.2,.42,2.2);field(r,'n',-84.6,-79.2,.42,2.95);field(r,'e',-13.8,-9,.42,2.4);
  // Two fieldstone piers left from the old cellar, and the long wooden bench between them.
  for(const [u,v,L,D] of [[-81.6,-12.4,1.5,.55],[-81.6,-6.6,1.5,.55]]){box(u,v,0,L,D,2.95,stoneTint,bsField);box(u+L/2+.1,v,0,.2,D+.1,2.95,grey);stop(u,v,L+.2,D,true)}
  box(-81.6,-9.5,0,.5,4.6,.34,granite,bsLime);box(-81.6,-9.5,.36,.62,4.9,.09,oak,bsBeam);stop(-81.6,-9.5,.62,4.9);
  for(const v of [-15.4,-11.4,-7.4])for(const u of [-84.2,-78.6])strip(u,v,2.95,3,true);for(const v of [-13.5,-9.5,-5.4])can(-81.6,v,2.95);
  for(const u of [-83.4,-80.6,-77.6])can(u,-1.4,u>-79?6.8:6.8);
  person(-81.2,-8.4,-79,-8.4,'phone',.44,.6);person(-81.2,-10.3,-79,-10.3,'read',.44,.6);
  // Notices by the way to the studios.
  const {K}=side(r,'w');K.box(5.2,.02,1.05,2.2,.05,1.1,[.62,.45,.27]);for(let i=0;i<9;i++)K.box(4.4+(i%5)*.4,.05,1.15+(i>4?.5:0),.28,.01,.38,[[.92,.9,.84],[.72,.82,.92],[.94,.8,.5],[.86,.6,.55]][i%4])
 }
 // ---- Corridors.
 for(const r of [R.link,R.turn,R.west,R.side]){
  const long=r.u1-r.u0>r.v1-r.v0;ground(r,bsBlock);lid(r,bsPlain,white);shell(r,bsPlain,white);
  const n=Math.max(1,Math.round((long?r.u1-r.u0:r.v1-r.v0)/4.6));
  for(let i=0;i<n;i++){const t=(i+.5)/n;long?strip(r.u0+(r.u1-r.u0)*t,(r.v0+r.v1)/2,r.c,2.4):strip((r.u0+r.u1)/2,r.v0+(r.v1-r.v0)*t,r.c,2.4,true)}
 }
 for(const [a,b] of [[-74.6,-71],[-66,-61],[-56,-50],[-44,-38]])field(R.link,'s',a,b,.35,2.3);
 for(const [a,b] of [[-52,-46.5],[-42,-35]]){const {K}=side(R.link,'n'),[p,q]=run(R.link,'n',a,b);K.box((p+q)/2,.03,.5,q-p,.05,1.7,red)}
 field(R.turn,'w',-3,4,.35,2.3);field(R.west,'n',-95.5,-89,.35,2.3);
 // ---- The Dive: red leather, red panels, grey concrete frame and the student buttery.
 {
  const r=R.dive;ground(r,bsPlain,[.66,.595,.50]);
  for(let u=r.u0;u<r.u1-.1;u+=3.7)for(let v=r.v0;v<r.v1-.1;v+=3.68)sheet(u+.02,v+.02,Math.min(r.u1,u+3.68),Math.min(r.v1,v+3.66),r.c,bsPlain,[.60,.51,.38]);
  sheet(r.u0,r.v0,r.u1,r.v1,r.c+.02,bsPlain,black);
  wall(r,'n',bsPlain,white);wall(r,'w',bsPlain,white);wall(r,'e',bsPlain,grey);wall(r,'s',bsField,stoneTint);
  for(let u=r.u0+3.7;u<r.u1-1;u+=3.7)box(u,(r.v0+r.v1)/2,r.c-.3,.36,r.v1-r.v0,.3,grey);
  for(let v=r.v0+3.68;v<r.v1-1;v+=3.68)box((r.u0+r.u1)/2,v,r.c-.24,r.u1-r.u0,.3,.24,shade(grey,.94));
  for(const u of [-25.1,-17.7])for(const v of [21.76,29.1]){box(u,v,0,.62,.62,r.c,shade(grey,1.25));stop(u,v,.62,.62,true)}
  // Track lights.
  for(const u of [-29,-23.2,-19.4])for(let v=16.2;v<32;v+=1.84){if(v<17||v%3.68<3)box(u,v,r.c-.3,.05,1.7,.04,trim);for(const e of [-.5,.4]){box(u,v+e,r.c-.46,.11,.11,.16,steel);box(u,v+e,r.c-.475,.09,.09,.015,[1.9,1.8,1.5])}}
  // West wall: red panels, a steel ledge and the television in its recess.
  const W=side(r,'w'),L=W.L;
  for(let i=0;i<7;i++)for(const [h,t] of [[.06,.92],[1.04,1.92],[1.95,2.72]])if(!(h===1.04&&(i===3)))W.K.box(1.2+i*2.1,.05,h,2.06,.1,t-h,shade(red,.92+.16*speckOf(i+h)));
  W.K.box(7.5,.14,.94,14.8,.28,.07,steel);W.K.box(7.5,.03,1.04,2.06,.05,.88,black);W.K.box(7.5,.2,1.06,1.16,.12,.72,[.05,.05,.055]);
  for(let i=0;i<4;i++)W.K.box(7.5-.39+i*.26,.265,1.13,.262,.01,.58,[[.35,.75,1.1],[.5,.9,1.05],[.9,.7,.35],[.3,.7,.4]][i]);
  // The same panels turn the corner beside the way in.
  {const N=side(r,'n').K;for(let i=0;i<3;i++)for(const [h,t] of [[.06,.92],[1.04,1.92],[1.95,2.72]])N.box(4.5+i*2.1,.05,h,2.06,.1,t-h,shade(red,.92+.16*speckOf(i*3+h)));N.box(6.6,.14,.94,6.3,.28,.07,steel)}
  const sofa=(u,v,a,n)=>{const K=kit(u,v,a),w=.72*n;for(const s of [-1,1])pillow(K,s*(w/2+.12),0,.08,.24,.92,.55,.07,red);pillow(K,0,.36,.08,w+.46,.24,.74,.07,red);for(let i=0;i<n;i++)pillow(K,(i-(n-1)/2)*.72,-.08,.14,.7,.74,.32,.07,shade(red,1.12));const t=Math.abs(Math.sin(a))>.5;stop(u,v,t?.98:w+.5,t?w+.5:.98,false,.9)};
  sofa(-29,18.6,0,3);sofa(-29,26,PI,3);sofa(-26.6,22.3,PI/2,2);
  const low=(u,v)=>{const K=kit(u,v);K.box(0,0,.4,1.2,.72,.05,[.32,.28,.24]);for(const s of [-1,1])K.box(s*.52,0,0,.05,.6,.4,steel);stop(u,v,1.2,.72)};
  low(-29.4,21.4);low(-29.4,23.2);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)box(-29.4+(i-3.5)*.05,23.2+(j-3.5)*.05,.452,.05,.05,.012,(i+j)%2?[.86,.76,.56]:[.25,.13,.07]);
  for(let i=0;i<8;i++)for(const [j,c] of [[0,[.9,.85,.72]],[1,[.9,.85,.72]],[6,[.16,.1,.07]],[7,[.16,.1,.07]]])box(-29.4+(i-3.5)*.05,23.2+(j-3.5)*.05,.464,.022,.022,j%7?.035:.06,c);
  box(-29.6,21.4,.452,.5,.34,.05,[.84,.2,.14]);box(-29.1,21.45,.452,.26,.2,.03,[.9,.87,.78]);
  person(-29.7,18.75,-29.7,22,'phone',.43,.55);person(-28.6,18.75,-29,22,'talk',.43,.55);person(-26.8,22,-30,22.6,'sip',.43,.55);person(-29.4,25.8,-29.4,22,'read',.43,.55);
  // The buttery: a stone-backed counter with a grill, coolers and a chalkboard menu.
  const bx=-20.2;for(const [u,v,w,l] of [[bx,29.6,6.4,.72]]){box(u,v,0,w,l,1.02,black);box(u,v-.05,1.02,w+.12,l+.2,.05,[.33,.34,.33],bsSlate);stop(u,v,w,l+.1)}
  box(-20.2,32.35,0,6.4,.7,.92,steel);box(-20.2,32.35,.92,6.5,.74,.05,[.7,.71,.7]);stop(-20.2,32.35,6.4,.75);
  box(-21.8,32.3,.97,1.3,.6,.2,trim);for(let i=0;i<9;i++)box(-22.35+i*.14,32.2,1.17,.06,.45,.012,steel);box(-21.8,32.45,2.05,1.7,.6,.45,steel);
  box(-18.2,32.3,.97,.62,.5,.4,trim);box(-18.2,32.03,1.02,.42,.02,.28,[.5,.62,.68]);box(-19.4,32.35,.97,.3,.3,.42,steel);
  box(-15.1,32.3,0,1.5,.8,2.05,trim);box(-15.1,31.88,.2,1.36,.02,1.72,[.75,.9,1]);for(let k=0;k<4;k++)for(let i=0;i<11;i++)box(-15.7+i*.12,31.85,.26+k*.42,.075,.03,.24,[[.8,.15,.12],[.2,.5,.25],[.9,.6,.15],[.2,.3,.65]][(i*3+k)%4]);stop(-15.1,32.3,1.5,.85,true);
  box(-20.2,32.72,1.5,2.6,.05,1.05,[.07,.08,.08]);for(let i=0;i<5;i++)for(const s of [-1,1])box(-20.2+s*.62,32.68,2.32-i*.17,.5+.4*speckOf(i*3+s),.01,.035,[.86,.86,.82]);
  for(let i=0;i<5;i++)for(const u of [bx-2.4+i*1.2])pouf(u,28.75,trim,.17);
  for(let i=0;i<4;i++)box(-17.6-.16*i,29.65,1.07,.1,.1,.14,[.92,.9,.84]);box(-22.6,29.6,1.07,.42,.3,.24,trim);
  person(-19.6,30.9,-19.6,29.4,'serve',0,1.02);person(-21.4,30.9,-21.4,29.4,'write',0,1.02);person(-21.4,28.75,-21.4,29.8,'sip',.43,1.02);
  // Café tables and black chairs toward the corridor.
  const cafe=(u,v,who)=>{const K=kit(u,v);K.box(0,0,.72,.9,.9,.035,[.18,.16,.15]);K.box(0,0,.03,.07,.07,.7,steel);K.box(0,0,0,.6,.6,.03,trim);stop(u,v,.9,.9);for(const s of [-1,1]){slatChair(u+s*.78,v,s*-PI/2,[.12,.12,.125]);if(s===who)person(u+s*.76,v,u,v,s>0?'type':'eat',.44,.74)}};
  cafe(-21.6,17,1);cafe(-17.6,17.6,-1);cafe(-21.4,24.9,-1);cafe(-17.2,25.2,0)
 }
 // ---- York Street stair and the way down to the basketball court.
 {
  const s=R.yorkStair,top=dcRamps.yorkStair.top;
  ground(s,bsBlock);shell(s,bsPlain,white,null);lid(s,bsPlain,white);sheet(s.u0,s.v0,s.u1,8.52,top,bsPlain,granite);flight('yorkStair',s.u0+.06,s.u1-.06);
  for(const v of [7.4,11,14.6])can(-6.2,v,s.c);
  const g=R.gymStair;ground(g,bsPlain,granite);shell(g,bsPlain,white,null);lid(g,bsPlain,white);sheet(g.u0,-8.82,g.u1,g.v1,.002,bsPlain,granite);flight('gymStair',g.u0+.06,g.u1-.06);
  for(const v of [-9,-13])can(-74.75,v,g.c)
 }
 // ---- Basketball half court.
 {
  const r=R.gym,f=r.f;floor=0;ground(r,bsMaple);shell(r,bsPlain,white,[.10,.14,.26]);lid(r,bsPlain,[.72,.73,.72]);
  for(const k of ['n','s','w','e']){const {K,L}=side(r,k),gap=k==='w'?[[0,5.05],[6.65,L]]:[[0,L]];for(const [a,b] of gap)K.box((a+b)/2,.02,f+.12,b-a,.04,1.9,[.09,.15,.34])}
  const line=(a,b,c,d)=>{const L=Math.hypot(c-a,d-b),n=Math.max(1,Math.ceil(L/2));for(let i=0;i<n;i++)bar([a+(c-a)*i/n,b+(d-b)*i/n,f+.006],[a+(c-a)*(i+1)/n,b+(d-b)*(i+1)/n,f+.006],.06,.006,[.93,.92,.88])};
  const hx=-56.5,hv=-15.5,arc=(R0,a,b,u=hx)=>{const n=26;for(let i=0;i<n;i++){const s=a+(b-a)*i/n,t=a+(b-a)*(i+1)/n;line(u-R0*Math.cos(s),hv+R0*Math.sin(s),u-R0*Math.cos(t),hv+R0*Math.sin(t))}};
  for(const p of [[-55.6,-22.4,-72.8,-22.4],[-55.6,-8.6,-72.8,-8.6],[-55.6,-22.4,-55.6,-8.6],[-72.8,-22.4,-72.8,-8.6],[-55.6,hv-1.83,-61.4,hv-1.83],[-55.6,hv+1.83,-61.4,hv+1.83],[-61.4,hv-1.83,-61.4,hv+1.83]])line(...p);
  arc(1.83,-PI/2,PI/2,-61.4);arc(6.3,-PI/2,PI/2);arc(1.25,-PI/2,PI/2);
  // Backboard, rim and net.
  box(-55.35,hv,f+3.2,.7,.12,.12,trim);box(-55.95,hv,f+2.9,.04,1.83,1.07,[.95,.96,.97]);box(-55.98,hv,f+3.05,.02,.6,.45,[.8,.14,.1]);box(-55.985,hv,f+3.09,.022,.5,.37,[.95,.96,.97]);
  {const K=kit(-56.36,hv),q=(r0,h)=>turnRing(r0,h,16);K.rows([q(.225,f+3.03),q(.245,f+3.05),q(.225,f+3.07),q(.21,f+3.05),q(.225,f+3.03)],[.85,.28,.08]);
  for(let i=0;i<12;i++)for(const s of [-1,1]){const a=i*PI/6,b=a+s*.45,p=(r0,t,h)=>[-56.36+r0*Math.cos(t),hv+r0*Math.sin(t),f+h];bar(p(.22,a,3.04),p(.12,b,2.62),.012,.012,[.95,.95,.93])}}
  for(const u of [-59.5,-64.5,-69.5])for(const v of [-19.6,-15.5,-11.4])strip(u,v,r.c,2.6);
  for(const [u,v] of [[-57.2,-21.9],[-57.7,-22],[-72.9,-9.2]])kit(u,v).rows(Array.from({length:7},(_,i)=>{const t=-PI/2+i*PI/6;return turnRing(Math.max(.005,.12*Math.cos(t)),f+.12+.12*Math.sin(t),12)}),[.82,.36,.12]);
  box(-68,-8.5,f,3,.36,.44,oak,bsBeam);stop(-68,-8.5,3,.36);
  floor=f;person(-63.2,-13.6,-57,-15.5,'talk',0,1);person(-61,-17.9,-63.2,-13.6,'phone',0,1);person(-68.6,-8.6,-64,-15,'sip',.44,.6);floor=0
 }
 // ---- Theater: pale panelled walls, wooden seats on a steep rake and a black stage.
 {
  const r=R.theater,f=r.f,s=dcRamps.theater,pr=-98.8,rows=8,D=(s.to-s.from)/rows,pale=[.80,.785,.74];
  sheet(r.u0,r.v0,r.u1,r.v1,f,bsPlain,[.72,.68,.60]);sheet(-89.45,r.v0,r.u1,r.v1,.002,bsPlain,[.52,.40,.28]);
  for(const k of ['n','s','w','e'])wall(r,k,bsPlain,k==='w'?[.07,.07,.075]:pale,null);
  sheet(pr,r.v0,r.u1,r.v1,r.c,bsPlain,shade(grey,1.1));sheet(r.u0,r.v0,pr,r.v1,r.c,bsPlain,[.05,.05,.055]);
  for(const k of ['n','s']){
   const {K,L}=side(r,k),x=u=>k==='n'?u-r.u0:r.u1-u;
   for(let j=0;j<10;j++)K.box(x((pr+r.u1)/2),.012,f+.5*j+.48,r.u1-pr,.02,.014,shade(pale,.55));
   for(let i=1;i<6;i++)K.box(x(pr+i*1.9),.012,f,.014,.02,r.c-f,shade(pale,.62));
   K.box(x((r.u0+pr)/2),.05,f,pr-r.u0,.1,r.c-f,[.075,.077,.082]);
   K.box(x(pr),.28,f,.3,.56,r.c-f,shade(pale,.9));
   for(let i=0;i<4;i++){const q=x(-97.6+i*1.5);K.box(q,.16,f+2.2,.05,.05,2.4,black);K.box(q,.2,f+3.1,.6,.05,.05,black);K.box(q+.24,.26,f+2.9,.16,.2,.26,trim)}
  }
  box(pr,(r.v0+r.v1)/2,r.c-.55,.3,r.v1-r.v0,.55,shade(pale,.85));
  // Oak back wall and ceiling over the last rows, with the control window.
  {const {K,L}=side(r,'e');K.box(4.95,.03,0,7.2,.06,2.9,oak,bsBeam);K.box(5.2,.07,1.5,2.4,.04,.5,[1.35,1.32,1.2]);for(const q of [3.1,7.3])for(let i=0;i<4;i++)K.box(q,.07,1.45+i*.16,1.1,.03,.05,trim)}
  box(-89.6,(r.v0+r.v1)/2,r.c-.14,3.1,r.v1-r.v0-.1,.12,shade(oak,1.05),bsBeam);
  const a0=r.v0+1.55,a1=r.v1-.35;
  for(let i=0;i<rows;i++){
   const h=s.top-(i+1)*(s.top-s.low)/rows,u=-(s.from+(i+.5)*D);
   box(u,(a0+a1)/2,f-.02,D+.002,a1-a0,h-f+.02,[.24,.235,.23]);box(u+D/2-.02,(a0+a1)/2,h,.04,a1-a0,.012,steel);
   const n=9;for(let j=0;j<n;j++){
    const v=a0+.42+j*(a1-a0-.75)/(n-1),S=kit(u+.08,v,PI/2),c=shade([.86,.62,.36],.93+.14*speckOf(i*9+j));
    S.box(0,.2,h+.4,.52,.05,.5,c,bsOak);S.box(0,.24,h+.36,.46,.02,.56,shade(c,.7),bsOak);S.box(0,.02,h+.38,.5,.4,.06,c,bsBeam);S.box(0,.12,h,.05,.2,.4,black);S.box(.28,.06,h+.2,.04,.4,.42,black);if(j===0)S.box(-.28,.06,h+.2,.04,.4,.42,black)
   }
   // Two lit steps of the side aisle to every row.
   for(let k=0;k<2;k++){const H=s.top-(i*2+k+1)*(s.top-s.low)/rows/2,U=-(s.from+(i*2+k+.5)*D/2),w=a0-r.v0;box(U,r.v0+w/2,f-.02,D/2+.002,w-.02,H-f+.02,[.62,.45,.27]);box(U-D/4+.012,r.v0+w/2,H-.05,.03,w-.1,.03,[1.7,1.45,1.0])}
  }
  bar([-s.from,r.v0+.1,s.top+.95],[-s.to,r.v0+.1,s.low+.95],.05,.06,oak,bsBeam);
  dcBlocks.push([-(s.from+s.to)/2,(a0+a1)/2,s.to-s.from,a1-a0,false]);
  // Rigging, stage lights and a rehearsal in progress.
  for(let i=0;i<4;i++)bar([r.u0+.8+i*1.4,r.v0+.2,r.c-.45],[r.u0+.8+i*1.4,r.v1-.2,r.c-.45],.05,.05,steel);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){const u=r.u0+.8+i*1.4,v=r.v0+1.4+j*1.9;box(u,v,r.c-.78,.2,.2,.28,trim);box(u,v,r.c-.795,.16,.16,.016,[[1.8,1.6,1.1],[1.6,1.7,1.9]][(i+j)%2])}
  for(const u of [-96.5,-94,-91.8])for(const v of [-10.6,-8.3,-6])can(u,v,r.c-(u>-92?.15:0));
  // The stage is seen from the top row, more than one storey up.
  kitOf.here.near=6;floor=f;slatChair(-101.6,-7,-1.1,oak);slatChair(-102,-9.6,-2,oak);kit(-101,-5.4).box(0,0,.02,.5,.4,1.1,trim);stop(-101,-5.4,.5,.4);
  person(-101.4,-8.4,-94,-8.4,'talk',0,1);person(-102.6,-7.2,-101.4,-8.4,'read',0,1);floor=0;
  floor=s.top-3*(s.top-s.low)/rows;person(-(s.from+2.42*D),-7.6,-101,-7.6,'write',.44,.6);floor=0;kitOf.here.near=2.6
 }
 // ---- Innovation studio: long work tables, printers and a screen.
 {
  const r=R.studio;ground(r,bsPlain,[.56,.565,.56]);lid(r,bsPlain,[.34,.35,.36]);shell(r,bsPlain,white);field(r,'e',-29,-22,.3,2.4);
  for(let u=r.u0+2.5;u<r.u1;u+=3.8)box(u,-24.5,r.c-.2,.24,13,.2,shade(grey,1.3));for(const v of [-28.6,-24.6,-20.6])for(const u of [-112,-106,-100])strip(u,v,r.c-.2,3);
  const bench=(u,v,L)=>{box(u,v,.84,L,1.1,.06,shade(oak,1.15),bsBeam);for(const x of [-1,1])for(const z of [-1,1])box(u+x*(L/2-.1),v+z*.45,0,.07,.07,.84,trim);box(u,v,.2,L-.3,.8,.03,steel);stop(u,v,L,1.1);for(let i=0;i<Math.floor(L/1.1);i++)for(const z of [-1,1])pouf(u-L/2+.7+i*1.1,v+z*.85,[.13,.14,.15],.17)};
  bench(-110.6,-27,4.4);bench(-110.6,-22.8,4.4);bench(-103,-27,4.4);bench(-103,-22.8,4.4);
  person(-111.4,-26.15,-111.4,-27.4,'type',.43,.88);person(-109.2,-27.85,-109.2,-26.6,'write',.43,.88);person(-103.6,-26.15,-103.6,-27.4,'type',.43,.88);person(-111,-21.9,-111,-23,'read',.43,.88);
  // A laser cutter, a rack of sheet stock and a whiteboard on wheels.
  box(-97.3,-20.4,0,1.5,1.1,.9,[.8,.82,.83]);box(-97.3,-20.4,.9,1.4,1,.12,[.16,.3,.42]);stop(-97.3,-20.4,1.5,1.1);for(let i=0;i<7;i++)box(-115.2+i*.09,-19.4,0,.03,1.6,1.1+.1*(i%3),[oak,[.86,.86,.84],[.2,.45,.7],trim][i%4]);stop(-114.9,-19.4,.8,1.7);
  box(-111.6,-19.2,.7,2.2,.05,1.25,[.95,.96,.96]);for(const x of [-1,1]){box(-111.6+x*1.12,-19.2,.05,.05,.05,1.95,trim);box(-111.6+x*1.12,-19.2,.05,.05,.6,.05,trim)}for(let i=0;i<4;i++)box(-112.2+.3*(i%2),-19.235,1.7-i*.2,.7+.3*speckOf(i),.01,.02,[[.1,.25,.6],[.7,.1,.1]][i%2]);stop(-111.6,-19.2,2.3,.5);
  // Printers on a shelf along the far wall, tools on a board and spools of color.
  box(-106,-30.6,0,14,.7,.9,[.86,.87,.86]);box(-106,-30.6,.9,14.1,.74,.04,[.4,.41,.42]);stop(-106,-30.6,14,.75);
  for(let i=0;i<5;i++){const u=-111.6+i*1.5;for(const x of [-.24,.24])box(u+x,-30.6,.94,.05,.44,.62,trim);box(u,-30.6,1.52,.53,.44,.06,trim);box(u,-30.6,.94,.53,.46,.07,trim);box(u,-30.55,1.3,.44,.05,.04,steel);box(u,-30.6,1.01,.18,.18,.05+.05*i,[[.9,.4,.1],[.1,.5,.8],[.9,.85,.2],[.3,.7,.35],[.8,.2,.4]][i])}
  const {K}=side(r,'n');K.box(16.6,.03,1.05,3.6,.05,1.2,[.62,.47,.3]);for(let i=0;i<14;i++)K.box(15.1+(i%7)*.48,.07,1.2+(i>6?.55:0),.07+.05*(i%3),.03,.34,[steel,[.7,.15,.1],trim][i%3]);
  for(let i=0;i<8;i++)K.box(4.6+i*.34,.12,1.75,.26,.14,.26,[[.9,.4,.1],[.1,.5,.8],[.9,.85,.2],[.3,.7,.35],[.8,.2,.4],[.92,.92,.9],[.1,.1,.1],[.5,.3,.7]][i]);K.box(5.8,.12,1.7,2.9,.2,.04,trim);
  const w=side(r,'w').K;w.box(6.5,.04,1,3.4,.06,1.9,trim);w.box(6.5,.075,1.06,3.28,.01,1.78,[.62,.8,1.02]);for(let i=0;i<4;i++)w.box(5.4+i*.7,.085,1.3,.4,.01,.3+.25*i,[1.1,.72,.25])
 }
 // ---- Pottery studio: wheels, a wedging table, kilns and shelves of drying pots.
 {
  const r=R.clay,clay=[.70,.62,.53],terra=[.66,.36,.22];ground(r,bsPlain,[.50,.485,.46]);lid(r,bsPlain,white);shell(r,bsPlain,white);field(r,'n',-131,-125,.3,2.4);
  for(const u of [-129.6,-125])for(const v of [-18.6,-12])strip(u,v,r.c,3,true);
  const pot=(u,v,h,i,s=1)=>{const t=[[.07,.11,.12,.08,.09],[.05,.08,.13,.12,.05],[.09,.13,.14,.15,.15],[.05,.06,.06,.1,.06]][i%4],K=kit(u,v);K.rows(t.map((q,j)=>turnRing(q*s,h+j*.07*s,10)).concat([turnRing(.6*t[4]*s,h+.26*s,10)]),[[.86,.82,.74],terra,[.32,.42,.46],clay,[.22,.2,.19]][(i*3)%5])};
  for(const [u,v,a] of [[-130.4,-11,0],[-130.4,-13.2,0],[-130.4,-15.4,0]]){
   const K=kit(u,v,a);K.rows([turnRing(.36,.1,16),turnRing(.38,.5,16),turnRing(.36,.56,16),turnRing(.24,.56,16)],[.32,.34,.36]);K.rows([turnRing(.17,.57,16),turnRing(.17,.6,16),turnRing(.01,.6,16)],steel);pot(u,v,.6,Math.round(-v)%4,.9);stop(u,v,.72,.72);pouf(u+.85,v,shade(oak,.8),.17);
   if(v!==-13.2)person(u+.82,v,u,v,'write',.43,.6)
  }
  box(-126.6,-11.6,.78,1.3,2.6,.1,[.86,.8,.68]);for(const x of [-1,1])for(const z of [-1,1])box(-126.6+x*.52,-11.6+z*1.1,0,.1,.1,.78,oak,bsOak);stop(-126.6,-11.6,1.3,2.6);for(let i=0;i<4;i++)box(-126.8+.3*(i%2),-12.4+i*.45,.88,.22,.2,.16,clay);
  for(const v of [-19.6,-17.9]){kit(-124.2,v).rows([turnRing(.5,.12,10),turnRing(.52,.2,10),turnRing(.52,.9,10),turnRing(.5,.96,10),turnRing(.01,1,10)],steel);stop(-124.2,v,1,1)}
  for(let q=0;q<3;q++){const v=-19.6+q*0,u=-131.4+q*0;if(q)continue;for(const h of [.3,.8,1.3,1.8]){box(-129,-20.6,h,4.6,.5,.04,oak,bsBeam);for(let i=0;i<11;i++)pot(-131+i*.41,-20.6,h+.04,i+Math.round(h*7),.8)}for(const e of [-2.3,0,2.3])box(-129+e,-20.6,0,.05,.5,2,trim);stop(-129,-20.6,4.6,.55,true)}
 }
 deepLibrary({at,kitOf,side,run,wall,cuts,walnut,bar});
 batch=saved;
 const X=u=>(u+135)/132*512,Z=v=>(v+32)/68*512;
 bakeShade(deepShadeLayer,dcShades.map(([u,v,L,D,k])=>[X(u-L/2),Z(v-D/2),X(u+L/2),Z(v+D/2),k]))
}
// The Spitzer Library: dark panelled cases with sash windows between them, white coffers
// open to a skylight, long tables with pleated lamps and rose armchairs on a ribbed rug.
function deepLibrary({at,kitOf,side,run,wall,cuts,walnut,bar}){
 const {face,sheet,kit,stop,box,pillow,slatChair,person,speckOf,turnRing}=kitOf,r=dcRooms.library,F=r.f,top=2.62,cream=[.93,.915,.86],brass=[.78,.58,.26],cherry=[.47,.225,.125],rose=[.66,.445,.375],spines=[[.36,.10,.09],[.12,.24,.17],[.13,.17,.30],[.45,.36,.22],[.22,.12,.09],[.40,.17,.10],[.10,.10,.11],[.55,.50,.40],[.18,.30,.32]];
 sheet(r.u0,r.v0,r.u1,r.v1,F,bsMaple,[.80,.80,.78]);
 sheet(-93.6,10.6,-80.4,17.4,F+.012,bsRug,[1.12,1.05,.88]);
 for(const k of ['n','s','w','e']){
  const {K,L}=side(r,k);wall(r,k,bsOak,walnut,null);
  const doors=cuts(r,k),n=Math.round(L/2.2),w=L/n;
  K.box(L/2,.2,F+top,L,.4,.16,walnut,bsBeam);K.box(L/2,.25,F+top+.16,L,.5,.07,shade(walnut,1.2),bsBeam);
  face(K.P(0,F+top+.23,.02),K.P(L,F+top+.23,.02),K.P(L,r.c,.02),K.P(0,r.c,.02),bsPlain,cream);
  for(let i=0;i<n;i++){
   const x=(i+.5)*w;if(doors.some(([a,b])=>b>x-w/2-.1&&a<x+w/2+.1)){for(const [a,b,h,t] of doors){for(const s of [a-.1,b+.1])K.box(s,.12,F,.2,.24,2.3,walnut,bsOak);K.box((a+b)/2,.12,F+2.16,b-a+.4,.24,top-2.16,walnut,bsBeam)}continue}
   K.box(x-w/2,.2,F,.2,.42,top,shade(walnut,1.12),bsOak);if(i===n-1)K.box(x+w/2,.2,F,.2,.42,top,shade(walnut,1.12),bsOak);
   if(i%3===1&&(k==='s'||k==='n')){
    // Sash window over a panelled seat.
    const h=F+.92,t=F+2.3,a=.62;K.box(x,.12,F,w-.2,.24,.86,walnut,bsOak);K.box(x,.25,F+.16,w-.6,.03,.54,shade(walnut,1.18),bsOak);K.box(x,.2,F+.86,w-.2,.44,.06,shade(walnut,1.2),bsBeam);
    face(K.P(x-a,h,.03),K.P(x+a,h,.03),K.P(x+a,t,.03),K.P(x-a,t,.03),bsPlain,[1.34,1.42,1.5]);
    for(let j=0;j<=4;j++)K.box(x-a+j*a/2,.05,h,j%4?.03:.09,.05,t-h,[.24,.12,.07]);for(let j=0;j<=6;j++)K.box(x,.055,h+(t-h)*j/6-.015,2*a,.05,j===3?.06:.03,[.24,.12,.07]);
    for(const s of [-1,1])K.box(x+s*(w/2-.24),.12,F+.92,.28,.24,1.7,walnut,bsOak);K.box(x,.12,t,w-.2,.24,F+top-t,walnut,bsBeam);
    continue
   }
   // Panelled cupboard below, four shelves of books above in three bays.
   K.box(x,.17,F,w-.2,.34,.78,walnut,bsOak);K.box(x,.2,F+.78,w-.18,.42,.05,shade(walnut,1.25),bsBeam);
   for(let j=0;j<3;j++){const q=x+(j-1)*(w-.24)/3;K.box(q,.345,F+.14,(w-.24)/3-.12,.02,.5,shade(walnut,1.2),bsOak)}
   face(K.P(x-w/2+.1,F+.83,.05),K.P(x+w/2-.1,F+.83,.05),K.P(x+w/2-.1,F+top,.05),K.P(x-w/2+.1,F+top,.05),bsPlain,[.11,.05,.03]);
   for(let j=0;j<4;j++){
    const h=F+.83+j*.445;if(j)K.box(x,.18,h-.02,w-.2,.27,.03,walnut,bsBeam);
    for(let b=0;b<3;b++){const p=x-w/2+.13+b*(w-.24)/3,W=((w-.24)/3-.05)*(.72+.27*speckOf(i*7+j*3+b)),set=Math.floor(speckOf(i*5+j*11+b*3)*9);
     // Runs of matching bindings, broken by odd volumes.
     for(let y=0,m=0;y<W-.03;m++){const g=speckOf(i*31+j*17+b*7+m*1.7),e=.034+.03*g,H=.24+.1*speckOf(m*3.1+i+j*5),z=.24+.035*g,c=shade(spines[(g>.72?m*4+b:set+Math.floor(m/6))%9],.8+.4*g);face(K.P(p+y,h+.012,z),K.P(p+y+e-.004,h+.012,z),K.P(p+y+e-.004,h+H,z),K.P(p+y,h+H,z),bsPlain,c);if(j<3)face(K.P(p+y,h+H,.07),K.P(p+y+e-.004,h+H,.07),K.P(p+y+e-.004,h+H,z),K.P(p+y,h+H,z),bsPlain,[.6,.56,.47]);if(g>.45)face(K.P(p+y+.004,h+H*.72,z+.002),K.P(p+y+e-.008,h+H*.72,z+.002),K.P(p+y+e-.008,h+H*.8,z+.002),K.P(p+y+.004,h+H*.8,z+.002),bsPlain,[.62,.5,.26]);y+=e}}
   }
   for(const s of [-1,1])K.box(x+s*(w-.24)/6,.19,F+.83,.05,.28,top-.83,walnut,bsOak)
  }
 }
 // White beams, and coffers that rise to frosted skylights in the middle of the room.
 const us=[r.u0,-94.6,-90.8,-87,-83.2,-79.4,r.u1],vs=[r.v0,10.6,14,17.4,r.v1],high=r.c+1.35;
 for(let i=0;i<us.length-1;i++)for(let j=0;j<vs.length-1;j++){
  const lit=i>0&&i<us.length-2&&j>0&&j<vs.length-2,a=us[i]+(i?.16:0),b=us[i+1]-(i<us.length-2?.16:0),c=vs[j]+(j?.16:0),d=vs[j+1]-(j<vs.length-2?.16:0);
  if(!lit){sheet(a,c,b,d,r.c-.02,bsPlain,cream);continue}
  for(const [p,q] of [[[a,c],[b,c]],[[b,c],[b,d]],[[b,d],[a,d]],[[a,d],[a,c]]])face(at(...p,r.c+.01),at(...q,r.c+.01),at(...q,high),at(...p,high),bsPlain,[1.04,1.03,.98]);
  sheet(a,c,b,d,high,bsPlain,[1.32,1.38,1.42])
 }
 for(const u of us.slice(1,-1))box(u,(r.v0+r.v1)/2,r.c-.28,.32,r.v1-r.v0,.3,cream);for(const v of vs.slice(1,-1))box((r.u0+r.u1)/2,v,r.c-.268,r.u1-r.u0,.32,.28,cream);
 // Brass lamp with a pleated cream shade.
 const lamp=(u,v,h)=>{const K=kit(u,v);K.rows([turnRing(.1,h,12),turnRing(.09,h+.03,12),turnRing(.03,h+.06,12),turnRing(.028,h+.4,12)],brass);K.box(0,0,h+.08,.05,.05,.2,[.07,.06,.06]);
  const n=36,ring=(q,y)=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n,p=q*(1+.022*(i%2?1:-1));return [p*Math.sin(a),y,p*Math.cos(a)]});K.rows([ring(.25,h+.36),ring(.14,h+.62)],[1.62,1.5,1.2],matte);K.rows([ring(.145,h+.62),ring(.02,h+.63)],[1.5,1.38,1.1])};
 const table=(u,v,n,who)=>{
  const L=.95*n+.3,h=F;box(u,v,h+.71,L,1.3,.05,cherry,bsBeam);box(u,v,h+.6,L-.2,1.08,.11,shade(cherry,.85),bsBeam);
  for(const x of [-1,1])for(const z of [-1,1])box(u+x*(L/2-.14),v+z*.5,h,.1,.1,.6,cherry,bsOak);for(const x of [-1,1])lamp(u+x*L*.26,v,h+.76);stop(u,v,L,1.3,false,.65);
  for(const s of [-1,1])for(let j=0;j<n;j++){const x=u+(j-(n-1)/2)*.95,q=kit(x,v+s*.86,s>0?0:PI);chair(q);stop(x,v+s*.9,.46,.44,false,.5);if(who.includes((s>0?n:0)+j))sit(x,v+s*.84,x,v,['read','type','write','type'][(j+n+s)%4])}
 };
 // Slat-back library chair with arms and a dark leather seat.
 const chair=K=>{const c=shade(cherry,1.1),h=F;K.box(0,0,h+.41,.5,.48,.05,c,bsBeam);K.box(0,-.01,h+.46,.43,.42,.03,[.07,.08,.1]);for(const x of [-.24,.24]){K.box(x,-.22,h,.045,.045,.66,c,bsOak);K.box(x,.22,h,.045,.05,1.02,c,bsOak);K.box(x,-.02,h+.66,.06,.5,.035,c,bsBeam)}K.box(0,.23,h+.94,.52,.035,.1,c,bsBeam);K.box(0,.22,h+.5,.46,.03,.05,c,bsBeam);for(let i=-3;i<=3;i++)K.box(i*.064,.225,h+.54,.036,.02,.41,c,bsOak)};
 const sit=(u,v,U,V,job)=>castAt(at(u,v,F),at(U,V,F),job,{near:2.6,when:()=>dcDeep,sit:.46,table:.76,coat:colors[Math.abs(Math.round(u*3+v))%colors.length]});
 table(-94.4,12.2,3,[0,4]);table(-94.4,16.6,3,[2,3]);table(-79.6,16.4,2,[1]);
 // Rose armchairs in fours around low tables.
 const easy=(u,v,a,who)=>{const K=kit(u,v,a),h=F;for(const s of [-1,1]){pillow(K,s*.37,-.03,h+.12,.2,.8,.5,.08,rose)}pillow(K,0,.34,h+.12,.9,.22,.8,.09,rose);pillow(K,0,-.06,h+.16,.58,.7,.32,.07,shade(rose,1.12));for(const x of [-.36,.36])for(const z of [-.34,.34])K.box(x,z,h,.05,.05,.13,[.2,.09,.05]);stop(u,v,.92,.92,false,.9);if(who)castAt(at(u-Math.sin(a)*.02,v,F),at(u+Math.sin(a)*2,v-Math.cos(a)*2,F),'read',{near:2.6,when:()=>dcDeep,sit:.46,table:.6})};
 for(const [u,who] of [[-88.6,1],[-84.4,0]]){easy(u-.75,12.6,PI+.35,who);easy(u+.75,12.6,PI-.35,0);easy(u-.75,15.4,-.35,0);easy(u+.75,15.4,.35,!who);box(u,14,F+.36,1.1,.66,.05,cherry,bsBeam);for(const x of [-1,1])for(const z of [-1,1])box(u+x*.46,14+z*.25,F,.05,.05,.36,cherry,bsOak);stop(u,14,1.1,.66,false,.6);box(u-.2,14,F+.41,.3,.22,.02,[.8,.78,.7]);box(u+.2,14.05,F+.41,.26,.2,.03,[.2,.3,.45])}
 // The librarian's desk by the door.
 box(-78.4,10.1,F,.8,2.2,1.02,walnut,bsOak);box(-78.4,10.1,F+1.02,.92,2.32,.05,cherry,bsBeam);stop(-78.4,10.1,.9,2.3,false,.8);lamp(-78.4,10.8,F+1.07);box(-78.3,9.6,F+1.07,.05,.44,.32,[.08,.09,.1]);castAt(at(-77.3,10,F),at(-79,10,F),'type',{near:2.6,when:()=>dcDeep,table:1.05})
}
// The three leaves swing by themselves as somebody walks up to them.
function drawDeepLeaves(){
 drawPorterLeaves();
 if(!dcReady||Math.abs(cam[0]-dcOrigin[0]+55)>80||Math.abs(cam[2]-dcOrigin[1]+25)>80)return;
 for(const d of dcDoors){
  const c=Math.cos(d.angle),s=Math.sin(d.angle)*-d.out,V=(d.out>0?d.v1-.07:d.v0+.07),wood=d.room==='library'?[.36,.155,.085]:[.30,.16,.10];
  const P=(x,h,z)=>{const a=(x)*c-z*s,b=x*s+z*c;return point(dcWorld(d.u-d.w+a,V+b),d.y+h)};
  const slab=(a,b,h,t,e,f,col)=>{for(const z of [e,f])quad(P(a,h,z),P(b,h,z),P(b,t,z),P(a,t,z),bsPlain,col);quad(P(b,h,e),P(b,h,f),P(b,t,f),P(b,t,e),bsPlain,shade(col,.8));quad(P(a,t,e),P(b,t,e),P(b,t,f),P(a,t,f),bsPlain,col)};
  const w=d.w*2-.02;slab(.02,w,.01,2.12,-.028,.028,wood);
  for(const z of [-1,1]){slab(.16,w-.14,.2,.86,z*.029,z*.036,shade(wood,1.3));slab(.16,w-.14,1.02,1.98,z*.029,z*.034,[1.38,1.24,.92]);for(const x of [.5])slab(.14+(w-.28)*x-.012,.14+(w-.28)*x+.02,1.02,1.98,z*.034,z*.042,wood);for(const h of [1.33,1.65])slab(.16,w-.14,h,h+.03,z*.034,z*.042,wood);slab(w-.13,w-.05,.94,1.1,z*.03,z*.075,[.72,.55,.25])}
 }
}
