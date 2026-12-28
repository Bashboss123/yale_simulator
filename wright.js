// Lanman-Wright Hall, William Adams Delano, 1912. Pink-brown sandstone, leaded
// casements, oriels, tall gables and a raised court behind broad steps.
// https://buildingsofnewengland.com/tag/henry-parks-wright/
// d runs out of the court toward Old Campus, u runs south. The court spans u -17.9 to 0.
let wright=null;
const wrCourt=1.5,wrEdge=17.4,wrMid=-8.9,wrWide=3.7;
function wrightLocal(x,z){
 const b=wright;if(!b||Math.abs(x-b.X)>50||Math.abs(z-b.Z)>50)return null;
 const X=x-b.X,Z=z-b.Z;return [X*b.c+Z*b.s,Z*b.c-X*b.s]
}
function wrightPass(x,z){
 const q=wrightLocal(x,z);if(!q)return 0;const [d,u]=q;
 if(u<-17.85||u>-.05||d<.05)return 0;
 if(d<wrEdge+.25){
  if(d>wrEdge-.35&&Math.abs(u-wrMid)>wrWide-.05)return -1;
  return wright.blocks.some(([a,b,l,w])=>Math.abs(a-d)<l/2+.15&&Math.abs(b-u)<w/2+.15)?-1:1
 }
 if(d<wrEdge+4.2){const r=Math.abs(u-wrMid);return r<wrWide-.05?1:r<wrWide+.65?-1:0}
 return 0
}
function wrightLevel(x,z){
 if(wrightPass(x,z)<=0)return null;
 const [d]=wrightLocal(x,z);
 return d<=wrEdge?wright.Y+wrCourt:Math.max(bareGround(x,z),wright.Y+wrCourt-.15*Math.ceil((d-wrEdge)/.4))
}
// The surveyed path stair here is replaced by the modelled one.
function wrightStair(p){return p.some(q=>{const l=wrightLocal(...q);return l&&l[0]>14&&l[0]<28&&Math.abs(l[1]+8.6)<2})}
function planWright(){
 wright=null;if(!campusActive)return;
 const o=buildings.find(b=>b.campus&&b.name==='Lanman-Wright Hall'&&b.p.length===10);if(!o)return;
 const a=29*PI/180,c=Math.cos(a),s=Math.sin(a),[X,Z]=o.p[7],at=(d,u)=>[X+d*c-u*s,Z+d*s+u*c];
 wright={X,Z,c,s,a,at,Y:bareGround(...at(14,wrMid)),blocks:[]}
}
// Two spreading trees stand on the raised court, left of the steps, with an old
// oak beside the south gable and another at the edge of the lawn.
// https://buildingsofnewengland.com/tag/henry-parks-wright/
// https://www.yalealumnimagazine.com/blog_posts/4554-now-and-then-lion-s-eye-view
function wrightTrees(){
 if(!wright)return;
 trees=trees.filter(([x,z])=>{const l=wrightLocal(x,z);return !(l&&l[0]>-1&&l[0]<31&&l[1]>-19&&l[1]<14)});
 for(const [d,u,h,type] of [[8.6,-4.4,10.2,1],[13.2,-6.4,9.4,1],[22.6,8.6,20.5,0],[41,-12.5,19,0]])trees.push([...wright.at(d,u),h,type])
}
function wrightVisit(){if(wright)visitSpot(wright.at(30,-10.5),wright.at(8,-8.5),'Lanman-Wright Hall · Courtyard',.1)}
function wrightBuild(o){
 if(!wright||!o.campus||o.name!=='Lanman-Wright Hall')return false;
 const {at,Y,a,blocks}=wright,{P,B,frame}=planKit(at,Y,a);
 group(...at(2,-9));
 const stone=[.89,.675,.605],base=[.70,.53,.475],trim=[.60,.45,.395],pale=[.69,.53,.465],dark=[.055,.06,.07],glass=[.82,.88,.95],oak=[.27,.15,.09],lead=[.36,.38,.40],slate=[1.02,1.08,1.14],iron=[.07,.075,.08],lamp=[1.75,1.35,.8],flag=[.60,.585,.56];
 const eave=14.7,floors=[3.1,6.25,9.4,12.3],high=[1.85,1.85,1.75,1.45];
 // One stone wall with real window holes. Each opening is [x, sill, width, height, lights].
 function wall(f,x0,x1,h0,h1,holes,back=.24){
  const xs=[...new Set([x0,x1,...holes.flatMap(([x,,w])=>[x-w/2,x+w/2])])].filter(x=>x>=x0&&x<=x1).sort((p,q)=>p-q);
  for(let i=1;i<xs.length;i++){
   const l=xs[i-1],r=xs[i],m=(l+r)/2;if(r-l<.001)continue;
   const cut=holes.filter(([x,,w])=>Math.abs(m-x)<w/2).sort((p,q)=>p[1]-q[1]);let h=h0;
   for(const [,b,,v] of cut){if(b>h)f.rect(l,r,h,b,0,107,stone,3.8);h=Math.max(h,b+v)}
   if(h<h1)f.rect(l,r,h,h1,0,107,stone,3.8)
  }
  for(const q of holes)opening(f,q,back)
 }
 // Stone reveals, a sloping sill, mullions, a transom and leaded casements.
 function opening(f,[x,h,w,v,n],back){
  const l=x-w/2,r=x+w/2,q=(a,b,c,d,k)=>quad(f.pt(...a),f.pt(...b),f.pt(...c),f.pt(...d),13,shade(trim,k*f.light));
  q([l,h,0],[l,h,-back],[l,h+v,-back],[l,h+v,0],.78);q([r,h,0],[r,h,-back],[r,h+v,-back],[r,h+v,0],.92);
  q([l,h+v,0],[r,h+v,0],[r,h+v,-back],[l,h+v,-back],.5);q([l,h,.05],[r,h,.05],[r,h+.09,-back],[l,h+.09,-back],1.12);
  for(let i=0;i<n;i++){
   const g=w/n,a=l+g*i,b=a+g;f.poly([[a,h,.004,.996],[b,h,.996,.996],[b,h+v,.996,.004],[a,h+v,.004,.004]],-back,44,glass);
   f.box((a+b)/2,h+.07,g-.13,.05,-back,.05,dark);f.box((a+b)/2,h+v-.1,g-.13,.05,-back,.05,dark);
   for(const m of [a+.09,b-.09])f.box(m,h+.07,.045,v-.14,-back,.05,dark)
  }
  for(let i=1;i<n;i++)f.box(l+w*i/n,h,.13,v,-back,back-.05,pale);
  if(v>1.6)f.box(x,h+v*.66,w,.1,-back,back-.07,pale);
  // Flush quoined surround, a hood over it and a projecting sill.
  f.box(x,h-.17,w+.34,.17,-.02,.13,pale);f.box(x,h+v,w+.3,.2,-.02,.05,pale);f.box(x,h+v+.2,w+.42,.07,-.02,.13,trim);
  for(const m of [-1,1])for(let k=0;k*.34<v;k++)f.box(x+m*(w/2+(k%2?.09:.15)),h+k*.34,k%2?.18:.3,.325,-.02,.04,shade(pale,k%2?.97:1.02))
 }
 // Two-storey oriel on a molded corbel with a small lead roof.
 function oriel(f,x,h,w,n,D=1.05){
  const v=5.35,s=.75,A=[[x-w/2-s*.4,0],[x-w/2+s*.35,D],[x+w/2-s*.35,D],[x+w/2+s*.4,0]];
  const pt=(q,y)=>f.pt(q[0],y,q[1]);
  for(let i=0;i<3;i++){
   const p=A[i],q=A[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);
   const g=(t,y,z=0)=>{const nx=(q[1]-p[1])/L*(i===2?1:i===0?-1:0),nz=i===1?1:Math.abs(q[0]-p[0])/L;return f.pt(p[0]+(q[0]-p[0])*t+z*(i===0?-1:i===2?1:0)*Math.abs(q[1]-p[1])/L,y,p[1]+(q[1]-p[1])*t+z*nz)};
   const k=i===1?1:.8,face=(t0,t1,y0,y1,col,id=13,z=0)=>{const l=[g(t0,y0,z),g(t1,y0,z),g(t1,y1,z),g(t0,y1,z)];if(id===107)for(const j of [0,1,2,0,2,3])vertex(l[j],[t0,t1,t1,t0][j]*L/3.8,-[y0,y0,y1,y1][j]/3.8,107,shade(col,k*f.light));else quad(...l,id,shade(col,k*f.light))};
   face(0,1,h-.35,h+.75,stone,107);face(0,1,h+2.55,h+3.45,stone,107);face(0,1,h+5.1,h+v+.2,stone,107);
   const m=i===1?n:1;
   for(const y of [h+.75,h+3.45]){
    const H=y+(y>h+3?1.65:1.8);
    for(let j=0;j<m;j++)face((j+.09)/m,(j+1-.09)/m,y,H,glass,44,-.1);
    for(let j=0;j<=m;j++){const t=j/m,d=.085/m*(i===1?1.1:1);face(Math.max(0,t-d),Math.min(1,t+d),y,H,pale,13,.0)}
    face(0,1,y+1.18,y+1.27,pale,13,.01);face(0,1,y-.13,y,pale,13,.07);face(0,1,H,H+.12,pale,13,.05)
   }
   for(const [y,z,v2] of [[h-.35,.09,.22],[h+v+.2,.13,.26]])face(0,1,y,y+v2,pale,13,z);
   // Corbel narrowing to the wall, and the little roof.
   quad(pt(p,h-.35),pt(q,h-.35),f.pt(x+(q[0]-x)*.45,h-1.35,q[1]*.12),f.pt(x+(p[0]-x)*.45,h-1.35,p[1]*.12),13,shade(trim,.72*k));
   quad(pt(p,h+v+.45),pt(q,h+v+.45),f.pt(x+(q[0]-x)*.85,h+v+1.05,0),f.pt(x+(p[0]-x)*.85,h+v+1.05,0),13,shade(lead,k))
  }
 }
 // Four-centered doorway with a lantern, a shield above and lit glass in the door.
 function door(f,x,h,w=1.5){
  const sp=h+1.75,k=.56,R=btRise(w,k);
  f.arch(x,h,w,sp,k,.03,13,oak);
  for(let i=-2;i<=2;i++)f.box(x+i*w/5.2,h+.05,.02,2.05,.03,.02,shade(oak,.5));
  f.box(x,h+1.15,w*.5,.62,.03,.03,[1.3,1.0,.6]);for(const j of [-.12,.12])f.box(x+j,h+1.15,.03,.62,.06,.02,dark);
  f.ring(x,w,sp,k,.2,.0,.24,pale,trim,h);f.ring(x,w+.4,sp,k,.12,0,.32,trim,null,h+1.4);
  f.box(x,sp+R+.42,.5,.56,-.02,.1,pale);f.box(x,sp+R+.5,.32,.38,.08,.03,[.08,.17,.36]);
  f.box(x+w/2+.62,h+1.95,.07,.34,0,.24,iron);f.box(x+w/2+.62,h+1.62,.2,.34,.16,.2,lamp);
  f.box(x,h-.02,w+.7,.09,0,.7,flag)
 }
 // Bays across a wall. The rhythm changes along the front so floors do not read as a grid.
 function bays(f,x0,x1,opt={}){
  const {skip=[],doors=[],from=0,mix=[3,2,3,1,2]}=opt,n=Math.max(1,Math.round((x1-x0)/3.45)),g=(x1-x0)/n,holes=[];
  for(let i=0;i<n;i++){
   const x=x0+(i+.5)*g,k=mix[i%mix.length];
   floors.forEach((h,j)=>{
    if(j<from||skip.some(([l,r,a=0,b=9])=>x+k*.4>l&&x-k*.4<r&&j>=a&&j<=b))return;
    if(doors.some(m=>Math.abs(m-x)<1.7+k*.35)&&j===0)return;
    holes.push([x,h,k*.74+.08,high[j],k])
   });
   if(!opt.court&&!skip.some(([l,r])=>x>l&&x<r))holes.push([x,.95,1.05,.85,2])
  }
  return holes
 }
 function course(f,x0,x1,foot=true){
  const m=(x0+x1)/2,w=x1-x0;
  if(foot){f.rect(x0-.08,x1+.08,-1.4,2.15,.08,107,base,3.8);f.box(m,2.15,w+.16,.2,0,.16,trim)}
  f.box(m,11.62,w,.2,0,.12,trim);f.box(m,11.82,w,.09,0,.19,pale);
  f.box(m,eave-.42,w,.26,0,.2,trim);f.box(m,eave-.16,w,.16,0,.36,pale);f.box(m,eave,w,.12,.1,.36,lead)
 }
 const pipe=(f,x)=>{f.box(x,0,.11,eave-.4,.02,.12,lead);f.box(x,eave-.75,.3,.34,.02,.24,lead);for(let y=2;y<eave;y+=2.8)f.box(x,y,.19,.07,0,.16,lead)};
 function full(f,opt={}){
  const L=f.len,holes=[...bays(f,.9,L-.9,opt),...opt.extra||[]],foot=!opt.court;
  // The dark base has basement windows of its own.
  const low=holes.filter(h=>h[1]<2),up=holes.filter(h=>h[1]>=2);
  wall(f,0,L,foot?2.15:opt.court,eave,up);
  course(f,0,L,foot);
  for(const h of low){f.rect(h[0]-h[2]/2,h[0]+h[2]/2,h[1],h[1]+h[3],.09,44,glass,1);f.box(h[0],h[1],.1,h[3],.09,.05,trim);f.box(h[0],h[1]+h[3],h[2]+.3,.16,.08,.05,trim)}
  for(const x of opt.doors||[])door(f,x,opt.court||0);
  for(const x of opt.pipes||[])pipe(f,x)
 }
 // Steep gable with coping, kneelers and windows in the attic.
 function gable(f,x0,x1,rise,k=2){
  const m=(x0+x1)/2,H=eave+rise,hw=(x1-x0)/2,hole=[m,eave+1.1,k*.74+.08,1.55,k],l=hole[0]-hole[2]/2,r=hole[0]+hole[2]/2,t=hole[1]+hole[3],edge=h=>hw*(1-(h-eave)/rise);
  f.poly([[x0,eave],[l,eave],[l,H-rise*(m-l)/hw]],0,107,stone,3.8);f.poly([[x1,eave],[r,eave],[r,H-rise*(r-m)/hw]],0,107,stone,3.8);
  f.rect(l,r,eave,hole[1],0,107,stone,3.8);f.poly([[l,t],[r,t],[r,H-rise*(r-m)/hw],[m,H],[l,H-rise*(m-l)/hw]],0,107,stone,3.8);
  opening(f,hole,.24);f.box(m,H-2.25,.3,.95,.0,.02,dark);f.box(m,H-2.35,.6,.1,0,.1,pale);
  for(const s of [-1,1]){
   const p=(u,h,z)=>f.pt(m+s*u,h,z),e=hw+.12;
   for(const [z,col] of [[.2,pale]]){quad(p(e,eave-.1,z),p(0,H,z),p(0,H+.42,z),p(e,eave+.36,z),13,shade(col,f.light));quad(p(e,eave+.36,z),p(0,H+.42,z),p(0,H+.42,-.35),p(e,eave+.36,-.35),13,shade(col,1.08));quad(p(e,eave-.1,0),p(0,H,0),p(0,H,z),p(e,eave-.1,z),13,shade(col,.6))}
   f.box(m+s*(hw-.12),eave-.5,.75,.9,-.35,.62,pale)
  }
  f.box(m,H+.2,.34,.7,-.2,.36,pale)
 }
 const F={
  right:frame([21.5,-17.9],[21.7,-31.4],[40,-25]),rightBack:frame([-1.9,-31.4],[21.7,-31.4],[5,-60]),rightIn:frame([0,-17.9],[21.5,-17.9],[8,0]),
  left:frame([19.5,11.7],[19.5,0],[40,5]),leftBack:frame([-12.2,11.7],[19.5,11.7],[5,40]),leftIn:frame([0,0],[19.5,0],[8,-20]),
  court:frame([0,-17.9],[0,0],[20,-9]),street:frame([-12,-35.35],[-12,11.7],[-60,-9]),tab:frame([-11.9,-35.35],[-1.9,-35.35],[-6,-60]),tabIn:frame([-1.9,-35.35],[-1.9,-31.4],[10,-33])
 };
 full(F.right,{skip:[[4.1,9.4]],mix:[1,3,1],extra:[[6.75,9.4,2.9,1.75,4],[6.75,12.3,2.2,1.45,3]]});oriel(F.right,6.75,3.05,4.3,5);
 full(F.left,{skip:[[3.6,8.1]],mix:[1,3,1],extra:[[5.85,9.4,2.2,1.75,3],[5.85,12.3,2.2,1.45,3]]});oriel(F.left,5.85,3.05,3.6,4);
 full(F.rightBack,{pipes:[7.6,16]});full(F.leftBack,{pipes:[8,16.2,24.5]});full(F.street,{mix:[2,3,1,3,2],pipes:[9.5,23.6,37.5]});full(F.tab,{});full(F.tabIn,{mix:[1]});
 for(const x of [8.5,23.5,38.6])oriel(F.street,x,6.2,2.6,3,.9);
 const c=wrCourt;
 full(F.court,{court:c,doors:[4.6,13.3],mix:[2,3,3,3,2],pipes:[7.35]});
 full(F.rightIn,{court:c,doors:[4.4,12.6],mix:[1,2,3,1,3],pipes:[8.6],skip:[[14.2,18.6]],extra:[[16.4,12.3,1.56,1.45,2]]});oriel(F.rightIn,16.4,4.6,2.7,3,.95);
 full(F.leftIn,{court:c,doors:[4.4,12.2],mix:[1,2,3,1,3],pipes:[8.4],skip:[[13.6,17.8]],extra:[[15.7,12.3,1.56,1.45,2]]});oriel(F.leftIn,15.7,4.6,2.7,3,.95);
 // Slates. The two wings run into the long block on High Street.
 const tile=(p,q,r,t,n)=>quad(p,q,r,t,109,slate,n,2.2),run=(ridge,half,d0,d1,rise,along)=>{const n=Math.ceil((d1-d0)/8);for(let i=0;i<n;i++)for(const s of [-1,1]){const x=d0+(d1-d0)*i/n,y=d0+(d1-d0)*(i+1)/n,e=ridge+s*(half+.32),g=(a,b,h)=>along?P(a,b,h):P(b,a,h);tile(g(x,e,eave-.05),g(y,e,eave-.05),g(y,ridge,eave+rise),g(x,ridge,eave+rise),1.9)}};
 run(-6,6,-35.3,11.6,7.1,false);run(-24.65,6.75,-6,21.5,7.9,true);run(5.85,5.85,-6,19.4,6.9,true);
 B(-6,-11.85,eave+7.02,.28,46.9,.2,lead);B(7.8,-24.65,eave+7.82,27.4,.28,.2,lead);B(6.7,5.85,eave+6.82,25.4,.28,.2,lead);
 gable(F.right,0,F.right.len,7.9,3);gable(F.left,0,F.left.len,6.9,2);gable(F.tab,-.1,9.95,5.9,2);
 gable(frame([-12.2,11.7],[-.2,11.7],[5,40]),0,12,7.1,2);
 // Tall panelled chimneys and lead-faced dormers.
 function chimney(d,u,h,turn=false){
  const l=turn?1:2.5,w=turn?2.5:1;
  // Stop the brick shaft at the underside of the stone cap.
  B(d,u,eave-.5,l,w,h+.5-.35,stone,107);B(d,u,eave+h*.55,l+.14,w+.14,.16,trim);B(d,u,eave+h-.55,l+.18,w+.18,.2,trim);B(d,u,eave+h-.35,l+.36,w+.36,.35,pale);
  for(let i=-1;i<=1;i++)B(d+(turn?0:i*.75),u+(turn?i*.75:0),eave+h,.36,.36,.48,[.62,.32,.23])
 }
 chimney(5,-24.65,10.4);chimney(14.6,-24.65,10.4);chimney(4,5.85,9.6);chimney(12.6,5.85,9.6);for(const u of [-28,-14.6,-3])chimney(-6,u,9.8,true);chimney(1.6,-19.8,8.6,true);
 function dormer(f,x,z0,col=lead){f.box(x,eave+1.0,1.35,1.4,z0-1.9,1.9,col);f.rect(x-.52,x+.52,eave+1.15,eave+2.2,z0+.02,44,glass,1);f.box(x,eave+1.12,.07,1.1,z0,.05,dark);f.box(x,eave+2.4,1.6,.13,z0-2.2,2.3,shade(lead,1.25))}
 for(const x of [4.2,12.8])dormer(F.court,x,-.75);for(const x of [6.8,13]){dormer(F.rightIn,x,-.7);dormer(F.leftIn,x,-.75)}for(const x of [8,17,29,40])dormer(F.street,x,-.75);for(const x of [6,14])dormer(F.rightBack,x,-.7);for(const x of [16,25])dormer(F.leftBack,x,-.75);
 // Raised court: flagstones, a stone front with arched cellar doors, balustrade and steps.
 const h=wrCourt,front=frame([wrEdge,-17.9],[wrEdge,0],[40,-9]);
 for(let i=0;i<12;i++)for(let j=0;j<12;j++){const d=i*wrEdge/12,u=-17.9+j*17.9/12,n=Math.sin(i*12.7+j*7.3)*.5+.5;quad(P(d,u,h),P(d+wrEdge/12,u,h),P(d+wrEdge/12,u+17.9/12,h),P(d,u+17.9/12,h),13,[.47,.46,.44])}
 for(let i=0;i<20;i++)for(let j=0;j<16;j++){
  const l=wrEdge/20,w=17.9/16,off=(j%2)*l/2,x0=Math.max(0,i*l-off+.012),x1=Math.min(wrEdge,(i+1)*l-off-.012),u=-17.9+j*w+.012,n=(Math.sin(i*41.3+j*17.9)*437.5)%1,k=[shade(flag,.88+.2*Math.abs(n)),shade([.55,.57,.60],.92+.12*Math.abs(n)),shade([.63,.56,.52],.95)][Math.abs(Math.floor(n*10))%3];
  if(x1-x0>.05)quad(P(x0,u,h+.012),P(x1,u,h+.012),P(x1,u+w-.024,h+.012),P(x0,u+w-.024,h+.012),13,k)
 }
 for(const [x0,x1] of [[0,17.9-3.7-8.9],[8.9+3.8+.0,17.9]]){
  const l=x0?front.len-8.9+3.7:0,r=x0?front.len:front.len-8.9-3.7-0;
  if(r-l<1)continue;const m=(l+r)/2;
  front.rect(l,r,-1.2,h,0,107,base,3.8);front.box(m,h-.05,r-l,.2,-.5,.62,pale);
  front.arch(m,.02,1.35,.62,.6,.02,13,dark);front.ring(m,1.35,.62,.6,.17,0,.09,pale,trim,0);
  front.box(m,h+.95,r-l,.17,-.42,.36,pale);front.box(m,h+.15,r-l,.1,-.4,.32,trim);
  const n=Math.round((r-l)/.34);for(let i=0;i<n;i++)front.box(l+(i+.5)*(r-l)/n,h+.25,.13,.7,-.31,.14,pale);
  for(const x of [l+.22,r-.22])front.box(x,h,.46,1.25,-.47,.48,trim)
 }
 for(let i=0;i<10;i++)B(wrEdge+.2+.4*i,wrMid,-1.2,.41,wrWide*2,1.2+h-.15*(i+1)+.003,shade(flag,i%2?.97:1.06));
 for(const s of [-1,1]){
  for(let i=0;i<5;i++)B(wrEdge+.4+i*.8,wrMid+s*(wrWide+.3),-1.2,.8,.58,1.2+Math.max(.35,h+.18-.3*i),i%2?base:shade(base,1.04));
  for(const t of [wrMid+s*1.25]){const p=(d,y)=>P(d,t,y);quad(p(wrEdge,h+.9),p(wrEdge+4,.9),p(wrEdge+4,.95),p(wrEdge,h+.95),13,iron);for(let i=0;i<=4;i++)B(wrEdge+i,t,h-1.5*i/4,.05,.05,.92,iron)}
  // Small seated lions on the piers by the steps.
  const u=wrMid+s*(wrWide+.35),L=[.13,.15,.145],y=h+1.25;B(wrEdge-.1,u,h,.95,.62,1.25,trim);B(wrEdge-.1,u,y,1.05,.7,.12,pale);
  B(wrEdge-.28,u,y+.12,.42,.36,.42,L);B(wrEdge-.03,u,y+.12,.26,.32,.68,L);B(wrEdge+.12,u-.1,y+.12,.12,.1,.5,L);B(wrEdge+.12,u+.1,y+.12,.12,.1,.5,L);B(wrEdge+.02,u,y+.7,.4,.42,.42,shade(L,1.2));B(wrEdge+.2,u,y+.74,.24,.24,.28,shade(L,1.45));
  blocks.push([wrEdge-.1,u,1,.7])
 }
 // Benches and lamps along the court.
 for(const [d,u] of [[3.2,-15.6],[9.2,-15.9],[9.2,-1.9]]){
  for(let i=0;i<4;i++)B(d,u-.2+i*.13,h+.42,1.9,.1,.05,[.43,.27,.16]);for(let i=0;i<3;i++)B(d,u+(u<-9?-.3:.3),h+.56+i*.15,1.9,.05,.1,[.43,.27,.16]);for(const s of [-.8,.8])B(d+s,u,h,.07,.5,.44,iron);blocks.push([d,u,1.9,.7])
 }
 return true
}
