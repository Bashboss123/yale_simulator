// Yale's First World War cenotaph (Thomas Hastings and Everett V. Meeks), on the plaza side of
// the Commons colonnade. Drawn from a photograph by the project owner: a limestone chest on a
// single slab, eagles at the corners, a relief of arms between them, a black lettered tablet,
// and scrolls with rosettes on the lid. The side toward the colonnade is a guess.
// https://en.wikipedia.org/wiki/Hewitt_Quadrangle
const cenotaphStone=[.82,.775,.68],cenotaphGold=[1.05,.78,.33];
const tabletGlyphs={',':'.9,.5 .5,-.7',1:'.7,3.2 1.5,4 1.5,0',9:'3,2.6 2,1.8 1,1.8 0,2.6 0,3.3 1,4 2,4 3,3.3 3,1.4 1.4,0',4:'2.3,0 2.3,4 0,1.2 3,1.2',8:'1,2.2 0,3 1,4 2,4 3,3 2,2.2 1,2.2 0,1.1 1,0 2,0 3,1.1 2,2.2'};
// One centered line of Roman letters. Small letters are cut as small capitals.
function tabletLine(f,text,x,h,size,z,c){
 const wide=ch=>ch===' '?.55:/[I1]/.test(ch.toUpperCase())?.42:/[MW]/i.test(ch)?1.05:ch===','||ch==='·'?.4:.84;
 const big=ch=>/[a-z]/.test(ch)?.78:1,step=ch=>wide(ch)*big(ch)*size;
 let u=x-[...text].reduce((s,ch)=>s+step(ch),0)/2;
 for(const ch of text){
  const s=size*big(ch),up=ch.toUpperCase(),glyph=tabletGlyphs[up]||strokeLetters[up],k=s/4,wx=(wide(ch)-.2)*s/3,thin=/[I1]/.test(up);
  for(const part of glyph?.split('|')||[]){
   const line=part.split(' ').map(q=>q.split(',').map(Number)).map(([a,b])=>[thin?u+step(ch)/2+(a-1.5)*k*.5:u+.1*s+a*wx,h+b*k]);
   for(let i=1;i<line.length;i++){
    // Upright strokes are broad and level ones are fine, like cut capitals.
    const [a,b]=line[i-1],[p,q]=line[i],l=Math.hypot(p-a,q-b),w=s*(.045+.045*Math.abs(q-b)/l),X=(p-a)/l*w*.8,Y=(q-b)/l*w*.8;
    quad(f.pt(a-X-Y,b-Y+X,z),f.pt(a-X+Y,b-Y-X,z),f.pt(p+X+Y,q+Y-X,z),f.pt(p+X-Y,q+Y+X,z),13,c)
   }
  }
  u+=step(ch)
 }
}
// The profile of dripMold, mitered so that it turns the corners of a free-standing block.
function cornerMold(f,h,d,v,c){
 const line=[[0,v],[d*.86,v*.62],[d,v*.5],[d,v*.36],[d*.8,v*.26],[d*.42,v*.2],[d*.3,0],[0,-.02]],tone=[1.16,1.06,.98,.7,.5,.66,.6];
 for(let i=0;i<7;i++){const [a,b]=line[i],[p,q]=line[i+1];quad(f.pt(-a,h+b,a),f.pt(f.len+a,h+b,a),f.pt(f.len+p,h+q,p),f.pt(-p,h+q,p),13,shade(c,f.light*tone[i]))}
}
// A wing folded back along a wall: a bent leading edge, long feathers and two rows of short ones.
function eagleWing(f,x,h,way,c){
 const edge=t=>[x+way*(.12+.86*t),h+.45+.24*Math.sin(Math.min(1,t*1.25)*PI/2)-.1*t*t];
 for(let i=0;i<9;i++){const t=.04+.96*i/8,[a,b]=edge(t),drop=.56-.2*t;stoneRib(f,[[a,b-.05],[a+way*.05,b-drop*.6],[a+way*(.02+.06*t),b-drop]],.118,.01,.06+.012*(i%2),shade(c,i%2?.93:1.03))}
 for(let r=0;r<2;r++)for(let i=0;i<9-r;i++){const t=.06+.1*i+.05*r,[a,b]=edge(Math.min(1,t));stoneRib(f,[[a,b-.02],[a+way*.02,b-.24+.1*r]],.1,.05+.03*r,.045,shade(c,r?1.08:.9))}
 stoneRib(f,Array.from({length:7},(_,i)=>edge(i/6)),.1,.05,.11,c)
}
// The bird itself stands on the corner and looks out between the two faces.
function cornerEagle(f,x,way,h,c){
 const r=Math.SQRT1_2*.84,P=(s,y,o)=>f.pt(x+way*(o*r)+s*r,h+y*.84,(o*r-way*s*r)),n=12;
 const ring=(y,w,d,o)=>Array.from({length:n},(_,i)=>{const a=2*PI*i/n;return P(w*Math.cos(a),y,o+d*Math.sin(a))});
 smoothRows([ring(.1,.07,.07,.04),ring(.18,.13,.13,.07),ring(.32,.18,.17,.11),ring(.48,.205,.185,.14),ring(.6,.16,.15,.15),ring(.68,.105,.115,.16)],(j,i)=>shade(c,(.94+.02*j)*(i%2?.97:1.03)),chiseled);
 smoothRows([ring(.66,.1,.11,.16),ring(.73,.088,.105,.2),ring(.8,.092,.125,.225),ring(.85,.082,.115,.215),ring(.875,0,0,.19)],shade(c,1.04),chiseled);
 // Ruffled neck, breast feathers in rows, and shoulders raised into the wings.
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){const a=PI*(.18+.16*i+.08*(j%2)),y=.36+.085*j,w=[.19,.2,.19,.16][j]+.012,o=[.12,.135,.145,.15][j],q=(t,k,e)=>P((w-.004)*Math.cos(a+t)*e,y+k,o+(w-.004)*.92*Math.sin(a+t)*e);quad(q(-.17,.045,1),q(.17,.045,1),q(.07,-.045,1.05),q(-.07,-.045,1.05),13,shade(c,(i+j)%2?.97:1.08))}
 for(const e of [-1,1])smoothRows([.0,.5,1].map((t,k)=>Array.from({length:8},(_,i)=>{const g=2*PI*i/8,w=[.075,.1,.05][k];return P(e*(.1+.26*t)+.3*w*Math.cos(g),.56+.2*t-.05*t*t+w*Math.sin(g),.08-.1*t+w*Math.cos(g))})),c,chiseled);
 // Hooked beak, brows and eyes.
 const b=[P(-.05,.815,.325),P(.05,.815,.325),P(0,.72,.31),P(0,.805,.45),P(0,.675,.455)];
 quad(b[0],b[1],b[3],b[3],13,shade(c,1.15));for(const i of [0,1]){quad(b[i],b[3],b[4],b[2],13,shade(c,i?.95:.7))}
 for(const e of [-1,1]){quad(P(e*.02,.835,.36),P(e*.1,.835,.285),P(e*.105,.865,.27),P(e*.02,.865,.34),13,shade(c,1.1));quad(P(e*.055,.8,.338),P(e*.086,.8,.298),P(e*.086,.828,.296),P(e*.055,.828,.337),13,shade(c,.55))}
 // Feathered legs and claws, gripping a small block.
 for(const e of [-1,1]){
  const leg=(y,w,o)=>Array.from({length:7},(_,i)=>{const a=2*PI*i/7;return P(e*.095+w*Math.cos(a),y,o+w*Math.sin(a))});
  smoothRows([leg(.24,.085,.16),leg(.12,.07,.19),leg(.03,.05,.2)],shade(c,.9),chiseled);
  for(const t of [-1,0,1]){const q=(s,y,o)=>P(e*.095+t*.045+s,y,o);quad(q(-.018,.045,.2),q(.018,.045,.2),q(t*.02+.01,0,.31),q(t*.02-.01,0,.31),13,shade(c,1.05))}
 }
}
function leafWreath(f,x,h,rx,ry,z,c,n=18){
 for(let i=0;i<n;i++){const a=2*PI*i/n+.1;leafKnob(f.pt(x+rx*Math.cos(a),h+ry*Math.sin(a),z+.03),.062,shade(c,i%2?.9:1.05))}
 stoneRib(f,Array.from({length:19},(_,i)=>[x+rx*Math.cos(i*PI/9),h+ry*Math.sin(i*PI/9)]),.05,z,.035,c);
 for(const e of [-1,1])stoneRib(f,[[x,h-ry],[x+e*.12,h-ry-.09],[x+e*.09,h-ry-.2]],.04,z,.03,c)
}
const ovalLine=(x,h,a,b,n=14)=>Array.from({length:n+1},(_,i)=>[x+a*Math.cos(i*2*PI/n),h+b*Math.sin(i*2*PI/n)]);
function steelHelmet(f,x,h,r,z,c){
 const dome=(y,w,d)=>Array.from({length:10},(_,i)=>{const a=2*PI*i/10;return f.pt(x+w*Math.cos(a),h+y,z+.03+d*Math.sin(a)*.6)});
 smoothRows([dome(-.02,r*1.45,r*1.3),dome(.02,r*1.45,r*1.3),dome(.05,r,r),dome(r*.7,r*.8,r*.8),dome(r,0,0)],c,chiseled)
}
// Flags, rifles, a shield and a gun wheel, laid over each other in low relief.
function armsRelief(f,x,h,c){
 f.face(x,h,3.02,.78,.012,13,shade(c,.66));
 for(const [a,b] of [[h-.03,h+.03],[h+.75,h+.81]])stoneRib(f,[[x-1.54,(a+b)/2],[x+1.54,(a+b)/2]],.06,0,.07,c);
 for(const e of [-1,1]){
  stoneRib(f,[[x+e*1.51,h],[x+e*1.51,h+.78]],.06,0,.07,c);
  stoneRib(f,[[x-e*.3,h+.09],[x+e*1.32,h+.66]],.035,.03,.03,shade(c,1.1));
  // A flag gathered on its pole.
  for(let i=0;i<6;i++){const t=i/5,a=x+e*(.62+.68*t),b=h+.4+.25*t;stoneRib(f,[[a,b],[a+e*.05,b-.13],[a-e*.02,b-.25],[a+e*.04,b-.34+.05*(i%2)]],.13,.01,.035+.02*(i%2),shade(c,i%2?.9:1.02))}
  // A rifle with its bayonet.
  stoneRib(f,[[x-e*1.38,h+.13],[x-e*1.12,h+.2]],.085,.045,.04,c);stoneRib(f,[[x-e*1.14,h+.2],[x-e*.2,h+.52]],.045,.045,.04,shade(c,1.05));stoneRib(f,[[x-e*.2,h+.52],[x+e*.06,h+.61]],.02,.045,.03,shade(c,1.15))
 }
 stoneRib(f,ovalLine(x+.34,h+.34,.24,.24),.05,.06,.05,c);stoneRib(f,ovalLine(x+.34,h+.34,.05,.05,8),.05,.06,.07,c);
 for(let i=0;i<4;i++){const a=i*PI/4+.2;stoneRib(f,[[x+.34-.22*Math.cos(a),h+.34-.22*Math.sin(a)],[x+.34+.22*Math.cos(a),h+.34+.22*Math.sin(a)]],.028,.055,.035,c)}
 stoneRib(f,ovalLine(x-.38,h+.33,.3,.2),.045,.07,.05,c);stoneRib(f,ovalLine(x-.38,h+.33,.2,.12),.03,.06,.05,c);leafKnob(f.pt(x-.38,h+.33,.1),.08,c);
 steelHelmet(f,x-.02,h+.56,.105,.08,c);steelHelmet(f,x+.95,h+.1,.085,.07,c);
 for(let i=0;i<5;i++)for(const e of [-1,1])leafKnob(f.pt(x+e*(.12+.09*i),h+.1+.012*i,.06),.045,shade(c,i%2?.9:1.05))
}
// A narrow upright trophy beside the tablet.
function armsTrophy(f,x,h,c){
 f.face(x,h,.46,1.08,.01,13,shade(c,.68));
 for(const e of [-1,1])stoneRib(f,[[x+e*.24,h],[x+e*.24,h+.9]],.045,0,.055,c);
 stoneRib(f,Array.from({length:9},(_,i)=>[x+.24*Math.cos(PI*i/8),h+.86+.2*Math.sin(PI*i/8)]),.045,0,.055,c);stoneRib(f,[[x-.24,h],[x+.24,h]],.05,0,.06,c);
 stoneRib(f,[[x,h+.06],[x,h+.98]],.03,.02,.03,c);steelHelmet(f,x,h+.84,.085,.04,c);
 for(const e of [-1,1]){stoneRib(f,[[x-e*.16,h+.16],[x+e*.16,h+.72]],.035,.03,.03,shade(c,1.08));for(let i=0;i<4;i++)leafKnob(f.pt(x+e*(.1+.03*(i%2)),h+.12+.17*i,.045),.05,shade(c,i%2?.88:1.05))}
 carvedShield(f,x,h+.44,.26,.05,c,3)
}
function drawCenotaph(){
 const [U,V]=memorialAt,y=ground(...hewittXY(U,V)),c=cenotaphStone,L=5.5,D=1.96,foot=.3;
 group(...hewittXY(U,V));
 const box=(w,d,h,k,t=c,m=13)=>{const [x,z]=hewittXY(U,V);cube(x,y+h,z,w,d,k,m,t,.5)};
 const sides=[[-L/2,D/2,L/2,D/2],[L/2,D/2,L/2,-D/2],[L/2,-D/2,-L/2,-D/2],[-L/2,-D/2,-L/2,D/2]];
 box(7.7,4.1,-.21,foot+.21,shade(c,.93));prop(...hewittXY(U,V),bkC,bkS,7.7,4.1,foot);
 box(6.5,2.86,foot,.2);box(L,D,foot,3.06,shade(c,.97));
 sides.forEach(([a,b,p,q],i)=>{
  // The direction along which a wall is drawn decides which way it faces.
  const long=i%2===0,A=hewittXY(U+a,V+b),B=hewittXY(U+p,V+q),f=landmarkFace(...(i%2?[B,A]:[A,B]),y),flip=f.pt(0,0,1),mid=hewittXY(U,V),O=f.pt(f.len/2,0,0),T=f.pt(f.len/2,0,1);
  const g=dist([T[0],T[2]],mid)>dist([O[0],O[2]],mid)?f:landmarkFace(...(i%2?[A,B]:[B,A]),y),m=g.len/2;
  // Swelling base moldings, and the cornices above each stage.
  cornerMold(g,foot+.18,.4,.3,c);cornerMold(g,foot+.42,.18,.14,shade(c,1.04));
  cornerMold(g,1.66,.2,.2,c);cornerMold(g,3.06,.34,.26,c);
  for(let k=0,n=Math.round(g.len/.15);k<=n;k++)g.block(k*g.len/n,3.02,.075,.07,0,.1,shade(c,1.02));
  if(long){
   armsRelief(g,m,.86,c);
   for(const e of [-1,1]){g.block(m+e*2.68,foot+.5,.5,.14,-.1,.42,c);eagleWing(g,m+e*2.72,.94,-e,c);cornerEagle(g,m+e*2.68,e,.94,c);armsTrophy(g,m+e*2.34,1.92,c)}
   for(const [w,h,z,d] of [[4.12,1.86,0,.05]])g.block(m,h,w,1.2,z,d,shade(c,1.03));
   if(i===0){
    g.block(m,1.92,3.98,1.08,.02,.045,[.065,.072,.075]);
    ['In Memory of The Men of Yale','who, true to Her Traditions,','gave Their Lives that Freedom','might not perish from the Earth','1914 · Anno Domini · 1918'].forEach((t,k)=>tabletLine(g,t,m,2.8-.2*k,.155,.072,cenotaphGold))
   }else leafWreath(g,m,2.47,.5,.36,.05,c,22)
  }else{
   eagleWing(g,.02,.94,1,c);eagleWing(g,g.len-.02,.94,-1,c);leafWreath(g,m,2.48,.34,.42,0,c);
   for(const h of [2.22,2.66])for(const e of [-1,1])stoneRib(g,[[m+e*.62,h],[m+e*.96,h]],.022,-.006,.012,shade(c,.6))
  }
 });
 // The lid, and a scroll with a rosette at either end of it.
 box(L+.62,D+.62,3.3,.1,shade(c,1.03));box(L+.3,D+.34,3.4,.12);
 for(const e of [-1,1]){
  const R=.23,n=14,x=U+e*(L/2+.02),at=(t,v,r)=>{const [X,Z]=hewittXY(x+r*Math.cos(t),V+v);return [X,y+3.72+r*Math.sin(t),Z]},ring=(v,r)=>Array.from({length:n},(_,i)=>at(2*PI*i/n,v,r)),w=D/2+.2;
  smoothRows([ring(-w,0),ring(-w,R*.8),ring(-w+.05,R),ring(-w+.2,R),ring(-w+.34,R*.78),ring(-.12,R*.62),ring(-.1,R*.76),ring(.1,R*.76),ring(.12,R*.62),ring(w-.34,R*.78),ring(w-.2,R),ring(w-.05,R),ring(w,R*.8),ring(w,0)],c,chiseled);
  for(const s of [-1,1])for(let i=0;i<8;i++){const t=2*PI*i/8,o=s*(w+.03);quad(at(t,o,.03),at(t-.3,o,R*.5),at(t,o,R*.82),at(t+.3,o,R*.5),13,shade(c,i%2?.86:1.08))}
 }
}
// The plaza entrance of the rotunda: a stone wall fills the arch above a pair of solid doors,
// with a cornice on brackets, a carved panel, and a balustrade below the window.
const plazaDoorHalf=1.5,plazaDoorTall=3.35;
function rotundaDoorcase(f){
 const m=f.len/2,w=plazaDoorHalf,t=plazaDoorTall,c=[.80,.765,.69],full=2.66;
 for(const e of [-1,1])f.face(m+e*(w+full)/2,-1,full-w,t+1,.03,15,white,(full-w)/4,1);
 f.face(m,t,2*full,6.05-t,.03,15,white,full/2,.7);
 // The reveals, and the plastered side toward the hall.
 for(const e of [-1,1]){quad(f.pt(m+e*w,-1,.03),f.pt(m+e*w,t,.03),f.pt(m+e*w,t,-.45),f.pt(m+e*w,-1,-.45),13,shade(c,.75));f.face(m+e*(w+full)/2,-1,full-w,t+1,-.45,13,rotCream)}
 quad(f.pt(m-w,t,.03),f.pt(m+w,t,.03),f.pt(m+w,t,-.45),f.pt(m-w,t,-.45),13,shade(c,.55));f.face(m,t,2*full,6.7-t,-.45,13,rotCream);
 for(const e of [-1,1]){
  f.block(m+e*(w+.17),-.2,.3,t+.2,.02,.16,c);f.block(m+e*(w+.1),-.2,.1,t+.2,.16,.06,shade(c,1.06));f.block(m+e*(w+.17),-.2,.36,.42,.02,.22,shade(c,.9));
  // Scrolled brackets.
  for(let k=0;k<4;k++)f.block(m+e*(w+.2),t+.06+.1*k,.22,.1,.02,.16+.05*k,shade(c,.9+.05*(k%2)))
 }
 f.block(m,t,2*w+.64,.34,.02,.16,c);f.block(m,t+.1,2*w+.3,.03,.18,.03,shade(c,.7));
 dripMold(f,m-w-.45,m+w+.45,t+.42,.02,.5,.28,c);
 // A framed panel: a shield between two garlands.
 const h=t+.95,v=1.3;f.face(m,h,3.7,v,.035,13,shade(c,.82));
 stoneRib(f,[[m-1.85,h],[m+1.85,h],[m+1.85,h+v],[m-1.85,h+v],[m-1.85,h]],.11,.03,.1,c);
 carvedShield(f,m,h+.62,.8,.05,c,1);
 for(const e of [-1,1]){
  for(let k=0;k<11;k++){const q=k/10;leafKnob(f.pt(m+e*(.55+1.05*q),h+.98-.5*Math.sin(q*PI),.1),.1+.04*Math.sin(q*PI),shade(c,k%2?.9:1.06))}
  for(const u of [.55,1.6])stoneRib(f,[[m+e*u,h+1.05],[m+e*(u+.07),h+.78],[m+e*(u-.03),h+.52]],.07,.04,.05,c)
 }
 for(let k=0;k<17;k++){const x=m-2.64+5.28*k/16;f.block(x,6.7,k%8?.12:.34,.62,.6,k%8?.14:.3,shade(c,k%8?.95:1.02));if(k%8)f.block(x,6.88,.18,.2,.57,.2,c)}
 f.block(m,6.6,5.9,.12,.5,.44,c);f.block(m,7.32,5.9,.14,.5,.44,shade(c,1.05))
}
