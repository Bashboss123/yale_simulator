// Inside Battell Chapel: stenciled walls, coffered ceiling, starred apse vault,
// oak pews, galleries and two organs. All patterns are drawn here in code.
function btPixels(i){
 const g=canvas(512).getContext('2d'),gold='#d9b054',cream='#efe6cf',maroon='#7c2f33';
 const flower=(x,y,r,col,n=4)=>{g.fillStyle=col;for(let k=0;k<n;k++){const t=k*2*PI/n+PI/4;g.beginPath();g.arc(x+Math.cos(t)*r*.55,y+Math.sin(t)*r*.55,r*.5,0,7);g.fill()}};
 if(i===btArt.dots){
  // Small stenciled rosettes on plaster, 64 to a square of 1.6 m.
  g.fillStyle='#f4f1e6';g.fillRect(0,0,512,512);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
   const X=x*64+32,Y=y*64+32;
   if((x+y)%2){g.fillStyle='#a8574f';g.fillRect(X-7,Y-7,14,14);g.fillStyle='#f4f1e6';g.fillRect(X-2,Y-2,4,4)}
   else{g.strokeStyle='#8f8a5e';g.lineWidth=2.5;g.strokeRect(X-6,Y-6,12,12)}
  }
 }else if(i===btArt.glass){
  // One memorial lancet: fruit tree, lettered panel, lilies, jeweled borders.
  g.fillStyle='#1b2f9c';g.fillRect(0,0,512,512);
  for(let y=0;y<32;y++)for(let x=0;x<16;x++){g.fillStyle=['#1c33a8','#2445c4','#172a86','#2f58cf'][(x*7+y*5+x*y)%4];g.fillRect(x*32+1,y*16+1,30,14)}
  g.fillStyle='#7a4a26';g.fillRect(238,70,36,120);
  for(let k=0;k<150;k++){const t=k*2.4,r=8+k*1.13;const x=256+Math.cos(t)*r,y=88+Math.sin(t)*r*.44;g.fillStyle=k%7===0?'#e0452c':k%7===3?'#f3a13a':['#3f9a4e','#2f7f58','#7cc06a','#52b39a'][k%4];g.beginPath();g.arc(x,y,k%7%3===0?11:13,0,7);g.fill()}
  for(let j=0;j<11;j++){g.fillStyle=j%5===0?'#a9d4d8':'#f1e4a8';g.fillRect(96,184+j*18,320,16);if(j%5){g.fillStyle='#a8893f';for(let k=0;k<13;k++)g.fillRect(108+k*23,189+j*18,8+(k*7+j*3)%9,6)}}
  for(let k=0;k<7;k++){const x=110+k*49;g.strokeStyle='#3da06f';g.lineWidth=7;g.beginPath();g.moveTo(x,498);g.quadraticCurveTo(x+10,450,x+(k%2?16:-14),410);g.stroke();flower(x+(k%2?16:-14),408,15,'#fbf6df',6);g.fillStyle='#f1c232';g.beginPath();g.arc(x+(k%2?16:-14),408,4,0,7);g.fill()}
  g.fillStyle='#8fae4a';g.fillRect(80,494,352,18);
  for(let y=0;y<26;y++)for(const x of [0,38,436,474]){g.fillStyle=['#c22f38','#f0c75a','#2f9a8c','#e8e2c8','#7c3fa0'][(y*3+x)%5];g.fillRect(x+2,y*20+1,x%76?36:36,18)}
  g.strokeStyle='#10131c';g.lineWidth=3;for(let y=0;y<512;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke()}
  for(const x of [0,76,436,512]){g.beginPath();g.moveTo(x,0);g.lineTo(x,512);g.stroke()}
 }else if(i===btArt.coffer){
  // Boarded blue-green panel in a gold leaf border.
  g.fillStyle='#c98566';g.fillRect(0,0,512,512);g.fillStyle='#e6c98c';g.fillRect(20,20,472,472);g.fillStyle='#8d3b36';g.fillRect(34,34,444,444);
  g.fillStyle='#24606a';g.fillRect(48,48,416,416);
  for(let x=48;x<464;x+=26){g.fillStyle='#1c4f59';g.fillRect(x,48,4,416)}
  g.strokeStyle=gold;g.lineWidth=4;g.strokeRect(62,62,388,388)
 }else if(i===btArt.damask){
  g.fillStyle='#77605a';g.fillRect(0,0,512,512);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=x*64+(y%2?32:0),Y=y*64+32;for(const q of [X,X+512]){g.strokeStyle='#a98577';g.lineWidth=5;g.beginPath();g.arc(q,Y,22,0,7);g.stroke();flower(q,Y,13,'#b8866f');g.fillStyle='#5d4a46';g.beginPath();g.arc(q,Y,4,0,7);g.fill()}}
 }else if(i===btArt.stars){
  g.fillStyle='#2c6a74';g.fillRect(0,0,512,512);
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=x*128+(y%2?96:32),Y=y*128+64;flower(X,Y,19,'#e2bd57');g.fillStyle='#2c6a74';g.fillRect(X-4,Y-4,8,8);g.fillStyle='#8db7ae';g.fillRect((X+64)%512-4,Y+60,8,8)}
 }else if(i===btArt.frieze){
  // Band of cream squares between gold lines, repeated along the walls.
  g.fillStyle=maroon;g.fillRect(0,0,512,512);
  for(const y of [0,452]){g.fillStyle=gold;g.fillRect(0,y,512,60);g.fillStyle='#5a4a26';for(let x=0;x<512;x+=32)g.fillRect(x+4,y+18,18,24)}
  for(let x=0;x<512;x+=128){g.fillStyle=cream;g.fillRect(x+26,190,76,132);g.fillStyle=maroon;g.fillRect(x+52,190,24,132);g.fillRect(x+26,244,76,24)}
 }else if(i===btArt.rose){
  // Quatrefoil center and sixteen small roundels in dark plaster.
  g.fillStyle='#5f2529';g.fillRect(0,0,512,512);
  for(let k=0;k<16;k++){const t=k*PI/8,x=256+205*Math.cos(t),y=256+205*Math.sin(t);g.fillStyle='#f4f0dc';g.beginPath();g.arc(x,y,27,0,7);g.fill();flower(x,y,16,'#8fc0d8',5);g.fillStyle='#c2683f';g.beginPath();g.arc(x,y,5,0,7);g.fill()}
  g.fillStyle='#eef0e6';for(const [x,y] of [[0,-1],[1,0],[0,1],[-1,0]]){g.beginPath();g.arc(256+66*x,256+66*y,60,0,7);g.fill()}
  for(let k=0;k<40;k++){const t=k*2.4,r=12*Math.sqrt(k);flower(256+Math.cos(t)*r*1.35,256+Math.sin(t)*r*1.35,12,['#7fb2d9','#a786c4','#f0d27a','#8fc7a0'][k%4],5)}
  g.strokeStyle='#23262c';g.lineWidth=4;for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(256+k*42,140);g.lineTo(256+k*42,372);g.moveTo(140,256+k*42);g.lineTo(372,256+k*42);g.stroke()}
 }else{
  // Painted gallery front, four small panels to a bay.
  g.fillStyle='#b58c5a';g.fillRect(0,0,512,512);g.fillStyle='#d9c08a';g.fillRect(0,26,512,460);
  for(const x of [0,256])for(let k=0;k<2;k++)for(let j=0;j<2;j++){const X=x+16+j*114,Y=52+k*216;g.fillStyle=(j+k+(x?1:0))%2?'#3f6f66':'#8e4a3c';g.fillRect(X,Y,108,192);g.fillStyle='#ead9ab';g.fillRect(X+10,Y+10,88,172);g.fillStyle=(j+k)%2?'#8e4a3c':'#3f6f66';g.fillRect(X+26,Y+34,56,124);flower(X+54,Y+96,24,gold,6)}
  g.fillStyle='#4c2c1c';g.fillRect(244,26,10,460)
 }
 return g.getImageData(0,0,512,512).data
}
function battellInside({P,B,frame,shaft,at,Y,blocks}){
 const A=btArt,oak=[.36,.17,.105],deep=[.25,.115,.075],honey=[.80,.50,.27],gold=[.93,.70,.28],cream=[1,.97,.88],blue=[.66,.75,.79],maroon=[.50,.19,.20],terra=[.80,.47,.36],plank=[.55,.30,.17],pale=[.92,.86,.74],lamp=[1.9,1.6,1.05],glow=[1.25,1.25,1.25],iron=[.1,.095,.09],pipe=[.74,.77,.80];
 const N=-11.75,S=3.4,H=15.2,W=.75,E=29.3;
 const solid=(d,u,l,w)=>blocks.push([d,u,l,w]);
 const deck=(d,e,u,v,h,col,id=13,m=1)=>{const n=Math.max(1,Math.ceil((e-d)/6));for(let i=0;i<n;i++){const l=d+(e-d)*i/n,r=d+(e-d)*(i+1)/n;for(const q of [[l,u,r,u,r,v,l,v]]){const k=[[q[0],q[1]],[q[2],q[3]],[q[4],q[5]],[q[6],q[7]]];for(const j of [0,1,2,0,2,3])vertex(P(k[j][0],k[j][1],h),k[j][0]/m,k[j][1]/m,id,col)}}};
 // Painted plaster from dado to cornice, with the bands Babb drew around the room.
 function wall(f,x0,x1,h1=H,dado=true){
  if(dado){
   f.rect(x0,x1,0,2.45,.09,13,deep);f.box((x0+x1)/2,2.42,x1-x0,.12,0,.2,oak);f.box((x0+x1)/2,0,x1-x0,.22,0,.15,oak);
   const n=Math.max(1,Math.round((x1-x0)/.62)),w=(x1-x0)/n;for(let i=0;i<n;i++){f.box(x0+(i+.5)*w,.36,w*.7,1.0,.09,.03,oak);f.box(x0+(i+.5)*w,1.5,w*.7,.74,.09,.03,oak)}
  }
  f.rect(x0,x1,dado?2.5:0,Math.min(h1,6.7),0,A.dots,cream,1.6);
  if(h1>7.3)f.rect(x0,x1,7.3,h1,0,A.dots,blue,2.4);
  bands(f,x0,x1,h1)
 }
 function bands(f,x0,x1,h1){
  const n=Math.max(1,Math.round((x1-x0)/2.4));
  const strip=(h,v,id,col)=>{for(let i=0;i<n;i++){const l=x0+(x1-x0)*i/n,r=x0+(x1-x0)*(i+1)/n;f.poly([[l,h,0,1],[r,h,1,1],[r,h+v,1,0],[l,h+v,0,0]],.012,id,col)}};
  if(h1>6.7){strip(6.7,.6,A.frieze,[1,1,1]);f.box((x0+x1)/2,7.28,x1-x0,.09,0,.12,terra);f.box((x0+x1)/2,6.62,x1-x0,.09,0,.1,gold)}
  for(const h of [3.9,9.6,12.2])if(h<h1-.5){f.rect(x0,x1,h,h+.13,.014,13,terra);f.rect(x0,x1,h+.13,h+.2,.014,13,gold)}
  if(h1>14){f.rect(x0,x1,h1-1,h1-.45,.012,13,maroon);f.box((x0+x1)/2,h1-.5,x1-x0,.5,0,.3,terra);f.box((x0+x1)/2,h1-.56,x1-x0,.09,0,.36,gold)}
 }
 // Glowing memorial window in a maroon surround.
 function window(f,x,h,w,v,tint=glow){
  const k=.78,sp=h+v-btRise(w,k);
  f.arch(x,h-.3,w+1.0,sp,k,.03,13,maroon);
  f.arch(x,h,w,sp,k,.05,A.glass,tint,true);
  f.ring(x,w,sp,k,.1,.03,.12,deep,null,h);f.ring(x,w+.72,sp,k,.13,.02,.09,gold,terra,h-.2);
  f.box(x,h-.36,w+1.2,.13,0,.24,terra)
 }
 const north=frame([W,N],[18.2,N],[5,0]),tran=frame([18.2,-15.2],[29.1,-15.2],[23,0]),tw=frame([18.2,-15.2],[18.2,N],[23,-13]),te=frame([29.1,-15.2],[29.1,N],[23,-13]);
 const west=frame([W,N],[W,9.05],[9,0]),south=frame([W,9.05],[E,9.05],[9,0]),arcade=frame([W,S],[E,S],[9,-4]),back=frame([W,S+.75],[E,S+.75],[9,9]),east=frame([E,N],[E,9.05],[9,0]);
 // Floor: boards in the nave, a pale runner, then the crossing platform.
 deck(W,E+.3,N,9.05,0,deep);
 for(let i=0;i<38;i++)deck(18.4,E,N+.25+i*.4,N+.63+i*.4,.012,shade(honey,.72+.1*Math.sin(i*4.1)));
 deck(W+.3,18.4,btMid-.72,btMid+.72,.014,[.70,.64,.53]);for(const m of [-1,1])deck(W+.3,18.4,btMid+m*.72-.05,btMid+m*.72+.05,.018,maroon);
 for(let i=0;i<5;i++)deck(20.4+i*.16,25-i*.16,btMid-2.5+i*.17,btMid+2.5-i*.17,.02+i*.004,[[.45,.16,.15],[.86,.74,.52],[.17,.25,.35],[.58,.22,.18],[.75,.62,.44]][i]);
 for(let i=0;i<4;i++)for(let j=0;j<5;j++)deck(21.45+i*.66,21.75+i*.66,btMid-1.6+j*.72,btMid-1.25+j*.72,.05,(i+j)%2?[.17,.25,.35]:[.86,.74,.52]);
 // North wall with the Elm Street door under the west gallery.
 const D=btNorth-W;
 wall(north,D+1.25,north.len);north.over(0,D+1.25,D,2.36,2.6,.72,2.5,6.7,0,A.dots,cream,1.6);
 north.rect(0,D-1.18,0,2.5,.09,13,deep);north.rect(D+1.18,D+1.25,0,2.5,.09,13,deep);north.rect(0,D+1.25,7.3,H,0,A.dots,blue,2.4);bands(north,0,D+1.25,H);
 north.ring(D,2.36,2.6,.72,.2,-.3,.13,maroon,terra,0);
 for(let j=0;j<4;j++){const x=7.75+3.12*j-1.7-W;window(north,x,7.75,1.35,6);if(j)window(north,x,3,1.1,2.75);sconce(north,x+1.56,8.6);sconce(north,x+1.56,3.1)}
 for(const x of [4.6,17.1])pilaster(north,x,H);
 function pilaster(f,x,h){f.box(x,0,.62,h-.5,0,.26,maroon);f.box(x,h-.95,.86,.45,0,.4,gold);f.box(x,6.6,.72,.75,0,.33,terra);for(let y=2.8;y<h-1.2;y+=.62)if(Math.abs(y-6.9)>.5)f.box(x,y,.12,.14,.26,.01,pale)}
 function sconce(f,x,h){f.box(x,h,.07,.35,0,.18,gold);f.box(x,h+.32,.1,.24,.12,.09,lamp)}
 // North transept: rose window over the gallery organ.
 wall(tran,0,tran.len);wall(tw,0,tw.len);wall(te,0,te.len);window(te,1.7,8.4,.85,4.2);window(tw,1.7,8.4,.85,4.2);
 tran.disc(5.45,11,2.35,.02,13,maroon);tran.disc(5.45,11,2.05,.05,A.rose,[1.3,1.3,1.3],true);tran.hoop(5.45,11,2.05,.14,.02,.16,deep);tran.hoop(5.45,11,2.32,.12,.02,.12,gold,terra);
 // West wall, paired windows and a rear gallery with raked pews.
 wall(west,0,S-N,H);wall(west,S-N,west.len,9.3);west.poly([[S-N,9.3],[west.len,9.3],[S-N+.7,13.4],[S-N,13.4]],0,A.dots,cream,1.6);west.rect(0,S-N,H-.1,H+.8,0,13,terra);
 for(const u of [-5.15,-3.25])window(west,u-N,8.1,1.25,4.6,[1.35,1.35,1.4]);
 const lofts=(d0,d1,u0,u1)=>{B((d0+d1)/2,(u0+u1)/2,4.35,d1-d0,u1-u0,.3,deep)};
 function front(f,x0,x1,h=4.35){
  const n=Math.max(1,Math.round((x1-x0)/1.9));
  for(let i=0;i<n;i++){const l=x0+(x1-x0)*i/n,r=x0+(x1-x0)*(i+1)/n;f.poly([[l,h+.1,0,1],[r,h+.1,1,1],[r,h+1.05,1,0],[l,h+1.05,0,0]],.08,A.front,white);f.box((l+r)/2,h+.42,.07,.3,.08,.16,gold);f.box((l+r)/2,h+.7,.1,.17,.17,.1,lamp)}
  f.box((x0+x1)/2,h+1.05,x1-x0,.16,-.12,.36,oak);f.box((x0+x1)/2,h-.12,x1-x0,.24,-.05,.25,oak)
 }
 lofts(W,6.1,N,S);front(frame([6.1,N],[6.1,S],[9,0]),0,S-N);
 for(let i=0;i<4;i++){B(4.9-i*1.05,btMid,4.65,1.05,14.6,.28*(i+.2),plank);for(const m of [-1,1])pew(4.95-i*1.05,btMid+m*3.9,6.2,4.65+.28*(i+.2))}
 for(const u of [-8.9,-5.9,-2.5,.5]){shaft(5.8,u,0,4.25,.13,maroon);B(5.8,u,4.0,.42,.42,.3,gold);solid(5.8,u,.2,.2)}
 // Transept gallery: timber screen beneath, silver pipes and walnut cases above.
 lofts(18.2,29.1,-15.2,-11.9);const loft=frame([18.2,-11.9],[29.1,-11.9],[23,0]);front(loft,0,10.9);
 loft.rect(0,10.9,0,4.25,-.25,13,deep);solid(23.65,-13.6,10.9,3.2);
 for(let i=0;i<46;i++)loft.box(.25+i*.226,.9,.1,2.9,-.25,.12,i%2?oak:shade(oak,1.25));for(const h of [.75,3.85])loft.box(5.45,h,10.9,.16,-.25,.2,oak);
 function pipes(d,u,l,n,h0,shape,r=.085){for(let i=0;i<n;i++){const t=(i+.5)/n,v=shape(t);shaft(d+l*t,u+(i%2)*.09,h0,.32,.03,pipe,6,r);shaft(d+l*t,u+(i%2)*.09,h0+.32,v,r,shade(pipe,.9+.16*(i%3)/2),6);const q=P(d+l*t,u+(i%2)*.09+r+.006,h0+.42);cube(...q,.07,.02,.1,13,[.2,.21,.22],28.5*PI/180)}}
 pipes(18.6,-12.8,3.6,22,5.1,t=>4.3-3.3*t);pipes(18.6,-13.6,3.2,16,5.1,t=>5.2-2.6*t,.11);
 pipes(26.9,-12.6,2,16,5.0,t=>.5+1.5*t,.05);pipes(23,-13.4,2.6,16,7.1,t=>2.6-1.9*t,.06);
 B(24,-13.2,4.65,3,.9,2.4,honey);B(24,-12.7,6.95,3.2,.3,.22,oak);B(24.2,-12.55,4.65,1.6,.5,.95,oak);B(24.2,-12.3,5.6,1.45,.42,.07,cream);for(let k=0;k<3;k++)B(24.2,-12.45-.1*k,5.67+.08*k,1.2,.12,.03,white);
 for(let i=0;i<9;i++)B(25.75+i*.29,-14.1,4.65,.28,1.5,4.6-.02*i,shade(i%2?oak:honey,.8));
 // South arcade of 1893: two broad pointed arches with gilt leaf on the edges.
 const K=.62,spans=[[6.35,17.55],[18.35,28.95]];
 for(const f of [arcade,back]){
  const face=f===arcade;
  for(const [l,r] of spans){
   const m=(l+r)/2-W,w=r-l-1.0;f.over(l-W-.4,r-W+.4,m,w,6.1,K,6.1,face?H:13.4,0,A.dots,face?blue:cream,face?2.4:1.6);
   f.ring(m,w,6.1,K,.34,-.375,.1,maroon,null);f.ring(m,w+.68,6.1,K,.16,0,.13,gold,terra);
   if(face){const e=btArch(w+.34,K,14);for(let i=1;i<e.length-1;i++)f.box(m+e[i][0],6.1+e[i][1]-.09,.17,.17,.1,.05,gold)}
  }
  // Under the west gallery the aisle opens through a plain beam.
  f.rect(0,5.2,3.9,face?H:13.4,0,A.dots,face?blue:cream,1.6);f.box(2.6,3.75,5.2,.3,-.375,.5,oak);
  if(face){f.box(14.2,H-.5,28.5,.5,0,.3,terra);f.box(14.2,H-.56,28.5,.09,0,.36,gold)}
 }
 for(const d of [5.98,17.95,29.05]){
  const u=S+.375;B(d,u,0,1.3,1.1,1.1,deep);B(d,u,1.1,1.36,1.16,.14,oak);solid(d,u,1.2,1);
  for(const [x,y] of [[-.42,-.3],[.42,-.3],[-.42,.3],[.42,.3],[0,0]])shaft(d+x,u+y,1.24,4.3,x?.2:.34,x?maroon:shade(maroon,1.2),10);
  B(d,u,1.24,1.2,1,.22,gold);B(d,u,5.45,1.25,1.02,.3,gold);for(let k=0;k<10;k++)B(d-.56+(k%5)*.28,u+(k<5?-.52:.52),5.5,.15,.12,.3,shade(gold,k%2?1.1:.8));B(d,u,5.78,1.45,1.18,.32,terra);
  B(d,u,6.1,.95,.76,d>20?H-6.1:H-6.1,maroon)
 }
 // Aisle: porch doorway, windows, raised side pews and an upper gallery.
 const Q=btSouth-W;
 south.over(0,Q+1.7,Q,2.76,2.75,.72,2.5,6.7,0,A.dots,cream,1.6);for(const [l,r] of [[0,Q-1.38],[Q+1.38,Q+1.7]])south.rect(l,r,0,2.76,.09,13,deep);
 south.rect(0,Q+1.7,6.7,9.3,0,A.dots,cream,1.6);south.ring(Q,2.76,2.75,.72,.22,-.45,.14,maroon,terra,0);
 wall(south,Q+1.7,south.len,9.3);
 for(let j=0;j<4;j++){const x=9.6+j*3.35-1.7-W;window(south,x,2.75,1.1,2.3);window(south,x,5.6,1.15,3)}
 lofts(6.1,E,6.6,9.05);front(frame([6.1,6.6],[E,6.6],[9,0]),0,E-6.1);
 for(let i=0;i<8;i++){const d=7+i*3;shaft(d,6.7,0,4.3,.09,oak);solid(d,6.7,.1,.1)}
 for(let i=0;i<6;i++)B(8.2+i*3.6,8,4.65,3.1,.45,.5,oak);
 east.rect(S-N,9.05-N,2.5,14,0,A.dots,cream,1.6);east.rect(S-N,9.05-N,0,2.5,.05,13,deep);
 // Sloping boarded ceiling over the aisle.
 for(let i=0;i<8;i++){const d=W+i*(E-W)/8,e=W+(i+1)*(E-W)/8;quad(P(d,9.05,9.3),P(e,9.05,9.3),P(e,S+.7,13.4),P(d,S+.7,13.4),A.coffer,[.95,.92,.88],2,3);B(d+.07,8.95,9,.16,.3,.4,terra)}
 // Main ceiling: blue-green coffers between terracotta beams and coved sides.
 const n=14,L=(E-W)/n,c0=N+1.25,c1=S-1.25;
 for(let i=0;i<n;i++){
  const d=W+i*L,e=d+L;
  for(let j=0;j<6;j++){const u=c0+(c1-c0)*j/6,v=c0+(c1-c0)*(j+1)/6;for(const q of [[[d,u,0,0],[e,u,1,0],[e,v,1,1]],[[d,u,0,0],[e,v,1,1],[d,v,0,1]]])for(const [x,y,s,t] of q)vertex(P(x,y,H+.75),s,t,A.coffer,[1.02,1.05,1.05])}
  B(d,btMid,H+.52,.16,c1-c0,.24,terra);B(d,btMid,H+.5,.07,c1-c0,.03,gold);
  if(i%3===1)for(let j=0;j<3;j++)B(d+L/2,c0+(c1-c0)*(j+.5)/3+.6,H+.7,.2,.2,.05,lamp);
  for(const [u,v] of [[N,c0],[S,c1]]){
   // Cove in two facets with ornate square panels.
   const m=(u*.62+v*.38);
   for(const [x,h,y,k] of [[u,H-.05,m,H+.5],[m,H+.5,v,H+.75]])for(const q of [[[d,x,h,0,0],[e,x,h,1,0],[e,y,k,1,1]],[[d,x,h,0,0],[e,y,k,1,1],[d,y,k,0,1]]])for(const [a,b,t,s,r] of q)vertex(P(a,b,t-.02),s,r,A.coffer,[1.25,1.12,.75]);
   B(d,(u+v)/2,H+.3,.2,1.2,.14,gold)
  }
 }
 for(let j=1;j<6;j++){const u=c0+(c1-c0)*j/6;B((W+E)/2,u,H+.56,E-W,.15,.2,terra);B((W+E)/2,u,H+.53,E-W,.06,.03,gold)}
 for(const u of [c0,c1])B((W+E)/2,u,H+.5,E-W,.22,.26,terra);
 // Transept ceiling sits a little lower.
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){const d=18.2+i*2.18,e=d+2.18,u=-15.2+j*1.73,v=u+1.73;for(const q of [[[d,u,0,0],[e,u,1,0],[e,v,1,1]],[[d,u,0,0],[e,v,1,1],[d,v,0,1]]])for(const [x,y,s,t] of q)vertex(P(x,y,H-.02),s,t,A.coffer,white)}
 B(23.65,N,H-.75,10.9,.5,.9,terra);B(23.65,N+.26,H-.4,10.9,.06,.16,gold);
 // Chancel arch: damask spandrels, painted cross and Trinity shield.
 const AW=11.2,AS=6.2,AK=.6,ax=btMid-N;
 east.over(.3,S-N-.3,ax,AW,AS,AK,AS,H-.5,0,A.damask,white,1.7);
 for(const [l,r] of [[0,ax-AW/2],[ax+AW/2,S-N]]){east.rect(l,r,2.5,AS,.02,A.dots,cream,1.6);east.rect(l,r,0,2.5,.1,13,deep);east.box((l+r)/2,2.42,r-l,.13,0,.24,oak);east.poly([[l,5.75,0,1],[r,5.75,1,1],[r,6.3,1,0],[l,6.3,0,0]],.05,A.frieze,white)}
 east.rect(0,S-N,H-.55,H+.8,0,13,terra);east.box(ax,H-.5,S-N,.5,0,.3,terra);east.box(ax,H-.56,S-N,.09,0,.36,gold);
 for(const x of [.15,S-N-.15])east.box(x,2.5,.36,H-3,.02,.12,maroon);
 for(const [h,v,q] of [[H-.72,.22,gold],[H-1.0,.22,maroon]])east.box(ax,h,S-N-.6,v,.02,.06,q);
 east.ring(ax,AW,AS,AK,.42,-.5,.14,maroon,null,0);east.ring(ax,AW+.84,AS,AK,.2,0,.17,gold,terra);east.ring(ax,AW+1.24,AS,AK,.13,0,.1,pale);
 {const e=btArch(AW+.42,AK,18);for(let i=1;i<e.length-1;i++)east.box(ax+e[i][0],AS+e[i][1]-.07,.13,.13,.14,.03,pale)}
 {const x=ax+5.55,y=12.9;east.hoop(x,y,.55,.16,.03,.07,[.25,.42,.44]);for(const [w,v] of [[1.9,.34],[.34,1.9]])east.box(x,y-v/2,w,v,.05,.04,gold);for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])east.disc(x+i*.86,y+j*.86,.24,.1,13,gold);east.disc(x,y,.26,.11,13,maroon)}
 {const x=ax-5.55,y=12.9;for(const [i,j] of [[0,.5],[-.5,-.4],[.5,-.4]]){east.disc(x+i,y+j,.3,.06,13,gold);east.disc(x+i,y+j,.2,.07,13,maroon)}east.hoop(x,y-.05,.68,.13,.03,.08,terra,gold)}
 // Apse: steps, oak wainscot, short organ, five windows and a ribbed vault of stars.
 for(let i=0;i<6;i++){const d=27.2+i*.42;B((d+E+.4)/2,btMid,0,E+.4-d,11.05,.17*(i+1),shade([.80,.68,.50],i%2?.96:1.05));solid}
 const R=5.95,top=1.02,V=[-90,-54,-18,18,54,90].map(t=>[31.2+R*Math.cos(t*PI/180),btMid+R*Math.sin(t*PI/180)]),ring=[[E,btMid-R],...V,[E,btMid+R]];
 for(let i=1;i<ring.length;i++){const [p,q]=[ring[i-1],ring[i]];for(const [d,u] of [p,q,[E,btMid]])vertex(P(d,u,top+.005),d,u,13,shade(honey,.93))}
 for(let i=0;i<26;i++){const u=btMid-5.4+i*.42,r=Math.sqrt(Math.max(0,33-(u-btMid)**2));deck(E+.4,31+r*.93,u,u+.02,top+.012,shade(honey,.55))}
 const crown=[30.6,btMid];
 ring.slice(1).forEach((q,i)=>{
  const p=ring[i],f=frame(p,q,[30,btMid]),l=f.len,long=l>3;
  f.rect(0,l,top,4.7,.05,13,shade(honey,.82));
  const k=Math.max(1,Math.round(l/.74)),w=l/k;
  for(let j=0;j<k;j++){f.box((j+.5)*w,top+.2,w*.78,1.3,.05,.05,honey);f.box((j+.5)*w,top+1.68,w*.78,1.05,.05,.05,shade(honey,1.1));if(long)for(let t=0;t<2;t++)f.box((j+.5)*w+(t-.5)*w*.36,4,w*.3,.52,.05,.05,[1.4,1.1,.62])}
  f.box(l/2,4.66,l,.18,0,.34,oak);f.box(l/2,top,l,.2,0,.16,oak);
  f.rect(0,l,4.8,11.2,0,A.dots,[1.03,.98,.86],1.6);
  f.poly([[0,6.35,0,1],[l,6.35,l/2.4,1],[l,6.85,l/2.4,0],[0,6.85,0,0]],.02,A.frieze,white);
  for(const h of [5.6,8.4,10.2]){f.rect(0,l,h,h+.12,.016,13,h===8.4?gold:terra)}
  if(long){window(f,l/2,7.15,1.05,5.3,[1.45,1.5,1.55]);shaftAt(p,7.9,3.4)}
  // Wall ribs turn into the vault.
  const g=(t,s)=>{const e=[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s],r=Math.cos(t*PI/2);return P(crown[0]+(e[0]-crown[0])*r,btMid+(e[1]-btMid)*r,10.4+3.35*Math.sin(t*PI/2))};
  for(let j=0;j<8;j++)for(let s=0;s<(long?2:1);s++){const m=long?2:1,a=g(j/8,s/m),b=g(j/8,(s+1)/m),c=g((j+1)/8,(s+1)/m),d=g((j+1)/8,s/m),u=l/m/1.9,r=j*.36,v=r+.36;
   for(const [z,x,y] of [[a,0,r],[b,u,r],[c,u,v],[a,0,r],[c,u,v],[d,0,v]])vertex(z,x,y,A.stars,[1.05,1.05,1.05])}
  if(long||i===5){for(let j=0;j<8;j++){const a=g(j/8,0),b=g((j+1)/8,0);for(const [o,c] of [[.13,terra],[.05,gold]]){const e=[-(q[1]-p[1])/l*0,0];const x=(q[0]-p[0])/l*o,z=(q[1]-p[1])/l*o,dx=x*battell.c-z*battell.s,dz=x*battell.s+z*battell.c,y=o===.13?-.06:-.12;quad([a[0]-dx,a[1]+y,a[2]-dz],[a[0]+dx,a[1]+y,a[2]+dz],[b[0]+dx,b[1]+y,b[2]+dz],[b[0]-dx,b[1]+y,b[2]-dz],13,c)}}}
 });
 function shaftAt(p,h,v){const d=p[0]+(30.6-p[0])*.05,u=p[1]+(btMid-p[1])*.05;shaft(d,u,h,v,.09,shade(gold,.9),8);B(d,u,h+v,.34,.34,.24,gold);B(d,u,h-.22,.28,.28,.24,gold)}
 B(...crown,13.35,.7,.7,.32,gold);B(...crown,12.95,.36,.36,.42,terra);
 // Cross on the center panel, communion table, lectern, choir chairs, short pipes.
 const mid=frame(ring[3],ring[4],[30,btMid]);mid.box(mid.len/2,top+.25,1.9,3.1,.05,.1,shade(honey,1.12));mid.box(mid.len/2,top+1.25,.1,1.35,.15,.05,deep);mid.box(mid.len/2,top+2.05,.72,.1,.15,.05,deep);
 for(const [i,f0] of [[2,1],[3,0],[4,-1]]){const p=ring[i],q=ring[i+1],m=f0?20:26;for(let j=0;j<m;j++){const t=(j+.5)/m,v=f0?.35+1.15*(f0>0?t:1-t):2.1-2.6*Math.abs(t-.5),d=p[0]+(q[0]-p[0])*t,u=p[1]+(q[1]-p[1])*t;shaft(d+(30.6-d)*.07,u+(btMid-u)*.07,4.84,v,.05,shade(pipe,.88+.1*(j%3)),6)}}
 for(const m of [-1,1])for(let i=0;i<4;i++){const d=30.2+i*.85,u=btMid+m*4;B(d,u,top,.6,.55,.46,oak);B(d,u+m*.27,top+.46,.6,.07,.6,oak);B(d,u,top+.46,.52,.48,.06,[.16,.42,.38])}
 solid(31.5,btMid-4.1,3.6,.7);solid(31.5,btMid+4.1,3.6,.7);
 // Communion table on the rug, with a cloth and two candles.
 B(23.4,btMid,.9,.95,2.5,.1,honey);for(const m of [-1,1]){B(23.4,btMid+m*1.05,.02,.8,.16,.88,honey);B(23.4,btMid+m*.95,1.0,.13,.13,.05,gold);shaft(23.4,btMid+m*.95,1.05,.42,.035,cream,6);B(23.4,btMid+m*.95,1.47,.03,.03,.09,lamp)}
 B(23.4,btMid,1.0,.98,1.1,.012,white);solid(23.4,btMid,1,2.6);
 B(26.2,btMid+3.9,0,1.5,1.5,.34,oak);B(26.2,btMid+3.9,.34,.62,.72,.95,deep);B(26.1,btMid+3.9,1.29,.72,.8,.08,oak);solid(26.2,btMid+3.9,1.5,1.5);
 // Grand piano by the transept.
 {const p=[[19.6,-10.9],[21.9,-10.9],[22,-10.2],[21.2,-9.5],[19.6,-9.35]],k=[.055,.055,.06];for(const [h,c] of [[.72,k],[1.02,shade(k,1.8)]])for(let i=1;i<4;i++)for(const j of [0,i,i+1])vertex(P(...p[j],h),0,0,13,c);
 p.forEach((q,i)=>{const r=p[(i+1)%5];quad(P(...q,.72),P(...r,.72),P(...r,1.02),P(...q,1.02),13,shade(k,1.4))});for(const q of [[19.8,-10.7],[19.8,-9.6],[21.6,-10.5]])B(...q,0,.1,.1,.72,k);B(19.42,-10.12,.7,.36,1.4,.06,cream);B(18.8,-10.1,0,.42,.8,.5,k);solid(20.8,-10.2,2.6,1.6)}
 // Oak pews with paneled ends, cushions and hymnals in the racks.
 function pew(d,u,w,h=0,books=false){
  B(d,u,h+.42,.44,w,.055,oak);B(d,u,h+.475,.4,w-.1,.03,[.33,.12,.12]);
  quad(P(d-.23,u-w/2,h+.42),P(d-.23,u+w/2,h+.42),P(d-.34,u+w/2,h+.98),P(d-.34,u-w/2,h+.98),13,shade(oak,1.12));
  quad(P(d-.28,u-w/2,h+.3),P(d-.28,u+w/2,h+.3),P(d-.39,u+w/2,h+.98),P(d-.39,u-w/2,h+.98),13,shade(oak,.8));B(d-.36,u,h+.96,.1,w,.05,shade(oak,1.3));
  for(const m of [-1,1]){B(d-.08,u+m*w/2,h,.62,.06,.72,shade(oak,.92));B(d-.3,u+m*w/2,h+.72,.18,.065,.3,oak);B(d-.08,u+m*(w/2+.033),h+.16,.36,.01,.4,deep)}
  if(books)for(let k=0;k<6;k++)B(d-.43,u-w/2+.5+k*(w-1)/5,h+.62,.035,.14,.2,k%3?[.45,.09,.1]:[.1,.17,.36])
 }
 for(let i=0;i<11;i++){const d=7.6+i*1.0;pew(d,-7.75,4.6,0,true);pew(d,-.75,4.6,0,true)}
 solid(12.5,-7.75,10.9,4.6);solid(12.5,-.75,10.9,4.6);
 for(let i=0;i<7;i++)if(Math.abs(8+i*2.9-18)>1.3)pew(8+i*2.9,7.7,1.6);
 solid(17,7.9,20,1.9);
 // Iron ring chandeliers on long chains, each with an alabaster bowl.
 for(const [d,u] of [[9.5,-8],[9.5,-.4],[20,-8],[20,-.4]]){
  B(d,u,9.2,.035,.035,H-8.6,iron);
  for(let j=0;j<12;j++){const q=(k,r,h)=>P(d+r*Math.cos(k*PI/6),u+r*Math.sin(k*PI/6),h);quad(q(j,.78,7.9),q(j+1,.78,7.9),q(j+1,.78,8.16),q(j,.78,8.16),13,j%2?iron:gold);quad(q(j,.7,7.92),q(j+1,.7,7.92),q(j+1,.12,7.35),q(j,.12,7.35),13,[1.5,1.38,1.1]);
   const [x,y,z]=q(j,.78,8.16);cube(x,y,z,.05,.05,.2,13,cream,.5);cube(x,y+.2,z,.1,.1,.15,13,lamp,.5);if(j%3===0)quad(q(j,.78,8.16),q(j+.15,.78,8.16),P(d,u,9.3),P(d,u,9.3),13,iron)}
 }
 // Bronze tablets along the dado and by the doors.
 for(const x of [9.98,13.1])north.box(x,4.25,.6,.8,0,.05,[.33,.25,.13]);
 // People who belong here: an organist, a pianist, readers and a flower arranger.
 const here=()=>{const q=battellLocal(player.x,player.z);return !!q&&battellPass(player.x,player.z)>0},who=(p,q,job,o)=>castAt(P(...p),P(...q),job,{when:here,...o});
 who([24.2,-11.75,4.65-.05],[24.2,-13,4.6],'type',{sit:.5,table:.95});
 who([18.8,-10.1,0],[20,-10.1,0],'type',{sit:.5,table:.72,coat:[.09,.09,.11]});
 for(const [i,u,job] of [[2,-6.6,'read'],[4,-9,'read'],[4,.3,'talk'],[4,-.6,'talk'],[7,-2,'read'],[8,-7.2,'write'],[9,1,'phone']])who([7.55+i,u,0],[12+i,u,0],job,{sit:.49,table:.62});
 who([26.0,btMid-1.5,0],[23.9,btMid-.5,0],'browse',{});
 who([4.3,5.2,0],[btSouth,9,0],'wait',{});
 who([25.2,btMid+3.9,0],[27,btMid+3.9,0],'read',{table:1.3})
}
