// Carved stone for the Gothic residential colleges in resco.js: window heads, corner stones,
// buttresses, rainwater pipes, gable finials, clustered chimneys, and the dressing of the towers.
// Which college has what follows the notes and photographs listed in resco.js. The faces on the
// shields and the figures are our own; none copies a real carving.
//  corner: stones at the outer corners. belt: a molding over the first floor (1) or under the top
//  floor (2). pipes: meters between rainwater pipes. buttress: stepped piers at the gable corners.
//  tip: what fills the point of a gable. beasts: waterspouts under a tower's parapet.
const rescoDress={
 br:{corner:1,belt:1,pipes:13,buttress:1,tip:'shield',beasts:1},sy:{corner:1,belt:1,pipes:13,tip:'niche',beasts:1},
 je:{corner:1,belt:1,pipes:15,tip:'ball'},gh:{corner:1,belt:1,pipes:15,tip:'shield'},
 tc:{corner:1,belt:1,pipes:14,buttress:1,tip:'niche'},bkN:{corner:1,pipes:14,buttress:1,tip:'niche'},bkS:{corner:1,pipes:14,buttress:1,tip:'round'},
 bf:{corner:2,belt:2,pipes:16,tip:'round'},pm:{corner:2,belt:2,pipes:16,tip:'round'}
};
// The stone corners that close a flat window light into a pointed one.
function lightHead(f,x0,x1,top,z,c){
 const w=x1-x0,m=(x0+x1)/2,r=Math.min(.34,w*.5),tone=shade(c,f.light*.96),arc=[[0,r],[.09,r*.5],[.27,r*.19],[.5,.03]];
 for(const s of [-1,1]){
  const e=s<0?x0:x1,p=arc.map(([t,d])=>[e-s*t*w,top-d]);
  for(let i=1;i<p.length;i++)for(const q of [[e,top],p[i-1],p[i]])vertex(f.pt(...q,z),0,0,13,tone);
 }
 vertex(f.pt(m,top,z),0,0,13,tone);vertex(f.pt(x0,top,z),0,0,13,tone);vertex(f.pt(...[m,top-.03],z),0,0,13,tone)
}
// A shield on a scroll, with a band and small charges cut into it.
function carvedShield(f,x,h,s,z,c,seed=0){
 const P=(a,b,d=0)=>f.pt(x+a*s,h+b*s,z+d*s),edge=[[-.5,.55],[0,.62],[.5,.55],[.48,0],[.3,-.38],[0,-.62],[-.3,-.38],[-.48,0]],n=edge.length;
 for(let i=0;i<n;i++){
  const a=edge[i],b=edge[(i+1)%n],t=a[1]+b[1]>.2?1.12:a[0]+b[0]<0?.72:.84;
  quad(P(...a),P(...b),P(b[0]*.86,b[1]*.86,.16),P(a[0]*.86,a[1]*.86,.16),13,shade(c,t*f.light));
  for(const q of [[0,0,.2],[a[0]*.86,a[1]*.86,.16],[b[0]*.86,b[1]*.86,.16]])vertex(P(...q),0,0,13,shade(c,f.light))
 }
 const dark=shade(c,.6);
 if(seed%3===0)quad(P(-.4,.12,.22),P(.4,.12,.22),P(.4,-.06,.22),P(-.4,-.06,.22),13,dark);
 else if(seed%3===1)for(const e of [-1,1])quad(P(e*.36,-.12,.21),P(e*.36,-.3,.2),P(0,.1,.23),P(0,.28,.23),13,dark);
 else quad(P(-.09,.44,.21),P(.09,.44,.21),P(.09,-.44,.21),P(-.09,-.44,.21),13,dark);
 for(const [a,b] of seed%3===2?[[-.27,.2],[.27,.2]]:[[-.24,.34],[.24,.34],[0,-.36]])quad(P(a-.07,b,.21),P(a,b-.09,.21),P(a+.07,b,.21),P(a,b+.09,.21),13,dark);
 for(const e of [-1,1])for(const [a,b,r] of [[.62,.42,.15],[.64,.05,.13],[.52,-.34,.12]])leafKnob(P(e*a,b,.06),r*s,c)
}
// A round window with four lobes.
function quatrefoil(f,x,h,r,z,c){
 const ring=(q,R,n)=>Array.from({length:n+1},(_,i)=>[x+q[0]+R*Math.cos(2*PI*i/n),h+q[1]+R*Math.sin(2*PI*i/n)]);
 const o=ring([0,0],r,12);for(let i=1;i<o.length;i++)for(const p of [[x,h],o[i-1],o[i]])vertex(f.pt(...p,z+.02),0,0,13,rescoDark);
 stoneRib(f,o,r*.26,z,.13,c);for(const [a,b] of [[1,1],[-1,1],[-1,-1],[1,-1]])stoneRib(f,[[x+a*r*.72,h+b*r*.72],[x+a*r*.26,h+b*r*.26]],r*.22,z,.09,c)
}
// The corner stones, moldings, pipes and piers of one stretch of wall.
function rescoStone(f,r,w,{key,F,Y,low,t,M,holes,seat,end,line,step,within,court}){
 const D=rescoDress[key];if(!D)return;
 const L=r.b-r.a,e=w.e,g=x=>ground(...F.at(...f.at(x,.4)))-Y,foot=Math.min(g(r.a+.1),g(r.b-.1)),high=Math.max(g(r.a+.1),g((r.a+r.b)/2),g(r.b-.1));
 const clear=(x,q,h0=-9,h1=99)=>![...holes,...seat].some(o=>Math.abs(o.x-x)<o.w/2+q&&o.h<h1&&o.h+o.v>h0);
 const c=shade(t,.99),flat=(a,b,h0,h1,z,k)=>quad(f.pt(a,h0,z),f.pt(b,h0,z),f.pt(b,h1,z),f.pt(a,h1,z),13,shade(k,f.light));
 // Only corners that stand out into the open are dressed.
 const free=(x,s)=>within(...f.at(x-s*.5,-.6))&&!within(...f.at(x+s*.6,.6))&&!within(...f.at(x+s*.6,-.6));
 const pier=D.buttress&&end&&e>9&&!court;
 for(const [x,s] of [[r.a,-1],[r.b,1]])if(free(x,s)){
  const top=(end?w.e:w.e-.45),wide=D.corner>1?[.74,.42]:[.6,.38];
  if(pier&&clear(x-s*.6,.62)){
   // Three stages, each with a sloped cap, and a small gable at the top.
   for(const [y0,y1,d] of [[foot-.4,e*.36,.95],[e*.36,e*.64,.62],[e*.64,e*.86,.34]]){
    const m=x-s*.5,q=.86;f.box(m,y0,q,y1-y0,0,d,M[1],M[0]);
    quad(f.pt(m-q*.56,y1,d+.07),f.pt(m+q*.56,y1,d+.07),f.pt(m+q*.5,y1+d*1.05,.02),f.pt(m-q*.5,y1+d*1.05,.02),13,shade(t,1.08));
    quad(f.pt(m-q*.56,y1-.14,d+.07),f.pt(m+q*.56,y1-.14,d+.07),f.pt(m+q*.56,y1,d+.07),f.pt(m-q*.56,y1,d+.07),13,shade(t,f.light*.92));
    for(const k of [-1,1]){for(const p of [[m+k*q*.5,y1,d],[m+k*q*.5,y1+d*1.05,.02],[m+k*q*.5,y1,0]])vertex(f.pt(...p),0,0,13,shade(t,.75));
     for(let y=y0+.5,i=0;y<y1-.5;y+=.86,i++)flat(m+k*q*.5-(k>0?.24:0),m+k*q*.5+(k>0?0:.24),y,y+.4,d+.012,c)}
   }
  }else for(let y=foot-.3,i=0;y<top-.2;y+=.44,i++){
   const l=wide[i%2]*(1+.12*rescoHash(i,x)),h=Math.min(.425,top-y);if(!clear(x-s*l/2,l/2+.02,y,y+h))continue;
   flat(Math.min(x,x-s*l),Math.max(x,x-s*l),y,y+h,.028,shade(c,.93+.13*rescoHash(i*3,x+2)))
  }
 }
 // A molding along the wall, left out where a window or an arch is in the way.
 const belt=(h,d,v)=>{let a=r.a;const put=b=>{if(b-a>.5)dripMold(f,a,b,h,0,d,v,c)};
  for(const q of [...holes,...seat].filter(q=>q.h-.2<h+v&&(q.top??q.h+q.v)+.35>h).sort((p,q)=>p.x-q.x)){put(Math.max(a,q.x-q.w/2-.4));a=Math.max(a,q.x+q.w/2+.4)}put(r.b)};
 if(high-foot<.7&&L>2.5)belt(high+.42,.13,.2);
 if(D.belt&&L>2.5&&e>6)belt(D.belt>1?Math.max(step,e-step+.42):step+.38,.12,.2);
 // Lead pipes with a box at the top.
 if(!end&&w.kind!=='f'&&e>5.5&&L>7){
  const n=Math.max(1,Math.round(L/D.pipes)),lead=key==='gh'?[.36,.48,.43]:[.27,.28,.29];
  for(let i=0;i<n;i++){
   const at=r.a+(i+.5)*L/n,x=[0,.5,-.5,1,-1,1.5,-1.5,2,-2].map(d=>at+d).find(x=>x>r.a+.6&&x<r.b-.6&&clear(x,.42));if(x===undefined)continue;
   const y=g(x),bar=(a,h0,h1,z)=>{flat(x-a,x+a,h0,h1,z,lead);for(const k of [-1,1])quad(f.pt(x+k*a,h0,0),f.pt(x+k*a,h0,z),f.pt(x+k*a,h1,z),f.pt(x+k*a,h1,0),13,shade(lead,k<0?.62:.8))};
   bar(.055,y,e-.95,.13);bar(.2,e-.75,e-.3,.3);quad(f.pt(x-.055,e-1,.13),f.pt(x+.055,e-1,.13),f.pt(x+.2,e-.75,.3),f.pt(x-.2,e-.75,.3),13,shade(lead,.7));quad(f.pt(x-.2,e-.3,.3),f.pt(x+.2,e-.3,.3),f.pt(x+.2,e-.3,0),f.pt(x-.2,e-.3,0),13,shade(lead,1.1));
   for(let h=y+1.6;h<e-1.4;h+=2.6)flat(x-.11,x+.11,h,h+.07,.14,shade(lead,1.25))
  }
 }
 if(!end)return;
 // The gable: a leafy finial, stones at its feet, and a carving in its point.
 const top=line.reduce((p,q)=>q[1]>p[1]?q:p);if(top[1]<w.r-.3||w.r-e<2.4)return;
 const p=f.pt(top[0],top[1]+1.02,-.05);
 if(D.tip==='ball')smoothRows([[0,.09],[.1,.2],[.24,.25],[.38,.2],[.5,.04]].map(([h,q])=>Array.from({length:8},(_,i)=>[p[0]+q*Math.cos(i*PI/4),p[1]+h,p[2]+q*Math.sin(i*PI/4)])),c,chiseled);
 else{leafKnob([p[0],p[1]+.1,p[2]],.2,c);leafKnob([p[0],p[1]+.38,p[2]],.27,c);leafKnob([p[0],p[1]+.66,p[2]],.13,c)}
 const tip=w.r-Math.min(1.25,(w.r-e)*.34);if(!clear(top[0],.42,tip-.5,tip+.6))return;
 if(D.tip==='shield')carvedShield(f,top[0],tip,.62,.01,c,Math.round(Math.abs(w.cu)));
 else if(D.tip==='round')quatrefoil(f,top[0],tip,.36,.01,c);
 else if(D.tip==='niche'){stoneRib(f,[[top[0]-.3,tip-.5],...pointedArch(top[0],.6,tip+.05,1,3),[top[0]+.3,tip-.5]],.13,0,.16,c);flat(top[0]-.25,top[0]+.25,tip-.5,tip+.12,.02,shade(c,.45));dripMold(f,top[0]-.4,top[0]+.4,tip-.64,0,.2,.16,c)}
}
// Separate shafts with eight sides on one stone base, each with a molded cap.
function clusteredStack(P,B,u,v,h0,h1,turned,M,c){
 const l=turned?1.15:2.2,w=turned?2.2:1.15,s=h1-2.05,n=8;B(u,v,h0,l,w,s-h0,M[1],M[0]);B(u,v,s,l+.16,w+.16,.16,c);
 for(const t of [-.7,0,.7]){
  const a=u+(turned?0:t),b=v+(turned?t:0),rows=[[s+.16,.36],[s+.42,.29],[h1-.42,.27],[h1-.24,.38],[h1-.02,.4],[h1+.06,.3]];
  for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){const q=([h,r],k)=>P(a+r*Math.cos(2*PI*(k+.5)/n),b+r*Math.sin(2*PI*(k+.5)/n),h);quad(q(rows[i-1],j),q(rows[i-1],j+1),q(rows[i],j+1),q(rows[i],j),13,shade(i>2?c:shade(c,.86),(i===3?.68:1)*(.8+.24*Math.sin(2*PI*j/n+1.1))))}
  B(a,b,h1+.03,.4,.4,.02,rescoDark)
 }
}
// Moldings, panels and waterspouts under and on the parapet of a flat tower.
function towerCrown(f,x0,x1,e,t,beasts){
 const L=x1-x0;if(L<2.4)return;dripMold(f,x0-.05,x1+.05,e-.42,0,.26,.34,t);
 const n=Math.max(2,Math.round(L/1.05));for(let i=0;i<n;i++){const x=x0+(i+.5)*L/n;stoneRib(f,pointedArch(x,L/n*.74,e+.42,.8,2),.09,.01,.07,t)}
 if(beasts&&L>3.5)for(const x of L>8?[x0+.7,x1-.7]:[(x0+x1)/2])gargoyle(f,x,e-.42,.1,.85,shade(t,.86))
}
// Wrexham Tower, after the tower of St Giles in Wrexham: paired openings with tracery between
// ribs, robed figures on the corner piers, a paneled parapet, and leafy spires.
function wrexhamTower(ctx,T,w){
 const {K}=ctx,c=[1.02,.96,.86],pale=rescoWalls.limestone,R=w.hl-.35,S=w.hw-.35;
 T.faces(w.cu,w.cv,w.hl,4,w.a,w.hw).forEach((f,j)=>{
  const L=f.len,m=L/2;
  for(const [k,x] of [[-1,.62],[1,L-.62]]){
   for(const [y0,y1,d,q] of [[-1,12.4,.85,1.25],[12.4,20.6,.6,1.1],[20.6,29.4,.36,.95]]){
    f.box(x,y0,q,y1-y0,0,d,pale[1],107);quad(f.pt(x-q*.56,y1,d+.08),f.pt(x+q*.56,y1,d+.08),f.pt(x+q*.4,y1+d*1.5,.05),f.pt(x-q*.4,y1+d*1.5,.05),13,shade(c,1.08));
    f.box(x,y1-.18,q+.14,.2,0,d+.07,c)
   }
   canopiedFigure(f,x,9.2,.86,1.75,j*2+(k>0?1:0),c);leafKnob(f.pt(x,19.3,.64),.3,c)
  }
  for(const h of [4.4,14,20.4,29.6])dripMold(f,1.25,L-1.25,h,0,.3,.36,c);
  // Ribs beside the pairs, with leaves climbing them.
  for(const x of [m,m-2.55,m+2.55]){stoneRib(f,[[x,4.8],[x,29.6]],.24,0,.26,c);for(let h=22;h<29.4;h+=.95)leafKnob(f.pt(x,h,.3),.15,c)}
  for(const s of [-1,1]){
   const x=m+s*1.25;
   windowTracery(f,x,1.5,5,12.2,.02,{c,g:.1,bars:[8.4]});windowTracery(f,x,1.5,15.2,18,.02,{c,g:.1});windowTracery(f,x,1.6,21.4,27,.02,{c,g:.1,bars:[24.2]});
   for(const [h,q] of [[13.2,1.5],[19.1,1.5],[28.1,1.6]])stoneRib(f,pointedArch(x,q+.5,h-1.2,1.1,4),.13,0,.2,c)
  }
  // The parapet is paneled between its small flat merlons.
  const n=9,b=(L-1.4)/n;for(let i=0;i<n;i++){const x=.7+(i+.5)*b;stoneRib(f,pointedArch(x,b*.76,31.4,.85,3),.1,.02,.09,c);stoneRib(f,[[x-b*.38,30.4],[x-b*.38,31.4]],.1,.02,.09,c)}
  gargoyle(f,m,29.8,.2,1.1,shade(c,.85));for(const x of [1.6,L-1.6])gargoyle(f,x,29.8,.2,.8,shade(c,.85))
 });
 const put=(a,b,s,shaft,tall,h,rows)=>{const p=K.P(...w.uv(a,b),h);crocketPinnacle(p,ctx.F.th+w.a,s,shaft,tall,c,rows)};
 for(const a of [-1,1])for(const b of [-1,1]){put(a*R,b*S,1.35,4.2,3.6,31,6);put(a*(R-1.15),b*S,.42,1.6,2.1,31.6,3);put(a*R,b*(S-1.15),.42,1.6,2.1,31.6,3)}
 for(const [a,b] of [[R,0],[-R,0],[0,S],[0,-S]])put(a,b,.62,1.3,2.4,31.6,4)
}
// ---- The Georgian colleges: painted wood, brownstone and brick.
// A garland that hangs between two points, thicker in the middle, with a bow at each end.
function woodGarland(f,x0,x1,h,drop,z,r,c){
 const n=Math.max(5,Math.round((x1-x0)/(r*1.7)));
 for(let i=0;i<=n;i++){const t=i/n,s=Math.sin(PI*t);leafKnob(f.pt(x0+(x1-x0)*t,h-drop*(1-(2*t-1)**2),z),r*(.62+.5*s),shade(c,.88+.14*(i%2)))}
 for(const x of [x0,x1])for(const k of [1,2])leafKnob(f.pt(x,h-k*r*1.8,z),r*(.75-.16*k),c)
}
// A six over six sash that stands in the wall: a frame, two glazing bars and a thicker rail.
function sashBars(f,x,h,w,v,z,c,cols=3,rows=4){
 const l=x-w/2,r=x+w/2,bar=(a,b,p,q,k,t)=>quad(f.pt(a,p,z+k),f.pt(b,p,z+k),f.pt(b,q,z+k),f.pt(a,q,z+k),13,shade(c,f.light*t));
 for(const [a,b] of [[l,l+.07],[r-.07,r]])bar(a,b,h,h+v,.02,.96);bar(l,r,h,h+.08,.02,1);bar(l,r,h+v-.07,h+v,.02,.94);
 for(let i=1;i<cols;i++)bar(l+w*i/cols-.017,l+w*i/cols+.017,h,h+v,.004,.92);
 for(let i=1;i<rows;i++)if(i*2!==rows)bar(l,r,h+v*i/rows-.017,h+v*i/rows+.017,.006,.92);
 bar(l,r,h+v/2-.045,h+v/2+.045,.03,1.03);quad(f.pt(l,h+v/2-.045,z),f.pt(r,h+v/2-.045,z),f.pt(r,h+v/2-.045,z+.03),f.pt(l,h+v/2-.045,z+.03),13,shade(c,.5))
}
// Tilted slats between the frame of a shutter.
function shutterSlats(f,x,w,h0,h1,z,c){
 const n=Math.max(4,Math.round((h1-h0)/.15)),s=(h1-h0)/n;
 for(let i=0;i<n;i++)if(Math.abs(i-(n-1)/2)>.6)quad(f.pt(x-w/2,h0+i*s+.02,z+.035),f.pt(x+w/2,h0+i*s+.02,z+.035),f.pt(x+w/2,h0+(i+1)*s,z),f.pt(x-w/2,h0+(i+1)*s,z),13,shade(c,f.light*1.45))
}
// White pipes, a stone foot, and blocks under the cornice of a brick wall.
function rescoWood(f,r,w,{key,F,Y,holes,seat,end}){
 const L=r.b-r.a,e=w.e,g=x=>ground(...F.at(...f.at(x,.4)))-Y,ends=[g(r.a+.1),g((r.a+r.b)/2),g(r.b-.1)],foot=Math.min(...ends),high=Math.max(...ends),c=rescoWhite;
 const clear=(x,q)=>![...holes,...seat].some(o=>Math.abs(o.x-x)<o.w/2+q+(o.shutter?.5:0));
 if(high-foot<.6&&L>2.5){let a=r.a;const stone=[.60,.50,.43],top=Math.min(high+.52,...holes.filter(q=>q.h>high+.3).map(q=>q.h-.3)),put=b=>{if(b-a>.4){quad(f.pt(a,foot-.4,.06),f.pt(b,foot-.4,.06),f.pt(b,top,.06),f.pt(a,top,.06),13,shade(stone,f.light));quad(f.pt(a,top,.06),f.pt(b,top,.06),f.pt(b,top+.08,0),f.pt(a,top+.08,0),13,shade(stone,1.15))}};
  for(const q of [...holes,...seat].filter(q=>q.h-.17<top).sort((p,q)=>p.x-q.x)){put(Math.max(a,q.x-q.w/2-.3));a=Math.max(a,q.x+q.w/2+.3)}put(r.b)}
 if(end||w.kind==='f'||L<7||e<5)return;
 const n=Math.max(1,Math.round(L/13));for(let i=0;i<n;i++){
  const at=r.a+(i+.5)*L/n,x=[0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6].map(d=>at+d).find(x=>x>r.a+.5&&x<r.b-.5&&clear(x,.16));if(x===undefined)continue;
  const y=g(x);f.box(x,y,.15,e-1.05-y,0,.17,c);f.box(x,e-1.05,.42,.42,0,.34,c);for(let h=y+1.4;h<e-1.4;h+=2.7)f.box(x,h,.24,.08,0,.2,shade(c,.94))
 }
}
// Pierson's tower: garlands beside the dials, leaves on the pilasters, and carved panels by the tall lights.
function piersonCarving(T,u,v,q,c){
 for(const f of T.faces(u,v,c)){const L=f.len;for(const s of [-1,1]){const m=L/2+s*(L/2+1.3)/2;woodGarland(f,m-.62,m+.62,29.35,.42,.14,.13,rescoWhite);for(const h of [28.2,27.6])leafKnob(f.pt(m,h,.12),.17,rescoWhite)}
  for(const x of [.3,L-.3])for(const k of [-.17,0,.17])leafKnob(f.pt(x+k,29.95,.2),.15,rescoWhite)}
 for(const f of T.faces(u,v,q)){const L=f.len;for(const x of [.5,1.5,L-1.5,L-.5])for(const k of [-.18,0,.18])leafKnob(f.pt(x+k,26.02,.26),.17,rescoWhite);
  for(const s of [-1,1]){const m=L/2+s*1.75;woodGarland(f,m-.34,m+.34,23.85,.3,.14,.09,shade(rescoWhite,.9));leafKnob(f.pt(m,22.9,.14),.2,rescoWhite);for(const y of [22.4,24.1])f.box(m,y,.9,.09,0,.16,rescoWhite)}}
}
// A window of Davenport's brick ranges, over the flat one of material 26: glazing bars, and a
// stone lintel that widens upward to a keystone.
function dcSash(f,x,base,r,w){
 sashBars(f,x,base+r*.2,w*.35,r*.62,.03,[.965,.955,.915]);
 const H=base+r*.846,q=w*.2,c=[.754,.709,.627];
 quad(f.pt(x-q,H,.06),f.pt(x+q,H,.06),f.pt(x+q+.12,H+.27,.06),f.pt(x-q-.12,H+.27,.06),13,shade(c,f.light*1.06));quad(f.pt(x-q-.12,H+.27,.06),f.pt(x+q+.12,H+.27,.06),f.pt(x+q+.12,H+.27,0),f.pt(x-q-.12,H+.27,0),13,shade(c,1.15));dressedBlock(f,x,H-.02,.24,.36,0,.12,c,.03)
}
