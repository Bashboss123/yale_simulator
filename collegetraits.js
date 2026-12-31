// What sets each residential college apart, on top of the carving they share: the hall windows
// of Trumbull, the porch of Silliman's columned hall, the carved gates of Berkeley and Hopper,
// the garlands and balcony of Timothy Dwight, and the towers of Franklin and Murray.
// Places and sizes follow the notes and the 2023 height survey in rescodata.js. The figures
// and the charges on the shields are invented.
function traitAt(ctx,u,v,out,min=3){
 const f=rescoSide(ctx,u,v,out,min);if(!f)return null;
 const a=f.at(0),b=f.at(1);return [f,(u-a[0])*(b[0]-a[0])+(v-a[1])*(b[1]-a[1])]
}
// The middle of the gate nearest to a place on a wall.
function gateMiddle(ctx,f,x){
 let best=x,far=4;
 for(let t=-3.6;t<3.7;t+=.1){const p=ctx.F.at(...f.at(x+t,.3));for(const g of gatesHere(...p)){const [k,d]=g.project(p);if(k>g.lo-2&&k<g.hi+2&&Math.abs(d)<far){far=Math.abs(d);best=x+t}}}
 return best
}
// A sheet of stone that stands a little forward of the wall, with real windows set into it.
function proudBay(ctx,f,x,w,h0,h1,d,M,holes,trim=ctx.trim){
 const g=ctx.K.frame(f.at(x-w/2,d),f.at(x+w/2,d),f.at(x,d+9));
 rescoWall(g,0,w,h0,[[0,h1],[w,h1]],holes,[],M,q=>rescoWindow(g,q,trim,q.classic));
 for(const [e,k] of [[0,.68],[w,.86]])quad(g.pt(e,h0,0),g.pt(e,h0,-d),g.pt(e,h1,-d),g.pt(e,h1,0),13,shade(trim,k*f.light));
 quad(g.pt(0,h1,0),g.pt(w,h1,0),g.pt(w,h1,-d),g.pt(0,h1,-d),13,shade(trim,1.08));return g
}
// Three shields under little arches, between two moldings.
function shieldPanel(f,x,h,w,c,seed){
 dripMold(f,x-w/2-.15,x+w/2+.15,h-.16,0,.16,.18,c);dripMold(f,x-w/2-.2,x+w/2+.2,h+1.16,0,.24,.24,c);
 quad(f.pt(x-w/2,h,.03),f.pt(x+w/2,h,.03),f.pt(x+w/2,h+1.16,.03),f.pt(x-w/2,h+1.16,.03),13,shade(c,f.light*.72));
 for(let i=0;i<3;i++){const m=x+(i-1)*w/3;stoneRib(f,[[m-w/6+.05,h],...pointedArch(m,w/3-.1,h+.72,.9,3),[m+w/6-.05,h]],.09,.03,.12,c);carvedShield(f,m,h+.48,i===1?.62:.5,.04,c,seed+i)}
}
// Slim stepped piers on both sides of a gate, each ending in a leafy pinnacle.
function gatePiers(ctx,f,x,half,h0,h1,M,c){
 for(const s of [-1,1]){
  const m=x+s*half;
  for(const [a,b,d] of [[h0,h0+(h1-h0)*.55,.62],[h0+(h1-h0)*.55,h1,.36]]){f.box(m,a,.62,b-a,0,d,M[1],M[0]);quad(f.pt(m-.36,b,d+.05),f.pt(m+.36,b,d+.05),f.pt(m+.3,b+d,.02),f.pt(m-.3,b+d,.02),13,shade(c,1.08));f.box(m,b-.14,.74,.15,0,d+.05,c)}
  crocketPinnacle(f.pt(m,h1-.1,.2),ctx.F.th,.36,.5,1.25,c,3)
 }
}
const collegeTraits={
 tc(ctx){
  const c=ctx.trim,M=rescoWalls.mixed;
  if(ctx.list.some(w=>w.mark.includes('m'))&&inside(ctx.F.at(2,9),ctx.o.p)){
   // Eight groups of four round-headed lights above the low aisle on Elm Street.
   const f=ctx.K.frame([-15.1,14.5],[19.9,14.5],[2,99]);
   for(let i=0;i<8;i++){
    const x=2.4+i*4.32;
    proudBay(ctx,f,x,2.9,4.75,8.8,.2,rescoWalls.pale,[-1.5,-.5,.5,1.5].map(t=>({x:1.45+t*.66,h:5.7,w:.5,v:2.75,k:.5,rows:7})),c);
    if(i<7)f.box(x+2.16,4.7,.5,3.9,0,.34,M[1],M[0])
   }
  }
  const g=traitAt(ctx,-17.7,20.3,[0,1],2);if(g)shieldPanel(g[0],g[0].len/2,4.15,Math.min(3,g[0].len-.4),c,4)
 },
 bkN(ctx){
  // A saint-like scholar in the niche of the gable above Cross Campus.
  const g=traitAt(ctx,21.5,17.7,[0,1]);if(g){const [f,x]=g;f.box(x,12.52,.8,.2,0,.55,ctx.trim);carvedFigure(f,x,12.72,.34,1.25,5,ctx.trim);stoneRib(f,[[x-.5,12.7],...pointedArch(x,1,13.75,1,3),[x+.5,12.7]],.13,.1,.4,ctx.trim)}
 },
 bkS(ctx){
  // Small arches on corbels below the eave of the dining hall, and the arms by the gate.
  const c=ctx.trim,g=traitAt(ctx,-1,24.3,[0,1],8);
  if(g){const f=g[0],e=ctx.list.reduce((p,w)=>Math.abs(w.cv-18.6)+Math.abs(w.cu)<Math.abs(p.cv-18.6)+Math.abs(p.cu)?w:p).e,n=Math.round(f.len/.8);dripMold(f,0,f.len,e-.55,0,.24,.22,c);for(let i=0;i<n;i++)stoneRib(f,pointedArch((i+.5)*f.len/n,f.len/n*.72,e-.95,.7,2),.1,0,.13,c)}
  const a=traitAt(ctx,12.8,24.6,[0,1],2);if(a)shieldPanel(a[0],a[1],6.1,2.7,c,7)
 },
 gh(ctx){
  const c=ctx.trim;
  for(const [v,s,M] of [[30.3,1,rescoWalls.rough],[19.3,-1,rescoWalls.orange]]){
   const g=traitAt(ctx,11.7,v,[0,s],4);if(!g)continue;const [f]=g,x=gateMiddle(ctx,f,g[1]);
   gatePiers(ctx,f,x,2.75,-1,6.4,M,c);shieldPanel(f,x,5.55,2.9,c,s>0?1:9)
  }
  // Figures at the corners of the tower toward Elm Street.
  const g=traitAt(ctx,11.7,30.3,[0,1],4);if(g)for(const s of [-1,1])canopiedFigure(g[0],g[1]+s*3.9,9.2,.05,1.5,s+4,c)
 },
 sm(ctx){
  const here=(u,v)=>inside(ctx.F.at(u,v),ctx.o.p),L=rescoTints.lime,ash=rescoWalls.ashlar,T=rescoKit(ctx),{K}=ctx;
  if(here(-62,-34)){
   // Behind the four columns: three pairs of oak doors under a row of tall windows.
   const f=K.frame([-74.4,-41],[-74.4,-25],[-99,-33]);
   proudBay(ctx,f,8,10.8,1.2,12.5,.3,ash,[5,8,11].flatMap(x=>[{x:x-2.6,h:7.1,w:1.5,v:4,n:2,rows:8}]),L);
   for(const x of [5,8,11]){
    f.box(x,1.2,1.7,3.7,.3,.34,[.30,.18,.10]);for(const s of [-1,1])for(const h of [1.45,2.65,3.85])f.box(x+s*.41,h,.56,h>3?.8:1,.34,.36,[.22,.13,.07]);
    for(const s of [-1,1])f.box(x+s*.98,1.2,.26,3.9,.28,.46,L);dripMold(f,x-1.25,x+1.25,5.1,.3,.34,.34,L);carvedShield(f,x,5.95,.72,.31,L,x);
    dripMold(f,x-1,x+1,11.25,.3,.24,.26,L)
   }
   for(const x of [3.4,6.4,9.6,12.6])for(const s of [-1,1])leafKnob(f.pt(x+s*.45,12.05,1.15),.26,L);
   for(const x of [4.9,11.1])woodGarland(f,x-1.1,x+1.1,13.3,.45,1.4,.09,L);
   // Brackets below the cornice, all the way round.
   for(const g of T.faces(-62,-33.8,12.3,4,0,16)){const n=Math.round(g.len/.95);for(let i=0;i<n;i++)g.box((i+.5)*g.len/n,12.5,.3,.32,-.1,.42,L);dripMold(g,0,g.len,6.1,-.05,.22,.3,L)}
  }
  if(here(-64,1)){
   // Beasts at the corners of the turrets, and blind arches between them.
   for(const u of [-70.9,-58.3])for(const v of [-5.6,5.6])T.faces(u,v,2.15).forEach((f,j)=>{for(const x of [.5,3.8])gargoyle(f,x,27.4,.1,.7,shade(L,.85))});
   for(const s of [-1,1]){const g=traitAt(ctx,s<0?-73:-56,1,[s,0],5);if(g){const [f,x]=g;for(let i=-2;i<3;i++)stoneRib(f,[[x+i*1.3-.45,22.5],...pointedArch(x+i*1.3,.9,23.7,1,4),[x+i*1.3+.45,22.5]],.13,.02,.16,L);}}
  }
 },
 td(ctx){
  const W=rescoWhite,{K}=ctx;if(!inside(ctx.F.at(-25,1.5),ctx.o.p))return;
  for(const s of [-1,1]){
   const u=s<0?-32.3:-18.9,f=K.frame([u,-7],[u,4.7],[u+9*s,-1]),L=f.len,m=L/2;
   for(const a of [0,1,2,3]){const b=a*PI/2,q=[Math.cos(b),Math.sin(b)],x=m+q[0]*.86,h=14.1+q[1]*.86;f.box(x,h-.17,q[0]?.42:.24,q[0]?.24:.42,.18,.24,W)}
   for(const e of [-1,1])woodGarland(f,m+e*2.2-1.1,m+e*2.2+1.1,13.75,.42,.32,.1,W);
   if(s<0)for(const x of [.5,3.3,L-3.3,L-.5]){f.box(x,4.2,.94,.45,0,.3,W);f.box(x,11.7,.98,.16,0,.36,W);f.box(x,11.95,1.06,.4,0,.32,W);for(const e of [-1,1])leafKnob(f.pt(x+e*.36,12.1,.36),.16,W)}
  }
  // The long iron balcony over Temple Street.
  const g=traitAt(ctx,-31.5,-18,[-1,0],8);if(g){
   const [f,x]=g,iron=[.07,.075,.08],a=x-5.6,b=x+5.6;f.box(x,4.55,11.2,.1,0,1.05,iron);
   for(const h of [4.75,5.5])f.box(x,h,11.2,.05,1,1.05,iron);
   for(let i=0;i<=44;i++)f.box(a+i*11.2/44,4.65,.03,.9,1.005,1.04,iron);
   for(let i=0;i<8;i++){const y=a+.7+i*1.4;f.box(y,4.9,.5,.05,1.005,1.045,iron);f.box(y,5.25,.5,.05,1.005,1.045,iron)}
   for(const e of [a,b]){f.box(e,5.5,.05,.05,0,1.05,iron);for(let j=1;j<5;j++)f.box(e,4.65,.03,.9,j*.2,j*.2+.03,iron)}
   for(let i=0;i<5;i++){const y=a+.5+i*2.55;stoneRib(f,[[y-.02,3.7],[y+.02,3.7]],.05,0,.1,iron);quad(f.pt(y,3.7,.04),f.pt(y,3.78,.04),f.pt(y,4.55,1),f.pt(y,4.47,1),13,iron)}
  }
 },
 bf(ctx){
  const c=rescoTints.lime,T=rescoKit(ctx),w=ctx.list.find(w=>w.mark.includes('W'));
  if(w)T.faces(w.cu,w.cv,w.hl,4,w.a,w.hw).forEach((f,j)=>{
   const m=f.len/2;for(const s of [-1,1]){canopiedFigure(f,m+s*3.55,20.75,.08,1.45,j*2+s+3,c);carvedShield(f,m+s*3.55,18.95,.5,.2,c,j+s+2)}
   for(const x of [.9,f.len-.9])gargoyle(f,x,24.8,.2,.9,shade(c,.86));
   for(const s of [-1,0,1])stoneRib(f,[[m+s*2.45,12.5],[m+s*2.45,18.3]],.2,0,.2,c)
  });
  const g=traitAt(ctx,28,-65,[0,-1],5);if(g)shieldPanel(g[0],gateMiddle(ctx,...g),5.9,4.2,c,3)
 },
 pm(ctx){
  const c=rescoTints.lime,T=rescoKit(ctx),stone=rescoWalls.limestone,w=ctx.list.find(w=>w.mark.includes('W')&&w.cu<0);
  if(w){
   // The tall strip of windows up the middle of each side of Bass Tower.
   const r=Math.min(w.hl,w.hw);
   T.faces(w.cu,w.cv,r+.02,4,w.a).forEach((f,j)=>{
    const m=f.len/2;proudBay(ctx,f,m,4.1,10.3,28.3,.32,stone,[...[10.9,14.3,17.7,21.1].map(h=>({x:2.05,h,w:2.9,v:2.5,n:3,rows:6})),{x:2.05,h:24.3,w:2.9,v:3.4,k:.5,n:3,rows:6}],c);
    for(const h of [13.75,17.15,20.55]){dripMold(f,m-2.05,m+2.05,h-.2,.32,.16,.2,c);for(const s of [-1,0,1])quatrefoil(f,m+s*.98,h+.27,.2,.34,c)}
    dripMold(f,m-2.2,m+2.2,23.5,.32,.26,.3,c);
    for(const s of [-1,1]){crocketPinnacle(f.pt(m+s*2.3,23.4,.35),ctx.F.th+w.a,.42,2.6,2,c,4);gargoyle(f,m+s*4.4,31,.2,1,shade(c,.86))}
   })
  }
  // The tall stone portal of the west court, and the square stone bay on Prospect Street.
  const g=traitAt(ctx,-24.2,7.5,[-1,0],5);if(g){const [f]=g,x=gateMiddle(ctx,f,g[1]);gatePiers(ctx,f,x,2.9,-1,9.6,stone,c);shieldPanel(f,x,5.7,3.9,c,5);for(const s of [-1,1])canopiedFigure(f,x+s*2,8.1,.05,1.5,s+7,c)}
  rescoOriel(ctx,87.4,4.7,[1,0],9.6,20,[[10.4,2.3],[13.8,2.3],[17.2,2.2]],{w:5,depth:1.3,n:4,M:stone})
 }
};
