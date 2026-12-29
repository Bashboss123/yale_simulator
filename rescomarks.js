// Towers, cupolas and other single features of the colleges in resco.js. Positions and
// heights come from the 2023 survey, shapes from the photographs listed in resco.js.
// Levels inside a tower that no survey shows are estimated from those photographs.
const rescoDark=[.06,.065,.075],rescoGold=[1.02,.76,.30],rescoWhite=[.95,.945,.91];
function rescoKit(ctx){
 const {K}=ctx,{P,B,frame}=K,turn=(u,v,a)=>(s,t)=>[u+s*Math.cos(a)-t*Math.sin(a),v+s*Math.sin(a)+t*Math.cos(a)];
 // The faces of a many-sided shaft. Square ones are given by their half width.
 function faces(u,v,r,n=4,a=0,l=r){
  const at=turn(u,v,a),pts=n===4?[[-r,-l],[r,-l],[r,l],[-r,l]].map(p=>at(...p)):Array.from({length:n},(_,j)=>{const t=2*PI*(j+.5)/n;return at(r*Math.cos(t),r*Math.sin(t))});
  return pts.map((p,j)=>{const q=pts[(j+1)%n];return frame(p,q,[(p[0]+q[0])*5-9*u,(p[1]+q[1])*5-9*v])})
 }
 // A turned shape: rows of [height, radius, color].
 function lathe(u,v,rows,n=8,off=.5){
  for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
   const g=([h,r],k)=>P(u+r*Math.cos(2*PI*(k+off)/n),v+r*Math.sin(2*PI*(k+off)/n),h);
   quad(g(rows[i-1],j),g(rows[i-1],j+1),g(rows[i],j+1),g(rows[i],j),13,shade(rows[i][2]||rescoWhite,.86+.17*Math.sin(2*PI*j/n+1.1)))
  }
 }
 // A plain or banded tower. holes(f,j) lists its windows. top is 'crenel', 'plain' or nothing.
 function tower(u,v,r,h0,h1,{l=r,a=0,n=4,M,holes=()=>[],top='plain',trim=ctx.trim,bands=[],lid=true,voids=()=>[]}){
  const F=faces(u,v,r,n,a,l);
  F.forEach((f,j)=>{
   const L=f.len;rescoWall(f,0,L,h0,[[0,h1],[L,h1]],holes(f,j),voids(f,j),M,q=>q.louvre?louvre(f,q,trim):rescoWindow(f,q,trim,q.classic));
   for(const h of bands)f.box(L/2,h,L+.12,.24,-.02,.14,trim);
   if(top){f.rect(0,L,h1,h1+.9,0,...M);f.rect(0,L,h1-.05,h1+.9,-.34,M[0],shade(M[1],.8),M[2]);f.box(L/2,h1-.3,L+.2,.24,0,.18,trim);f.box(L/2,h1+.9,L+.1,.14,-.4,.48,trim)}
   if(top==='crenel')K.crenels(f,0,L,h1+1,{w:.95,gap:.7,v:.8,t:.4,col:trim,M})
  });
  if(lid){const p=F.map(f=>f.at(0));for(let j=1;j<p.length-1;j++)quad(P(...p[0],h1),P(...p[j],h1),P(...p[j+1],h1),P(...p[j+1],h1),13,shade(rescoTints.lead,1.05))}
  return F
 }
 // A pointed or round opening with slats.
 function louvre(f,q,trim){
  const {x,h,w,v,k}=q,sp=k?h+v-btRise(w,k):h+v;
  if(k){f.arch(x,h,w,sp,k,-.3,13,rescoDark);f.ring(x,w,sp,k,.18,-.3,.05,trim,undefined,h)}else f.rect(x-w/2,x+w/2,h,h+v,-.3,13,rescoDark);
  if(q.slats!==0)for(let y=h+.2;y<sp;y+=.42)quad(f.pt(x-w/2,y,-.05),f.pt(x+w/2,y,-.05),f.pt(x+w/2,y+.26,-.28),f.pt(x-w/2,y+.26,-.28),13,q.slats||[.34,.34,.33])
 }
 // One stage of a white lantern: posts, an arched opening on each face, a cornice.
 function lantern(u,v,r,h0,h1,{n=4,a=0,col=rescoWhite,k=.5,open=.5,slats=false,l=r}={}){
  for(const f of faces(u,v,r,n,a,l)){
   const L=f.len,w=L*open,sp=h1-.55-btRise(w,k);btSteps=4;
   f.rect(0,(L-w)/2,h0,h1,0,13,col,9);f.rect((L+w)/2,L,h0,h1,0,13,col,9);f.rect((L-w)/2,(L+w)/2,h0,h0+.35,0,13,col,9);
   f.over((L-w)/2,(L+w)/2,L/2,w,sp,k,sp,h1,0,13,col,9);f.arch(L/2,h0+.35,w,sp,k,-.22,13,slats?[.42,.45,.44]:rescoDark);
   if(slats)for(let y=h0+.5;y<sp;y+=.3)quad(f.pt((L-w)/2,y,-.04),f.pt((L+w)/2,y,-.04),f.pt((L+w)/2,y+.18,-.2),f.pt((L-w)/2,y+.18,-.2),13,shade(col,.8));
   for(const x of [.12,L-.12])f.box(x,h0,.24,h1-h0-.2,0,.07,col);
   f.box(L/2,h1-.22,L+.3,.24,-.02,.2,col);f.box(L/2,h0,L+.16,.16,-.02,.1,col);btSteps=8
  }
 }
 const cap=(u,v,h,r,H,col,n=8,vane=1.6)=>{
  lathe(u,v,[[h,r*1.08,col],[h+H*.12,r*1.05,col],[h+H*.4,r*.86,col],[h+H*.66,r*.55,col],[h+H*.85,r*.24,col],[h+H,r*.08,col]],n);
  lathe(u,v,[[h+H,.05,rescoGold],[h+H+.12,.16,rescoGold],[h+H+.3,.16,rescoGold],[h+H+.42,.04,rescoGold],[h+H+vane,.03,rescoGold]],6);
  if(vane>1)B(u,v,h+H+vane*.72,.95,.04,.2,rescoGold)
 };
 // A slim shaft with a carved tip.
 const pinnacle=(u,v,r,h0,h1,col,tip=2.2)=>lathe(u,v,[[h0,r,col],[h1-tip,r,col],[h1-tip,r*1.25,shade(col,1.05)],[h1-tip+.25,r*1.25,shade(col,1.05)],[h1-tip+.25,r*.86,col],[h1-.35,r*.16,col],[h1-.35,r*.4,col],[h1-.15,r*.4,col],[h1,.03,col]],8);
 // Railing of turned posts around a flat deck.
 function balustrade(u,v,r,h,{a=0,l=r,col=rescoWhite,urns=true,v:H=.95,lattice=false}={}){
  for(const f of faces(u,v,r,4,a,l)){
   const L=f.len,n=Math.max(4,Math.round(L/(lattice?1:.36)));f.box(L/2,h,L,.12,-.1,.2,col);f.box(L/2,h+H-.12,L+.1,.13,-.13,.26,col);
   if(lattice)for(let i=0;i<n;i++)for(const [p,q] of [[0,1],[1,0]]){const x0=L*(i+p)/n,x1=L*(i+q)/n;quad(f.pt(x0-.04,h+.12,.02),f.pt(x0+.04,h+.12,.02),f.pt(x1+.04,h+H-.12,.02),f.pt(x1-.04,h+H-.12,.02),13,col)}
   else for(let i=1;i<n;i++){const x=L*i/n;quad(f.pt(x-.07,h+.12,0),f.pt(x+.07,h+.12,0),f.pt(x+.05,h+H-.12,0),f.pt(x-.05,h+H-.12,0),13,shade(col,.93))}
   f.box(0,h,.42,H+.1,-.21,.42,col);if(urns){const [p,q]=f.at(0);lathe(p,q,[[h+H+.1,.16,col],[h+H+.2,.08,col],[h+H+.45,.24,col],[h+H+.7,.2,col],[h+H+.78,.08,col],[h+H+1.05,.02,col]],6)}
  }
 }
 // Clock on a face.
 function dial(f,x,h,r,z=.06,col=[.09,.11,.13],rim=rescoGold){
  f.disc(x,h,r,z,13,col);f.hoop(x,h,r,.13,0,z+.06,rim);const at=(t,q)=>f.pt(x+q*Math.sin(t),h+q*Math.cos(t),z+.03);
  for(let i=0;i<12;i++){const t=i*PI/6;quad(at(t-.05,r*.92),at(t+.05,r*.92),at(t+.06,r*.74),at(t-.06,r*.74),13,rim)}
  for(const [t,q] of [[5.2,.5],[1.05,.72]])quad(at(t-.12,r*.08),at(t+.12,r*.08),at(t+.015,r*q),at(t-.015,r*q),13,rim)
 }
 // A white gable end with moldings, on the face f between two heights.
 function pediment(f,x,w,h,rise,{col=rescoWhite,fill=null,z=.3,eye=0}={}){
  f.poly([[x-w/2,h],[x+w/2,h],[x,h+rise]],z-.12,13,fill||col);f.box(x,h-.3,w+.5,.34,0,z+.12,col);
  for(const s of [-1,1]){const a=[x+s*(w/2+.25),h],b=[x,h+rise+.08],q=(p,d,k)=>f.pt(p[0],p[1]+d,k);quad(q(a,0,z+.14),q(b,0,z+.14),q(b,.34,z+.14),q(a,.34,z+.14),13,shade(col,f.light));quad(q(a,.34,z+.14),q(b,.34,z+.14),q(b,.34,-.5),q(a,.34,-.5),13,shade(col,1.08));quad(q(a,0,z+.14),q(b,0,z+.14),q(b,0,0),q(a,0,0),13,shade(col,.6))}
  if(eye){f.disc(x,h+rise*.4,eye,z-.08,13,rescoDark);f.hoop(x,h+rise*.4,eye,.13,0,z,col)}
 }
 const column=(u,v,h0,h1,r,col=rescoWhite)=>{B(u,v,h0,r*2.7,r*2.7,.18,col);lathe(u,v,[[h0+.18,r*1.2,col],[h0+.3,r*1.2,col],[h0+.3,r,col],[h1-.35,r*.86,col],[h1-.35,r*1.12,col],[h1-.2,r*1.2,col]],12);B(u,v,h1-.2,r*2.7,r*2.7,.2,col)};
 return {faces,lathe,tower,louvre,lantern,cap,pinnacle,balustrade,dial,pediment,column,turn}
}
// The seven lights along each side of Pierson's dining hall.
const rescoHallLights=[-21.4,-17.8,-13.9,-10.4,-6.9,-2.9,.9];
// Windows of walls that do not follow the ordinary rows. Return nothing to keep the rows.
const rescoHoles={
 sy(f,x0,x1,w,[u,v]){
  // Wrexham Tower: three stages of paired pointed openings.
  if(w.mark.includes('W')){const c=(x0+x1)/2;return x1-x0<6?[]:[-1.25,1.25].flatMap(t=>[{x:c+t,h:5,w:1.5,v:8.4,k:.8,n:2},{x:c+t,h:15.2,w:1.5,v:4,k:.8,n:2},{x:c+t,h:21.4,w:1.6,v:6.8,k:.8,louvre:1,slats:[.30,.29,.28]}])}
  // The dining hall faces Branford over tall lights.
  if(v>23&&u>-10&&u<12)return tallRow(x0,x1,3.4,{h:2.6,w:1.9,v:w.e-4,k:.7,n:3})
 },
 je(f,x0,x1,w,[u,v]){
  if(u>28&&v>9.5&&u<61)return tallRow(x0,x1,4.4,{h:3.2,w:2.2,v:4.4,n:3});
  // Weir Hall's wide pointed windows on the raised court.
  if(v>17.5&&v<20&&u>-13&&u<11)return [...tallRow(x0,x1,4.6,{h:1.3,w:2.9,v:3.7,k:.7,n:4}),...tallRow(x0,x1,3.3,{h:6.3,w:1.9,v:1.9,n:3}),...tallRow(x0,x1,3.3,{h:9.5,w:1.9,v:1.8,n:3}),...tallRow(x0,x1,3.3,{h:12.5,w:1.2,v:1.3,n:2})]
 },
 bkS(f,x0,x1,w,[u,v]){if(v>24.5&&u>-18.6&&u<15.9&&w.e<11)return tallRow(x0,x1,5.6,{h:2.9,w:2.3,v:5.2,k:.75,n:3})},
 tc(f,x0,x1,w){if(w.mark.includes('m'))return tallRow(x0,x1,4.4,{h:5,w:2.6,v:3.7,n:4})},
 pc(f,x0,x1,w,[u,v]){
  // French windows with green shutters open from the gallery to the lawn.
  if(w.mark==='B'&&v>-44)return rescoHallLights.map(t=>({x:(t-f.at(0)[0])/(f.at(1)[0]-f.at(0)[0]),h:.25,w:1.35,v:2.9,classic:true,cols:4,rows:5,shutter:[.13,.40,.22]})).filter(q=>q.x>x0+.9&&q.x<x1-.9)
 },
 td(f,x0,x1,w,[u,v]){
  // The town hall wing: tall glazed doors under a second row of sashes.
  if(u>-.6&&u<27&&w.mark.includes('m'))return [...tallRow(x0,x1,3.1,{h:.5,w:1.25,v:2.7,classic:true}),...tallRow(x0,x1,3.1,{h:4.3,w:1.1,v:1.7,classic:true})]
 },
 sm(f,x0,x1,w,[u,v]){
  const near=t=>{const [p,q]=[f.at(0)[1],f.at(1)[1]];return (t-p)/(q-p)};
  // The tower between its turrets: arched heads on top, then pairs, then wide triples.
  if(w.mark==='Q'){
   if(Math.abs(f.at(0)[0]-f.at(1)[0])>.5)return [];
   const at=(t,h,q)=>({x:near(t),h,v:1.95,...q}),on=q=>q.x-q.w/2>x0&&q.x+q.w/2<x1;
   return [...[-2.3,0,2.3].flatMap(t=>[at(t,19.3,{w:1.5,n:2,k:.6}),at(t,16,{w:1.5,n:2})]),...[12.6,9.3,6.1].flatMap(h=>[-1.7,1.7].map(t=>at(t,h,{w:2.4,n:3,hood:h>12})))].filter(on)
  }
  // The gabled wings on either side, with a bay of two floors toward the court.
  if(u>-57.6&&u<-54&&v>-14.4&&v<16.6&&x1-x0>5){
   const s=v<0?-1:1,c=s<0?-9.9:11.6,o=s<0?-13:14.9,q=(t,h,w,v,n,m={})=>({x:near(t),h,w,v,n,...m});
   return [q(c,13.3,2.5,1.9,3,{hood:1}),q(o,13.3,.85,1.9,1,{hood:1}),...[9.9,6.6,2.6].map(h=>q(o,h,.85,1.9,1)),q(c,2.4,2.2,1.9,3),...[-.55,0,.55].map(d=>q((s<0?-10.3:12.1)+d,17.1,.28,.95,1))]
  }
  if(u<-49.5&&v<-17.5)return [...tallRow(x0,x1,4.6,{h:1.6,w:2,v:4,n:2,k:.5}),...tallRow(x0,x1,4.6,{h:7.4,w:1.9,v:3.6,n:2}),...tallRow(x0,x1,4.6,{h:13.2,w:1.5,v:1.4,n:2})];
  if(u<-31&&u>-45&&v<-11&&v>-41&&Math.abs(u+38)>5)return [...tallRow(x0,x1,4.6,{h:4.6,w:2.3,v:6,k:.5,classic:true,cols:4,rows:8}),...tallRow(x0,x1,4.6,{h:1.2,w:1.2,v:1.4,classic:true})];
  if(w.r<10&&w.e<7&&u>45)return tallRow(x0,x1,3.6,{h:1.1,w:1.5,v:2.7,k:.5,classic:true})
 },
 bf(f,x0,x1,w){if(w.mark.includes('W'))return towerRows(x0,x1,[[1.4,2],[4.9,2],[8.4,2]],[[13.2,4.9]])},
 pm(f,x0,x1,w,[u]){
  if(w.mark.includes('W')&&u<0){const c=(x0+x1)/2,q=[];if(x1-x0<5)return [];for(let h=2.6;h<20;h+=4.1)q.push({x:c,h,w:3,v:3,n:3});q.push({x:c,h:22.8,w:3,v:4.8,k:.5,n:3});if(x1-x0>10)for(const s of [-1,1])for(let h=3;h<26;h+=4.1)q.push({x:c+s*3.7,h,w:.7,v:1.7,n:1});return q}
 }
};
const tallRow=(x0,x1,gap,q)=>{const L=x1-x0,n=Math.floor((L-1)/gap+.3);return L<q.w+1||n<1?[]:Array.from({length:n},(_,i)=>({...q,x:x0+(i+.5)*L/n}))};
const towerRows=(x0,x1,low,tall)=>{const c=(x0+x1)/2;return x1-x0<7?[]:[...low.flatMap(([h,v])=>[-2.8,2.8].map(t=>({x:c+t,h,w:1.4,v,n:2}))),...tall.flatMap(([h,v])=>[-2.2,2.2].map(t=>({x:c+t,h,w:2.1,v,n:3})))]};
const rescoTower={
 // Pierson's great tower stands on two square outlines of its own.
 pc(o,ctx){
  if(o.p.length!==4||o.h<30)return false;
  if(o.h>40)return true;
  const T=rescoKit(ctx),M=rescoWalls.warm,[u,v]=ctx.F.local(center(o.p)),r=dist(o.p[0],o.p[1])/2,W=rescoWhite,sash=(x,h,w,H,k=0)=>({x,h,w,v:H,k,classic:true});
  // Library Walk passes under it, through a brownstone arch with a stone balcony above.
  const walk=f=>{const a=f.at(0),d=f.at(1)[1]-a[1],x=(-35-a[1])/d,g=Math.abs(d)>.9&&collegeTunnels.find(g=>dist(ctx.F.local(g.front),[18,-35])<2);return g?{x,w:2*g.w,foot:ground(...ctx.F.at(...f.at(x)))-ctx.Y}:null};
  const base=T.tower(u,v,r,ctx.low,20,{M,trim:W,bands:[6.4,17.4],voids:f=>{const q=walk(f);return q?[{x:q.x,w:q.w,h:ctx.low-1,v:q.foot+4.18-ctx.low+1}]:[]},holes:f=>{const c=f.len/2;return [sash(c,7.4,1.9,5.6,.5),sash(c-3.1,8.6,1,1.9),sash(c+3.1,8.6,1,1.9),...[-3.1,0,3.1].map(t=>sash(c+t,14.4,1,1.8))]}});
  for(const f of base){f.box(f.len/2,19.4,f.len+.9,.5,-.1,.55,W);for(let x=.3;x<f.len;x+=.6)f.box(x,19.15,.24,.25,0,.35,W)}
  for(const f of base){
   const q=walk(f);if(!q)continue;
   const sand=[.88,.66,.54],top=q.foot+4.18;
   for(const s of [-1,1])f.box(q.x+s*(q.w/2+.95),-1,1.1,6.4,0,.14,sand,106);f.box(q.x,top+.1,q.w+3,5.4-top-.1,0,.14,sand,106);
   f.box(q.x,5.4,q.w+2.4,.26,0,1.15,[.86,.83,.76]);for(const s of [-1,1])f.box(q.x+s*(q.w/2+.6),4.7,.34,.7,.14,.6,[.86,.83,.76]);
   for(const [a,b] of [[-2.8,-2.5],[2.5,2.8]])f.box(q.x+(a+b)/2,5.66,.3,1,.8,.3,W);f.box(q.x,6.55,5.6,.12,.85,.2,W);for(let x=-2.3;x<2.4;x+=.33)f.box(q.x+x,5.66,.1,.9,.9,.1,W)
  }
  const q=r-1,up=T.tower(u,v,q,20,26.6,{M,trim:W,holes:f=>[sash(f.len/2,21.1,1.7,3.9,.5)]});
  for(const f of up){const L=f.len;f.box(L/2,26.2,L+.7,.55,-.1,.45,W);for(const x of [.5,1.5,L-1.5,L-.5])f.box(x,20.1,.55,6.1,0,.2,W);for(const s of [-1,1])f.box(L/2+s*1.75,22.3,.9,1.9,0,.1,W)}
  T.balustrade(u,v,q+.05,27.0);
  const c=q-1.6;for(const f of T.faces(u,v,c)){f.rect(0,f.len,26.8,30.3,0,13,W,9);T.dial(f,f.len/2,28.75,1.15,.08,[.90,.88,.80],rescoGold);f.box(f.len/2,30.1,f.len+.7,.4,-.1,.45,W);for(const x of [.3,f.len-.3])f.box(x,26.9,.5,3.2,0,.14,W)}
  T.balustrade(u,v,c+.1,30.4,{v:.6});
  T.lantern(u,v,3.2,30.4,36.4,{n:8,open:.5,slats:true});
  T.lathe(u,v,[[36.4,3.2,W],[36.4,2.5,W],[37.7,2.5,W],[37.7,2.75,W],[37.95,2.75,W],[37.95,2.35,W]],16);
  const D=[];for(let i=0;i<=7;i++){const t=i*PI/14;D.push([37.95+2.9*Math.sin(t),2.35*Math.cos(t)+.12,shade(rescoGold,i%2?.92:1.02)])}T.lathe(u,v,D,16);
  T.lathe(u,v,[[40.8,.3,rescoGold],[41.6,.22,rescoGold],[41.9,.34,rescoGold],[42.2,.06,rescoGold],[45.6,.03,rescoGold]],8);ctx.K.B(u,v,44.6,1.3,.05,.28,rescoGold);
  return true
 }
};
const rescoOriel=(ctx,u0,v0,out,h0,h1,floors,q={})=>{const [a,b]=out,f=ctx.K.frame([u0-3*b,v0-3*a],[u0+3*b,v0+3*a],[u0+9*a,v0+9*b]);ctx.K.oriel(f,3,h0,h1,{w:3.8,depth:1,floors,n:4,M:rescoWalls.pale,...q});return f};
// Two small buildings beside Jonathan Edwards that the map leaves without a name. They take the
// brick and slate of the college and the brownstone of Weir Hall. Their windows are estimates.
const rescoLodges={2266:{wall:'dark',e:3,rise:1.9,roof:'mottled'},2156:{wall:'brown',e:7.6,rise:3,roof:'mottled'}};
function rescoLodge(o){
 const L=rescoLodges[o.mapRecord];if(!L)return false;
 const F=rescoFrame('je'),q=o.p.map(F.local),us=q.map(p=>p[0]),vs=q.map(p=>p[1]),[a,b,c,d]=[Math.min(...us),Math.min(...vs),Math.max(...us),Math.max(...vs)],Y=buildingPad(o.p).pad,trim=[.72,.62,.48],M=rescoWalls[L.wall],R=rescoSlates[L.roof];
 group(...center(o.p));
 const K=hallKit(o,0,{wall:M,trim,sash:3,reveal:trim,roof:R,plan:{Y,a:F.th,at:F.at,local:F.local}}),u=(a+c)/2,v=(b+d)/2,W=(c-a)/2,H=(d-b)/2,X=W+.3,Z=H+.3,r=Math.min(X,Z),P=K.P,top=L.e+L.rise;
 for(const [A,B,n] of [[[a,b],[c,b],[u,b-9]],[[c,b],[c,d],[c+9,v]],[[c,d],[a,d],[u,d+9]],[[a,d],[a,b],[a-9,v]]]){
  const f=K.frame(A,B,n),l=dist(A,B),k=Math.max(1,Math.round(l/3.4)),holes=[];
  for(let h=.95;h<L.e-1.6;h+=3.3)for(let i=0;i<k;i++)holes.push({x:l*(i+.5)/k,h,w:1.4,v:1.55,n:2});
  rescoWall(f,0,l,-1.5,[[0,L.e],[l,L.e]],holes,[],M,z=>rescoWindow(f,z,trim,false));f.box(l/2,L.e-.16,l+.3,.18,0,.2,trim)
 }
 const long=Z>X,E=[[-X,-Z],[X,-Z],[X,Z],[-X,Z]],T=E.map(([x,z])=>long?[0,Math.sign(z)*(Z-r)]:[Math.sign(x)*(X-r),0]);
 for(let i=0;i<4;i++){const j=(i+1)%4,q=(p,h)=>P(u+p[0],v+p[1],h),l=dist(E[i],E[j]);quad(q(E[i],L.e-.06),q(E[j],L.e-.06),q(T[j],top),q(T[i],top),R[0],R[1],l/R[2],Math.hypot(r,L.rise)/R[2])}
 o.fabric.detail='Neighborhood';return true
}
const rescoExtra={
 br(o,ctx){
  const {K}=ctx,M=rescoWalls.mixed,t=K.turret;
  for(const [u,v,r,a,b] of [[-45.5,3,1.35,14,23],[4.4,11,1.25,0,18.2],[-40.5,12,1.2,0,13.4],[42,15,1.4,0,13.6]])t(u,v,r,a,b,{M,bands:[b-2.6],slits:[0,2,4,6].flatMap(j=>[[j,b-2.1,1.2,.34],...(a?[]:[[j,b-6.5,1.3,.3]])])});
  // Bays over the York Street gate, front and back.
  for(const [u,s] of [[-53.4,-1],[-44.9,1]])rescoOriel(ctx,u,.64,[s,0],6.6,13.4,[[7.4,2],[10.8,2]]);
  // Tall gables of the four wings along the south front.
  for(const [u,v] of [[-45.8,35.9],[-14.84,35.9],[14.97,35.85],[46.7,35.9]])rescoOriel(ctx,u,v,[0,1],3.9,10.6,[[4.6,2],[8,2]])
 },
 sy(o,ctx){
  const {K,list}=ctx,T=rescoKit(ctx),t=K.turret,M=rescoWalls.mixed,p=[1.02,.97,.90];
  const w=list.find(w=>w.mark.includes('W')),R=5;
  if(w){
   const at=(a,b)=>w.uv(a*(w.hl-.35),b*(w.hw-.35));
   for(const a of [-1,1])for(const b of [-1,1]){const [u,v]=at(a,b);T.pinnacle(u,v,.75,20,38.6,p,3);for(const [x,y] of [[1.1,0],[0,1.1]]){const [m,n]=w.uv(a*(w.hl-.35-x),b*(w.hw-.35-y));T.pinnacle(m,n,.26,28,34.6,p,1.6)}}
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const [u,v]=at(a,b);T.pinnacle(u,v,.42,20,35,p,2)}
   // Stepped corner buttresses and ribs.
   for(const f of T.faces(w.cu,w.cv,w.hl,4,w.a,w.hw)){const L=f.len;for(const x of [.55,L-.55]){f.box(x,-1,1.1,13,0,.75,M[1],107);f.box(x,12,1.05,9,0,.5,rescoWalls.pale[1],107);f.box(x,21,1,9,0,.28,rescoWalls.pale[1],107)}for(const h of [14,20.4,29.6])f.box(L/2,h,L+.3,.3,0,.2,p);for(const x of [L/2,L/2-2.6,L/2+2.6])f.box(x,14.3,.22,15,0,.16,p)}
  }
  // The second tower's stair turret, with its stone lantern.
  t(45,25,2,0,25.4,{M,bands:[23],crown:'none',slits:[1,3,5,7].flatMap(j=>[[j,6,1.4,.3],[j,12,1.4,.3],[j,18,1.4,.3]])});
  T.lantern(45,25,1.95,25.4,29.6,{n:8,col:p,k:.7,open:.55});
  for(let j=0;j<8;j++){const a=2*PI*(j+.5)/8;T.pinnacle(45+2.05*Math.cos(a),25+2.05*Math.sin(a),.17,25.4,31.2,p,1.4)}
  T.cap(45,25,29.6,1.75,2.4,p,8,.9);
  for(const [u,v] of [[-11.5,16],[11.8,16.5]])t(u,v,1.15,8,17.6,{M,bands:[15.4],slits:[0,2,4,6].map(j=>[j,15.8,1.1,.3])});
  t(-42,-15,1.5,0,17.4,{M,crown:'cone',cone:3.4,coneM:rescoSlates.copper,slits:[0,2,4,6].flatMap(j=>[[j,5,1.3,.3],[j,11,1.3,.3]])});
  // Standing seam copper over the porch beside Wrexham Tower.
  {const c=rescoSlates.copper[1],P=K.P;quad(P(-35.2,18.4,8.2),P(-35.2,27.2,8.2),P(-30.9,27.2,9.9),P(-30.9,18.4,9.9),13,c);for(let v=18.9;v<27.2;v+=.8)quad(P(-35.2,v,8.26),P(-35.2,v+.08,8.26),P(-30.9,v+.08,9.96),P(-30.9,v,9.96),13,shade(c,1.15))}
 },
 je(o,ctx){
  if(o.name!=='Weir Hall')return;
  const {K}=ctx,T=rescoKit(ctx),M=rescoWalls.brown,trim=[.56,.43,.35],slits=[0,1,2,3,4,5,6,7].flatMap(j=>[[j,6,1.8,.5],[j,11,1.8,.5],[j,15.4,1.9,.55]]);
  // The two octagonal towers from Alumni Hall, and the wall between them.
  for(const u of [18.5,26.3])K.turret(u,30,2.3,ctx.low,18.4,{M,trim,bands:[4.6,9.6,14.4],flare:.42,slits});
  K.turret(-16,23.5,1.45,ctx.low,17.4,{M,trim,crown:'none',bands:[14.8,17],slits:[0,2,4,6].flatMap(j=>[[j,6,1.5,.34],[j,12,1.5,.34]])});T.lathe(-16,23.5,[[17.4,1.5,trim],[17.41,0,trim]],8);
  // The square pavilion turned on its corner: a glass lantern with crossed ribs on its flat roof.
  {const c=[-18.6,16.9],a=.785,P=(s,q,h)=>K.P(c[0]+s*Math.cos(a)-q*Math.sin(a),c[1]+s*Math.sin(a)+q*Math.cos(a),h),W=[.74,.77,.76],G=[.36,.46,.50];
   for(const s of [-1,1]){quad(P(-2.4,s*1.1,15.35),P(2.4,s*1.1,15.35),P(1.6,0,16),P(-1.6,0,16),44,G);quad(P(s*2.4,-1.1,15.35),P(s*2.4,1.1,15.35),P(s*1.6,0,16),P(s*1.6,0,16),44,G)}
   const bar=(p,q)=>{for(const [x,y] of [[.05,0],[0,.05]])quad(P(p[0]-x,p[1]-y,p[2]+.03),P(p[0]+x,p[1]+y,p[2]+.03),P(q[0]+x,q[1]+y,q[2]+.03),P(q[0]-x,q[1]-y,q[2]+.03),13,W)};
   for(const s of [-1,1])for(const e of [-1,1]){bar([e*2.4,s*1.1,15.35],[e*1.6,0,16]);bar([e*.8,s*1.1,15.35],[e*.8,0,16])}bar([-1.6,0,16],[1.6,0,16]);
   for(const s of [-1,1]){quad(P(-2.4,s*1.1,14.9),P(2.4,s*1.1,14.9),P(2.4,s*1.1,15.38),P(-2.4,s*1.1,15.38),13,W);quad(P(s*2.4,-1.1,14.9),P(s*2.4,1.1,14.9),P(s*2.4,1.1,15.38),P(s*2.4,-1.1,15.38),13,W)}}
  // Central bay and gable over the raised court.
  rescoOriel(ctx,0,18.45,[0,1],8.8,14.4,[[9.5,1.9],[12.4,1.4]],{M,q:{trim}})
 },
 gh(o,ctx){
  const {K}=ctx,T=rescoKit(ctx),t=K.turret,M=rescoWalls.rough,L=rescoTints.lime,copper=[.62,.72,.72];
  t(7.7,28.6,1.25,0,20.4,{M,bands:[16.4],crown:'none',slits:[0,2,4,6].flatMap(j=>[[j,6,1.3,.3],[j,12,1.3,.3]])});
  T.lantern(7.7,28.6,1.2,20.4,22.6,{n:8,col:L,k:.5,open:.55});T.cap(7.7,28.6,22.6,1.15,1.5,copper,8,2);
  t(-19,-30.7,1.45,0,21.6,{M,bands:[18.6],slits:[0,2,4,6].flatMap(j=>[[j,8,1.4,.3],[j,14,1.4,.3],[j,19.4,1.4,.4]])});
  t(27.6,21,1.05,0,12.4,{M,crown:'cone',cone:1.7,coneM:[13,[.45,.27,.22],3],slits:[0,2,4,6].map(j=>[j,8,1.3,.28])});
  // Bays over both sides of the Elm Street arch.
  for(const [v,s] of [[31.5,1],[19.4,-1]]){rescoOriel(ctx,11.7,v,[0,s],7.6,15.2,[[8.4,2],[11.8,2]],{w:3.4})}
  // Quatrefoil panel in the parapet of the gate tower.
  for(const f of T.faces(11.75,25.45,5.25,4,0,6.05))for(const x of [-1.2,0,1.2]){f.hoop(f.len/2+x,17.1,.34,.1,0,.09,L);f.disc(f.len/2+x,17.1,.34,.03,13,rescoDark)}
  // Bay of the common room with its pierced parapet.
  t(-6.5,-22.6,1.9,0,14.2,{M:rescoWalls.orange,bands:[4.2,8,11.6],crown:'none',slits:[4,5,6,7,0,1,2,3].flatMap(j=>[[j,1.4,2,1.0],[j,5.2,2,1.0],[j,9,2,1.0]])});
  T.balustrade(-6.5,-22.6,1.5,14.2,{col:L,urns:false,v:.8});
  // Diamonds of dark brick between the windows of the dining hall wing.
  {const f=K.frame([-6.8,13.1],[2.8,13.1],[-2,-9]);for(let j=0;j<3;j++){const x=4.8,h=2.2+j*2.6,q=(a,b)=>f.pt(x+a,h+b,.02);for(const [a,b,c,d] of [[-1,0,0,1.2],[0,1.2,1,0],[1,0,0,-1.2],[0,-1.2,-1,0]])quad(q(a,b),q(c,d),q(c*.86,d*.86),q(a*.86,b*.86),13,[.27,.16,.13])}}
 },
 tc(o,ctx){
  const {K}=ctx,T=rescoKit(ctx),green=[.30,.42,.37];
  // Vents on the ridge of the dining hall, and tall pale clusters of chimneys.
  for(const u of [-9,2,13]){const h=rescoSurface(ctx.list,u,8.5)-.4;K.B(u,8.5,h,1.7,1.7,1.2,green);T.lathe(u,8.5,[[h+1.2,1.35,green],[h+2,.2,green],[h+2,0,green]],4)}
  for(const u of [-44,-24.6,27.7,48])for(const v of [20.6])rescoOriel(ctx,u,v,[0,1],3.9,10.4,[[4.6,2],[7.9,2]],{w:3.4})
 },
 bkN(o,ctx){
  const {K}=ctx;const f=rescoOriel(ctx,21.5,17.7,[0,1],4.2,11,[[4.9,2.1],[8.4,2.1]],{w:4.8,crown:true,n:4});
  rescoButtress(ctx,21.5,17.7,[0,1],5.4,9.6);rescoOriel(ctx,-24.8,11.1,[0,1],3.9,9,[[4.7,1.8]],{w:3.6});
  // A carved niche above the bay.
  f.box(3,12.5,.9,2,0,.14,rescoTints.buff);f.box(3,12.8,.5,1.3,.1,.12,[.6,.55,.47])
 },
 bkS(o,ctx){
  const {K}=ctx,T=rescoKit(ctx);
  for(const [u,v,s] of [[-23.7,26.4,1],[21.85,27.6,1],[21.85,-31,-1]]){rescoOriel(ctx,u,v,[0,s],4.2,10.8,[[4.9,2.1],[8.3,2]],{w:4.4,crown:true});rescoButtress(ctx,u,v,[0,s],5,9.4)}
  // The slender spire on the dining hall.
  T.lantern(-2,19.3,.85,12.2,15.2,{n:8,col:[.34,.37,.38],k:.7,slats:true});T.lathe(-2,19.3,[[15.2,1,[.36,.42,.42]],[16.4,.62,[.36,.42,.42]],[21.4,.06,[.36,.42,.42]]],8);T.lathe(-2,19.3,[[21.4,.15,rescoGold],[21.7,.15,rescoGold],[21.8,.04,rescoGold],[23.2,.03,rescoGold]],6);K.B(-2,19.3,22.6,.8,.04,.18,rescoGold)
 },
 td(o,ctx){
  const {K,F}=ctx,T=rescoKit(ctx),W=rescoWhite,brick=rescoWalls.red,green=[.45,.58,.54],stone=[.60,.49,.41],here=(u,v)=>{const p=F.at(u,v);return inside(p,o.p)};
  if(here(-25,1.5)){
   // The gatehouse: a pediment to the street and one to the court, then the clock and steeple.
   for(const s of [-1,1]){
    const u=s<0?-32.3:-18.9,f=K.frame([u,-7],[u,4.7],[u+9*s,-1]),L=f.len;
    T.pediment(f,L/2,L-.4,12.7,3.5,{fill:s<0?W:W,eye:.62});
    for(const x of s<0?[.5,3.3,L-3.3,L-.5]:[])f.box(x,4.2,.7,8.4,0,.22,W);
    f.box(L/2,3.9,L,.34,0,.24,W);f.box(L/2,10.2,L,.24,0,.14,W);
    // Brownstone ground floor beside the arch.
    for(const x of [L*.13,L*.87])f.box(x,-1,L*.24,4.9,0,.1,[.88,.66,.54],106)
   }
   const u=-25.6,v=-1.15;
   T.tower(u,v,3.1,14,21.8,{M:brick,top:null,trim:W});
   for(const f of T.faces(u,v,3.1)){T.dial(f,3.1,19.3,1.25);f.box(3.1,21.4,6.9,.5,-.1,.5,W);f.box(3.1,17.1,6.4,.2,0,.12,W);for(const x of [.4,5.8])f.box(x,16.6,.6,4.8,0,.14,W);f.segment?.(3.1,21.9,3,.6,.3,W)}
   for(const a of [-1,1])for(const b of [-1,1])T.lathe(u+a*2.75,v+b*2.75,[[21.9,.3,W],[22.4,.3,W],[22.4,.2,W],[24.6,.02,W]],4);
   T.lantern(u,v,2.25,21.9,27.6,{open:.42});T.lathe(u,v,[[27.6,2.7,W],[27.9,2.2,W]],4,.5);
   for(const a of [-1,1])for(const b of [-1,1])T.lathe(u+a*1.95,v+b*1.95,[[27.7,.2,W],[28.1,.2,W],[29.6,.02,W]],4);
   T.lantern(u,v,1.5,27.8,32,{open:.46});T.lathe(u,v,[[32,1.95,W],[32.3,1.75,W],[33.3,1.45,W],[34.2,.75,W],[35.3,.18,W]],8);T.lathe(u,v,[[35.3,.1,rescoGold],[35.5,.24,rescoGold],[35.75,.24,rescoGold],[35.9,.04,rescoGold],[38.2,.03,rescoGold]],8);K.B(u,v,37.4,1.4,.05,.3,rescoGold)
  }
  // The matching pair in the inner corners, the hall's small octagon and the town hall's belfry.
  for(const [u,v] of [[-18.7,-40.5],[24,-40.5]])if(here(u,v)){for(const f of T.faces(u,v,1.65)){f.rect(0,3.3,12.5,16.4,0,13,W,9);f.box(1.65,16.2,3.8,.3,-.1,.35,W)}T.lantern(u,v,1.5,16.5,19,{n:8,open:.5,slats:true});T.cap(u,v,19,1.5,2.3,green,8,1.4)}
  // Three white bay windows of the dining hall's aisle over the lower court.
  if(here(8,18))for(const v of [11,18,25.4]){let u=-3;while(u<6&&!here(u,v))u+=.05;if(u<6)rescoOriel(ctx,u,v,[-1,0],-.35,4,[[.55,2.7]],{M:[13,W,1],w:3.2,depth:.85,n:3,foot:.3,q:{cols:3,rows:5}})}
  if(here(12,21)){T.lathe(12,21,[[14.8,1.35,W],[16.6,1.35,W]],8);T.lantern(12,21,1.2,16.6,19.3,{n:8,open:.5});T.cap(12,21,19.3,1.2,1.7,W,8,1.3)}
  if(here(5.3,-1.5)){for(const f of T.faces(5.3,-1.5,1.35))f.rect(0,2.7,7.4,9.6,0,13,W,9);T.lantern(5.3,-1.5,1.15,9.6,11.8,{slats:true});T.lathe(5.3,-1.5,[[11.8,1.8,W],[12.9,.2,W],[13.3,.14,W],[13.5,0,W]],4);
   // Columned porch at the west end.
   const f=K.frame([-.5,-6],[-.5,3],[-9,-1.5]);T.pediment(f,f.len/2,f.len+.3,6.6,2,{z:1.7});for(const x of [.6,3.2,f.len-3.2,f.len-.6]){const [a,b]=f.at(x,1.35);T.column(a,b,0,6.3,.3)}f.box(f.len/2,-.6,f.len+.4,.62,0,1.9,[.66,.63,.58])}
 },
 pc(o,ctx){
  const {K,F}=ctx,T=rescoKit(ctx),W=rescoWhite,here=(u,v)=>inside(F.at(u,v),o.p);
  if(here(-34,39)){
   // The gatehouse: a railed deck on the hipped roof with a bell cupola.
   K.B(-34,39,15.4,5.2,5.2,.5,shade(rescoTints.lead,1.05));T.balustrade(-34,39,2.5,15.9,{lattice:true,urns:false});
   T.lantern(-34,39,1.45,15.9,19,{slats:true});T.lantern(-34,39,1.25,19,22,{n:8,open:.55});T.cap(-34,39,22,1.25,2.3,W,10,2);
   for(const [a,b] of [[-3.6,0],[3.6,0]])for(const d of [-1,1])K.chimney(-34+a,39+b+d*.9,12.5,18.2,.95,.95,{M:rescoWalls.warm,cap:W,pots:1});
   for(const u of [-40.6,-27.9]){const s=u<-34?-1:1,f=K.frame([u,33],[u,45],[u+9*s,39]);K.dormer(f,6,12,{w:2.2,v:1.7,rise:.9,z:-.6,deep:2,M:[13,W],cheek:rescoSlates.violet,win:{k:.5,wide_:.6}})}
  }
  if(here(-34,-33)){
   // White temple front beside the Park Street range.
   for(const s of [-1,1]){const u=s<0?-40.05:-28,f=K.frame([u,-39.4],[u,-31],[u+9*s,-35]),L=f.len;const m=L/2,g=2.3,sand=[.88,.66,.54];
    // The covered way passes under it, between brown sandstone piers.
    f.rect(0,m-g,-1,3.6,.06,106,sand,2.8);f.rect(m+g,L,-1,3.6,.06,106,sand,2.8);f.rect(0,m-g,3.6,8.2,.05,13,W,9);f.rect(m+g,L,3.6,8.2,.05,13,W,9);f.rect(m-g,m+g,4.5,8.2,.05,13,W,9);
    for(const x of [m-g,m+g])quad(f.pt(x,-1,.06),f.pt(x,-1,-1.1),f.pt(x,4.5,-1.1),f.pt(x,4.5,.06),106,shade(sand,.8),.4,1.6);quad(f.pt(m-g,4.5,.06),f.pt(m+g,4.5,.06),f.pt(m+g,4.5,-1.1),f.pt(m-g,4.5,-1.1),13,shade(W,.6));
    f.box(m,4.42,2*g+.5,.26,0,.16,sand);for(const x of [m-g-.2,m+g+.2])f.box(x,-1,.5,5.45,0,.14,shade(sand,1.08),106);
    T.pediment(f,L/2,L,8.4,2.6,{eye:.5});for(const x of [.5,2.7,L-2.7,L-.5])f.box(x,3.8,.6,4.4,.05,.22,W);f.arch(L/2,4.4,1.7,6.4,.5,.09,13,[.16,.21,.24]);f.ring(L/2,1.7,6.4,.5,.16,.05,.16,W,undefined,4.4)}
  }
  if(here(-10,-54)){
   // The dining hall: a wide pediment over the middle three lights on both sides, and a white
   // cupola with a green dome on the ridge.
   const slate=rescoSlates.violet;
   for(const [v,s] of [[-47.6,1],[-60.7,-1]]){
    const f=K.frame([-24.5,v],[4.1,v],[-10,v+9*s]),x=(-10.4-f.at(0)[0])/(f.at(1)[0]-f.at(0)[0]),h=9.95,w=11.6,g=3.05;
    f.box(f.len/2,9.5,f.len,.36,0,.34,W);f.box(f.len/2,5.05,f.len,.16,0,.07,W);
    T.pediment(f,x,w,h,g,{z:.3});f.disc(x,h+g*.36,.82,.24,13,[.80,.82,.80]);f.hoop(x,h+g*.36,.82,.13,0,.32,W);
    for(let i=0;i<8;i++){const a=PI*(i+.5)/8;quad(f.pt(x+.12*Math.cos(a-.2),h+g*.3+.12*Math.sin(a-.2),.27),f.pt(x+.78*Math.cos(a-.03),h+g*.3+.78*Math.sin(a-.03),.27),f.pt(x+.78*Math.cos(a+.03),h+g*.3+.78*Math.sin(a+.03),.27),f.pt(x+.12*Math.cos(a+.2),h+g*.3+.12*Math.sin(a+.2),.27),13,W)}
    for(const t of [-1,1]){const q=(a,b,c)=>f.pt(x+t*a,b,c);quad(q(w/2+.25,h+.36,.42),q(0,h+g+.44,.42),q(0,h+g+.44,-6.5),q(w/2+.25,h+.36,-.6),slate[0],shade(slate[1],t<0?.92:1.04),2.2,1.2)}
   }
   K.B(-10.4,-54.15,11.8,3.7,3.7,3.4,W);T.balustrade(-10.4,-54.15,1.75,15.2,{v:.7});
   T.lantern(-10.4,-54.15,1.25,15.2,17.9,{n:8,open:.55});T.cap(-10.4,-54.15,17.9,1.25,1.5,[.45,.58,.54],10,1.5)
  }
  if(here(-34,0)){
   // Two shallow curved pediments in brick over Park Street.
   const f=K.frame([-39.9,-28],[-39.9,33],[-60,0]);for(const v of [-9.5,13.5]){const x=v+28,h=11,n=10,y=t=>1.9*(1-(2*t-1)**2);for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,p=(t,d,z)=>f.pt(x-2.85+5.7*t,h+y(t)+d,z);quad(p(a,-y(a),.18),p(b,-y(b),.18),p(b,0,.18),p(a,0,.18),rescoWalls.warm[0],rescoWalls.warm[1],.3,.6);quad(p(a,0,.34),p(b,0,.34),p(b,.24,.34),p(a,.24,.34),13,W);quad(p(a,.24,.34),p(b,.24,.34),p(b,.24,-1.6),p(a,.24,-1.6),13,shade(W,1.05))}}
  }
 },
 sm(o,ctx){
  const {K,F}=ctx,T=rescoKit(ctx),W=rescoWhite,L=rescoTints.lime,lime=rescoWalls.ashlar,here=(u,v)=>inside(F.at(u,v),o.p),copper=(u,v)=>K.turret(u,v,.85,16.4,18.9,{M:[13,[.25,.42,.37],1],trim:[.42,.62,.54],crown:'dome',flare:.1});
  if(here(-64,1)){
   // Four square turrets over the College Street gate.
   for(const u of [-70.9,-58.3])for(const v of [-5.6,5.6])for(const f of T.tower(u,v,2.15,ctx.low,28,{M:lime,trim:L,top:null,bands:[5.9,14.9,22.2],holes:f=>[{x:2.15,h:24.8,w:.8,v:2.5,k:.9},...[[19.8,1.8],[16.4,1.9],[11.6,2.6],[7.9,1.9],[1.9,1]].map(([h,v])=>({x:2.15,h,w:1.5,v,n:2}))]}))sillCrown(f,0,f.len,28,lime,L,3.4);
   // Stone bays of two floors on the gabled wings beside it.
   for(const v of [-9.9,11.6])rescoOriel(ctx,-55.9+(v>0?.7:0),v,[1,0],5.6,12.6,[[6.5,2],[9.9,2]],{M:lime,w:3.6});
  }
  if(here(-62,-34)){
   // Four fluted columns in the recessed porch of Byers Hall.
   const u=-74.4,f=K.frame([u,-41],[u,-25],[-99,-33]);f.rect(2.6,13.4,1.2,12.6,.05,13,[.28,.28,.28],9);for(const x of [3.4,6.4,9.6,12.6]){const [a,b]=f.at(x,.7);T.column(a,b,1.2,12.4,.52,[.86,.83,.77])}f.box(8,12.4,12,1.1,0,1.4,L);for(const x of [5,8,11])for(const [h,v] of [[1.8,3.4],[7,3.4]])rescoWindow(f,{x,h,w:1.5,v,n:2},L);
   for(let i=0;i<5;i++)f.box(8,-.6,11.6,.6+.36*(5-i),0,1.6+i*.42,[.74,.72,.68]);
   for(const g of T.faces(-62,-33.8,12.3,4,0,16)){g.box(g.len/2,12.8,g.len,.5,-.1,.55,L);g.box(g.len/2,17,g.len+.2,.3,-.1,.5,L)}
  }
  if(here(8,-36)){
   // The white cupola over the gatehouse, on a railed base.
   for(const f of T.faces(8.5,-35.5,2.1)){f.rect(0,4.2,14.8,17.6,0,13,W,9);f.box(2.1,17.4,4.7,.3,-.1,.35,W)}T.balustrade(8.5,-35.5,2,17.7);
   T.lantern(8.5,-35.5,1.5,17.7,22.6,{open:.5});T.lathe(8.5,-35.5,[[22.6,1.9,[.6,.62,.63]],[23.4,1.6,[.6,.62,.63]],[24.4,.7,[.6,.62,.63]],[25.6,.14,[.6,.62,.63]]],8);T.lathe(8.5,-35.5,[[25.6,.18,rescoGold],[25.9,.18,rescoGold],[26,.03,rescoGold],[27.4,.03,rescoGold]],6);
   for(const u of [-6,22])for(const d of [-1.6,1.6])K.chimney(u+d,-39.5,12.4,18.4,1.7,1,{M:rescoWalls.red,cap:L,pots:3})
  }
  if(here(-12,45)){K.turret(-8.2,52,1.4,0,22,{M:lime,trim:L,bands:[18.6],slits:[0,2,4,6].flatMap(j=>[[j,6,1.4,.34],[j,13,1.4,.34],[j,19.6,1.4,.34]])});copper(2.6,46);K.turret(16.5,49.7,1.3,13,19.2,{M:lime,trim:L,bands:[17]});rescoOriel(ctx,-13.2,35.9,[0,-1],7,17.6,[[7.8,2],[11.2,2],[14.6,2]],{M:lime,w:4.6})}
  if(here(-31,44)){copper(-28.5,46);rescoOriel(ctx,-31,36.3,[0,-1],1,12.8,[[1.6,2.1],[5,2],[8.4,2]],{M:lime,w:3.6})}
  if(here(-60,28)){copper(-56.6,24.6);copper(-66.6,36.4)}
  if(here(30,39)){
   // Head of College's House: a round white porch toward its garden.
   for(let i=0;i<6;i++){const t=PI+PI*(i+.5)/6;T.column(30.5+1.9*Math.cos(t),30.9+1.9*Math.sin(t),0,3.3,.17)}T.lathe(30.5,30.9,[[3.3,2.3,W],[3.7,2.3,W],[3.7,2.1,W],[3.71,0,W]],20)
  }
 },
 bf(o,ctx){
  const {K,list}=ctx,T=rescoKit(ctx),L=rescoTints.lime,W=rescoWalls.limestone,brick=rescoWalls.blend,w=list.find(w=>w.mark.includes('W'));
  if(w)for(const f of T.faces(w.cu,w.cv,w.hl,4,w.a,w.hw)){
   // The upper third in limestone, checkered with red and buff.
   const l=f.len,s=.62,n=Math.floor((l-1)/s),x0=(l-n*s)/2,z=.09;
   f.rect(0,l,18.6,w.e+.9,.05,107,W[1],3.4);
   for(const [h,rows] of [[18.7,2],[20.6,6]])for(let j=0;j<rows;j++)for(let i=0;i<n;i++)if((i+j)%2&&!(rows>2&&Math.abs(x0+(i+.5)*s-l/2)<1.6))quad(f.pt(x0+i*s,h+j*s,z),f.pt(x0+(i+1)*s,h+j*s,z),f.pt(x0+(i+1)*s,h+(j+1)*s,z),f.pt(x0+i*s,h+(j+1)*s,z),13,[.56,.27,.19]);
   for(const h of [12.2,18.3,20.1,24.6])f.box(l/2,h,l+.24,.3,0,.26,L);
   f.arch(l/2,20.7,1.5,22.9,.8,.1,13,shade(L,.62));f.ring(l/2,1.5,22.9,.8,.2,.05,.24,L,undefined,20.7);for(const t of [-1,1])f.box(l/2+t*1.35,20.7,.5,2.1,.05,.16,L);
   K.crenels(f,0,l,w.e+1,{w:1.1,gap:.8,v:1,t:.45,col:L,M:W});
   f.box(.5,-1,1,13,0,.22,[.92,.83,.68],107);f.box(l-.5,-1,1,13,0,.22,[.92,.83,.68],107)
  }
  // The higher block on its corner, with battlements of its own.
  T.tower(45.6,53.6,2.6,24,28,{M:brick,trim:L,top:'crenel',bands:[25],a:.02});
  // Round stair turret in the corner of the first court.
  K.turret(-17.6,-20.6,2,0,18,{n:12,M:brick,trim:L,bands:[9.4,14.6],crown:'cone',cone:2.6,slits:[0,1,2,3,4,5,6,7,8,9,10,11].map(j=>[j,15.6,1.5,.6])});T.pinnacle(-17.6,-20.6,.26,20.2,22.8,L,1.2);
  // Curved gables of the Head of College's house.
  for(const [u,v,s] of [[45.4,-64.7,-1]])rescoScroll(ctx,u,v,s,L)
 },
 pm(o,ctx){
  const {K,list}=ctx,T=rescoKit(ctx),L=rescoTints.lime,stone=rescoWalls.limestone,brick=rescoWalls.blend;
  const w=list.find(w=>w.mark.includes('W')&&w.cu<0);
  if(w){
   // Bass Tower above its brick shaft: belfry, open stone lantern, and a smaller stage.
   const {cu:u,cv:v,a}=w,r=Math.min(w.hl,w.hw);
   T.tower(u,v,r-.45,28.6,40.6,{a,M:brick,trim:L,top:null,bands:[30.9,40.2],holes:f=>[-2,2].map(t=>({x:f.len/2+t,h:32,w:2.3,v:7.4,k:.5,louvre:1,slats:[.62,.58,.50]}))});
   for(const f of T.faces(u,v,r-.4,4,a)){const l=f.len;f.rect(0,l,28.8,30.9,.05,107,stone[1],3.4);for(let i=0;i<6;i++){const x=l/2+(i-2.5)*1.1+(i>2?.5:-.5);f.arch(x,29.2,.55,30,.5,.08,13,rescoDark)}}
   T.balustrade(u,v,r-.75,40.7,{a,col:L,urns:false,v:1.1});
   for(const f of T.faces(u,v,r+.05,4,a)){const l=f.len;for(const x of [.75,l-.75]){f.box(x,-1,1.5,29,0,.55,brick[1],108);for(let h=1;h<27;h+=1.1)f.box(x,h,1.7,.5,0,.6,L)}for(const h of [9.8,18.6,28.4])f.box(l/2,h,l+.6,.35,0,.4,L)}
   const at=T.turn(u,v,a);for(const s of [-1,1])for(const t of [-1,1])T.pinnacle(...at(s*(r-1),t*(r-1)),.8,40.6,47,L,2.6);
   T.lantern(u,v,4.4,41,50.6,{a,col:[1.0,.94,.84],open:.52});T.lathe(u,v,[[50.6,4.6,L],[51,4.6,L],[51,4,L]],4,.5+a*2/PI);
   T.lantern(u,v,4,51,55.4,{a,col:[1.0,.94,.84],open:.3});for(const p of T.faces(u,v,4,4,a)){const q=p.at(0);T.pinnacle(u+(q[0]-u)*.68,v+(q[1]-v)*.68,.85,55.2,59,L,1.5)}
   {const p=T.faces(u,v,4,4,a).map(f=>f.at(0));quad(...p.map(q=>K.P(...q,55.4)),13,L)}
  }
  // The Prospect Street tower: a flat block, a higher battlemented one and a hanging turret.
  T.tower(78.3,-.3,3.6,20,29,{M:brick,trim:L,top:'crenel',bands:[25.6],l:3.2,holes:f=>[{x:f.len/2,h:26.2,w:1.3,v:1.7,n:2}]});
  K.turret(81.4,-3,1.35,19,31,{M:brick,trim:L,bands:[24,28],slits:[0,1,2,3,4,5,6,7].flatMap(j=>[[j,21.4,1.5,.34],[j,28.6,1.5,.4]])});T.lathe(81.4,-3,[[16.8,.2,L],[17.8,.8,L],[19,1.45,L]],8);
  // Limestone loggia on the south side of the great court.
  rescoLoggia(ctx,-39,30.4)
 }
};
// Stepped corner buttresses on a gable end.
function rescoButtress(ctx,u,v,out,half,h){
 const [a,b]=out,f=ctx.K.frame([u-half*b,v-half*a],[u+half*b,v+half*a],[u+9*a,v+9*b]),M=rescoWalls[ctx.S.wall],t=ctx.trim;
 for(const x of [.4,2*half-.4])for(const [y,H,d] of [[ctx.low,h*.45-ctx.low,1.1],[h*.45,h*.3,.75],[h*.75,h*.25,.4]]){f.box(x,y,.95,H,0,d,M[1],M[0]);quad(f.pt(x-.5,y+H,d+.04),f.pt(x+.5,y+H,d+.04),f.pt(x+.5,y+H+d*1.2,0),f.pt(x-.5,y+H+d*1.2,0),13,shade(t,1.05))}
}
// The side of the building nearest a point, seen from the direction out.
function rescoSide(ctx,u,v,[a,b],min=5){
 let best=null,far=6;
 for(const r of [ctx.o.p,...ctx.o.holes||[]])r.forEach((p,i)=>{
  const A=ctx.F.local(p),B=ctx.F.local(r[(i+1)%r.length]),L=dist(A,B);if(L<min||Math.abs((B[0]-A[0])*a+(B[1]-A[1])*b)>L*.5)return;
  const t=clamp(((u-A[0])*(B[0]-A[0])+(v-A[1])*(B[1]-A[1]))/L/L,0,1),d=Math.hypot(u-A[0]-t*(B[0]-A[0]),v-A[1]-t*(B[1]-A[1]));
  if(d<far){far=d;best=ctx.K.frame(A,B,[(A[0]+B[0])/2+9*a,(A[1]+B[1])/2+9*b])}
 });
 return best
}
// A curved gable that stands up in front of the end of a range, with stone edges and balls.
function rescoScroll(ctx,u,v,s,L){
 const w=ctx.list.reduce((p,q)=>{const d=q=>Math.hypot(q.cu-u,q.cv-v-s*-q.hl);return d(q)<d(p)?q:p}),f=rescoSide(ctx,u,v,[0,s]);if(!f)return;
 const T=rescoKit(ctx),c=f.len/2,H=w.hw,M=rescoWalls[ctx.S.wall],e=w.e,r=w.r,half=[[H,e-.2],[H,e+.9]];
 for(let i=0;i<=6;i++){const t=i/6*PI/2;half.push([H-.34*H*Math.sin(t),e+.9+(r-e)*.42*(1-Math.cos(t))])}
 for(let i=0;i<=6;i++){const t=i/6*PI/2;half.push([.62*H-.3*H*(1-Math.cos(t)),e+1.1+(r-e)*(.42+.4*Math.sin(t))])}
 const top=half.at(-1)[1];for(let i=0;i<=4;i++){const t=i/4*PI/2;half.push([.27*H*Math.cos(t),top+.25+.27*H*Math.sin(t)*.8])}
 const line=[...half.map(([x,h])=>[c-x,h]),...half.slice(0,-1).reverse().map(([x,h])=>[c+x,h])];
 for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i];if(b[0]-a[0]>.01)for(const z of [.1,-.36])f.poly([[a[0],e-.2],[b[0],e-.2],b,a],z,...M)}
 for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],q=(p,z,d)=>f.pt(p[0],p[1]+d,z);if(dist(a,b)<.01)continue;quad(q(a,.2,.05),q(b,.2,.05),q(b,-.46,.05),q(a,-.46,.05),13,shade(L,1.06));quad(q(a,.2,-.24),q(b,.2,-.24),q(b,.2,.05),q(a,.2,.05),13,shade(L,f.light))}
 for(const [x,h] of [[c-H+.25,e+1],[c+H-.25,e+1],[c,line[half.length-1][1]]]){const [p,q]=f.at(x,-.1);T.lathe(p,q,[[h,.2,L],[h+.3,.12,L],[h+.42,.3,L],[h+.7,.34,L],[h+.95,.18,L],[h+1.02,.02,L]],8)}
}
// Seven limestone bays on paired columns along the great court of Murray.
function rescoLoggia(ctx,u,v){
 const f=rescoSide(ctx,u,v,[-.24,-.97],12);if(!f)return;
 const L=rescoTints.lime,S=rescoWalls.limestone,n=7,W=Math.min(f.len-1,23),b=W/n,x0=(f.len-W)/2,z=.55,foot=x=>ground(...ctx.F.at(...f.at(x,1)))-ctx.Y,top=Math.max(foot(x0),foot(x0+W)),h0=Math.min(foot(x0),foot(x0+W)),C=top+4.4;
 for(let i=0;i<n;i++){
  const x=x0+(i+.5)*b,w=b-1.05,g=foot(x),sp=top+2.35;btSteps=6;
  f.rect(x-b/2,x-w/2,g-1.2,C,z,...S);f.rect(x+w/2,x+b/2,g-1.2,C,z,...S);if(i&&i<n-1)f.rect(x-w/2,x+w/2,g-1.2,g+.55,z,...S);f.over(x-w/2,x+w/2,x,w,sp,.5,sp,C,z,...S);
  // The arches at both ends stand open. The one on the east holds the door to the dining hall.
  if(!i||i===n-1){f.arch(x,g,w,sp,.5,.03,13,[.3,.27,.23]);f.ring(x,w,sp,.5,.22,.12,z+.08,L,undefined,g);btSteps=8;continue}
  f.arch(x,g+.55,w,sp,.5,.12,13,[.13,.18,.21]);f.ring(x,w,sp,.5,.22,.12,z+.08,L,undefined,g+.55);
  for(const t of [-1/6,1/6])f.box(x+t*w,g+.55,.08,sp+.8-g-.55,.12,.1,L);for(let h=sp;h>g+.7;h-=.95)f.box(x,h,w,.07,.12,.1,L);
  btSteps=8
 }
 for(let i=0;i<=n;i++)for(const s of [-.2,.2]){const x=x0+i*b+s,[p,q]=f.at(x,z+.2);rescoKit(ctx).lathe(p,q,[[foot(x)-.2,.2,L],[foot(x)+.6,.2,L],[foot(x)+.6,.13,L],[top+2.15,.12,L],[top+2.2,.19,L],[top+2.4,.21,L]],8)}
 f.box(f.len/2,C,W+.5,.32,-.05,z+.3,L);f.box(f.len/2,C+1.1,W+.3,.18,z-.35,.5,L);
 for(let i=0;i<n*4;i++)f.box(x0+(i+.5)*b/4,C+.32,.24,.78,z-.2,.2,L);
 for(const x of [x0,x0+W])f.box(x,h0-.5,.5,C+1.78-h0,0,z+.12,L)
 // Pediment over the middle bay.
 const c=f.len/2;f.rect(c-b*.62,c+b*.62,C+.3,C+1.9,z+.05,...S);f.poly([[c-b*.72,C+1.9],[c+b*.72,C+1.9],[c,C+3.1]],z+.05,...S);for(const s of [-1,1])quad(f.pt(c+s*b*.76,C+1.85,z+.25),f.pt(c,C+3.15,z+.25),f.pt(c,C+3.4,z+.05),f.pt(c+s*b*.76,C+2.1,z+.05),13,shade(L,1.06));f.disc(c,C+2.15,.42,z+.07,13,rescoDark);f.hoop(c,C+2.15,.42,.12,z,z+.14,L)
}
