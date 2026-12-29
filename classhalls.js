// Classroom buildings north of Grove Street, drawn from photographs, aerials and the
// state's 2023 height survey (cteco.uconn.edu).
// Watson Center, 60 Sachem Street: newhavenmodern.org inventory form 244-364-2, with a 1981
//  photograph, and registrar.yale.edu/wts-a30, wts-a60 for the windows.
// Mason Laboratory: buildingsofnewengland.com. Dunham Laboratory: superstock.com 1838-58557347.
// Luce Hall: jimsteinhart.com/s/CTYM.HTM. Rosenkranz Hall: metalarchitecture.com and the
//  passage at kentbloomerportfolio.com/project/yale-university-rosenkranz-hall-gate.
// Heights, roof shapes and wall lines are measured. Sides that no photograph shows, the
// metal panels of the Watson Center and the fronts of Rosenkranz Hall are estimates.
// The Watson Center's own axes: d along Sachem Street, u away from it.
const wtsAxis=[416.7,-529.7,15];
const wtsAt=(d,u)=>{const a=wtsAxis[2]*PI/180,c=Math.cos(a),s=Math.sin(a);return [wtsAxis[0]+d*c-u*s,wtsAxis[1]+d*s+u*c]};
const wtsParts={
 main:[[0,0],[30.2,0],[30.2,17.3],[0,17.3]],
 east:[[30.2,5],[35.2,3.6],[35.2,-6.2],[45.4,-6.2],[45.4,4.2],[35.2,4.2],[33.4,14],[30.2,14]],
 west:[[-15.6,-6.3],[-5,-6.3],[-5,4.3],[-15.6,4.3]],
 commons:[[-12.3,8.4],[-4.6,8.4],[-4.6,5.6],[0,5.6],[0,17.3],[-.4,50.2],[-16.2,50.1],[-16.2,37.2],[-12.3,37.2]],
 planter:[[31.4,22],[35.2,22],[35.2,48],[31.4,48]],
 garden:[[36,41],[43.6,41],[43.6,49.6],[36,49.6]]
};
// The map draws all of this as two blocks of even height. Only the low glass block, the two
// pavilions and the commons are buildings; the arm to the south is a planted wall.
function splitWatson(o){
 const P=k=>wtsParts[k].map(q=>wtsAt(...q)),make=(k,h,name=o.name)=>({...o,mapRecord:0,name:'Watson Center '+k,wts:k,h,holes:[],color:null,p:P(k)});
 if(o?.name==='Watson Center'&&o.p.length===12){
  o.drawn=o.p;o.p=P('main');o.wts='main';
  return [make('east',5.3),make('west',5.9),make('commons',4.7),make('planter',.8),make('garden',2.4)]
 }
 // The map has no name for the classroom block at 17 Hillhouse Avenue.
 if(o?.mapRecord===354&&o.p.length===18&&!o.name)o.name='17 Hillhouse Avenue';
 if(o?.name==='Founders Hall'&&o.p.length===12){
  o.drawn=o.p;o.p=[[-16.3,36.1],[-31,36.7],[-31.9,22.3],[-23.3,21.6],[-24.1,10.9],[-14.5,10.2],[-12.3,10.2],[-12.3,37.2]].map(q=>wtsAt(...q));o.h=8
 }
 return []
}
let wtsLevel=null;
const bronzeSkin=[.215,.185,.15],bronzeBar=[.135,.118,.098],seamRoof=[.215,.262,.245];
function watsonBuild(o){
 const k=o.wts;if(!k)return false;
 if(k==='main'||wtsLevel===null)wtsLevel=ground(...wtsAt(14,-1.5));
 const Y=wtsLevel,plan={Y,a:wtsAxis[2]*PI/180,at:wtsAt,local:([x,z])=>{const a=wtsAxis[2]*PI/180,c=Math.cos(a),s=Math.sin(a),X=x-wtsAxis[0],Z=z-wtsAxis[1];return [X*c+Z*s,Z*c-X*s]}};
 const S={wall:[13,bronzeSkin,4],trim:bronzeBar,sash:6,reveal:bronzeBar,plan},K=hallKit(o,0,S),{side,wall,P,B,frame,glaze,L}=K,low=-3;
 // Metal frame with tall panes between slim posts.
 const curtain=(f,x0,x1,top,{gap=2.52,sill=.55,head=.75}={})=>{
  const n=Math.max(1,Math.round((x1-x0)/gap)),w=(x1-x0)/n;
  f.rect(x0,x1,low,sill,0,13,shade(bronzeSkin,.9),4);f.rect(x0,x1,top-head,top,0,13,bronzeSkin,4);
  for(let i=0;i<n;i++){hallPanes++;glaze(f,x0+i*w,x0+(i+1)*w,sill,top-head,-.06)}
  for(let i=0;i<=n;i++)f.box(x0+i*w,low+1,.11,top-low-1,-.08,.17,bronzeBar);
  f.box((x0+x1)/2,sill-.05,x1-x0,.1,-.08,.14,bronzeBar);f.box((x0+x1)/2,top-head,x1-x0,.1,-.08,.14,bronzeBar)
 };
 // Folded metal panels, one seam every 1.2 metres.
 const panels=(f,x0,x1,top)=>{f.rect(x0,x1,low,top,0,13,bronzeSkin,4);const n=Math.round((x1-x0)/1.22);for(let i=0;i<=n;i++)f.box(x0+(x1-x0)*i/n,low+1,.05,top-low-1,0,.05,shade(bronzeSkin,1.35));f.box((x0+x1)/2,1.02,x1-x0,.05,0,.04,shade(bronzeSkin,.7))};
 const flat=(top,edge=.34)=>{roof([o.p],Y+top,13,[.33,.335,.335]);for(let i=0;i<o.p.length;i++){const f=side(i);f.box(f.len/2,top-edge+.06,f.len+.2,edge,-.3,.42,shade(bronzeBar,1.3))}};
 // Four slopes with standing seams, and a glazed triangle below the point.
 const pyramid=(d0,d1,u0,u1,eave,peak)=>{
  const e=.55,a=d0-e,b=d1+e,c=u0-e,q=u1+e,m=[(a+b)/2,(c+q)/2],top=P(...m,peak),lead=shade(seamRoof,1.5);
  const C=[[a,c],[b,c],[b,q],[a,q]];
  for(let i=0;i<4;i++){
   const A=C[i],D=C[(i+1)%4],l=Math.hypot(D[0]-A[0],D[1]-A[1]),tone=shade(seamRoof,[.86,1,1.12,.94][i]),at=(s,t,lift=0)=>{const x=A[0]+(D[0]-A[0])*s,y=A[1]+(D[1]-A[1])*s,M=[(A[0]+D[0])/2,(A[1]+D[1])/2];return P(x+(m[0]-M[0])*t,y+(m[1]-M[1])*t,eave+(peak-eave)*t+lift)};
   quad(at(0,0),at(1,0),top,top,13,tone);
   const n=Math.round(l/.62),w=.045/l;
   for(let j=1;j<n;j++){const s=j/n,t=1-Math.abs(2*s-1);if(t<.04)continue;quad(at(s-w,0,.05),at(s+w,0,.05),at(s+w,t*.985,.05),at(s-w,t*.985,.05),13,shade(tone,j%2?1.5:.62))}
   quad(at(0,0),at(1,0),at(1,0,-.28),at(0,0,-.28),13,lead);
   quad(at(0,0,-.28),at(1,0,-.28),P(...m,eave-.28),P(...m,eave-.28),13,shade(bronzeSkin,.8));
   if(i===0||i===2){
    const F=(s,t,z)=>at(s,t,z);
    quad(F(.33,.6,.09),F(.67,.6,.09),F(.5,.94,.09),F(.5,.94,.09),13,lead);
    quad(F(.375,.635,.12),F(.625,.635,.12),F(.5,.885,.12),F(.5,.885,.12),13,[.05,.06,.07])
   }
  }
  B(...m,peak-.12,.4,.4,.2,lead)
 };
 if(k==='main'){
  const f=side(0),l=f.len;
  curtain(f,0,11.6,5);curtain(f,16.6,l,5);
  // The way in runs right through the middle under a lower glass roof.
  curtain(f,11.6,16.6,4,{gap:1.25,sill:.12,head:.4});
  for(const x of [12.9,14.1,15.3]){f.box(x,.95,.05,.32,.09,.08,[.62,.60,.56])}
  f.box(14.1,3.02,5.6,.22,0,1.7,bronzeBar);f.box(14.1,-.55,3.2,.6,0,3.4,hallFlag);
  for(let j=0;j<9;j++){const e=(d,u)=>{const q=wtsAt(d,u);return point(q,Math.max(ground(...q)+.05,j<3?Y+.055:0))},u=-3.2-j*.62;quad(e(12.6,u),e(15.6,u),e(15.6,u-.6),e(12.6,u-.6),13,shade(hallFlag,.95+.06*(j%2)))}
  for(const s of [-1,1]){f.box(14.1+s*1.75,-.3,.09,1.35,.2,3.1,bronzeBar)}
  curtain(side(1),0,side(1).len,5);curtain(side(3),0,side(3).len,5);curtain(side(2),0,side(2).len,5,{gap:3.02,sill:.18});
  flat(5);
  for(const x of [11.6,16.6])K.tile(P(x,.1,4),P(x,17.2,4),P(x,17.2,5.06),P(x,.1,5.06),[13,bronzeSkin,4],17,1);
  quad(P(11.7,.15,5.09),P(16.5,.15,5.09),P(16.5,17.1,5.09),P(11.7,17.1,5.09),13,[.12,.155,.17]);
  for(let i=0;i<=11;i++)B(14.1,.4+i*1.5,5.08,4.8,.08,.07,[.40,.42,.42]);
  // Sloped glazing over the walk on the court side.
  const g=side(2);for(let i=0;i<10;i++){const a=l*i/10,b=l*(i+1)/10;hallPanes++;K.glaze(g,a,a,0,0,0);quad(g.pt(a,4.3,.05),g.pt(b,4.3,.05),g.pt(b,3.1,1.9),g.pt(a,3.1,1.9),13,shade([.20,.27,.30],i%2?1:1.12));g.box(a,3.0,.08,.12,1.84,.1,bronzeBar)}
  g.box(l/2,3,l,.12,1.84,.1,bronzeBar);for(let i=0;i<=5;i++)g.box(l*i/5,low+1,.12,2-low,1.8,.12,bronzeBar);
  for(const [d,u] of [[7,6],[22,10],[24,5]])B(d,u,5,1.2,1.2,.7,[.6,.61,.6])
 }else if(k==='west'||k==='east'){
  const q=k==='west'?[-15.6,-5,-6.3,4.3]:[35.2,45.4,-6.2,4.2],[a,b,c,e]=q,eave=5.4,m=[(a+b)/2,(c+e)/2];
  const faces=[frame([a,c],[b,c],[m[0],c-9]),frame([b,c],[b,e],[b+9,m[1]]),frame([b,e],[a,e],[m[0],e+9]),frame([a,e],[a,c],[a-9,m[1]])];
  faces.forEach((f,i)=>{
   const w=f.len;
   if(k==='west'){panels(f,0,w,eave);if(i===2)curtain(f,w-3.6,w-.5,eave,{gap:1.5})}
   // The east pavilion is glass at its street corner, so its classroom looks out at Sachem Street.
   else if(i===0){curtain(f,0,6.6,eave,{gap:2.2,sill:.75});panels(f,6.6,w,eave)}
   else if(i===3){panels(f,0,w-4.4,eave);curtain(f,w-4.4,w,eave,{gap:2.2,sill:.75})}
   else panels(f,0,w,eave)
  });
  pyramid(a,b,c,e,eave,10);
  if(k==='east'){
   // Glazed link back to the middle block.
   const p=[[30.2,14],[33.4,14],[35.2,4.2],[35.2,3.6],[30.2,5]].map(v=>wtsAt(...v));
   const r=frame([33.4,14],[35.2,4.2],[40,10]),s=frame([30.2,14],[33.4,14],[32,20]),t=frame([30.2,5],[35.2,3.6],[32,-5]);
   for(const f of [r,s,t])curtain(f,0,f.len,3.9,{gap:1.6});roof([p],Y+3.92,13,[.22,.27,.29])
  }
 }else if(k==='commons'){
  for(let i=0;i<o.p.length;i++){const f=side(i);if(f.len>1.2)i===0||i===7?panels(f,0,f.len,4.7):curtain(f,0,f.len,4.7,{gap:3,sill:.16})}
  flat(4.7);
  for(let i=0;i<4;i++)B(-8,41+i*2.4,4.72,9,.09,.05,[.42,.42,.41])
 }else if(k==='planter'){
  const [x0,x1,y0,y1]=[31.4,35.2,22,48],stone=[.50,.48,.44];
  for(let i=0;i<4;i++){const f=side(i);f.box(f.len/2,low,f.len,.62-low,-.36,.36,stone);f.box(f.len/2,.62,f.len+.1,.12,-.42,.5,shade(stone,1.2))}
  quad(P(x0,y0,.45),P(x1,y0,.45),P(x1,y1,.45),P(x0,y1,.45),13,[.20,.16,.11]);
  for(let i=0;i<22;i++){const u=y0+.9+i*1.13,d=(x0+x1)/2+(i%2?.72:-.7),v=.75+.35*((i*7)%5)/5;cube(...P(d,u,.4),1.15,1.05,v,13,shade([.13,.23,.10],.85+.3*((i*3)%4)/4),plan.a+i*.7)}
 }else{
  for(let i=0;i<4;i++){const f=side(i);f.rect(0,f.len,low,2.4,0,13,[.44,.42,.38],4);f.box(f.len/2,2.3,f.len+.2,.22,-.3,.4,[.56,.54,.50])}
  roof([o.p],Y+2.42,13,[.27,.23,.18])
 }
 return true
}
// Warm limestone, four storeys, four bays between stepped buttresses.
function masonBuild(o){
 const stone=[107,[1.40,1.23,.97],3.1],trim=[.71,.59,.41],brick=[108,[1.50,1.20,.84],2.6],K=hallKit(o,0,{wall:stone,trim,sash:4,reveal:shade(trim,.86)}),{side,wall,band,crenels,door,Y}=K,low=-2.2,top=16;
 const lights=(x,h,v,w=1.62)=>({x,h,v,w,n:2,mull:.13,transom:.62,rows:3,cols:2,back:.3,head:0,sill:0});
 const f=side(0),L=f.len,bay=L/4,cx=[0,1,2,3].map(i=>bay*(i+.5));
 const holes=[];
 cx.forEach((c,i)=>{
  for(const s of [-1.5,1.5]){
   if(i)holes.push(lights(c+s,2.45,1.75));
   holes.push(lights(c+s,5.35,1.95),lights(c+s,8.75,1.95))
  }
  for(const s of [-1.42,1.42])holes.push({...lights(c+s,12.75,1.9,2.05),transom:0,rows:2})
 });
 const dx=cx[0]+.72;holes.push({x:dx,h:.25,w:2.05,v:3.35,k:.62,open:true,back:.75,ring:.3});
 wall(f,0,L,low,top,holes);
 door(K.sub(f,dx,-.74,2.05),1.02,.25,{w:2,v:3.3,k:.62,leaf:[.42,.22,.09]});
 f.box(dx,low,3.4,.25-low,0,.8,hallFlag);
 // Square hood and name panel over the arch.
 for(const s of [-1,1])f.box(dx+s*1.62,2.3,.14,1.95,0,.16,trim);f.box(dx,4.15,3.4,.16,0,.2,trim);f.box(dx,4.45,4.1,.62,0,.06,shade(trim,1.12));
 for(const c of cx.slice(0)){
  const h0=c===cx[0]?5.2:2.3;
  for(const s of [-2.45,-.52,0,.52,2.45])f.box(c+s,h0,.11,10.75-h0,-.02,.13,shade(trim,1.08));
  for(const s of [-1.5,1.5])for(const [h,v] of [[4.35,.86],[7.45,1.15]])if(h>h0)for(const t of [-.4,.4])f.box(c+s+t,h,.62,v,-.02,.06,shade(trim,1.05));
  f.box(c,h0-.12,5.1,.16,0,.2,trim);f.box(c,10.75,5.1,.16,0,.16,trim)
 }
 // Buttresses shed water in two steps.
 for(let i=0;i<=4;i++){
  const x=clamp(bay*i,.55,L-.55);
  f.box(x,low,1.25,1.35-low,0,.95,stone[1],107);f.box(x,1.35,1.1,5.9,0,.78,stone[1],107);f.box(x,8.2,1.1,1.05,0,.46,stone[1],107);
  const slope=(h,z0,z1,v)=>{const a=x-.62,b=x+.62;quad(f.pt(a,h,z1+.06),f.pt(b,h,z1+.06),f.pt(b,h+v,z0),f.pt(a,h+v,z0),13,shade(trim,.62));for(const e of [a,b])quad(f.pt(e,h,0),f.pt(e,h,z1+.06),f.pt(e,h+v,z0),f.pt(e,h+v,0),13,shade(trim,.55))};
  slope(7.25,.46,.78,.95);slope(9.25,0,.46,.95)
 }
 band(f,1.2,.2,.12,trim);band(f,12.25,.18,.22,shade(trim,.7));band(f,12.43,.14,.34,trim);band(f,15.05,.22,.2,trim);
 crenels(f,.1,L-.1,top,{w:2.5,gap:1.05,v:.8,t:.42,col:trim,M:stone});
 for(let i=1;i<o.p.length;i++){
  const q=side(i),n=Math.max(1,Math.round(q.len/5.2)),xs=K.spread(0,q.len,q.len/n),hs=[];
  if(q.len>3)for(const x of xs)for(const [h,v] of [[1.5,2.3],[5.2,2.3],[8.75,2.1],[12.75,1.8]])hs.push({x,h,v,w:Math.min(2.9,q.len/n-1.1),n:3,mull:.12,rows:3,cols:1,head:.22,wide:.3});
  wall(q,0,q.len,low,top+.35,hs,brick);
  band(q,12.3,.24,.12,trim);band(q,15.1,.2,.12,trim);band(q,top+.3,.18,.2,trim)
 }
 roof([o.p],Y+top-.25,13,[.47,.45,.41]);
 for(let i=0;i<o.p.length;i++){const q=side(i);q.rect(0,q.len,top-.3,top+.35,-.42,13,shade(brick[1],.55))}
 for(const [d,u,l,w,h] of [[11,29,3.6,2.6,1.9],[8.5,33.5,1.4,4.6,1.2],[20.5,19,1.5,5.5,1.1],[17,41,2.4,1.4,1.2],[14,24,1.6,1.6,1.5]])K.B(d,u,top-.25,l,w,h,[.62,.63,.62]);
 return true
}
// Pale stone with a slate mansard roof, and the metal-clad wing that was added to its south.
function dunhamBuild(o){
 const p=o.p,stone=[107,[1.34,1.29,1.19],3.2],trim=[.66,.61,.52],slate=[109,[.98,1.0,.93],3],K=hallKit(o,8,{wall:stone,trim,sash:4,reveal:shade(trim,.9),roof:slate}),{side,wall,band,frame,L,at,P,Y,door,tile}=K,low=-2.4,eave=13.6;
 const lights=(x,h,v,w=2.9,n=4)=>({x,h,v,w,n,mull:.12,transom:.63,rows:3,cols:2,back:.28,head:.18,wide:.34});
 // Old wing: its outline runs from the entrance front around to the inner corner.
 const e0=17.4,e1=L[8][0],bd=L[7][1],base=[L[9],L[0],L[1],[L[1][0],0]];
 const face=(f,door0)=>{
  const n=Math.max(1,Math.round((f.len-1)/5.6)),w=f.len/n,hs=[];
  for(let i=0;i<n;i++){const x=w*(i+.5);hs.push({x,h:.35,w:2.7,v:1.15,n:3,rows:2,cols:2,mull:.12,head:.12,sill:0},lights(x,3.6,3.2),lights(x,8.3,3.0))}
  wall(f,0,f.len,low,eave,hs);
  for(let i=0;i<n;i++){const x=w*(i+.5);f.box(x,7.35,3.3,.7,0,.08,shade(trim,1.12));for(let j=-3;j<=3;j++)f.box(x+j*.45,7.42,.07,.56,.08,.05,trim);f.box(x,11.55,3.4,.14,0,.2,trim)}
  for(let i=0;i<=n;i++){const x=clamp(w*i,.3,f.len-.3);f.box(x,low,.7,2-low,0,.34,stone[1],107);f.box(x,2,.6,9.6,0,.22,stone[1],107);f.box(x,11.6,.66,.2,0,.3,trim)}
  band(f,1.85,.2,.2,trim);band(f,12.6,.18,.12,trim);band(f,eave-.25,.3,.26,trim)
 };
 for(let i=0;i<base.length;i++){const a=base[i],b=base[(i+1)%base.length];if(i===2){const g=frame([e0,L[1][1]],[e0,L[2][1]],[40,28]);face(g);const s=frame([e0,L[2][1]],[e0,0],[40,8]);wall(s,0,s.len,12,eave);continue}const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],c=[base.reduce((s,v)=>s+v[0],0)/base.length,base.reduce((s,v)=>s+v[1],0)/base.length];face(frame(a,b,[m[0]+(m[0]-c[0])*2,m[1]+(m[1]-c[1])*2]))}
 // Slate slopes on every side of a flat deck.
 const world=base.map(v=>at(...v)),top=stepIn(world,3.7),rise=18.7;
 for(let i=0;i<world.length;i++){
  const j=(i+1)%world.length,A=world[i],D=world[j],l=dist(A,D),n=Math.max(1,Math.ceil(l/8));
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],e=s=>point(mix(A,D,s),Y+eave),r=s=>point(mix(top[i],top[j],s),Y+rise);
  for(let k=0;k<n;k++)tile(e(k/n),e((k+1)/n),r((k+1)/n),r(k/n),[109,shade(slate[1],.9+.05*(i%4)),3],l/n,6.3)
 }
 roof([top],Y+rise,13,[.40,.39,.36]);
 {const f=frame([0,0],[e0,0],[8,-9]);for(const x of K.spread(1.5,f.len-1.5,5.2))K.dormer(f,x,eave+.4,{w:2.1,v:1.9,rise:0,z:-.9,deep:2.2,M:stone,win:{n:2,wide_:.7,rows:2}})}
 K.B(8.7,15,rise,5,10,1.6,[.45,.45,.43]);
 // The tall entrance bay.
 const bw=e1-e0,f=frame([e1,0],[e0,0],[e1,-9]),E=[f,frame([e1,bd],[e1,0],[e1+9,2])];
 const dx=bw/2,ow=2.5;
 wall(f,0,bw,low,15.4,[{x:dx,h:.2,w:ow,v:3.7,k:.7,open:true,back:.5,ring:.34},lights(dx,6.1,2.9,2.7,3),lights(dx,10.6,2.7,2.7,3)]);
 door(K.sub(f,dx,-.48,ow),ow/2,.2,{w:ow-.06,v:3.66,k:.7,leaf:[.36,.17,.08]});f.box(dx,low,4.4,.2-low,0,1.2,hallFlag);
 f.box(dx,4.45,3.5,.95,0,.07,shade(trim,1.25));f.box(dx,5.42,3.9,.2,0,.24,trim);f.box(dx,9.35,3.1,.8,0,.08,shade(trim,1.12));
 for(const x of [.42,bw-.42]){f.box(x,low,.86,2.2-low,0,.62,stone[1],107);f.box(x,2.2,.78,3.5,0,.44,stone[1],107);f.box(x,5.7,.72,8.6,0,.26,stone[1],107);f.box(x,5.6,.86,.2,0,.52,trim);f.box(x,14.2,.8,.2,0,.36,trim)}
 for(const s of [-1,1])K.lantern(f,dx+s*1.95,2.7);
 wall(E[1],0,bd,low,15.4,[lights(2.5,6.1,2.9,1.8,2),lights(2.5,10.6,2.7,1.8,2)]);
 const back=frame([e0,bd],[e1,bd],[e0,14]),far=frame([e0,0],[e0,bd],[0,2]);for(const g of [back,far])wall(g,0,g.len,12,15.4);
 for(const g of [...E,back,far]){band(g,14.7,.2,.14,trim);band(g,15.4,.26,.2,[.45,.58,.51])}
 quad(P(e0,0,15.5),P(e1,0,15.5),P(e1,bd,15.5),P(e0,bd,15.5),13,[.42,.52,.46]);
 // South wing: grey panels and long rows of windows.
 const grey=[.50,.52,.55],h=20.4,box=(f,l,from=low)=>{
  f.rect(0,l,from,h,0,13,grey,4);
  const n=Math.max(1,Math.round(l/1.62)),w=l/n;
  for(let y=.7;y<h-3;y+=3.95){if(y<from)continue;hallPanes++;for(let i=0;i<n;i++){hallPanes++;K.glaze(f,i*w+.05,(i+1)*w-.05,y,y+2.25,.03)}f.box(l/2,y+1.42,l,.07,.02,.07,[.70,.71,.71]);f.box(l/2,y-.06,l,.08,0,.12,[.70,.71,.71]);f.box(l/2,y+2.25,l,.08,0,.12,[.70,.71,.71]);f.box(l/2,y+2.95,l,.04,0,.02,shade(grey,.7))}
  for(let i=0;i<=n;i++)f.box(i*w,Math.max(from,-.3),i%4?.06:.14,h-Math.max(from,-.3),0,i%4?.08:.14,i%4?[.66,.67,.68]:shade(grey,1.12));
  f.box(l/2,h-.5,l+.1,.55,0,.12,shade(grey,.78))
 };
 for(const i of [2,3,4,5]){const f=side(i);box(f,f.len)}
 {const f=frame([e0,L[2][1]],[e0,bd],[0,12]);box(f,f.len,eave-.4)}
 {const f=frame([e0,bd],[e1,bd],[20,-9]);box(f,f.len,15)}
 const wing=[p[2],p[3],p[4],p[5],p[6],at(e0,bd)];roof([wing],Y+h,13,[.22,.225,.235]);
 const c=center(wing),ax=Math.atan2(p[3][1]-p[2][1],p[3][0]-p[2][0]);
 cube(c[0]-3,Y+h,c[1]-7,21,8.5,3.6,13,[.24,.25,.265],ax);cube(c[0]+3.2,Y+h,c[1]+3,9,2.6,2.2,13,[.66,.67,.67],ax);cube(c[0]-4.5,Y+h,c[1]+11,4.4,9.6,2,13,[.70,.71,.71],ax);
 return true
}
// Tan brick and bands of pale stone, two half-round windows over the door on Hillhouse Avenue.
function luceBuild(o){
 const brick=[108,[1.40,1.04,.74],2.6],pale=[.80,.77,.69],copper=[.36,.17,.10],frameCol=[.30,.14,.08],K=hallKit(o,6,{wall:brick,trim:pale,sash:2,reveal:shade(brick[1],.5)}),{side,wall,band,Y,P,door}=K,low=-2.4,top=13.2;
 const pane=(x,h,w,v,q={})=>({x,h,w,v,head:0,sill:0,back:.24,mullion:frameCol,rows:1,n:1,...q});
 // Pale stone below and across the third floor, each cut by thin joints.
 const layers=(f,x0,x1,hs)=>{
  const part=(a,b,M)=>wall(f,x0,x1,a,b,hs.filter(q=>q.h>=a-.01&&q.h<b),M),S=[107,[1.52,1.47,1.35],3.6];
  part(low,2.25,S);part(2.25,9.15,brick);part(9.15,11.4,S);part(11.4,top,brick);
  for(const h of [.55,1.4,2.2,9.15,9.9,10.65,11.36])f.box((x0+x1)/2,h,x1-x0,.05,0,h===2.2||h===9.15||h===11.36?.05:.015,shade(pale,h===2.2?1:.72));
  f.box((x0+x1)/2,top-.12,x1-x0+.1,.22,-.4,.52,shade(pale,.92))
 };
 for(let i=0;i<o.p.length;i++){
  const f=side(i),l=f.len;if(i===6)continue;
  const n=Math.max(1,Math.round(l/3.3)),hs=[];
  if(l>2)for(let j=0;j<n;j++){const x=l*(j+.5)/n;hs.push(pane(x,.3,1.35,1.75),pane(x,4.5,1.5,2.35,{n:2,mull:.07}),pane(x,9.62,1.4,1.35))}
  layers(f,0,l,hs)
 }
 const f=side(6),L=f.len,m=L/2,w=14.9;
 for(const s of [-1,1]){const g=K.sub(f,m+s*(w/2+(L-w)/4),0,(L-w)/2);layers(g,0,g.len,[pane(g.len/2,9.62,1.3,1.35)])}
 const g=K.sub(f,m,.75,w);
 layers(g,0,w,[pane(w/2-3.35,.25,1.45,1.8),pane(w/2+3.35,.25,1.45,1.8),{x:w/2,h:.12,w:3.1,v:2.05,open:true,k:0,back:.6,ring:.1,trim:copper},...[-3.55,3.55].map(x=>pane(w/2+x,4.25,4.1,3.0,{k:.5,ring:.34,proud:.02,trim:brick[1].map(v=>v*.42),n:3,mull:.1,sill:0})),...[-2,-1,0,1,2].map(i=>pane(w/2+i*2.72,9.62,1.42,1.35))]);
 for(const x of [0,w])quad(g.pt(x,low,0),g.pt(x,low,-.75),g.pt(x,top,-.75),g.pt(x,top,0),13,shade([.60,.44,.29],x?.9:.75));
 for(const x of [-3.55,3.55])g.box(w/2+x,4.1,4.5,.16,0,.12,pale);
 const d=K.sub(g,w/2,-.58,3.1);d.rect(0,3.1,.1,2.2,0,13,frameCol,4);for(let i=0;i<3;i++){hallPanes++;K.glaze(d,.1+i*1.0,.98+i*1.0,.22,2.1,.03)}
 // Curved canopy, with stone benches at each side of the paving.
 const n=10,arc=i=>{const t=-1+2*i/n;return [w/2+t*3.3,.1+2.0*Math.sqrt(Math.max(0,1-t*t*.72))]};
 for(let i=0;i<n;i++){const [a,p]=arc(i),[b,q]=arc(i+1);quad(g.pt(a,2.36,p),g.pt(b,2.36,q),g.pt(b,3.02,q),g.pt(a,3.02,p),13,shade(copper,.85+.3*Math.abs(i/n-.5)));quad(g.pt(a,3.02,p),g.pt(b,3.02,q),g.pt(b,3.02,0),g.pt(a,3.02,0),13,shade(copper,.8));quad(g.pt(a,2.36,p),g.pt(b,2.36,q),g.pt(b,2.36,0),g.pt(a,2.36,0),13,[.86,.80,.66])}
 for(const s of [-1,1])quad(g.pt(w/2+s*3.3,2.36,0),g.pt(w/2+s*3.3,2.36,arc(s>0?n:0)[1]),g.pt(w/2+s*3.3,3.02,arc(s>0?n:0)[1]),g.pt(w/2+s*3.3,3.02,0),13,shade(copper,.7));
 roof([o.p],Y+top-.2,13,[.64,.65,.66]);
 // Long barrel skylight.
 const A=[386.5,-375],D=[382.6,-359.6],len=dist(A,D),e=[(D[0]-A[0])/len,(D[1]-A[1])/len],R=2.45,s0=top-.2,at=(s,t,r=R)=>[A[0]+e[0]*s-e[1]*r*Math.cos(t),Y+s0+.7+r*.75*Math.sin(t),A[1]+e[1]*s+e[0]*r*Math.cos(t)];
 const ribs=9,seg=8;for(let i=0;i<ribs;i++)for(let j=0;j<seg;j++){const a=len*i/ribs,b=len*(i+1)/ribs,t=PI*j/seg,u=PI*(j+1)/seg;quad(at(a+.05,t),at(b-.05,t),at(b-.05,u),at(a+.05,u),13,shade([.74,.75,.70],.82+.2*Math.sin(t)))}
 for(const [s,k] of [[0,.8],[len,.95]])for(let j=0;j<seg;j++)quad(at(s,0,0),at(s,0,0),at(s,PI*(j+1)/seg),at(s,PI*j/seg),13,shade([.28,.32,.34],k));
 cube((A[0]+D[0])/2,Y+s0,(A[1]+D[1])/2,len+.4,2*R+.5,.72,13,[.78,.79,.78],Math.atan2(e[1],e[0]));
 return true
}
// Limestone piers and metal-framed glass, a set-back top floor under a thin white roof.
function rosenkranzBuild(o){
 const S=[107,[1.46,1.30,1.02],3.4],trim=[.72,.62,.47],metal=[.58,.60,.62],p=o.p,K=hallKit(o,8,{wall:S,trim,sash:2,reveal:shade(trim,.7)}),{side,frame,wall,band,L,Y,at,P,glaze}=K,low=-2.6,deck=12.7,top=16.6;
 // The long front on Prospect Street and the wing behind it, without the low passage.
 const e=L[11],r=L[12],t=.36,cutA=[e[0]+(r[0]-e[0])*t,e[1]+(r[1]-e[1])*t],body=[...L.slice(0,12),cutA];
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],W=body.map(v=>at(...v)),out=(a,b)=>{const m=mid(a,b),l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],k=inside(at(m[0]+n[0]*.3,m[1]+n[1]*.3),W)?-9:9;return frame(a,b,[m[0]+n[0]*k,m[1]+n[1]*k])};
 for(let i=0;i<body.length;i++){
  const f=out(body[i],body[(i+1)%body.length]),l=f.len,n=Math.max(1,Math.round(l/3.95)),w=l/n,street=i===8;
  if(l<3.4){wall(f,0,l,low,deck);wall(f,0,l,deck,deck+.9);continue}
  const hs=[];for(let j=0;j<n;j++)for(const [h,v] of [[.75,2.85],[4.75,2.75],[8.75,2.85]])hs.push({x:w*(j+.5),h,w:w-(street?1.25:1.55),v,n:street?2:3,mull:.07,mullion:metal,transom:.72,rows:1,head:0,sill:0,back:street?.42:.26});
  wall(f,0,l,low,deck,hs);
  f.box(l/2,low,l,.45-low,0,.1,[.50,.49,.46]);
  for(let j=0;j<n;j++)for(const h of [.75,4.75,8.75]){f.box(w*(j+.5),h-.12,w-(street?1.2:1.5),.12,-.02,.1,metal)}
  if(street)for(let j=0;j<=n;j++){const x=clamp(w*j,.4,l-.4);f.box(x,low,.8,deck+.35-low,0,.62,S[1],107);for(const h of [3.95,7.95,11.95])f.box(x,h,.84,.05,.02,.625,shade(trim,.7))}
  for(const h of [4.1,8.1])band(f,h,.1,.06,trim);
  f.box(l/2,deck,l,.36,-.3,.42,trim);
  // Glass top floor, 1.5 m back from the wall below.
  const g=K.sub(f,l/2,-1.5,Math.max(.5,l-2.2)),q=g.len,k=Math.max(1,Math.round(q/1.95));
  for(let j=0;j<k;j++){hallPanes++;glaze(g,q*j/k,q*(j+1)/k,deck+.35,top-.5,0)}
  for(let j=0;j<=k;j++)g.box(q*j/k,deck,.1,top-.2-deck,-.02,.12,metal);g.box(q/2,deck,q,.36,-.02,.1,metal);g.box(q/2,top-.6,q,.45,-.02,.1,metal);
  if(street)for(let j=0;j<=n;j++)f.box(clamp(w*j,.4,l-.4),deck+.36,.16,top-deck-.5,-.1,.16,[.86,.86,.84]);
  f.box(l/2,top-.12,l+.7,.34,-1.6,2.0,[.90,.90,.88])
 }
 roof([W],Y+deck+.02,13,[.72,.71,.68]);roof([W],Y+top+.2,13,[.93,.93,.91]);
 K.B(16,8,top+.2,9,4,1.7,[.86,.87,.87]);
 // The low passage to the court behind a patterned gate.
 const link=[cutA,r,L[13],L[0]],V=link.map(v=>at(...v)),h=7.4;
 for(const [a,b] of [[0,1],[2,3],[1,2]]){
  const g=out(link[a],link[b]);const m=g.len/2;
  if(g.len<4){wall(g,0,g.len,low,h);continue}
  const F=frame(link[a],link[b],mid(link[a],link[b]).map((v,i)=>v+(mid(link[a],link[b])[i]-mid(link[(a+2)%4],link[(b+2)%4])[i])*3));
  wall(F,0,F.len,low,h,[{x:m,h:.1,w:3.2,v:5.0,open:true,k:0,back:.7,ring:.05,trim}]);
  F.rect(m-1.6,m+1.6,.1,5.1,-.7,13,[.09,.085,.07],4);
  for(const x of [-1.55,-.8,.8,1.55])F.box(m+x,.1,.09,4.9,-.5,.08,metal);for(const y of [.1,3.1,4.05,4.95])F.box(m,y,3.2,.08,-.5,.08,metal);
  for(let j=-5;j<=5;j++)F.box(m+j*.14,.2,.03,2.9,-.48,.04,metal);
  for(const x of [-1.17,1.17])for(let y=.5;y<4.9;y+=.62)F.hoop(m+x,y,.27,.05,-.5,-.44,metal);
  for(const x of [-.5,0,.5])F.hoop(m+x,3.58,.24,.05,-.5,-.44,metal);
  for(const x of [-.62,.62])F.hoop(m+x,3.55,1.0,.04,-.44,-.4,[.66,.52,.30]);
  for(const h1 of [2.3,5.3])band(F,h1,.09,.05,trim);band(F,h-.3,.3,.14,trim);for(const s of [-1,1])F.box(m+s*2.2,3.5,.6,.1,0,.2,metal)
 }
 roof([V],Y+h,13,[.88,.88,.86]);
 return true
}
// Loria Center, 190 York Street: archiweb.cz/en/b/rozsireni-yale-art-architecture-building. A limestone
// box hangs over the sidewalk, grey zinc walls stand behind it and a curved top floor rises above.
function loriaBuild(o){
 const lime=[107,[1.44,1.37,1.25],8.4],zinc=[.36,.37,.38],bar=[.62,.64,.66],plan=hallPlan(o.p,5),K=hallKit(o,5,{wall:lime,trim:[.72,.69,.62],sash:6,reveal:shade(zinc,.8),plan}),{frame,wall,glaze,P,Y}=K,low=-1.6;
 const ribs=(f,x0,x1,h0,h1,gap=.62)=>{const n=Math.max(1,Math.round((x1-x0)/gap));for(let i=0;i<=n;i++)f.box(x0+(x1-x0)*i/n,h0,.045,h1-h0,0,.055,shade(zinc,1.3))};
 const win=(x,h,w=1.55,v=1.85,n=2)=>({x,h,w,v,n,mull:.07,mullion:bar,rows:1,head:0,sill:0,back:.16});
 const metal=(f,h0,h1,hs=[])=>{wall(f,0,f.len,h0,h1,hs,[13,zinc,4]);const xs=[...new Set([0,...hs.flatMap(q=>[q.x-q.w/2,q.x+q.w/2]),f.len])].sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i++){const m=(xs[i]+xs[i-1])/2,own=hs.filter(q=>Math.abs(q.x-m)<q.w/2);if(!own.length)ribs(f,xs[i-1],xs[i],Math.max(h0,-.4),h1)}
  f.box(f.len/2,h1-.1,f.len+.1,.22,-.2,.3,shade(zinc,1.25))};
 // Corners run clockwise from the north end of the front.
 const faces=c=>{const m=center(c);return c.map((a,i)=>{const b=c[(i+1)%4],k=[(a[0]+b[0])/2,(a[1]+b[1])/2];return frame(a,b,[k[0]+(k[0]-m[0])*3,k[1]+(k[1]-m[1])*3])})};
 const cap=(c,h,tint=[.76,.76,.74])=>roof([c.map(q=>plan.at(...q))],Y+h,13,tint);
 const rows=[12.2,16,19.75];
 // Limestone box: front, south, back, north.
 {const c=[[0,-.55],[12.9,-.55],[12.9,12],[.8,12]],F=faces(c),top=24.2,bottom=6.4;
  wall(F[0],0,F[0].len,bottom,top,[...rows.flatMap(h=>[win(6.7,h),win(8.75,h)]),...rows.map(h=>win(.85,h,1.45,1.95,1))]);
  for(const [a,b] of [[14.15,16],[17.95,19.75]])F[0].rect(.13,1.57,a,b,.02,13,shade(zinc,1.3),4);
  wall(F[1],0,F[1].len,bottom,top,rows.map(h=>win(10.2,h,1.5,1.85,1)));
  wall(F[2],0,F[2].len,bottom,top);
  const n=F[3],l=n.len;wall(n,0,l,bottom,top,rows.map(h=>win(l-1.35,h,2.3,1.95,2)));for(const [a,b] of [[14.15,16],[17.95,19.75]])n.rect(l-2.5,l-.2,a,b,.02,13,shade(zinc,1.3),4);
  for(const f of F){f.box(f.len/2,top-.1,f.len+.06,.18,-.3,.33,[.70,.68,.62]);f.box(f.len/2,bottom-.02,f.len+.04,.12,-.1,.12,shade(zinc,.8))}
  quad(P(...c[0],bottom),P(...c[1],bottom),P(...c[2],bottom),P(...c[3],bottom),13,[.52,.51,.48]);cap(c,top-.2)}
 // Glass and zinc below the box.
 {const c=[[.12,.15],[12.6,.35],[12.7,12],[.9,12]],F=faces(c);
  metal(F[0],low,6.4,[win(4.4,.35,6.4,2.4,4),win(5.6,3.5,8.2,2.2,5)]);metal(F[1],low,6.4);metal(F[3],low,6.4,[win(F[3].len-3.4,3.5,5.6,2.2,3)])}
 // Zinc front between the box and Rudolph Hall, with the glass lobby.
 {const c=[[12.75,1.9],[21.1,3.12],[21.1,14],[12.7,14]],F=faces(c),l=F[0].len,top=23.6;
  metal(F[0],low,top,[win(l/2,.1,l-1.1,5.4,5),win(l/2,6.3,l-1.1,5.6,5),...[14.1,17.9].flatMap(h=>[win(2,h),win(5.8,h)]),win(2,21,1.55,1.6),win(5.8,21,1.55,1.6)]);
  for(const h of [1.9,3.7,8.1,9.9])F[0].box(l/2,h,l-1.1,.07,-.12,.1,bar);F[0].box(l/2,2.7,4.4,.18,0,1.5,shade(zinc,.75));
  metal(F[1],low,top,rows.map(h=>win(5,h)));cap(c,top-.06)}
 // The deep middle of the building.
 {const c=[[.85,12],[19.4,12.2],[19.4,28],[1.98,28]],F=faces(c),top=24;
  metal(F[0],22,top);metal(F[1],low,top,rows.flatMap(h=>[win(6,h),win(11,h)]));metal(F[2],12.5,top,rows.flatMap(h=>[3,6.5,10,13.5].map(x=>win(x,h))));
  metal(F[3],low,top,[4.1,8.1,...rows].flatMap(h=>[3,6.6,10.2,13.4].map(x=>win(x,h))));cap(c,top-.08)}
 // Curved top floor.
 {const at=i=>{const t=PI*i/16;return [11-8*Math.cos(t),21.6-8*Math.sin(t)]},ring=[...Array.from({length:17},(_,i)=>at(i)),[19,27],[3,27]],top=32.4;
  for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],f=frame(a,b,[m[0]*2-11,m[1]*2-22]),w=f.len,glassy=i>=1&&i<=3;
   f.rect(0,w,23.8,top,0,13,shade(zinc,1.06),4);ribs(f,0,w,23.9,top,.78);if(glassy||i===17){hallPanes++;for(const [h,v] of [[25,2.9],[28.7,2]]){glaze(f,.06,w-.06,h,h+v,.03);f.box(w/2,h+v/2,w,.05,.02,.06,bar);for(const x of [0,w])f.box(x,h,.07,v,0,.09,bar);f.box(w/2,h-.06,w,.07,0,.09,bar);f.box(w/2,h+v,w,.07,0,.09,bar)}}
   f.box(w/2,top-.05,w+.04,.2,-.25,.32,shade(zinc,1.3))}
  cap(ring,top,[.82,.82,.80]);K.B(9.5,21.5,top,5.4,6.6,1.5,[.70,.71,.72])}
 // The low library wing behind, and the stair towers at the back.
 {const c=[[1.95,27.5],[19.6,27.5],[17,40.7],[2.8,40.2]],F=faces(c),top=13.4;for(const i of [1,2,3])wall(F[i],0,F[i].len,low,top,[1.2,5,8.9].flatMap(h=>K.spread(1,F[i].len-1,3.6).map(x=>win(x,h,1.7,2))));for(const i of [1,2,3])F[i].box(F[i].len/2,top-.1,F[i].len,.18,-.2,.28,shade(zinc,1.2));cap(c,top-.05,[.42,.40,.37])}
 for(const [c,top,stony] of [[[[16.8,37.7],[23.2,37.7],[23.5,52.1],[18,52]],28,0],[[[22.95,34.3],[28.5,33.95],[28.7,51.3],[23.4,51.4]],32,1]]){const F=faces(c);for(const [i,f] of F.entries()){const hs=i===2?[5,9,13,17,21,25].map(h=>win(f.len/2,h,1.6,1.7)):[];stony?wall(f,0,f.len,low,top,hs):metal(f,low,top,hs);f.box(f.len/2,top-.05,f.len,.18,-.2,.26,shade(zinc,1.2))}cap(c,top)}
 return true
}
// 17 Hillhouse Avenue, 1971: inventory form and 1981 photograph at newhavenmodern.org. Smooth slabs of
// Indiana limestone (yalealumnimagazine.org/blog_posts/4036) with narrow windows in pairs.
function hillhouse17Build(o){
 const slab=[107,[1.52,1.48,1.39],11],trim=[.80,.78,.72],dark=[.13,.13,.135],plan=hallPlan(o.p,17),K=hallKit(o,17,{wall:slab,trim,sash:6,reveal:[.62,.60,.55],plan}),{frame,wall,glaze,Y}=K,low=-2;
 const block=(d0,d1,u0,u1,top,from,skip=[])=>{
  const c=[[d0,u0],[d1,u0],[d1,u1],[d0,u1]],F=[frame(c[0],c[1],[(d0+d1)/2,u0-9]),frame(c[1],c[2],[d1+9,(u0+u1)/2]),frame(c[2],c[3],[(d0+d1)/2,u1+9]),frame(c[3],c[0],[d0-9,(u0+u1)/2])];
  F.forEach((f,i)=>{
   if(skip.includes(i))return;const l=f.len,n=Math.max(1,Math.round(l/3.25)),w=l/n,start=from[i],hs=[],end=i%2&&l<12;
   for(let h=4.9;h<top-2.6;h+=4){if(h<start+.2)continue;for(let j=0;j<n;j++)if(end){if(j===1)hs.push({x:w*(j+.5),h:h-.4,w:2.5,v:3.0,n:2,mull:.09,mullion:dark,rows:1,head:0,sill:0,back:.3})}else for(const s of [-.62,.62])hs.push({x:w*(j+.5)+s,h,w:.78,v:2.35,n:1,rows:1,head:0,sill:0,back:.34})}
   const foot=start<3.8?3.8:start;wall(f,0,l,foot,top,hs);
   // Dark glass at the ground between plain piers.
   if(start<3.8){const g=K.sub(f,l/2,-.85,l-.4);g.rect(0,g.len,low,.4,0,13,shade(trim,.6),4);for(let j=0;j<n;j++){hallPanes++;glaze(g,w*j,Math.min(g.len,w*(j+1)),.4,3.8,0)}for(let j=0;j<=n*2;j++)g.box(clamp(w*j/2,.03,g.len-.03),.4,.07,3.4,0,.07,dark);
    f.box(l/2,3.7,l,.12,-.9,.9,shade(trim,.7));for(let j=0;j<=n;j++)f.box(clamp(w*j,.5,l-.5),low,1,3.82-low,-.9,.9,slab[1],107)}
   for(let h=8.35;h<top-1;h+=4)if(h>foot)f.box(l/2,h,l,.035,0,.012,shade(trim,.62));
   f.box(l/2,top-.05,l+.06,.2,-.4,.44,shade(trim,1.04))
  });
  roof([c.map(q=>plan.at(...q))],Y+top-.15,13,[.90,.90,.89])
 };
 block(0,38.95,0,9.2,20.6,[low,low,low,low],[2]);
 block(-8.2,31.6,9.25,22.25,27.5,[20.6,low,21.9,low],[]);
 block(31.65,34.6,9.2,11.6,20.6,[low,low,low,low],[0,3]);
 block(-10.5,26.2,22.3,25.28,21.9,[low,low,low,low],[]);
 block(-15,23.5,25.32,34.6,21.9,[low,low,low,low],[]);
 // Ramped bridge and porch to the avenue, and the fans on the back roof.
 const f=frame([0,0],[38.9,0],[19,-9]);f.box(9.8,2.9,4.6,.3,0,2.6,trim);f.box(9.8,-.5,3.4,.55,0,5.5,hallFlag);for(const s of [-1,1])f.box(9.8+s*2.1,-.4,.35,3.3,1.9,.35,trim);
 for(let i=0;i<5;i++)K.B(-9+i*6.4,30.5,21.75,3.8,2.2,1.9,[.66,.68,.69]);
 return true
}
const classHalls={'Mason Laboratory':[7,masonBuild],'Dunham Laboratory':[10,dunhamBuild],'Luce Hall':[16,luceBuild],'Rosenkranz Hall':[14,rosenkranzBuild],'Loria Center':[24,loriaBuild],'17 Hillhouse Avenue':[18,hillhouse17Build]};
function classHallBuild(o){
 if(o.wts)return watsonBuild(o);
 const q=classHalls[o.name];return !!q&&o.campus&&!o.min&&o.p.length===q[0]&&q[1](o)
}
