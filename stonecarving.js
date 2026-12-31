// Carved stone shared by the Gothic buildings: blocks with cut edges, window tracery,
// pinnacles with leaves, and robed figures. Everything is placed in the frame of a wall
// ("landmarkFace"): x along it, h up it and z out of it, in meters.
// 116.7 is a rounded surface that the shader treats as cut stone.
const chiseled=116.7,wornStone=[.70,.65,.555],paleStone=[.80,.755,.655],oldStone=[1.62,1.56,1.42];
// A block whose edges were cut back and have worn, so that each one catches the light.
function dressedBlock(f,x,h,w,v,z,d,c=wornStone,e=.05){
 const l=x-w/2,r=x+w/2,k=h+v,o=z+d,P=f.pt,Q=(a,b,p,q,s)=>quad(a,b,p,q,13,shade(c,f.light*s));e=Math.min(e,w*.3,v*.3,d*.6);
 Q(P(l+e,h+e,o),P(r-e,h+e,o),P(r-e,k-e,o),P(l+e,k-e,o),1);
 Q(P(l,h+e,o-e),P(l+e,h+e,o),P(l+e,k-e,o),P(l,k-e,o-e),.93);Q(P(r,h+e,o-e),P(r-e,h+e,o),P(r-e,k-e,o),P(r,k-e,o-e),1.02);
 Q(P(l+e,k-e,o),P(r-e,k-e,o),P(r,k,o-e),P(l,k,o-e),1.14);Q(P(l+e,h+e,o),P(r-e,h+e,o),P(r,h,o-e),P(l,h,o-e),.72);
 Q(P(l,h,z),P(l,h,o-e),P(l,k,o-e),P(l,k,z),.76);Q(P(r,h,z),P(r,h,o-e),P(r,k,o-e),P(r,k,z),.88);
 Q(P(l,k,z),P(r,k,z),P(r,k,o-e),P(l,k,o-e),1.1);Q(P(l,h,z),P(r,h,z),P(r,h,o-e),P(l,h,o-e),.55)
}
// A molding along a wall: a sloped top that sheds water, a round nose, and a hollow below.
function dripMold(f,x0,x1,h,z,d,v=.34,c=paleStone){
 const line=[[0,v],[d*.86,v*.62],[d,v*.5],[d,v*.36],[d*.8,v*.26],[d*.42,v*.2],[d*.3,0],[0,-.02]],tone=[1.16,1.06,.98,.7,.5,.66,.6];
 for(let i=0;i<7;i++){const [a,b]=line[i],[p,q]=line[i+1];quad(f.pt(x0,h+b,z+a),f.pt(x1,h+b,z+a),f.pt(x1,h+q,z+p),f.pt(x0,h+q,z+p),13,shade(c,f.light*tone[i]))}
 for(const x of [x0,x1])quad(f.pt(x,h,z),f.pt(x,h+v*.4,z+d),f.pt(x,h+v*.62,z+d*.86),f.pt(x,h+v,z),13,shade(c,f.light*.7))
}
// A strip of stone that follows a line of points on the wall.
function stoneRib(f,line,w,z,d,c=wornStone){
 const n=line.length,side=line.map((p,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(n-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v)||1;return [-v/l*w/2,u/l*w/2]});
 for(let i=1;i<n;i++){
  const [a,b]=line[i-1],[p,q]=line[i],[s,t]=side[i-1],[u,v]=side[i],o=z+d,r=w*.24,T=k=>shade(c,f.light*k);
  const A=(e,y)=>f.pt(a+s*e,b+t*e,y),B=(e,y)=>f.pt(p+u*e,q+v*e,y);
  quad(A(-.45,o),B(-.45,o),B(.45,o),A(.45,o),13,T(1.05));
  for(const e of [-1,1]){quad(A(.45*e,o),B(.45*e,o),B(e,o-r),A(e,o-r),13,T(e*(q-b)-e*(p-a)>0?.82:.95));quad(A(e,o-r),B(e,o-r),B(e,z),A(e,z),13,T(.66))}
 }
}
// The outline of a pointed arch, from one springing to the other. "sharp" is its radius
// as a share of its width.
function pointedArch(x,w,spring,sharp=1,steps=7){
 const r=w*sharp,c=w/2-r,top=Math.acos(-c/r),out=[];
 for(let i=0;i<=steps;i++){const a=top*i/steps;out.push([x-(c+r*Math.cos(a)),spring+r*Math.sin(a)])}
 for(let i=steps-1;i>=0;i--){const a=top*i/steps;out.push([x+c+r*Math.cos(a),spring+r*Math.sin(a)])}
 return out
}
const archRise=(w,sharp=1)=>Math.sqrt(Math.max(0,(w*sharp)**2-(w/2-w*sharp)**2));
// Masonry around an arched opening: beside it, below it, and up to a level line above it.
function archedWall(f,x0,x1,h0,h1,x,w,sill,spring,z,skin,c,deep=.7,sharp=1,trim=paleStone){
 const l=x-w/2,r=x+w/2,put=(a,b,p,q)=>{if(b-a>.01&&q-p>.01)f.face((a+b)/2,p,b-a,q-p,z,skin,c,(b-a)/4,(q-p)/4)};
 put(x0,l,h0,h1);put(r,x1,h0,h1);put(l,r,h0,sill);
 const line=pointedArch(x,w,spring,sharp),tone=shade(c,f.light);
 for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[p,q]=line[i];quad(f.pt(a,b,z),f.pt(p,q,z),f.pt(p,h1,z),f.pt(a,h1,z),skin,tone,(p-a)/4,(h1-q)/4);quad(f.pt(a,b,z),f.pt(p,q,z),f.pt(p,q,z-deep),f.pt(a,b,z-deep),13,shade(wornStone,f.light*.5))}
 for(const [e,k] of [[l,.62],[r,.8]])quad(f.pt(e,sill,z),f.pt(e,spring,z),f.pt(e,spring,z-deep),f.pt(e,sill,z-deep),13,shade(wornStone,f.light*k));
 quad(f.pt(l,sill,z+.08),f.pt(r,sill,z+.08),f.pt(r,sill+.18,z-deep),f.pt(l,sill+.18,z-deep),13,shade(wornStone,f.light*1.05));
 // Two orders of molding around the head and down the sides.
 const run=o=>[[x-w/2-o,sill],...pointedArch(x,w+2*o,spring,sharp),[x+w/2+o,sill]];
 stoneRib(f,run(.09),.17,z-.02,.13,trim);stoneRib(f,run(-.09),.13,z-.24,.14,wornStone);
 return line
}
// Two lights, a crossbar, and curved bars that divide the head of the window.
function windowTracery(f,x,w,sill,spring,z,{bars=[],glass=0,c=paleStone,sharp=1,g=.13}={}){
 const top=spring+archRise(w,sharp),half=w/2,s1=spring-.12*w,rise=archRise(half,.95);
 if(glass){const line=pointedArch(x,w,spring,sharp);for(let i=1;i<line.length;i++){const [a]=line[i-1],[p]=line[i];quad(f.pt(a,sill,z-.1),f.pt(p,sill,z-.1),f.pt(p,line[i][1],z-.1),f.pt(a,line[i-1][1],z-.1),18,shade(white,f.light*.9),(p-a)/w,1)}}
 stoneRib(f,[[x,sill],[x,s1+rise*.6]],g,z-.06,g,c);
 for(const e of [-1,1]){
  stoneRib(f,pointedArch(x+e*half/2,half,s1,.95,5),g*.8,z-.05,g*.9,c);
  // Cusps, and a dagger over each light.
  for(const k of [-1,1])stoneRib(f,[[x+e*half/2+k*half*.47,s1+rise*.18],[x+e*half/2+k*half*.17,s1+rise*.30],[x+e*half/2+k*half*.2,s1+rise*.62]],g*.55,z-.04,g*.6,c);
  stoneRib(f,[[x,s1+rise*.55],[x+e*half*.34,spring+(top-spring)*.42],[x+e*half*.2,spring+(top-spring)*.74],[x,top-.05*w]],g*.7,z-.05,g*.8,c)
 }
 const m=spring+(top-spring)*.5,R=w*.115,ring=[];for(let i=0;i<=10;i++)ring.push([x+R*Math.cos(i*PI/5),m+R*Math.sin(i*PI/5)]);stoneRib(f,ring,g*.6,z-.04,g*.75,c);
 for(const h of bars){stoneRib(f,[[x-half,h],[x+half,h]],g*1.1,z-.06,g,c);for(const e of [-1,1])stoneRib(f,pointedArch(x+e*half/2,half*.92,h-.42*w*.5,.85,4),g*.5,z-.05,g*.6,c)}
}
// Four curled leaves, seen from every side, around a point.
function leafKnob(p,r,c){for(let i=0;i<2;i++){const a=.4+i*PI/2,u=r*Math.cos(a),v=r*Math.sin(a);quad([p[0]-u,p[1]-r*.2,p[2]-v],[p[0],p[1]-r*.7,p[2]],[p[0]+u,p[1]-r*.2,p[2]+v],[p[0],p[1]+r*.85,p[2]],13,shade(c,i?.8:1.05))}
 quad([p[0]-r,p[1]+r*.1,p[2]],[p[0],p[1]+r*.1,p[2]-r],[p[0]+r,p[1]+r*.1,p[2]],[p[0],p[1]+r*.1,p[2]+r],13,shade(c,1.1))}
// A square shaft with a gable on each side, a steep spire with leaves up its edges, and a
// cross of leaves on top. "p" is the middle of its foot.
function crocketPinnacle(p,a,w,shaft,tall,c=wornStone,rows=5){
 const s=Math.sin(a),k=Math.cos(a),y=p[1],at=(u,h,v)=>[p[0]+u*k-v*s,y+h,p[2]+v*k+u*s],r=w/2,corner=[[-1,-1],[1,-1],[1,1],[-1,1]],tone=[.72,.92,1.08,.84];
 for(let i=0;i<4;i++){
  const [a0,b0]=corner[i],[a1,b1]=corner[(i+1)%4],A=(h,q)=>at(a0*q,h,b0*q),B=(h,q)=>at(a1*q,h,b1*q),M=(h,q)=>at((a0+a1)/2*q,h,(b0+b1)/2*q),C=shade(c,tone[i]);
  if(shaft>.05){quad(A(0,r),B(0,r),B(shaft,r),A(shaft,r),13,C);
   // A sunk panel on each side of the shaft.
   if(shaft>.9){const n=h=>q=>{const e=r*1.004;return at((a0*(1-q)+a1*q)*e,h,(b0*(1-q)+b1*q)*e)};quad(n(shaft*.12)(.24),n(shaft*.12)(.76),n(shaft*.82)(.76),n(shaft*.82)(.24),13,shade(C,.6))}}
  quad(A(shaft,r*1.16),B(shaft,r*1.16),M(shaft+w*1.05,r*1.1),M(shaft+w*1.05,r*1.1),13,shade(C,1.08));quad(A(shaft,r*1.16),B(shaft,r*1.16),B(shaft-.1*w,r),A(shaft-.1*w,r),13,shade(C,.6));
  leafKnob(M(shaft+w*1.18,r*1.1),w*.13,c);
  quad(A(shaft,r*.92),B(shaft,r*.92),at(0,shaft+tall,0),at(0,shaft+tall,0),13,C);
  for(let j=1;j<=rows;j++){const q=(j-.2)/(rows+.6);leafKnob(A(shaft+tall*q,r*.92*(1-q)+w*.07),w*(.17-.08*q),c)}
 }
 leafKnob(at(0,shaft+tall-.1*w,0),w*.24,c);leafKnob(at(0,shaft+tall+.14*w,0),w*.13,c)
}
// A robed figure of carved stone about "v" tall, standing on (x,h) and facing out of the wall.
// Every seed gives another pose, beard, hat and thing to hold.
function carvedFigure(f,x,h,z,v=2.3,seed=0,c=paleStone){
 const k=v/1.86,n=16,turn=((seed*37)%7-3)*.05,cs=Math.cos(turn),sn=Math.sin(turn),P=(u,y,o)=>f.pt(x+(u*cs+o*sn)*k,h+y*k,z+(o*cs-u*sn)*k),robe=seed%3!==2,lean=(seed%2?1:-1)*.03;
 const ring=(y,w,d,o,fold,phase=0)=>Array.from({length:n},(_,i)=>{const b=2*PI*i/n,q=1+fold*Math.cos(b*5+phase+seed)+fold*.5*Math.cos(b*8-seed);return P(w*q*Math.cos(b)+lean*Math.sin(y*2.4),y,o+d*q*Math.sin(b))}),deep=[.62,.66,.78,.86,.92,.97,1,1.02,1.05,1.05,1];
 const body=robe?[[0,.25,.2,0,.09],[.05,.27,.215,.01,.11],[.32,.235,.185,.01,.11],[.62,.205,.165,.01,.09],[.88,.19,.15,.01,.06],[1.04,.172,.135,.01,.035],[1.2,.195,.145,.012,.03],[1.36,.225,.145,.008,.02],[1.46,.2,.12,0,.01],[1.515,.09,.08,0,0],[1.56,.062,.062,.005,0]]
  :[[0,.17,.17,.02,.02],[.07,.17,.15,.01,.02],[.42,.165,.125,0,.03],[.62,.23,.17,.01,.10],[.84,.21,.155,.01,.08],[1.0,.18,.135,.01,.04],[1.2,.2,.145,.012,.03],[1.36,.228,.145,.008,.02],[1.46,.2,.12,0,.01],[1.515,.09,.08,0,0],[1.56,.062,.062,.005,0]];
 smoothRows(body.map((b,i)=>ring(...b,i*.13)),(j,i)=>shade(c,deep[Math.min(10,j)]*(.86+.14*Math.cos(2*PI*i/n*5+seed+j*.13))),chiseled);
 // Head, brow, nose and beard.
 const m=10,head=(y,w,d,o)=>Array.from({length:m},(_,i)=>{const b=2*PI*i/m;return P(w*Math.cos(b),y,o+d*Math.sin(b))});
 smoothRows([head(1.54,.055,.055,.01),head(1.6,.078,.088,.022),head(1.68,.092,.108,.016),head(1.76,.096,.112,.004),head(1.82,.076,.088,-.004),head(1.856,0,0,-.004)],c,chiseled);
 const nose=[P(-.018,1.655,.115),P(.018,1.655,.115),P(0,1.735,.11),P(0,1.66,.152)];quad(nose[0],nose[2],nose[3],nose[3],13,shade(c,.85));quad(nose[1],nose[2],nose[3],nose[3],13,shade(c,1.05));quad(nose[0],nose[1],nose[3],nose[3],13,shade(c,.5));
 for(const e of [-1,1])quad(P(e*.018,1.727,.118),P(e*.062,1.722,.104),P(e*.058,1.742,.11),P(e*.018,1.747,.124),13,shade(c,.42));
 if(seed%4<2)smoothRows([head(1.665,.07,.06,.052),head(1.6,.074,.066,.054),head(1.5,.048,.045,.075),head(1.44,0,0,.085)],shade(c,.84),chiseled);
 if(seed%5===1||seed%5===3)smoothRows([head(1.765,.125,.14,-.004),head(1.785,.13,.145,-.004),head(1.8,.1,.115,-.004),head(1.88,.088,.1,-.01),head(1.9,0,0,-.01)],shade(c,.8),chiseled);
 else smoothRows([head(1.62,.1,.075,-.06),head(1.72,.108,.105,-.035),head(1.8,.1,.108,-.018),head(1.868,.05,.055,-.01),head(1.878,0,0,-.01)],shade(c,.8),chiseled);
 // Sleeves: from the shoulder to a bent elbow and in to the hands.
 const held=[[.02,1.12,.23],[-.05,1.0,.235]],tube=(a,b,p)=>{const line=[a,[(a[0]+b[0])/2*1.03,(a[1]+b[1])/2,(a[2]+b[2])/2],b,[(b[0]+p[0])/2,(b[1]+p[1])/2-.02,(b[2]+p[2])/2],p],w=[.068,.074,.078,.09,.05];
  smoothRows(line.map((q,j)=>Array.from({length:7},(_,i)=>{const g=2*PI*i/7,low=j<2;return P(q[0]+w[j]*Math.cos(g)*(low?1:.7),q[1]+(low?.25:1)*w[j]*Math.sin(g),q[2]+(low?1:.45)*w[j]*Math.sin(g))})),shade(c,.96),chiseled)};
 tube([-.215,1.39,0],[-.285,1.1,.05],[-held[0][0]*2-.08,1.08,.22]);tube([.215,1.39,0],[.285,seed%2?1.1:1.06,.04],[.09,seed%2?1.12:.96,.22]);
 const kind=seed%4,box=(u,y,o,w,g,d,t)=>{const q=(a,b,e)=>P(u+a*w/2+(b-.5)*.03,y+b*g,o+e*d);quad(q(-1,0,1),q(1,0,1),q(1,1,1),q(-1,1,1),13,shade(c,t));quad(q(-1,1,0),q(1,1,0),q(1,1,1),q(-1,1,1),13,shade(c,t*1.15));for(const e of [-1,1])quad(q(e,0,0),q(e,0,1),q(e,1,1),q(e,1,0),13,shade(c,t*.75))};
 if(kind===0)box(0,.98,.2,.2,.27,.07,.9);else if(kind===1){box(-.1,.02,.2,.035,1.28,.035,.8)}
 else if(kind===2)smoothRows([head(1.02,.03,.03,.25),head(1.05,.085,.085,.25),head(1.12,.105,.105,.25),head(1.19,.085,.085,.25),head(1.225,0,0,.25)],shade(c,.95),chiseled);
 else{box(.02,1.03,.21,.26,.035,.18,1.02);box(.02,.99,.21,.26,.035,.18,.8)}
}
// A figure on a carved bracket, under a canopy with its own small spires.
function canopiedFigure(f,x,h,z,v,seed,c=paleStone){
 const w=v*.42,o=z+w*.46,n=8,ring=(y,r)=>Array.from({length:n},(_,i)=>{const b=2*PI*(i+.5)/n;return f.pt(x+r*Math.cos(b),h+y,o+r*Math.sin(b))});
 smoothRows([ring(-v*.42,0),ring(-v*.36,w*.13),ring(-v*.26,w*.2),ring(-v*.17,w*.42),ring(-v*.09,w*.5),ring(-v*.07,w*.58),ring(-.01,w*.58),ring(0,w*.5),ring(0,0)],(j,i)=>shade(c,(j<4?.62:.95)*(i%2?.86:1.05)),chiseled);
 for(let i=0;i<5;i++){const b=PI*(i+.5)/5;leafKnob(f.pt(x+w*.45*Math.cos(b),h-v*.15,o+w*.45*Math.sin(b)),w*.13,c)}
 carvedFigure(f,x,h,o,v,seed,c);
 const top=v*1.12,G=(i,y,r)=>{const b=2*PI*i/6;return f.pt(x+r*Math.cos(b),h+y,o+r*Math.sin(b))};
 for(let i=0;i<6;i++){
  quad(G(i,top,w*.6),G(i+1,top,w*.6),G(i+1,top+v*.2,w*.6),G(i,top+v*.2,w*.6),13,shade(c,i<3?1:.7));
  quad(G(i,top,w*.62),G(i+1,top,w*.62),G(i+.5,top+v*.34,w*.58),G(i+.5,top+v*.34,w*.58),13,shade(c,i<3?1.1:.75));
  quad(G(i,top,w*.6),G(i+1,top,w*.6),G(i+.5,top+.02,0),G(i+.5,top+.02,0),13,shade(c,.32));
  quad(G(i,top+v*.2,w*.46),G(i+1,top+v*.2,w*.46),G(i,top+v*.72,0),G(i,top+v*.72,0),13,shade(c,i<3?.96:.66));
  leafKnob(G(i+.5,top+v*.37,w*.56),w*.1,c);leafKnob(G(i,top+v*.42,w*.26),w*.09,c)
 }
 leafKnob(f.pt(x,h+top+v*.73,o),w*.16,c)
}
// A pierced parapet: posts, a foot and a rail, with little arches between.
function piercedParapet(f,x0,x1,h,z,v,n,c=wornStone){
 stoneRib(f,[[x0,h+.06],[x1,h+.06]],.13,z,.2,c);dripMold(f,x0,x1,h+v-.14,z-.02,.26,.2,paleStone);
 const w=(x1-x0)/n;for(let i=0;i<=n;i++)stoneRib(f,[[x0+i*w,h],[x0+i*w,h+v-.1]],i&&i<n?.1:.16,z+.02,.15,c);
 for(let i=0;i<n;i++)stoneRib(f,pointedArch(x0+(i+.5)*w,w*.86,h+v-.24-w*.62,.8,3),.06,z+.04,.09,c)
}
// A beast that leans out to throw the rainwater clear of the wall.
function gargoyle(f,x,h,z,k=1,c=wornStone){
 const ring=(o,y,r)=>Array.from({length:7},(_,i)=>f.pt(x+r*k*Math.cos(2*PI*i/7),h+y*k+r*k*Math.sin(2*PI*i/7),z+o*k));
 smoothRows([ring(-.1,0,.17),ring(.25,.05,.16),ring(.5,.13,.12),ring(.68,.2,.13),ring(.82,.2,.14),ring(.98,.13,.085),ring(1.06,.1,.05),ring(1.07,.1,0)],(j,i)=>shade(c,i>3?.55:1),chiseled);
 for(const e of [-1,1]){quad(f.pt(x+e*.07*k,h+.3*k,z+.7*k),f.pt(x+e*.12*k,h+.29*k,z+.76*k),f.pt(x+e*.13*k,h+.47*k,z+.64*k),f.pt(x+e*.13*k,h+.47*k,z+.64*k),13,shade(c,.8));quad(f.pt(x+e*.13*k,h+.1*k,z+.05*k),f.pt(x+e*.13*k,h+.12*k,z+.42*k),f.pt(x+e*.36*k,h+.46*k,z+.12*k),f.pt(x+e*.3*k,h+.3*k,z),13,shade(c,e>0?.9:.7))}
}
// An iron lantern on a bracket. It stands off the wall, so its light falls across the stone.
const wallLamps=[];
function wallLantern(f,x,h,z=0,k=1){
 const iron=[.10,.105,.11],o=z+.62*k,b=(a,y,c,v,q,d)=>f.block(x+a*k,h+y*k,c*k,v*k,o+q*k,d*k,iron);
 f.block(x,h+.1*k,.16*k,.95*k,z,.05,iron);f.block(x,h+.86*k,.05*k,.05*k,z,.64*k,iron);stoneRib(f,[[x-.012,h+.3*k],[x+.012,h+.3*k]],.04,z,.3*k,iron);
 for(const u of [-.16,.16])for(const q of [-.16,.16])b(u,0,.03,.56,q-.015,.03);
 b(0,-.04,.42,.05,-.21,.42);b(0,.56,.42,.05,-.21,.42);b(0,.6,.26,.12,-.13,.26);b(0,.72,.06,.16,-.03,.06);
 for(const [u,d] of [[-.145,0],[.145,0]])quad(f.pt(x+u*k,h+.01,o-.145*k),f.pt(x+u*k,h+.01,o+.145*k),f.pt(x+u*k,h+.56*k,o+.145*k),f.pt(x+u*k,h+.56*k,o-.145*k),13,[1.7,1.25,.6]);
 for(const q of [-.145,.145])quad(f.pt(x-.145*k,h+.01,o+q*k),f.pt(x+.145*k,h+.01,o+q*k),f.pt(x+.145*k,h+.56*k,o+q*k),f.pt(x-.145*k,h+.56*k,o+q*k),13,[1.7,1.25,.6]);
 const p=f.pt(x,h+.3*k,o);wallLamps.push({x:p[0],y:p[1],z:p[2]})
}
