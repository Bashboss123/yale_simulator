// Selin Courtyard, first called the Librarian's Courtyard, inside Sterling Library.
// The walks, the pool in the middle and the beds along the walls follow the 1930
// plan. Brickwork, windows, the arcade, the raised fountain and the wide flagstones
// follow the photograph on the same page. Beatrix Farrand drew the planting:
// https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/librariancourtyard
// The two English elms of the plan are gone today. The small trees that stand here
// now and the height of the walls above the second floor are estimates.
const smlCourt={u0:11.5,u1:37.2,d0:5.96,d1:34.7,u:24.35,d:20.35,bed:1.35,walk:1.45};
// The two arches into the courtyard: from the corridor, and the wide one from the aisle beside
// the nave. Glazed leaves close each below the height where its arch springs, and leaded glass
// in an oak frame fills the pointed head above them.
const courtSpring=2.452;
const courtDoors=()=>smlGaps.filter(g=>g.j===12&&(g.i===10||g.i===11)).map(g=>{
 const w=g.r-g.l,rise=Math.min(1.25,w*.42);return {id:g.i===10?'Selin Courtyard':'Selin Courtyard aisle',m:(g.l+g.r)/2,line:g.line,vertical:g.vertical,half:w/2-.06,rise,spring:3.25-rise}
});
function courtDoorHead(P){
 const wood=[.25,.135,.075];
 for(const {m,line,vertical,half:a,rise,spring:S} of courtDoors()){
  const arch=crossArch(m,a,.04,S,rise,16).filter(p=>p[1]>=S-.001),Q=(t,y,z)=>vertical?P(line+z,t,y):P(t,line+z,y),bars=a>1.2?[-.6,-.3,0,.3,.6]:[-.3,.3],tall=x=>S+rise*.9*crossPoint(x);
  for(const s of [-1,1]){
   for(let k=1;k<arch.length;k++){
    const [p,q]=[arch[k-1],arch[k]],o=([t,y])=>[m+(t-m)*.9,S+(y-S)*.9];
    quad(Q(p[0],S,.012*s),Q(q[0],S,.012*s),Q(q[0],q[1],.012*s),Q(p[0],p[1],.012*s),18,[.62,.66,.62],.5,.5);
    quad(Q(...o(p),.045*s),Q(...o(q),.045*s),Q(...q,.045*s),Q(...p,.045*s),13,shade(wood,1.15))
   }
   for(const t of bars){const top=a>1.2?tall(t):S+.66;quad(Q(m+a*t-.02,S,.04*s),Q(m+a*t+.02,S,.04*s),Q(m+a*t+.02,top,.04*s),Q(m+a*t-.02,top,.04*s),13,wood)}
  }
  crossPrism((t,h,e)=>Q(m+t,h,e),[[-a,S-.03],[a,S-.03],[a,S+.07],[-a,S+.07]],-.07,.07,shade(wood,1.1))
 }
}
// Irregular flagstones from p to q in one or two stones across.
function courtFlags(P,p,q,w,seed,sunk=0){
 const L=dist(p,q),e=[(q[0]-p[0])/L,(q[1]-p[1])/L],n=[-e[1],e[0]],r=k=>{const v=Math.sin(seed*31.7+k*78.233)*43758.5;return v-Math.floor(v)};
 const at=(s,t,h)=>P(p[0]+e[0]*s+n[0]*t,p[1]+e[1]*s+n[1]*t,h-sunk);
 quad(at(0,-w/2,.045),at(L,-w/2,.045),at(L,w/2,.045),at(0,w/2,.045),13,[.30,.31,.25]);
 for(let s=0,k=0;s<L-.05;k+=9){
  const l=Math.min(L-s,L-s<1.1?L-s:.62+.75*r(k)),cut=w<.9||r(k+1)<.3?[-1,1]:[-1,-.3+.7*r(k+2),1];
  for(let j=1;j<cut.length;j++){
   const a=cut[j-1]*w/2+.02,b=cut[j]*w/2-.02,c=[[s+.02,a],[s+l-.02,a],[s+l-.02,b],[s+.02,b]].map(([x,y],i)=>at(x-.03*r(k+j*7+i),y+(r(k+j*5+i)-.5)*.05,.065)),g=.86+.26*r(k+j*3);
   quad(...c,13,shade([[.57,.575,.53],[.52,.545,.525],[.61,.59,.52]][Math.floor(3*r(k+j))],g))
  }
  s+=l
 }
}
// The map draws the paths here a little off from the walls of the game. Walkers and
// the painted ground follow the flagstones instead.
function courtPaths(){
 for(let i=lines.length-1;i>=0;i--){
  const l=lines[i];if(l.w<5&&(l.court||l.p.every(p=>{const q=smlXY(...p);return q&&q[0]>10&&q[0]<40&&q[1]>4&&q[1]<36})))lines.splice(i,1)
 }
 const {u0,u1,d0,d1,u:U,d:D,bed,walk}=smlCourt,g=bed+walk/2,a=u0+g,b=u1-g,c=d0+g,d=d1-g,ring=[];
 for(let k=0;k<=12;k++)ring.push([U+2.4*Math.cos(k*PI/6),D+2.4*Math.sin(k*PI/6)]);
 const add=p=>lines.push({p:p.map(q=>naveXY(...q)),w:.8,campus:true,court:true});
 add([[a,c],[b,c],[b,d],[a,d],[a,c]]);add(ring);add([[u0-.3,8.35],[a,8.35]]);add([[16,d1+.3],[16,d]]);
 const h=walk/2;for(const [x,y] of [[a+h,c+h],[b-h,c+h],[b-h,d-h],[a+h,d-h]]){const l=Math.hypot(x-U,y-D);add([[x,y],[U+(x-U)*2.4/l,D+(y-D)*2.4/l]])}
}
// Teak garden bench. The sitter faces along the plan direction f.
function courtBench(B,u,d,f){
 const wood=[.50,.41,.30],put=(s,t,h,w,l,v)=>f[0]?B(u+f[0]*t,d+s,h,l,w,v,wood):B(u+s,d+f[1]*t,h,w,l,v,wood);
 for(const s of [-.8,.8]){put(s,.2,.06,.06,.06,.6);put(s,-.22,.06,.06,.06,.86);put(s,0,.64,.07,.5,.04);put(s,0,.36,.05,.42,.06)}
 for(let k=0;k<4;k++)put(0,-.14+.11*k,.43,1.62,.09,.03);
 put(0,-.23,.86,1.66,.05,.08);put(0,-.23,.5,1.6,.04,.05);
 for(let k=0;k<11;k++)put(-.7+.14*k,-.23,.55,.05,.025,.32);
 smlProps.push([u,d,(f[0]?.31:.88)+.1,(f[0]?.88:.31)+.1])
}
function sterlingCourt(K){
 const {P,B,frame,wall,band,tile}=K,{u0,u1,d0,d1,u:U,d:D,bed,walk}=smlCourt,c1=38.5;
 const brick=[108,[1.04,.80,.66],2.6],trim=smlPale,lead=[.29,.33,.34],soil=[.17,.12,.085],middle=[U,D];
 const face=(a,b)=>frame(a,b,middle),r=k=>{const v=Math.sin(k*91.17)*7351.3;return v-Math.floor(v)};
 // Casements in stone frames, four lights below and three above.
 const low=x=>({x,h:1.15,w:2.7,v:1.75,n:4,mull:.11,rows:3,trim,back:.2,head:.2}),high=(x,h=4.45,v=1.6)=>({x,h,w:2.05,v,n:3,mull:.11,rows:3,trim,back:.2,head:.2});
 // Long and short stones beside each window and a small hood over it.
 function dress(f,holes){
  for(const q of holes){
   if(q.open||q.plain)continue;
   for(const s of [-1,1])for(let j=0;j*.42<q.v-.1;j++){const w=j%2?.17:.3;f.box(q.x+s*(q.w/2+w/2),q.h+j*.42,w,.4,-.01,.035,shade(trim,.94+.08*r(q.x+j)))}
   f.box(q.x,q.h+q.v+.2,q.w+.62,.08,0,.13,smlTrim);for(const s of [-1,1])f.box(q.x+s*(q.w/2+.28),q.h+q.v-.04,.08,.26,0,.12,smlTrim)
  }
 }
 // The base course of stone stops at the doorways.
 const plinth=(f,holes)=>{let from=0;for(const [l,r] of [...holes.filter(q=>q.open).map(q=>[q.x-q.w/2,q.x+q.w/2]).sort((a,b)=>a[0]-b[0]),[f.len,f.len]]){if(l-from>.05)f.box((from+l)/2,-.02,l-from,.42,0,.09,smlTrim);from=r}};
 const side=(f,top,holes)=>{wall(f,0,f.len,-.4,top,holes,brick);dress(f,holes);plinth(f,holes);band(f,top-.24,.24,.14,trim)};
 // Toward the entrance, and along the nave with the door from the lounge.
 const near=face([u0,d0],[c1,d0]),nave=face([u0,d0],[u0,d1]),far=face([u0,d1],[c1,d1]),wing=face([u1,d0],[u1,d1]);
 const holes=[];for(let j=0;j<6;j++){const x=2.2+j*4.3;if(x<24.6)holes.push(low(x),high(x,5.0,1.7))}
 for(const q of holes)q.back=.12;side(near,10,holes);band(near,3.95,.18,.1,trim);band(near,8.35,.18,.1,trim);
 for(let j=0;j<14;j++)near.box(.95+j*1.95,10,1.05,.62,-.12,.2,trim);
 const door={h:0,w:3,v:3.3,k:.62,open:true,back:.3,trim,ring:.3};
 const aisle=[{...door,x:8.35-d0}];for(let j=0;j<5;j++)aisle.push(low(7.1+j*4.7),high(7.1+j*4.7,5.0,1.7));aisle.push({...high(8.35-d0,5.0,1.7),back:.1});
 side(nave,10.4,aisle);band(nave,3.95,.18,.1,trim);band(nave,8.35,.18,.1,trim);
 // The cloister side: a row of small round arches on short columns.
 const arcade=[{...door,x:16-u0,w:1.9}];
 for(let j=0;j<4;j++){
  const x=8.1+j*5.1;
  for(let k=0;k<5;k++)arcade.push({x:x+(k-2)*.92,h:.95,w:.68,v:1.95,k:.5,rows:4,cols:2,trim,ring:.13,proud:.05,back:.27,sill:0,plain:true});
  arcade.push(high(x,5.05,1.8),high(x,9.1,1.9))
 }
 arcade.push({...high(16-u0,5.05,1.8),back:.1},high(16-u0,9.1,1.9));
 side(far,13.5,arcade);for(const h of [3.95,8.25,12.4])band(far,h,.18,.1,trim);
 for(let j=0;j<4;j++){
  const x=8.1+j*5.1;far.box(x,.78,5,.17,0,.26,trim);
  for(let k=0;k<6;k++){const X=x+(k-2.5)*.92;far.box(X,.95,.15,1.35,0,.17,shade(trim,1.04));far.box(X,2.3,.24,.16,0,.24,trim);far.box(X,.95,.22,.12,0,.22,trim)}
 }
 // The Librarian's wing: two storeys under a steep slate roof with two gables.
 const eave=6.9,ridge=10.15,back=c1-u1+.05,rooms=[];
 for(let j=0;j<6;j++)rooms.push(low(2.5+j*4.75),high(2.5+j*4.75));
 wall(wing,0,wing.len,-.4,eave,rooms,brick);dress(wing,rooms);band(wing,-.02,.42,.09,smlTrim);band(wing,3.72,.18,.1,trim);
 const slate=[smlSlates[0],shade(smlSlates[1],.92),smlSlates[2]],run=Math.hypot(ridge-eave,back+.3);
 for(let j=0;j<4;j++){const a=wing.len*j/4,b=wing.len*(j+1)/4;tile(wing.pt(a,eave-.06,.3),wing.pt(b,eave-.06,.3),wing.pt(b,ridge,-back),wing.pt(a,ridge,-back),slate,b-a,run)}
 wing.box(wing.len/2,eave-.18,wing.len,.13,0,.36,lead);
 for(const x of [7.25,21.5]){
  const w=1.85,top=9.5,z=.3-(top-eave)/(ridge-eave)*(back+.3);
  wing.poly([[x-w,eave-.3],[x+w,eave-.3],[x,top]],.06,...brick);
  smlRibbon(wing,[[x-w-.16,eave-.22],[x,top+.14]],.24,.02,.24,trim);smlRibbon(wing,[[x,top+.14],[x+w+.16,eave-.22]],.24,.02,.24,trim);
  wing.box(x,eave+.62,.42,.95,.03,.08,trim);wing.rect(x-.12,x+.12,eave+.74,eave+1.45,.12,13,[.09,.1,.12]);
  for(const s of [-1,1]){const a=wing.pt(x+s*w,eave-.1,.06),b=wing.pt(x,top,.06),c=wing.pt(x,top,z);quad(a,b,c,c,slate[0],shade(slate[1],s<0?.86:1),.9,.9)}
 }
 for(const x of [4.9,14.4,23.9]){wing.box(x,.3,.11,eave-.5,.02,.1,lead);wing.box(x,eave-.48,.26,.26,.01,.2,lead)}
 courtPaths();
 // Beds and walks. The lawn is the painted ground.
 const flat=(a,b,c,d,h,col)=>quad(P(a,b,h),P(c,b,h),P(c,d,h),P(a,d,h),13,col);
 const i0=u0+bed,i1=u1-bed,j0=d0+bed,j1=d1-bed,h=walk/2;
 flat(u0,d0,u1,j0,.04,soil);flat(u0,j1,u1,d1,.04,soil);flat(u0,j0,i0,j1,.04,soil);flat(i1,j0,u1,j1,.04,soil);
 courtFlags(P,[i0,j0+h],[i1,j0+h],walk,3);courtFlags(P,[i0,j1-h],[i1,j1-h],walk,8);
 courtFlags(P,[i0+h,j0+walk],[i0+h,j1-walk],walk,13);courtFlags(P,[i1-h,j0+walk],[i1-h,j1-walk],walk,19);
 courtFlags(P,[u0-.2,8.35],[i0,8.35],2.9,23);courtFlags(P,[16,d1+.55],[16,j1],1.9,29);courtDoorHead(P);
 for(const [x,y,s] of [[i0+walk,j0+walk,31],[i1-walk,j0+walk,37],[i0+walk,j1-walk,41],[i1-walk,j1-walk,43]]){
  const l=Math.hypot(x-U,y-D),k=2.75/l;courtFlags(P,[x-(U-x)*.35/l,y-(D-y)*.35/l],[U+(x-U)*k,D+(y-D)*k],1.35,s,.014)
 }
 // Flagstones in a ring around the fountain bed.
 const ring=(a,b,A,B,y,col)=>quad(P(U+a*Math.cos(A),D+a*Math.sin(A),y),P(U+b*Math.cos(A),D+b*Math.sin(A),y),P(U+b*Math.cos(B),D+b*Math.sin(B),y),P(U+a*Math.cos(B),D+a*Math.sin(B),y),13,col);
 for(let k=0;k<24;k++)ring(0,2.95,k*PI/12,(k+1)*PI/12,.05,[.30,.31,.25]);
 for(let k=0;k<17;k++){const A=k*2*PI/17,B=A+2*PI/17,m=2.2+.5*r(k);for(const [a,b] of r(k+40)<.35?[[1.9,2.93]]:[[1.9,m-.02],[m+.02,2.93]])ring(a,b,A+.012,B-.012,.07,shade([.565,.57,.525],.87+.26*r(k*3+a)))}
 for(let k=0;k<24;k++)ring(0,1.86,k*PI/12,(k+1)*PI/12,.075,soil);
 for(let k=0;k<13;k++){const A=k*2*PI/13;smlShrub(P,U+1.5*Math.cos(A),D+1.5*Math.sin(A),.02,.4+.08*r(k),.42+.1*r(k+9),k+70,[[.33,.46,.24],[.40,.47,.22],[.29,.42,.25]][k%3])}
 // The fountain: an eight-sided lead tank on feet with small figures at its corners.
 const corner=(k,R)=>[U+R*Math.cos((k+.5)*PI/4),D+R*Math.sin((k+.5)*PI/4)];
 smlTurned(P,U,D,8,[[.06,.62],[.34,.62,smlWeathered],[.34,.98,smlTrim],[.42,1.04,smlTrim],[.47,.99,lead],[.95,1.0,shade(lead,1.12)],[1.0,1.09,shade(lead,1.3)],[1.08,1.09,shade(lead,1.3)],[1.08,.95,shade(lead,1.35)],[.9,.95,shade(lead,.6)],[.98,0,[.10,.17,.165]]]);
 for(let k=0;k<8;k++){
  const [x,y]=corner(k,1.05),[p,q]=corner(k,.88);
  smlTurned(P,p,q,6,[[.05,.07],[.12,.11,lead],[.24,.06,lead],[.36,.09,lead]]);
  smlTurned(P,x,y,6,[[1.06,.075],[1.13,.085,lead],[1.17,.05,lead],[1.29,.075,shade(lead,1.2)],[1.36,.035,shade(lead,1.2)],[1.41,.05,shade(lead,1.3)],[1.47,0,shade(lead,1.3)]]);
  const A=(k+1)*PI/4,w=.27,t=(s,v,m=.955)=>P(U+m*Math.cos(A)-s*Math.sin(A),D+m*Math.sin(A)+s*Math.cos(A),v);
  quad(t(-w,.54),t(w,.54),t(w,.88),t(-w,.88),13,shade(lead,1.32));quad(t(-w+.05,.58,.965),t(w-.05,.58,.965),t(w-.05,.84,.965),t(-w+.05,.84,.965),13,shade(lead,.95))
 }
 smlTurned(P,U,D,8,[[.9,.16],[1.1,.13,lead],[1.16,.24,shade(lead,1.3)],[1.2,.24,shade(lead,1.3)],[1.2,.05,lead],[1.42,.04,shade(lead,1.2)],[1.46,0,shade(lead,1.2)]]);
 smlProps.push([U,D,1.75,1.75]);
 // Shrubs and ground cover along the walls, clear of the two doors and the benches.
 const greens=[[.31,.44,.23],[.38,.47,.22],[.27,.40,.24],[.45,.45,.22],[.36,.50,.27]];let seed=100;
 const plant=(x,y,s)=>{if(Math.abs(y-8.35)<2.3&&x<u0+2||Math.abs(x-16)<1.7&&y>d1-2)return;const v=r(++seed),R=(.42+.38*v)*s;smlShrub(P,x,y,.02,R,R*(1.15+.7*r(seed+50)),seed,greens[seed%5])};
 for(let k=0;k<17;k++){const x=u0+.8+(u1-u0-1.6)*k/16;plant(x,d0+.62,1);plant(x,d1-.62,1)}
 for(let k=1;k<18;k++){const y=d0+.8+(d1-d0-1.6)*k/18;plant(u0+.62,y,1);plant(u1-.62,y,1)}
 for(const [x,y] of [[u0+1,d1-1],[u1-1,d0+1],[u0+.95,d0+.9]])plant(x,y,1.6);
 for(const [f,x0,x1,t,s] of [[wing,15.6,18.6,6.4,5],[near,.1,3.6,7.6,9],[nave,24.8,28.6,8.2,14],[far,7.4,9.2,4.6,21]])smlIvy(f,x0,x1,t,s);
 for(const q of [[u1-bed-.3,14.4,[-1,0]],[u1-bed-.3,26.4,[-1,0]],[18.2,d0+bed+.3,[0,1]],[17.4,d1-bed-.3,[0,-1]],[u0+bed+.3,21.4,[1,0]]])courtBench(B,...q);
 // Somebody reads on one bench, two friends share another.
 const sit=(u,d,[p,q],job,o={})=>castAt(P(u+p*.03,d+q*.03,.06),P(u+p*2,d+q*2,.06),job,{sit:.46,table:.6,when:inRoom(12),...o});
 sit(u1-bed-.3,14.1,[-1,0],'read');sit(u1-bed-.3,26.05,[-1,0],'talk');sit(u1-bed-.3,26.85,[-1,0],'phone');sit(17.6,d1-bed-.3,[0,-1],'read');
 for(const [x,y] of smlCourtTrees)smlProps.push([x,y,.3,.3]);
 // The part of the wing that stands in front of the old room line.
 smlProps.push([(u1+c1)/2+.1,(d0+d1)/2,(c1-u1)/2+.25,(d1-d0)/2])
}
const smlCourtTrees=[[28.6,28.2,5.4,1],[17.6,14.4,6.8,1]];
// A thin jet and rings on the water, only while somebody is close.
function selinWater(){
 if(!naveFrame||!campusActive)return;
 const {u:U,d:D}=smlCourt,[x,z]=naveXY(U,D);if(Math.hypot(cam[0]-x,cam[2]-z)>26)return;
 const Y=naveFrame.Y,P=(u,d,h)=>{const p=naveXY(U+u,D+d);return [p[0],Y+h,p[1]]},w=[.62,.70,.70];
 for(let k=0;k<8;k++){
  const a=k*PI/4+.2,c=Math.cos(a),s=Math.sin(a);
  for(let j=0;j<5;j++){
   const t=((time*1.15+j/5+k*.137)%1),g=v=>[.04+.62*v,1.44+.34*v-.86*v*v],[p,h]=g(t),[q,l]=g(Math.min(1,t+.09));
   if(l<.98)continue;
   quad(P(p*c-.008*s,p*s+.008*c,h),P(p*c+.008*s,p*s-.008*c,h),P(q*c+.008*s,q*s-.008*c,l),P(q*c-.008*s,q*s+.008*c,l),13,w)
  }
 }
 for(const k of [0,.5]){
  const v=(time*.55+k)%1,R=.34+.5*v;
  for(let j=0;j<20;j++){const a=j*PI/10,b=a+PI/10;quad(P(R*Math.cos(a),R*Math.sin(a),.972),P(R*Math.cos(b),R*Math.sin(b),.972),P((R+.018)*Math.cos(b),(R+.018)*Math.sin(b),.972),P((R+.018)*Math.cos(a),(R+.018)*Math.sin(a),.972),13,[.30,.40,.39])}
 }
}
