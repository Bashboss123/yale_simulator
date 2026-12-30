// Shared joinery for Sterling's first-floor rooms, and the rooms without a builder
// of their own. Photographs used for looking only:
// library.yale.edu/visit-and-study/visit-information/host-event-sterling-memorial-library
//   (Lecture Hall and Memorabilia Room)
// fds.yale.edu/?p=4676 (Lecture Hall with its painted ceiling)
// news.yale.edu/2018/02/06/history-comes-alive-renovated-manuscripts-and-archives-department
// newmanarchitects.com/projects/poorvu-center-for-teaching-and-learning
// poorvucenter.yale.edu (classrooms with leaded windows on York Street)
// Heights and spacings are estimated from people and doors in those photographs.
const smlPlaster=[.965,.925,.835],smlOak=[.455,.265,.15],smlWalnut=[.29,.16,.088],smlIron=[.10,.092,.084],smlWarm=[1.72,1.60,1.32],smlPaleStone=[.86,.80,.68];
// A thin iron bar on a wall, drawn as two crossed strips.
const smlRod=(f,x,h,v,o,t=.016)=>{quad(f.at(x-t/2,h,o),f.at(x+t/2,h,o),f.at(x+t/2,h+v,o),f.at(x-t/2,h+v,o),13,smlIron);quad(f.at(x,h,o-t/2),f.at(x,h,o+t/2),f.at(x,h+v,o+t/2),f.at(x,h+v,o-t/2),13,smlIron)};
const smlArch=(o,x)=>o.top+(o.rise||0)*smlPoint((x-o.x)/(o.w/2));
function smlKit(i,B,P,stop){
 const [,a,b,c,d]=smlRooms[i],long=c-a>d-b,L=long?c-a:d-b,W=long?d-b:c-a;
 // One wall seen from the room: q runs along it, o comes out of it.
 const side=(v,line,s)=>{
  const lo=v?b:a,hi=v?d:c,at=(q,h,o=0)=>v?P(line+s*o,q,h):P(q,line+s*o,h);
  const doors=smlGaps.filter(g=>(g.i===i||g.j===i)&&g.vertical===v&&Math.abs(g.line-line)<.01).map(g=>({x:(g.l+g.r)/2,w:g.r-g.l+.06,h:-1,top:g.i===8||g.j===8?2.6:3.62}));
  return {lo,hi,at,doors,
   // Joinery fixed to the wall: a front, two ends, and a top or an underside
   // depending on which can be seen from the floor.
   box:(q,h,w,t,o,e,C)=>{
    const l=q-w/2,r=q+w/2,g=o+e,p=at(q,h,o),n=at(q,h,o+1),X=n[0]-p[0],Z=n[2]-p[2],lit=(x,z)=>shade(C,.77+.37*Math.max(0,x*.81+z*.58)),[x,z]=[at(q+1,h,o)[0]-p[0],at(q+1,h,o)[2]-p[2]];
    quad(at(l,h,g),at(r,h,g),at(r,h+t,g),at(l,h+t,g),13,lit(X,Z));
    quad(at(l,h,o),at(l,h,g),at(l,h+t,g),at(l,h+t,o),13,lit(-x,-z));quad(at(r,h,o),at(r,h,g),at(r,h+t,g),at(r,h+t,o),13,lit(x,z));
    if(h>1.65)quad(at(l,h,o),at(r,h,o),at(r,h,g),at(l,h,g),13,shade(C,.66));else if(h+t<2.4)quad(at(l,h+t,o),at(r,h+t,o),at(r,h+t,g),at(l,h+t,g),13,C)
   },
   clear:(q,w)=>q-w/2>lo-.01&&q+w/2<hi+.01&&!doors.some(g=>q+w/2>g.x-g.w/2-.16&&q-w/2<g.x+g.w/2+.16),
   block:(q,w,e)=>v?stop(line+s*e/2,q,e,w):stop(q,line+s*e/2,w,e),
   stand:(q,o)=>at(q,.05,o)}
 };
 const sides={south:side(false,b,1),north:side(false,d,-1),west:side(true,a,1),east:side(true,c,-1)};
 const face=(f,x0,x1,l0,l1,h0,h1,o,C,id,sc)=>{
  const p=[[x0,l0],[x1,l1],[x1,h1],[x0,h0]];
  for(const k of [0,1,2,2,3,0])vertex(f.at(p[k][0],p[k][1],o),p[k][0]/sc,-p[k][1]/sc,id,C)
 };
 // A wall surface with doors and arched openings left out.
 const skin=(f,h0,h1,o,C,{id=13,sc=1.5,holes=[],from=f.lo,to=f.hi}={})=>{
  const cut=[...f.doors,...holes],xs=[from,to];
  for(let x=from+4;x<to;x+=4)xs.push(x);
  for(const q of cut)for(let k=0,n=q.rise?10:1;k<=n;k++)xs.push(q.x-q.w/2+k*q.w/n);
  xs.sort((p,q)=>p-q);
  for(let k=1;k<xs.length;k++){
   const l=xs[k-1],r=xs[k],m=(l+r)/2;if(r-l<.002||l<from-.001||r>to+.001)continue;
   let p=h0,q=h0;
   for(const g of cut.filter(g=>Math.abs(m-g.x)<g.w/2).sort((x,y)=>x.h-y.h)){
    if(Math.min(g.h,h1)>Math.max(p,q)+.002)face(f,l,r,p,q,Math.min(g.h,h1),Math.min(g.h,h1),o,C,id,sc);
    p=Math.max(p,smlArch(g,l));q=Math.max(q,smlArch(g,r))
   }
   if(Math.max(p,q)<h1-.002)face(f,l,r,p,q,h1,h1,o,C,id,sc)
  }
 };
 // Straight pieces of a wall between doors and openings that reach height h.
 const runs=(f,h,holes=[])=>{
  const out=[];let x=f.lo;
  for(const g of [...f.doors,...holes].filter(g=>g.h<h&&smlArch(g,g.x)>h).sort((p,q)=>p.x-q.x)){if(g.x-g.w/2>x+.05)out.push([x,g.x-g.w/2]);x=Math.max(x,g.x+g.w/2)}
  if(f.hi>x+.05)out.push([x,f.hi]);return out
 };
 const rail=(f,h,t,o,e,C,holes)=>{for(const [l,r] of runs(f,h+t/2,holes))f.box((l+r)/2,h,r-l,t,o,e,C)};
 // A low row of carved leaves on top of joinery.
 const crest=(f,l,r,h,o,C,v=.075,pitch=.17)=>{
  const n=Math.max(1,Math.round((r-l)/pitch)),g=(r-l)/n;
  for(let k=0;k<n;k++){const x=l+k*g;quad(f.at(x+.02,h,o),f.at(x+g-.02,h,o),f.at(x+g*.68,h+v,o),f.at(x+g*.32,h+v,o),13,k%2?C:shade(C,.88))}
 };
 // Oak panelling with a plinth, a moulded cornice and carved cresting.
 const panelling=(f,top,{o=.24,holes=[],tone=[.82,.70,.58],carved=true}={})=>{
  skin(f,.05,top,o,tone,{id:linOak,sc:1.5,holes});
  rail(f,.05,.2,o,.05,smlWalnut,holes);rail(f,top-.12,.1,o-.05,.12,smlOak,holes);rail(f,top-.02,.09,o-.12,.27,smlWalnut,holes);
  if(carved)for(const [l,r] of runs(f,top,holes))crest(f,l,r,top+.07,o+.12,smlOak)
 };
 // Stone window: glass set back in the wall, mullions, pointed heads and a deep sill.
 const glazed=(f,g,{o=.24,lights=2,bars=[],stone=smlPaleStone,glass=[1.12,1.2,1.3],back=.15,heads=true}={})=>{
  const l=g.x-g.w/2,N=g.rise?10:lights*2;
  for(let k=0;k<N;k++){
   const p=l+k*g.w/N,q=l+(k+1)*g.w/N;face(f,p,q,g.h,g.h,smlArch(g,p),smlArch(g,q),back,glass,44,1.5);
   quad(f.at(p,smlArch(g,p),back),f.at(q,smlArch(g,q),back),f.at(q,smlArch(g,q),o),f.at(p,smlArch(g,p),o),13,shade(stone,.74));
   const ring=(x,k)=>[g.x+(x-g.x)*(1+k/(g.w/2)),smlArch(g,x)+k],[A,B1]=ring(p,0),[C1,D]=ring(q,0),[E,F]=ring(q,.13),[G,H]=ring(p,.13);
   quad(f.at(A,B1,o+.02),f.at(C1,D,o+.02),f.at(E,F,o+.02),f.at(G,H,o+.02),13,stone)
  }
  for(const s of [-1,1]){
   const x=g.x+s*g.w/2;quad(f.at(x,g.h,back),f.at(x,g.h,o),f.at(x,g.top,o),f.at(x,g.top,back),13,shade(stone,s<0?.86:.95));
   f.box(x+s*.065,g.h,.13,g.top-g.h,o-.04,.06,stone)
  }
  f.box(g.x,g.h-.12,g.w+.3,.12,.12,o,stone);
  const step=g.w/lights;
  for(let k=1;k<lights;k++){const x=l+k*step;f.box(x,g.h,.09,smlArch(g,x)-g.h,back-.02,.1,stone)}
  for(const h of bars)f.box(g.x,h,g.w,.075,back-.02,.09,stone);
  // Each light ends in a small pointed head.
  for(let k=0;k<lights&&heads;k++){
   const m=l+(k+.5)*step,w=step/2-.04,y=Math.min(smlArch(g,m-w*.9),smlArch(g,m+w*.9))-(g.rise?.5:.42);
   for(const s of [-1,1])for(let j=0;j<4;j++){
    const X=t=>m+s*w*(1-t/4),Y=t=>y+.4*smlPoint(1-t/4);
    quad(f.at(X(j),Y(j),back+.05),f.at(X(j+1),Y(j+1),back+.05),f.at(X(j+1),Y(j+1)+.09,back+.05),f.at(X(j),Y(j)+.13,back+.05),13,stone)
   }
  }
 };
 // Painted timber: cross beams on stone corbels, joists between them and long
 // panels in grey green with a rust border and small ochre roundels.
 const timber=(y,bays,joists,{beam=[.40,.27,.155],field=[.33,.36,.315],rust=[.44,.235,.145],ochre=[.63,.475,.25],corbels=true,inset=.24}={})=>{
  const at=(l,w,h)=>long?P(a+l,b+w,h):P(a+w,b+l,h),box=(l,w,h,x,z,t,C)=>long?B(a+l,b+w,h,x,z,t,C):B(a+w,b+l,h,z,x,t,C);
  const flat=(l,w,x,z,h,C)=>quad(at(l-x/2,w-z/2,h),at(l+x/2,w-z/2,h),at(l+x/2,w+z/2,h),at(l-x/2,w+z/2,h),13,C);
  const mark=(l,w,r,h,C)=>quad(at(l-r,w,h),at(l,w-r,h),at(l+r,w,h),at(l,w+r,h),13,C);
  const g=L/bays,e=W/joists;
  for(let j=0;j<bays;j++)for(let k=0;k<joists;k++){
   const l=(j+.5)*g,w=(k+.5)*e,x=g-.42,z=e-.17;
   flat(l,w,g,e,y,rust);flat(l,w,x-.12,z-.12,y-.006,shade(ochre,.8));flat(l,w,x-.17,z-.17,y-.012,shade(field,(j+k)%2?.94:1.05));
   for(const t of (j+k)%2?[0]:[-.27,.27]){mark(l+t*x,w,z*.3,y-.018,ochre);mark(l+t*x,w,z*.17,y-.024,rust)}
  }
  for(let k=0;k<=joists;k++)box(L/2,clamp(k*e,.1,W-.1),y-.2,L,.15,.2,shade(beam,k%2?.95:1.04));
  for(let j=0;j<=bays;j++){
   const l=clamp(j*g,.2,L-.2);
   box(l,W/2,y-.52,.4,W,.52,beam);box(l,W/2,y-.28,.52,W,.08,shade(beam,1.2));box(l,W/2,y-.56,.27,W,.05,shade(beam,.82));
   for(let k=0;k<Math.floor(W/1.3);k++)mark(l,(k+.5)*W/Math.floor(W/1.3),.12,y-.566,shade(ochre,.9));
   if(corbels&&j&&j<bays)for(const s of [0,1])for(const [h,o,q,t] of [[.98,.17,.3,.2],[.8,.3,.4,.2],[.62,.44,.5,.12]])box(l,s?W-inset-o/2:inset+o/2,y-h,q,o,t,shade(smlPaleStone,h>.9?.88:1))
  }
 };
 const carpet=(C,h=.062)=>quad(P(a,b,h),P(c,b,h),P(c,d,h),P(a,d,h),13,C);
 return {i,a,b,c,d,L,W,long,...sides,all:Object.values(sides),face,skin,runs,rail,crest,panelling,glazed,timber,carpet}
}
// Hanging light of white glass tubes: a ring of eight around a longer lantern.
function smlTubes(P,x,z,y,top,r=.34){
 const glass=smlWarm,at=(k,R=r)=>[x+R*Math.cos(k*PI/4),z+R*Math.sin(k*PI/4)];
 smlTurned(P,x,z,7,[[y-.42,.03],[y-.42,.12,smlIron],[y-.37,.12,smlIron],[y+.1,.115,glass],[y+.12,.13,smlIron],[y+.24,.05,smlIron]]);
 smlTurned(P,x,z,3,[[y+.24,.02],[y+1.05,.05,smlIron],[y+1.12,.016,smlIron],[top,.016,smlIron]]);
 for(let k=0;k<8;k++){
  const [X,Z]=at(k),[U,V]=at(k+1);
  smlTurned(P,X,Z,5,[[y-.16,.01],[y-.155,.068,glass],[y+.16,.068,glass],[y+.21,.05,smlIron]]);
  quad(P(X,Z,y+.18),P(U,V,y+.18),P(U,V,y+.22),P(X,Z,y+.22),13,smlIron);
  if(k%2===0){quad(P(X,Z,y+.2),P(X,Z,y+.225),P(x,z,y+1.06),P(x,z,y+1.03),13,smlIron);quad(P(X,Z,y+.12),P(X,Z,y+.15),P(x,z,y+.15),P(x,z,y+.12),13,smlIron)}
 }
}
// Four square legs and a thin top.
function smlTable(B,x,z,w,l,C=smlOak,h=.76){
 B(x,z,h-.05,w,l,.05,shade(C,1.12));B(x,z,h-.14,w-.12,l-.12,.09,C);
 for(const s of [-1,1])for(const e of [-1,1])B(x+s*(w/2-.07),z+e*(l/2-.07),.062,.07,.07,h-.19,shade(C,.9))
}
// Stacking chair on bright steel, looking along +u, -u, +d or -d.
function smlStacker(B,P,x,z,f,wood,pad){
 const [fu,fd]=[[1,0],[-1,0],[0,1],[0,-1]][f],steel=[.66,.67,.68],q=(r,h,o)=>P(x+fu*o-fd*r,z+fd*o+fu*r,h);
 const box=(r,o,h,w,l,t,C)=>fd?B(x-fd*r,z+fd*o,h,w,l,t,C):B(x+fu*o,z+fu*r,h,l,w,t,C);
 box(0,.01,.43,.43,.42,.035,pad);
 for(const s of [-1,1])for(const [o,O,h,H] of [[.17,.19,.45,.06],[-.19,-.19,.76,.06],[.19,-.19,.07,.07]]){
  const r=s*.225,flat=h===H;quad(q(r-.009,h,o),q(r+.009,h,o),q(r+.009,H,O),q(r-.009,H,O),13,steel);quad(q(r,h,o-(flat?0:.009)),q(r,h+(flat?.018:0),o+(flat?0:.009)),q(r,H+(flat?.018:0),O+(flat?0:.009)),q(r,H,O-(flat?0:.009)),13,shade(steel,.8))
 }
 const back=(r,h)=>q(r,h,-.2-.045*(1-(r/.23)**2)-(h-.55)*.12);
 for(let k=0;k<3;k++){const l=-.23+k*.1534,r=l+.1534;quad(back(l,.58),back(r,.58),back(r,.86),back(l,.86),13,shade(wood,[.9,1.06,.94][k]))}
}
// A square leather club chair looking along (fu, fd).
function smlClub(B,x,z,fu,fd,C,stop){
 const box=(r,o,h,w,l,t,k)=>fd?B(x-fd*r,z+fd*o,h,w,l,t,shade(C,k)):B(x+fu*o,z+fu*r,h,l,w,t,shade(C,k));
 box(0,.04,.16,.56,.62,.17,.8);box(0,.08,.33,.54,.56,.12,1.2);box(0,-.3,.16,.8,.15,.62,1);
 for(const s of [-1,1]){box(s*.34,.05,.16,.13,.68,.42,.92);for(const e of [-.25,.3])box(s*.33,e,.06,.05,.05,.1,.35)}
 if(stop)stop(x,z,.82,.82)
}
// Lit oak wall cases with glass fronts and a carved head. Contents are drawn here.
function smlLitCases(k,f,l,r,{h=2.5,e=.58,seed=0,books=false}={}){
 const n=Math.max(1,Math.round((r-l)/1.05)),g=(r-l)/n,m=(l+r)/2,w=r-l;
 f.box(m,.05,w,.14,0,e-.03,[.10,.09,.085]);f.box(m,.19,w,.56,0,e,smlOak);f.box(m,.75,w,.06,0,e+.05,shade(smlOak,1.2));
 for(let j=0;j<n;j++)f.box(l+(j+.5)*g,.29,g-.2,.36,e,.015,shade(smlOak,.86));
 k.face(f,l,r,.81,.81,h-.3,h-.3,.26,[1.32,1.24,1.06],13,1);
 for(const x of [l,r])quad(f.at(x,.81,.26),f.at(x,.81,e),f.at(x,h-.3,e),f.at(x,h-.3,.26),13,[1.05,.98,.84]);
 quad(f.at(l,.815,.26),f.at(r,.815,.26),f.at(r,.815,e),f.at(l,.815,e),13,[1.12,1.05,.9]);
 f.box(m,h-.3,w,.3,0,e,smlOak);f.box(m,h,w,.08,0,e+.08,smlWalnut);k.crest(f,l,r,h+.07,e+.06,smlOak);
 for(let j=0;j<n;j++){
  // Pierced carving hangs below the head of each pane.
  const x=l+j*g;for(let q=0;q<4;q++){const u=x+.06+q*(g-.12)/4,v=(g-.12)/4;quad(f.at(u,h-.28,e),f.at(u+v,h-.28,e),f.at(u+v*.7,h-.4,e),f.at(u+v*.3,h-.4,e),13,shade(smlOak,q%2?1.05:.85))}
 }
 for(let j=0;j<=n;j++)f.box(clamp(l+j*g,l+.045,r-.045),.8,.075,h-1.05,e-.075,.09,shade(smlOak,j%2?1:1.12));
 const ink=[[.17,.28,.42],[.42,.16,.13],[.16,.30,.24],[.52,.40,.2],[.24,.22,.26]];
 if(books)for(let y=0;y<4;y++){
  k.face(f,l,r,.86+y*.335,.86+y*.335,.875+y*.335,.875+y*.335,e-.12,[.8,.95,.92],13,1);
  for(let j=0;j<n;j++){let x=l+j*g+.08,q=seed+y*7+j*3;while(x<l+(j+1)*g-.16){const t=.035+((q*13)%5)*.009,v=.2+((q*7)%5)*.018;if(q%9)f.box(x+t/2,.875+y*.335,t-.004,v,.3,.17,shade(ink[[0,0,2,0,4,1,0][q%7]],.9+(q%3)*.12));x+=t;q++}}
 }else for(let j=0;j<n;j++){
  // One framed sheet to a pane, with small things in front of it.
  const x=l+(j+.5)*g,q=(j*5+seed)%4,p=.29+(q%2)*.05,v=.72+(q%3)*.08,y=1.12;
  f.box(x,y-.04,2*p+.08,v+.08,.27,.02,q===1?[.13,.11,.1]:smlWalnut);
  smlPatch(f.at(x-p,y,.295),f.at(x+p,y,.295),f.at(x+p,y+v,.295),f.at(x-p,y+v,.295),3,1,1,[1.02,.98,.9]);
  for(const s of [-1,1])f.box(x+s*.24,.82,.16,.02+.03*((q+s+1)%3),.36,.13,ink[(q+s+5)%5])
 }
 f.block(m,w,e+.08)
}
// The Lecture Hall: square oak panelling under cream plaster, arched windows with
// shutters on the Wall Street side, a painted timber ceiling and stacking chairs.
function sterlingLecture(i,a,b,c,d,t,B,P,slab,stop){
 const k=smlKit(i,B,P,stop),m=(a+c)/2,top=2.95,H=7.75,walnut=[.44,.235,.13],pad=[.36,.34,.34],inside=inRoom(i);
 k.carpet([.72,.51,.30]);
 const arches=[54.4,58.4,62.4].map(x=>({x,w:1.9,h:1.05,top:2.55,rise:1.05})),high=[56.4,60.4,64.4].flatMap(x=>[-.3,.3].map(s=>({x:x+s,w:.42,h:5.3,top:6.1,rise:.24}))),grilles=[55.6,59.4,63.2].map(x=>({x,w:.72,h:4.5,top:5.4}));
 for(const f of k.all){
  const holes=f===k.east?arches:[],upper=f===k.east?[...arches,...high]:f===k.west?[...grilles,...high]:[];
  k.panelling(f,top,{holes,o:.26});k.skin(f,top,H,.2,smlPlaster,{holes:upper});
  k.rail(f,H-.62,.12,.2,.1,shade(smlPlaster,.93),[]);k.rail(f,3.35,.07,.2,.045,shade(smlPlaster,.9),upper)
 }
 for(const g of arches){
  k.glazed(k.east,g,{o:.26,lights:2,bars:[1.75]});
  // Folded shutters stand against the panelling, one leaf on each side.
  for(const s of [-1,1]){const x=g.x+s*(g.w/2+.27);k.east.box(x,.95,.42,2.15,.26,.05,walnut);for(const h of [1.05,2.05])k.east.box(x,h,.28,.85,.31,.02,shade(walnut,.8))}
 }
 for(const g of high){k.glazed(k.east,g,{o:.2,lights:1});k.glazed(k.west,g,{o:.2,lights:1})}
 for(const g of grilles){
  k.face(k.west,g.x-g.w/2,g.x+g.w/2,g.h,g.h,g.top,g.top,.142,[.06,.055,.05],13,1);
  for(let j=0;j<=5;j++){k.west.box(g.x-g.w/2+j*g.w/5,g.h,.025,g.top-g.h,.15,.03,smlIron);k.west.box(g.x,g.h+j*(g.top-g.h)/5-.01,g.w,.025,.15,.03,smlIron)}
  for(const s of [-1,1])k.west.box(g.x+s*(g.w/2+.05),g.h-.1,.12,1.1,.16,.09,smlPaleStone);for(const h of [g.h-.16,g.top])k.west.box(g.x,h,g.w+.22,.14,.16,.1,smlPaleStone)
 }
 // Plaster frames give the upper walls their raised panels.
 for(const f of [k.north,k.south])for(const x of f===k.north?[a+1.45,c-1.45]:[a+1.6,m,c-1.6])for(const s of [-1,1]){f.box(x+s*.95,3.7,.07,3.1,.2,.04,shade(smlPlaster,.92));f.box(x,s<0?3.7:6.75,1.97,.07,.2,.04,shade(smlPlaster,.92))}
 k.timber(H,6,14);
 for(const u of [a+2.6,c-2.6])for(const z of [b+2.7,b+8.1,b+13.5])smlTubes(P,u,z,5.05,H-.5);
 // Screen, lectern, control desk and two large displays.
 const N=k.north;
 N.box(m,1.72,4.98,3.14,.42,.05,[.07,.07,.075]);k.face(N,m-2.42,m+2.42,1.79,1.79,4.79,4.79,.48,[1.02,1.03,1.05],13,1);N.box(m,4.86,5.2,.16,.24,.3,[.8,.78,.72]);
 k.face(N,m-2,m+.6,4.1,4.1,4.32,4.32,.486,[.12,.24,.42],13,1);for(let j=0;j<4;j++)k.face(N,m-2,m-.1-(j%2)*.5,3.6-j*.32,3.6-j*.32,3.68-j*.32,3.68-j*.32,.486,[.42,.45,.5],13,1);k.face(N,m+.75,m+2.1,2.3,2.3,3.75,3.75,.486,[.50,.62,.66],13,1);
 B(m-.1,63.75,.06,.62,.5,.1,smlWalnut);B(m-.1,63.75,.16,.5,.4,.92,smlOak);B(m-.1,63.72,1.08,.68,.52,.05,shade(smlOak,1.2));B(m-.1,63.55,1.13,.02,.02,.24,smlIron);stop(m-.1,63.75,.68,.52);
 B(c-1.9,64.2,.06,1.7,.75,.9,smlOak);B(c-1.9,64.2,.96,1.8,.85,.05,shade(smlOak,1.2));for(const s of [-.4,.35]){B(c-1.9+s,64.25,1.16,.55,.04,.34,smlIron);B(c-1.9+s,64.3,1.01,.08,.08,.16,smlIron)}stop(c-1.9,64.2,1.8,.85);
 for(const z of [55.6,61.6]){k.west.box(z,1.35,2.25,1.29,.3,.07,[.055,.057,.062]);k.face(k.west,z-1.09,z+1.09,1.39,1.39,2.6,2.6,.375,[.11,.125,.15],13,1)}
 for(let j=0;j<7;j++)k.west.box(58.1+j*.14,.3,.07,.55,.27,.02,smlIron);
 // Carved pediment over the Memorabilia Room door, and a tall clock beside it.
 const S=k.south,g=S.doors[0];
 S.box(g.x,3.8,g.w+.7,.14,.2,.2,smlWalnut);for(const s of [-1,1])for(let j=0;j<4;j++)S.box(g.x+s*(g.w/2+.15-j*.24),3.94,.24,.1+.11*j,.22,.12,shade(smlOak,1-.05*(j%2)));S.box(g.x,3.94,.44,.5,.22,.16,shade(smlOak,1.15));k.crest(S,g.x-.24,g.x+.24,4.44,.3,smlOak,.1,.16);
 const C=53.7;S.box(C,.05,.56,.55,.26,.36,smlWalnut);S.box(C,.6,.36,1.05,.28,.28,shade(smlWalnut,1.15));S.box(C,1.65,.54,.62,.26,.34,smlWalnut);S.box(C,2.27,.62,.07,.24,.4,smlOak);k.crest(S,C-.26,C+.26,2.34,.6,smlWalnut,.1,.13);
 smlTurned((u,v,h)=>S.at(C+u,1.96+v,.61+h),0,0,16,[[0,.21],[.012,.21,[.72,.56,.3]],[.014,.17,[.95,.91,.79]],[.016,0,[.97,.94,.84]]]);S.block(C,.62,.68);
 for(const [q,w,h] of [[-.6,.1,.02],[.9,.14,.018]])quad(S.at(C,1.96,.63),S.at(C+h,1.96,.63),S.at(C+w*Math.sin(q)+h,1.96+w*Math.cos(q),.63),S.at(C+w*Math.sin(q),1.96+w*Math.cos(q),.63),13,smlIron);
 // Rows leave the entrance side open.
 for(let r=0;r<8;r++)for(const s of [-1,1])for(let j=0;j<6;j++){
  const u=m+s*(1.05+j*.56),z=55.2+r*.93;smlStacker(B,P,u,z,2,walnut,pad);
  if((r*7+j*3+(s>0?4:0))%11===0)castAt(P(u,z,.05),P(u,z+2,.05),['write','read','type','phone'][(r+j)%4],{sit:.47,table:.66,when:inside})
 }
 for(const s of [-1,1])stop(m+s*2.45,58.45,3.36,7.05);
 castAt(P(m-.1,64.35,.05),P(m-.1,58,.05),'talk',{when:inside,near:9})
}
// Registration and reference room of Manuscripts and Archives: oak desks, glass
// shelves of finding aids lit from behind, a stair gallery and the painted ceiling.
function cowlesCenter(i,a,b,c,d,t,B,P,slab,stop){
 const k=smlKit(i,B,P,stop),top=2.9,H=7.6,inside=inRoom(i),oak=[.53,.325,.17];
 k.carpet([.71,.51,.27]);
 const arch=[27.6,31.8].map(x=>({x,w:2.5,h:1.1,top:2.75,rise:1.25}));
 for(const f of k.all){const holes=f===k.east?arch:[];k.panelling(f,top,{holes,tone:[.95,.79,.62]});k.skin(f,top,H,.2,smlPlaster,{holes});k.rail(f,H-.62,.12,.2,.1,shade(smlPlaster,.93),[])}
 for(const g of arch)k.glazed(k.east,g,{lights:3,bars:[2.1]});
 k.timber(H,5,13);
 for(const u of [a+2.5,c-2.5])for(const z of [b+3.1,b+7.4])smlTubes(P,u,z,4.75,H-.5);
 // Lit shelves on both sides of the way through to the reading room.
 const S=k.south,g=S.doors[0];
 smlLitCases(k,S,a+.28,g.x-g.w/2-.3,{books:true,seed:3});smlLitCases(k,S,g.x+g.w/2+.3,c-.28,{books:true,seed:11});
 // A gallery crosses above them on carved brackets.
 const deck=3.86,out=1.35,W=c-a;
 S.box((a+c)/2,deck,W-.4,.16,.2,out-.2,oak);S.box((a+c)/2,deck-.2,W-.4,.2,out-.16,.12,shade(oak,.86));S.box((a+c)/2,deck+.16,W-.4,.06,out-.1,.16,shade(oak,1.15));
 for(let j=0;j<18;j++){const x=a+.45+j*(W-.9)/17;k.crest(S,x-.16,x+.16,deck-.19,out-.03,shade(oak,1.2),.08,.16)}
 for(const h of [.36,1.06])S.box((a+c)/2,deck+h,W-.4,.035,out-.12,.035,smlIron);
 for(let j=0;j<=44;j++)smlRod(S,a+.24+j*(W-.48)/44,deck+.2,.88,out-.1,j%11?.018:.045);
 for(let j=0;j<4;j++){const x=a+.24+(j+.5)*(W-.48)/4;for(const s of [-1,1])for(const e of [-1,1])quad(S.at(x,deck+.42,out-.1),S.at(x+s*.02,deck+.42,out-.1),S.at(x+s*.16,deck+.71+e*.01,out-.1),S.at(x+s*.14,deck+.71,out-.1),13,smlIron)}
 for(const x of [g.x-g.w/2-.2,g.x+g.w/2+.2]){S.box(x,.05,.2,3.62,.24,.36,oak);S.box(x,3.5,.26,.36,.24,.75,shade(oak,.9))}
 // The welcome desk faces the door. Staff work behind it.
 const X=50.35,z0=26.9,z1=32.4,m=(z0+z1)/2;
 B(X,m,.06,.72,z1-z0,.1,[.1,.09,.085]);B(X,m,.16,.7,z1-z0,.86,oak);B(X-.06,m,1.02,.95,z1-z0+.12,.05,oak);B(X+.52,m,.71,.55,z1-z0,.04,[.31,.26,.24]);
 for(let j=0;j<6;j++){const z=z0+(j+.5)*(z1-z0)/6;B(X-.355,z,.26,.02,(z1-z0)/6-.2,.66,shade(oak,.86))}
 stop(X+.12,m,1.3,z1-z0+.12);
 for(const z of [28.3,31]){B(X+.35,z,.79,.05,.54,.34,[.07,.075,.08]);B(X+.35,z,.75,.16,.2,.05,[.07,.075,.08]);castAt(P(X+1.2,z,.05),P(X,z,.05),z<30?'type':'phone',{sit:.47,table:.74,when:inside});B(X+1.22,z,.07,.5,.5,.36,[.14,.14,.15]);B(X+1.48,z,.45,.08,.46,.55,[.14,.14,.15])}
 for(const z of [27.4,30])B(X-.05,z,1.07,.24,.32,.035,[.9,.86,.75]);
 // Self-registration table on the courtyard side, clear of both doors.
 smlTable(B,44.35,27.3,.95,2.1,oak);stop(44.35,27.3,.95,2.1);
 for(const e of [-1,1]){const z=27.3+e*.5;B(44.2,z,.79,.05,.5,.33,[.07,.075,.08]);B(44.2,z,.76,.15,.18,.04,[.07,.075,.08]);smlStacker(B,P,45.15,z,1,[.40,.22,.12],[.22,.13,.1])}
 castAt(P(45.12,26.8,.05),P(44.2,26.8,.05),'write',{sit:.47,table:.76,when:inside});
 castAt(P(50.7,25.65,.05),P(50.7,24.6,.05),'browse',{when:inside})
}
// Shared by both parts of the teaching centre: white walls, oak skirting, a low
// ceiling with long lights, carpet tiles and stone windows to York Street. Photographs:
// poorvucenter.yale.edu/spaces and newmanarchitects.com
const poorvuWhite=[.90,.90,.885],poorvuMaple=[.86,.62,.35];
// Wall lettering drawn as strokes, since the sign textures are all in use.
const strokeLetters={'·':'1.5,1.8 1.5,2.4',W:'0,4 .8,0 1.5,2.8 2.2,0 3,4','.':'.9,0 .9,.6',S:'3,3 2,4 1,4 0,3 1,2.1 2,1.9 3,1 2,0 1,0 0,1',M:'0,0 0,4 1.5,1.6 3,4 3,0',P:'0,0 0,4 2,4 3,3 2,2 0,2',O:'0,1 0,3 1,4 2,4 3,3 3,1 2,0 1,0 0,1',R:'0,0 0,4 2,4 3,3 2,2 0,2|1,2 3,0',V:'0,4 1.5,0 3,4',U:'0,4 0,1 1,0 2,0 3,1 3,4',C:'3,3 2,4 1,4 0,3 0,1 1,0 2,0 3,1',E:'3,4 0,4 0,0 3,0|0,2 2.4,2',N:'0,0 0,4 3,0 3,4',T:'0,4 3,4|1.5,4 1.5,0',F:'3,4 0,4 0,0|0,2 2.4,2',A:'0,0 1.5,4 3,0|.6,1.4 2.4,1.4',H:'0,0 0,4|3,0 3,4|0,2 3,2',I:'1.5,0 1.5,4',G:'3,3 2,4 1,4 0,3 0,1 1,0 2,0 3,1 3,1.8 1.8,1.8',L:'0,4 0,0 3,0',D:'0,0 0,4 1.8,4 3,3 3,1 1.8,0 0,0',K:'0,0 0,4|3,4 0,2 3,0',B:'0,0 0,4 2,4 2.8,3.2 2,2.2 0,2.2|2,2.2 3,1.2 2.2,0 0,0',J:'3,4 3,1 2,0 1,0 0,1',Y:'0,4 1.5,2 3,4|1.5,2 1.5,0','/':'.6,0 2.4,4'};
function strokeText(at,text,x,y,size,c){
 const u=size/4,w=size*.14;
 [...text].forEach((ch,i)=>{
  for(const line of strokeLetters[ch]?.split('|')||[]){
   const p=line.split(' ').map(q=>q.split(',').map(Number)).map(([a,b])=>[x+(i*4.1+a)*u,y+b*u]);
   for(let k=1;k<p.length;k++){
    const [a,b]=p[k-1],[e,f]=p[k],l=Math.hypot(e-a,f-b),X=(e-a)/l*w/2,Y=(f-b)/l*w/2;
    quad(at(a-X-Y,b-Y+X),at(a-X+Y,b-Y-X),at(e+X+Y,f+Y-X),at(e+X-Y,f+Y+X),13,c)
   }
  }
 })
}
function poorvuShell(k,B,P,y,windows){
 const white2=poorvuWhite,oak=[.62,.41,.22];
 for(const f of k.all){
  const holes=windows.get(f)||[];k.skin(f,.05,y,.2,white2,{holes});k.rail(f,.05,.13,.2,.025,oak,holes);
  for(const g of holes){
   // Square stone lights with dark casements. The street trees show through clear glass.
   const mid=g.h+(g.top-g.h)*.5,dark=[.20,.15,.115];
   k.glazed(f,g,{o:.2,lights:3,bars:[mid],heads:false,glass:[1.5,1.62,1.68]});
   for(let q=0;q<3;q++)for(const h of [g.h,mid]){
    const x=g.x-g.w/2+(q+.5)*g.w/3,u=g.w/6-.05,v=(g.top-g.h)/2-.08,b=h+.06;
    for(const e of [-1,1])f.box(x+e*u,b,.045,v,.16,.03,dark);for(const z of [b,b+v-.045])f.box(x,z,2*u,.045,.16,.03,dark);
    for(const z of [v/3,2*v/3])k.face(f,x-u,x+u,b+z,b+z,b+z+.014,b+z+.014,.17,dark,13,1);k.face(f,x-.007,x+.007,b,b,b+v,b+v,.17,dark,13,1)
   }
  }
 }
 quad(P(k.a,k.b,y),P(k.c,k.b,y),P(k.c,k.d,y),P(k.a,k.d,y),13,[.86,.86,.845]);
 k.carpet([.44,.41,.375],.066);
 // Carpet tiles in slightly different tones keep the floor from looking like paint.
 for(let x=k.a,m=0;x<k.c-.01;x+=1.2,m++)for(let z=k.b,n=0;z<k.d-.01;z+=1.2,n++)if((m+n)%2){
  const e=Math.min(x+1.2,k.c),g=Math.min(z+1.2,k.d);quad(P(x,z,.069),P(e,z,.069),P(e,g,.069),P(x,g,.069),13,shade([.40,.375,.345],.94+((m*7+n*13)%5)*.035))
 }
}
const smlLed=(P,y,x,z,l,v)=>quad(P(x-(v?.05:l/2),z-(v?l/2:.05),y-.012),P(x+(v?.05:l/2),z-(v?l/2:.05),y-.012),P(x+(v?.05:l/2),z+(v?l/2:.05),y-.012),P(x-(v?.05:l/2),z+(v?l/2:.05),y-.012),13,[1.95,1.97,2]);
// Glass front from (x0,z) to (x1,z) with an open oak doorway at x=door.
function poorvuGlass(B,P,stop,x0,x1,z,door,y){
 const folding=poorvuGlass.into>0,frame=folding?[.42,.44,.46]:[.30,.31,.32],oak=folding?[.42,.44,.46]:poorvuMaple,m=(x0+x1)/2,w=x1-x0,half=.72;
 B(m,z,2.72,w,.14,y-2.72,[.95,.95,.935]);B(m,z,2.64,w,.1,.09,oak);
 for(const [l,r] of [[x0,door-half],[door+half,x1]]){
  if(r-l<.3)continue;
  B((l+r)/2,z,.06,r-l,.08,.09,frame);stop((l+r)/2,z,r-l,.1);
  const n=Math.max(1,Math.round((r-l)/(folding?1:1.5)));
  // Toward York Street the glass folds away: every leaf has its own grey frame.
  for(let j=0;j<=n;j++)B(l+j*(r-l)/n,z,.1,folding?.13:.035,.07,2.55,frame);
  if(folding){B((l+r)/2,z,.1,r-l,.07,.13,frame);B((l+r)/2,z,2.5,r-l,.07,.14,frame)}
  // A row of pale dots marks the glass at eye level.
  for(let q=l+.15;q<r-.1;q+=.22)quad(P(q,z,1.3),P(q+.09,z,1.3),P(q+.09,z,1.36),P(q,z,1.36),13,[.86,.92,.93])
 }
 for(const s of [-1,1])B(door+s*half,z,.06,.1,.16,2.6,oak);
 // The door leaf stands open against the glass inside.
 B(door+half+.06,z+(poorvuGlass.into||1)*.5,.08,.045,.92,2.5,shade(oak,.92))
}
function poorvuRound(B,P,x,z,r=.62,h=.74){
 smlTurned(P,x,z,18,[[h-.035,r],[h,r,[.80,.80,.785]],[h+.001,0,[1,1,.985]]]);smlTurned(P,x,z,8,[[.12,.035],[h-.03,.035,[.62,.63,.64]]]);
 for(const s of [0,1])B(x,z,.066,s?.07:r*1.3,s?r*1.3:.07,.05,[.62,.63,.64])
}
// Moulded shell chair with a bentwood back.
function poorvuShellChair(B,P,x,z,fu,fd,stop){
 const wool=[.66,.61,.555],wood=[.42,.225,.115],steel=[.6,.61,.62],q=(r,h,o)=>P(x+fu*o-fd*r,z+fd*o+fu*r,h);
 const rows=[[.33,.34,.39],[-.02,.37,.36],[-.25,.36,.42],[-.36,.33,.6],[-.42,.24,.84]];
 for(let j=1;j<rows.length;j++){
  const [o,w,h]=rows[j-1],[O,W,H]=rows[j];
  quad(q(-w+.08,h+.05,o),q(w-.08,h+.05,o),q(W-.08,H+.05,O+.03),q(-W+.08,H+.05,O+.03),13,shade(wool,j<3?1.08:.96));
  quad(q(-w+.08,h,o-.02),q(w-.08,h,o-.02),q(W-.08,H,O-.03),q(-W+.08,H,O-.03),13,shade(wood,.9));
  for(const s of [-1,1]){const up=j<4?.17:.06,lift=j<2?.1:up;quad(q(s*(w-.08),h+.05,o),q(s*(W-.08),H+.05,O+.03),q(s*(W+.05),H+up,O),q(s*(w+.05),h+lift,o),13,shade(wool,1.02));quad(q(s*(w-.08),h,o),q(s*(W-.08),H,O),q(s*(W+.06),H+up,O),q(s*(w+.06),h+lift,o),13,wood)}
 }
 for(const s of [-1,1])for(const [o,e] of [[.2,.3],[-.2,-.34]])quad(q(s*.2,.36,o),q(s*.22,.36,o),q(s*.31,.06,e),q(s*.29,.06,e),13,steel),quad(q(s*.2,.36,o),q(s*.2,.36,o+.02),q(s*.29,.06,e+.02),q(s*.29,.06,e),13,steel);
 stop(x,z,.74,.74)
}
const smlScreen=(k,f,x,h,w)=>{f.box(x,h,w,w*.57,.21,.06,[.06,.063,.07]);k.face(f,x-w/2+.04,x+w/2-.04,h+.04,h+.04,h+w*.57-.04,h+w*.57-.04,.275,[.26,.46,.70],13,1);k.face(f,x-w*.4,x+w*.1,h+w*.38,h+w*.38,h+w*.43,h+w*.43,.28,[1,1,1],13,1);for(let j=0;j<3;j++)k.face(f,x-w*.4,x-w*(.02+j*.05),h+w*(.28-j*.07),h+w*(.28-j*.07),h+w*(.3-j*.07),h+w*(.3-j*.07),.28,[.82,.9,1],13,1)};
const smlBoard=(k,f,x,h,w,v=1.25)=>{f.box(x,h-.03,w+.06,v+.06,.2,.03,[.62,.63,.64]);k.face(f,x-w/2,x+w/2,h,h,h+v,h+v,.235,[1.03,1.04,1.05],13,1);for(let j=0;j<5;j++)k.face(f,x-w*.42,x-w*.42+w*(.2+((j*7)%5)*.07),h+v-.2-j*.17,h+v-.2-j*.17,h+v-.17-j*.17,h+v-.17-j*.17,.24,[[.16,.28,.5],[.55,.16,.14],[.14,.36,.24]][j%3],13,1)};
// Poorvu Center: an open hall between glass-fronted classrooms, with lounge seats.
function poorvuCenter(i,a,b,c,d,t,B,P,slab,stop){
 const k=smlKit(i,B,P,stop),y=3.95,inside=inRoom(i),wood=[.70,.47,.26],grey=[.44,.44,.45],white2=poorvuWhite,orange=[.86,.27,.095];
 const york=[];for(let x=a+2.4;x<c-1;x+=3.35)if(Math.abs(x-yorkU)>2.7)york.push({x,w:2.3,h:1.15,top:3.15});
 poorvuShell(k,B,P,y,new Map([[k.north,york]]));
 // Long slim lights in three staggered lines.
 for(let x=a+15;x<c-1.4;x+=3.6)for(const [z,o] of [[77.9,0],[79.8,1.8],[81.7,.4]])if(x+o<c-1.4)smlLed(P,y,x+o,z,2.6);
 for(let x=a+3;x<c-2;x+=5.2)for(const z of [73.2,86])smlLed(P,y,x,z,2.4,true);
 // Honed limestone runs the length of the hall, between the glass fronts.
 for(let x=a;x<c-.01;x+=2.35)for(let j=0;j<3;j++)quad(P(x+.012,76.9+j*2.35,.074),P(x+2.338,76.9+j*2.35,.074),P(x+2.338,79.24+j*2.35,.074),P(x+.012,79.24+j*2.35,.074),13,shade([.90,.835,.72],.97+((x*7+j*5)%3)*.02));
 const column=(x,z)=>{B(x,z,.05,.72,.72,y-.05,white2);B(x,z,.05,.76,.76,.16,wood);stop(x,z,.76,.76)};
 for(const x of [-6.2,18.6])for(const z of [82.6])column(x,z);for(const x of [-6.2,-1.6])column(x,75.8);
 // Classrooms along York Street.
 const seat=(x,z,f,job,n)=>{smlStacker(B,P,x,z,f,wood,grey);if(job)castAt(P(x,z,.05),P(x+[1,-1,0,0][f],z+[0,0,1,-1][f],.05),job,{sit:.47,table:.74,when:inside})};
 const cell=(x0,x1,z0,z1,front,into,door,seed)=>{
  poorvuGlass.into=into;poorvuGlass(B,P,stop,x0,x1,front,door,y);
  const m=(x0+x1)/2,n=(z0+z1)/2+into*.35,len=x1-x0,tables=Math.max(1,Math.round((len-1.6)/2.9));
  for(let j=0;j<tables;j++){
   const x=x0+.9+(j+.5)*(len-1.8)/tables;
   if(seed%2){poorvuRound(B,P,x,n,.68);for(const [u,v,f] of [[-.98,0,0],[.98,0,1],[0,-.98,2],[0,.98,3]])seat(x+u,n+v,f,(j*3+seed+f)%5<2?['talk','type','read','write'][(f+j+seed)%4]:null);stop(x,n,1.5,1.5)}
   else{B(x,n,.7,1.9,.76,.035,[.97,.97,.955]);for(const s of [-1,1]){B(x+s*.75,n,.12,.05,.05,.58,[.6,.61,.62]);B(x+s*.75,n,.066,.06,.62,.05,[.2,.2,.21])}for(const s of [-.45,.45])for(const e of [-1,1])seat(x+s,n+e*.72,e<0?2:3,(j*5+seed+(s>0?1:0)+(e>0?2:0))%5<2?['type','write','talk','type'][(j+seed+(e>0?1:0))%4]:null);stop(x,n,1.9,1.25)}
  }
 };
 const wallAt=(x,z0,z1)=>{
  // Maple boards face the lounge; the other partitions are painted.
  const maple=x<6;B(x,(z0+z1)/2,.05,.14,z1-z0,y-.05,maple?poorvuMaple:white2);
  if(maple)for(let j=1;j<5;j++)B(x-.075,z0+j*(z1-z0)/5,.2,.012,.02,y-.3,[.55,.37,.19]);
  B(x,(z0+z1)/2,.05,.18,z1-z0,.13,wood);stop(x,(z0+z1)/2,.14,z1-z0)};
 for(const [x0,x1,door,s] of [[2.4,10.2,4,1],[10.2,18.6,12,2],[18.6,27,20.4,3],[27,36.8,29,4]]){cell(x0,x1,84.1,88,84,1,door,s);wallAt(x0,84,87.8)}
 wallAt(36.75,84,87.8);
 // Each classroom ends in a large screen.
 for(const x of [10.2,18.6,27,36.75]){B(x-.12,86.1,1.25,.06,1.9,1.1,[.05,.055,.06]);const z=q=>86.1+q;quad(P(x-.155,z(-.9),1.3),P(x-.155,z(.9),1.3),P(x-.155,z(.9),2.3),P(x-.155,z(-.9),2.3),13,[.20,.45,.78]);quad(P(x-.16,z(-.7),1.95),P(x-.16,z(.2),1.95),P(x-.16,z(.2),2.05),P(x-.16,z(-.7),2.05),13,[1,1,1]);for(let j=0;j<3;j++)quad(P(x-.16,z(-.7),1.78-j*.14),P(x-.16,z(.45-j*.2),1.78-j*.14),P(x-.16,z(.45-j*.2),1.82-j*.14),P(x-.16,z(-.7),1.82-j*.14),13,[.85,.92,1])}
 yorkLobby(B,P,stop,y);
 // Two rooms on the library side, clear of the stack and passage doors.
 for(const [x0,x1,door,s] of [[5.4,12.8,11.4,5],[18.9,28.2,20.4,6]]){cell(x0,x1,70,76.7,76.8,-1,door,s);for(const x of [x0,x1])wallAt(x,70.2,76.8);smlBoard(k,k.south,(x0+x1)/2-1.4,1,2.4);smlScreen(k,k.south,(x0+x1)/2+1.5,1.25,1.7)}
 // The name of the centre in dark letters on the maple boards by the stack side.
 [['POORVU CENTER',2.5],['FOR TEACHING',2.12],['AND LEARNING',1.74]].forEach(([t,h])=>strokeText((q,v)=>P(5.3,-q,v),t,-75.6,h,.24,[.16,.13,.11]));
 // An oak ceiling hangs over the lounge, with lights let into it.
 for(let j=0;j<7;j++){const z=76.2+j*.95;B(-3.8,z,3.42,11.6,.93,.1,shade(poorvuMaple,.9+((j*3)%4)*.035))}
 for(const [x,z] of [[-7.4,77.6],[-3.4,79],[.4,77.6],[-6.4,81],[-1.2,81]])smlLed(P,3.42,x,z,2.6);
 // Lounge: a curved orange settee and four shell chairs around a low table.
 const cx=-4.6,cz=86.2;
 for(let j=0;j<8;j++){
  const A=PI*(1+(j+.04)/8),Z=PI*(1+(j+.96)/8),p=(w,r,h)=>P(cx+r*Math.cos(w),cz+r*Math.sin(w),h),ring=(r0,r1,h0,h1,C)=>{quad(p(A,r0,h1),p(Z,r0,h1),p(Z,r1,h1),p(A,r1,h1),13,shade(C,1.1));quad(p(A,r0,h0),p(Z,r0,h0),p(Z,r0,h1),p(A,r0,h1),13,shade(C,.88));quad(p(A,r1,h0),p(Z,r1,h0),p(Z,r1,h1),p(A,r1,h1),13,shade(C,.8));for(const w of [A,Z])quad(p(w,r0,h0),p(w,r1,h0),p(w,r1,h1),p(w,r0,h1),13,shade(C,.7))};
  ring(1.15,1.95,.12,.44,orange);ring(1.78,2.05,.44,.8,shade(orange,.96));const w=(A+Z)/2;stop(cx+1.6*Math.cos(w),cz+1.6*Math.sin(w),.72,.72);
  if(j===2||j===5||j===6)castAt(p(w,1.42,.05),P(cx,cz,.05),['type','talk','phone'][j%3],{sit:.45,table:.64,when:inside})
 }
 B(cx,cz+.05,.1,.9,.7,.32,orange);stop(cx,cz+.05,.9,.7);
 for(const [lx,lz] of [[-3.9,73],[32.6,82.1]]){
  if(lx>0)continue;
  poorvuRound(B,P,lx,lz,.55,.44);stop(lx,lz,1,1);
  for(const [u,v,f,g] of [[-1.2,-.62,1,0],[-1.2,.62,1,0],[1.2,-.62,-1,0],[1.2,.62,-1,0]]){poorvuShellChair(B,P,lx+u,lz+v,f,g,stop);if(u*v>0)castAt(P(lx+u,lz+v,.05),P(lx,lz+v,.05),u<0?'read':'talk',{sit:.44,table:.62,when:inside})}
 }
 // Tall table with stools near the whiteboard.
 B(-8.6,73,1.02,.72,2.1,.05,wood);for(const e of [-1,1])B(-8.6,73+e*.98,.06,.7,.07,.97,wood);stop(-8.6,73,.72,2.1);
 for(const e of [-.5,.5]){B(-7.95,73+e,.7,.36,.36,.05,wood);for(const s of [-1,1])for(const q of [-1,1])B(-7.95+s*.14,73+e+q*.14,.06,.035,.035,.65,wood)}
 castAt(P(-7.95,72.5,.05),P(-8.6,72.5,.05),'type',{sit:.74,table:1.06,when:inside});
 smlBoard(k,k.west,73.2,1,2.8);smlScreen(k,k.west,85.2,1.3,1.9);smlScreen(k,k.east,74,1.3,1.9);smlBoard(k,k.east,81.6,1,2.4)
}
// Learning commons: movable white tables in rows and small groups at the windows.
function learningCommons(i,a,b,c,d,t,B,P,slab,stop){
 const k=smlKit(i,B,P,stop),y=4.3,inside=inRoom(i),wood=[.70,.47,.26],grey=[.44,.44,.45],oak=[.62,.41,.22];
 const west=[72.6,76,82,85.4].map(x=>({x,w:2.3,h:1.15,top:3.3})),york=[-21.6,-17,-12.4].map(x=>({x,w:2.6,h:1.15,top:3.3}));
 poorvuShell(k,B,P,y,new Map([[k.west,west],[k.north,york]]));
 for(let x=a+2.3;x<c;x+=3.1)for(const z of [73.3,79,84.7])smlLed(P,y,x,z,2.6,true);
 for(const x of [-13.4,-20.6])for(const z of [76.7,81.6]){B(x,z,.05,.62,.62,y-.05,poorvuWhite);B(x,z,.05,.66,.66,.13,oak);stop(x,z,.66,.66)}
 smlBoard(k,k.south,-19,1,3.4);smlScreen(k,k.south,-14.2,1.3,2.3);smlBoard(k,k.east,73.6,1,2.8);smlScreen(k,k.east,84.6,1.3,2.1);
 const jobs=['type','write','talk','read','type','phone'];
 const desk=(x,z,n)=>{
  B(x,z,.7,2.1,.8,.035,[.97,.97,.955]);
  for(const s of [-1,1]){B(x+s*.85,z,.12,.05,.05,.58,[.6,.61,.62]);B(x+s*.85,z,.066,.06,.66,.05,[.2,.2,.21])}
  for(const s of [-.5,.5])for(const e of [-1,1]){smlStacker(B,P,x+s,z+e*.74,e<0?2:3,wood,grey);if((n*3+(s>0?2:0)+(e>0?1:0))%5<2)castAt(P(x+s,z+e*.74,.05),P(x+s,z,.05),jobs[(n+(e>0?1:0)+(s>0?3:0))%6],{sit:.47,table:.74,when:inside})}
  stop(x,z,2.1,1.35)
 };
 [[-21.7,73.4],[-17.4,73.4],[-13.2,73.4],[-17.2,76.1],[-21.7,85],[-17.4,85],[-13.2,85],[-17.2,82.4]].forEach(([x,z],n)=>desk(x,z,n))
}
// The two service passages: ashlar below a ribbed plaster vault, small lanterns and
// framed prints. Both carry traffic, so nothing stands on the floor.
function sterlingPassage(i,a,b,c,d,t,B,P,slab,stop){
 const k=smlKit(i,B,P,stop),{L,W,long}=k,spring=3.95,rise=1.15,plaster=[.93,.875,.76],n=Math.round(L/3.1),g=L/n;
 const at=(l,q,h)=>long?P(a+l,b+W/2+q*W/2,h):P(a+W/2+q*W/2,b+l,h),bow=q=>spring+rise*smlPoint(q);
 floorSlabs(P,a,b,c-a,d-b);
 for(let j=0;j<n;j++){
  const l=j*g;
  for(let q=0;q<12;q++){const u=-1+q/6,v=u+1/6;quad(at(l,u,bow(u)),at(l+g,u,bow(u)),at(l+g,v,bow(v)),at(l,v,bow(v)),13,shade(plaster,.86+.14*Math.sin((q+.5)*PI/12)))}
  if(j%2===0){
   const m=l+g/2,p=(u,z,h)=>long?P(a+m+u,b+W/2+z,h):P(a+W/2+u,b+m+z,h),top=spring+rise,glow=[1.7,1.48,1.02];
   smlTurned(p,0,0,4,[[3.72,.014],[top,.014,smlIron]]);smlTurned(p,0,0,6,[[3.12,.04],[3.16,.15,smlIron],[3.19,.155,glow],[3.52,.155,glow],[3.56,.19,smlIron],[3.74,.03,smlIron]])
  }
 }
 for(let j=0;j<=n;j++){
  const l=clamp(j*g,.12,L-.12);
  for(let q=0;q<12;q++){
   const u=-1+q/6,v=u+1/6,e=(u,s,h)=>at(l+s*.13,u*.985,bow(u)-h);
   quad(e(u,-1,.12),e(u,1,.12),e(v,1,.12),e(v,-1,.12),13,smlPaleStone);for(const s of [-1,1])quad(e(u,s,0),e(u,s,.12),e(v,s,.12),e(v,s,0),13,shade(smlPaleStone,.8))
  }
  for(const f of long?[k.south,k.north]:[k.west,k.east]){const x=(long?a:b)+l;if(f.clear(x,.5)){f.box(x,3.62,.34,.2,.1,.22,smlPaleStone);f.box(x,3.82,.44,.14,.1,.32,shade(smlPaleStone,1.06));f.box(x,3.46,.2,.16,.1,.13,shade(smlPaleStone,.86))}}
 }
 for(const f of k.all){k.rail(f,.05,.24,.12,.06,shade(smlPaleStone,.86),[]);k.rail(f,3.98,.1,.12,.08,smlPaleStone,[])}
 // Leaded windows where the wall faces out, framed sheets elsewhere.
 for(const f of long?[k.south,k.north]:[k.west,k.east])for(let j=0;j<n;j++){
  const x=(long?a:b)+(j+.5)*g;if(!f.clear(x,1.9))continue;
  if(i===21&&f===k.north&&x>38.6){const w={x,w:1.7,h:1.15,top:2.5,rise:.7};k.glazed(f,w,{o:.24,lights:2,bars:[1.9]});continue}
  if((j+(f===k.north||f===k.east?1:0))%2)continue;
  const p=.42,v=.62;f.box(x,1.42,2*p+.14,v+.14,.13,.04,smlWalnut);smlPatch(f.at(x-p,1.49,.175),f.at(x+p,1.49,.175),f.at(x+p,1.49+v,.175),f.at(x-p,1.49+v,.175),3,1,1,[.98,.94,.86])
 }
}
