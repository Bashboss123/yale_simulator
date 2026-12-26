// Davenport's two rooms from the inside. u runs along the wing from York Street, d runs
// back from the courtyard wall and h is height above the floor.
const dcTables=[...[21.7,24.9,28.1,31.3,34.5,37.7].flatMap(u=>[[u,2.55],[u,8.95]])];
function dcInterior(f,L,doors,obstacles){
 const W=[.93,.915,.865],walnut=[.215,.092,.05],panel=[.29,.13,.07],dark=[.13,.055,.032],oak=[.52,.31,.16],honey=[.62,.36,.17],brass=[.8,.57,.22],glow=[2.2,1.85,1.2],black=[.045,.05,.05],marble=[.06,.085,.078],day=[.8,.92,1],red=[.5,.05,.07],wine=[.42,.075,.075],navy=[.07,.13,.24],tan=[.72,.56,.38],green=[.13,.3,.12];
 const P=(u,d,h)=>f.pt(u,h,-d),Q=(a,b,c,e,col)=>quad(P(...a),P(...b),P(...c),P(...e),13,col);
 const D0=.4,D1=dcBack,U0=1.5,U1=dcEnd-.2,mid=(D0+D1)/2;
 // Six shaded faces, seen from any side of the room.
 const B=(u,d,h,w,l,v,col)=>{
  const a=u-w/2,b=u+w/2,c=d-l/2,e=d+l/2,k=h+v;
  Q([a,c,k],[b,c,k],[b,e,k],[a,e,k],shade(col,1.08));if(h>.55)Q([a,c,h],[b,c,h],[b,e,h],[a,e,h],shade(col,.62));
  Q([a,c,h],[b,c,h],[b,c,k],[a,c,k],shade(col,.9));Q([a,e,h],[b,e,h],[b,e,k],[a,e,k],shade(col,.95));
  Q([a,c,h],[a,e,h],[a,e,k],[a,c,k],shade(col,.8));Q([b,c,h],[b,e,h],[b,e,k],[b,c,k],shade(col,.84))
 };
 // One wall at a time: x runs along it, z comes out into the room.
 const wall=k=>k==='front'?(x,h,z=0)=>P(x,D0+z,h):k==='back'?(x,h,z=0)=>P(x,D1-z,h):k==='york'?(x,h,z=0)=>P(U0+z,x,h):k==='end'?(x,h,z=0)=>P(U1-z,x,h):k==='toDining'?(x,h,z=0)=>P(dcSplit-.2-z,x,h):(x,h,z=0)=>P(dcSplit+.2+z,x,h);
 const flat=(w,x,h,a,v,z,col)=>quad(w(x-a/2,h,z),w(x+a/2,h,z),w(x+a/2,h+v,z),w(x-a/2,h+v,z),13,col);
 const slab=(w,x,h,a,v,z,t,col)=>{
  flat(w,x,h,a,v,z+t,col);
  for(const s of [-1,1])quad(w(x+s*a/2,h,z),w(x+s*a/2,h,z+t),w(x+s*a/2,h+v,z+t),w(x+s*a/2,h+v,z),13,shade(col,s<0?.76:.86));
  quad(w(x-a/2,h+v,z),w(x+a/2,h+v,z),w(x+a/2,h+v,z+t),w(x-a/2,h+v,z+t),13,shade(col,1.1));
  quad(w(x-a/2,h,z),w(x+a/2,h,z),w(x+a/2,h,z+t),w(x-a/2,h,z+t),13,shade(col,.6))
 };
 // Raised fields inside a thin bead, stacked low and high as in both rooms.
 const field=(w,x,h,a,v,base,z=.02)=>{if(a<.24)return;slab(w,x,h,a,v,z,.016,shade(base,.66));slab(w,x,h+.05,a-.1,v-.1,z+.016,.016,shade(base,1.12))};
 // Walls with openings: [center, width, sill, head].
 function wainscot(w,from,to,top,base,holes,fields){
  const cuts=holes.filter(([x])=>x>from&&x<to).sort((a,b)=>a[0]-b[0]);let at=from;
  const run=(a,b)=>{
   if(b-a<.05)return;
   flat(w,(a+b)/2,0,b-a,top,.02,base);const n=Math.max(1,Math.round((b-a)/1.15)),s=(b-a)/n;
   for(let i=0;i<n;i++)for(const [h,v] of fields)field(w,a+(i+.5)*s,h,s-.2,v,base)
  };
  for(const [x,a,h,t] of cuts){
   run(at,x-a/2);at=x+a/2;
   if(h>.1){flat(w,x,0,a,h,.02,base);field(w,x,.24,a-.24,h-.4,base)}
   if(t<top)flat(w,x,t,a,top-t,.02,base)
  }
  run(at,to);slab(w,(from+to)/2,0,0.001,.2,.02,.05,base);
  for(const [a,b] of [...cuts.filter(c=>c[2]<.1),[to,0]].reduce(([o,x],c)=>[[...o,[x,c[0]-c[1]/2]],c[0]+c[1]/2],[[],from])[0])if(b-a>.1)slab(w,(a+b)/2,0,b-a,.19,.02,.045,shade(base,.9))
 }
 // A tall sash: the reveal, daylight, white bars, and a deep casing.
 function sash(w,x,a,h,t,casing,deep=.24){
  const v=t-h,frame=[.96,.95,.9];
  flat(w,x,h,a,v,-deep,day);
  for(const s of [-1,1])quad(w(x+s*a/2,h,.02),w(x+s*a/2,h,-deep),w(x+s*a/2,t,-deep),w(x+s*a/2,t,.02),13,shade(casing,.8));
  quad(w(x-a/2,h,.02),w(x+a/2,h,.02),w(x+a/2,h,-deep),w(x-a/2,h,-deep),13,casing);quad(w(x-a/2,t,.02),w(x+a/2,t,.02),w(x+a/2,t,-deep),w(x-a/2,t,-deep),13,shade(casing,.6));
  for(let i=0;i<=4;i++)flat(w,x-a/2+a*i/4,h,i%4?.035:.1,v,-deep+.03,frame);
  for(let i=0;i<=6;i++)flat(w,x,h+v*i/6-.02,a,i===3||i%6===0?.09:.035,-deep+.035,frame);
  for(const s of [-1,1])slab(w,x+s*(a/2+.09),h-.1,.18,v+.2,.02,.07,shade(casing,1.1));
  slab(w,x,h-.14,a+.5,.1,.02,.16,shade(casing,1.15));slab(w,x,t,a+.42,.17,.02,.1,shade(casing,1.1))
 }
 // An invented sitter in a gilt frame, in academic black against a dark ground.
 function portrait(w,x,h,a,v,i,gilt=brass){
  slab(w,x,h,a+.2,v+.2,.05,.06,gilt);flat(w,x,h+.1,a,v,.115,[[.16,.12,.09],[.12,.14,.13],[.2,.14,.1]][i%3]);
  const skin=skins[(i*3+1)%skins.length],cx=x+(i%2?.03:-.03),arc=(r,k,y,c,z,n=14)=>{for(let j=0;j<n;j++){const p=q=>w(cx+r*a*Math.cos(q),h+.1+y*v+k*v*Math.sin(q),z);quad(w(cx,h+.1+y*v,z),p(j*2*PI/n),p((j+1)*2*PI/n),p((j+1)*2*PI/n),13,c)}};
  const body=(q,c,z)=>quad(w(cx-.42*q*a,h+.1,z),w(cx+.42*q*a,h+.1,z),w(cx+.2*q*a,h+.1+.47*v,z),w(cx-.2*q*a,h+.1+.47*v,z),13,c);
  body(1,[[.06,.06,.08],[.2,.07,.07],[.07,.1,.18]][i%3],.12);body(.22,[.86,.84,.78],.123);
  arc(.155,.135,.63,hairs[(i*2+1)%hairs.length],.126);arc(.122,.118,.6,skin,.13)
 }
 const cone=(u,d,h,r0,r1,v,col,n=10)=>{for(let i=0;i<n;i++){const p=(j,r,y)=>[u+r*Math.cos(2*PI*j/n),d+r*Math.sin(2*PI*j/n),y];Q(p(i,r0,h),p(i+1,r0,h),p(i+1,r1,h+v),p(i,r1,h+v),shade(col,.9+.12*Math.cos(2*PI*i/n)))}};
 // Floors: long boards, narrow oak for the hall and wide pine for the Common Room.
 for(const [a,b,n,col] of [[dcSplit,dcEnd,44,[.6,.375,.19]],[U0-.2,dcSplit,30,[.78,.56,.34]]])for(let i=0;i<n;i++){
  const d=D0-.3+(D1-D0+.4)*i/n,e=D0-.3+(D1-D0+.4)*(i+1)/n,k=.93+.12*((i*7)%5)/4;Q([a,d,.012],[b,d,.012],[b,e,.012],[a,e,.012],shade(col,k));Q([a,e-.012,.016],[b,e-.012,.016],[b,e,.016],[a,e,.016],shade(col,.6))
 }
 for(const u of doors){Q([u-1.4,0,.014],[u+1.4,0,.014],[u+1.4,D0,.014],[u-1.4,D0,.014],oak);for(const s of [-1,1])Q([u+s*1.4,0,0],[u+s*1.4,D0+.02,0],[u+s*1.4,D0+.02,3.25],[u+s*1.4,0,3.25],walnut);Q([u-1.4,0,3.25],[u+1.4,0,3.25],[u+1.4,D0+.02,3.25],[u-1.4,D0+.02,3.25],dark)}
 const ceilS=3.95;
 // ---- Dining Hall ----
 const win=[20.09,24,27.91,31.82,35.73,39.64],top=4.35,hallFields=[[.26,.72],[1.14,2.9]],front=wall('front'),back=wall('back'),end=wall('end'),west=wall('fromCommon');
 const bright=win.map(u=>[u,1.62,1.45,4.1]);
 wainscot(front,dcSplit+.2,U1,top,panel,bright,hallFields);
 wainscot(back,dcSplit+.2,U1,top,panel,bright,hallFields);
 wainscot(end,D0,D1,top,panel,[[dcServeDoor,2.2,0,3]],hallFields);
 wainscot(west,D0,D1,top,panel,[[dcAisle,2.5,0,3.2]],hallFields);
 for(const u of win)sash(front,u,1.62,1.45,4.1,walnut);for(const u of win)sash(back,u,1.62,1.45,4.1,walnut,.16);
 // Fluted pilasters, then a deep cornice with its row of brackets.
 for(const w of [front,back])for(let i=0;i<win.length;i++)for(const s of [-1,1]){
  const x=win[i]+s*1.17;slab(w,x,.2,.24,4,.03,.08,walnut);for(let k=-1;k<=1;k++)flat(w,x+k*.065,.6,.022,3.3,.115,dark);slab(w,x,4.02,.3,.18,.03,.12,panel)
 }
 for(const [w,a,b] of [[front,dcSplit+.2,U1],[back,dcSplit+.2,U1],[end,D0,D1],[west,D0,D1]]){
  slab(w,(a+b)/2,top-.1,b-a,.13,.02,.1,walnut);slab(w,(a+b)/2,top+.03,b-a,.16,.02,.2,panel);slab(w,(a+b)/2,top+.19,b-a,.1,.02,.32,walnut);
  for(let x=a+.2;x<b;x+=.42)slab(w,x,top+.05,.12,.13,.2,.08,walnut);
  // Plain plaster above, up to where the vault springs.
  flat(w,(a+b)/2,top+.25,b-a,.85,.01,W)
 }
 for(let i=0;i<win.length;i++){
  const x=(win[i]+(win[i+1]||42))/2;
  if(i<5){portrait(front,x,1.75,.98,1.42,i);portrait(back,x,1.75,.98,1.42,i+5)}
  if(i%2)for(const w of [front,back]){slab(w,x,4.78,.5,.26,.01,.03,[.8,.78,.72]);for(let k=0;k<4;k++)flat(w,x,4.82+k*.05,.42,.018,.045,[.3,.3,.28])}
 }
 const spring=5.15,rise=2.2,half=(D1-D0)/2,N=22,vault=(u,t,o=0)=>{const q=PI*(t+1)/2;return P(u,mid-(half-o)*Math.cos(q),spring+(rise-o)*Math.sin(q))};
 for(let i=0;i<N;i++){
  const a=-1+2*i/N,b=-1+2*(i+1)/N,k=.86+.13*Math.sin(PI*(i+.5)/N);
  quad(vault(dcSplit+.1,a),vault(U1,a),vault(U1,b),vault(dcSplit+.1,b),13,shade([.96,.95,.92],k));
  for(const u of [dcSplit+.21,U1-.01])quad(vault(u,a),vault(u,b),P(u,mid,spring),P(u,mid,spring),13,shade(W,.93));
 }
 // Strapwork: circles down the crown, joined by diamonds and long moulded ribs.
 const strap=(pts,o=.05,wide=.05)=>{for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],[c,e]=pts[i],x=(c-a),y=(e-b)*half*1.35,l=Math.hypot(x,y)||1,p=-y/l*wide,q=x/l*wide/(half*1.35);
  quad(vault(a-p,b-q,o),vault(c-p,e-q,o),vault(c+p,e+q,o),vault(a+p,b+q,o),13,[.79,.775,.735])
 }};
 for(const t of [-.94,-.52,.52,.94])strap(Array.from({length:16},(_,i)=>[dcSplit+.2+(U1-dcSplit-.3)*i/15,t]));
 for(let i=0;i<6;i++){
  const u=20.2+i*3.76,r=1.05,k=r/(half*1.35);
  strap(Array.from({length:21},(_,j)=>[u+r*Math.cos(j*PI/10),k*Math.sin(j*PI/10)]));strap(Array.from({length:13},(_,j)=>[u+.42*Math.cos(j*PI/6),.4*k*Math.sin(j*PI/6)]),.056,.07);
  for(const s of [-1,1]){strap([[u-1.88,s*.52],[u-.7,s*k*.8]]);strap([[u+1.88,s*.52],[u+.7,s*k*.8]]);const t=s*.73,m=.6/(half*1.35);strap([[u-.8,t],[u,t-m],[u+.8,t],[u,t+m],[u-.8,t]]);strap([[u-1.88,t-m*1.3],[u-1.88,t+m*1.3]])}
  if(i<5)strap([[u+r,0],[u+3.76-r,0]])
 }
 // Brass chandeliers hang in pairs, with single ones between them.
 const chandelier=(u,d,h=3.35)=>{
  const crown=spring+rise*Math.sqrt(Math.max(0,1-((d-mid)/half)**2))-.02;
  B(u,d,h+.5,.022,.022,crown-h-.5,black);cone(u,d,crown-.1,.05,.16,.1,W,8);
  cone(u,d,h-.12,.03,.13,.13,brass,8);cone(u,d,h+.01,.13,.05,.12,brass,8);cone(u,d,h+.13,.05,.1,.12,brass,8);cone(u,d,h+.25,.1,.025,.26,brass,8);
  for(let i=0;i<8;i++){
   const a=i*PI/4,at=(r,y)=>[u+r*Math.cos(a),d+r*Math.sin(a),y],n=[-Math.sin(a)*.014,Math.cos(a)*.014],arm=[[.08,h+.06],[.26,h-.07],[.42,h],[.5,h+.12]];
   for(let j=1;j<4;j++){const p=at(...arm[j-1]),q=at(...arm[j]);Q([p[0]-n[0],p[1]-n[1],p[2]],[q[0]-n[0],q[1]-n[1],q[2]],[q[0]+n[0],q[1]+n[1],q[2]],[p[0]+n[0],p[1]+n[1],p[2]],brass);Q(p,q,[q[0],q[1],q[2]+.03],[p[0],p[1],p[2]+.03],shade(brass,.8))}
   const [x,y,z]=at(.5,h+.12);B(x,y,z,.07,.07,.02,brass);B(x,y,z+.02,.03,.03,.1,W);cone(x,y,z+.12,.026,.006,.09,glow,5)
  }
 };
 for(const u of [21.9,29.7,37.5])for(const s of [-1,1])chandelier(u,mid+s*2.15);for(const u of [25.8,33.6])chandelier(u,mid);
 // Oak tables across the room and slat-back chairs with red leather seats.
 const chair=(u,d,s)=>{
  const x=k=>u+s*k;
  for(const e of [-.19,.19]){B(x(-.17),d+e,0,.045,.045,.43,honey);B(x(.21),d+e,0,.045,.05,.92,honey);B(x(.02),d+e,.2,.36,.025,.035,honey)}
  B(x(0),d,.42,.44,.45,.045,honey);B(x(-.01),d,.465,.38,.39,.025,[.5,.12,.09]);B(x(.22),d,.84,.04,.46,.12,honey);B(x(.22),d,.56,.03,.4,.045,honey);
  for(const e of [-.12,-.04,.04,.12])B(x(.22),d+e,.6,.018,.035,.25,shade(honey,.92))
 };
 for(const [u,d] of dcTables){
  obstacles.push([u,d,1.06,1.72]);
  B(u,d,.76,.94,3.4,.055,[.56,.33,.17]);B(u,d,.68,.8,3.2,.08,shade(oak,.8));
  for(const e of [-1.4,1.4]){B(u,d+e,.08,.12,.12,.6,oak);B(u,d+e,0,.72,.12,.08,oak);B(u,d+e,.6,.7,.1,.08,oak)}B(u,d,.2,.07,2.8,.08,oak);
  for(const s of [-1,1])for(const j of [-1,0,1])chair(u+s*.83,d+j*1.08,s);
  B(u,d,.815,.13,.13,.05,[.85,.85,.8]);B(u+.05,d+.12,.815,.05,.05,.11,[.8,.82,.84])
 }
 // Far end: a carved overmantel with a clock and shield, and the hall's gnome on a stand.
 slab(end,mid,1.05,3.2,.12,.02,.3,walnut);slab(end,mid,3.75,2.6,.16,.02,.18,walnut);portrait(end,mid+2.9,1.75,1.1,1.6,13);
 for(const s of [-1,1])slab(end,dcServeDoor+s*1.2,0,.2,3.1,.03,.09,walnut);slab(end,dcServeDoor,3,2.7,.2,.03,.14,walnut);
 const face=(r,z,c,h=4.95,n=20)=>{for(let j=0;j<n;j++){const p=q=>end(mid+r*Math.cos(q),h+r*Math.sin(q),z);quad(end(mid,h,z),p(j*2*PI/n),p((j+1)*2*PI/n),p((j+1)*2*PI/n),13,c)}};
 slab(end,mid,4.4,1.5,.2,.02,.3,walnut);face(.5,.1,walnut);face(.42,.12,brass);face(.37,.13,[.95,.92,.82]);for(let j=0;j<12;j++){const q=j*PI/6;flat(end,mid+.3*Math.cos(q),4.93+.3*Math.sin(q),.03,.04,.14,black)}flat(end,mid,4.94,.03,.27,.142,black);flat(end,mid+.09,4.94,.2,.03,.142,black);
 flat(end,mid,1.5,2.5,1.9,.1,[.93,.93,.92]);slab(end,mid,3.4,2.6,.1,.08,.1,[.8,.8,.8]);
 B(40.5,10.3,0,.6,.6,.95,walnut);cone(40.5,10.3,.95,.17,.13,.34,[.1,.2,.5]);cone(40.5,10.3,1.29,.1,.09,.13,[.86,.6,.46],8);cone(40.4,10.3,1.18,.02,.1,.18,[.94,.93,.9],8);cone(40.5,10.3,1.42,.115,.01,.3,[.75,.08,.06],8);obstacles.push([40.5,10.3,.55,.55]);
 // ---- Servery ---- plain and bright, with the counter dining.js adds along its back.
 const S1=48.42,V1=9,tile=[.9,.91,.88],steel=[.62,.66,.68],sv={f:front,b:(x,h,z=0)=>P(x,V1-z,h),e:(x,h,z=0)=>P(S1-z,x,h),w:(x,h,z=0)=>P(dcEnd+.2+z,x,h)};
 Q([dcEnd,D0-.4,.013],[S1+.2,D0-.4,.013],[S1+.2,V1,.013],[dcEnd,V1,.013],[.5,.47,.43]);
 for(let u=dcEnd+.6;u<S1;u+=.6)Q([u,D0,.017],[u+.02,D0,.017],[u+.02,V1,.017],[u,V1,.017],[.4,.38,.35]);for(let d=1;d<V1;d+=.6)Q([dcEnd,d,.017],[S1,d,.017],[S1,d+.02,.017],[dcEnd,d+.02,.017],[.4,.38,.35]);
 Q([dcEnd,D0,ceilS],[S1,D0,ceilS],[S1,V1,ceilS],[dcEnd,V1,ceilS],[.95,.94,.91]);
 wainscot(sv.f,dcEnd+.2,S1,ceilS,tile,[[43,2.8,0,3.25],[47.2,1.62,1.45,3.6]],[]);sash(sv.f,47.2,1.62,1.45,3.6,W);
 wainscot(sv.b,dcEnd+.2,S1,ceilS,tile,[],[]);wainscot(sv.e,D0,V1,ceilS,tile,[],[]);wainscot(sv.w,D0,V1,ceilS,tile,[[dcServeDoor,2.2,0,3]],[]);
 for(const [w,a,b] of [[sv.b,dcEnd+.2,S1],[sv.e,D0,V1],[sv.w,3.2,V1]]){slab(w,(a+b)/2,1.05,b-a,.06,.02,.03,navy);slab(w,(a+b)/2,ceilS-.14,b-a,.14,.02,.08,W)}
 for(const s of [-1,1])Q([dcEnd-.22,dcServeDoor+s*1.1,0],[dcEnd+.22,dcServeDoor+s*1.1,0],[dcEnd+.22,dcServeDoor+s*1.1,3],[dcEnd-.22,dcServeDoor+s*1.1,3],walnut);
 Q([dcEnd-.22,dcServeDoor-1.1,3],[dcEnd+.22,dcServeDoor-1.1,3],[dcEnd+.22,dcServeDoor+1.1,3],[dcEnd-.22,dcServeDoor+1.1,3],dark);
 for(const u of [43.4,46.6])for(const d of [2.6,6]){B(u,d,ceilS-.06,.62,1.3,.05,[1.9,1.85,1.7])}
 // Drinks and salad along the end wall, trays and plates by the way in.
 B(48,3.6,0,.72,3,.9,oak);B(48,3.6,.9,.78,3.06,.05,[.85,.85,.82]);obstacles.push([48,3.6,.5,1.6]);
 for(let i=0;i<3;i++){B(48.08,2.6+i*.62,.95,.5,.5,.72,steel);B(47.82,2.6+i*.62,1.36,.02,.4,.22,[[.7,.3,.1],[.25,.5,.2],[.2,.35,.6]][i]);B(47.78,2.6+i*.62,1.2,.06,.05,.09,black)}for(let i=0;i<6;i++)cone(47.85+.2*(i%2),4.55+.14*(i>>1),.95,.05,.06,.24,[.85,.9,.93],8);
 B(41.95,5.6,0,.66,1.6,.86,oak);obstacles.push([41.95,5.6,.42,.88]);for(let i=0;i<9;i++)B(41.95,5.2,.86+i*.03,.42,.55,.022,[.075,.25,.31]);for(let i=0;i<8;i++)cone(41.95,6,.86+i*.03,.1,.14,.022,[.93,.93,.9],10)
 // ---- Common Room ----
 const ceil=3.72,white=[.955,.94,.895],cf=[[.24,.62],[1,2.35]],cFront=[8.36,12.27,16.18].map(u=>[u,1.62,1.1,3.35]),cBack=[[13.5,1.5,1.05,3.3],[16.4,1.3,1.05,3.3]],york=wall('york'),to=wall('toDining');
 const niches=[4.9,10.9];
 wainscot(front,U0,dcSplit-.2,ceil,white,[...cFront,[5,2.8,0,3.25]],cf);
 wainscot(back,U0,dcSplit-.2,ceil,white,[...cBack,...niches.map(u=>[u,1.16,.86,2.95]),[7.9,2,0,1.3]],cf);
 wainscot(york,D0,D1,ceil,white,[],cf);wainscot(to,D0,D1,ceil,white,[[dcAisle,2.5,0,3.2]],cf);
 for(const [u,a,h,t] of cFront)sash(front,u,a,h,t,white);for(const [u,a,h,t] of cBack)sash(back,u,a,h,t,white,.16);
 Q([U0-.1,D0,ceil],[dcSplit,D0,ceil],[dcSplit,D1,ceil],[U0-.1,D1,ceil],[.93,.92,.88]);
 for(const u of [5.6,9.8,14])B(u,mid,ceil-.24,.34,D1-D0,.24,[.95,.935,.89]);
 for(const [w,a,b] of [[front,U0,dcSplit-.2],[back,U0,dcSplit-.2],[york,D0,D1],[to,D0,D1]]){slab(w,(a+b)/2,ceil-.16,b-a,.16,.02,.14,white);slab(w,(a+b)/2,.9,b-a>17?0.001:.001,.05,.02,.03,white)}
 // The doorway between the rooms.
 for(const s of [-1,1]){Q([dcSplit-.22,dcAisle+s*1.25,0],[dcSplit+.22,dcAisle+s*1.25,0],[dcSplit+.22,dcAisle+s*1.25,3.2],[dcSplit-.22,dcAisle+s*1.25,3.2],white);slab(to,dcAisle+s*1.36,0,.2,3.3,.03,.07,white);slab(west,dcAisle+s*1.36,0,.2,3.3,.03,.09,walnut)}
 Q([dcSplit-.22,dcAisle-1.25,3.2],[dcSplit+.22,dcAisle-1.25,3.2],[dcSplit+.22,dcAisle+1.25,3.2],[dcSplit-.22,dcAisle+1.25,3.2],shade(white,.8));slab(to,dcAisle,3.2,3,.18,.03,.12,white);slab(west,dcAisle,3.2,3,.2,.03,.14,walnut);
 // Dark marble fireplace, the portrait over it and the arched bookshelves.
 flat(back,7.9,.05,1.5,1,.0,[.02,.02,.02]);for(const s of [-1,1]){slab(back,7.9+s*.95,0,.42,1.3,.02,.2,marble);slab(back,7.9+s*.95,.1,.24,1,.22,.03,shade(marble,1.5))}
 slab(back,7.9,1.02,1.5,.28,.02,.18,shade(marble,1.25));slab(back,7.9,1.3,2.55,.09,.02,.34,marble);slab(back,7.9,1.39,2.7,.07,.02,.4,shade(marble,1.3));B(7.9,D1-.35,.012,2.3,.6,.03,marble);
 for(let i=0;i<4;i++)flat(back,7.4+i*.33,.14,.02,.62,.06,brass);for(const h of [.14,.75])flat(back,7.9,h,1.1,.03,.062,brass);portrait(back,7.9,1.72,1.15,1.5,4,[.3,.17,.09]);
 const books=[[.13,.2,.13],[.35,.09,.08],[.1,.13,.24],[.44,.33,.18],[.2,.12,.08],[.3,.26,.2]];
 for(const u of niches){
  const w=1.16,z=-.2;flat(back,u,.86,w,2.09,z,shade(white,.8));for(const s of [-1,1])quad(back(u+s*w/2,.86,.02),back(u+s*w/2,.86,z),back(u+s*w/2,2.95,z),back(u+s*w/2,2.95,.02),13,shade(white,.86));
  for(let k=0;k<4;k++){const h=.86+k*.42;slab(back,u,h,w,.035,z,.21,white);if(k<3)for(let i=0;i<17;i++){const v=.25+.09*((i*5+k*3)%4)/3;slab(back,u-.5+i*.063,h+.035,.053,v,z,.15,books[(i*3+k*5+(u|0))%6])}}
  // Round heads: fill the corners of the opening above the spring line.
  for(let i=0;i<10;i++){const g=j=>[w/2*Math.cos(j*PI/10),2.37+w/2*Math.sin(j*PI/10)],[x,y]=g(i),[X,Y]=g(i+1);quad(back(u+x,y,.025),back(u+X,Y,.025),back(u+X,2.98,.025),back(u+x,2.98,.025),13,white);
   const k=1.13;quad(back(u+x,y,.05),back(u+X,Y,.05),back(u+X*k,2.37+(Y-2.37)*k,.05),back(u+x*k,2.37+(y-2.37)*k,.05),13,shade(white,1.05))}
 }
 for(const u of [3.7,6.35,9.6,12.2,14.95]){slab(back,u,1.75,.09,.3,.03,.03,black);for(const s of [-1,1]){const [x,,z]=[u+s*.11,0,0];B(x,D1-.17,1.82,.02,.16,.02,black);B(x,D1-.17,1.84,.045,.045,.03,black);cone(x,D1-.17,1.88,.035,.055,.17,[1.7,1.6,1.35],8)}}
 // Persian rugs: border, field and a scatter of small motifs.
 const rug=(u,d,w,l)=>{[[0,[.09,.11,.13]],[.12,[.42,.13,.1]],[.2,[.62,.54,.4]],[.42,[.42,.13,.1]],[.48,[.08,.11,.15]]].forEach(([k,c],i)=>Q([u-w/2+k,d-l/2+k,.022+i*.002],[u+w/2-k,d-l/2+k,.022+i*.002],[u+w/2-k,d+l/2-k,.022+i*.002],[u-w/2+k,d+l/2-k,.022+i*.002],c));
  for(let x=-w/2+.8;x<w/2-.6;x+=.44)for(let y=-l/2+.8;y<l/2-.6;y+=.44){const k=Math.round((x+y)*3)&3,c=[[.6,.5,.36],[.5,.16,.12],[.32,.4,.38],[.62,.54,.42]][k],r=.08+.03*(k&1);Q([u+x-r,d+y,.034],[u+x,d+y-r,.034],[u+x+r,d+y,.034],[u+x,d+y+r,.034],c)}
  for(let x=-w/2+.3;x<w/2-.2;x+=.3)for(const s of [-1,1]){const y=s*(l/2-.31);Q([u+x-.06,d+y,.034],[u+x,d+y-.06,.034],[u+x+.06,d+y,.034],[u+x,d+y+.06,.034],[.1,.14,.18])}};
 rug(8.3,8.35,6.4,3.5);rug(3.2,8.2,2.9,4.2);rug(12.6,2.55,6.2,3);
 // Seating faces along +u, -u, +d or -d. a runs across the seat, b forward.
 const turned=(u,d,dir)=>{const [x,y]={'+u':[1,0],'-u':[-1,0],'+d':[0,1],'-d':[0,-1]}[dir];return (a,b,h,w,l,v,col)=>B(u+x*b-y*a,d+y*b+x*a,h,x?l:w,x?w:l,v,col)};
 function sofa(u,d,dir,len,col,leg=dark){
  const S=turned(u,d,dir),n=12;for(const a of [-len/2+.12,0,len/2-.12])for(const b of [-.32,.34])S(a,b,0,.06,.06,.17,leg);
  S(0,.03,.17,len,.78,.2,col);for(let i=0;i<(len>1.7?3:2);i++){const k=len>1.7?3:2,w=(len-.34)/k;S(-len/2+.17+w*(i+.5),.08,.37,w-.02,.66,.12,shade(col,1.12))}
  for(let i=0;i<n;i++){const t=(i+.5)/n*2-1;S(t*(len/2-.05),-.33,.37,(len-.1)/n+.004,.16,.34+.2*Math.cos(t*PI*.5)**1.4+.06*t**6,col)}
  for(const s of [-1,1]){S(s*(len/2-.08),.03,.37,.16,.74,.2,col);S(s*(len/2-.05),.03,.55,.24,.76,.09,shade(col,1.08))}
  const x=dir[1]==='u';obstacles.push([u,d,x?.5:len/2+.1,x?len/2+.1:.5])
 }
 function wing(u,d,dir,col=wine){
  const S=turned(u,d,dir);for(const a of [-.28,.28])for(const b of [-.28,.3])S(a,b,0,.055,.055,.2,dark);S(0,.02,.2,.72,.7,.2,col);S(0,.07,.4,.52,.58,.12,shade(col,1.15));S(0,-.29,.4,.7,.14,.72,col);
  for(const s of [-1,1]){S(s*.32,.04,.4,.12,.62,.24,col);S(s*.33,-.16,.64,.08,.3,.4,col)}
  for(let i=0;i<9;i++){const a=((i*4)%9-4)*.068;S(a,-.365,.46+i*.07,.05,.006,.05,[.75,.52,.38]);S(a,-.216,.56+i*.056,.045,.006,.045,[.75,.52,.38])}
  obstacles.push([u,d,.44,.44])
 }
 const endTable=(u,d,lit=true)=>{for(const a of [-.22,.22])for(const b of [-.22,.22])B(u+a,d+b,0,.05,.05,.56,dark);B(u,d,.56,.56,.56,.045,shade(walnut,1.1));obstacles.push([u,d,.34,.34]);if(lit)lamp(u,d,.605)};
 function lamp(u,d,h,tall=.42){cone(u,d,h,.08,.03,.05,black,8);B(u,d,h+.04,.028,.028,tall,brass);cone(u,d,h+tall-.03,.22,.13,.27,[1.45,1.3,.98],12)}
 const low=(u,d,w,l)=>{for(const a of [-1,1])for(const b of [-1,1])B(u+a*(w/2-.05),d+b*(l/2-.05),0,.055,.055,.4,dark);B(u,d,.4,w,l,.045,walnut);obstacles.push([u,d,w/2+.08,l/2+.08])};
 const paper=(u,d,h,c=[.85,.82,.76])=>{B(u,d,h,.22,.3,.012,c);B(u+.03,d+.02,h+.012,.2,.27,.01,[.6,.2,.16])};
 sofa(6.05,8.35,'+u',2.3,red);sofa(8.5,7.05,'+d',2.1,red);wing(10.7,7.9,'-u');wing(10.7,9,'-u');low(8.2,8.6,1.5,.75);paper(8,8.6,.445);cone(8.5,8.65,.445,.09,.17,.08,[.1,.1,.1],10);for(const [a,b,c] of [[-.05,0,[.8,.35,.05]],[.06,.03,[.85,.7,.1]],[0,-.07,[.4,.6,.12]]])cone(8.5+a,8.65+b,.5,.05,.02,.07,c,7);
 endTable(6.05,9.85);endTable(9.95,7.05);
 // Round table and tan armchairs by the York Street end.
 cone(3.1,8.2,0,.34,.05,.12,dark,8);B(3.1,8.2,.1,.09,.09,.6,dark);cone(3.1,8.2,.7,.56,.58,.045,walnut,18);for(let i=0;i<18;i++){const g=j=>[3.1+.58*Math.cos(j*PI/9),8.2+.58*Math.sin(j*PI/9),.746];Q([3.1,8.2,.746],g(i),g(i+1),g(i+1),shade(walnut,1.2))}paper(3,8.1,.748);paper(3.28,8.36,.748,[.4,.45,.55]);obstacles.push([3.1,8.2,.58,.58]);
 for(const [d,dir] of [[6.95,'+d'],[9.45,'-d']]){const S=turned(3.1,d,dir);for(const a of [-.26,.26])for(const b of [-.25,.27])S(a,b,0,.045,.045,b<0?.4:.62,dark);S(0,0,.38,.58,.56,.1,tan);S(0,-.27,.48,.54,.07,.6,tan);for(const s of [-1,1])S(s*.29,.02,.62,.05,.5,.04,dark);obstacles.push([3.1,d,.36,.36])}
 // Grand piano by the garden windows, with its lid up and a fern beside it.
 const px=14.6,py=9.35,rim=[[-.75,-.75],[.75,-.75],[.75,-.1],[.62,.28],[.3,.52],[.12,.95],[-.2,1.15],[-.55,1.12],[-.75,.9]].map(([a,b])=>[px+a,py+b*.95]);
 rim.forEach(([a,b],i)=>{const [c,e]=rim[(i+1)%rim.length];Q([a,b,.68],[c,e,.68],[c,e,1],[a,b,1],shade(black,1.2+.5*(i%3)));Q([px,py,.985],[a,b,.985],[c,e,.985],[c,e,.985],[.42,.27,.1])});
 {const l=rim.map(([a,b])=>[a,b,1.01+(a-px+.75)*.78]);for(let i=1;i<l.length-1;i++)Q(l[0],l[i],l[i+1],l[i+1],shade(black,1.9))}B(px+.35,py+.2,1,.02,.02,.82,brass);
 for(const [a,b] of [[-.62,-.6],[.62,-.6],[-.4,.9]])B(px+a,py+b*.95,0,.1,.1,.68,black);B(px,py-.86,.66,1.36,.24,.06,black);B(px,py-.88,.72,1.22,.16,.02,[.95,.94,.9]);for(let i=0;i<24;i++)if(![2,6].includes(i%7))B(px-.58+i*.05,py-.845,.735,.022,.09,.012,black);B(px,py-1.45,.44,.8,.36,.07,black);for(const a of [-.34,.34])B(px+a,py-1.45,0,.05,.3,.44,black);
 obstacles.push([px,py+.05,.9,1.1],[px,py-1.45,.45,.25]);
 B(12.6,10.3,0,.42,.42,.6,walnut);cone(12.6,10.3,.6,.14,.2,.24,[.5,.24,.13],10);for(let i=0;i<16;i++){const a=i*2.4,r=.28+.1*(i%3),h=1.02+.09*(i%4),x=12.6+r*Math.cos(a),y=10.3+r*Math.sin(a),n=[-Math.sin(a)*.045,Math.cos(a)*.045];Q([12.6,10.3,.82],[12.6+r*.55*Math.cos(a)-n[0],10.3+r*.55*Math.sin(a)-n[1],h],[x,y,h-.1],[12.6+r*.55*Math.cos(a)+n[0],10.3+r*.55*Math.sin(a)+n[1],h],shade(green,.8+.1*(i%5)))}obstacles.push([12.6,10.3,.3,.3]);
 // The far group: a blue sofa under two framed prints, and one by the courtyard windows.
 sofa(17.2,2.6,'-u',2.1,navy);endTable(17.35,1.05);for(const d of [2,3.3]){slab(to,d,1.55,.86,.7,.04,.04,black);flat(to,d,1.6,.76,.6,.085,[.93,.92,.88]);flat(to,d,1.7,.5,.4,.09,[.34,.36,.34]);for(let i=0;i<5;i++)flat(to,d-.18+i*.09,1.72,.025,.3-.04*(i%3),.095,[.1,.11,.1])}
 for(const s of [slab])for(const d of [8.4,9.7]){s(to,d,1.55,.86,.7,.04,.04,black);flat(to,d,1.6,.76,.6,.085,[.93,.92,.88]);flat(to,d,1.7,.5,.4,.09,[.5,.48,.42])}
 sofa(12.3,1.35,'+d',2.2,red);wing(10,2.5,'+u');wing(14.5,2.5,'-u');low(12.3,2.65,1.2,.7);paper(12.1,2.6,.445);endTable(10.75,1.3);endTable(13.85,1.3);
 // Tall case of books and a floor lamp on the York Street wall.
 B(1.8,3,0,.5,2.2,2.3,white);for(let k=0;k<4;k++){B(2.03,3,.35+k*.47,.08,2.06,.42,[.3,.29,.27]);for(let i=0;i<30;i++)B(2.05,2.02+i*.0675,.35+k*.47,.1,.055,.25+.03*((i*5+k)%5),books[(i*5+k*2)%6])}obstacles.push([1.85,3,.45,1.2]);
 B(16.9,10.4,0,.26,.26,.03,brass);B(16.9,10.4,.03,.03,.03,1.35,brass);cone(16.9,10.4,1.36,.24,.14,.27,[1.45,1.3,.98],12);obstacles.push([16.9,10.4,.2,.2])
}
