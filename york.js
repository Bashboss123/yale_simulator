// The back entrance of Sterling Memorial Library, 301 York Street. It opens on the axis of
// the nave, on the plan the library published in June 2025, and leads to the Poorvu Center.
// The front follows the photograph at poorvucenter.yale.edu/spaces/accessibility-in-the-poorvu-center
// and the state's 2023 survey puts the landing three steps below the sidewalk. The figures and
// the tracery are simplified, and the windows beyond the portal are estimates.
// Positions are [right, deep] in metres from the High Street front, like the rooms.
const yorkU=.25,yorkRoom=33,yorkFoot=92.7,yorkTop=93.75,yorkWide=6.4,yorkSide=3.9;
let york=null;
function planYork(add){
 york=null;const plan=sterlingPlan();if(!plan)return;
 york=plan;
 add('York Street steps',plan.at(yorkU,yorkFoot),plan.at(yorkU,yorkTop),yorkWide,3,plan.Y,.36,false,true)
}
// The level landing between the portal and the steps.
function yorkLevel(x,z){
 if(!york||Math.abs(x-york.edge[0][0])>130||Math.abs(z-york.edge[0][1])>130)return null;
 const [u,d]=york.local([x,z]);
 return d>=88.6&&d<yorkFoot&&Math.abs(u-yorkU)<yorkSide?york.Y+.03:null
}
// Keeps the terrain below the flagstones, and fine enough to end at their edge.
function yorkNear(x,z,r){
 if(!york||Math.abs(x-york.edge[0][0])>130||Math.abs(z-york.edge[0][1])>130)return false;
 const [u,d]=york.local([x,z]);return d>88-r&&d<yorkTop+1+r&&Math.abs(u-yorkU)<yorkSide+.6+r
}
function yorkMesh(x,z,y){
 if(!yorkNear(x,z,.35))return y;
 const [,d]=york.local([x,z]);return Math.min(y,york.Y+.36*clamp((d-yorkFoot-.35)/(yorkTop-yorkFoot),0,1)-.16)
}
// Buttresses, the piers and low walls beside the steps, and the handrails.
function yorkSolid(u,d){
 const a=Math.abs(u-yorkU);
 if(d>88.4&&d<90.55&&a>1.12&&a<4.1)return true;
 if(a>3.3&&a<4.15&&d>90.5&&d<94.1)return true;
 return Math.abs(a-1.42)<.13&&d>92.35&&d<94.15
}
function yorkVisit(){if(york)visitSpot(york.at(yorkU,97.5),york.at(yorkU,89),'Sterling Memorial Library · York Street entrance',.07)}
function yorkFront(K,f,bottom){
 const {P,wall,band,sub}=K,[id,stone,size]=smlWallStone,l=f.len,T=smlTop.wing,u0=f.at(0,0)[0],u1=f.at(l,0)[0],xc=(yorkU-u0)/(u1-u0)*l;
 const pale=smlPale,trim=smlTrim,dark=smlWeathered,green=[.23,.42,.36],iron=[.12,.11,.1],oak=[.21,.125,.075];
 // The range on both sides, with wide leaded windows above a plain base.
 const holes=[{x:xc,h:-.05,w:3.5,v:4.5,k:.6,open:true,back:.1,ring:.02}],reach=4.3;
 for(const [a,b] of [[0,xc-reach],[xc+reach,l]]){
  const n=Math.floor((b-a)/3.7);
  for(let j=0;j<n;j++){
   const x=a+(j+.5)*(b-a)/n;
   holes.push({x,h:1.35,w:2.9,v:2.5,n:4,mull:.13,transom:.5,rows:5,cols:2,trim:pale,back:.26,wide:.34});
   holes.push({x,h:5.5,w:2.5,v:T-7.6,k:.78,n:3,mull:.13,transom:.46,rows:5,trim:pale,ring:.22,proud:.07,back:.28});
   // A small carved plaque between the two rows.
   f.box(x,4.35,1.15,.78,0,.09,trim);f.rect(x-.46,x+.46,4.46,5.02,.095,13,shade(dark,1.15));
   for(const t of [-.27,0,.27])smlHalf(f,x+t,.09,[[4.5,.03],[4.62,.1,pale],[4.8,.09,trim],[4.88,.05,pale],[4.96,.01,pale]],4)
  }
 }
 wall(f,0,l,bottom,T,holes);for(const [a,b] of [[0,xc-2],[xc+2,l]])f.box((a+b)/2,.3,b-a,.35,0,.14,trim);band(f,T-1.35,.26,.2,trim);band(f,T-.2,.2,.14,pale);
 for(const s of [-1,1])if(s<0?xc>7:l-xc>7)smlButtress(f,s<0?.5:l-.5,.3,T-1.7,{w:.8,z:.62});
 // The dressed panel that carries the arch.
 const W=5.3,m=W/2,g=sub(f,xc,.34,W),arch=.6,Q=(x,h,z=0)=>g.pt(m+x,h,z);
 const box=(x,h,w,v,z,t,c=trim)=>g.box(m+x,h,w,v,z,t,c),half=(x,z,rows,n)=>smlHalf(g,m+x,z,rows,n),strip=(pts,w,z0,z1,c)=>smlRibbon(g,pts.map(([x,h])=>[m+x,h]),w,z0,z1,c);
 wall(g,0,W,bottom,T+.55,[{x:m,h:-.05,w:3.3,v:4.35,k:arch,open:true,back:.05,ring:.01,proud:0}],smlDressed);
 for(const s of [-1,1])quad(Q(s*m,bottom),Q(s*m,bottom,-.36),Q(s*m,T+.55,-.36),Q(s*m,T+.55),13,shade(trim,s<0?.72:.86));
 box(0,T+.55,W+.24,.22,-.4,.52,pale);
 // Splayed arch in five orders, then the barrel of the porch behind it.
 const wide=j=>3.3-.24*j,spring=4.3-btRise(3.3,arch);
 for(let j=0;j<5;j++)g.ring(m,wide(j+1),spring,arch,.12,-.17*(j+1)-.06,-.17*j,j%2?trim:pale,shade(pale,.93),-.05);
 g.ring(m,wide(5)-.1,spring,arch,.06,-2.3,-.86,shade(trim,.88),null,-.05);
 g.ring(m,3.3,spring,arch,.17,0,.15,dark,null,spring-.12);
 for(let i=0;i<9;i++){const a=PI*(.16+.085*i),r=1.42,x=-r*Math.cos(a),h=spring+Math.sin(a)*btRise(2.84,arch);g.box(m+x,h-.08,.17,.17,-.2,.12,i%2?dark:trim)}
 // Lettering cut into the smooth stone over the arch.
 // Each letter takes a little more than its own width.
 const text='STERLING MEMORIAL LIBRARY',tall=.158,across=text.length*4.1*tall/4,flip=(P(1,0,0)[0]-P(0,0,0)[0])*(Q(1,0)[0]-Q(0,0)[0])+(P(1,0,0)[2]-P(0,0,0)[2])*(Q(1,0)[2]-Q(0,0)[2])>0?-1:1;
 strokeText((q,h)=>Q(flip*q,h,.02),text,-across/2,5.02,tall,shade(dark,.72));
 // Blind tracery hangs above it: seven lights of roses in a net.
 g.rect(m-1.95,m+1.95,5.95,T-.15,.015,13,shade(smlOchre,.92));
 for(let k=0;k<=7;k++)box(-1.95+k*3.9/7,5.75,.075,T-5.9,.01,.13,pale);
 for(let k=0;k<7;k++){
  const x=-1.95+(k+.5)*3.9/7;
  half(x,.1,[[5.55,.01],[5.66,.07,dark],[5.8,.08,pale],[5.95,.03,pale]],4);
  for(let r=0;r<6;r++){
   const h=6.35+r*.64;if(h>T-.5)break;
   if((k+r)%2)g.hoop(m+x,h,.2,.05,.015,.1,pale);else strip([[x-.24,h-.3],[x,h],[x+.24,h-.3]],.05,.015,.1,trim),strip([[x-.24,h+.3],[x,h],[x+.24,h+.3]],.05,.015,.1,trim);
   half(x,.03,[[h-.1,.02],[h-.05,.09,dark],[h+.05,.09,trim],[h+.1,.02,pale]],5)
  }
 }
 // Two figures under canopies on slim shafts.
 for(const s of [-1,1]){
  const x=s*2.24;
  half(x,0,[[1.95,.02],[2.1,.2,dark],[2.35,.26,trim],[2.45,.27,pale],[2.5,.16,trim],[3.2,.15,pale],[3.3,.24,trim],[3.5,.13,dark],[3.6,.22,trim],[4.5,.13,pale],[4.7,.25,dark],[4.95,.2,trim],[5.7,.16,pale],[5.85,.27,trim],[6.0,.29,pale]],6);
  half(x,.04,[[6.0,.2],[6.1,.21,trim],[6.7,.17,shade(trim,.95)],[7.05,.22,trim],[7.3,.17,trim],[7.36,.07,pale],[7.42,.1,pale],[7.58,.1,pale],[7.68,.02,dark]],7);
  half(x,0,[[7.9,.2],[7.9,.3,dark],[8.2,.29,trim],[8.6,.2,pale],[9.0,.13,trim],[9.45,.02,pale]],6);
  for(const t of [-1,1])box(x+t*.36,5.95,.07,3.4,0,.09,pale)
 }
 // Stepped buttresses with gabled heads, each with a square lantern.
 for(const s of [-1,1]){
  const x=xc+s*3.42;smlButtress(f,x,0,T-.6,{w:1.14,z:1.0});
  f.box(x,3.18,.3,.05,1.0,.34,iron);f.box(x,2.52,.23,.62,1.04,.23,[1.7,1.55,1.2]);
  for(const h of [2.47,3.12])f.box(x,h,.3,.07,1.02,.3,iron);for(const e of [-1,1])f.box(x+e*.125,2.5,.03,.65,1.03,.26,iron);
  if(s*flip<0)continue;
  // The blue address plate.
  const q=(a,h)=>f.pt(x+a*flip,h,1.255);
  f.box(x,1.42,.46,.6,1.21,.03,[.055,.13,.36]);
  strokeText(q,'STERLING',-.155,1.77,.036,[.95,.95,.92]);strokeText(q,'MEMORIAL',-.155,1.69,.036,[.95,.95,.92]);strokeText(q,'LIBRARY',-.135,1.61,.036,[.95,.95,.92]);strokeText(q,'YORK ST',-.1,1.49,.026,[.95,.95,.92])
 }
 // Two bronze gates stand folded back against the arch.
 for(const s of [-1,1]){
  const x=s*1.03,L=1.0,at=(z,h)=>Q(x+s*.02,h,z),bar=(z0,z1,h0,h1)=>{for(const e of [-.018,.018])quad(Q(x+e,h0,z0),Q(x+e,h0,z1),Q(x+e,h1,z1),Q(x+e,h1,z0),13,shade(green,e*s<0?.86:1.05))};
  const top=z=>2.55+.75*Math.sqrt(clamp(z/L,0,1));
  for(let k=0;k<=10;k++){const z=k*L/10;bar(z,z+(k%10?.022:.05),.06,top(z))}
  for(const h of [.06,.95,1.25,2.45])bar(0,L+.05,h,h+.05);
  for(let r=0;r<7;r++)for(let k=0;k<5;k++){const z=.1+k*.2,h=1.42+r*.16;quad(at(z-.07,h),at(z,h-.07),at(z+.07,h),at(z,h+.07),13,shade(green,1.12))}
  bar(L,L+.05,.06,top(L))
 }
 // Diamond slates in the porch, dark wood over the doors, and two small heaters under the vault.
 for(let i=-3;i<3;i++)for(let j=0;j<7;j++){
  const c=(i+j)%2?[.27,.33,.35]:[.25,.215,.26],e=.36,x=(i+.5)*e,z=-.1-(j+.5)*.31;
  quad(Q(x-e/2,.052,z-.155),Q(x+e/2,.052,z-.155),Q(x+e/2,.052,z+.155),Q(x-e/2,.052,z+.155),13,shade(c,.9+.07*((i*5+j*3+20)%4)))
 }
 g.rect(m-1.2,m+1.2,2.78,4.4,-1.9,13,oak);
 for(let k=-4;k<=4;k++)g.box(m+k*.24,2.8,.05,1.5,-1.9,.05,shade(oak,.65));
 for(const s of [-1,1])g.box(m+s*.42,3.32,.42,.05,-1.1,.12,[1.7,1.35,.9]);
 yorkLanding(P)
}
// Bluestone flags, the piers and low walls beside the steps, and bronze handrails.
function yorkLanding(P){
 const [id,stone,size]=smlWallStone,flag=[.40,.47,.50],bronze=[.26,.17,.1],cap=[.52,.55,.56];
 const rows=[[88.9,90.1],[90.1,91.4],[91.4,yorkFoot]];
 rows.forEach(([a,b],j)=>{for(let k=0,x=-yorkSide;x<yorkSide-.01;k++){const w=Math.min([1.5,1.15,1.75][(k+j)%3],yorkSide-x),l=yorkU+x+.012,r=yorkU+x+w-.012;quad(P(l,a+.012,.034),P(r,a+.012,.034),P(r,b-.012,.034),P(l,b-.012,.034),13,shade(flag,.9+.055*((k*7+j*5)%4)));x+=w}});
 quad(P(yorkU-yorkSide,88.9,.026),P(yorkU+yorkSide,88.9,.026),P(yorkU+yorkSide,yorkFoot,.026),P(yorkU-yorkSide,yorkFoot,.026),13,shade(flag,.55));
 const solid=(x0,x1,d0,d1,h0,h1,col=stone,mat=id)=>{
  const c=[[x0,d0],[x1,d0],[x1,d1],[x0,d1]];
  for(let i=0;i<4;i++){const [a,b]=[c[i],c[(i+1)%4]],w=Math.hypot(b[0]-a[0],b[1]-a[1]);quad(P(...a,h0),P(...b,h0),P(...b,h1),P(...a,h1),mat,shade(col,[.8,.94,1,.88][i]),w/size[0],(h1-h0)/size[1])}
  quad(...c.map(q=>P(...q,h1)),13,cap)
 };
 for(const s of [-1,1]){
  const x=yorkU+s*3.72;
  solid(x-.18,x+.18,90.4,93.1,-.8,.62);solid(x-.24,x+.24,90.4,93.1,.62,.7,cap,13);
  solid(x-.34,x+.34,93.1,93.95,-.8,1.18);solid(x-.42,x+.42,93.02,94.03,1.18,1.3,cap,13);solid(x-.26,x+.26,93.2,93.85,1.3,1.42,cap,13);
  const r=yorkU+s*1.42,rail=(a,b)=>{const p=-.025,q=.025;quad(P(r+p,a[0],a[1]),P(r+q,a[0],a[1]),P(r+q,b[0],b[1]),P(r+p,b[0],b[1]),13,shade(bronze,1.3));for(const e of [p,q])quad(P(r+e,a[0],a[1]-.045),P(r+e,b[0],b[1]-.045),P(r+e,b[0],b[1]),P(r+e,a[0],a[1]),13,bronze)};
  rail([92.35,.9],[92.65,.92]);rail([92.65,.92],[93.8,1.28]);rail([93.8,1.28],[94.12,1.3]);rail([92.35,.72],[92.36,.9]);
  for(const [d,h0,h1] of [[92.6,.03,.9],[93.85,.34,1.27]])solid(r-.022,r+.022,d-.022,d+.022,h0,h1,bronze,13)
 }
}
// A small lobby inside the oak doors, with glass doors that stand open to the hall.
function yorkLobby(B,P,stop,y){
 const grey=[.42,.44,.46],z0=84,z1=87.85,a=-1.9;
 B(a,(z0+z1)/2,.05,.14,z1-z0,y-.05,poorvuMaple);B(a,(z0+z1)/2,.05,.18,z1-z0,.13,[.55,.37,.19]);stop(a,(z0+z1)/2,.14,z1-z0);
 const l=-1.15,r=1.65;
 for(const [p,q] of [[a,l],[r,2.4]]){B((p+q)/2,z0,.05,q-p,.14,y-.05,poorvuWhite);stop((p+q)/2,z0,q-p,.14)}
 B((l+r)/2,z0,2.72,r-l,.14,y-2.72,poorvuWhite);B((l+r)/2,z0,2.62,r-l,.17,.1,grey);for(const x of [l,r])B(x,z0,.05,.09,.17,2.6,grey);
 // Dark walk-off mat, and the way out in letters over the opening.
 quad(P(l+.1,z0+.2,.078),P(r-.1,z0+.2,.078),P(r-.1,z1-.1,.078),P(l+.1,z1-.1,.078),13,[.16,.165,.17]);
 for(let k=0;k<12;k++){const z=z0+.35+k*.28;quad(P(l+.1,z,.08),P(r-.1,z,.08),P(r-.1,z+.03,.08),P(l+.1,z+.03,.08),13,[.27,.275,.28])}
 strokeText((q,h)=>P(q,z0-.09,h),'YORK STREET',yorkU-.68,3.02,.24,[.16,.2,.32]);
 smlLed(P,y,yorkU,86,2.6);
 for(const [x,s] of [[l+.05,1],[r-.05,-1]]){
  const p=(z,h)=>P(x+s*.02,z,h);quad(p(z0+.1,.12),p(z0+1.2,.12),p(z0+1.2,2.55),p(z0+.1,2.55),44,[6,1,1]);
  for(const z of [z0+.1,z0+1.2])B(x+s*.02,z,.07,.05,.05,2.52,grey);for(const h of [.07,1.05,2.54])B(x+s*.02,z0+.65,h,.05,1.1,.06,grey);stop(x,z0+.65,.06,1.1)
 }
}
