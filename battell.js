// Battell Chapel, Russell Sturgis Jr., 1874-76. Walk in from Old Campus or Elm Street.
// Proportions follow the architect's section drawing, colors the restored interior.
// https://chaplain.yale.edu/battell-chapel
// https://johncanningco.com/yale-university-battell-chapel-restoration/
// https://nhba.yale.edu/building?id=233
// Local axes in metres: d runs east from the west wall to the apse on College
// Street, u runs south from Elm Street to Old Campus. The nave centers on u=-4.2.
let battell=null;
// Elm Street lies about a metre below Old Campus, so the north door has more and steeper steps.
const btTread=.31;
const btMid=-4.2,btEnd=29.4,btSouth=3.5,btNorth=2.3,btArt={dots:98,glass:99,coffer:100,damask:101,stars:102,frieze:103,rose:104,front:105};
function battellVisit(){
 if(battell)visitSpot(battell.at(btSouth,17.4),battell.at(btSouth,4),'Battell Chapel · Walk in through the porch',.06)
}
function battellLocal(x,z){
 const b=battell;if(!b||Math.abs(x-b.X)>58||Math.abs(z-b.Z)>58)return null;
 const X=x-b.X,Z=z-b.Z;return [X*b.c+Z*b.s,Z*b.c-X*b.s]
}
// The plan is a set of rooms that open into each other.
function btInside(d,u){
 if(d>.75&&d<btEnd+.3&&u> -11.75&&u<9.05)return true;
 if(d>18.2&&d<29.1&&u> -15.2&&u<=-11.75)return true;
 if(d>=btEnd+.3&&d<37){const r=Math.hypot(Math.max(0,d-31.2),u-btMid);return r<5.85}
 return false
}
function battellPass(x,z){
 const q=battellLocal(x,z);if(!q)return 0;
 const [d,u]=q;
 // Porch and steps on Old Campus, then the shallow doorway on Elm Street.
 if(Math.abs(d-btSouth)<2.75&&u>=9.05&&u<14.5){
  const r=Math.abs(d-btSouth);
  if(u>12.1)return r<2.5?1:0;
  return r<1.32?1:-1
 }
 if(Math.abs(d-btNorth)<2.2&&u<=-11.75&&u> -13.15-11*btTread){
  const r=Math.abs(d-btNorth);
  if(u< -13.15)return r<1.75?1:0;
  return r<1.12?1:-1
 }
 if(btInside(d,u))return battell.blocks.some(([a,b,l,w])=>Math.abs(a-d)<l*.5+.18&&Math.abs(b-u)<w*.5+.18)?-1:1;
 // Outer walls and solid towers.
 if(d> -2&&d<btEnd+.8&&u> -12.45&&u<9.75)return -1;
 if(d>17.6&&d<29.75&&u> -15.95&&u<=-12.45)return -1;
 if(d>=btEnd&&Math.hypot(Math.max(0,d-31.2),u-btMid)<6.75)return -1;
 return 0
}
function battellLevel(x,z){
 if(battellPass(x,z)<=0)return null;
 const [d,u]=battellLocal(x,z),{Y}=battell;
 const out=u>12.1?u-12.1:u< -13.15?-13.15-u:0;
 if(out>0)return Math.max(Y-.165*Math.ceil(out/(u<0?btTread:.36)),bareGround(x,z));
 if(d>27.2&&Math.abs(u-btMid)<5.5)return Y+.17*clamp(Math.ceil((d-27.2)/.42),0,6);
 return Y
}
// Pointed profile over a width w. k=.5 is a half circle, larger is sharper.
let btSteps=8; // pieces in half an arch, fewer for small windows
function btArch(w,k,n=btSteps){
 const R=w*k,c=-w/2+R,apex=Math.acos(clamp((R-w/2)/R,-1,1)),a=[];
 for(let i=0;i<=n;i++){const t=apex*i/n;a.push([c-R*Math.cos(t),R*Math.sin(t)])}
 return a.concat(a.slice(0,-1).reverse().map(([x,y])=>[-x,y]))
}
const btRise=(w,k)=>{const R=w*k;return Math.sqrt(R*R-(R-w/2)**2)};
// Drawing helpers in a building's own axes: points, boxes, flat frames and shafts.
// lift, when given, moves heights before anything is placed.
function planKit(at,Y,a,lift=h=>h){
 const P=(d,u,h)=>point(at(d,u),Y+lift(h));
 const B=(d,u,h,l,w,v,col,id=13)=>cube(...P(d,u,h),l,w,v,id,col,a);
 // A flat frame from one plan point to another. z leans toward the side of "to".
 function frame(p,q,to){
  const len=Math.hypot(q[0]-p[0],q[1]-p[1]),e=[(q[0]-p[0])/len,(q[1]-p[1])/len];
  let n=[-e[1],e[0]];if((to[0]-p[0])*n[0]+(to[1]-p[1])*n[1]<0)n=[-n[0],-n[1]];
  const light=.9+.1*n[0];
  const pt=(x,h,z=0)=>P(p[0]+e[0]*x+n[0]*z,p[1]+e[1]*x+n[1]*z,h);
  const f={len,pt,light,at:(x,z=0)=>[p[0]+e[0]*x+n[0]*z,p[1]+e[1]*x+n[1]*z]};
  // Texture coordinates run in metres, so patterns pass unbroken over a wall.
  f.poly=(pts,z,id,col,m=1)=>{
   const [mx,my]=m.length?m:[m,m],k=typeof col==='number'?[col,col,col]:col,v=pts.map(([x,h,u,w])=>[pt(x,h,z),u??x/mx,w??-h/my]);
   for(let i=1;i<v.length-1;i++)for(const j of [0,i,i+1])vertex(v[j][0],v[j][1],v[j][2],id,shade(k,light))
  };
  f.rect=(x0,x1,h0,h1,z,id,col,m=1)=>{
   const nx=Math.max(1,Math.ceil((x1-x0)/6));
   for(let i=0;i<nx;i++){const l=x0+(x1-x0)*i/nx,r=x0+(x1-x0)*(i+1)/nx;f.poly([[l,h0],[r,h0],[r,h1],[l,h1]],z,id,col,m)}
  };
  f.box=(x,h,w,v,z,t,col,id=13)=>{
   const l=x-w/2,r=x+w/2,g=z+t;
   f.rect(l,r,h,h+v,g,id,col,4);
   for(const i of [l,r])quad(pt(i,h,z),pt(i,h,g),pt(i,h+v,g),pt(i,h+v,z),id>105&&id<110?id:13,shade(col,.74),t/4,v/4);
   quad(pt(l,h+v,z),pt(r,h+v,z),pt(r,h+v,g),pt(l,h+v,g),13,shade(col,1.08));
   quad(pt(l,h,z),pt(r,h,z),pt(r,h,g),pt(l,h,g),13,shade(col,.55))
  };
  // Arched panel from h0 up to a spring line. Textures stretch over the opening.
  f.arch=(x,h0,w,spring,k,z,id,col,fit)=>{
   const e=btArch(w,k),H=spring+btRise(w,k)-h0;
   for(let i=1;i<e.length;i++){
    const [l,b]=e[i-1],[r,t]=e[i],U=v=>fit?v/w+.5:undefined,V=v=>fit?1-(v-h0)/H:undefined;
    f.poly([[x+l,h0,U(l),V(h0)],[x+r,h0,U(r),V(h0)],[x+r,spring+t,U(r),V(spring+t)],[x+l,spring+b,U(l),V(spring+b)]],z,id,col)
   }
  };
  // Molding around an arch, front face plus the reveal behind it.
  f.ring=(x,w,spring,k,t,z0,z1,col,alt,base=spring)=>{
   const i=btArch(w,k),q=btArch(w+2*t,k);
   for(let j=1;j<i.length;j++){
    const f1=alt&&j%2?alt:col;
    quad(pt(x+i[j-1][0],spring+i[j-1][1],z1),pt(x+i[j][0],spring+i[j][1],z1),pt(x+q[j][0],spring+q[j][1],z1),pt(x+q[j-1][0],spring+q[j-1][1],z1),13,shade(f1,light));
    quad(pt(x+i[j-1][0],spring+i[j-1][1],z0),pt(x+i[j][0],spring+i[j][1],z0),pt(x+i[j][0],spring+i[j][1],z1),pt(x+i[j-1][0],spring+i[j-1][1],z1),13,shade(col,.7));
    quad(pt(x+q[j-1][0],spring+q[j-1][1],z0),pt(x+q[j][0],spring+q[j][1],z0),pt(x+q[j][0],spring+q[j][1],z1),pt(x+q[j-1][0],spring+q[j-1][1],z1),13,shade(col,.82))
   }
   if(base<spring)for(const m of [-1,1])f.box(x+m*(w+t)/2,base,t,spring-base,z0,z1-z0,col)
  };
  // Wall over an arched opening, between x0 and x1.
  f.over=(x0,x1,x,w,spring,k,h0,h1,z,id,col,m=1)=>{
   if(x0<x-w/2)f.rect(x0,x-w/2,h0,h1,z,id,col,m);
   if(x1>x+w/2)f.rect(x+w/2,x1,h0,h1,z,id,col,m);
   const e=btArch(w,k);
   for(let i=1;i<e.length;i++)f.poly([[x+e[i-1][0],spring+e[i-1][1]],[x+e[i][0],spring+e[i][1]],[x+e[i][0],h1],[x+e[i-1][0],h1]],z,id,col,m)
  };
  f.disc=(x,h,r,z,id,col,fit)=>{for(let j=0;j<24;j++){const g=t=>[x+r*Math.cos(t*PI/12),h+r*Math.sin(t*PI/12),fit?.5+.5*Math.cos(t*PI/12):undefined,fit?.5-.5*Math.sin(t*PI/12):undefined];f.poly([[x,h,fit?.5:undefined,fit?.5:undefined],g(j),g(j+1)],z,id,col)}};
  f.hoop=(x,h,r,t,z0,z1,col,alt)=>{for(let j=0;j<24;j++){
   const g=(k,R,z)=>pt(x+R*Math.cos(k*PI/12),h+R*Math.sin(k*PI/12),z);
   quad(g(j,r,z1),g(j+1,r,z1),g(j+1,r+t,z1),g(j,r+t,z1),13,shade(alt&&j%2?alt:col,light));
   quad(g(j,r,z0),g(j+1,r,z0),g(j+1,r,z1),g(j,r,z1),13,shade(col,.7));
   quad(g(j,r+t,z0),g(j+1,r+t,z0),g(j+1,r+t,z1),g(j,r+t,z1),13,shade(col,.8))}};
  return f
 }
 const shaft=(d,u,h,v,r,col,n=8,top=r)=>{for(let j=0;j<n;j++){const g=(k,R,y)=>P(d+R*Math.cos(2*PI*k/n),u+R*Math.sin(2*PI*k/n),y);quad(g(j,r,h),g(j+1,r,h),g(j+1,top,h+v),g(j,top,h+v),13,shade(col,.84+.2*Math.sin(2*PI*j/n+.6)))}};
 return {P,B,frame,shaft}
}
function battellBuild(o){
 if(!o.campus||o.name!=='Battell Chapel'||o.p.length!==17)return false;
 const a=28.5*PI/180,c=Math.cos(a),s=Math.sin(a),[X,Z]=o.p[11];
 const at=(d,u)=>[X+d*c-u*s,Z+d*s+u*c],Y=bareGround(...at(btSouth,14))+.82,blocks=[];
 battell={X,Z,c,s,Y,at,blocks};
 group(...at(15,0));
 const {P,B,frame,shaft}=planKit(at,Y,a);
 battellOutside({P,B,frame,shaft,at,Y}); // The interior is its own mesh and is skipped unless you are close by.
 const room=at(15,-3),part={x:room[0],z:room[1],a:new Strip(),reach:58};batches.set('battell',part);batch=part.a;
 battellInside({P,B,frame,shaft,at,Y,blocks});group(...at(15,0));
 return true
}
function battellOutside({P,B,frame,shaft}){
 const stone=[.83,.64,.585],dark=[.60,.45,.41],buff=[.83,.75,.62],pale=[.92,.86,.74],slate=[.80,.86,.92],lead=[.31,.34,.37],oak=[.31,.17,.095],iron=[.09,.1,.11],copper=[.40,.66,.57];
 const eave=16.3,peak=26.4;
 // Plan outlines, seen from outside. "away" is any point outside that wall.
 const north=frame([-1.7,-12.3],[17.7,-12.3],[5,-30]),gable=frame([17.7,-15.8],[29.6,-15.8],[23,-30]);
 const sideW=frame([17.7,-12.3],[17.7,-15.8],[10,-14]),sideE=frame([29.6,-15.8],[29.6,-10.9],[40,-14]);
 const south=frame([-1.7,9.6],[btEnd,9.6],[5,30]),west=frame([-1.7,-12.3],[-1.7,9.6],[-20,0]),east=frame([btEnd,-10.9],[btEnd,9.6],[60,0]);
 function lancet(f,x,h,w,v,trim=pale){
  const k=.8,spring=h+v-btRise(w,k);
  f.arch(x,h,w,spring,k,.05,44,[.8,.86,.92],true);
  for(const j of [-1,0,1])f.box(x+j*w*.25,h,.05,v-.35-Math.abs(j)*w*.36,.05,.05,lead);
  for(let y=h+.9;y<spring;y+=.95)f.box(x,y,w,.045,.05,.055,lead);
  f.ring(x,w,spring,k,.24,.0,.2,trim,buff,h);f.box(x,h-.26,w+.75,.27,0,.34,trim)
 }
 // Blind arcade of slim buff columns that wraps the lower walls.
 function arcade(f,x0,x1,open=()=>false){
  const n=Math.max(2,Math.round((x1-x0)/1.62)),w=(x1-x0)/n;
  f.box((x0+x1)/2,1.95,x1-x0,.26,0,.42,buff);
  f.box((x0+x1)/2,5.82,x1-x0,.62,0,.34,pale);f.box((x0+x1)/2,6.44,x1-x0,.2,0,.48,buff);
  for(let j=0;j<=n;j++){
   const x=x0+j*w;
   f.box(x,2.21,.34,.2,0,.4,buff);f.box(x,2.41,.17,2.05,.08,.2,pale);f.box(x,4.46,.38,.26,0,.4,pale);
   if(j===n)break;
   const m=x+w/2;f.ring(m,w-.26,4.72,.56,.14,0,.3,pale,buff);
   if(open(m))f.arch(m,2.3,w*.52,4.1,.7,.03,44,[.72,.78,.84],true)
  }
  // Fill between the arch heads and the string course.
  for(let j=0;j<n;j++)f.over(x0+j*w,x0+(j+1)*w,x0+(j+.5)*w,w-.02,4.72,.56,4.72,5.84,.26,13,pale)
 }
 function cornice(f,x0,x1,h=eave){
  f.box((x0+x1)/2,h-.94,x1-x0,.2,0,.2,buff);
  for(let x=x0+.24;x<x1;x+=.46)f.box(x,h-.72,.22,.3,0,.3,buff);
  f.box((x0+x1)/2,h-.42,x1-x0,.44,0,.42,pale)
 }
 function wall(f,x0,x1,h1=eave,h0=-2.2){
  f.rect(x0,x1,h0,1.95,.06,106,dark,3.6);f.rect(x0,x1,1.95,h1,0,106,stone,3.6)
 }
 function buttress(f,x,h,w=.95,d=.72){
  f.box(x,-2,w+.3,3.9,0,d+.25,dark,106);f.box(x,1.9,w,h-1.9,0,d,stone,106);
  f.box(x,1.9,w+.22,.24,0,d+.18,buff);f.box(x,6.4,w+.12,.24,0,d+.1,buff);f.box(x,h-.2,w+.24,.3,0,d+.18,pale);
  // Steep gabled cap.
  const q=[f.pt(x-w/2-.1,h+.1,-.3),f.pt(x+w/2+.1,h+.1,-.3),f.pt(x+w/2+.1,h+.1,d+.1),f.pt(x-w/2-.1,h+.1,d+.1)],r=f.pt(x,h+1.7,d*.35);
  for(let j=0;j<4;j++)quad(q[j],q[(j+1)%4],r,r,13,shade(buff,[.7,.85,1,.8][j]))
 }
 // Elm Street: nave bays over the arcade, with a gabled doorway at the west end.
 wall(north,0,2.55);north.rect(2.55,5.45,3.9,eave,0,106,stone,3.6);wall(north,5.45,19.4);
 arcade(north,6.2,19.4,()=>true);cornice(north,0,19.4);
 for(let j=0;j<4;j++)lancet(north,7.75+3.12*j,7.6,1.42,6.5);
 lancet(north,4,9.1,1.1,4.6);
 // Transept: rose window, square slits and a small pair high in the gable.
 for(const [f,l] of [[sideW,3.5],[sideE,4.9]]){wall(f,0,l);cornice(f,0,l);f.box(l/2,5.82,l,.62,0,.34,pale)}
 lancet(sideE,2.3,7.4,1.05,5);
 wall(gable,0,11.9);arcade(gable,.95,10.95,x=>x>3&&x<8.8);cornice(gable,0,11.9);
 gable.poly([[0,eave],[11.9,eave],[5.95,peak-.9]],0,106,stone,3.6);
 gable.disc(5.95,11,1.72,.05,btArt.rose,[.52,.6,.7],true);gable.hoop(5.95,11,1.72,.5,0,.26,pale,buff);gable.hoop(5.95,11,2.22,.16,0,.36,buff);
 for(const x of [2.3,9.6]){gable.rect(x-.3,x+.3,9.1,12.7,.06,44,[.6,.68,.76],2);for(const m of [-1,1])gable.box(x+m*.42,8.95,.24,3.9,0,.2,pale);for(const y of [8.9,10.1,11.3,12.7])gable.box(x,y,1.05,.22,0,.21,pale)}
 for(const x of [5.42,6.48]){gable.arch(x,18.6,.62,20.8,.8,.05,44,[.6,.68,.76],true);gable.ring(x,.62,20.8,.8,.16,0,.18,pale,buff,18.6)}
 gable.disc(5.95,22.7,.36,.05,13,iron);gable.hoop(5.95,22.7,.36,.17,0,.2,pale);
 for(const x of [.45,11.45])buttress(gable,x,18.3,1.1,.8);
 // Raking coping along the gable.
 for(const m of [-1,1]){
  const p=t=>[5.95+m*(6.25-6.25*t),eave-.2+(peak-.75-eave+.2)*t];
  const [x0,h0]=p(0),[x1,h1]=p(1);
  quad(gable.pt(x0,h0,.3),gable.pt(x1,h1,.3),gable.pt(x1,h1+.42,.3),gable.pt(x0,h0+.42,.3),13,pale);
  quad(gable.pt(x0,h0+.42,.3),gable.pt(x1,h1+.42,.3),gable.pt(x1,h1+.42,-.4),gable.pt(x0,h0+.42,-.4),13,buff)
 }
 // Five-sided apse on College Street.
 const R=6.62,V=[-90,-54,-18,18,54,90].map(t=>[31.2+R*Math.cos(t*PI/180),btMid+R*Math.sin(t*PI/180)]);
 const plan=[[btEnd,btMid-R],...V,[btEnd,btMid+R]];
 plan.slice(1).forEach((q,i)=>{
  const p=plan[i],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],f=frame(p,q,[m[0]*2-31.2+(i===0||i===6?0:.01),m[1]*2-btMid]),l=f.len;
  wall(f,0,l);cornice(f,-.1,l+.1);
  if(l>3){arcade(f,.12,l-.12);lancet(f,l/2,7.1,1.5,6.7)}else f.box(l/2,5.82,l,.62,0,.34,pale);
  // Corner shafts and a faceted slate roof with a copper cross.
  const tip=P(30.9,btMid,24.6),e=f.pt(-.2,eave,.42),g=f.pt(l+.2,eave,.42);
  quad(e,g,tip,tip,109,slate,l/5,2)
 });
 shaft(30.9,btMid,24.4,1.1,.12,copper,6,.06);B(30.9,btMid,25.4,.07,.07,1.35,copper);B(30.9,btMid,26.05,.08,.86,.09,copper);
 for(const m of [-1,1])B(30.9,btMid+m*.43,25.96,.1,.1,.27,copper);
 // Gable wall over the chancel and the old campus side of the east end.
 east.poly([[-1.4,eave],[14.8,eave],[6.7,peak]],0,106,stone,3.6);
 east.rect(13.3,20.5,-2.2,9.9,0,106,stone,3.6);east.poly([[13.3,9.9],[20.5,9.9],[14.8,14.2],[13.3,14.2]],0,106,stone,3.6);
 // Old Campus side: low aisle of 1893 under a lean-to roof, with the porch.
 const aisle=9.9,D=btSouth+1.7;
 wall(south,0,D-1.6,aisle);south.rect(D-1.6,D+1.6,3.7,aisle,0,106,stone,3.6);wall(south,D+1.6,south.len,aisle);
 cornice(south,0,south.len,aisle);
 south.box(south.len/2,4.55,south.len,.3,0,.26,buff);
 for(let j=0;j<4;j++){
  const x=9.6+j*3.35;
  lancet(south,x,5.35,1.35,3.3);
  south.arch(x,1.9,1.2,3.4,.7,.04,44,[.72,.78,.84],true);south.ring(x,1.2,3.4,.7,.2,0,.18,pale,buff,1.9)
 }
 for(let j=0;j<4;j++)buttress(south,7.9+j*3.35,8.2,.72,.6);
 lancet(south,D,6.7,1.2,2.1);
 // Slates: nave ridge, transept ridge and the lean-to.
 const slope=(p,q,r,t,n)=>quad(p,q,r,t,109,slate,n,2);
 for(let j=0;j<4;j++){
  const x=-2+j*7.95,z=x+7.95;
  slope(P(x,-12.75,eave-.1),P(z,-12.75,eave-.1),P(z,btMid,peak),P(x,btMid,peak),1.7);
  slope(P(x,4.35,eave-.1),P(z,4.35,eave-.1),P(z,btMid,peak),P(x,btMid,peak),1.7);
  slope(P(x,10.05,aisle),P(z,10.05,aisle),P(z,4.2,14.2),P(x,4.2,14.2),1.7)
 }
 for(const m of [-1,1])slope(P(23.65+m*6.4,-16.1,eave-.25),P(23.65+m*6.4,-6,eave-.25),P(23.65,btMid,peak-.5),P(23.65,-16.1,peak-.5),2.2);
 B(14,btMid,peak-.08,31.7,.3,.22,lead);B(23.65,-10.2,peak-.58,.3,11.9,.22,lead);
 frame([-1.7,4.3],[btEnd,4.3],[5,20]).rect(0,31.1,13.8,eave,0,106,stone,3.6);
 // West end, mostly hidden behind Durfee Hall, with its paired lancets.
 west.rect(0,21.9,-2.2,9.9,0,106,stone,3.6);west.rect(0,16.2,9.9,eave,0,106,stone,3.6);west.poly([[0,eave],[16.2,eave],[8.1,peak]],0,106,stone,3.6);
 west.poly([[16.2,9.9],[21.9,9.9],[16.2,14.2]],0,106,stone,3.6);
 for(const x of [7.2,9])lancet(west,x,9.6,1.35,4.4);
 // Twin stair towers with open stone lanterns under ribbed spires.
 for(const [d,u,h] of [[-1.55,-11.85,19.2],[-1.75,8.3,14.2]]){
  B(d,u,-2.2,3.3,3.3,h+2.2,stone,106);
  for(const y of [1.95,6.4,h-4.6,h-.4])B(d,u,y,3.56,3.56,.34,pale);
  for(let y=3.2;y<h-3;y+=3.9)for(const [f,x] of [[frame([d-1.65,u+Math.sign(u)*1.65],[d+1.65,u+Math.sign(u)*1.65],[d,u*4]),1.65]]){f.rect(x-.17,x+.17,y,y+1.7,.04,13,iron);for(const m of [-1,1])f.box(x+m*.27,y-.1,.2,1.95,0,.14,pale)}
  const n=8,g=(k,r,y)=>P(d+r*Math.cos((k+.5)*PI/4),u+r*Math.sin((k+.5)*PI/4),y);
  for(let k=0;k<n;k++){
   quad(g(k,1.62,h),g(k+1,1.62,h),g(k+1,1.5,h+1.1),g(k,1.5,h+1.1),13,shade(pale,.8+.2*Math.sin(k)));
   quad(g(k,1.0,h+1),g(k+1,1.0,h+1),g(k+1,1.0,h+3.9),g(k,1.0,h+3.9),13,iron);
   const [x,y,z]=g(k,1.36,h+1.1);cube(x,y,z,.36,.36,2.7,13,pale,28.5*PI/180);
   quad(g(k,1.55,h+3.8),g(k+1,1.55,h+3.8),g(k+1,1.55,h+4.3),g(k,1.55,h+4.3),13,shade(buff,.85+.15*Math.sin(k)));
   quad(g(k,1.55,h+4.3),g(k+1,1.55,h+4.3),g(k+1,.12,h+9.6),g(k,.12,h+9.6),13,shade(stone,.62+.13*Math.sin(k*1.7)));
   for(const t of [.22,.47,.7]){const r=v=>1.6-1.43*v;quad(g(k,r(t),h+4.3+5.3*t),g(k+1,r(t),h+4.3+5.3*t),g(k+1,r(t+.045),h+4.3+5.3*(t+.045)),g(k,r(t+.045),h+4.3+5.3*(t+.045)),13,pale)}
  }
  shaft(d,u,h+9.4,.9,.2,pale,6,.05)
 }
 // Square southeast tower with its low pyramid roof.
 B(31,7.8,-2,3.2,3.2,15.6,stone,106);for(const y of [1.95,6.4,13.2])B(31,7.8,y,3.5,3.5,.4,pale);
 {const e=[[-1.8,-1.8],[1.8,-1.8],[1.8,1.8],[-1.8,1.8]],t=P(31,7.8,18.9);e.forEach((p,i)=>{const q=e[(i+1)%4];quad(P(31+p[0],7.8+p[1],13.6),P(31+q[0],7.8+q[1],13.6),t,t,109,slate,1,1.4)})}
 // Entrances. Each has a pointed arch on slim columns under a steep gable.
 function door(d,u0,u1,w,spring,wide,h){
  const m=Math.sign(u1),f=frame([d-wide,u1],[d+wide,u1],[d,u1*3]),x=wide,k=.72,top=h+wide*1.32;
  f.over(0,2*wide,x,2*w,spring,k,-1.6,h,0,106,stone,3.6);
  f.poly([[0,h],[2*wide,h],[x,top]],0,106,stone,3.6);
  for(const j of [-1,1]){
   const e=frame([d+j*wide,u0],[d+j*wide,u1],[d+j*20,u1]);e.rect(0,e.len,-1.6,h,0,106,stone,3.6);
   // Jambs lining the passage.
   quad(P(d+j*w,u0-m*.7,0),P(d+j*w,u1,0),P(d+j*w,u1,spring),P(d+j*w,u0-m*.7,spring),13,shade(buff,j<0?.8:.94));
   slope(P(d+j*(wide+.3),u0-m*.1,h-.3),P(d+j*(wide+.3),u1+m*.3,h-.3),P(d,u1+m*.3,top+.1),P(d,u0-m*.1,top+.1),1);
   f.box(x+j*(w+.2),0,.17,spring-.3,.02,.24,pale);f.box(x+j*(w+.2),spring-.3,.42,.3,0,.36,pale);f.box(x+j*(w+.2),-.02,.4,.22,0,.34,buff);
   const p=f.pt(x+j*(wide+.32),h-.3,.31),q=f.pt(x,top+.1,.31),r=f.pt(x,top+.46,.31),t=f.pt(x+j*(wide+.32),h+.06,.31);
   quad(p,q,r,t,13,pale);
   // Oak leaves folded open against the jambs, with iron straps.
   const y0=u0-m*.75;
   B(d+j*(w-.08),y0+m*.55,0,.1,1.05,spring-.05,oak);
   for(const y of [.5,1.5,2.4])B(d+j*(w-.145),y0+m*.55,y,.03,.95,.07,iron)
  }
  f.ring(x,2*w,spring,k,.26,-.35,.16,pale,buff);f.ring(x,2*w+.52,spring,k,.16,-.1,.27,buff);
  const e=btArch(2*w,k,6);
  for(let i=1;i<e.length;i++)quad(P(d+e[i-1][0],u1,spring+e[i-1][1]),P(d+e[i][0],u1,spring+e[i][1]),P(d+e[i][0],u0-m*.7,spring+e[i][1]),P(d+e[i-1][0],u0-m*.7,spring+e[i-1][1]),13,shade(buff,.62));
  f.disc(x,h+.62,.34,.04,13,shade(stone,.6));f.hoop(x,h+.62,.34,.14,0,.17,pale);
  B(d,(u0+u1)/2-m*.35,-1.6,2*w,Math.abs(u1-u0)+.8,1.602,[.58,.55,.5]);
  // Lantern under the arch, lit after dark.
  B(d,(u0+u1)/2,spring+.35,.24,.24,.4,[1.7,1.35,.8]);
  // Steps in the same places the walking surface uses.
  for(let i=0;i<(m<0?11:8);i++){const t=m<0?btTread:.36,v=u1+m*t*(i+.5);B(d,v,-.165*(i+1)-1,wide*2-.1,t+.01,1.004,shade([.66,.6,.53],i%2?1:.94))}
  for(const j of [-1,1]){B(d+j*(wide-.08),u1+m*1.1,-1.6,.34,2.2,1.75,buff);B(d+j*(wide-.08),u1+m*1.1,.95,.05,2.1,.05,iron);for(const v of [.15,1.1,2])B(d+j*(wide-.08),u1+m*v,.1,.045,.045,.88,iron)}
 }
 door(btSouth,9.6,12.1,1.5,2.75,2.45,4.75);door(btNorth,-12.3,-13.15,1.28,2.6,1.85,4.35)
}
