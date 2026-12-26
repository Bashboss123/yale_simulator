// Periodical Reading Room, Gates Classroom and the Manuscripts and Archives Reading Room.
// Looked at: your.yale.edu/youryale/2025-01-13-up-above-the-world-so-high (both ceilings),
// news.yale.edu/2018/02/06/history-comes-alive-renovated-manuscripts-and-archives-department,
// onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/mssa and /page/readingrooms.
// All artwork is generated here.
function northArt(){
 const c=document.createElement('canvas');c.width=c.height=512;
 const g=c.getContext('2d'),fill=(x,y,w,h,C)=>{g.fillStyle=C;g.fillRect(x,y,w,h)};
 fill(0,0,512,256,'#ede2c8');
 g.fillStyle='#413630';g.font='bold 30px Georgia';g.textAlign='center';g.fillText('Yale Daily News',256,37);
 fill(14,47,484,2,'#332c2a');g.font='bold 16px Georgia';g.fillText('New Haven    /    Campus Edition',256,67);
 for(let i=0;i<5;i++)for(let j=0;j<28;j++){
  fill(15+98*i,78+6*j,j%8===7?57:85-(j*i%6),3,'#78746a')
 }
 fill(110,79,187,94,'#a8a99d');
 for(let j=0;j<12;j++)fill(110+15*j,118-j%4*6,13,55+j%4*6,'#5f615e');
 fill(187,91,28,82,'#454036');fill(188,88,4,12,'#454036');fill(211,88,4,12,'#454036');
 fill(0,256,512,256,'#9e5334');
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
  g.save();g.translate(32+64*i,288+64*j);
  for(let n=0;n<6;n++){
   g.rotate(Math.PI/3);g.fillStyle='#e8bd78';g.beginPath();g.ellipse(0,16,5,10,0,0,2*Math.PI);g.fill();
   fill(-1,0,2,31,'#f2d8a0')
  }
  g.restore()
 }
 return g.getImageData(0,0,512,512)
}
// Part of the sheet made by northArt: 0 is a newspaper, 1 the painted web of a vault.
function northSwatch(A,B,C,D,row,tint=white){
 const put=(p,U,V)=>vertex(p,.01+.98*U,row*.5+.01+.48*V,67,tint);
 put(A,0,0);put(B,1,0);put(C,1,1);put(A,0,0);put(C,1,1);put(D,0,1)
}
// Bookcases with glass doors, set flush in panelling: books, a grid of bars, a frame.
function northCase(k,f,x,w,h0,h1,o){
 k.face(f,x-w/2,x+w/2,h0,h0,h1,h1,o-.05,[.05,.04,.035],13,1);
 quad(f.at(x-w/2,h0,o-.03),f.at(x+w/2,h0,o-.03),f.at(x+w/2,h1,o-.03),f.at(x-w/2,h1,o-.03),56,[.78,.84,.95],Math.max(1,Math.round(w/2)),(h1-h0)/2);
 const n=Math.max(2,Math.round(w/.42)),m=Math.max(3,Math.round((h1-h0)/.46));
 for(let j=0;j<=n;j++){const X=x-w/2+j*w/n;if(j===0||j===n)f.box(clamp(X,x-w/2+.05,x+w/2-.05),h0,.1,h1-h0,o-.03,.09,smlOak);else k.face(f,X-.013,X+.013,h0,h0,h1,h1,o,smlIron,13,1)}
 for(let j=0;j<=m;j++){const y=h0+j*(h1-h0)/m;if(j===0||j===m)f.box(x,clamp(y,h0,h1-.09),w,.09,o-.03,.09,smlOak);else k.face(f,x-w/2,x+w/2,y-.011,y-.011,y+.011,y+.011,o,smlIron,13,1)}
}
// The former Rare Book Room after its 2018 renovation. Panelling and glazed cases
// line both long sides, an iron-railed gallery runs round them, twin arches with
// wrought gates close one end and a carved oak screen the other.
function manuscriptsReading(i,a,b,c,d,t,B,P,slab,stop){
 const k=smlKit(i,B,P,stop),{west:w,east:e,south:S,north:N}=k,m=(a+c)/2,deck=3.2,top=6.1,H=9.3,inside=inRoom(i),tone=[.92,.76,.60],oak=[.50,.30,.16];
 k.carpet([.71,.51,.27]);
 const n=7,g=(d-b)/n,high=[];for(let j=0;j<n;j++)for(const s of [-.42,.42])high.push({x:b+(j+.5)*g+s,w:.66,h:6.65,top:8.2,rise:.34});
 for(const f of [w,e]){
  const holes=f===e?high:[];
  k.panelling(f,deck,{o:.24,tone,carved:false});k.skin(f,deck,top,.24,tone,{id:linOak,sc:1.5});k.skin(f,top,H,.2,smlPlaster,{holes});
  k.rail(f,top,.1,.1,.32,smlOak,[]);k.crest(f,b+.1,d-.1,top+.1,.4,smlOak,.09,.2);
  if(f===e)for(const q of high)k.glazed(f,q,{o:.2,lights:1,bars:[7.4]});
  for(let j=0;j<n;j++){const x=b+(j+(f===e?.28:.6))*g;northCase(k,f,x,1.72,.32,deck-.34,.31);northCase(k,f,x,1.72,deck+.3,top-.2,.31)}
  // Gallery: a moulded edge on brackets, small lights beneath and an iron railing.
  const m2=(b+d)/2,l=d-b-.4;
  f.box(m2,deck,l,.13,.2,.92,oak);f.box(m2,deck+.13,l,.05,.2,.98,shade(oak,1.15));f.box(m2,deck-.12,l,.12,.2,.8,shade(oak,.82));
  for(const h of [.3,1.1])f.box(m2,deck+h,l,.032,1.06,.032,smlIron);
  const bars=Math.round(l/.22);for(let j=0;j<=bars;j++)smlRod(f,b+.2+j*l/bars,deck+.18,.94,1.075,j%9?.018:.045);
  for(let j=0;j<n*2;j++){
   const x=b+(j+.5)*g/2;f.box(x,deck-.3,.12,.2,.24,.5,shade(oak,.85));
   if(j%2)smlTurned((u,v,h)=>f.at(x+.6+u,h,.62+v),0,0,8,[[deck-.19,.03],[deck-.19,.1,smlWarm],[deck-.12,.12,smlIron]]);
   // Scrolls in the railing.
   for(const s of [-1,1])for(let q=0;q<5;q++){const r=(q,z)=>f.at(x+s*(.02+.12*Math.sin(q*PI/5)+z),deck+.32+q*.15,1.08);quad(r(q,0),r(q,.018),r(q+1,.018),r(q+1,0),13,smlIron)}
  }
  f.block(m2,l,.36)
 }
 // Buff stone end wall and its two arches, each a pair of leaded lights over a gate.
 const arches=[-2.05,2.05].map(s=>({x:m+s,w:2.9,h:.1,top:4.6,rise:2.15}));
 k.skin(S,.05,H,.26,[1.06,1,.86],{id:smlAshlar,sc:4,holes:arches});
 for(const q of arches){
  k.glazed(S,q,{o:.26,lights:2,bars:[3.15,4.7],glass:[.62,.70,.82]});
  for(let j=0;j<=16;j++)smlRod(S,q.x-1.36+j*.17,.1,3.05,.21,.024);for(let j=0;j<8;j++)S.box(q.x,.3+j*.4,2.8,.025,.2,.025,smlIron);
  for(let j=0;j<8;j++)for(let r=0;r<6;r++)if((j+r)%2){const x=q.x-1.19+j*.34,y=.7+r*.4;quad(S.at(x-.075,y,.235),S.at(x,y-.075,.235),S.at(x+.075,y,.235),S.at(x,y+.075,.235),13,smlIron)}
  for(let j=0;j<16;j++){const x=q.x-1.36+(j+.5)*.17;quad(S.at(x-.02,3.2,.21),S.at(x+.02,3.2,.21),S.at(x,3.2+(j%2?.24:.4),.21),S.at(x,3.2+(j%2?.24:.4),.21),13,smlIron)}
  for(const s of [-1,1])smlTurned((u,v,h)=>S.at(q.x+s*1.62+u,h,.3+v),0,0,8,[[.05,.2],[.3,.2,smlPaleStone],[.36,.11,smlPaleStone],[4.5,.11,shade(smlPaleStone,.95)],[4.56,.2,smlPaleStone],[4.72,.2,smlPaleStone]])
 }
 // The oak screen over the entrance: pierced parapet, nine cusped arches, finials.
 const D=N.doors[0],l0=a+.25,l1=c-.25,arc=[],step=(l1-l0)/9;for(let j=0;j<9;j++)arc.push({x:l0+(j+.5)*step,w:step-.24,h:4.18,top:4.95,rise:.42});
 k.panelling(N,deck,{o:.24,tone,carved:false});k.skin(N,deck,H,.2,smlPlaster);
 for(const [l,r] of [[a+.5,D.x-D.w/2-.3],[D.x+D.w/2+.3,c-.5]])northCase(k,N,(l+r)/2,r-l-.3,.32,deck-.34,.31);
 N.box(m,deck,l1-l0,.16,.2,.98,oak);N.box(m,deck+.16,l1-l0,.08,.2,1.08,shade(oak,1.15));
 k.skin(N,deck+.2,5.72,1.12,tone,{id:linOak,sc:.75,holes:arc,from:l0,to:l1});k.skin(N,deck+.2,5.72,1.02,shade(tone,.7),{holes:arc,from:l0,to:l1});
 for(const q of arc){
  for(let j=0;j<8;j++){const A=q.x-q.w/2+j*q.w/8,Z=A+q.w/8;quad(N.at(A,smlArch(q,A),1.02),N.at(Z,smlArch(q,Z),1.02),N.at(Z,smlArch(q,Z),1.15),N.at(A,smlArch(q,A),1.15),13,shade(oak,.8));quad(N.at(A,smlArch(q,A),1.15),N.at(Z,smlArch(q,Z),1.15),N.at(Z,smlArch(q,Z)+.07,1.15),N.at(A,smlArch(q,A)+.07,1.15),13,shade(oak,1.2))}
  N.box(q.x,3.52,q.w,.52,1.12,.02,shade(oak,.62));for(const r of [0,1])for(let j=0;j<4;j++){const z=j*PI/2+r*PI/4,R=.14+r*.03,X=q.x+R*Math.cos(z),Y=3.78+R*Math.sin(z);quad(N.at(X-.07,Y,1.15),N.at(X,Y-.07,1.15),N.at(X+.07,Y,1.15),N.at(X,Y+.07,1.15),13,shade(oak,r?1.1:1.35))}
 }
 N.box(m,4.08,l1-l0,.09,1.08,.12,shade(oak,1.15));N.box(m,5.72,l1-l0,.14,.98,.24,shade(oak,1.1));k.crest(N,l0,l1,5.86,1.15,oak,.2,.3);
 for(let j=0;j<=9;j++){const x=clamp(l0+j*step,l0+.07,l1-.07);N.box(x,deck+.2,.13,2.5,1.1,.12,shade(oak,1.08));smlTurned((u,v,h)=>N.at(x+u,h,1.16+v),0,0,4,[[5.86,.07],[6.05,.05,oak],[6.1,.085,oak],[6.42,0,shade(oak,1.15)]])}
 // Cream coffers between ochre beams, with a small painted medallion in each.
 const beam=[.80,.655,.42],field=[.93,.86,.70];
 slab(a,b,c-a,d-b,H,field);
 for(let j=0;j<=n;j++){const z=clamp(b+j*g,b+.2,d-.2);B(m,z,H-.5,c-a,.4,.5,beam);B(m,z,H-.2,c-a,.62,.1,shade(beam,1.12));B(m,z,H-.54,c-a,.24,.05,shade(beam,.84))}
 for(const u of [a+.25,m-1.6,m+1.6,c-.25]){B(u,(b+d)/2,H-.42,.36,d-b,.42,shade(beam,.95));B(u,(b+d)/2,H-.18,.56,d-b,.09,shade(beam,1.1))}
 for(let j=0;j<n;j++)for(const u of [m-3.1,m,m+3.1]){const z=b+(j+.5)*g,o=(r,s,h,C)=>{for(let q=0;q<10;q++){const A=q*PI/5,Z=A+PI/5;quad(P(u,z,H-h),P(u,z,H-h),P(u+r*Math.cos(A),z+s*Math.sin(A),H-h),P(u+r*Math.cos(Z),z+s*Math.sin(Z),H-h),13,C)}};o(.62,.42,.01,shade(beam,.96));o(.52,.33,.02,field);o(.3,.17,.03,[.66,.46,.32])}
 for(const u of [m-1.95,m+1.95])for(let j=0;j<5;j++)smlTubes(P,u,b+(j+.72)*g*1.29,5.35,H-.4,.4);
 // Reading tables on the courtyard side leave the aisle clear.
 const wood=[.49,.285,.15],leather=[.25,.145,.105];
 const place=(u,z,turn,job)=>{smlChair((x,y,h,q,l,t,C)=>B(u+y,z+turn*x,h,l,q,t,C),.062,.45,wood,leather);B(u,z+turn*.2,.72,.36,.05,.24,leather);if(job)castAt(P(u,z,.05),P(u,z-turn,.05),job,{sit:.47,table:.78,when:inside})};
 const jobs=['read','type','write','read','type'];
 const desk=(u,z,w,q)=>{
  smlTable(B,u,z,w,1.2,wood,.78);stop(u,z,w,2.1);
  for(const s of [-1,1])for(const f of [-1,1])place(u+s*w*.24,z+f*.86,f,(q*3+(s>0?1:0)+(f>0?2:0))%5<2?jobs[(q+(s>0?2:0)+(f>0?1:0))%5]:null);
  // Archive boxes and an open folder.
  B(u-.1,z-.05,.78,.13,.4,.27,[.42,.46,.47]);B(u+.06,z-.03,.78,.13,.4,.27,[.47,.51,.52]);B(u-.12,z+.17,.86,.05,.012,.1,[.93,.91,.84]);
  B(u+w*.24,z+.3,.78,.5,.36,.012,[.85,.76,.55]);B(u+w*.22,z+.3,.792,.34,.27,.008,[.96,.92,.82])
 };
 [2.9,6.1,9.3,12.5,15.7,18.9].forEach((z,q)=>desk(45.45,z,2.35,q));
 [3.4,6.7].forEach((z,q)=>desk(50.75,z,2.0,q+2));
 // The staff desk faces the readers from the window side.
 const X=50.1,z0=10.4,z1=19.8,M=(z0+z1)/2;
 B(X,M,.06,.7,z1-z0,.1,[.1,.09,.085]);B(X,M,.16,.66,z1-z0,.86,oak);B(X,M,1.02,.82,z1-z0+.1,.05,shade(oak,1.12));B(X+.55,M,.71,.55,z1-z0,.04,[.31,.26,.24]);stop(X+.15,M,1.25,z1-z0+.1);
 for(let j=0;j<10;j++)B(X-.335,z0+(j+.5)*(z1-z0)/10,.26,.02,(z1-z0)/10-.18,.66,shade(oak,.86));
 for(const [z,job] of [[12.4,'type'],[15.1,'phone'],[17.8,'type']]){
  B(X+.36,z,.79,.05,.54,.34,[.07,.075,.08]);B(X+.36,z,.75,.16,.2,.05,[.07,.075,.08]);B(X+1.22,z,.07,.5,.5,.36,[.14,.14,.15]);B(X+1.46,z,.45,.08,.46,.6,[.14,.14,.15]);
  castAt(P(X+1.2,z,.05),P(X,z,.05),job,{sit:.47,table:.74,when:inside})
 }
 for(const z of [11.3,14,16.6])B(X-.05,z,1.07,.2,.55,.17,[.86,.83,.75])
}
// Periodical Reading Room: low carved bookcases, plaster above them, broad
// stone-mullioned windows over the corridor roof and a painted timber ceiling.
function periodicalRoom(i,a,b,c,d,t,B,P,slab,stop,book){
 const k=smlKit(i,B,P,stop),mid=(b+d)/2,H=8.7,inside=inRoom(i),oak=[.43,.25,.135],brass=[.70,.52,.27],green=[.09,.265,.176];
 slab(a,b,c-a,d-b,.064,[.47,.40,.325]);
 const lights=[];for(let j=0;j<6;j++)lights.push({x:a+(j+.5)*(c-a)/6,w:2.85,h:3.75,top:7.35});
 const upper=new Map([[k.south,lights]]);
 for(const f of k.all){k.skin(f,.05,H,.2,[.95,.90,.80],{holes:upper.get(f)||[]});k.rail(f,H-.62,.12,.2,.1,[.88,.82,.71],[])}
 for(const g of lights){
  k.glazed(k.south,g,{o:.2,lights:4,bars:[4.95,6.15],heads:false,glass:[1.2,1.26,1.32]});
  // Long and short stones tie the frame into the plaster.
  for(const s of [-1,1])for(let j=0;j<8;j++)k.south.box(g.x+s*(g.w/2+.13+(j%2)*.08),g.h+j*.45,.26+(j%2)*.16,.44,.19,.025,shade(smlPaleStone,j%2?1:.95))
 }
 k.timber(H,6,8,{beam:[.31,.185,.105],field:[.30,.335,.31],rust:[.36,.20,.12],ochre:[.68,.52,.27]});
 for(let j=0;j<5;j++)for(const v of [mid-1.75,mid+1.75])smlTubes(P,a+(j+.5)*(c-a)/5,v,4.85,H-.5);
 // Bookcases on both long sides, one carved post to a bay.
 for(const f of [k.south,k.north])for(let j=0;j<6;j++){
  const g=(c-a)/6,x=a+(j+.5)*g;
  book(x,f===k.south?b+.42:d-.42,.12,g-.3,.42,smlWalnut);f.block(x,g,.64);
  f.box(x,2.24,g,.12,.16,.5,smlWalnut);f.box(x,2.36,g,.14,.16,.44,oak);f.box(x,2.5,g,.06,.14,.54,shade(oak,1.15));k.crest(f,x-g/2+.1,x+g/2-.1,2.56,.62,oak,.08,.18);
  f.box(a+j*g+.12,.05,.24,2.86,.16,.52,oak);f.box(a+j*g+.12,2.9,.3,.09,.14,.58,smlWalnut);
  for(let q=0;q<10;q++)f.box(x-g/2+.34+q*(g-.5)/10,2.4,.12,.07,.6,.02,shade(oak,q%2?1.25:.75))
 }
 // Two rows of long tables. The aisle stays wide open.
 const newest=(u,v,s,l)=>northSwatch(P(u-.38,v+s*.08,.934),P(u+.38,v+s*.08,.934),P(u+.38,v+s*.58,.934),P(u-.38,v+s*.58,.934),0);
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const v=mid+s*2.52,x=a+5.1+j*7.6,l=6.3;
  B(x,v,.83,l,1.2,.065,shade(oak,1.15));B(x,v,.74,l-.16,1.04,.09,oak);stop(x,v,l,2.2);
  for(const q of [-1,0,1])for(const e of [-1,1])smlTurned(P,x+q*(l/2-.35),v+e*.42,6,[[.07,.065],[.3,.045,oak],[.42,.07,oak],[.6,.05,oak],[.76,.075,oak]]);
  B(x,v,.14,l-.7,.07,.07,shade(oak,.9));
  for(let q=0;q<4;q++){
   const u=x-l/2+(q+.5)*l/4;
   // Lamp with a green metal shade that is bright underneath.
   smlTurned(P,u,v,6,[[.895,.1],[.92,.1,brass],[.96,.03,brass],[1.3,.018,brass]]);
   const top=(U,V,h,k)=>P(u+U*k,v+V*k,h);
   for(const [A,Z] of [[[-.32,-.17],[.32,-.17]],[[.32,-.17],[.32,.17]],[[.32,.17],[-.32,.17]],[[-.32,.17],[-.32,-.17]]])quad(top(...A,1.31,1),top(...Z,1.31,1),top(...Z,1.45,.55),top(...A,1.45,.55),13,shade(green,A[1]===Z[1]?1.1:.8));
   quad(top(-.32,-.17,1.45,.55),top(.32,-.17,1.45,.55),top(.32,.17,1.45,.55),top(-.32,.17,1.45,.55),13,shade(green,1.3));quad(top(-.32,-.17,1.335,.86),top(.32,-.17,1.335,.86),top(.32,.17,1.335,.86),top(-.32,.17,1.335,.86),13,[1.75,1.5,1]);
   for(const e of [-1,1]){
    smlChair((X,Z,h,w,L,t,C)=>B(u+Z,v+e*(.88+X),h,L,w,t,C),.064,.44,oak,[.13,.16,.14]);
    if((q*3+j*5+e+s*2+9)%5<2){castAt(P(u,v+e*.9,.05),P(u,v,.05),['read','write','read','type'][(j+q+(e>0?1:0)+(s>0?2:0))%4],{sit:.45,table:.88,when:inside});continue}
    if(e===s)newest(u,v,e);else if(q%2===0){B(u,v+e*.34,.895,.56,.4,.02,[.77,.61,.385]);B(u,v+e*.345,.915,.52,.37,.012,[.958,.862,.7])}
   }
  }
 }
 // Current issues stand face out on sloping racks at the far end.
 for(const s of [-1,1]){
  const v=mid+s*2.35,F=k.east;F.box(v,.05,2.5,.2,.2,.5,smlWalnut);
  for(let j=0;j<5;j++){
   const h=.3+j*.34,o=.62-j*.07;F.box(v,h-.03,2.5,.04,.2,o-.16,oak);
   for(let q=0;q<8;q++){const x=v-1.09+q*.31,C=[[.55,.13,.1],[.14,.27,.42],[.85,.76,.5],[.2,.36,.25],[.88,.86,.8],[.42,.24,.4]][(q*5+j*3)%6];quad(F.at(x-.12,h+.02,o),F.at(x+.12,h+.02,o),F.at(x+.12,h+.3,o-.1),F.at(x-.12,h+.3,o-.1),13,C);quad(F.at(x-.1,h+.24,o-.07),F.at(x+.1,h+.24,o-.07),F.at(x+.1,h+.28,o-.082),F.at(x-.1,h+.28,o-.082),13,q%2?[.95,.92,.84]:[.2,.18,.16])}
  }
  for(const q of [-1,1])F.box(v+q*1.27,.05,.07,2.2,.2,.5,oak);F.box(v,2.05,2.6,.12,.2,.3,oak);k.crest(F,v-1.3,v+1.3,2.17,.46,oak);F.block(v,2.6,.6)
 }
}
// Gates Classroom: a star vault with painted rust webs between stone ribs, tall
// traceried windows, a seminar table and a low bookcase.
function gatesClassroom(i,a,b,c,d,t,B,P,slab,stop,book){
 const k=smlKit(i,B,P,stop),m=(a+c)/2,z0=(b+d)/2,R=(c-a)/2,D=(d-b)/2,stone=[.84,.765,.63],pale=[.92,.855,.72],inside=inRoom(i),ink=[.083,.096,.097];
 k.carpet([.50,.43,.34]);
 const south=[a+2.55,c-2.55].map(x=>({x,w:2.5,h:1.25,top:3.6,rise:1.75})),east=[{x:z0,w:2.5,h:1.25,top:3.6,rise:1.75}],holes=new Map([[k.south,south],[k.east,east]]);
 for(const f of k.all)k.skin(f,.05,9.3,.24,[1.02,.98,.88],{id:smlAshlar,sc:4,holes:holes.get(f)||[]});
 for(const [f,list] of holes)for(const g of list)k.glazed(f,g,{lights:3,bars:[2.9],glass:[.85,1,1.35]});
 for(const f of k.all)k.rail(f,.05,.3,.24,.07,shade(stone,.9),holes.get(f)||[]);
 // Webs rise from springers on the walls to a boss in the middle.
 const end=q=>{const s=Math.sin(q*PI/8),r=Math.cos(q*PI/8),w=Math.max(Math.abs(s),Math.abs(r));return [s/w,r/w]};
 const arc=(q,f,lift=0)=>{const [x,y]=end(q),sag=(q%4===2||q%4===-2)?4.05:q%2?3.0:2.45;return P(m+x*f*(R-.24),z0+y*f*(D-.24),9.1-sag*f*f-lift)};
 const rib=(q,w,h,from=0)=>{
  const [x,y]=end(q),A=P(m,z0,0),Z=P(m+x*R,z0+y*D,0),l=Math.hypot(Z[0]-A[0],Z[2]-A[2]),sx=-(Z[2]-A[2])/l,sz=(Z[0]-A[0])/l,N=9;
  for(let j=Math.round(from*N);j<N;j++){const p=arc(q,j/N),r=arc(q,(j+1)/N),e=(p,s,y)=>[p[0]+s*sx*w,p[1]-y,p[2]+s*sz*w];quad(e(p,-1,h),e(p,1,h),e(r,1,h),e(r,-1,h),13,pale);for(const s of [-1,1])quad(e(p,s,0),e(p,s,h),e(r,s,h),e(r,s,0),13,shade(stone,.84))}
 };
 for(let q=0;q<16;q++){
  for(let j=0;j<6;j++)northSwatch(arc(q,j/6),arc(q+1,j/6),arc(q+1,(j+1)/6),arc(q,(j+1)/6),1,[1.02,.86+.02*(q%2),.80]);
  rib(q,q%2?.055:.1,q%2?.1:.16);
  // Short ribs tie the long ones into a star.
  const A=arc(q,q%2?.34:.6,.1),Z=arc(q+1,q%2?.6:.34,.1),l=Math.hypot(Z[0]-A[0],Z[2]-A[2])||1,x=-(Z[2]-A[2])/l*.06,z=(Z[0]-A[0])/l*.06;
  quad([A[0]-x,A[1],A[2]-z],[A[0]+x,A[1],A[2]+z],[Z[0]+x,Z[1],Z[2]+z],[Z[0]-x,Z[1],Z[2]-z],13,pale);
  if(q%2===0){const p=arc(q,.6,.2);smlTurned((u,v,h)=>[p[0]+u,p[1]+h,p[2]+v],0,0,8,[[-.06,.04],[-.03,.17,pale],[.08,.2,stone]])}
 }
 smlTurned(P,m,z0,10,[[8.78,.05],[8.82,.26,pale],[8.95,.32,stone]]);
 // Shafts carry the corner ribs down to the floor.
 for(const x of [a+.42,c-.42])for(const z of [b+.42,d-.42])if(Math.abs(z-(-9.6))>.6||x>a+1)smlTurned(P,x,z,8,[[.05,.24],[.4,.24,stone],[.46,.13,pale],[4.75,.13,stone],[4.82,.2,pale],[5.05,.27,pale]]);
 smlTubes(P,m,z0,4.4,8.78,.55);
 // Seminar table away from the door, chairs on both sides.
 const oak=[.62,.42,.25],X=50.62,z=-5.5,l=5.6;
 B(X,z,.74,1.25,l,.05,oak);for(const s of [-1,1])for(const e of [-1,0,1])B(X+s*.5,z+e*(l/2-.2),.062,.08,.08,.68,shade(oak,.8));B(X,z,.66,1.05,l-.2,.08,shade(oak,.85));stop(X,z,2.35,l);
 for(const s of [-1,1])for(let j=0;j<6;j++){
  const v=z-l/2+(j+.5)*l/6,u=X+s*.88;smlStacker(B,P,u,v,s>0?1:0,[.46,.26,.14],[.22,.23,.24]);
  if((j*3+(s>0?2:0))%5<2)castAt(P(u,v,.05),P(X,v,.05),['write','type','talk','read'][(j+(s>0?1:0))%4],{sit:.47,table:.76,when:inside});
  else if(j%2)B(X+s*.36,v,.79,.3,.4,.015,[.95,.92,.84])
 }
 // Low shelves for the class collection stand between the doorway and the table.
 B(46.3,-6.35,.06,.42,3.4,1.0,smlWalnut);B(46.3,-6.35,1.06,.52,3.5,.05,[.50,.31,.17]);stop(46.3,-6.35,.52,3.5);
 for(const s of [-1,1]){const o=46.3+s*.215;quad(P(o,-8,.16),P(o,-4.7,.16),P(o,-4.7,1.0),P(o,-8,1.0),56,white,2,.4);for(const v of [-8.03,-6.9,-5.8,-4.67])B(46.3+s*.21,v,.06,.03,.06,1,[.42,.25,.135])}
 // Writing board and lectern on the inner wall.
 const N=k.north;N.box(m+.9,1.05,3.4,1.75,.24,.06,[.2,.19,.18]);k.face(N,m-.72,m+2.52,1.12,1.12,2.73,2.73,.31,[.95,.98,1],13,1);for(let j=0;j<4;j++)k.face(N,m-.5,m+.4+j%2*.6,2.4-j*.24,2.4-j*.24,2.43-j*.24,2.43-j*.24,.315,j===2?[.5,.15,.12]:[.16,.26,.44],13,1)
}
