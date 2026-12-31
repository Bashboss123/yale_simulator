// Buildings that cross a street. The map gives each as one outline down to the ground, so
// cars used to drive into a wall. Here the street runs underneath: the Temple Street Garage
// stands on its columns (Paul Rudolph, 1963, after a photograph of the George Street side),
// and the others become raised bridges between their two buildings.
const overDeck=5.4,overLevels=[5.4,9,12.6,16.2],overBand=1.75,overTop=18,overHalf=9.6;
const overCast=[.60,.525,.455],overDark=[.105,.095,.088];
let overPlan=null;
const overNear=(p,x,z)=>dist(p,[x,z])<.6;
const overSpan=(o,p,span)=>({...o,mapRecord:0,name:null,p,holes:[],color:null,min:span.from,h:span.from+span.rise*span.rows+.25,span});
const overPart=(o,p)=>({...o,mapRecord:0,name:null,p,holes:[]});
function splitOverpass(o){
 const l=o.p,k=(x,z)=>l.findIndex(p=>overNear(p,x,z));
 if(o.name==='Temple Street Garage'&&l.length===4&&overNear(l[0],87,651.3)){
  const [A,b,c,B]=l,L=dist(A,B),e=[(B[0]-A[0])/L,(B[1]-A[1])/L],at=(d,u)=>[A[0]+e[0]*d+e[1]*u,A[1]+e[1]*d-e[0]*u],local=([x,z])=>[(x-A[0])*e[0]+(z-A[1])*e[1],(x-A[0])*e[1]-(z-A[1])*e[0]];
  const p=local(b),q=local(c),W=d=>p[1]+(q[1]-p[1])*clamp((d-p[0])/(q[0]-p[0]),0,1);
  // Where George Street passes through.
  const s=local([44,759]),t=local([122,804]),mid=s[0]+(t[0]-s[0])*(17-s[1])/(t[1]-s[1]);
  overPlan={at,local,L,W,mid,th:Math.atan2(e[1],e[0]),full:l};
  const core=(a,b)=>[at(a,3.4),at(a,W(a)-3.4),at(b,W(b)-3.4),at(b,3.4)];
  const parts=[core(2,mid-overHalf-1),core(mid+overHalf+1,L-2)].map(p=>({...o,mapRecord:0,garage:'ground',p,h:overDeck,color:null}));
  o.garage='upper';o.min=overDeck;o.h=overTop;return parts
 }
 if(/College Gateway/.test(o.name||'')&&k(100.4,779.4)>0){
  const a=k(100.4,779.4),b=k(88.2,798.3),c=k(94.2,801.7),south=l.slice(b,c+1),span=[l[a],l[b],l[c],l[0]];
  if(b!==a+1||c<b)return [];
  const out=[overPart(o,south),overSpan(o,span,{from:5.2,rise:4.05,rows:4,tone:[.70,.71,.70]})];
  o.drawn=l;o.p=l.slice(0,a+1);return out
 }
 if(o.name==='The Anlyan Center'&&k(-459.1,1030.4)===2){
  o.p=l.filter((_,i)=>i!==2&&i!==3);
  return [overSpan(o,[l[1],l[2],l[3],l[4]],{from:5.2,rise:4,rows:1,tone:[.66,.64,.60]})]
 }
 if(l.length===4&&overNear(l[0],-547.7,849.3)&&overNear(l[2],-553.5,826.9)){o.span={from:5.2,rise:3.8,rows:1,tone:[.62,.63,.63]};o.min=5.2;o.h=9.25;return []}
 if(o.name==='Yale Physicians Building'&&k(-610.3,928.8)>0){
  const a=k(-591.8,921.3),b=k(-610.3,928.8),c=k(-609.2,933.2),d=k(-586,923.3);if(a<0||c<0||d!==c+1)return [];
  const lobby=[...l.slice(0,a),[-588.6,920.4],...l.slice(d)];
  const out=[overPart(o,lobby),overSpan(o,[l[b],[-588.6,920.4],l[d],l[c]],{from:5.2,rise:4,rows:1,tone:[.72,.72,.70]})];
  o.p=l.slice(b,c+1);return out
 }
 // The glass footbridge over George Street west of Temple Street is not on the map.
 if(o.name==='Temple Medical Garage')return [overSpan(o,[[-46.7,720.2],[-37.2,702.2],[-33.6,704.1],[-42.9,722.4]],{from:4.9,rise:3.7,rows:1,tone:[.60,.37,.37],pink:true})];
 return []
}
const garageUnder=(x,z)=>{if(!overPlan||Math.abs(x-47)>75||Math.abs(z-757)>112)return false;const [d,u]=overPlan.local([x,z]);return d>-.3&&d<overPlan.L+.3&&u>-.3&&u<overPlan.W(d)+.3};
// Bay lines along the sides of the garage, with a wide opening for the street.
function overBays(len,mid){
 const run=(a,b,w)=>{const n=Math.max(1,Math.round((b-a)/w));return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n)};
 return mid?[...run(1.1,mid-overHalf,8.4),...run(mid+overHalf,len-1.1,8.4)]:run(1.1,len-1.1,8.4)
}
function planOverpassWalls(){
 const g=overPlan;if(!g||!buildings.some(b=>b.garage))return;
 for(const d of overBays(g.L,g.mid))for(const u of [.6,g.W(d)-.6])for(const k of [-.8,.8])courtSolid(g,d+k,u,.42,.5,5)
}
function overpassBuild(o){
 if(o.span)return spanBuild(o);
 if(!o.garage||!overPlan)return false;
 const g=overPlan,{at,W,L,mid}=g,Y=g.Y??=ground(...at(mid,17)),K=planKit(at,Y,g.th),{P,B,frame}=K;
 group(...center(o.p));
 if(o.garage==='ground'){
  // Shops and stairs set back behind the columns.
  const q=o.p.map(g.local),m=g.local(center(o.p));
  for(let i=0;i<4;i++){
   const a=q[i],b=q[(i+1)%4],l=dist(a,b),f=frame(a,b,[a[0]+b[0]-m[0],a[1]+b[1]-m[1]]),n=Math.max(1,Math.round(l/8.4)),low=Math.min(bareGround(...at(...a)),bareGround(...at(...b)))-Y-1;
   f.rect(0,l,low,overDeck,0,poured,shade(overCast,.62));
   for(let j=0;j<n;j++){
    const x=(j+.5)*l/n,y=bareGround(...at(...f.at(x)))-Y,w=l/n-1.5;if((j*7+i)%5===3)continue;
    f.rect(x-w/2,x+w/2,y+.35,y+3.1,.03,20,.8,[w,2.75]);
    for(let k=0;k<=4;k++)f.box(x-w/2+k*w/4,y+.35,.07,2.75,.03,.06,[.12,.12,.12]);
    f.box(x,y+3.1,w+.1,.5,.03,.12,[[.33,.12,.10],[.13,.2,.18],[.2,.2,.22]][(j+i)%3])
   }
  }
  return true
 }
 const full=o.p.map(g.local),m=g.local(center(o.p));
 // A shaft that spreads into the deck above it, more on the outside than between the pair.
 const flare=[[0,0],[.52,.02],[.72,.13],[.87,.36],[.96,.68],[1,1]];
 const shaft=(f,x,y0,y1,out,deep)=>{
  const H=y1-y0,side=t=>[out>0?x-.38-.42*t:x-.38-1.5*t,out>0?x+.38+1.5*t:x+.38+.42*t];
  for(let i=1;i<flare.length;i++){
   const [s,a]=flare[i-1],[t,b]=flare[i],[l0,r0]=side(a),[l1,r1]=side(b),h0=y0+H*s,h1=y0+H*t,tone=1.02-.16*b;
   f.poly([[l0,h0],[r0,h0],[r1,h1],[l1,h1]],-.12,poured,shade(overCast,tone));
   if(deep||i<4)for(const [u,v,c] of [[l0,l1,.7],[r0,r1,.82]])quad(f.pt(u,h0,-1),f.pt(u,h0,-.12),f.pt(v,h1,-.12),f.pt(v,h1,-1),13,shade(overCast,c*f.light))
  }
 };
 // Parapets rounded like a rolled edge.
 const lip=[[-.25,0,.55],[.24,.1,.74],[.5,.5,.93],[.5,1.28,1.02],[.3,1.62,1.1],[-.15,overBand,1.16]];
 for(let i=0;i<4;i++){
  const a=full[i],b=full[(i+1)%4],l=dist(a,b),f=frame(a,b,[a[0]+b[0]-m[0],a[1]+b[1]-m[1]]),long=l>100,centre=long?(Math.abs(a[0]-mid)<Math.abs(l-mid)||true)&&Math.abs(mid-a[0]):0,xs=overBays(l,centre);
  overLevels.forEach((y,j)=>{
   const e=[-.45,...xs.slice(1,-1).filter((_,k)=>(k+j)%2===0),l+.45];
   for(let k=1;k<e.length;k++){
    const x0=e[k-1],x1=e[k],tone=.96+.09*((k*5+j*3+i)%4)/3;
    for(let r=1;r<lip.length;r++){const [z0,h0]=lip[r-1],[z1,h1,c]=lip[r];quad(f.pt(x0,y+h0,z0),f.pt(x1,y+h0,z0),f.pt(x1,y+h1,z1),f.pt(x0,y+h1,z1),poured,shade(overCast,c*tone*f.light))}
    if(k>1)f.rect(x0-.035,x0+.035,y+.35,y+1.4,.512,13,shade(overCast,.35))
   }
   // The dim parking floors behind the openings.
   if(j){
    const y0=overLevels[j-1]+overBand;
    f.rect(.2,l-.2,y0-.4,y,-3.2,13,overDark);
    quad(f.pt(0,y,-.2),f.pt(l,y,-.2),f.pt(l,y,-3.2),f.pt(0,y,-3.2),13,shade(overCast,.36));
    for(let k=1;k<xs.length;k+=2)f.box((xs[k-1]+xs[k])/2,y-.16,.5,.07,-2,.3,[1.7,1.35,.85])
   }
  });
  for(const x of xs)for(const k of [-1,1]){
   const s=x+k*.8,y=bareGround(...at(...f.at(s)))-Y-.4;shaft(f,s,y,overDeck,k,true);
   for(let j=1;j<4;j++)shaft(f,s,overLevels[j-1]+overBand-.1,overLevels[j],k,false)
  }
  if(long){
   // The beam over the street, with rounded corners.
   const line=[[0,3.7],[.45,4.5],[1.2,4.95],[2.6,5.12]];
   for(const s of [-1,1])for(let r=1;r<line.length;r++){const [u,h]=line[r-1],[v,k]=line[r],X=t=>centre+s*(overHalf-.4-t);f.poly([[X(u),h],[X(v),k],[X(v),overDeck+.1],[X(u),overDeck+.1]],-.1,poured,shade(overCast,.9))}
   f.rect(centre-overHalf+3,centre+overHalf-3,5.12,overDeck+.1,-.1,poured,shade(overCast,.9))
  }
 }
 // Underside, with the ribs and lamps over the street.
 const nd=26,nu=4;
 for(let i=0;i<nd;i++)for(let j=0;j<nu;j++){const d=L*i/nd,e=L*(i+1)/nd;quad(P(d,W(d)*j/nu,overDeck),P(e,W(e)*j/nu,overDeck),P(e,W(e)*(j+1)/nu,overDeck),P(d,W(d)*(j+1)/nu,overDeck),13,shade(overCast,.62))}
 for(let u=2.6;u<W(mid)-1;u+=3)B(mid,u,5.05,2*overHalf+1,.42,.4,shade(overCast,.74));
 for(const d of [-6.8,0,6.8])for(let u=4.1;u<W(mid)-2;u+=6)B(mid+d,u,4.98,.42,.42,.1,[1.9,1.6,1.1]);
 for(const e of [-1,1])for(let u=6;u<W(mid)-4;u+=7.4)B(mid+e*(overHalf+.4),u,-1,.7,.7,overDeck+1,shade(overCast,.8));
 roof2(o.p,Y+overTop-.35);
 // Pavement under the columns, following the ground.
 const pave=(d0,d1,u0,u1)=>{const n=Math.ceil((d1-d0)/3),c=Math.max(1,Math.ceil((u1(d0)-u0(d0))/3)),q=(i,j)=>{const d=d0+(d1-d0)*i/n,a=at(d,u0(d)+(u1(d)-u0(d))*j/c);return [a[0],ground(...a)+.035,a[1]]};for(let i=0;i<n;i++)for(let j=0;j<c;j++)quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),poured,shade([.60,.575,.54],.985+.03*((i*7+j*5)%4)/3))};
 for(const [a,b] of [[0,mid-overHalf+.4],[mid+overHalf-.4,L]]){pave(a,b,()=>0,()=>3.6);pave(a,b,d=>W(d)-3.6,W)}
 for(const s of [-1,1])pave(mid+(s<0?-overHalf-1.1:8.1),mid+(s<0?-8.1:overHalf+1.1),()=>3.6,d=>W(d)-3.6);
 pave(0,2.2,()=>3.6,d=>W(d)-3.6);pave(L-2.2,L,()=>3.6,d=>W(d)-3.6);
 return true
}
function spanBuild(o){
 const {from,rise,rows,tone,pink}=o.span,p=o.p,mid=center(p),Y=Math.max(...p.map((q,i)=>ground((q[0]+mid[0])/2,(q[1]+mid[1])/2)),ground(...mid)),K=planKit((x,z)=>[x,z],Y,0),{P,frame}=K,frameTone=pink?[.40,.20,.21]:shade(tone,.55);
 group(...mid);
 const top=from+rows*rise,side=[[p[0],p[1]],[p[3],p[2]]];
 for(const [a,b] of side){
  const f=frame(a,b,[a[0]+b[0]-mid[0],a[1]+b[1]-mid[1]]),n=Math.max(2,Math.round(f.len/1.7)),w=f.len/n;
  for(let r=0;r<rows;r++){
   const y=from+r*rise,sill=pink?1.35:.95;
   f.rect(0,f.len,y,y+sill,0,13,shade(tone,.98));f.rect(0,f.len,y+sill-.09,y+sill,.02,13,frameTone);f.rect(0,f.len,y,y+.06,.02,13,shade(tone,.6));
   for(let i=0;i<n;i++)f.rect(i*w,(i+1)*w,y+sill,y+rise,-.02,20,.8,[w,rise-sill]);
   for(let i=0;i<=n;i++)f.box(clamp(i*w,.05,f.len-.05),y+sill,.09,rise-sill,-.02,.09,frameTone)
  }
  f.rect(0,f.len,top-.02,top+.25,.03,13,pink?frameTone:shade(tone,1.04))
 }
 for(const [a,b] of [[p[0],p[3]],[p[1],p[2]]])frame(a,b,[a[0]+b[0]-mid[0],a[1]+b[1]-mid[1]]).rect(0,dist(a,b),from,top+.25,0,13,shade(tone,.8));
 quad(P(...p[0],from),P(...p[1],from),P(...p[2],from),P(...p[3],from),13,shade(tone,.5));
 roof2(p,Y+top+.25);
 return true
}
