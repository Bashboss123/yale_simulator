// Heads and hands. Every face is modeled once, in its own space, from a number that
// belongs to that person. The finished shape is kept and stamped onto the body each
// frame, so a detailed face costs little more than a plain one.
//
// Surfaces for people carry a place on the body beside their color: a step around it
// and a distance along it. The shader uses that to draw folds, knitting and strands.
const skinned=117.1,woven=117.2,knitted=117.3,haired=117.4;
const wearAt=(light,u=0,v=0)=>light+4*(Math.round(u)+65*Math.round(v));
const bell=(x,w)=>Math.exp(-(x/w)*(x/w));
// Height, half width, reach of the face and of the back of the skull.
const headRows=[[-.014,.02,.056,.012],[0,.032,.08,-.008],[.01,.0415,.0885,-.018],[.022,.0495,.091,-.03],[.04,.058,.0895,-.046],[.06,.0645,.0905,-.064],[.08,.069,.0915,-.078],[.1,.0725,.0925,-.088],[.12,.0745,.092,-.095],[.14,.0755,.0925,-.1],[.16,.077,.0955,-.1035],[.18,.077,.095,-.104],[.2,.0735,.09,-.101],[.22,.065,.0785,-.093],[.238,.051,.06,-.079],[.252,.031,.036,-.054],[.262,0,-.008,-.008]];
const noseRidge=[[.15,0],[.142,.003],[.132,.0068],[.12,.011],[.11,.0148],[.1,.0195],[.094,.0215],[.088,.018],[.083,.007],[.078,.0005],[.07,0]];
function readRow(rows,h){
 let k=1;while(k<rows.length-1&&(rows[k][0]-h)*(rows[1][0]-rows[0][0])<0)k++;
 const a=rows[k-1],b=rows[k],t=clamp((h-a[0])/(b[0]-a[0]),0,1);return a.map((v,i)=>v+(b[i]-v)*t)
}
// A face differs in jaw, cheeks, nose, lips, eyes and brows.
function faceShape(seed,woman){
 const r=n=>{const v=Math.sin(seed*53.17+n*19.31)*9631.7;return 2*(v-Math.floor(v))-1};
 return {jaw:(woman?.93:1.035)+.035*r(1),cheek:1+.5*r(2),nose:(woman?.9:1.06)+.13*r(3),wing:(woman?.92:1.06)+.14*r(4),lips:(woman?1.35:.9)+.25*r(5),eye:(woman?1.06:.97)+.05*r(6),set:.0305+.0012*r(7),tilt:.0012*r(8)+(woman?.0011:.0002),brow:(woman?.0034:.005)+.0008*r(9),arch:(woman?.0042:.0026)+.0012*r(10),chin:(woman?.8:1.15)+.3*r(11),smile:.0008*r(12)}
}
function headSurface(s){
 const row=h=>readRow(headRows,h),soft=h=>{const t=clamp((.105-h)/.1,0,1);return 1+(s.jaw-1)*t};
 // How far the face stands out from the plain skull.
 function relief(x,h){
  const X=Math.abs(x),n=readRow(noseRidge,h)[1]*s.nose;
  return n*bell(x,.0062+.0036*clamp((.14-h)/.045,0,1))+.0092*s.wing*bell(X-.0112*s.wing,.0048)*bell(h-.0885,.0062)
   -.0078*bell(X-s.set,.0165)*bell(h-.1345,.0105)+.0036*bell(X-.026,.022)*bell(h-.1535,.0075)
   +.0042*s.cheek*bell(X-.043,.0145)*bell(h-.107,.0145)+.0042*bell(x,.021)*bell(h-.058,.016)
   +.0027*s.lips*bell(x,.0135)*bell(h-.0628,.0036)+.0034*s.lips*bell(x,.0125)*bell(h-.0515,.0044)-.0022*bell(x,.017)*bell(h-.0572,.002)
   -.0032*bell(x,.015)*bell(h-.0405,.0052)+.005*s.chin*bell(x,.0145)*bell(h-.017,.0115)-.0022*bell(X-.066,.012)*bell(h-.155,.016)
 }
 const at=(a,h)=>{
  const [,w,f,b]=row(h),S=Math.sin(a),C=Math.cos(a),x=w*soft(h)*Math.sign(S)*Math.pow(Math.abs(S),.9);
  return [x,h,C>=0?f*Math.pow(C,.82)+relief(x,h)*Math.min(1,C*2):b*Math.pow(-C,.9)]
 };
 // The skin straight in front of a point on the face.
 const face=(x,h,o=0)=>{const [,w,f]=row(h),q=Math.min(.98,Math.abs(x)/(w*soft(h))),S=Math.pow(q,1/.9);return [x,h,f*Math.pow(Math.sqrt(1-S*S),.82)+relief(x,h)+o]};
 return {row,at,face,soft}
}
// Collects a finished shape: rows of points with a color and a light for each point.
function headBuilder(){
 const out=[];
 function grid(rows,color,id,{closed=true,wear=()=>1,skip=null}={}){
  const m=rows.length,n=rows[0].length,N=rows.map((row,k)=>row.map((p,i)=>{
   const a=row[i<n-1?i+1:closed?0:i],b=row[i?i-1:closed?n-1:0],c=rows[Math.min(m-1,k+1)][i],d=rows[Math.max(0,k-1)][i];
   const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2],X=c[0]-d[0],Y=c[1]-d[1],Z=c[2]-d[2];
   let v=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],l=Math.hypot(...v);
   if(l<1e-9){const q=rows[k?k-1:1],e=q[i],g=q[closed?(i+(n>>1))%n:i];v=[p[0]-(e[0]+g[0])/2,p[1]-(e[1]+g[1])/2,p[2]-(e[2]+g[2])/2];l=Math.hypot(...v)||1}
   return v.map(q=>q/l)
  }));
  const paint=typeof color==='function'?rows.map((row,k)=>row.map((p,i)=>packColor(color(k,i,p)))):null,plain=paint?0:packColor(color);
  for(let k=1;k<m;k++)for(let i=0;i<(closed?n:n-1);i++){
   if(skip&&skip(k,i))continue;
   const j=(i+1)%n;
   for(const [K,I,at] of [[k-1,i,i],[k-1,j,i+1],[k,j,i+1],[k,j,i+1],[k,i,i],[k-1,i,i]]){
    const p=rows[K][I],q=N[K][I];out.push(p[0],p[1],p[2],paint?paint[K][I]:plain,wear(K,at),id,q[0],q[1],q[2])
   }
  }
 }
 // A thin patch laid on the face, fanned from its middle.
 function patch(points,color,id=matte,light=1){
  const c=[0,1,2].map(k=>points.reduce((a,p)=>a+p[k],0)/points.length),p=packColor(color);
  for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];for(const v of [c,a,b]){const t=clamp(v[0]*5,-.45,.45);out.push(v[0],v[1],v[2],p,light,id,t,0,Math.sqrt(1-t*t))}}
 }
 return {out,grid,patch}
}
const headAngles=[4,8.5,13.5,20,28,37,48,62,79,97,119,147],headHeights=[-.014,0,.01,.02,.03,.04,.046,.0515,.0572,.0628,.069,.077,.083,.088,.094,.1,.108,.117,.126,.134,.142,.151,.161,.175,.192,.21,.226,.24,.252,.262];
// Soft tufts and locks: how far hair rises here and how much light reaches it.
function lockAt(style,a,h,seed){
 const w=Math.sin(a*3+seed*7+h*9)*.6;
 if(style==='curls'){const v=Math.sin(a*11+3*Math.sin(h*75+seed))*Math.sin(h*105+2*Math.sin(a*6+seed*3));return [.0065*v,.8+.24*v]}
 const q=style==='swept'?a*7+h*46+w:style==='short'?a*9-h*30+w*1.5:style==='buzz'?0:a*8+Math.sin(h*24+seed+a*2)*.9+w,v=Math.abs(Math.sin(q));
 return style==='buzz'?[0,.92]:[(style==='short'?.0055:.0062)*(Math.sqrt(v)-.6),.66+.42*v]
}
function buildHead(q,tone,hair,woman,level,smile){
 const seed=q.height*100%7,shape=faceShape(seed,woman),{row,at,face,soft}=headSurface(shape),B=headBuilder(),fine=level<1,near=level<2,capped=q.cut==='cap';
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),warm=[tone[0]*.93,tone[1]*.66,tone[2]*.62],lip=[tone[0]*.8,tone[1]*.52,tone[2]*.52],bristle=mix(tone,shade(hair,1.2),q.beard?.62:woman?0:.1);
 const angles=fine?[0,...headAngles,180,...headAngles.slice().reverse().map(a=>-a)]:near?[0,14,30,52,80,115,150,-180,-150,-115,-80,-52,-30,-14]:[0,50,95,140,-140,-95,-50];
 const heights=fine?headHeights:near?[-.014,0,.012,.03,.05,.07,.088,.105,.125,.15,.18,.21,.235,.252,.262]:[-.014,.004,.035,.09,.15,.21,.245,.262],rad=angles.map(a=>a*PI/180);
 const covered=q.cut!=='buzz';
 B.grid(heights.map(h=>rad.map(a=>at(a,h))),(k,i,[x,h,z])=>{
  if(!near)return q.beard&&h<.06&&z>0?bristle:tone;
  const X=Math.abs(x),front=z>.03?1:0;let c=tone;
  c=mix(c,warm,front*(.22*bell(X-.043,.017)*bell(h-.1,.015)+.24*bell(x,.011)*bell(h-.092,.01)));
  if(bristle!==tone){const t=clamp((.075-h)/.012,0,1)*clamp((z+.015)/.03,0,1)*(1-bell(x,.02)*bell(h-.057,.0065))+bell(x,.024)*bell(h-.073,.0045);c=mix(c,bristle,clamp(t,0,1))}
  const wide=.0205+(smile?.004:0),up=(smile?.0032:shape.smile)*(x/wide)**2,g=h-up;
  return front?mix(c,lip,clamp(1.5*bell(x,wide*.78)*bell(g-.0572,.0072*Math.sqrt(shape.lips))-.3,0,.86)):c
 },skinned,{wear:(k,i)=>{
  const h=heights[k],a=rad[i%rad.length],front=Math.cos(a)>.2,X=Math.abs(at(a,h)[0]);
  let b=1-.3*clamp((.012-h)/.03,0,1);
  if(front)b*=1-.2*bell(X-shape.set*.86,.012)*bell(h-.138,.009)-.16*bell(h-.0815,.004)*bell(X,.013)-.1*bell(h-.041,.004)*bell(X,.014)-(covered?.16*clamp((h-.172)/.02,0,1):0);
  else if(covered)b*=.86;
  return wearAt(b,0,h*100+4)
 },skip:covered?(k,i)=>{const h=heights[k-1],a=Math.abs(rad[i]),b=Math.abs(rad[(i+1)%rad.length]);return h>.214||h>.075&&Math.min(a,b)>2.2}:null});
 if(near){
  // Ears.
  for(const k of [-1,1])B.grid([[.093,.002,.004,0],[.098,.006,.009,.001],[.108,.0085,.0115,0],[.124,.011,.0165,-.002],[.138,.012,.017,-.004],[.149,.008,.011,-.005],[.154,0,0,-.005]].map(([y,w,d,z])=>Array.from({length:fine?10:6},(_,i)=>{const a=2*PI*i/(fine?10:6);return [k*(.0755+w*(.55+.45*Math.sin(a))*(1+.35*Math.max(0,-Math.cos(a)))),y,z-.006+d*Math.cos(a)]})),mix(tone,warm,.3),skinned,{wear:(r,i)=>wearAt(.72+.28*Math.max(0,Math.sin(2*PI*i/(fine?10:6))),0,r)});
 }
 if(near)for(const k of [-1,1]){
  // An almond of white, an iris tucked under the lid, a lash line and the lids.
  const c=k*shape.set,h=.1332,W=.0136*shape.eye,up=.0062*shape.eye,down=.0044*shape.eye,m=fine?10:6;
  const rim=t=>{const s=Math.sin(PI*t),x=-1+2*t;return {x:c+W*x,top:h+up*Math.pow(s,.8)+shape.tilt*x*k,low:h-down*Math.pow(s,.9)+shape.tilt*x*k-.0008*(1-x*x)}};
  const out=(x,y,o)=>{const p=face(x,y,0),e=face(c,h,0);return [x,y,.35*p[2]+.65*(e[2]-.004*((x-c)/W)**2)+o]};
  const T=Array.from({length:m+1},(_,i)=>rim(i/m));
  B.grid([T.map(p=>out(p.x,p.top,.001)),T.map(p=>out(p.x,(p.top*2+p.low)/3,.0026)),T.map(p=>out(p.x,(p.top+p.low*2)/3,.0026)),T.map(p=>out(p.x,p.low,.001))],[.9,.87,.84],skinned,{closed:false,wear:r=>wearAt([.5,.84,.98,.9][r])});
  const eyes=[[.23,.14,.085],[.2,.12,.075],[.33,.22,.12],[.22,.32,.38],[.3,.34,.24]][hair[0]>.25?2+Math.floor(seed*7)%3:Math.floor(seed*5)%2],R=.0058*shape.eye;
  const disk=(r,o,col,n,id)=>B.patch(Array.from({length:n},(_,i)=>{const a=2*PI*i/n,x=c+r*Math.cos(a),y=h+.0008+r*Math.sin(a),t=clamp((x-c)/W/2+.5,0,1),e=rim(t);return out(x,clamp(y,e.low+.0002,e.top-.0006),o)}),col,id);
  disk(R,.0034,shade(eyes,.62),fine?12:6,matte);if(fine)disk(R*.8,.0037,shade(eyes,1.25),10,matte);
  if(fine){disk(R*.42,.004,[.015,.014,.016],8,matte);B.patch([[0,0],[.0013,0],[.0013,.0013],[0,.0013]].map(([x,y])=>out(c+.0012+x,h+.0024+y,.0046)),[1.25,1.25,1.25],matte)}
  const lash=(woman?.0017:.0011)*(fine?1:1.5);
  B.grid([T.map(p=>out(p.x,p.top+lash,.0034)),T.map(p=>out(p.x,p.top-lash*.35,.0044))],shade(hair,.42),matte,{closed:false});
  if(fine){
   // The lids: a soft fold above and a fine rim below.
   B.grid([T.map((p,i)=>{const s=Math.sin(PI*i/m);return face(p.x,p.top+.001+.0052*s,.0006)}),T.map((p,i)=>out(p.x,p.top+.001+.0026*Math.sin(PI*i/m),.0036)),T.map(p=>out(p.x,p.top+.0006,.0036))],mix(tone,warm,.35),skinned,{closed:false,wear:r=>wearAt([.74,.97,.86][r])});
   B.grid([T.map(p=>out(p.x,p.low+.0004,.0022)),T.map((p,i)=>out(p.x,p.low-.0012,.0028)),T.map((p,i)=>face(p.x,p.low-.003-.0012*Math.sin(PI*i/m),.0004))],mix(tone,warm,.4),skinned,{closed:false,wear:r=>wearAt([.8,.94,.95][r])})
  }
  // Brows.
  const brow=[-1,-.55,-.1,.4,1].map((u,i)=>{const x=k*(shape.set+.0028+u*.0165),y=.1505+shape.arch*(1-((u-.35)/1.35)**2)-.0014,t=shape.brow*[.75,1,1,.8,.12][i];return [x,y,t]});
  B.grid([brow.map(([x,y,t])=>face(x,y+t,.0012)),brow.map(([x,y,t])=>face(x,y+t*.5,.003)),brow.map(([x,y])=>face(x,y,.0014))],mix(shade(hair,.8),tone,hair[0]>.5?.25:.06),haired,{closed:false,wear:(r,i)=>wearAt(1,i*9,60)})
 }
 if(near){
  // Nostrils and the line between the lips.
  if(fine)for(const k of [-1,1])B.patch([0,1,2,3,4,5].map(i=>{const a=PI*i/3;return face(k*.0066*shape.wing+.0031*Math.cos(a),.0846+.0015*Math.sin(a),.0007)}),shade(lip,.36),matte);
  const wide=smile?.0242:.0198,line=Array.from({length:9},(_,i)=>{const u=i/4-1,x=u*wide;return [x,.0572+(smile?.0034:shape.smile)*u*u+(smile?0:.0006*Math.cos(u*PI*2)),.0011*(1-u*u*.7)]});
  B.grid([line.map(([x,y,t])=>face(x,y+t*.7,.0019)),line.map(([x,y,t])=>face(x,y-t*.7,.0019))],shade(lip,.42),matte,{closed:false})
 }
 if(q.moustache&&near){
  const dark=shade(hair,.9);
  for(const k of [-1,1])B.grid([[0,.0745,.0715],[.01,.0765,.0665],[.02,.071,.0635],[.027,.064,.0605]].map(([x,t,b])=>[face(k*x,t,.0008),face(k*x,(t+b)/2,.0038),face(k*x,b,.001)]),dark,haired,{closed:false,wear:(r,i)=>wearAt(.95,r*6,60)});
  B.patch([[-.009,.028],[.009,.028],[.011,.014],[0,.006],[-.011,.014]].map(([x,h])=>face(x,h,.0016)),dark,haired)
 }
 hairOn(B,q,hair,woman,level,seed,{row,face,soft});
 if(q.glasses&&near){
  const frame=q.frame||[.05,.045,.045],lens=(x,h)=>[x,h,.1035-.9*Math.max(0,Math.abs(x)-.035)],m=fine?14:8;
  for(const k of [-1,1]){
   const ring=r=>Array.from({length:m},(_,j)=>{const a=2*PI*j/m,c=Math.cos(a),s=Math.sin(a);return lens(k*.0325+r*.0205*Math.sign(c)*Math.pow(Math.abs(c),.8),.1325+r*.0162*Math.sign(s)*Math.pow(Math.abs(s),.8))}),deep=ring(1).map(p=>[p[0],p[1],p[2]-.003]);
   B.grid([ring(.88),ring(1),deep],frame,gloss);
   B.grid([[[k*.0515,.141,.092],[k*.0515,.1375,.092]],[[k*.0765,.14,.05],[k*.0765,.1365,.05]],[[k*.0815,.139,0],[k*.0815,.135,0]],[[k*.08,.13,-.022],[k*.08,.126,-.022]]],frame,gloss,{closed:false})
  }
  B.grid([[[-.0125,.139,.1045],[-.0125,.1355,.1045]],[[0,.1405,.1065],[0,.137,.1065]],[[.0125,.139,.1045],[.0125,.1355,.1045]]],frame,gloss,{closed:false})
 }
 if(q.phones&&near&&!capped){
  const col=[.13,.13,.14];
  B.grid(Array.from({length:11},(_,i)=>{const a=PI*i/10,x=.1*Math.cos(a),h=.15+.142*Math.sin(a);return [[-1,-.012],[1,-.012],[1,.012],[-1,.012]].map(([o,f])=>[x*(1+o*.045),.15+(h-.15)*(1+o*.035),f-.005])}),col,gloss);
  for(const k of [-1,1])B.grid([[.076,.024],[.082,.034],[.1,.036],[.11,.029],[.113,0]].map(([x,r])=>Array.from({length:12},(_,i)=>[k*x,.135+r*1.15*Math.sin(PI*i/6),-.004+r*Math.cos(PI*i/6)])),col,gloss)
 }
 return new Float32Array(B.out)
}
// Hair is a skin over the skull, combed into locks, with a hairline above the brow.
function hairOn(B,q,hair,woman,level,seed,{row,soft}){
 const fine=level<1,near=level<2,n=fine?44:near?20:9,hat=q.cut==='cap',dye=hair[0]>.5?.16:.1;
 function mop(cut,rows,color,style,id){
  // Fill in between the rows that describe the cut.
  const R=[],step=fine?.0085:near?.024:.06;
  rows.forEach((r,k)=>{if(k){const a=rows[k-1],m=Math.max(1,Math.round(Math.abs(r[0]-a[0])/step));for(let j=1;j<m;j++)R.push(a.map((v,i)=>v+(r[i]-v)*j/m))}R.push(r)});
  // Round the crown, which straight lines would leave as a cone.
  const top=rows[rows.length-1][0],b=rows[rows.length-3];
  const lit=[],P=R.map((r,k)=>{
   let [h,w,d,z,tuck]=r;const [,W,F,K]=row(h),D=(F-K)/2,Z=(F+K)/2;lit[k]=[];
   if(h>b[0]&&h<top){const t=(h-b[0])/(top-b[0]),c=Math.sqrt(1-t*t);w=b[1]*c;d=b[2]*c}
   return Array.from({length:n},(_,i)=>{
    const a=2*PI*i/n+PI,u=Math.sin(a),v=Math.cos(a),[rise,light]=near&&style?lockAt(style,a,h,seed):[0,1],end=k<2&&style&&near?.45+.3*k:1,brow=tuck!==undefined&&v>.2?1-.65*ease((v-.2)/.5)*(tuck>0?1:.55):1,g=1+(rise*end*brow)/Math.max(.045,w);
    let x=w*u*g,y=h,f=z+d*v*g,l=light;
    if(k===0&&style&&near)y+=.007*Math.sin(a*13+seed)*Math.sin(a*5+seed*2);
    if(tuck&&tuck<=1){
     const inside=ease((v+.05)/.42);
     if(tuck<1){const front=ease((v-.2)/.6),U=Math.abs(u);y+=Math.min(1,tuck*2.5)*(front*(woman?-.002:-.004)+(woman?.004:.012)*bell(U-.62,.2)*(v>0?1:0)+.006*u*front)}
     x+=(W*soft(h)*u*.93-x)*tuck*inside;f+=(Z+D*v*.93-f)*tuck*inside;l*=1-.12*inside*tuck
    }
    lit[k][i]=l*(style==='curls'?1:.9+.1*Math.min(1,k/3));return [x,y,f]
   })
  });
  B.grid(P,near&&style?(k,i)=>{const s=Math.sin(i*5.3+seed)*Math.sin(i*2.1);return color.map(v=>v*(1+dye*s))}:color,id,{wear:(k,i)=>wearAt(lit[k][i%n],64*i/n,Math.min(250,(R[k][0]+.35)*170))})
 }
 if(hat){
  mop('hair',woman?hairCuts.long.slice(0,7):hairCuts.short.slice(0,3),hair,woman?'long':'short',haired);
  mop('hat',hairCuts.cap,q.knit,'',knitted)
 }else mop(q.cut,hairCuts[q.cut],hair,q.cut==='bob'||q.cut==='long'?'long':q.cut,haired);
 if(q.tail==='bun')B.grid([[.17,0],[.178,.032],[.19,.042],[.21,.047],[.235,.043],[.252,.03],[.262,0]].map(([h,w],k)=>Array.from({length:near?16:7},(_,i)=>{const a=2*PI*i/(near?16:7),g=1+.07*Math.sin(a*3+k*1.1);return [w*g*Math.sin(a),h,-.098+w*g*Math.cos(a)]})),hair,haired,{wear:(k,i)=>wearAt(.72+.28*Math.abs(Math.sin(k*1.1+i*.9)),i*4,k*8+100)})
}
const headShelf=new Map();let headsMade=0;
const tint3=c=>Math.round(c[0]*99)*10000+Math.round(c[1]*99)*100+Math.round(c[2]*99);
// The finished head for this person. New ones are spread over several frames.
function headFor(q,tone,hair,woman,level,smile){
 const slot=level*2+(smile?1:0);
 let shelf=q.heads;
 if(!shelf){
  const key=[q.cut,q.tail,tint3(tone),tint3(hair),woman?1:0,q.height,q.glasses?tint3(q.frame||[0,0,0]):'',q.beard,q.moustache,q.phones,q.cut==='cap'?tint3(q.knit):''].join();
  shelf=headShelf.get(key);if(!shelf){if(headShelf.size>140)headShelf.delete(headShelf.keys().next().value);headShelf.set(key,shelf=[])}
  if(q.keep)q.heads=shelf
 }
 if(!shelf[slot]){
  if(level<2&&headsMade>=2){const other=shelf.find(Boolean);if(other)return other;return shelf[4]=buildHead(q,tone,hair,woman,2,false)}
  if(level<2)headsMade++;shelf[slot]=buildHead(q,tone,hair,woman,level,smile)
 }
 return shelf[slot]
}
// Place a finished shape. at() moves a point from its own space into the world.
function stampShape(m,at){
 const o=at(0,0,0),X=at(.1,0,0),Y=at(0,.1,0),Z=at(0,0,.1),a=X.map((v,i)=>(v-o[i])*10),b=Y.map((v,i)=>(v-o[i])*10),c=Z.map((v,i)=>(v-o[i])*10),n=m.length,k=1/Math.hypot(...a);
 const [ax,ay,az]=a,[bx,by,bz]=b,[cx,cy,cz]=c,[ox,oy,oz]=o;
 let out,t;if(batch.data){batch.reserve(n);out=batch.data;t=batch.length}else{out=new Float32Array(n);t=0}
 for(let i=0;i<n;i+=9,t+=9){
  const x=m[i],y=m[i+1],z=m[i+2],p=m[i+6]*k,q=m[i+7]*k,r=m[i+8]*k;
  out[t]=ox+ax*x+bx*y+cx*z;out[t+1]=oy+ay*x+by*y+cy*z;out[t+2]=oz+az*x+bz*y+cz*z;
  out[t+3]=m[i+3];out[t+4]=m[i+4];out[t+5]=m[i+5];
  out[t+6]=ax*p+bx*q+cx*r;out[t+7]=ay*p+by*q+cy*r;out[t+8]=az*p+bz*q+cz*r
 }
 if(batch.data)batch.length=t;else for(const v of out)batch.push(v)
}
