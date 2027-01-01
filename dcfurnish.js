// Davenport's two rooms from the inside. u runs along the wing toward York Street, d runs
// back from the courtyard wall and h is height above the floor.
const dcTables=[...[21.7,24.9,28.1,31.3,34.5,37.7].flatMap(u=>[[u,2.55],[u,8.95]])];
function dcInterior(f,L,doors,obstacles){
 const W=[.93,.915,.865],walnut=[.3,.125,.08],panel=[.42,.19,.125],dark=[.15,.062,.04],oak=[.52,.31,.16],honey=[.62,.36,.17],brass=[.8,.57,.22],glow=[2.2,1.85,1.2],black=[.045,.05,.05],marble=[.06,.085,.078],day=[.8,.92,1],red=[.5,.05,.07],wine=[.42,.075,.075],navy=[.07,.13,.24],tan=[.72,.56,.38],green=[.13,.3,.12];
 const P=(u,d,h)=>f.pt(dcTurn-u,h,-d),Q=(a,b,c,e,col)=>quad(P(...a),P(...b),P(...c),P(...e),13,col);
 const D0=.4,D1=dcBack,U0=dcLow0,U1=dcEnd-.2,mid=(D0+D1)/2;
 // Six shaded faces, seen from any side of the room.
 const B=(u,d,h,w,l,v,col)=>{
  const a=u-w/2,b=u+w/2,c=d-l/2,e=d+l/2,k=h+v;
  Q([a,c,k],[b,c,k],[b,e,k],[a,e,k],shade(col,1.08));if(h>.55)Q([a,c,h],[b,c,h],[b,e,h],[a,e,h],shade(col,.62));
  Q([a,c,h],[b,c,h],[b,c,k],[a,c,k],shade(col,.9));Q([a,e,h],[b,e,h],[b,e,k],[a,e,k],shade(col,.95));
  Q([a,c,h],[a,e,h],[a,e,k],[a,c,k],shade(col,.8));Q([b,c,h],[b,e,h],[b,e,k],[b,c,k],shade(col,.84))
 };
 // One wall at a time: x runs along it, z comes out into the room.
 const wall=k=>k==='front'?(x,h,z=0)=>P(x,D0+z,h):k==='back'?(x,h,z=0)=>P(x,D1-z,h):k==='far'?(x,h,z=0)=>P(U0+z,x,h):k==='end'?(x,h,z=0)=>P(U1-z,x,h):k==='toDining'?(x,h,z=0)=>P(dcLob-.2-z,x,h):(x,h,z=0)=>P(dcSplit+.2+z,x,h);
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
 for(const [a,b,n,col] of [[dcSplit,dcEnd,44,[.6,.375,.19]],[dcStep,dcLob,30,[.78,.56,.34]],[U0-.2,dcStep,30,[.78,.56,.34]]])for(let i=0;i<n;i++){
  const d=D0-.3+(D1-D0+.4)*i/n,e=D0-.3+(D1-D0+.4)*(i+1)/n;if(a<U0&&d>dcShallow)break;const k=.93+.12*((i*7)%5)/4;Q([a,d,.012],[b,d,.012],[b,e,.012],[a,e,.012],shade(col,k));Q([a,e-.012,.016],[b,e-.012,.016],[b,e,.016],[a,e,.016],shade(col,.6))
 }
 for(const u of doors){Q([u-1.4,0,.014],[u+1.4,0,.014],[u+1.4,D0,.014],[u-1.4,D0,.014],oak);for(const s of [-1,1])Q([u+s*1.4,0,0],[u+s*1.4,D0+.02,0],[u+s*1.4,D0+.02,3.25],[u+s*1.4,0,3.25],walnut);Q([u-1.4,0,3.25],[u+1.4,0,3.25],[u+1.4,D0+.02,3.25],[u-1.4,D0+.02,3.25],dark)}
 const ceilS=3.95;
 // ---- Dining Hall ----
 const win=[20.09,24,27.91,31.82,35.73,39.64],hearth=39,sashes={front:win.slice(0,5),back:win},top=4.35,hallFields=[[.26,.72],[1.14,2.9]],front=wall('front'),back=wall('back'),end=wall('end'),west=wall('fromCommon');
 const bright=u=>[u,1.62,1.45,4.1];
 wainscot(front,dcSplit+.2,U1,top,panel,sashes.front.map(bright),hallFields);
 wainscot(back,dcSplit+.2,U1,top,panel,win.map(bright),hallFields);
 wainscot(end,D0,D1,top,panel,[[dcServeDoor,2.2,0,3]],hallFields);
 wainscot(west,D0,D1,top,panel,[[dcAisle,2.5,0,3.2]],hallFields);
 for(const u of sashes.front)sash(front,u,1.62,1.45,4.1,walnut);for(const u of win)sash(back,u,1.62,1.45,4.1,walnut,.16);
 // Fluted pilasters, then a deep cornice with its row of brackets.
 for(const [w,row] of [[front,sashes.front],[back,win]])for(let i=0;i<row.length;i++)for(const s of [-1,1]){
  const x=win[i]+s*1.17;slab(w,x,.2,.24,4,.03,.08,walnut);for(let k=-1;k<=1;k++)flat(w,x+k*.065,.6,.022,3.3,.115,dark);slab(w,x,4.02,.3,.18,.03,.12,panel)
 }
 for(const [w,a,b] of [[front,dcSplit+.2,U1],[back,dcSplit+.2,U1],[end,D0,D1],[west,D0,dcAisle-1.95],[west,dcAisle+1.95,D1]]){
  slab(w,(a+b)/2,top-.1,b-a,.13,.02,.1,walnut);slab(w,(a+b)/2,top+.03,b-a,.16,.02,.2,panel);slab(w,(a+b)/2,top+.19,b-a,.1,.02,.32,walnut);
  for(let x=a+.2;x<b;x+=.42)slab(w,x,top+.05,.12,.13,.2,.08,walnut);
  // Plain plaster above, up to where the vault springs.
  flat(w,(a+b)/2,top+.25,b-a,.85,.01,W)
 }
 flat(west,dcAisle,top,3.9,1.1,.01,W);
 for(let i=0;i<win.length;i++){
  const x=(win[i]+(win[i+1]||42))/2;
  if(i<4)portrait(front,x,1.75,.98,1.42,i);if(i<5){portrait(back,x,1.75,.98,1.42,i+5)}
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
 // Shallow brass bowls hang on three chains, each with a ring of frosted glass shades.
 const crownAt=d=>spring+rise*Math.sqrt(Math.max(0,1-((d-mid)/half)**2))-.02;
 const chandelier=(u,d,h=3.35)=>{
  const crown=crownAt(d),frost=[1.75,1.55,1.15];
  cone(u,d,crown-.1,.05,.16,.1,W,8);B(u,d,h+1.02,.022,.022,crown-h-1.02,black);cone(u,d,h+.94,.05,.02,.1,brass,8);
  cone(u,d,h-.16,.02,.05,.06,brass,8);cone(u,d,h-.1,.06,.36,.12,brass,14);cone(u,d,h+.02,.36,.4,.05,shade(brass,1.2),14);cone(u,d,h+.07,.4,.05,.02,shade(brass,.7),14);
  for(let i=0;i<3;i++){const a=i*2*PI/3+.3,x=Math.cos(a),y=Math.sin(a);Q([u+x*.36-y*.012,d+y*.36+x*.012,h+.06],[u+x*.36+y*.012,d+y*.36-x*.012,h+.06],[u+x*.03,d+y*.03,h+.96],[u+x*.03,d+y*.03,h+.96],brass)}
  for(let i=0;i<9;i++){
   const a=i*2*PI/9,x=u+.5*Math.cos(a),y=d+.5*Math.sin(a),n=[-Math.sin(a)*.018,Math.cos(a)*.018],p=[u+.37*Math.cos(a),d+.37*Math.sin(a)];
   Q([p[0]-n[0],p[1]-n[1],h+.03],[p[0]+n[0],p[1]+n[1],h+.03],[x+n[0],y+n[1],h+.07],[x-n[0],y-n[1],h+.07],brass);
   cone(x,y,h+.03,.02,.05,.07,brass,6);cone(x,y,h+.1,.05,.062,.17,frost,7)
  }
 };
 // One tall crystal chandelier among the brass ones.
 const crystal=(u,d,h=3.75)=>{
  const crown=crownAt(d),ice=[1.15,1.2,1.25],drop=(x,y,z,r,v)=>{cone(x,y,z,.002,r,v*.4,ice,4);cone(x,y,z+v*.4,r,.002,v*.6,shade(ice,.85),4)};
  B(u,d,h+1.1,.02,.02,crown-h-1.1,[.8,.8,.76]);cone(u,d,crown-.1,.05,.16,.1,W,8);cone(u,d,h+.95,.13,.03,.16,ice,8);cone(u,d,h+.3,.05,.03,.66,shade(ice,.9),6);cone(u,d,h+.12,.03,.16,.16,ice,8);drop(u,d,h-.12,.05,.24);
  for(const [n,r,y] of [[10,.52,.2],[6,.28,.62]])for(let i=0;i<n;i++){
   const a=i*2*PI/n,c=Math.cos(a),t=Math.sin(a),x=u+r*c,z=d+r*t,m=[-t*.012,c*.012];
   Q([u+m[0],d+m[1],h+y+.1],[u-m[0],d-m[1],h+y+.1],[x-m[0],z-m[1],h+y],[x+m[0],z+m[1],h+y],ice);
   cone(x,z,h+y,.05,.06,.03,ice,6);B(x,z,h+y+.03,.026,.026,.1,W);cone(x,z,h+y+.13,.022,.004,.07,glow,5);drop(x,z,h+y-.16,.026,.15);
   Q([u+.12*c,d+.12*t,h+1],[u+.12*c,d+.12*t,h+.985],[x,z,h+y+.02],[x,z,h+y+.035],shade(ice,.8))
  }
 };
 for(const u of [21.9,29.7,37.5])for(const s of [-1,1])chandelier(u,mid+s*2.15);for(const u of [25.8,33.6])chandelier(u,mid);crystal(29.7,mid);
 // Cream curtains to the floor on the courtyard side.
 for(const x of sashes.front)for(const s of [-1,1])for(let i=0;i<5;i++){const a=x+s*(.58+i*.085);quad(front(a,.12,.13+.05*(i%2)),front(a+s*.085,.12,.18-.05*(i%2)),front(a+s*.085,4.2,.18-.05*(i%2)),front(a,4.2,.13+.05*(i%2)),13,shade([.86,.73,.46],i%2?.86:1.05))}
 // A flat outline standing out from a wall, for scrolls, pediments and carving.
 const cutout=(w,pts,z,t,col)=>{
  for(let i=1;i<pts.length-1;i++)quad(w(...pts[0],z+t),w(...pts[i],z+t),w(...pts[i+1],z+t),w(...pts[i+1],z+t),13,col);
  pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];quad(w(...p,z),w(...q,z),w(...q,z+t),w(...p,z+t),13,shade(col,.72+.2*(i%2)))})
 };
 const disc=(w,x,h,r,z,t,col,n=10)=>cutout(w,Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*PI/n),h+r*Math.sin(i*2*PI/n)]),z,t,col);
 // Two sloping halves that stop short of the middle and curl into scrolls, with a shield between.
 const pediment=(w,x,h,a,v,z,t,col)=>{
  for(const s of [-1,1]){
   const g=(k,y)=>[x+s*k*a/2,h+y];
   cutout(w,[g(1,0),g(1,.1),g(.3,v),g(.3,v-.17)],z,t,col);cutout(w,[g(1.04,.09),g(1.04,.16),g(.28,v+.07),g(.28,v)],z,t+.07,shade(col,1.2));
   cutout(w,[g(.92,0),g(.3,v-.2),g(.3,0)],z,t*.35,shade(col,.8));disc(w,x+s*.25*a/2,h+v-.04,.11,z,t+.09,shade(col,1.12));disc(w,x+s*.25*a/2,h+v-.04,.05,z,t+.12,shade(col,.7),6)
  }
  cutout(w,[[x-.2,h+.5],[x-.2,h+.2],[x,h],[x+.2,h+.2],[x+.2,h+.5]],z,t+.06,shade(col,1.3));cutout(w,[[x-.13,h+.45],[x-.13,h+.22],[x,h+.08],[x+.13,h+.22],[x+.13,h+.45]],z,t+.08,[.72,.6,.36])
 };
 // Strings of carved fruit and leaves.
 const swag=(w,a,b,n,z,col,sag=0)=>{for(let i=0;i<n;i++){const k=(i+.5)/n,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k-sag*Math.sin(PI*k),r=.05+.025*((i*3)%4)/3;cutout(w,[[x-r,y],[x,y-r*1.25],[x+r,y],[x,y+r*1.25]],z,.05+.03*(i%2),shade(col,.85+.14*(i%3)))}};
 const flutes=(w,x,h,v,z,n=4,gap=.07)=>{for(let k=0;k<n;k++)flat(w,x+(k-(n-1)/2)*gap,h,.026,v,z,dark)};
 // The carved doorway from the Common Room: glazed doors standing open under a fan light,
 // fluted pilasters, and a broken pediment that rises off the panelling into the plaster.
 {
  const x=dcAisle,arch=3.24,R=1.12,ring=(r,k,z,t,col,n=18)=>{for(let i=0;i<n;i++){const g=(q,j)=>[x+q*Math.cos(PI*j/n),arch+q*Math.sin(PI*j/n)];cutout(west,[g(r,i),g(k,i),g(k,i+1),g(r,i+1)],z,t,col)}};
  slab(west,x,arch-.1,3.6,.1,.02,.2,walnut);
  for(let i=0;i<18;i++){const g=j=>west(x+R*Math.cos(PI*j/18),arch+R*Math.sin(PI*j/18),.05);quad(west(x,arch,.05),g(i),g(i+1),g(i+1),13,[1.05,1.02,.88])}
  const bar=(pts)=>{for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,e]=pts[i],l=Math.hypot(c-a,e-b)||1,p=-(e-b)/l*.015,q=(c-a)/l*.015;quad(west(a-p,b-q,.07),west(c-p,e-q,.07),west(c+p,e+q,.07),west(a+p,b+q,.07),13,dark)}};
  for(let i=1;i<7;i++){const a=PI*i/7;bar(Array.from({length:9},(_,j)=>{const k=.3+.8*j/8,b=a+.13*Math.sin(j*PI/2);return [x+k*Math.cos(b),arch+k*Math.sin(b)]}))}
  for(const r of [.3,.7])bar(Array.from({length:15},(_,j)=>{const k=r+(r>.5?.07*Math.cos(j*PI):0);return [x+k*Math.cos(PI*j/14),arch+k*Math.sin(PI*j/14)]}));
  ring(R,R+.17,.03,.2,shade(panel,1.1));ring(R+.17,R+.22,.03,.26,walnut);cutout(west,[[x-.1,arch+R-.06],[x+.1,arch+R-.06],[x+.15,arch+R+.3],[x-.15,arch+R+.3]],.03,.34,shade(panel,1.25));
  for(const s of [-1,1]){
   slab(west,x+s*1.33,0,.16,arch-.1,.02,.14,walnut);
   slab(west,x+s*1.66,0,.46,.42,.02,.36,walnut);slab(west,x+s*1.66,.42,.36,3.85,.02,.28,panel);flutes(west,x+s*1.66,.62,3.3,.305);slab(west,x+s*1.66,4.1,.46,.2,.02,.36,shade(panel,1.2));
   swag(west,[x+s*1.66,4.05],[x+s*1.66,3.5],6,.3,shade(panel,1.35));swag(west,[x+s*1.25,4.42],[x+s*.2,4.6],8,.28,shade(panel,1.3),.05);
   // Urns on the shoulders.
   const uz=dcSplit+.44,uy=x+s*1.7;B(uz,uy,4.86,.26,.26,.2,walnut);cone(uz,uy,5.06,.09,.04,.1,panel,10);cone(uz,uy,5.16,.04,.15,.2,shade(panel,1.15),10);cone(uz,uy,5.36,.15,.12,.1,panel,10);cone(uz,uy,5.46,.14,.05,.08,shade(panel,1.2),10);cone(uz,uy,5.54,.05,.01,.14,panel,8);
   // The leaf, folded back into the hall.
   const dy=x+s*1.2,leaf=dcSplit+.32;B(leaf+.5,dy,.02,.98,.05,.86,walnut);for(let i=0;i<=4;i++)B(leaf+.05+i*.225,dy,.88,.05,.05,2.2,walnut);for(let i=0;i<=5;i++)B(leaf+.5,dy,.88+i*.43,.98,.05,.055,walnut);
   Q([leaf,dy,.88],[leaf+.98,dy,.88],[leaf+.98,dy,3.08],[leaf,dy,3.08],[.62,.7,.7]);B(leaf+.92,dy,1,.03,.12,.03,brass);obstacles.push([leaf+.5,dy,.56,.1])
  }
  slab(west,x,4.32,3.95,.16,.02,.4,panel);slab(west,x,4.48,4.05,.22,.02,.34,walnut);for(let k=-1.8;k<1.9;k+=.2)slab(west,x+k,4.6,.09,.1,.36,.07,panel);slab(west,x,4.7,4.2,.12,.02,.5,shade(panel,1.1));
  pediment(west,x,4.82,2.9,.95,.03,.34,panel);swag(west,[x-.75,5.25],[x+.75,5.25],11,.36,shade(panel,1.35),.22)
 }
 // The gallery over the serving end: panelled front, turned balusters and a tall frame behind.
 {
  const g=.92,b=3.24,len=D1-D0,rail=(x,h,z=0)=>end(x,h,z+g);
  Q([U1,D0,b],[U1-g,D0,b],[U1-g,D1,b],[U1,D1,b],shade(panel,.6));Q([U1,D0,b+.46],[U1-g,D0,b+.46],[U1-g,D1,b+.46],[U1,D1,b+.46],oak);
  flat(rail,mid,b,len,.46,0,panel);slab(rail,mid,b,len,.09,0,.05,walnut);slab(rail,mid,b+.42,len,.07,0,.07,walnut);
  for(let i=0;i<9;i++)field(rail,D0+(i+.5)*len/9,b+.12,len/9-.16,.27,panel,0);
  for(let i=0;i<8;i++){const x=D0+i*len/7;slab(rail,Math.min(D1-.09,Math.max(D0+.09,x)),b+.48,.17,.66,-.14,.17,walnut)}
  for(let i=0;i<60;i++){const x=D0+(i+.5)*len/60;if(i%8===0)continue;cone(U1-g+.06,x,b+.49,.03,.05,.2,shade(panel,1.1),5);cone(U1-g+.06,x,b+.69,.05,.022,.3,shade(panel,1.1),5);cone(U1-g+.06,x,b+.99,.022,.035,.15,shade(panel,1.1),5)}
  slab(rail,mid,b+1.12,len,.1,-.17,.24,walnut);
  for(const x of [D0+.9,D1-.9])slab(end,x,0,.26,b,.02,.16,walnut);
  for(const s of [-1,1]){slab(end,mid+s*.62,top+.29,.2,1.3,.02,.16,walnut);flutes(end,mid+s*.62,top+.4,1.05,.185,2,.06)}
  slab(end,mid,top+.29,1.05,1.3,.02,.06,[.1,.16,.13]);slab(end,mid,top+1.59,1.56,.14,.02,.24,panel);pediment(end,mid,top+1.73,1.5,.5,.02,.18,panel)
 }
 // Black marble fireplace on the courtyard side, with a carved frame above it.
 {
  const x=hearth,vein=[.42,.42,.4],mar=[.07,.075,.075];
  flat(front,x,.05,1.7,1.32,.03,[.09,.05,.04]);for(let i=0;i<9;i++)for(let j=0;j<6;j++)flat(front,x-.74+j*.29+(i%2)*.04,.1+i*.14,.26,.115,.036,shade([.2,.09,.065],.7+.12*((i*2+j)%4)));
  for(const s of [-1,1]){slab(front,x+s*.99,0,.42,1.42,.02,.24,mar);slab(front,x+s*.86,0,.08,1.36,.02,.3,shade(mar,1.6));for(let i=0;i<4;i++){const y=.2+i*.31,k=x+s*(.95+.05*(i%2));quad(front(k-.02,y,.265),front(k+.01,y,.265),front(k+.09*s,y+.2,.265),front(k+.07*s,y+.21,.265),13,vein)}
   cutout(front,[[x+s*1.02-.1,1.42],[x+s*1.02+.1,1.42],[x+s*1.02+.13,1.78],[x+s*1.02-.13,1.78]],.02,.34,shade(panel,1.15));
   slab(front,x+s*.86,1.98,.26,2.2,.02,.16,walnut);swag(front,[x+s*.86,4.02],[x+s*.86,2.2],15,.17,shade(panel,1.35))}
  slab(front,x,1.36,2.4,.36,.02,.24,mar);for(let i=0;i<5;i++)flat(front,x-.8+i*.42,1.42+.05*(i%3),.2,.012,.265,vein);
  slab(front,x,1.78,2.55,.1,.02,.42,walnut);slab(front,x,1.88,2.65,.06,.02,.5,panel);
  portrait(front,x,2.12,1.02,1.62,7);slab(front,x,4.12,2.1,.2,.02,.34,panel);slab(front,x,4.64,2.25,.12,.02,.42,walnut);pediment(front,x,4.76,2,.6,.02,.3,panel);
  B(x,D0+.55,.012,2.3,.55,.03,mar);for(const s of [-1,1])cone(x+s*.55,D0+.24,.04,.06,.03,.5,brass,8);for(let i=0;i<3;i++)B(x,D0+.14+.02*i,.12+i*.09,.9-.12*i,.09,.09,[.24,.15,.09]);
  obstacles.push([x,.7,1.3,.2])
 }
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
 // Under the gallery: the way to the servery, portraits, and the hall's gnome on a stand.
 for(const s of [-1,1])slab(end,dcServeDoor+s*1.2,0,.2,3.1,.03,.09,walnut);slab(end,dcServeDoor,3,2.7,.2,.03,.14,walnut);
 for(const [k,x] of [mid-.2,mid+2.1].entries())portrait(end,x,1.3,.95,1.3,13+k*2);
 B(40.5,10.3,0,.6,.6,.95,walnut);cone(40.5,10.3,.95,.17,.13,.34,[.1,.2,.5]);cone(40.5,10.3,1.29,.1,.09,.13,[.86,.6,.46],8);cone(40.4,10.3,1.18,.02,.1,.18,[.94,.93,.9],8);cone(40.5,10.3,1.42,.115,.01,.3,[.75,.08,.06],8);obstacles.push([40.5,10.3,.55,.55]);
 // ---- Servery ---- plain and bright, with the counter dining.js adds along its back.
 const S1=dcHigh0,V1=9,tile=[.9,.91,.88],steel=[.62,.66,.68],sv={f:front,b:(x,h,z=0)=>P(x,V1-z,h),e:(x,h,z=0)=>P(S1-z,x,h),w:(x,h,z=0)=>P(dcEnd+.2+z,x,h)};
 Q([dcEnd,D0-.4,.013],[S1+.2,D0-.4,.013],[S1+.2,V1,.013],[dcEnd,V1,.013],[.5,.47,.43]);
 for(let u=dcEnd+.6;u<S1;u+=.6)Q([u,D0,.017],[u+.02,D0,.017],[u+.02,V1,.017],[u,V1,.017],[.4,.38,.35]);for(let d=1;d<V1;d+=.6)Q([dcEnd,d,.017],[S1,d,.017],[S1,d+.02,.017],[dcEnd,d+.02,.017],[.4,.38,.35]);
 Q([dcEnd,D0,ceilS],[S1,D0,ceilS],[S1,V1,ceilS],[dcEnd,V1,ceilS],[.95,.94,.91]);
 wainscot(sv.f,dcEnd+.2,S1,ceilS,tile,[[43.55,1.62,1.45,3.6],[dcTurn-5,2.8,0,3.25]],[]);sash(sv.f,43.55,1.62,1.45,3.6,W);
 wainscot(sv.b,dcEnd+.2,S1,ceilS,tile,[],[]);wainscot(sv.e,D0,V1,ceilS,tile,[],[]);wainscot(sv.w,D0,V1,ceilS,tile,[[dcServeDoor,2.2,0,3]],[]);
 for(const [w,a,b] of [[sv.b,dcEnd+.2,S1],[sv.e,D0,V1],[sv.w,3.2,V1]]){slab(w,(a+b)/2,1.05,b-a,.06,.02,.03,navy);slab(w,(a+b)/2,ceilS-.14,b-a,.14,.02,.08,W)}
 for(const s of [-1,1])Q([dcEnd-.22,dcServeDoor+s*1.1,0],[dcEnd+.22,dcServeDoor+s*1.1,0],[dcEnd+.22,dcServeDoor+s*1.1,3],[dcEnd-.22,dcServeDoor+s*1.1,3],walnut);
 Q([dcEnd-.22,dcServeDoor-1.1,3],[dcEnd+.22,dcServeDoor-1.1,3],[dcEnd+.22,dcServeDoor+1.1,3],[dcEnd-.22,dcServeDoor+1.1,3],dark);
 for(const u of [43.4,46,48.6])for(const d of [2.6,6]){B(u,d,ceilS-.06,.62,1.3,.05,[1.9,1.85,1.7])}
 // Drinks and salad along the end wall, trays and plates by the way in.
 B(49.9,3.6,0,.72,3,.9,oak);B(49.9,3.6,.9,.78,3.06,.05,[.85,.85,.82]);obstacles.push([49.9,3.6,.5,1.6]);
 for(let i=0;i<3;i++){B(49.98,2.6+i*.62,.95,.5,.5,.72,steel);B(49.72,2.6+i*.62,1.36,.02,.4,.22,[[.7,.3,.1],[.25,.5,.2],[.2,.35,.6]][i]);B(49.68,2.6+i*.62,1.2,.06,.05,.09,black)}for(let i=0;i<6;i++)cone(49.75+.2*(i%2),4.55+.14*(i>>1),.95,.05,.06,.24,[.85,.9,.93],8);
 B(41.95,5.6,0,.66,1.6,.86,oak);obstacles.push([41.95,5.6,.42,.88]);for(let i=0;i<9;i++)B(41.95,5.2,.86+i*.03,.42,.55,.022,[.075,.25,.31]);for(let i=0;i<8;i++)cone(41.95,6,.86+i*.03,.1,.14,.022,[.93,.93,.9],10)
 // ---- Common Room ----
 const ceil=3.72,white=[.9,.865,.775],cf=[[.24,.62],[1,2.35]],cFront=[1.5,5.5,8.95,12.27].map(u=>[u,1.62,1.1,3.35]),cBack=[[12.55,1.5,1.05,3.3]],V=dcShallow,hearthU=4.9,far=wall('far'),shelf=(x,h,z=0)=>P(x,V-z,h),bay=(x,h,z=0)=>P(dcStep+.2+z,x,h),to=wall('toDining');
 const niches=[1.9,7.9];
 wainscot(front,U0,dcLob-.2,ceil,white,cFront,cf);
 wainscot(back,dcStep+.2,dcLob-.2,ceil,white,cBack,cf);wainscot(bay,V-.03,D1,ceil,white,[],cf);
 wainscot(shelf,U0,dcStep+.23,ceil,white,[...niches.map(u=>[u,1.16,.86,2.95]),[hearthU,2,0,1.3]],cf);
 wainscot(far,D0,V,ceil,white,[],cf);wainscot(to,D0,D1,ceil,white,[[dcAisle,2.5,0,3.2]],cf);
 for(const [u,a,h,t] of cFront)sash(front,u,a,h,t,white);for(const [u,a,h,t] of cBack)sash(back,u,a,h,t,white,.16);
 for(const [a,b,e] of [[U0-.1,dcStep+.2,V],[dcStep+.2,dcLob,D1]])Q([a,D0,ceil],[b,D0,ceil],[b,e,ceil],[a,e,ceil],[.93,.92,.88]);
 for(const [u,e] of [[2.8,V],[6.9,V],[dcStep+.2,V]])B(u,(D0+e)/2,ceil-.24,.34,e-D0,.24,[.95,.935,.89]);
 for(const [w,a,b] of [[front,U0,dcLob-.2],[back,dcStep+.2,dcLob-.2],[shelf,U0,dcStep+.2],[bay,V,D1],[far,D0,V],[to,D0,D1]]){slab(w,(a+b)/2,ceil-.16,b-a,.16,.02,.14,white);slab(w,(a+b)/2,.9,b-a>17?0.001:.001,.05,.02,.03,white)}
 function stairHall(){
  const A=dcLob+.2,Z=dcSplit-.2,top=3.95,tall=6.6,w0=(x,h,z=0)=>P(A+z,x,h),w1=(x,h,z=0)=>P(Z-z,x,h),wf=(x,h,z=0)=>P(x,D0+z,h),wb=(x,h,z=0)=>P(x,D1-z,h),cf=[[.24,.62],[1,2.55]],S0=7.4,S1=9.95,m=(A+Z)/2;
  for(let i=0;i<7;i++)for(let j=0;j<20;j++){const x=dcLob+(dcSplit-dcLob)*i/7,X=dcLob+(dcSplit-dcLob)*(i+1)/7,y=D0-.3+j*.56,Y=Math.min(D1,y+.56);Q([x,y,.018],[X,y,.018],[X,Y,.018],[x,Y,.018],(i+j)%2?[.16,.17,.18]:[.86,.85,.8])}
  for(const w of [w0,w1]){wainscot(w,D0,D1,top,white,[[dcAisle,2.5,0,3.2]],cf);for(const s of [-1,1])slab(w,dcAisle+s*1.36,0,.2,3.3,.03,.07,white);slab(w,dcAisle,3.2,3,.18,.03,.12,white);slab(w,(D0+S0)/2,top-.16,S0-D0,.16,.02,.14,white);flat(w,(S0+D1)/2,top,D1-S0,tall-top,.02,white)}
  wainscot(wf,A,Z,top,white,[[dcTurn-35.66,2.8,0,3.25]],cf);wainscot(wb,A,Z,tall,white,[],[[.24,.62]]);sash(wb,m,1.5,2.5,5.2,white,.16);
  Q([dcLob,D0,top],[dcSplit,D0,top],[dcSplit,S0,top],[dcLob,S0,top],[.95,.94,.9]);Q([dcLob,S0,tall],[dcSplit,S0,tall],[dcSplit,D1,tall],[dcLob,D1,tall],[.95,.94,.9]);Q([dcLob,S0,top],[dcSplit,S0,top],[dcSplit,S0,tall],[dcLob,S0,tall],white);
  // Up one side, across a landing under the window, and on up the other.
  const n=11,r=.18,run=(S1-S0)/n,half=(Z-A)/2-.06;
  for(let i=0;i<n;i++){B(A+half/2,S0+(i+.5)*run,0,half,run+.01,(i+1)*r-.04,white);B(A+half/2,S0+(i+.5)*run,(i+1)*r-.04,half,run+.04,.04,oak);const y=n*r+(i+1)*r;B(Z-half/2,S1-(i+.5)*run,y-.3,half,run+.01,.26,white);B(Z-half/2,S1-(i+.5)*run,y-.04,half,run+.04,.04,oak);
   for(const [x,y0,d] of [[A+half,(i+1)*r,S0+(i+.5)*run],[Z-half,y,S1-(i+.5)*run]]){B(x,d,y0,.035,.035,.86,white);B(x,d,y0+.84,.07,run+.05,.16,walnut)}}
  B(m,(S1+D1)/2,n*r-.16,Z-A,D1-S1,.16,oak);B(A+half,S0-.04,0,.14,.14,1.2,walnut);cone(A+half,S0-.04,1.2,.09,.02,.16,walnut,8);
  // A velvet rope closes the stair. The rooms above it are not part of the game.
  for(const x of [A+.12,A+half-.16]){cone(x,S0-.3,0,.13,.13,.03,brass,10);cone(x,S0-.3,.03,.025,.025,.86,brass,6);cone(x,S0-.3,.89,.045,.02,.08,brass,8)}
  for(let i=0;i<8;i++){const a=A+.12+(half-.28)*i/8,b=A+.12+(half-.28)*(i+1)/8,y=i=>.84-.2*Math.sin(PI*i/8),c=S0-.3;Q([a,c,y(i)],[b,c,y(i+1)],[b,c,y(i+1)+.05],[a,c,y(i)+.05],[.5,.05,.07])}
  obstacles.push([m,(S0-.45+D1)/2,(Z-A)/2,(D1-S0+.45)/2]);
  cone(m,3.6,top-.1,.05,.14,.1,W,8);B(m,3.6,top-.75,.02,.02,.66,brass);for(let i=0;i<6;i++){const a=i*PI/3;B(m+.3*Math.cos(a),3.6+.3*Math.sin(a),top-.95,.03,.03,.16,brass);cone(m+.3*Math.cos(a),3.6+.3*Math.sin(a),top-.8,.05,.08,.16,[1.7,1.5,1.15],8)}cone(m,3.6,top-.98,.02,.32,.06,brass,12);
  B(A+.3,2.1,0,.42,1.1,.78,walnut);obstacles.push([A+.3,2.1,.35,.65]);lamp(A+.3,2.1,.78,.34);
 }
 // The stair hall: marble squares, an arch to each room, and the stair going up at the back.
 stairHall();
 for(const s of [-1,1]){for(const k of [dcLob,dcSplit])Q([k-.22,dcAisle+s*1.25,0],[k+.22,dcAisle+s*1.25,0],[k+.22,dcAisle+s*1.25,3.2],[k-.22,dcAisle+s*1.25,3.2],white);slab(to,dcAisle+s*1.36,0,.2,3.3,.03,.07,white);slab(west,dcAisle+s*1.36,0,.2,3.3,.03,.09,walnut)}
 for(const k of [dcLob,dcSplit])Q([k-.22,dcAisle-1.25,3.2],[k+.22,dcAisle-1.25,3.2],[k+.22,dcAisle+1.25,3.2],[k-.22,dcAisle+1.25,3.2],shade(white,.8));slab(to,dcAisle,3.2,3,.18,.03,.12,white);slab(west,dcAisle,3.2,3,.2,.03,.14,walnut);
 // Dark marble fireplace, the portrait over it and the arched bookshelves.
 flat(shelf,hearthU,.05,1.5,1,.0,[.02,.02,.02]);for(const s of [-1,1]){slab(shelf,hearthU+s*.95,0,.42,1.3,.02,.2,marble);slab(shelf,hearthU+s*.95,.1,.24,1,.22,.03,shade(marble,1.5))}
 slab(shelf,hearthU,1.02,1.5,.28,.02,.18,shade(marble,1.25));slab(shelf,hearthU,1.3,2.55,.09,.02,.34,marble);slab(shelf,hearthU,1.39,2.7,.07,.02,.4,shade(marble,1.3));B(hearthU,V-.35,.012,2.3,.6,.03,marble);
 for(let i=0;i<4;i++)flat(shelf,hearthU-.5+i*.33,.14,.02,.62,.06,brass);for(const h of [.14,.75])flat(shelf,hearthU,h,1.1,.03,.062,brass);portrait(shelf,hearthU,1.72,1.15,1.5,4,[.3,.17,.09]);
 const books=[[.13,.2,.13],[.35,.09,.08],[.1,.13,.24],[.44,.33,.18],[.2,.12,.08],[.3,.26,.2]];
 // Square-headed open shelves, holding a few pictures and very few books.
 for(const u of niches){
  const w=1.16,z=-.2;flat(shelf,u,.86,w,2.09,z,shade(white,.84));for(const s of [-1,1])quad(shelf(u+s*w/2,.86,.02),shelf(u+s*w/2,.86,z),shelf(u+s*w/2,2.95,z),shelf(u+s*w/2,2.95,.02),13,shade(white,.88));
  quad(shelf(u-w/2,2.95,.02),shelf(u+w/2,2.95,.02),shelf(u+w/2,2.95,z),shelf(u-w/2,2.95,z),13,shade(white,.7));
  for(const h of [.86,1.42,2.2])slab(shelf,u,h,w,.04,z,.22,white);for(const s of [-1,1])slab(shelf,u+s*(w/2+.06),.8,.12,2.21,.02,.04,shade(white,1.04));slab(shelf,u,2.95,w+.24,.12,.02,.05,shade(white,1.04));
  const i=u>5?1:0;slab(shelf,u+(i?.12:-.1),1.47,.42,.56,z+.03,.04,[.55,.4,.22]);flat(shelf,u+(i?.12:-.1),1.52,.32,.46,z+.075,[.93,.92,.87]);flat(shelf,u+(i?.12:-.1),1.6,.22,.3,z+.08,i?[.5,.6,.45]:[.42,.55,.72]);
  slab(shelf,u+(i?-.2:.22),2.25,.36,.44,z+.03,.04,dark);flat(shelf,u+(i?-.2:.22),2.29,.28,.36,z+.075,i?[.72,.5,.3]:[.75,.68,.45]);
  for(let k=0;k<5;k++)slab(shelf,u-.45+k*.05,.9,.042,.24+.03*(k%3),z,.15,books[k])
 }
 for(const u of [.7,3.35,6.45,9.3]){slab(shelf,u,1.75,.09,.3,.03,.03,black);for(const s of [-1,1]){const [x,,z]=[u+s*.11,0,0];B(x,V-.17,1.82,.02,.16,.02,black);B(x,V-.17,1.84,.045,.045,.03,black);cone(x,V-.17,1.88,.035,.055,.17,[1.7,1.6,1.35],8)}}
 // Persian rugs: border, field and a scatter of small motifs.
 const rug=(u,d,w,l)=>{[[0,[.09,.11,.13]],[.12,[.42,.13,.1]],[.2,[.62,.54,.4]],[.42,[.42,.13,.1]],[.48,[.08,.11,.15]]].forEach(([k,c],i)=>Q([u-w/2+k,d-l/2+k,.022+i*.002],[u+w/2-k,d-l/2+k,.022+i*.002],[u+w/2-k,d+l/2-k,.022+i*.002],[u-w/2+k,d+l/2-k,.022+i*.002],c));
  for(let x=-w/2+.8;x<w/2-.6;x+=.44)for(let y=-l/2+.8;y<l/2-.6;y+=.44){const k=Math.round((x+y)*3)&3,c=[[.6,.5,.36],[.5,.16,.12],[.32,.4,.38],[.62,.54,.42]][k],r=.08+.03*(k&1);Q([u+x-r,d+y,.034],[u+x,d+y-r,.034],[u+x+r,d+y,.034],[u+x,d+y+r,.034],c)}
  for(let x=-w/2+.3;x<w/2-.2;x+=.3)for(const s of [-1,1]){const y=s*(l/2-.31);Q([u+x-.06,d+y,.034],[u+x,d+y-.06,.034],[u+x+.06,d+y,.034],[u+x,d+y+.06,.034],[.1,.14,.18])}};
 rug(5.3,6.1,6.2,3.4);rug(1.75,2.6,2.9,3.6);rug(11.85,2.6,4.2,3.2);
 // Seating faces along +u, -u, +d or -d. a runs across the seat, b forward.
 const turned=(u,d,dir)=>{const [x,y]={'+u':[1,0],'-u':[-1,0],'+d':[0,1],'-d':[0,-1]}[dir];return (a,b,h,w,l,v,col)=>B(u+x*b-y*a,d+y*b+x*a,h,x?l:w,x?w:l,v,col)};
 function sofa(u,d,dir,len,col,leg=dark){
  const S=turned(u,d,dir),n=12;for(const a of [-len/2+.12,0,len/2-.12])for(const b of [-.32,.34])S(a,b,0,.06,.06,.17,leg);
  S(0,.03,.17,len,.78,.2,col);for(let i=0;i<(len>1.7?3:2);i++){const k=len>1.7?3:2,w=(len-.34)/k;S(-len/2+.17+w*(i+.5),.08,.37,w-.02,.66,.12,shade(col,1.12))}
  for(let i=0;i<n;i++){const t=(i+.5)/n*2-1;S(t*(len/2-.05),-.33,.37,(len-.1)/n+.004,.16,.34+.2*Math.cos(t*PI*.5)**1.4+.06*t**6,col)}
  for(const s of [-1,1]){S(s*(len/2-.08),.03,.37,.16,.74,.2,col);S(s*(len/2-.05),.03,.55,.24,.76,.09,shade(col,1.08))}
  const x=dir[1]==='u';obstacles.push([u,d,x?.5:len/2+.1,x?len/2+.1:.5])
 }
 // Low club chair with round arms and a loose cushion.
 function club(u,d,dir,col=[.7,.54,.27]){
  const S=turned(u,d,dir);for(const a of [-.32,.32])for(const b of [-.32,.32])S(a,b,0,.06,.06,.1,dark);S(0,0,.1,.8,.78,.24,col);S(0,.08,.34,.5,.6,.13,shade(col,1.12));
  S(0,-.33,.34,.74,.16,.44,col);S(0,-.33,.78,.62,.15,.05,shade(col,1.06));for(const s of [-1,1]){S(s*.335,.03,.34,.15,.74,.2,col);S(s*.335,.03,.54,.19,.76,.06,shade(col,1.08))}
  obstacles.push([u,d,.46,.46])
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
 sofa(3.05,6.2,'+u',2.3,red);sofa(5.5,4.9,'+d',2.1,red);club(7.7,5.8,'-u');club(7.7,6.9,'-u');low(5.2,6.45,1.5,.75);paper(5,6.45,.445);cone(5.5,6.5,.445,.09,.17,.08,[.1,.1,.1],10);for(const [a,b,c] of [[-.05,0,[.8,.35,.05]],[.06,.03,[.85,.7,.1]],[0,-.07,[.4,.6,.12]]])cone(5.5+a,6.5+b,.5,.05,.02,.07,c,7);
 endTable(3.05,7.7);endTable(6.95,4.9);
 // Round table and tan armchairs in the far corner, by the courtyard windows.
 cone(1.75,2.6,0,.34,.05,.12,dark,8);B(1.75,2.6,.1,.09,.09,.6,dark);cone(1.75,2.6,.7,.56,.58,.045,walnut,18);for(let i=0;i<18;i++){const g=j=>[1.75+.58*Math.cos(j*PI/9),2.6+.58*Math.sin(j*PI/9),.746];Q([1.75,2.6,.746],g(i),g(i+1),g(i+1),shade(walnut,1.2))}paper(1.65,2.5,.748);paper(1.93,2.76,.748,[.4,.45,.55]);obstacles.push([1.75,2.6,.58,.58]);
 for(const [d,dir] of [[1.35,'+d'],[3.85,'-d']]){const S=turned(1.75,d,dir);for(const a of [-.26,.26])for(const b of [-.25,.27])S(a,b,0,.045,.045,b<0?.4:.62,dark);S(0,0,.38,.58,.56,.1,tan);S(0,-.27,.48,.54,.07,.6,tan);for(const s of [-1,1])S(s*.29,.02,.62,.05,.5,.04,dark);obstacles.push([1.75,d,.36,.36])}
 // Grand piano by the garden windows, with its lid up and a fern beside it.
 const px=12.55,py=9.35,rim=[[-.75,-.75],[.75,-.75],[.75,-.1],[.62,.28],[.3,.52],[.12,.95],[-.2,1.15],[-.55,1.12],[-.75,.9]].map(([a,b])=>[px+a,py+b*.95]);
 rim.forEach(([a,b],i)=>{const [c,e]=rim[(i+1)%rim.length];Q([a,b,.68],[c,e,.68],[c,e,1],[a,b,1],shade(black,1.2+.5*(i%3)));Q([px,py,.985],[a,b,.985],[c,e,.985],[c,e,.985],[.42,.27,.1])});
 {const l=rim.map(([a,b])=>[a,b,1.01+(a-px+.75)*.78]);for(let i=1;i<l.length-1;i++)Q(l[0],l[i],l[i+1],l[i+1],shade(black,1.9))}B(px+.35,py+.2,1,.02,.02,.82,brass);
 for(const [a,b] of [[-.62,-.6],[.62,-.6],[-.4,.9]])B(px+a,py+b*.95,0,.1,.1,.68,black);B(px,py-.86,.66,1.36,.24,.06,black);B(px,py-.88,.72,1.22,.16,.02,[.95,.94,.9]);for(let i=0;i<24;i++)if(![2,6].includes(i%7))B(px-.58+i*.05,py-.845,.735,.022,.09,.012,black);B(px,py-1.45,.44,.8,.36,.07,black);for(const a of [-.34,.34])B(px+a,py-1.45,0,.05,.3,.44,black);
 obstacles.push([px,py+.05,.9,1.1],[px,py-1.45,.45,.25]);
 B(11.2,10.55,0,.42,.42,.6,walnut);cone(11.2,10.55,.6,.14,.2,.24,[.5,.24,.13],10);for(let i=0;i<16;i++){const a=i*2.4,r=.28+.1*(i%3),h=1.02+.09*(i%4),x=11.2+r*Math.cos(a),y=10.55+r*Math.sin(a),n=[-Math.sin(a)*.045,Math.cos(a)*.045];Q([11.2,10.55,.82],[11.2+r*.55*Math.cos(a)-n[0],10.55+r*.55*Math.sin(a)-n[1],h],[x,y,h-.1],[11.2+r*.55*Math.cos(a)+n[0],10.55+r*.55*Math.sin(a)+n[1],h],shade(green,.8+.1*(i%5)))}obstacles.push([11.2,10.55,.3,.3]);
 // The far group: a blue sofa under two framed prints, and one by the courtyard windows.
 sofa(13.55,2.6,'-u',2.1,navy);endTable(13.7,1.05);for(const d of [2,3.3]){slab(to,d,1.55,.86,.7,.04,.04,black);flat(to,d,1.6,.76,.6,.085,[.93,.92,.88]);flat(to,d,1.7,.5,.4,.09,[.34,.36,.34]);for(let i=0;i<5;i++)flat(to,d-.18+i*.09,1.72,.025,.3-.04*(i%3),.095,[.1,.11,.1])}
 for(const s of [slab])for(const d of [8.4,9.7]){s(to,d,1.55,.86,.7,.04,.04,black);flat(to,d,1.6,.76,.6,.085,[.93,.92,.88]);flat(to,d,1.7,.5,.4,.09,[.5,.48,.42])}
 wing(10.6,1.55,'+u');wing(10.6,2.75,'+u');low(12.05,2.6,.7,1.3);paper(12.05,2.4,.445);
 // Tall case of books and a floor lamp on the far wall.
 B(-.2,6.3,0,.5,2.2,2.3,white);for(let k=0;k<4;k++){B(.03,6.3,.35+k*.47,.08,2.06,.42,[.3,.29,.27]);for(let i=0;i<30;i++)B(.05,5.32+i*.0675,.35+k*.47,.1,.055,.25+.03*((i*5+k)%5),books[(i*5+k*2)%6])}obstacles.push([-.15,6.3,.45,1.2]);
 B(13.85,10.75,0,.26,.26,.03,brass);B(13.85,10.75,.03,.03,.03,1.35,brass);cone(13.85,10.75,1.36,.24,.14,.27,[1.45,1.3,.98],12);obstacles.push([13.85,10.75,.2,.2])
}
