// How each college frames its gate. Branford's banded oak leaves, Saybrook's lattice and
// the limestone and brick arches of Franklin and Murray follow published photographs.
// Morse has no portal at all: its walk passes between low rubble walls. The remaining
// moldings follow each college's own style and are interpretive.
const gatePlan={
 0:['collegiate','fan'],1:['tudor','bars'],2:['tudor','bars'],3:['gothic','bars','banded'],4:['georgian','fan'],
 5:['plain',''],6:['gothic','bars'],7:['gothic','fan'],8:['open',''],9:['collegiate','fan','iron',true],10:['pediment','fan'],
 11:['gothic','bars','lattice'],12:['georgian','fan'],13:['pediment','fan'],14:['tudor','bars']
};
const portalKind=g=>g.portal||gatePlan[g.index][0],portalDoor=g=>g.inner?'iron':gatePlan[g.index][2]||'iron';
function portalWall(g,side){
 const name=collegePlan[g.index][0],key=rescoKeys[name],o=buildings.find(b=>b.campus&&b.name===name);
 if(key){const p=rescoFrame(key).local(g.pos(side>0?g.lo:g.hi));return rescoWalls[rescoSkin(key,...p,side<0)]}
 if(!o?.fabric)return [15,white];
 const skin=collegeMaterial(o,o.p,1)||25;
 return skin===26?[17,white]:collegeStone(skin,o)
}
// g is the gate and side is 1 at the street end, -1 at the court end. top(q) is the arch.
function drawPortal(g,side,h,spring,top){
 const {w,lo,hi,edge,pos}=g,t=side===1?lo:hi,kind=portalKind(g),[mat,tint,size=4]=portalWall(g,side);
 // Follow the wall itself, which seldom stands square to the walk.
 const at=s=>t+clamp(edge(t,s)-t,-1.4,1.4),k=clamp((at(w)-at(-w))/(2*w),-.5,.5),mid=(at(w)+at(-w))/2,base=ground(...pos(mid));
 const F=(x,y,z=0)=>{const s=side*x,p=pos(mid+k*s-side*(z+.08),s);return [p[0],base+y,p[1]]};
 const X=w+.12,Y=h+.02,N=20;
 const buff=[.79,.72,.6],lime=[.87,.84,.76],white2=[.95,.94,.89],trim=kind==='collegiate'?lime:kind==='georgian'||kind==='pediment'?white2:buff;
 function block(x,y,a,b,z,d,col=trim,m=13){
  const l=x-a/2,r=x+a/2,e=y+b,n=z+d,S=(p,q,u,v,c)=>quad(p,q,u,v,m,shade(col,c),m===13?1:a/4,m===13?1:b/4);
  S(F(l,y,n),F(r,y,n),F(r,e,n),F(l,e,n),1);S(F(l,y,z),F(l,y,n),F(l,e,n),F(l,e,z),.74);S(F(r,y,n),F(r,y,z),F(r,e,z),F(r,e,n),.86);
  S(F(l,e,n),F(r,e,n),F(r,e,z),F(l,e,z),1.14);S(F(l,y,z),F(r,y,z),F(r,y,n),F(l,y,n),.58)
 }
 // The college's own wall closes the opening around the arch, with level courses.
 const tri=(...ps)=>{for(const [x,y] of ps)vertex(F(x,y),x/size+20,y/size+20,mat,tint)},rect=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
 for(const s of [-1,1])rect([s*w,-1],[s*X,-1],[s*X,Y],[s*w,Y]);
 for(let j=0;j<N;j++){const a=2*j/N-1,b=a+2/N;rect([a*w,top(a)],[b*w,top(b)],[b*w,Y],[a*w,Y])}
 if(kind==='plain')return {F,block};
 const curve=(q,o)=>[q*(w+o),top(q)+o*(1-Math.abs(q))**.5];
 // One molding: across the arch and down both jambs, between two offsets from the opening.
 function order(o,e,z,col=trim,foot=0){
  for(let j=0;j<N;j++){
   const a=2*j/N-1,b=a+2/N,A=curve(a,o),B=curve(b,o),C=curve(b,e),D=curve(a,e),c=shade(col,.93+.09*((j*7)%3)/2);
   quad(F(...A,z),F(...B,z),F(...C,z),F(...D,z),13,c);
   quad(F(...A,0),F(...B,0),F(...B,z),F(...A,z),13,shade(col,.6));quad(F(...D,0),F(...C,0),F(...C,z),F(...D,z),13,shade(col,1.12))
  }
  for(const s of [-1,1]){
   const a=s*(w+o),b=s*(w+e);
   quad(F(a,foot,z),F(b,foot,z),F(b,spring,z),F(a,spring,z),13,col);
   quad(F(a,foot,0),F(a,foot,z),F(a,spring,z),F(a,spring,0),13,shade(col,.66));quad(F(b,foot,0),F(b,foot,z),F(b,spring,z),F(b,spring,0),13,shade(col,.8))
  }
 }
 // Long and short stones up the jambs.
 const quoins=(from,short,long,z,col=trim)=>{const n=Math.round(spring/.46),v=spring/n;for(const s of [-1,1])for(let i=0;i<n;i++){const l=i%2?short:long;block(s*(w+from+l/2),i*v+.008,l,v-.016,0,z,shade(col,.94+.08*((i*5+(s>0?2:0))%4)/3))}};
 const lantern=(x,y,col=[1.5,1.2,.65])=>{const lit=F(x,y+.15,.7);wallLamps.push({x:lit[0],y:lit[1],z:lit[2]});const iron=[.08,.09,.09];block(x,y+.52,.06,.07,0,.42,iron);block(x,y-.1,.2,.52,.24,.2,col);block(x,y+.42,.3,.06,.19,.3,iron);block(x,y-.15,.26,.05,.21,.26,iron);for(const a of [-.1,.1])for(const b of [.23,.42])block(x+a,y-.1,.025,.52,b,.025,iron)};
 if(kind==='gothic'){
  quoins(.42,.2,.42,.035,shade(trim,.97));
  order(.3,.46,.16);order(.15,.3,.1,shade(trim,.93));order(0,.15,.05,shade(trim,1.03));
  for(const s of [-1,1]){block(s*(w+.4),spring-.2,.3,.26,.02,.22,shade(trim,1.06));block(s*(w+.26),-.6,.62,1,0,.24,shade(trim,.9));block(s*(w+.26),.4,.56,.08,0,.2,trim)}
  // Leaf carving in the crown of the hood.
  for(const [x,y,a] of [[0,.42,.2],[-.13,.46,.11],[.13,.46,.11],[0,.62,.12]])block(x,top(0)+y,a,a,.05,.16,shade(trim,1.08))
 }else if(kind==='tudor'){
  order(.16,.34,.11);order(0,.16,.05,shade(trim,.94));
  quoins(.34,.26,.5,.035,shade(trim,.96));
  const R=w+.72,H=h+.12;block(0,H,2*R+.16,.15,0,.24);block(0,H-.05,2*R,.07,0,.15,shade(trim,.85));
  for(const s of [-1,1]){
   block(s*R,H-1,.15,1.02,0,.2);block(s*(R-.05),H-1.1,.28,.13,0,.24,shade(trim,1.07));block(s*(w+.26),-.6,.64,.95,0,.2,shade(trim,.9));
   // A blank shield in each spandrel.
   const x=s*(w-.02),y=h-.75;for(const [z,r,c] of [[.05,.3,.86],[.075,.24,1.1]])for(const u of [-1,1])quad(F(x,y+r,z),F(x+u*r*.85,y+r,z),F(x+u*r*.85,y-.1*r,z),F(x,y-r*1.15,z),13,shade(trim,c))
  }
 }else if(kind==='collegiate'){
  const deep=gatePlan[g.index][3];
  quoins(deep?.46:.54,.2,.42,.06);
  order(.12,deep?.46:.56,.09);order(0,.12,.045,shade(trim,.88));if(deep)order(.46,.56,.15,shade(trim,1.03));
  // Joints between the arch stones.
  const dark=shade(trim,.62),O=deep?.46:.56;for(let j=1;j<14;j++){const q=2*j/14-1,A=curve(q,.13),B=curve(q,O-.01);quad(F(A[0]-.009,A[1],.094),F(A[0]+.009,A[1],.094),F(B[0]+.009,B[1],.094),F(B[0]-.009,B[1],.094),13,dark)}
  for(let i=1;i<6;i++)for(const s of [-1,1])block(s*(w+(.12+O)/2),spring*i/6,O-.12,.018,.09,.004,dark);
  block(0,top(0)+.06,.32,O-.06,.05,.1,shade(trim,1.05));
  for(const s of [-1,1]){block(s*(w+.44),-.6,.9,1.05,0,.15,shade(trim,.92));block(s*(w+.44),.45,.94,.09,0,.19)}
 }else{
  // Georgian: a painted architrave, imposts and a keystone.
  order(.09,.27,.1);order(0,.09,.05,shade(trim,.93));
  for(const s of [-1,1]){block(s*(w+.15),spring-.12,.42,.2,0,.19);block(s*(w+.15),-.5,.44,.78,0,.17,shade(trim,.9))}
  const y=top(0)-.05;for(const u of [-1,1])quad(F(0,y,.2),F(u*.13,y,.2),F(u*.21,y+.6,.2),F(0,y+.6,.2),13,shade(trim,u<0?.98:1.05));
  for(const u of [-1,1])quad(F(u*.13,y,0),F(u*.13,y,.2),F(u*.21,y+.6,.2),F(u*.21,y+.6,0),13,shade(trim,.72));
  if(kind==='pediment'&&!g.inner&&!g.rear){
   const R=w+.62;
   for(const s of [-1,1]){block(s*R,0,.4,h-.05,0,.16);block(s*R,-.5,.54,.85,0,.24,shade(trim,.93));block(s*R,h-.26,.52,.2,0,.24);for(const v of [-.1,0,.1])block(s*R+v,.5,.025,h-1,.16,.004,shade(trim,.72))}
   block(0,h-.05,2*R+.5,.34,0,.2);block(0,h+.29,2*R+.8,.14,0,.38);
   for(let x=-R-.2;x<=R+.21;x+=.26)block(x,h+.19,.12,.1,.2,.12,shade(trim,.9));
   const e=R+.4,A=[-e,h+.43],B=[e,h+.43],C=[0,h+1.55];
   quad(F(...A,.1),F(...B,.1),F(...C,.1),F(...C,.1),13,shade(trim,.9));
   for(const [p,q] of [[A,C],[C,B]]){const d=.15;quad(F(...p,.38),F(...q,.38),F(q[0],q[1]+d,.38),F(p[0],p[1]+d,.38),13,trim);quad(F(p[0],p[1]+d,0),F(q[0],q[1]+d,0),F(q[0],q[1]+d,.38),F(p[0],p[1]+d,.38),13,shade(trim,1.12));quad(F(...p,.1),F(...q,.1),F(...q,.38),F(...p,.38),13,shade(trim,.6))}
  }
 }
 lantern(-w-.62,2.35);lantern(w+.62,2.35);
 return {F,block}
}
// Fixed ironwork above the leaves, from the crossbar up into the arch.
function portalHead(g,top){
 const kind=g.grille||gatePlan[g.index][1];if(!kind||g.colonnade||g.free)return;
 const iron=[.077,.096,.111],{w,lo,pos}=g,t=lo+.26,base=ground(...pos(t)),bar=2.74,c=[g.dx,g.dz];
 const P=(s,y,n=0)=>{const p=pos(t+n,s);return [p[0],base+y,p[1]]};
 const line=(a,b,r=.022)=>{
  const [x,y]=a,[u,v]=b,l=Math.hypot(u-x,v-y)||1,p=-(v-y)/l*r,q=(u-x)/l*r;
  for(const n of [-.02,.02])quad(P(x-p,y-q,n),P(u-p,v-q,n),P(u+p,v+q,n),P(x+p,y+q,n),13,shade(iron,n<0?1.2:.9))
 };
 line([-w+.05,bar],[w-.05,bar],.045);
 if(kind==='bars'){
  const n=14;for(let i=1;i<n;i++){const s=-w+2*w*i/n,y=top(s/w)-.03;if(y>bar+.1){line([s,bar],[s,y]);if(i%2)line([s-.06,bar+.42],[s+.06,bar+.42],.03)}}
  line([-w+.1,bar+.24],[w-.1,bar+.24],.018)
 }else{
  // A sunburst with two rings and small scrolls between the rays.
  const lim=a=>{let r=0;for(;r<4&&bar+r*Math.sin(a)<top(Math.min(1,Math.abs(r*Math.cos(a))/w))-.03&&Math.abs(r*Math.cos(a))<w-.03;)r+=.05;return r};
  const at=(r,a)=>[r*Math.cos(a),bar+r*Math.sin(a)];
  for(let i=1;i<10;i++){const a=i*PI/10;line(at(.3,a),at(lim(a),a),.018)}
  for(const r of [.3,.95])for(let i=0;i<20;i++){const a=i*PI/20,b=(i+1)*PI/20;if(lim(a)>r-.06&&lim(b)>r-.06)line(at(r,a),at(r,b),.02)}
  for(let i=0;i<10;i++){const m=(i+.5)*PI/10;if(lim(m)<1.2)continue;for(let k=0;k<8;k++){const q=j=>{const e=j*PI/4,[x,y]=at(1.16,m);return [x+.13*Math.cos(e),y+.13*Math.sin(e)]};line(q(k),q(k+1),.014)}}
 }
}
// Morse and the open end of the Morse and Stiles walk: low rubble walls, no gate.
function openPortal(g){
 const {w,lo,hi,pos}=g,m=(lo+hi)/2,base=ground(...pos(m)),half=(hi-lo)/2+.75,a=Math.atan2(g.dz,g.dx),rubble=[.86,.8,.68];
 group(...g.front);
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const t=m-half+(i+.5)*half/2,p=pos(t,s*(w+.42)),H=1.28-.1*i;
  cube(p[0],base-.6,p[1],half/2+.01,.62-.04*(i%2),.6+H,15,shade(rubble,.94+.05*(i%3)),a);cube(p[0],base+H,p[1],half/2+.03,.74,.09,13,[.72,.7,.64],a)
 }
 const f=landmarkFace(pos(lo-.75,-w),pos(lo-.75,w),base),B=(x,y,l,h,z,d,c=[.72,.7,.64],t=13)=>f.block(x+w,y,l,h,z,d,c,t);
 gateTablet((x,y,z)=>f.pt(x+w,y,z),B,w+.42,.78,.06,g.index,.26)
}
