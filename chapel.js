// Chapel Street between Temple and Park, one real front at a time. Storeys, bays,
// materials and dates follow the National Register form for the Chapel Street
// Historic District (NRHP 84001123, 1984). Zinc, Claire's Corner Copia, the
// Arethusa and Raggs front, the Union League Cafe and Yale Rep's doors follow
// photographs. Upper-floor window sizes and the plainer shopfronts are estimates.
const chStone=[.80,.765,.68],chLime=[.77,.735,.655],chBlonde=[1.16,1.02,.76],chWood=[.17,.085,.06],chIron=[.085,.09,.1],chOlive=[.43,.445,.37],chTeal=[.12,.33,.32];
// A brick wall above the shops with rows of sash windows. Each floor is
// [sill, window height, arch rise], in metres above the sidewalk.
function chFloors(K,from,H,n,w,floors,{wall=bwRust,mat=bwBrick,trim=chStone,sash=[.09,.1,.11],l=0,r=K.L}={}){
 K.face(l,r,from,H,.1,mat,wall);
 for(const [h,v,arch=0] of floors)for(let i=0;i<n;i++)K.window(l+(r-l)*(i+.5)/n,h,w,v,.11,trim,sash,arch)
}
function chCornice(K,h,c,out=.5,l=0,r=K.L){
 K.slab(l,r,h-.62,h-.42,.05,.2,c);K.dentils(l,r,h-.38,.08,c,.44);K.slab(l-.04,r+.04,h-.16,h,.02,out,c);K.slab(l-.08,r+.08,h,h+.12,-.25,out+.36,shade(c,1.08))
}
// An arch as a fan of quads: the opening, and a ring of cut stone around it.
function chArch(f,u,h,w,rise,z,fill,ring,band=.3,point=0){
 const n=12,p=(i,R,d)=>{const t=i/n*2-1,k=point?Math.pow(1-Math.pow(Math.abs(t),1.55),.8):Math.sqrt(Math.max(0,1-t*t));return f.pt(u+t*(w/2+R),h+(rise+R)*k,d)};
 for(let i=0;i<n;i++){
  if(fill)quad(p(i,0,z),p(i+1,0,z),f.pt(u+((i+1)/n*2-1)*w/2,h,z),f.pt(u+(i/n*2-1)*w/2,h,z),13,fill);
  if(ring){const c=Array.isArray(ring[0])?ring[i%ring.length]:ring;quad(p(i,0,z+.12),p(i+1,0,z+.12),p(i+1,band,z+.12),p(i,band,z+.12),13,c);quad(p(i,0,z),p(i+1,0,z),p(i+1,0,z+.12),p(i,0,z+.12),13,shade(c,.6))}
 }
}
// Turned bay windows in painted wood, one above the other.
function chBay(K,f,u,w,floors,d,c){
 const s=w*.24;
 for(const [h,v] of floors){
  const P=(x,y,z)=>f.pt(u+x,y,z),A=[[-w/2,.1],[-w/2+s,d],[w/2-s,d],[w/2,.1]];
  for(let i=0;i<3;i++){
   const [a,p]=A[i],[b,q]=A[i+1],t=(k,y,o=0)=>P(a+(b-a)*k,y,p+(q-p)*k+o);
   quad(t(0,h-.55),t(1,h-.55),t(1,h+v+.4),t(0,h+v+.4),13,shade(c,i===1?1:.86));
   const m=i===1?2:1;for(let j=0;j<m;j++){const k0=(j+.13)/m,k1=(j+.87)/m;for(const [x,y] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(t(x?k1:k0,h+v*y,.025),0,0,13,y?[.36,.45,.53]:[.075,.095,.115]);quad(t(k0,h+v*.49,.04),t(k1,h+v*.49,.04),t(k1,h+v*.54,.04),t(k0,h+v*.54,.04),13,c)}
  }
  for(const y of [h-.55,h+v+.4]){for(let i=0;i<3;i++)quad(P(A[i][0],y,A[i][1]),P(A[i+1][0],y,A[i+1][1]),P(u*0+A[i+1][0],y,.1),P(A[i][0],y,.1),13,shade(c,y>h?1.1:.5))}
  K.slab(u-w/2+s-.1,u+w/2-s+.1,h+v+.3,h+v+.44,d-.1,.2,shade(c,1.06))
 }
}
// An oval or square board on an iron bracket, readable from both directions.
function chHang(f,name,u,h,w,k,c){
 const i=shopNames.indexOf(name),n=16,oval=k<0;k=Math.abs(k);
 const q=(d,v,s)=>f.pt(u+s*.035,h+v*k,.55+w*d),up=Math.floor(i/32)+46,x0=i%32>15?.5:0,row=i%16;
 for(let j=0;j<3;j++)quad(f.pt(u-.02,h+k+.08,.1),f.pt(u+.02,h+k+.08,.1),f.pt(u+.02,h+k+.12,.7+w),f.pt(u-.02,h+k+.12,.7+w),13,chIron);
 for(const s of [-1,1]){
  if(oval)for(let j=0;j<n;j++){const a=2*PI*j/n,b=2*PI*(j+1)/n,o=(t,r)=>f.pt(u+s*r[0],h+k*(.5+.5*r[1]*Math.sin(t)),.55+w*(.5+.5*r[1]*Math.cos(t)));quad(o(a,[.03,1.08]),o(b,[.03,1.08]),o(b,[.03,0]),o(a,[.03,0]),13,chIron);quad(o(a,[.034,1]),o(b,[.034,1]),o(b,[.034,0]),o(a,[.034,0]),13,c)}
  else quad(q(0,0,s),q(1,0,s),q(1,1,s),q(0,1,s),13,c);
  const l=oval?.12:.04,b=oval?.28:.12;
  for(const [a,v] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(f.pt(u+s*.042,h+k*(b+(1-2*b)*v),.55+w*(l+(1-2*l)*(s<0?1-a:a))),x0+.004+.492*(s<0?1-a:a),(row+.94-.88*v)/16,up,white)
 }
}
// 964: narrow Roman brick over a wide limestone arch with dark wood set back inside it.
function chZinc(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=o.h,m=L/2;
 K.face(0,L,-.9,H,.1,107,[.95,.9,.78]);chFloors(K,4.7,H-.9,3,1.75,[[5.35,1.7],[8.15,1.45,.45]],{wall:[1.05,.98,.85],trim:chStone});
 for(const u of [.32,L-.32])K.slab(u-.32,u+.32,4.75,H-.7,.05,.22,chStone);chCornice(K,H,chStone);K.slab(0,L,4.5,4.78,.05,.24,chStone);
 const w=L-1.5;K.face(m-w/2,m+w/2,-.2,2.9,.12,13,[.1,.06,.045]);chArch(f,m,2.9,w,1.05,.13,[.62,.4,.2],chStone,.36);
 for(const u of [m-w/2-.18,m+w/2+.18])K.slab(u-.18,u+.18,-.6,2.95,.05,.22,chStone);
 K.slab(m-w/2,m+w/2,2.62,2.95,.1,.26,chWood);K.map(m-w*.12,m+w/2-.18,.62,2.55,.16,49,0,0,1,1,[1,.93,.8]);K.map(m-w/2+.18,m-w*.34,.62,2.55,.16,49,0,0,.3,1,[.8,.72,.6]);
 for(const u of [m-w/2+.09,m-w*.33,m-w*.12,m+w/2-.09])K.slab(u-.09,u+.09,-.2,2.62,.12,.24,chWood);K.slab(m-w/2,m+w/2,-.2,.6,.12,.14,chWood);K.doors(m-w*.225,w*.19,.02,2.5,.2,chWood);
 shopPlate(f,'ZINC',m-w*.02,2.98,2.1,.42,.36,[.32,.33,.35]);K.slab(m-w*.02-1.1,m-w*.02+1.1,2.94,3.44,.2,.12,[.3,.31,.33]);
 for(const u of [m-w*.36,m-w*.08]){const [x,,z]=f.pt(u,0,1);if(!heightAt(x,z)){cube(x,ground(x,z)+.02,z,.5,.5,.55,13,[.5,.51,.54]);for(let k=0;k<4;k++)cube(x,ground(x,z)+.5+k*.26,z,.5-k*.11,.5-k*.11,.3,13,[.09,.2+.02*k,.1],k*.5);prop(x,z,1,0,.5,.5,1.1)}}
 bwStop(f,m,'ZINC','964 Chapel Street')
}
// 976: five bays of pale terra cotta over a wide shopfront.
function chHamilton(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=o.h,c=[1.05,1.02,.93];
 K.face(0,L,-.9,H,.1,107,c);const w=L/5;
 for(let i=0;i<5;i++){const u=(i+.5)*w;K.window(u,5.3,w*.62,2.5,.11,chStone);K.window(u,9.2,w*.62,2.1,.11,chStone,undefined,w*.3)}
 for(let i=0;i<=5;i++){const u=clamp(i*w,.22,L-.22);K.slab(u-.22,u+.22,4.5,H-.9,.06,.2,chStone);K.slab(u-.28,u+.28,H-1.3,H-.9,.06,.26,chStone)}
 K.slab(0,L,8.35,8.6,.06,.2,chStone);chCornice(K,H,chStone,.6)
}
// 986: one low storey of dark slats and glass.
function chShake(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=o.h,slat=[.27,.265,.255];
 K.face(0,L,-.9,H,.1,13,shade(slat,.62));for(let i=0;i<22;i++){const h=3.75+i*(H-3.95)/22;K.slab(0,L,h,h+(H-3.95)/22*.72,.08,.1,shade(slat,i%3?1:1.14))}
 K.slab(-.05,L+.05,H-.1,H+.12,-.25,.62,chIron);K.slab(-.05,L+.05,3.35,3.62,.05,1.5,chIron);
 for(let i=0;i<4;i++){const l=.2+i*(L-.4)/4,r=l+(L-.4)/4;K.map(l,r,.35,3.3,.14,49,i%2*.5,0,.5,1,[1.05,1,.92]);K.frame(l,r,.3,3.33,.14,.06,.09,chIron)}
 K.slab(0,L,-.3,.32,.08,.16,[.42,.42,.41]);K.doors(L*.375,1.7,.04,2.55,.24,[.2,.21,.22]);
 shopPlate(f,'Shake Shack',L/2,4.35,5.6,1,.24);bwStop(f,L*.6,'Shake Shack','986 Chapel Street')
}
// 1000 to 1018: the Greek Revival Townsend Block of about 1831, then a taller-windowed brick row of 1873.
function chTownsend(o){
 const f=bwFrame(o,1,0,0),K=bwKit(f),L=K.L,H=o.h,c=L*.64,sash=[.5,.49,.45];
 chFloors(K,-.9,H-.6,7,1.2,[[5.1,2.7],[10,2.6],[14.9,2.3]],{l:0,r:c,wall:[.8,.4,.31],trim:chLime,sash});K.slab(0,c,H-.9,H-.55,.05,.26,chLime);K.slab(0,c,H-.55,H,-.2,.36,[.8,.4,.31],bwBrick);K.slab(-.05,c,H,H+.14,-.3,.6,chLime);
 chFloors(K,-.9,H-1,4,1.25,[[5.1,3,.25],[10,2.9,.25],[14.8,2.4,.62]],{l:c,r:L,wall:bwRust,trim:chLime});for(const h of [9.25,14.1])K.slab(c,L,h,h+.2,.06,.16,chLime);chCornice(K,H-.2,[.3,.25,.21],.7,c,L);
 K.slab(c-.12,c+.12,4,H,.05,.18,[.6,.3,.24])
}
// The corner cafe keeps its deep teal window bay and a neon sign.
function chClaire(f,u,w){
 const K=bwKit(f),l=u-w/2,r=u+w/2;K.slab(l,r,-.6,4.05,-.02,.2,[.55,.545,.51]);
 const a=l+.35,b=l+w*.4,g=r-w*.34,e=r-.35;
 for(const [x,y] of [[a,b],[g,e]]){K.slab(x-.12,y+.12,-.2,.85,.1,.42,chTeal);for(let i=0;i<2;i++){const p=x+(y-x)*(i+.5)/2;K.frame(p-(y-x)*.21,p+(y-x)*.21,.02,.66,.52,.05,.03,shade(chTeal,1.35))}K.map(x,y,.9,3.05,.42,49,0,0,1,1);K.frame(x-.1,y+.1,.85,3.15,.4,.12,.16,chTeal);K.slab(x-.2,y+.2,3.15,3.34,.1,.56,shade(chTeal,1.2))}
 K.map(b+.3,g-.3,.05,3.1,.2,49,.3,.2,.4,.8,[.6,.6,.58]);K.frame(b+.25,g-.25,0,3.2,.2,.12,.14,chTeal);K.doors((b+g)/2,Math.min(1.7,g-b-.9),.05,2.5,.26,chTeal,[.8,.62,.3]);
 shopPlate(f,'Claire’s Corner Copia',(b+g)/2+.1,3.36,Math.min(5.6,w*.62),.56,.24);
 // Green and yellow tubes behind the glass.
 for(let j=0;j<2;j++){const R=[.52,.36][j],G=[[.35,2.1,.7],[2.1,1.5,.25]][j],m=a+(b-a)*.6;for(let i=0;i<14;i++){const p=(t,q)=>f.pt(m+q*Math.cos(t),2.1+q*1.15*Math.sin(t),.45),s=2*PI*i/14,t=2*PI*(i+.8)/14;quad(p(s,R),p(t,R),p(t,R+.045),p(s,R+.045),13,G)}}
 bwStop(f,(b+g)/2,'Claire’s Corner Copia','1000 Chapel Street')
}
// 1020: gray-green stucco between brick piers under a pent roof of slate.
function chGothic(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=o.h,c=L*.5;
 K.face(0,L,-.9,H,.1,bwBrick,bwRust);K.slab(.55,L-.55,3.95,5.2,.06,.12,chOlive);
 for(const [l,r] of [[.55,c-.9],[c+.9,L-.55]]){
  K.slab(l,r,-.4,4.2,.05,.16,chOlive);K.map(l+.28,r-.28,.75,2.75,.23,48+(l<c?2:1),0,0,1,1);K.frame(l+.2,r-.2,.65,2.85,.2,.1,.12,shade(chOlive,.72));
  // Colored glass above the shop window.
  const n=Math.round((r-l-.5)/.34);for(let i=0;i<n;i++)for(let j=0;j<3;j++){const s=(r-l-.5)/n,p=l+.25+i*s,k=(i*5+j*3)%7;K.face(p+.015,p+s-.015,2.98+j*.31,3.27+j*.31,.225,13,[[.36,.43,.27],[.5,.42,.2],[.24,.36,.37],[.44,.47,.36],[.3,.4,.3],[.52,.33,.18],[.3,.35,.42]][k])}
 }
 K.slab(c-.9,c+.9,-.3,4.2,.05,.16,chOlive);K.face(c-.62,c+.62,.03,2.45,.225,13,[.05,.05,.05]);chArch(f,c,2.45,1.24,.5,.226,[.3,.31,.27],shade(chOlive,1.18),.22);
 for(const u of [.28,L-.28])K.slab(u-.28,u+.28,-.6,H-1.5,.05,.2,bwRust,bwBrick);K.slab(.3,L-.3,4.2,4.42,.05,.3,shade(chOlive,1.15));
 // Dark steel casements upstairs in cut stone.
 for(let i=0;i<3;i++){const u=.55+(L-1.1)*(i+.5)/3,w=(L-1.1)/3-.45;K.glass(u-w/2,u+w/2,5.55,8.15,.16);K.frame(u-w/2-.14,u+w/2+.14,5.41,8.29,.12,.14,.12,chStone);for(let j=1;j<4;j++)K.slab(u-w/2+w*j/4-.03,u-w/2+w*j/4+.03,5.55,8.15,.16,.07,chIron);K.slab(u-w/2,u+w/2,7.2,7.28,.16,.08,chIron)}
 quad(f.pt(-.1,8.7,1),f.pt(L+.1,8.7,1),f.pt(L+.1,H+.25,-.35),f.pt(-.1,H+.25,-.35),34,[.55,.57,.6],L/3,2);K.slab(-.1,L+.1,8.56,8.72,.05,.98,[.24,.22,.2]);
 for(const [u,name,w,k,col] of [[c-1.05,'Raggs',1.05,.5,chIron],[c+1.05,'Arethusa Farm Dairy',1.35,-1,[.95,.95,.92]]])chHang(f,name,u,3.2,w,k,col);
 bwStop(f,c-2.6,'Raggs','1020 Chapel Street');bwStop(f,c+2.4,'Arethusa Farm Dairy','1020 Chapel Street')
}
// 1022: brick with half a mansard roof and four dormers.
function chMansard(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=o.h,e=H-3.4;
 chFloors(K,-.9,e,4,1.15,[[5.2,2.4],[8.6,Math.max(.6,e-9.1)]].slice(0,e>10.4?2:1),{wall:[.86,.46,.36],trim:chLime});chCornice(K,e,[.3,.27,.23],.5);
 quad(f.pt(-.05,e+.1,.42),f.pt(L+.05,e+.1,.42),f.pt(L+.05,H+.2,-.4),f.pt(-.05,H+.2,-.4),34,[.62,.62,.66],L/3,1.2);
 for(let i=0;i<4;i++){const u=L*(i+.5)/4;K.slab(u-.6,u+.6,e+.5,e+2.4,-.3,.62,chLime);K.glass(u-.42,u+.42,e+.7,e+2.15,.335);K.slab(u-.42,u+.42,e+1.4,e+1.46,.33,.05,chLime);const q=(x,h,d)=>f.pt(u+x,h,d);for(const s of [-1,1])quad(q(s*.75,e+2.4,.42),q(0,e+2.95,.42),q(0,e+2.95,-.4),q(s*.75,e+2.4,-.4),34,[.5,.5,.55]);quad(q(-.7,e+2.4,.38),q(.7,e+2.4,.38),q(0,e+2.9,.38),q(0,e+2.9,.38),13,chLime)}
}
// 1032: the Union League Cafe in pale brick and limestone, 1901.
function chLeague(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=o.h,w=L/4,lime=[.79,.75,.66];
 K.face(0,L,1.5,H,.1,bwBrick,chBlonde);K.slab(0,L,-.8,1.5,.02,.2,lime);K.slab(-.04,L+.04,1.46,1.66,.02,.27,shade(lime,1.05));for(let i=1;i<4;i++)K.face(0,L,-.05+i*.37,-.03+i*.37,.227,13,shade(lime,.8));
 for(let i=0;i<4;i++){
  const u=(i+.5)*w,door=i===3;
  if(door){
   K.slab(u-1.05,u+1.05,-.4,3.3,.08,.2,lime);K.face(u-.72,u+.72,.02,3.1,.29,13,[.05,.045,.045]);K.doors(u,1.36,.06,2.7,.29,[.13,.12,.12]);
   // A rounded gray canopy over the door.
   const n=8,p=(k,z)=>f.pt(u-1.2*Math.cos(PI*k/n),3.05+1.05*Math.sin(PI*k/n),z);for(let k=0;k<n;k++){quad(p(k,.25),p(k+1,.25),p(k+1,1.15),p(k,1.15),13,shade([.33,.31,.36],.75+.35*Math.sin(PI*(k+.5)/n)));quad(p(k,1.15),p(k+1,1.15),f.pt(u,3.05,1.15),f.pt(u,3.05,1.15),13,[.29,.27,.32])}K.slab(u-1.2,u+1.2,2.85,3.07,.25,.92,[.27,.25,.3]);
   for(const s of [-1,1]){K.slab(u+s*1.42-.08,u+s*1.42+.08,2.2,2.75,.2,.22,[.1,.2,.16]);K.slab(u+s*1.42-.055,u+s*1.42+.055,2.28,2.65,.42,.02,[1.7,1.35,.8])}
  }else{
   K.map(u-1,u+1,1.72,3.1,.13,49,.1,.1,.8,.5,[.9,.72,.5]);chArch(f,u,3.1,2,.95,.13,[.12,.11,.1],lime,.34);for(const s of [-1,1])K.slab(u+s*1.17-.17,u+s*1.17+.17,1.66,3.12,.08,.17,lime);
   for(const s of [-.5,.5])K.slab(u+s-.03,u+s+.03,1.72,3.95,.14,.06,chWood);K.slab(u-1,u+1,3.05,3.13,.14,.06,chWood);
   K.slab(u-1,u+1,1.62,1.9,.24,.34,chIron);for(let k=0;k<11;k++)K.slab(u-.95+k*.175,u-.8+k*.175,1.9,2.05+k*7%5*.025,.3,.22,k%3?[.13,.31,.11]:[.72,.17,.22])
  }
  K.slab(u-.19,u+.19,3.98,4.5,.1,.26,shade(lime,1.08));
  // Tall French windows with iron balconies, then two quieter floors.
  K.window(u,5.05,1.35,2.5,.11,lime);K.slab(u-.95,u+.95,4.86,4.95,.1,.5,chIron);K.slab(u-.95,u+.95,5.75,5.8,.54,.05,chIron);for(let k=0;k<12;k++)K.slab(u-.93+k*.167,u-.905+k*.167,4.95,5.75,.55,.03,chIron);
  K.window(u,8.55,1.25,1.85,.11,lime);K.window(u,H-2.65,1.15,1.3,.11,lime)
 }
 K.slab(0,L,4.52,4.72,.05,.24,lime);K.slab(0,L,H-3.05,H-2.86,.05,.2,lime);chCornice(K,H,lime,.75);for(let i=0;i<=4;i++){const u=clamp(i*w,.3,L-.3);K.slab(u-.3,u+.3,4.72,H-3.05,.05,.18,lime)}
 const u=.5*L;K.slab(u-.55,u+.55,1.9,3.1,.1,.08,[.12,.3,.24]);shopPlate(f,'Union League Cafe',L*.875,2.86,1.9,.2,1.19);
 bwStop(f,L*.86,'Union League Cafe','1032 Chapel Street')
}
// 1044: Warner Hall, six storeys of Queen Anne brick with two stacks of white bays.
function chWarner(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=o.h,s=(H-4.6)/5,Y=i=>4.6+i*s;
 K.face(0,L,-.9,H,.1,bwBrick,[.72,.38,.29]);
 for(const u of [L*.23,L*.77])chBay(K,f,u,L*.3,[0,1,2,3].map(i=>[Y(i)+.75,s-1.75]),1.05,[.88,.86,.79]);
 for(let i=0;i<4;i++)K.window(L/2,Y(i)+.9,.95,s-1.9,.11,chStone);
 for(let i=1;i<5;i++)K.slab(0,L,Y(i)-.12,Y(i)+.08,.05,.13,chStone);
 // The attic: a broad arch between two small pairs, and a gable over the middle.
 chArch(f,L/2,Y(4)+1.6,2.6,1.3,.13,[.2,.26,.31],chStone,.3);K.glass(L/2-1.3,L/2+1.3,Y(4)+.7,Y(4)+1.6,.13);for(const u of [L*.14,L*.86])K.window(u,Y(4)+.9,1,1.6,.11,chStone);
 chCornice(K,H,[.52,.27,.21],.6);const q=(x,h,z)=>f.pt(L/2+x,h,z);for(const z of [.3,-.1])quad(q(-3.3,H+.1,z),q(3.3,H+.1,z),q(0,H+2.5,z),q(0,H+2.5,z),13,[.36,.17,.135]);for(const t of [-1,1])quad(q(t*3.5,H+.1,.42),q(0,H+2.72,.42),q(0,H+2.72,-.2),q(t*3.5,H+.1,-.2),13,chStone);
 // The hall's own door stands between the two shops.
 K.slab(L/2-.95,L/2+.95,-.4,3.55,.05,.24,chStone);K.doors(L/2,1.3,.05,2.5,.32,chWood,[.8,.62,.3]);K.glass(L/2-.62,L/2+.62,2.6,3.2,.31)
}
// 1050 to 1070: two storeys of Collegiate Gothic, a stone parapet and leaded bays.
function chAbbey(o){
 const f=bwFrame(o,1,0,0),K=bwKit(f),L=K.L,H=o.h,n=12,w=L/n,stone=[.74,.7,.61],wall=[.92,.55,.42];
 K.face(0,L,-.9,H,.1,bwBrick,wall);
 for(let i=0;i<n;i++){
  const u=(i+.5)*w,W=w*.7;K.face(u-W/2,u+W/2,5.35,7.35,.13,44,[1,1,1],1.1);K.frame(u-W/2-.13,u+W/2+.13,5.22,7.5,.1,.15,.15,stone);for(const t of [-1/6,1/6])K.slab(u+W*t-.05,u+W*t+.05,5.35,7.35,.13,.1,stone);K.slab(u-W/2-.2,u+W/2+.2,7.5,7.62,.1,.2,stone)
 }
 for(let i=0;i<=n;i+=3){const u=clamp(i*w,.3,L-.3);K.slab(u-.26,u+.26,4.05,H+.35,.05,.32,wall,bwBrick);K.slab(u-.3,u+.3,H+.35,H+.62,.02,.4,stone);K.slab(u-.3,u+.3,6.3,6.45,.05,.36,stone)}
 K.slab(0,L,4.75,4.92,.05,.16,stone);K.slab(0,L,H-.72,H-.56,.05,.2,stone);K.slab(0,L,H-.05,H+.14,-.25,.46,stone);for(let i=0;i<n*2;i++)if(i%2)K.slab((i-.15)*w/2,(i+.75)*w/2,H+.14,H+.55,-.2,.36,stone)
}
// 1120: Yale Rep's paired red doors under brownstone arches, inside the old Calvary Baptist Church.
function chRep(o){
 // Plain brick where a house would have shuttered windows, with tall lancets kept beside the porch.
 for(const e of [0,1,2,3,4,5,6,15]){
  const f=bwFrame(o,e,0,0),K=bwKit(f),L=K.L,H=o.h;K.face(-.13,L+.13,-.9,H-.35,e===15?.13:.15,bwBrick,[.86,.42,.33]);
  for(const h of [3.9,11.9])K.slab(-.13,L+.13,h,h+.24,.1,.14,chStone);K.slab(-.16,L+.16,H-.6,H-.35,.1,.34,chStone);
  if(L>7)for(const u of [L*.33,L*.71]){chArch(f,u,8.6,1.7,1.9,.17,[.16,.21,.29],chStone,.26,1);K.glass(u-.85,u+.85,5,8.6,.17,[.09,.12,.19],[.2,.27,.37]);for(const t of [-.98,.98])K.slab(u+t-.13,u+t+.13,4.9,8.62,.14,.15,chStone);K.slab(u-1.15,u+1.15,4.7,4.95,.14,.2,chStone);K.slab(u-.05,u+.05,5,9.6,.17,.07,chStone);for(const h of [6.2,7.4])K.slab(u-.85,u+.85,h,h+.05,.17,.05,chIron)}
 }
 const a=o.p[0],b=o.p[4],q=landmarkFace(a,b,0).pt(dist(a,b)/2,0,.4),A=inside([q[0],q[2]],o.p)?b:a,B=A===a?b:a,m=landmarkFace(A,B,0).pt(dist(a,b)/2,0,1.2);
 group(m[0],m[2]);const f=landmarkFace(A,B,ground(m[0],m[2])),K=bwKit(f),L=K.L,u=L/2,W=3.6,z=1.35,rose=[.62,.42,.37],buff=[.84,.79,.67],brown=[.42,.27,.24],red=[.83,.075,.06],top=8.6,S=.75;
 // Gabled porch: stone face, sides and a slate roof back to the wall.
 const P=(x,h,d)=>f.pt(u+x,h,d);K.slab(u-W,u+W,-.6,5.6,-.3,z+.3,rose,107);quad(P(-W,5.6,z),P(W,5.6,z),P(0,top+1.6,z),P(0,top+1.6,z),107,rose,2,1);
 for(const s of [-1,1]){quad(P(s*(W+.25),5.45,z+.22),P(0,top+1.95,z+.22),P(0,top+1.95,-.6),P(s*(W+.25),5.45,-.6),34,[.55,.57,.6],2,.7);quad(P(s*(W+.25),5.45,z+.23),P(0,top+1.95,z+.23),P(0,top+1.55,z+.23),P(s*(W-.2),5.35,z+.23),13,buff);K.slab(u+s*W-.35,u+s*W+.35,-.6,4.6,z-.3,.75,rose,107)}
 // Two pointed arches inside one wide arch, in alternating buff and brown stone.
 chArch(f,u,4.05,5.6,3.4,z+.02,buff,[buff,brown],.55,1);
 for(const s of [-1,1]){const c=u+s*1.42;K.slab(c-1.15,c+1.15,S,3.35,z+.02,.05,[.1,.03,.03]);for(const t of [-1,1]){const d=c+t*.57;K.slab(d-.53,d+.53,S+.03,3.2,z+.06,.05,red);K.slab(d-.06,d+.06,S+1.25,S+2.05,z+.1,.03,[.06,.05,.05]);K.slab(c+t*.1-.02,c+t*.1+.02,S+.9,S+1.4,z+.1,.07,[.75,.62,.35])}
  chArch(f,c,4.05,2.2,1.75,z+.08,[.55,.53,.47],[brown,buff],.26,1);for(let k=0;k<8;k++){const R=.36,t=2*PI*k/8,p=(e,r)=>f.pt(c+r*Math.cos(e),4.75+r*Math.sin(e),z+.12);quad(p(t,R),p(t+PI/4,R),p(t+PI/4,.1),p(t,.1),13,k%2?[.1,.1,.11]:[.16,.16,.17])}}
 for(const s of [-1,0,1]){const c=u+s*2.72;K.slab(c-.15,c+.15,S,3.3,z+.05,.3,[.82,.79,.7]);K.slab(c-.26,c+.26,3.3,3.72,z+.03,.42,[.88,.85,.76])}
 // The curved red sign.
 const n=10,R=t=>{const x=(t*2-1)*2.95;return [u+x,z+.75-.45*(x/2.95)**2,3.72+.1*(1-(x/2.95)**2)]},i=shopNames.indexOf('Yale Repertory Theatre'),X=i%32>15?.5:0;
 for(let k=0;k<n;k++){const [a,d,h]=R(k/n),[b,e,g]=R((k+1)/n);quad(f.pt(a,h,d),f.pt(b,g,e),f.pt(b,g+.72,e),f.pt(a,h+.72,d),13,red);quad(f.pt(a,h+.72,d),f.pt(b,g+.72,e),f.pt(b,g+.72,z),f.pt(a,h+.72,z),13,shade(red,.8));
  for(const [p,v] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(f.pt(p?b:a,(p?g:h)+.06+.6*v,(p?e:d)+.012),X+.004+.492*(k+p)/n,(i%16+.94-.88*v)/16,46+Math.floor(i/32),white)}
 // Granite steps with side walls and black rails.
 for(let k=0;k<5;k++)K.slab(u-2.9,u+2.9,-.5,S-k*.15,z,.35+k*.34,shade([.6,.57,.52],1-k*.02));for(const s of [-1,1]){K.slab(u+s*3.1-.22,u+s*3.1+.22,-.5,S+.1,z,1.9,[.66,.62,.55]);K.slab(u+s*1.45-.02,u+s*1.45+.02,S+.5,S+.55,z+.2,1.5,chIron);for(const d of [.25,1.65])K.slab(u+s*1.45-.025,u+s*1.45+.025,.1,S+.52,z+d,.05,chIron)}
 const Q=f.pt(u,0,z+.45),v=f.pt(u+1,0,z+.45);prop(Q[0],Q[2],v[0]-Q[0],v[2]-Q[2],7,3.2,.8);
 shopStops.push({name:'Yale Repertory Theatre',street:'1120 Chapel Street',eye:[6,5,4.2].map(d=>{const p=f.pt(u,0,z+d);return [p[0],p[2]]}).find(p=>!heightAt(...p)&&!vehicleAt(...p))||[f.pt(u,0,z+5)[0],f.pt(u,0,z+5)[2]],target:[f.pt(u,0,z+1.9)[0],f.pt(u,0,z+1.9)[2]]})
}
// 1130: the Elisha Blackman Building of 1881 with three-storey bow windows from the 1920s.
function chBlackman(o){
 const f=bwFrame(o,2,0,0),K=bwKit(f),L=K.L,H=o.h,s=(H-4.5)/3;
 K.face(0,L,-.9,H,.1,bwBrick,[.78,.37,.29]);for(let i=0;i<3;i++)chBay(K,f,L*(i+.5)/3,L*.22,[0,1,2].map(k=>[4.5+k*s+.65,s-1.5]),.95,[.82,.8,.72]);
 for(let k=0;k<3;k++)K.slab(0,L,4.4+k*s,4.56+k*s,.05,.16,chStone);chCornice(K,H,[.5,.26,.2],.6);for(let i=0;i<4;i++){const u=clamp(L*i/3,.25,L-.25);K.slab(u-.25,u+.25,4.05,H+.25,.05,.2,[.78,.37,.29],bwBrick)}
}
// 1142: a low glass front where the cafe's tables stand among bookshelves.
function chTrader(o){
 const f=bwFrame(o,3,0,0),K=bwKit(f),L=K.L,H=o.h,g=[.16,.24,.2],D=2.4,h=2.7;
 K.slab(0,L,-.6,.55,.05,D-.05,[.7,.67,.59]);
 for(let i=0;i<6;i++){const l=.1+i*(L-.2)/6,r=l+(L-.2)/6;K.map(l,r,.55,h,D,48+(i%2),0,.05,1,.95);K.frame(l,r,.5,h+.05,D,.05,.08,g);for(const [a,b,c,d] of [[l,r,D,h],[l,r,.1,H-.25]])K.slab(a,a+.06,d,d+.06,c,.05,g);quad(f.pt(l,h,D),f.pt(r,h,D),f.pt(r,H-.2,.1),f.pt(l,H-.2,.1),13,i%2?[.4,.5,.55]:[.36,.46,.52]);quad(f.pt(l,h+.02,D+.01),f.pt(l+.07,h+.02,D+.01),f.pt(l+.07,H-.17,.12),f.pt(l,H-.17,.12),13,g)}
 for(const u of [.1,L-.1]){for(const [x,y] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(f.pt(u,.5+(y?(x?h-.5:H-.7):0),x?D:.1),0,0,13,y?[.36,.45,.53]:[.08,.1,.12])}
 K.doors(L*.5,1.6,.05,2.4,D+.06,g);K.slab(L*.5-.95,L*.5+.95,2.45,2.62,D-.05,.16,g);shopPlate(f,'Book Trader Cafe',L*.64,H-.62,Math.min(6,L*.6),.62,.36,[.96,.95,.9]);K.slab(0,L,H-.75,H+.1,.02,.3,[.96,.95,.9]);
 const c=f.pt(L/2,0,D/2),v=f.pt(L/2+1,0,D/2);prop(c[0],c[2],v[0]-c[0],v[2]-c[2],L,D,3);
 const at=d=>{const p=f.pt(L*.5,0,D+d);return [p[0],p[2]]};shopStops.push({name:'Book Trader Cafe',street:'1140 Chapel Street',eye:[4,3.2,2.6].map(at).find(p=>!heightAt(...p)&&!vehicleAt(...p))||at(3),target:at(.2)})
}
// 1145: cut stone below blond brick. 1151: striped Romanesque brick of 1894.
function chDorado(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=o.h,s=(H-8)/4,n=8,at=[0,1,2,3];
 K.face(0,L,-.9,8,.1,107,[1,.95,.84]);chFloors(K,8,H,n,.95,at.map(i=>[8+i*s+.8,s-1.5]),{wall:chBlonde,trim:chStone});for(let i=0;i<n;i++)K.window(L*(i+.5)/n,5.2,1,1.75,.11,chStone);K.slab(0,L,7.85,8.12,.05,.26,chStone);chCornice(K,H,chStone,.7);
 K.slab(L/2-1.1,L/2+1.1,-.4,3.9,.05,.26,chStone);K.doors(L/2,1.4,.05,2.6,.34,chIron,[.8,.62,.3])
}
function chDuncan(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=o.h,s=(H-4.6)/5,wall=[.98,.62,.44],band=[.6,.3,.24];
 K.face(0,L,-.9,H,.1,bwBrick,wall);K.slab(0,L,-.8,4.05,.02,.16,[.55,.36,.31],107);for(let k=0;k<5;k++)for(const j of [.12,.5])K.slab(0,L,4.6+k*s+j*s,4.76+k*s+j*s,.08,.05,band);
 for(const u of [L*.17,L*.83])chBay(K,f,u,L*.24,[0,1,2,3,4].map(k=>[4.6+k*s+.85,s-1.7]),1,shade(wall,.8));for(let k=0;k<5;k++)for(const u of [.38,.5,.62])K.window(L*u,4.6+k*s+.95,.95,s-1.9,.11,[.72,.6,.48],undefined,k===4?.45:0);chCornice(K,H,band,.7);
 // Hotel entrance under a plain canopy, and the tavern's door beside it.
 K.doors(L/2,1.9,.05,2.6,.26,chWood,[.8,.62,.3]);K.slab(L/2-1.7,L/2+1.7,3.05,3.4,.1,1.9,[.12,.2,.17]);for(const t of [.32,.68,.87])K.window(L*t,1,1.5,1.9,.2,[.62,.47,.38],undefined,.5);
 const u=L*.14;K.slab(u-1.35,u+1.35,-.4,3.5,.1,.2,chWood);K.doors(u,1.4,.05,2.35,.32,[.13,.24,.17],[.8,.62,.3]);shopPlate(f,'Old Heidelberg',u,2.72,2.5,.46,.31);bwStop(f,u,'Old Heidelberg','1151 Chapel Street')
}
// 1157: the Study, dark metal and glass at the sidewalk under a wood-lined canopy.
function chStudy(o){
 const f=bwFrame(o,1,0,0),K=bwKit(f),L=K.L,dark=[.12,.125,.14],m=L*.42,d=.32;
 K.face(0,L,-.8,4.2,.14,13,dark);K.slab(0,L,-.7,.75,.1,.24,[.32,.33,.34]);
 for(let i=0;i<14;i++){const l=.2+i*(L-.4)/14,r=l+(L-.4)/14;if(Math.abs((l+r)/2-m)<2.6)continue;K.glass(l,r,.78,3.7,.2,i%4?[.2,.165,.12]:[.1,.11,.13],i%4?[.42,.4,.36]:[.3,.36,.42]);if(i%4){K.slab(l+.3,r-.3,2.9,2.94,.21,.02,[1.6,1.25,.75]);K.slab(l+.5,r-.5,.78,1.5,.205,.01,[.34,.2,.11])}K.frame(l,r,.75,3.75,.2,.06,.14,dark)}
 K.slab(m-2.7,m+2.7,-.5,3.9,.1,.16,[.16,.165,.18]);K.glass(m-1.6,m+1.6,.1,2.9,.28);K.doors(m,2,.05,2.7,.3,[.3,.3,.32]);
 K.slab(m-7,m+7,3.95,4.35,.1,2.3,dark);quad(f.pt(m-6.9,3.94,2.3),f.pt(m+6.9,3.94,2.3),f.pt(m+6.9,3.94,.2),f.pt(m-6.9,3.94,.2),13,[.56,.36,.17]);
 shopPlate(f,'the study',m+4.4,1.5,2.4,.62,.37);shopPlate(f,'Heirloom',L*.8,1.4,2.2,.42,.37);
 bwStop(f,m,'The Study at Yale','1157 Chapel Street');bwStop(f,L*.8,'Heirloom','1157 Chapel Street')
}
const chRoads=()=>lines.filter(q=>q.campus&&q.w>5);
const chClear=(roads,x,z,m)=>!roads.some(q=>q.p.some((b,i)=>{if(!i)return false;const a=q.p[i-1],L=dist(a,b)||1,t=clamp(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/L/L,0,1);return Math.hypot(a[0]+(b[0]-a[0])*t-x,a[1]+(b[1]-a[1])*t-z)<q.w/2+m}));
// Ay! Arepa sells from a small stand on the Broadway island.
function chKiosk(){
 const roads=chRoads();
 for(const [x,z] of [[-177.1,-45.5],[-174.3,-43],[-173.2,-40.2]])for(const t of [.75,2.3,0]){
  // The wall behind the counter runs along angle t; its open side faces the walk.
  const L=3.2,X=Math.cos(t)*L/2,Z=Math.sin(t)*L/2,g=landmarkFace([x-X,z-Z],[x+X,z+Z],0),clear=[[0,0],[1.8,1],[-1.8,1],[1.8,-1.2],[-1.8,-1.2],[0,2.6]].every(([a,b])=>{const p=g.pt(L/2+a,0,b);return !heightAt(p[0],p[2])&&chClear(roads,p[0],p[2],.3)});if(!clear)continue;
  const c=g.pt(0,0,1),e=g.pt(L,0,1),y=ground(x,z);group(x,z);const f=landmarkFace([c[0],c[2]],[e[0],e[2]],y),K=bwKit(f),yel=[.95,.66,.12];
  K.slab(0,L,0,2.5,-2,2,[.13,.14,.15]);K.slab(-.1,L+.1,2.5,2.62,-2.1,2.4,chIron);K.map(.3,L-.3,1.05,2.05,.02,49,0,0,1,1);K.slab(.2,L-.2,.96,1.05,0,.35,[.7,.7,.68]);K.awning(.1,L-.1,2.1,.4,.9,yel);shopPlate(f,'Ay! Arepa',L/2,.38,2.2,.42,.03);
  const p=f.pt(L/2,0,-1),q=f.pt(L/2+1,0,-1);prop(p[0],p[2],q[0]-p[0],q[2]-p[2],L,2,2.6);bwStop(f,L/2,'Ay! Arepa','56 Broadway');return
 }
}
// Bluestone flags fill the strip between these fronts and the city sidewalk.
function chFlags(f,l=0,r=f.len,far=5){
 const roads=chRoads().filter(q=>q.p.some(p=>dist(p,[f.pt(0,0)[0],f.pt(0,0)[2]])<160));
 const n=Math.ceil((r-l)/1.5),s=(r-l)/n,m=f.pt((l+r)/2,0,1);group(m[0],m[2]);
 for(let i=0;i<n;i++)for(let j=0;j<far;j++){
  const q=(a,b)=>{const p=f.pt(l+(i+a)*s,0,.05+(j+b)*1.05);return [p[0],ground(p[0],p[2])+.03,p[2]]},c=q(.5,.5);if(!chClear(roads,c[0],c[2],2.3))break;
  const v=.93+.14*Math.abs(Math.sin(i*12.9+j*78.2)*43.7%1);quad(q(0,0),q(1,0),q(1,1),q(0,1),13,[.40*v,.425*v,.44*v]);quad(q(.012,.018).map((p,k)=>k===1?p+.006:p),q(.988,.018).map((p,k)=>k===1?p+.006:p),q(.988,.982).map((p,k)=>k===1?p+.006:p),q(.012,.982).map((p,k)=>k===1?p+.006:p),13,[.52*v,.55*v,.565*v])
 }
}
const chFronts=[[398,chZinc,0],[406,chHamilton,0],[404,chShake,0],[29,chTownsend,1],[443,chGothic,0],[447,chMansard,0],[457,chLeague,0],[461,chWarner,0],[83,chAbbey,1],[84,chRep],[507,chBlackman,2],[527,chTrader,3],[502,chDorado,0],[500,chDuncan,0],[113,chStudy,1]];
function buildChapel(byID){
 for(const [id,make,e] of chFronts){const o=byID.get(id);if(!o)continue;make(o);if(e!==undefined)chFlags(bwFrame(o,e,0,0))}
 const o=byID.get(29);if(o){const f=bwFrame(o,1,0,0);chClaire(f,f.len*.17,f.len*.34)}
 const s=byID.get(2127);if(s)chFlags(bwFrame(s,2,0,0),0,undefined,3);
 chKiosk()
}
