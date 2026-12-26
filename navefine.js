// The upper part of Sterling's nave: traceried windows, carved parapets, the
// timber ceiling, the star vaults, the chancel arch and their lamps.
// Drawn from the restoration photographs at
// https://www.yalealumnimagazine.com/articles/3976/sterling-memorial-library-restored
// and https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/nave.
// Nave coordinates: x to the right of the entrance, d into the building, h up.
const nfLight=[.905,.835,.7],nfTan=[.79,.66,.48],nfPale=[.93,.875,.76],nfIron=[.10,.085,.075];
const nfOak=[.40,.205,.105],nfDeep=[.215,.105,.06],nfGold=[.86,.62,.27];
// Both sides of a pointed arch, left foot to right foot, with verticals below.
function nfArch(w,foot,spring,rise,n=9){
 const a=w/2,r=(a*a+rise*rise)/(2*a),end=Math.acos(Math.max(-1,(r-a)/r)),left=[];
 for(let i=0;i<=n;i++){const t=end*i/n;left.push([-a+r-r*Math.cos(t),spring+r*Math.sin(t)])}
 return [[-a,foot],...left,...left.slice(0,-1).reverse().map(([x,h])=>[-x,h]),[a,foot]]
}
// A flat bar that follows a line drawn on a wall. Q(t,h,z) places a point.
function nfBar(Q,line,w,z,deep,color){
 const side=line.map((p,i)=>{
  const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  return [-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2]
 }),at=(i,s,k)=>Q(line[i][0]+side[i][0]*s,line[i][1]+side[i][1]*s,k);
 for(let i=1;i<line.length;i++){
  quad(at(i-1,-1,z),at(i,-1,z),at(i,1,z),at(i-1,1,z),13,color);
  for(const s of [-1,1])quad(at(i-1,s,z),at(i,s,z),at(i,s,z-deep),at(i-1,s,z-deep),13,shade(color,s<0?.72:.86))
 }
}
// A window with splayed orders of banded stone, tall lights and branching tracery.
// [w, foot, spring, rise] describe the glass; each order is wider and closer to the room.
function nfWindow(Q,{w,foot,spring,rise,lights,orders,left,right,top,glass=white,wall=nfLight,tint=1}){
 const n=9,curve=k=>nfArch(w+2*k,foot,spring,rise+k*1.12,n),steps=orders.length;
 // Moulded orders, alternating pale and tan stones.
 let last=null;
 orders.forEach(([k,z],j)=>{
  const now=curve(k);
  if(last)for(let i=1;i<now.length;i++){
   const body=i===1||i===now.length-1,cut=body?6:1;
   for(let m=0;m<cut;m++){
    const mix=(L,s)=>{const a=L[i-1],b=L[i];return [a[0]+(b[0]-a[0])*s,a[1]+(b[1]-a[1])*s]},s0=m/cut,s1=(m+1)/cut;
    const c=shade((body?(i===1?m:cut-1-m)%2:i%2)?nfTan:nfPale,j%2?1:.92),A=mix(last.c,s0),B=mix(last.c,s1),C=mix(now,s1),D=mix(now,s0);
    quad(Q(...A,last.z),Q(...B,last.z),Q(...C,last.z),Q(...D,last.z),13,c);
    quad(Q(...D,last.z),Q(...C,last.z),Q(...C,z),Q(...D,z),13,shade(c,.8))
   }
  }
  last={c:now,z}
 });
 const inner=last,outer=curve(orders[0][0]),Z=orders[0][1];
 // Wall around the outer order.
 for(let i=1;i<outer.length;i++){
  const a=outer[i-1],b=outer[i];
  if(i===1||i===outer.length-1){
   const x=i===1?a[0]:b[0],e=i===1?left:right;
   quad(Q(x,foot,Z),Q(e,foot,Z),Q(e,top,Z),Q(x,top,Z),smlAshlar,shade(white,tint),Math.abs(e-x)/4,(top-foot)/4)
  }else quad(Q(...a,Z),Q(...b,Z),Q(b[0],top,Z),Q(a[0],top,Z),smlAshlar,shade(white,tint),Math.abs(b[0]-a[0])/4,(top-(a[1]+b[1])/2)/4)
 }
 // Leaded glass, one strip to each light.
 const Gz=inner.z-.12,pitch=w/lights,peak=x=>{const a=w/2,r=(a*a+rise*rise)/(2*a),q=r*r-(r-a+Math.abs(x))**2;return spring+Math.sqrt(Math.max(0,q))};
 for(let i=0;i<lights;i++)for(let m=0;m<3;m++){
  const a=-w/2+pitch*(i+m/3),b=a+pitch/3,c=[[a,foot],[b,foot],[b,peak(b)],[a,peak(a)]];
  for(const k of [0,1,2,2,3,0])vertex(Q(c[k][0],c[k][1],Gz),(i%4+(k===1||k===2?m+1:m)/3)/4,-(c[k][1]-foot)/(pitch*4.4),84,glass)
 }
 // Mullions, lights with pointed heads, and arcs that branch from every mullion.
 const a=w/2,r=(a*a+rise*rise)/(2*a),z=inner.z-.02;
 for(let i=1;i<lights;i++){
  const x=-a+pitch*i;
  nfBar(Q,[[x,foot],[x,spring]],.13,z,.1,nfPale);
  for(const s of [-1,1]){
   const line=[];
   for(let k=0;k<=16;k++){const t=Math.PI/2*k/16,u=x+s*(r-r*Math.cos(t)),h=spring+r*Math.sin(t);if(Math.abs(u)>a||h>peak(u)+.02)break;line.push([u,h])}
   if(line.length>1)nfBar(Q,line,.1,z,.1,nfPale)
  }
 }
 for(let i=0;i<lights;i++){
  const x=-a+pitch*(i+.5),A=nfArch(pitch-.1,spring-.75,spring-.62,pitch*.72,5).slice(1,-1).map(([u,h])=>[u+x,h]);
  nfBar(Q,A,.07,z-.01,.12,nfPale)
 }
 nfBar(Q,nfArch(w-.08,foot,spring,rise-.04,n),.1,z,.1,nfPale);
 nfBar(Q,[[-a,foot+(spring-foot)*.47],[a,foot+(spring-foot)*.47]],.07,z-.02,.1,nfPale)
}
// A carved parapet under the windows: small arches, and a panel of figures in the middle.
function nfParapet(Q,P,at,from,to,base,h,z){
 const w=to-from,mid=(from+to)/2;
 quad(Q(from,base,z-.16),Q(to,base,z-.16),Q(to,base+h,z-.16),Q(from,base+h,z-.16),13,[.52,.44,.33]);
 for(const [y,v,g,c] of [[base-.13,.15,z+.09,nfPale],[base+.03,.06,z+.02,nfTan],[base+h-.1,.1,z+.05,nfLight],[base+h,.13,z+.12,nfPale]]){
  quad(Q(from,y,g),Q(to,y,g),Q(to,y+v,g),Q(from,y+v,g),13,c);
  quad(Q(from,y+v,g),Q(to,y+v,g),Q(to,y+v,z-.2),Q(from,y+v,z-.2),13,shade(c,1.05));
  quad(Q(from,y,g),Q(to,y,g),Q(to,y,z-.2),Q(from,y,z-.2),13,shade(c,.62))
 }
 const panel=.62,n=6,span=w/2-panel,pitch=span/n;
 for(const s of [-1,1])for(let i=0;i<n;i++){
  const x=mid+s*(panel+pitch*(i+.5));
  nfBar(Q,nfArch(pitch*.86,base+.08,base+h*.42,pitch*.62,4).map(([u,v])=>[u+x,v]),.05,z,.13,nfLight);
  // A pierced quatrefoil above each pair of arches.
  const y=base+h*.79,c=.07;nfBar(Q,[[x,y-c],[x+c,y],[x,y+c],[x-c,y],[x,y-c]],.03,z,.12,nfPale)
 }
 for(const s of [-1,1])nfBar(Q,[[mid+s*panel,base],[mid+s*panel,base+h+.18]],.1,z+.05,.2,nfPale);
 // Three small figures around a table, in relief.
 quad(Q(mid-panel,base,z-.08),Q(mid+panel,base,z-.08),Q(mid+panel,base+h,z-.08),Q(mid-panel,base+h,z-.08),13,[.70,.60,.45]);
 for(const [u,lean] of [[-.36,.05],[0,-.02],[.35,-.05]]){
  const y=base+.08,shape=[[y,.12],[y+.02,.125,nfTan],[y+.28,.085,nfLight],[y+.44,.115,nfLight],[y+.52,.05,nfPale],[y+.54,.066,nfPale],[y+.66,.06,nfPale],[y+.7,.01,nfPale]];
  const [x0,d0]=at(mid+u,z-.06);smlTurned(P,x0,d0,6,shape);
  nfBar(Q,[[mid+u,y+.42],[mid+u+lean*4,y+.34]],.05,z+.05,.06,nfLight)
 }
 nfBar(Q,[[mid-.2,base+.3],[mid+.2,base+.3]],.06,z+.08,.14,nfTan)
}
// Low timber gable: carved trusses, purlins and rafters around painted coffers.
function nfRoof(P,length){
 const eave=14.72,ridge=16.52,half=5.25,y=x=>ridge-(ridge-eave)*Math.abs(x)/half;
 const beam=(x0,d0,x1,d1,w,deep,c)=>{
  // A beam under the slope. Runs across (x changes) or along (d changes) the nave.
  const across=d0===d1,o=across?[0,w/2]:[w/2,0],q=(e,s,k)=>P((e?x1:x0)+o[0]*s,(e?d1:d0)+o[1]*s,y(e?x1:x0)-(k?deep:0)+.02);
  quad(q(0,-1,1),q(1,-1,1),q(1,1,1),q(0,1,1),13,shade(c,1.06));
  for(const s of [-1,1])quad(q(0,s,0),q(1,s,0),q(1,s,1),q(0,s,1),13,shade(c,.74))
 };
 for(const s of [-1,1]){
  for(let j=0;j<length/4;j++)quad(P(s*half,j*4,eave),P(0,j*4,ridge),P(0,j*4+4,ridge),P(s*half,j*4+4,eave),83,[.60,.50,.46],5,4);
  for(let i=1;i<5;i++)beam(s*i*1.05,0,s*i*1.05,length,.15,.2,nfOak);
  for(let j=0;j<length;j++)if(j%4)beam(s*half,j,0,j,.11,.13,shade(nfOak,.9));
  // Cornice where the timber meets the wall.
  for(const [h,v,g,c] of [[eave-.34,.18,.16,nfDeep],[eave-.16,.2,.3,nfOak]]){
   quad(P(s*(half-g),0,h),P(s*(half-g),length,h),P(s*(half-g),length,h+v),P(s*(half-g),0,h+v),13,c);
   quad(P(s*half,0,h),P(s*half,length,h),P(s*(half-g),length,h),P(s*(half-g),0,h),13,shade(c,.6))
  }
  for(let e=0;e<=length;e+=4){
   // The trusses at the ends stand clear of the walls.
   const j=clamp(e,.95,length-.42);
   beam(s*half,j,0,j,.34,.5,nfDeep);
   // Open braces between the truss and the wall post.
   const Q=(x,h,z)=>P(s*x,j+z,h);
   for(const z of [.1]){
    nfBar(Q,[[half-.06,12.9],[half-.2,13.5],[half-.75,14.15],[half-1.6,14.55],[half-2.6,14.9]],.16,z,.2,nfOak);
    for(const x of [.5,.95,1.45,2])nfBar(Q,[[half-x,y(half-x)-.42],[half-x,[13.95,14.25,14.5,14.72][[.5,.95,1.45,2].indexOf(x)]]],.07,z-.03,.13,nfOak)
   }
   nfBar(Q,[[half-.1,12.35],[half-.1,14.6]],.2,.13,.26,nfDeep);
   // Each post stands on a carved corbel.
   smlTurned(P,s*(half-.1),j,8,[[11.75,.04],[11.9,.16,nfTan],[12.05,.13,nfLight],[12.2,.25,nfLight],[12.3,.27,nfPale],[12.36,.2,nfPale]])
  }
 }
 beam(-.0001,0,.0001,length,.22,.34,nfDeep);
 for(let j=2;j<length;j+=4)smlTurned(P,0,j,8,[[16.0,.02],[16.08,.16,nfGold],[16.2,.2,nfOak],[16.4,.2,nfOak]])
}
// Star vault over one bay. Fans rise from the four corners to a flat star of ribs.
const nfFoot=10.15,nfCrown=15.75,nfReach=5.35;
function nfVault(P,from,to){
 const half=5.25,mid=(from+to)/2,deep=(to-from)/2;
 const rise=r=>nfFoot+(nfCrown-nfFoot)*Math.pow(1-Math.pow(1-Math.min(1,r/nfReach),2.1),.62);
 const high=(x,d)=>rise(Math.hypot(half-Math.abs(x),deep-Math.abs(d-mid)));
 const at=(x,d,low=0)=>P(x,d,high(x,d)-low),nx=28,nd=22;
 for(let i=0;i<nx;i++)for(let j=0;j<nd;j++){
  // Cells are smaller near the corners, where the fans are steep.
  const ease=t=>.5-.5*Math.sign(1-2*t)*Math.pow(Math.abs(1-2*t),.72)*1,X=t=>-half+2*half*ease(t),D=t=>from+2*deep*ease(t);
  const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[X(a/nx),D(b/nd)]);
  for(const k of [0,1,2,2,3,0]){const [x,d]=c[k];vertex(at(x,d),(x+half)/(2*half),(d-from)/(2*deep),85,white)}
 }
 // Ribs hang a little below the surface.
 const rib=(line,w,low,color)=>{
  for(let i=1;i<line.length;i++){
   const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,u=-(b[1]-a[1])/l*w/2,v=(b[0]-a[0])/l*w/2;
   const q=(p,s,k)=>P(p[0]+u*s,p[1]+v*s,high(p[0],p[1])+.05-(k?low+.05:0));
   quad(q(a,-1,1),q(b,-1,1),q(b,1,1),q(a,1,1),13,color);
   for(const s of [-1,1])quad(q(a,s,0),q(b,s,0),q(b,s,1),q(a,s,1),13,shade(color,.76))
  }
 };
 const boss=(x,d,r,c=nfPale)=>{const h=high(x,d);smlTurned(P,x,d,8,[[h-.3*r/.2,.02],[h-.26*r/.2,r*.7,nfGold],[h-.2*r/.2,r,c],[h-.05,r*.86,shade(c,.85)],[h+.05,r*.8,shade(c,.7)]])};
 for(const s of [-1,1])for(const t of [-1,1]){
  const cx=s*half,cd=mid+t*deep;
  for(let k=0;k<=6;k++){
   const a=Math.PI/2*k/6,ux=-s*Math.sin(a),ud=-t*Math.cos(a),far=Math.min(4.3,ux?half/Math.abs(ux):99,Math.abs(ud)>.01?deep/Math.abs(ud):99);
   const line=[];for(let i=0;i<=11;i++){const r=.42+(far-.42)*(i/11)**1.35;line.push([cx+ux*r,cd+ud*r])}
   rib(line,k%2?.11:.17,k%2?.12:.2,k%2?nfLight:nfPale);
   if(far>=4.29)boss(...line.at(-1),.15)
  }
 }
 // An eight-pointed star of diamonds around the middle.
 const star=(r,k)=>[r*Math.cos(k*Math.PI/8),mid+r*Math.sin(k*Math.PI/8)*.93];
 for(let k=0;k<8;k++){
  const tip=star(2.35,k*2),a=star(1.3,k*2-1),b=star(1.3,k*2+1);
  for(const p of [a,b])rib([p,tip],.13,.16,nfPale);
  rib([a,[0,mid]],.1,.13,nfLight);boss(...tip,.17);boss(...a,.13)
 }
 // Ridges join the star to the arches.
 for(const s of [-1,1]){rib([[s*2.35,mid],[s*3.6,mid],[s*half,mid]],.15,.18,nfPale);rib([[0,mid+s*2.18],[0,mid+s*3.1],[0,mid+s*deep]],.15,.18,nfPale)}
 boss(0,mid,.3)
}
// Ring of lamps on a chain.
function nfChandelier(P,x,d,top,h,r,n){
 smlTurned(P,x,d,6,[[h+r*.9,.025],[top,.025,nfIron]]);
 smlTurned(P,x,d,20,[[h-.05,r-.05],[h-.05,r+.05,nfIron],[h+.09,r+.06,nfIron],[h+.09,r-.05,nfIron],[h-.05,r-.05,nfIron]]);
 smlTurned(P,x,d,8,[[h-.32,.02],[h-.2,.12,nfGold],[h-.05,.16,nfIron],[h+.12,.05,nfIron],[h+r*.9,.05,nfIron]]);
 for(let k=0;k<4;k++){const a=k*Math.PI/2,u=Math.cos(a),v=Math.sin(a);quad(P(x+u*r,d+v*r,h+.05),P(x+u*r+v*.03,d+v*r-u*.03,h+.08),P(x+v*.03,d-u*.03,h+r*.9),P(x,d,h+r*.88),13,nfIron);quad(P(x,d,h-.03),P(x+u*r,d+v*r,h-.03),P(x+u*r,d+v*r,h+.03),P(x,d,h+.03),13,nfIron)}
 for(let k=0;k<n;k++){const a=k*2*Math.PI/n;smlTurned(P,x+r*Math.cos(a),d+r*Math.sin(a),6,[[h+.08,.03],[h+.12,.07,nfGold],[h+.13,.075,[1.7,1.5,1.02]],[h+.33,.095,[1.8,1.62,1.14]],[h+.34,.02,[1.4,1.2,.8]]])}
}
// The moulded arch between the nave and the crossing, seen from both sides.
function nfCrossing(P,d){
 const profile=[[0,.66],[.17,.62],[.2,.45],[.42,.42],[.46,.24],[.72,.2],[.76,.0]],n=12;
 for(const s of [-1,1]){
  const Q=(t,h,z)=>P(t,d+s*z,h),curve=k=>nfArch(7.2+2*k,3.2,9.3,4.6+k*1.1,n);
  for(let j=1;j<profile.length;j++){
   const A=curve(profile[j-1][0]),B=curve(profile[j][0]),za=profile[j-1][1],zb=profile[j][1];
   for(let i=2;i<A.length-1;i++){const c=shade(i%2?nfTan:nfPale,j%2?1:.8);quad(Q(...A[i-1],za===.66?.3:za),Q(...A[i],za===.66?.3:za),Q(...B[i],zb),Q(...B[i-1],zb),13,c)}
  }
  // Wall over the arch, up to the ceiling.
  const O=curve(.76);
  for(let i=2;i<O.length-1;i++){const a=O[i-1],b=O[i],top=s<0?16.6:15.9;quad(Q(...a,.05),Q(...b,.05),Q(b[0],top,.05),Q(a[0],top,.05),smlAshlar,white,Math.abs(b[0]-a[0])/4,(top-(a[1]+b[1])/2)/4)}
  for(const e of [-1,1])quad(Q(e*4.36,9.3,.05),Q(e*5.3,9.3,.05),Q(e*5.3,16.6,.05),Q(e*4.36,16.6,.05),smlAshlar,white,.24,1.8);
  // Carved stones ride on the outer moulding.
  for(let i=3;i<O.length-2;i+=2){const [x,h]=O[i];nfBar(Q,[[x-.13,h-.12],[x+.13,h+.12]],.26,.22,.18,nfPale)}
 }
 // Underside.
 const A=nfArch(7.2,3.2,9.3,4.6,n);
 for(let i=2;i<A.length-1;i++)quad(P(A[i-1][0],d-.3,A[i-1][1]),P(A[i][0],d-.3,A[i][1]),P(A[i][0],d+.3,A[i][1]),P(A[i-1][0],d+.3,A[i-1][1]),13,shade(i%2?nfTan:nfPale,.78));
 // Clustered shafts carry it from the capitals of the round piers.
 for(const e of [-1,1])for(const [u,v,r] of [[3.72,-.22,.13],[3.72,.22,.13],[3.98,-.42,.13],[3.98,.42,.13],[4.3,-.5,.12],[4.3,.5,.12]]){
  const bands=[[8.35,.03],[8.6,r*1.6,nfLight],[8.72,r,nfTan]];for(let h=8.72;h<9.2;h+=.24)bands.push([h+.24,r,nfLight]);
  smlTurned(P,e*u,d+v,7,[...bands,[9.28,r*1.45,nfPale],[9.36,r*1.45,nfPale]])
 }
}
// Everything above the arcade.
function naveUpper(P){
 nfRoof(P,32);nfVault(P,32,40);nfVault(P,40,48);nfCrossing(P,32);
 nfChandelier(P,0,36,15.5,13.1,.74,16);nfChandelier(P,0,44,15.5,10.6,.62,10);
 for(const s of [-1,1])for(let i=0;i<6;i++){
  const k=i*8+4,Q=(t,h,z)=>P(s*(5.25-z),k+t,h),vault=i>3;
  nfWindow(Q,{w:4.3,foot:6.72,spring:10.75,rise:2.75,lights:5,left:-4,right:4,top:vault?15.75:14.9,orders:[[.86,.02],[.62,-.06],[.40,-.15],[.2,-.24],[0,-.33]]});
  nfParapet(Q,P,(t,z)=>[s*(5.25-z),k+t],-3.35,3.35,5.72,.86,.26)
 }
 // The great window over the doors, in blue glass.
 const Q=(t,h,z)=>P(t,z,h);
 nfWindow(Q,{w:6.4,foot:6.3,spring:9.6,rise:4.1,lights:7,left:-5.3,right:5.3,top:16.6,glass:[.47,.64,1.0],orders:[[1.0,.72],[.74,.62],[.5,.5],[.26,.38],[0,.26]]});
 // Arches of the ribbed vault meet the end wall.
 const E=(t,h,z)=>P(t,48-z,h);
 nfBar(E,nfArch(10.2,10,10.4,5.2,14).slice(1,-1),.3,.18,.18,nfPale)
}
// The painted vault seen from below: stone fans, red panels with stars, a gold star.
function naveVaultArt(){
 const f=document.createElement('canvas');f.width=f.height=512;const c=f.getContext('2d');
 let seed=733;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 const W=10.5,D=8,px=(x,d)=>[(x/W+.5)*512,(d/D+.5)*512];
 const shape=(pts,fill)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...px(...p)):c.moveTo(...px(...p)));c.closePath();c.fillStyle=fill;c.fill()};
 c.fillStyle='#d8c7a6';c.fillRect(0,0,512,512);
 // Courses of pale and tan stone ring every corner.
 for(const s of [-1,1])for(const t of [-1,1]){
  c.save();c.beginPath();c.rect(s<0?0:256,t<0?0:256,256,256);c.clip();
  for(let k=16;k>0;k--){const r=k*.3;c.beginPath();c.ellipse(...px(s*W/2,t*D/2),r/W*512,r/D*512,0,0,7);c.fillStyle=['#e2d5b9','#cdb58a','#ddceb0','#d9c8a5'][k%4];c.fill()}
  // Red panels between the ribs, each with a beaded gold border.
  for(let k=0;k<6;k++){
   const at=(a,r)=>[s*(W/2-r*Math.sin(a)),t*(D/2-r*Math.cos(a))],e=.045,a0=Math.PI/2*k/6+e,a1=Math.PI/2*(k+1)/6-e;
   const far=a=>Math.min(4.4,W/2/Math.max(.01,Math.sin(a)),D/2/Math.max(.01,Math.cos(a)));
   shape([at(a0,2.55),at(a0,far(a0)),at(a1,far(a1)),at(a1,2.55)],'#d6a745');
   shape([at(a0+.022,2.68),at(a0+.022,far(a0)-.1),at(a1-.022,far(a1)-.1),at(a1-.022,2.68)],k%2?'#b65f3a':'#bf6b41');
   for(let r=2.85;r<far((a0+a1)/2)-.15;r+=.27)for(const q of [.28,.72]){const [x,y]=px(...at(a0+(a1-a0)*(q+(Math.round(r/.27)%2?.0:.0)),r));c.fillStyle='#f0cf7c';c.beginPath();c.arc(x,y,2.1,0,7);c.fill()}
  }
  c.restore()
 }
 const star=(r,k)=>[r*Math.cos(k*Math.PI/8),r*Math.sin(k*Math.PI/8)*.93];
 // Ground of the star, then its diamonds with painted leaves.
 shape(Array.from({length:16},(_,k)=>star(k%2?2.05:2.75,k)),'#c17045');
 for(let k=0;k<8;k++){
  const m=k*2,tip=star(2.35,m),a=star(1.3,m-1),b=star(1.3,m+1);
  shape([[0,0],a,tip,b],'#c9962f');
  const pull=p=>{const q=star(1.22,m);return [q[0]+(p[0]-q[0])*.84,q[1]+(p[1]-q[1])*.84]};
  shape([[0,0],a,tip,b].map(pull),'#ecdca6');
  const ang=m*Math.PI/8;
  for(let j=0;j<5;j++)for(const s of [-1,1]){
   const r=.5+j*.34,w=.17+.1*Math.sin(j*.8),[x,y]=[r*Math.cos(ang)-s*w*Math.sin(ang),(r*Math.sin(ang)+s*w*Math.cos(ang))*.93],p=px(x,y);
   c.fillStyle=j%2?'#c08a2c':'#a9752a';c.beginPath();c.ellipse(p[0],p[1],8,4,ang+s*.8,0,7);c.fill()
  }
  const p0=px(...star(.4,m)),p1=px(...star(2.05,m));c.strokeStyle='#9c6a28';c.lineWidth=2;c.beginPath();c.moveTo(...p0);c.lineTo(...p1);c.stroke();
  // Small green and red darts between the points.
  shape([star(1.5,m+1),star(2.2,m+.35),star(2.2,m+1.65)],'#d6a745');shape([star(1.62,m+1),star(2.1,m+.55),star(2.1,m+1.45)],'#a9553a')
 }
 for(let i=0;i<5200;i++){c.fillStyle=i%2?'#fff3d61c':'#4b331f1c';c.fillRect(rand()*512,rand()*512,1+rand()*4,1+rand()*2)}
 return c.getImageData(0,0,512,512).data
}
// Clear quarries, a painted border and a roundel in every light.
function naveGlassArt(){
 const f=document.createElement('canvas');f.width=f.height=512;const c=f.getContext('2d');
 let seed=389;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 const rect=(x,y,w,h,C)=>{c.fillStyle=C;c.fillRect(x,y,w,h)},disc=(x,y,r,C)=>{c.fillStyle=C;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
 rect(0,0,512,512,'#454a4b');
 for(let i=0;i<4;i++){
  const x=i*128;
  for(let j=0;j<24;j++){
   const y=j*512/24;
   for(let k=0;k<5;k++)rect(x+15+k*19.8,y+1.2,18,19,['#dfe8ea','#d3e0e6','#e9ecdf','#cbdbe3','#e4ebee','#d9e4dc'][Math.floor(rand()*6)]);
   for(const e of [3,116])rect(x+e,y+1.2,9.5,19,['#cfd6b0','#9fb7bd','#d9c58c','#b9cbd0'][(j+i)%4])
  }
  // Iron bars at every fourth course.
  for(let j=0;j<=6;j++)rect(x,j*85.33-1.5,128,3.4,'#2a2d2d');
  for(let j=0;j<2;j++){
   const X=x+64,Y=128+256*j,ink='#30383a';
   disc(X,Y,34,ink);disc(X,Y,30.5,'#d8b45e');disc(X,Y,27,ink);disc(X,Y,25,['#c4d6d8','#dfd9b8'][(i+j)%2]);
   // Simple devices: a book, a tree, a ship and a lamp.
   c.strokeStyle='#55493a';c.fillStyle='#7c6b4d';c.lineWidth=2.4;c.beginPath();
   const kind=(i+j*2)%4;
   if(kind===0){c.moveTo(X-15,Y-8);c.lineTo(X,Y-4);c.lineTo(X+15,Y-8);c.lineTo(X+15,Y+9);c.lineTo(X,Y+13);c.lineTo(X-15,Y+9);c.closePath();c.moveTo(X,Y-4);c.lineTo(X,Y+13);c.stroke()}
   else if(kind===1){c.moveTo(X,Y+16);c.lineTo(X,Y-3);c.stroke();for(const [u,v] of [[0,-10],[-8,-4],[8,-4],[-5,-13],[6,-13]]){c.beginPath();c.arc(X+u,Y+v,5.4,0,7);c.fill()}}
   else if(kind===2){c.moveTo(X-15,Y+7);c.quadraticCurveTo(X,Y+19,X+15,Y+7);c.closePath();c.stroke();c.beginPath();c.moveTo(X,Y+7);c.lineTo(X,Y-17);c.lineTo(X+11,Y+2);c.lineTo(X,Y+2);c.stroke()}
   else{c.arc(X,Y+5,8,0,Math.PI);c.lineTo(X+10,Y+5);c.stroke();c.beginPath();c.moveTo(X,Y+2);c.quadraticCurveTo(X-8,Y-7,X,Y-17);c.quadraticCurveTo(X+8,Y-7,X,Y+2);c.fill()}
  }
  rect(x,0,2.6,512,'#33393a');rect(x+13,0,2,512,'#4b5254');rect(x+114,0,2,512,'#4b5254');rect(x+125.4,0,2.6,512,'#33393a')
 }
 return c.getImageData(0,0,512,512).data
}
