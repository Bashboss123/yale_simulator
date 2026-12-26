// Linonia and Brothers Reading Room as restored in 2024, after the photographs in
// Yale News (April 15, 2024) and by CBB Lighting Design: square oak panelling, a
// herringbone floor, wrought iron galleries, a carved stone fireplace, teal lamp
// shades on the tables and leather armchairs along the shelves. The tall leaded
// windows face High Street and six low vaulted bays face the court. Distances are
// estimates from the plan.
const linOak=58,linFloor=59,linRug=60;
// Three sheets for the room: square panels, floor boards and the sofa rug.
function linoniaSheet(id){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 let seed=id*37;const rand=()=>(seed=seed*16807%2147483647)/2147483647,fill=(x,y,w,h,C)=>{g.fillStyle=C;g.fillRect(x,y,w,h)};
 const grain=(x,y,w,h,up,n)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();for(let k=0;k<n;k++){const a=rand(),C=k%2?'#2a120624':'#f0b47a1c';up?fill(x+a*w,y+rand()*h*.6,1+rand(),h*(.3+rand()*.7),C):fill(x+rand()*w*.6,y+a*h,w*(.3+rand()*.7),1+rand(),C)}g.restore()};
 if(id===linOak){
  // Two panels each way over a metre and a half.
  fill(0,0,512,512,'#8a5a36');grain(0,0,512,512,true,260);
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
   const x=k*256+24,y=j*256+24,w=208,tone=['#94633c','#8d5c37','#99683f','#905f3a'][j*2+k];
   fill(x-3,y-3,w+6,w+6,'#5d3820');fill(x,y,w,w,'#7a4d2d');
   fill(x,y,w,7,'#4c2c18');fill(x,y,7,w,'#583420');fill(x,y+w-6,w,6,'#b98452');fill(x+w-6,y,6,w,'#a87546');
   fill(x+26,y+26,w-52,w-52,tone);grain(x+26,y+26,w-52,w-52,(j+k)%2===0,150);
   fill(x+26,y+26,w-52,4,'#c08a58');fill(x+26,y+26,4,w-52,'#ae7a4b');fill(x+26,y+w-30,w-52,4,'#593521');fill(x+w-30,y+26,4,w-52,'#643d26')
  }
  for(const q of [0,254]){fill(0,q,512,2,'#5a361f');fill(q,0,2,512,'#5a361f')}
 }else if(id===linFloor){
  // Herringbone: blocks four times as long as they are wide.
  const u=32,tones=['#a27349','#a7784d','#9c6e45','#ac7d51','#9f7147','#a5764b','#976a42'];
  const block=(x,y,w,h)=>{const C=tones[Math.floor(rand()*7)],at=seed;for(const i of [-512,0,512])for(const j of [-512,0,512])if(x+i<512&&x+i+w>0&&y+j<512&&y+j+h>0){seed=at;fill(x+i,y+j,w,h,'#7d5535');fill(x+i+1,y+j+1,w-2,h-2,C);grain(x+i+1,y+j+1,w-2,h-2,h>w,14)}};
  for(let y=0;y<16;y++)for(let k=0;k<2;k++)block((y+8*k)%16*u,y*u,4*u,u);
  for(let x=0;x<16;x++)for(let k=0;k<2;k++)block(x*u,((x-7+8*k)%16+16)%16*u,u,4*u)
 }else{
  // Green ground with linked cream rings and rust rosettes.
  fill(0,0,512,512,'#2f6350');
  const ring=(x,y,r,w,C)=>{g.strokeStyle=C;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.stroke()},dot=(x,y,r,C)=>{g.fillStyle=C;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
  for(let j=0;j<=2;j++)for(let k=0;k<=2;k++){
   const x=k*256,y=j*256;
   ring(x,y,112,9,'#d8cfae');ring(x,y,98,3,'#a8703f');dot(x,y,70,'#397560');
   for(let n=0;n<8;n++){const a=n*Math.PI/4;dot(x+46*Math.cos(a),y+46*Math.sin(a),17,n%2?'#d9cfb0':'#b9694a');dot(x+82*Math.cos(a+.39),y+82*Math.sin(a+.39),7,'#d8cfae')}
   dot(x,y,24,'#d9cfb0');dot(x,y,12,'#a8553f');
   const X=x+128,Y=y+128;ring(X,Y,44,6,'#d8cfae');dot(X,Y,22,'#a8553f');dot(X,Y,9,'#d9cfb0');
   for(let n=0;n<4;n++){const a=n*Math.PI/2+Math.PI/4;g.strokeStyle='#cbbf98';g.lineWidth=5;g.beginPath();g.ellipse(X+58*Math.cos(a),Y+58*Math.sin(a),20,9,a,0,2*Math.PI);g.stroke()}
  }
  for(let i=0;i<9000;i++)fill(rand()*512,rand()*512,2,1,i%2?'#ffffff10':'#00000018')
 }
 return g.getImageData(0,0,512,512).data
}
function linoniaArt(){
 const c=document.createElement('canvas');c.width=c.height=512;
 const g=c.getContext('2d');
 // One tile of relief plaster, reused in muted yarn colors for the rugs.
 g.fillStyle='#f3eee0';g.fillRect(0,0,512,512);
 for(const [offset,width,line] of [[4,12,'#a59c87'],[-3,10,'#fffef5'],[0,5,'#e6decc']]){
  g.lineWidth=width;g.strokeStyle=line;
  for(const x of [0,256,512])for(const y of [0,256,512]){
   if((x+y)%512)continue;
   g.save();g.translate(x+offset,y+offset);
   for(let j=0;j<4;j++){
    g.rotate(Math.PI/2);
    g.beginPath();g.moveTo(-128,128);g.bezierCurveTo(-119,77,-65,95,-64,121);
    g.bezierCurveTo(-92,221,92,221,64,121);g.bezierCurveTo(65,95,119,77,128,128);g.stroke();
    g.beginPath();g.moveTo(0,17);g.bezierCurveTo(-85,59,-25,124,0,67);g.bezierCurveTo(25,124,85,59,0,17);g.stroke()
   }
   g.beginPath();g.arc(0,0,21,0,2*Math.PI);g.stroke();g.restore()
  }
 }
 return g.getImageData(0,0,512,512)
}
function linoniaRoom(i,a,b,c,d,t,B,P,slab,stop,book){
 const walnut=[.33,.195,.115],oak=[.53,.335,.20],light=[.62,.41,.26],brass=[.80,.59,.28],iron=[.07,.068,.062],teal=[.055,.145,.165];
 const cream=[1.02,.975,.88],glow=[1.76,1.54,1.175],sage=[.215,.315,.225],leather=[.30,.135,.085],tan=[.60,.51,.33],stone=[.88,.83,.73];
 const e=a+4.2,F=c-e,pitch=F/6,A=1.54,center=(A+b)/2,PIN=1.5;
 const panel=(x,z,w,l,y,color,u,v)=>quad(P(x,z,y),P(x+w,z,y),P(x+w,z+l,y),P(x,z+l,y),65,color,u,v);
 // Panelling from one plan point to another. Panels stay square.
 function oakWall(p,q,h0,h1,tone=1){
  const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/PIN*2)/2),m=Math.max(.5,Math.round((h1-h0)/PIN*2)/2);
  quad(P(...p,h0),P(...q,h0),P(...q,h1),P(...p,h1),linOak,[tone,tone,tone],n,m)
 }
 function rug(x,z,w,l){
  slab(x-w/2,z-l/2,w,l,.075,[.20,.10,.06]);slab(x-w/2+.07,z-l/2+.07,w-.14,l-.14,.081,[.70,.63,.46]);
  quad(P(x-w/2+.15,z-l/2+.15,.087),P(x+w/2-.15,z-l/2+.15,.087),P(x+w/2-.15,z+l/2-.15,.087),P(x-w/2+.15,z+l/2-.15,.087),linRug,white,(w-.3)/1.7,(l-.3)/1.7)
 }
 const turned=(x,z,n,rows)=>smlTurned(P,x,z,n,rows);
 // Table lamp: teal metal shade on a slim brass stem, bright underneath.
 function lamp(x,z,y){
  turned(x,z,8,[[y,.1],[y+.02,.1,brass],[y+.06,.03,brass],[y+.12,.035,brass],[y+.16,.014,brass],[y+.66,.012,brass],[y+.7,0,brass]]);
  turned(x,z,12,[[y+.36,.185],[y+.64,.125,teal],[y+.645,.03,shade(teal,1.6)]]);turned(x,z,12,[[y+.365,.18],[y+.42,.05,glow]]);turned(x,z,12,[[y+.36,.19],[y+.375,.19,brass]])
 }
 // Reading lamp beside an armchair with a white shade.
 function tall(x,z){
  turned(x,z,8,[[.06,.15],[.09,.15,brass],[.12,.03,brass],[1.18,.016,brass],[1.24,.04,brass],[1.3,.012,brass],[1.6,.012,brass]]);
  turned(x,z,12,[[1.24,.23],[1.5,.1,glow]]);turned(x,z,12,[[1.25,.22],[1.32,.03,glow]]);stop(x,z,.24,.24)
 }
 // A side shape cut from a profile of [forward, height] points, w wide.
 function cut(x,z,s,list,z0,w,col){
  const p=(q,k)=>P(x+s*q[0],z+z0+k*w/2,q[1]);
  for(const k of [-1,1])for(let j=1;j<list.length-1;j++)quad(p(list[0],k),p(list[j],k),p(list[j+1],k),p(list[j+1],k),13,shade(col,k<0?.84:.93));
  for(let j=0;j<list.length;j++){const q=list[j],r=list[(j+1)%list.length],up=q[0]>r[0]?1.13:q[0]<r[0]?.55:.88;quad(p(q,-1),p(q,1),p(r,1),p(r,-1),13,shade(col,up))}
 }
 // Leather armchair with scooped arms. s is the way the sitter faces along u.
 function armchair(x,z,s,col){
  for(const u of [-.3,.32])for(const k of [-.29,.29])B(x+s*u,z+k,.066,.055,.055,.13,walnut);
  cut(x,z,s,[[-.36,.18],[.37,.18],[.37,.36],[-.36,.36]],0,.5,shade(col,.8));
  cut(x,z,s,[[-.24,.36],[.38,.36],[.4,.42],[.37,.49],[-.24,.46]],0,.5,shade(col,1.12));
  cut(x,z,s,[[-.2,.44],[-.2,.5],[-.31,.92],[-.36,.95],[-.44,.92],[-.4,.18],[-.3,.18]],0,.66,col);
  for(const k of [-1,1])cut(x,z,s,[[-.42,.18],[.38,.18],[.42,.5],[.36,.58],[.2,.585],[-.02,.62],[-.2,.74],[-.36,.93],[-.43,.92]],k*.32,.12,col);
  stop(x,z,.84,.78)
 }
 // Tufted velvet sofa with rolled arms.
 function sofa(x,z,s,len){
  const col=sage,n=3,w=(len-.44)/n;
  for(const u of [-.3,.34])for(const k of [-1,1])B(x+s*u,z+k*(len/2-.12),.066,.06,.06,.13,walnut);
  cut(x,z,s,[[-.38,.18],[.42,.18],[.42,.36],[-.38,.36]],0,len-.3,shade(col,.8));
  for(let j=0;j<n;j++)cut(x,z,s,[[-.2,.36],[.43,.36],[.46,.42],[.42,.5],[-.2,.47]],(j-(n-1)/2)*w,w-.02,shade(col,1.14));
  cut(x,z,s,[[-.18,.42],[-.18,.5],[-.28,.86],[-.34,.93],[-.44,.9],[-.42,.18],[-.3,.18]],0,len-.3,col);
  for(let h=0;h<3;h++)for(let k=0;k<Math.floor(len/.27)-1;k++){const o=.56+h*.12;B(x-s*(.205+(o-.5)*.27),z-len/2+.4+k*.27+(h%2)*.13,o,.03,.045,.045,shade(col,.5))}
  for(const k of [-1,1]){cut(x,z,s,[[-.42,.18],[.44,.18],[.44,.52],[-.4,.6]],k*(len/2-.1),.16,col);const X=j=>[x+s*(-.4+.86*j),z+k*(len/2-.1)];for(let j=0;j<8;j++){const q=(m,j)=>{const [u,v]=X(j);return P(u,v+.105*Math.cos(m*PI/4),.57+.105*Math.sin(m*PI/4))};quad(q(j,0),q(j+1,0),q(j+1,1),q(j,1),13,shade(col,.85+.25*Math.sin((j+.5)*PI/4)));quad(q(j,1),q(j+1,1),P(...X(1),.57),P(...X(1),.57),13,shade(col,1.1))}}
  stop(x,z,.98,len)
 }
 // Library table: thin top on six square legs.
 function desk(x,z,w,l){
  B(x,z,.8,w,l,.05,light);B(x,z,.7,w-.16,l-.16,.1,oak);
  const long=w>l,m=Math.max(w,l),n=m>3?3:2;
  for(let j=0;j<n;j++)for(const s of [-1,1]){const q=(j/(n-1)-.5)*(m-.2),r=s*(Math.min(w,l)/2-.1);B(x+(long?q:r),z+(long?r:q),.066,.085,.085,.64,oak)}
  stop(x,z,w,l)
 }
 // Boards run at an angle to the walls.
 const board=([x,z])=>{const u=(x+z)*.4714,v=(x-z)*.4714;return [u,v]};
 for(let k=0;k<4;k++){const x0=a+(c-a)*k/4,x1=a+(c-a)*(k+1)/4,q=[[x0,b],[x1,b],[x1,d],[x0,d]];for(const j of [0,1,2,0,2,3])vertex(P(...q[j],.066),...board(q[j]),linFloor,[1.02,1,.97])}
 panel(e,b,F,A-b,9.43,cream,9,4);panel(a,b,e-a,d-b,4.42,cream,2,6);
 // Plaster ceiling sits in a deep oak frame with a cornice.
 for(const z of [b+.35,A-.35])B(e+F/2,z,9.12,F,.5,.3,walnut);for(const x of [e+.3,c-.35])B(x,center,9.12,.5,A-b,.3,walnut);
 // Panelled end walls, clear of the doors.
 for(const [x,z1,z2,h] of [[a+.14,b,1.3,4.4],[a+.14,4.7,d,4.4],[c-.14,b,-9.1,9.42],[c-.14,-6.1,d,9.42]])oakWall([x,z1],[x,z2],.06,h);
 oakWall([a+.18,1.3],[a+.18,4.7],3.84,4.4);oakWall([c-.18,-9.1],[c-.18,-6.1],3.84,9.42);
 for(const h of [3.62,9.0])B(c-.2,(b+A)/2,h,.16,A-b,.17,walnut);
 book(a+.55,center,.09,.51,7.9,walnut);stop(a+.55,center,.51,7.9);
 const mantel=-3.72;
 // Low bookcases on both sides of the fireplace.
 for(const [z,len] of [[-1.05,1.75],[.8,1.3]]){book(c-.42,z,.09,.42,len,walnut);stop(c-.42,z,.42,len)}
 // Carved stone fireplace: hearth, paired columns, a frieze and a carved overmantel.
 const X=c-.14,face=(z,h,w,v,out,col=stone)=>B(X-out/2,z,h,out,w,v,col);
 for(const s of [-1,1]){
  face(mantel+s*1.46,.06,.62,1.94,.42);turned(X-.56,mantel+s*1.46,10,[[.06,.15],[.2,.15,stone],[.24,.105,stone],[1.62,.095,stone],[1.68,.15,stone],[1.82,.17,shade(stone,1.05)]]);
  face(mantel+s*1.46,1.82,.52,.2,.76);face(mantel+s*1.02,.06,.24,1.66,.36,shade(stone,.92))
 }
 face(mantel,1.72,2.4,.3,.36,shade(stone,.96));face(mantel,2.02,3.56,.14,.84,shade(stone,1.05));face(mantel,2.16,3.4,.1,.7);
 face(mantel,2.26,2.95,1.3,.3);face(mantel,3.56,3.15,.12,.46,shade(stone,1.06));face(mantel,3.68,3.0,.08,.36);
 for(let k=0;k<9;k++)face(mantel-1.3+k*.325,2.08,.15,.09,.88,shade(stone,.86));
 // Low relief on the overmantel: a tablet between scrolling leaves.
 face(mantel,2.62,1.15,.62,.35,shade(stone,1.07));face(mantel,2.7,.98,.46,.36,shade(stone,.93));
 for(const s of [-1,1])for(let k=0;k<9;k++){const r=.21+.05*Math.cos(k*2.1),w=k*PI/4.5,Z=mantel+s*(1.02+r*Math.cos(w)),H=2.92+r*Math.sin(w)*1.3;face(Z,H-.05,.13,.12,.325+.02*(k%2),shade(stone,k%2?1.08:.9))}
 for(let k=0;k<7;k++){face(mantel-1.2+k*.4,3.34,.26,.1,.335,shade(stone,1.08));face(mantel-1.0+k*.4,2.36,.16,.08,.33,shade(stone,.9))}
 // Firebox with an iron screen.
 quad(P(X-.06,mantel-.92,.07),P(X-.06,mantel+.92,.07),P(X-.06,mantel+.92,1.74),P(X-.06,mantel-.92,1.74),13,[.035,.03,.028]);
 B(X-.75,mantel,.06,.75,2.3,.05,shade(stone,.8));
 for(let k=0;k<=18;k++)B(X-.42,mantel-.9+k*.1,.1,.012,.012,.85,iron);for(const h of [.1,.5,.94])B(X-.42,mantel,h,.02,1.84,.02,iron);
 for(const h of [.2,.34])for(const s of [-1,1])B(X-.2,mantel+s*.2,h,.12,.85,.12,[.16,.1,.07]);
 stop(X-.45,mantel,.95,3.6);
 // Framed abstract over it and a pair of lantern sconces.
 {
  const z0=mantel,w=.98,h=5.0,v=2.5,f=(p,q,s,t,o,col)=>quad(P(X-o,z0+q,h+s),P(X-o,z0+p,h+s),P(X-o,z0+p,h+t),P(X-o,z0+q,h+t),13,col);
  B(X-.06,z0,h-.12,.12,2*w+.24,v+.24,brass);B(X-.08,z0,h-.03,.12,2*w+.06,v+.06,[.5,.34,.13]);
  f(-w,w,0,v,.145,[.74,.70,.60]);
  for(const [p,q,s,t,col] of [[-.8,-.1,.2,1.5,[.40,.42,.41]],[-.55,.35,1.1,2.25,[.55,.51,.42]],[.05,.75,.25,1.25,[.24,.26,.27]],[.2,.62,1.35,2.0,[.80,.77,.68]],[-.35,.15,.5,.95,[.68,.52,.27]],[-.78,-.62,1.6,2.3,[.33,.24,.17]],[.4,.52,.15,2.35,[.88,.85,.76]]])f(p,q,s,t,.15+.002*(p+1),col)
 }
 for(const z of [mantel-2.35,mantel+2.35])for(const s of [-.13,.13]){B(X-.14,z+s,4.5,.05,.05,.1,iron);turned(X-.18,z+s,6,[[4.56,.03],[4.6,.075,iron],[4.62,.07,glow],[4.98,.07,glow],[5.02,.08,iron],[5.12,.01,iron]])}
 // Berg Family Foyer: screen of fluted posts, and the brass pneumatic tubes in their cabinet.
 for(const z of [b+.49,-6.66,-1.58,.98,5.16]){
  for(const s of [-1,1]){B(e+s*.192,z,0,.307,.366,4.52,oak);for(const k of [-.1,0,.1])B(e+s*.35,z+k,.3,.02,.045,3.7,walnut)}
  B(e,z,4.08,.92,.62,.425,oak);stop(e,z,.77,.366)
 }
 oakWall([e+.17,b],[e+.17,A],4.42,9.43);B(e+.1,center,4.42,.32,A-b,.14,walnut);
 B(a+1.96,b+.69,.09,1.22,.69,1.71,oak);stop(a+1.96,b+.69,1.22,.69);
 for(const u of [-.23,.23])turned(a+1.96+u,b+1.04,8,[[.77,.101],[1.58,.101,brass],[1.6,0,shade(brass,.5)]]);
 // One bay of wrought iron: a post, rails, and four scrolls around a ring.
 function scrolls(x,z,w){
  const o=.013,seg=(p,q,m=o)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,n=[-(q[1]-p[1])/l*m,(q[0]-p[0])/l*m];quad(P(p[0]-n[0],z,p[1]-n[1]),P(q[0]-n[0],z,q[1]-n[1]),P(q[0]+n[0],z,q[1]+n[1]),P(p[0]+n[0],z,p[1]+n[1]),13,iron)};
  B(x-w/2,z,3.74,.05,.05,1.0,iron);turned(x-w/2,z,6,[[4.72,.03],[4.8,.05,brass],[4.86,0,brass]]);
  for(const u of [-.17,.17])B(x+u*w*1.6,z,3.76,.018,.018,.92,iron);
  for(const s of [-1,1])for(const k of [-1,1]){
   // A spiral that opens toward the rail.
   let last=null;for(let j=0;j<=9;j++){const T=j/9,g=.035+.125*T,w1=4.4*T+.4,q=[x+s*(.2*w-.02+g*Math.cos(w1)*.9),4.23+k*(.2+g*Math.sin(w1)*.95)];if(last)seg(last,q);last=q}
  }
  for(let j=0;j<8;j++){const g=n=>[x+.07*Math.cos(n*PI/4),4.23+.1*Math.sin(n*PI/4)];seg(g(j),g(j+1))}
 }
 // Galleries along both sides on a deep moulded beam.
 for(const [z,side] of [[b,1],[A,-1]]){
  B(e+F/2,z+side*.54,3.49,F,1.085,.27,walnut);B(e+F/2,z+side*1.0,3.4,F,.16,.12,oak);B(e+F/2,z+side*1.04,3.62,F,.12,.08,light);
  for(let k=0;k<56;k++)B(e+F*(k+.5)/56,z+side*.98,3.3,.12,.2,.11,oak);
  B(e+F/2,z+side*1.016,4.68,F,.075,.05,iron);B(e+F/2,z+side*1.016,3.78,F,.04,.03,iron);
  const n=30;for(let k=0;k<n;k++)scrolls(e+F*(k+.5)/n,z+side*1.016,F/n);
  oakWall([e,z+side*.16],[c,z+side*.16],3.76,9.43);
  for(const h of [4.02,8.9])B(e+F/2,z+side*.22,h,F,.2,.1,walnut)
 }
 oakWall([a,b+.2],[c,b+.2],.06,3.68);oakWall([a,d-.2],[c,d-.2],.06,4.5);
 for(let j=0;j<6;j++){
  const x=e+pitch*(j+.5),left=x-pitch/2;
  // Tall leaded windows in stone frames above the shelving.
  B(x,b+.24,4.27,2.86,.16,4.23,stone);
  B(x,b+.34,4.42,2.61,.09,3.95,[1.27,1.39,1.65],18);
  for(const q of [-1,0,1])B(x+q*.653,b+.415,4.41,.072,.13,3.98,stone);
  B(x,b+.46,6.77,2.72,.125,.101,stone);
  for(const z of [b+.33,A-.33])for(const q of [-1,1]){B(x+q*1.93,z,3.78,.24,.14,5.3,oak);B(x+q*1.93,z+(z<center?.08:-.08),4.1,.1,.04,4.6,walnut)}
  // Shelves between fluted pilasters, with a panel for the reading lamp.
  if(j<5||b+1>-9.1){const w=(pitch-1.1)/2;for(const s of [-1,1]){book(x+s*(w/2+.42),b+.5,.21,w,.42,walnut)}stop(x,b+.5,pitch-.2,.46);
   B(x,b+.52,.1,.8,.4,2.95,oak);B(x,b+.73,.55,.6,.02,2.2,light);B(x,b+.52,2.62,pitch-.2,.42,.72,oak);
   for(const h of [2.72,3.2])B(x,b+.74,h,pitch-.2,.05,.07,walnut)}
  B(left+.02,b+.54,.06,.34,.5,3.4,oak);for(const k of [-.1,-.035,.035,.1])B(left+.02+k,b+.8,.4,.028,.03,2.6,walnut);B(left+.02,b+.56,3.1,.44,.56,.2,oak);
  book(x,d-.53,.206,pitch-.38,.49,walnut);stop(x,d-.53,pitch-.38,.49);
  book(x,A+.19,4.03,pitch-.33,.48,walnut);
  B(left,A,.07,.4,.54,4.13,oak);for(const k of [-.12,-.04,.04,.12])B(left+k,A-.285,.4,.032,.03,2.7,walnut);B(left,A-.02,2.62,.5,.64,.17,oak);stop(left,A,.4,.54);
  if(j>0){oakWall([left-.09,A],[left-.09,d],.06,2.9);oakWall([left+.09,A],[left+.09,d],.06,2.9);B(left,(A+d)/2,2.9,.24,d-A,.3,walnut);stop(left,(A+d)/2,.19,d-A)}
  B(x,A,3.67,pitch,.42,.48,oak);
  // White barrel vaults above the six individual reading bays.
  for(let k=0;k<12;k++){
   const v=(index,z)=>P(x-pitch*.5*Math.cos(PI*index/12),z,2.77+.88*Math.sin(PI*index/12)),off=k=>x-pitch*.5*Math.cos(PI*k/12);
   quad(v(k,A),v(k+1,A),v(k+1,d),v(k,d),13,shade(cream,.75+.25*Math.sin(PI*k/12)));
   quad(v(k,A-.14),v(k+1,A-.14),P(off(k+1),A-.14,3.75),P(off(k),A-.14,3.75),13,oak)
  }
  // Drum lights under the vaults and under the gallery.
  turned(x,3.74,12,[[2.8,.34],[2.8,.4,shade(glow,.9)],[2.9,.42,glow],[2.94,.44,iron],[2.96,.05,iron],[3.62,.02,iron]]);turned(x,3.74,12,[[2.8,0],[2.8,.38,glow]]);
  for(const u of [-1.2,1.2]){turned(x+u,b+.95,10,[[3.36,.02],[3.36,.17,glow],[3.44,.19,glow],[3.47,.21,iron],[3.5,.21,iron]])}
  if(j>0){
   rug(x,3.69,3.6,2.6);
   turned(x,3.74,6,[[.06,.24],[.1,.24,walnut],[.14,.07,walnut],[.5,.07,walnut],[.56,.4,oak],[.6,.42,light],[.6,0,light]]);lamp(x,3.74,.6);stop(x,3.74,.8,.8);
   for(const side of [-1,1])armchair(x+side*1.26,3.74,-side,j%2?leather:tan)
  }
  // Pairs of armchairs along the shelves, turned toward the room.
  if(j<5)for(const s of [-1,1]){
   const col=j%3===1?tan:leather,z=b+1.55;
   armchairTurned(x+s*.92,z,col)
  }
  if(j<5){turned(x,b+1.35,8,[[.06,.03],[.5,.03,walnut],[.54,.26,oak],[.57,.26,light],[.57,0,light]]);tall(x,b+1.02)}
 }
 // The same armchair facing the middle of the room, along d.
 function armchairTurned(x,z,col){
  const Q=P;P=(u,v,h)=>Q(x+(v-z),z+(u-x),h);
  const old=B;B=(u,v,h,w,l,H,C,id)=>old(x+(v-z),z+(u-x),h,l,w,H,C,id);
  armchair(x,z,1,col);P=Q;B=old
 }
 // Four chandeliers: one bright ring of glass cylinders each, high under the ceiling.
 for(let j=0;j<4;j++){
  const x=e+(j+.5)*F/4,h=6.3,R=.78,N=16;
  turned(x,center,16,[[h-.07,R-.08],[h-.07,R+.09,brass],[h-.02,R+.11,iron],[h,R+.09,iron],[h,R-.09,iron]]);
  turned(x,center,16,[[h+.36,R+.02],[h+.36,R+.06,iron],[h+.41,R+.06,iron],[h+.41,R-.06,iron]]);
  turned(x,center,8,[[h+.05,0],[h+.1,.1,brass],[h+.3,.05,brass],[h+.9,.03,iron],[9.1,.025,iron],[9.12,.16,iron]]);
  for(let k=0;k<N;k++){
   const w=k*2*PI/N,u=x+R*Math.cos(w),z=center+R*Math.sin(w);
   turned(u,z,6,[[h,.06],[h+.02,.075,glow],[h+.36,.075,glow],[h+.42,.05,glow],[h+.42,0,glow]]);
   if(!(k%4)){const q=(r,y,o)=>P(x+r*Math.cos(w)-o*Math.sin(w),center+r*Math.sin(w)+o*Math.cos(w),y);quad(q(R,h+.4,-.015),q(R,h+.4,.015),q(.03,h+1.05,.015),q(.03,h+1.05,-.015),13,iron)}
  }
 }
 // Green sofas on patterned rugs at both ends, long tables between them.
 for(const x of [e+2.75,c-3.6]){
  rug(x,center,4.7,3.7);
  for(const s of [-1,1]){
   sofa(x+s*1.35,center,-s,2.5);
   castAt(P(x+s*1.4,center+s*.75,.06),P(x,center+s*.75,.06),s>0?'read':'phone',{sit:.5,table:.6,when:inRoom(i)})
  }
  turned(x,center,6,[[.09,.3],[.13,.3,walnut],[.17,.09,walnut],[.46,.09,walnut],[.52,.5,oak],[.56,.52,light],[.56,0,light]]);lamp(x,center,.56);stop(x,center,.95,.95)
 }
 for(const x of [e+9.45,c-10.1]){
  desk(x,center,5.6,1.42);
  for(const u of [-1.9,0,1.9])lamp(x+u,center,.85);
  for(const s of [-1,1])for(const u of [-2,-.66,.66,2]){
   const X=x+u,Z=center+s*1.021;
   if(Math.abs(Math.round(u*3+s*2+x))%5<3)castAt(P(X,Z,.06),P(X,center,.06),deskJobs[Math.abs(Math.round(u*5+x+s))%8],{sit:.46,table:.85,when:inRoom(i)});
   smlChair((x,z,h,w,l,H,C)=>B(X+z,Z+s*x,h,l,w,H,C),.06,.44,walnut,[.17,.10,.075]);stop(X,Z,.56,.51)
  }
 }
 return true
}
