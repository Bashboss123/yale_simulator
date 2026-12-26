// Facade indices follow the uploaded polygons. Only use the detailed models
// for the matching geometry. New or reordered imports retain generic walls.
function courtModel(o){
 if(!o.campus)return '';
 const match={
  'Woolsey Hall':[7,271.6,-228.9,'woolsey'],
  'Schwarzman Center':[15,269.1,-237.8,'commons'],
  'Yale Science Building':[11,662.5,-937.1,'science'],
  'Yale Science Building Pavilion':[8,590.3,-858.3,'pavilion'],
  'Bass Center-Yale Science Building Connector':[4,663.9,-941.8,'bridge']
 }[o.name];
 return match&&o.p.length===match[0]&&dist(o.p[0],campusXY(match[1],match[2]))<.3?match[3]:''
}
const lime=[.88,.85,.77],smoke=[.3,.33,.34],brass=[.74,.55,.27];
// Round-headed windows and fanlights. Trim follows the openings even on short bays.
function roman(f,x,y,w,v,z,entrance=false){
 const {block,face,pt}=f,r=w/2,s=y+v-r;
 face(x,y,w,s-y,z,21,[1.32,1.32,1.26],1,2);
 const arc=(a,R,d)=>pt(x+R*Math.cos(a),s+R*Math.sin(a),z+d);
 for(let k=0;k<16;k++){
  const a=k*PI/16,b=a+PI/16;
  quad(arc(a,r,0),arc(b,r,0),arc(0,0,0),arc(0,0,0),13,[.2,.27,.29]);
  quad(arc(a,r,.04),arc(b,r,.04),arc(b,r+.31,.04),arc(a,r+.31,.04),13,shade(lime,k%2?.92:1));
  if(!(k%2))quad(arc(a,r,.06),arc(a+.036,r,.06),arc(0,0,.06),arc(0,0,.06),13,sand)
 }
 for(const j of [-1,1]){
  block(x+j*(r+.14),y,.27,s-y,z-.05,.19,lime);
  block(x+j*(r+.14),s-.16,.46,.24,z-.06,.27,lime)
 }
 block(x,s-.1,w,.19,z,.13,sand);
 block(x,y-.25,w+.82,.24,z-.05,.36,lime);
 block(x,y+v-.14,.37,.56,z,.24,lime);
 if(entrance){face(x,y,w-.15,4.37,z+.045,19);block(x,y+4.36,w+.13,.22,z,.3,brass)}
}
// Tapered stone shafts, alternating flutes, stepped capitals and square plinths.
function order(f,x,z,top,R){
 const {pt,block}=f;
 block(x,-1,2.76*R,1.83,z-R*1.38,R*2.76,sand);
 for(let [h,v,r] of [[.82,.28,1.27],[1.1,.16,1.1],[top-1.32,.18,1],[top-.48,.2,1.29],[top-.28,.28,1.47]])
  block(x,h,r*R*2,v,z-r*R,r*R*2,lime);
 const Q=(j,r,h)=>pt(x+r*R*Math.cos(j*PI/16),h,z+r*R*Math.sin(j*PI/16));
 for(let j=0;j<32;j++){
  let sun=.74+.28*Math.sin(j*PI/16+.63)+(j%2?.055:-.066);
  quad(Q(j,1,1.24),Q(j+1,1,1.24),Q(j+1,.83,top-1.25),Q(j,.83,top-1.25),13,shade(lime,sun));
  quad(Q(j,.91,top-1.2),Q(j+1,.91,top-1.2),Q(j+1,1.26,top-.46),Q(j,1.26,top-.46),13,shade(lime,sun*.9))
 }
}
function commonsHall(f,i,h){
 const {pt,len:L,block,face,band}=f,m=L/2;
 if(i===1)return; // common wall with Woolsey
 const covered=i===14,gate=i===0||i===4;
 const recess=covered?-4.55:0;
 if(gate){
  // A clear opening at each end of the Memorial Hall passage.
  for(let j of [-1,1]){
   const w=m-2.59;
   face(m+j*(2.59+w/2),-3,w,9.6,0,15,white,w/4,2.4);
   block(m+j*2.78,-1,.42,7,.01,.35,lime);
   order(f,m+j*(m-.89),.54,15.68,.71)
  }
  face(m,6.6,L,h-6.6,0,15,white,L/4,3.3);
  roman(f,m,6.9,4.4,7.53,.08);
  block(m,5.93,6.15,.69,-.2,1.15,lime);
  for(let j of [-1,1]){
   block(m+j*3.08,4.75,.29,1.21,.42,.3,smoke);
   block(m+j*3.08,4.85,.32,.81,.43,.32,[1,.82,.46])
  }
 }else{
  face(m,-3,L,h+3,recess,15,covered?[.72,.73,.74]:white,L/4,5.7);
  if(covered){
   // The front row follows the measured edge. The Commons wall sits behind it.
   for(let j of [0,L])quad(pt(j,-3,0),pt(j,-3,recess),pt(j,h,recess),pt(j,h,0),15,.83,1,5);
   block(m,15.66,L,h-15.66,recess,4.58,lime);
   block(m,15.49,L,.21,recess,4.55,ash);
   for(let j=0;j<14;j++)order(f,1.1+(L-2.2)*j/13,-.87,15.7,.74);
   for(let j=0;j<13;j++){
    let x=1.1+(L-2.2)*(j+.5)/13;
    roman(f,x,j===6||j===12?.1:2.4,3.04,j===6||j===12?13.54:11.24,recess+.07,j===6||j===12);
    block(x,15.3,.41,.2,-3,.41,[1,.8,.45]);
   }
  }else if(L>4.7){
   const n=Math.max(1,Math.round(L/6.75)),w=L/n;
   for(let k=0;k<n;k++){
    const x=w*(k+.5),entry=i===10&&k===0;
    roman(f,x,entry?.12:4.5,Math.min(4.02,w*.58),entry?13.9:9.51,.09,entry);
    if(!entry)face(x,1.05,w*.49,2.08,.08,21);
    if(k>0){block(w*k,0,.92,15.75,-.02,.32,lime);block(w*k,14.84,1.3,.84,0,.54,lime)}
   }
   if(i===10||i===11)band(3.78,.36,.39,lime);
  }
 }
 for(let [y,v,d,c] of [[15.55,.31,.69,lime],[15.86,.18,.56,ash],[16.04,1.16,.47,sand],[17.2,.37,.77,lime],[17.57,.15,.88,ash],[17.72,.42,1.02,lime],[h-.29,.29,.41,lime]])band(y,v,d,c);
 for(let x=.46;x<L-.3;x+=1.02)block(x,16.96,.43,.28,.41,.22,lime);
 if(L>10)for(let x=.38;x<L;x+=3.56)block(x,18.11,.64,1.45,0,.35,lime)
}
function rotundaAxis(p){return [center([p[0],p[1]]),center([p[4],p[5]])]}
function commonsOpen(p,x,z){
 const [a,b]=rotundaAxis(p);
 function local(a,b){
  const d=dist(a,b),u=(b[0]-a[0])/d,v=(b[1]-a[1])/d;
  return [(x-a[0])*u+(z-a[1])*v,(z-a[1])*u-(x-a[0])*v,d]
 }
 let [t,s,l]=local(a,b);
 if(Math.hypot(t-l*.65,s)<7.52)return true;
 if(t>-.8&&t<l+.8&&Math.abs(s)<2.36)return true;
 [t,s,l]=local(p[14],p[0]);
 if(t<.28||t>l-.28||s< -4.26||s>.01)return false;
 let step=(l-2.2)/13,nearest=clamp(Math.round((t-1.1)/step),0,13);
 return Math.hypot(t-1.1-step*nearest,s+.87)>1.02
}
// Join the documented entrances to the central chamber along a common axis.
function axisFrame(p){
 const [a,b]=rotundaAxis(p),length=dist(a,b),cx=(b[0]-a[0])/length,cz=(b[1]-a[1])/length;
 return {a,b,cx,cz,length,c:length*.65,r:7.9};
}
function floorPoint(p,dy=.06){return [p[0],ground(p[0],p[2])+dy,p[2]]}
function pave(f,start,end,inset,outer){
 const n=Math.ceil((end-start)/2.6),w=(end-start)/n;
 for(let k=0;k<n;k++){
  const v=(i,d)=>floorPoint(f.pt(start+w*i,0,d));
  quad(v(k,inset),v(k+1,inset),v(k+1,outer),v(k,outer),15,[1.12,1.14,1.16],w/8,(outer-inset)/8)
 }
}
const rotCream=[.965,.93,.845];
function rotundaPassage(p,y){
 const {a,cx,cz,length,c,r}=axisFrame(p),alpha=Math.asin(2.59/r),cut=r*Math.cos(alpha);
 const F=(t,s,h)=>[a[0]+cx*t-cz*s,y+h,a[1]+cz*t+cx*s];
 const D=(u,R,h)=>F(c+R*Math.cos(u),R*Math.sin(u),h);
 const A=landmarkFace(p[0],p[1],y),B=landmarkFace(p[4],p[5],y);
 for(let side of [-1,1]){
  const end=side===-1?A:B;
  function P(u,s,h){
   const outer=end.pt(end.len/2-side*s,h),inner=F(c+side*cut,s,h);
   return outer.map((q,i)=>q+u*(inner[i]-q))
  }
  const n=side===-1?6:2;
  for(let k=0;k<n;k++){
   let u=k/n,v=(k+1)/n;
   for(let j of [-1,1]){
    const s=2.59*j;
    quad(P(u,s,-3),P(v,s,-3),P(v,s,4.01),P(u,s,4.01),13,rotCream);
    for(let [lo,hi,tone] of [[.03,.34,shade(rotCream,.7)],[.98,1.1,shade(rotCream,1.05)],[3.71,4.05,shade(rotCream,1.04)]])
      quad(P(u,s*.98,lo),P(v,s*.98,lo),P(v,s*.98,hi),P(u,s*.98,hi),13,tone);
    quad(P(u+.012,s*.97,1.38),P(v-.012,s*.97,1.38),P(v-.012,s*.97,3.43),P(u+.012,s*.97,3.43),13,shade(rotCream,1.05));
    // Engraved names, line by line.
    for(let c=0;c<3;c++)for(let j=0;j<20;j++){const w=(v-u)/3,q=u+w*(c+.12),e=q+w*(.6+.18*Math.sin(j*5.3+c*2.1+k*1.7)),h=1.5+j*.092;quad(P(q,s*.96,h),P(e,s*.96,h),P(e,s*.96,h+.03),P(q,s*.96,h+.03),13,[.50,.47,.42])}
   }
   for(let j=0;j<16;j++){
    const C=(t,a,r)=>P(t,r*Math.cos(a*PI/16),4+r*Math.sin(a*PI/16));
    quad(C(u,j,2.59),C(v,j,2.59),C(v,j+1,2.59),C(u,j+1,2.59),13,shade(rotCream,j%2?.95:1));
    quad(C(u,j,2.48),C(u+.02,j,2.48),C(u+.02,j+1,2.48),C(u,j+1,2.48),13,lime);
    for(let t of k===0?[0,1]:[]){
     let a=C(t,j,2.59),b=C(t,j+1,2.59);
     quad(a,b,[b[0],y+(t?9.48:6.61),b[2]],[a[0],y+(t?9.48:6.61),a[2]],13,lime)
    }
   }
   if(k%2===0)quad(P(u,-.3,5.78),P(v-.04,-.3,5.78),P(v-.04,.3,5.78),P(u,.3,5.78),13,[1,.85,.53]);
   const G=(t,x)=>floorPoint(P(t,x,0));
   for(let [l,b,col] of [[-2.6,-1.95,ash],[-1.95,1.95,lime],[1.95,2.6,ash]])
    quad(G(u,l),G(v,l),G(v,b),G(u,b),13,l>-1.96&&l<1?[.86,.83,.76]:[.55,.40,.34])
  }
 }
 // Segmented circular wall, marble base, clerestory and a ribbed ceiling.
 for(let half of [0,PI])for(let i=0;i<16;i++){
  let a=half+alpha+i*(PI-2*alpha)/16,b=a+(PI-2*alpha)/16;
  const strip=(lo,hi,R,t,shade)=>quad(D(a,R,lo),D(b,R,lo),D(b,R,hi),D(a,R,hi),t,shade,1,1);
  if(halls.length&&(half===0?i>=11&&i<=14:i>=1&&i<=4)){
   strip(3.2,9.52,r,13,rotCream);strip(7.4,7.7,r-.16,13,shade(rotCream,1.05));strip(7.7,7.8,r-.3,13,shade(rotCream,1.1));continue
  }
  strip(-2,9.52,r,13,rotCream);strip(-1,.3,r-.02,13,shade(rotCream,.62));
  // Between the columns: bronze doors with glazed grilles, or a tall window over a black
  // iron screen, each under a carved half-round.
  if(i%2===0&&i!==(half?0:10)){
   const m=a+(PI-2*alpha)/16,door=i%4===0,E=(u,h,o=.1)=>D(m+u/r,r-o,h),bronze=[.115,.085,.06];
   const slab=(l,q,lo,hi,c,o=.1)=>quad(E(l,lo,o),E(q,lo,o),E(q,hi,o),E(l,hi,o),13,c);
   if(door){
    slab(-.86,.86,-.6,4.5,shade(rotCream,.86),.08);slab(-.74,.74,-.6,4.32,bronze);
    for(const e of [-1,1]){
     slab(e*.37-.3,e*.37+.3,1.05,3,[.62,.70,.70],.12);slab(e*.37-.29,e*.37+.29,.28,.86,shade(bronze,1.7),.12);
     for(const t of [-.15,0,.15])slab(e*.37+t-.014,e*.37+t+.014,1.05,3,bronze,.14);for(let q=0;q<6;q++)slab(e*.37-.3,e*.37+.3,1.25+q*.3,1.28+q*.3,bronze,.14);
     slab(e*.06-.018,e*.06+.018,1.2,1.75,[.74,.58,.30],.17)
    }
    slab(-.66,.66,3.3,4.16,[.62,.70,.70],.12);for(let q=-3;q<=3;q++)slab(q*.19-.012,q*.19+.012,3.3,4.16,bronze,.14);slab(-.66,.66,3.7,3.74,bronze,.14)
   }else{
    slab(-.52,.52,2.5,5.6,[1.7,1.72,1.66]);slab(-.03,.03,2.5,5.6,rotCream,.13);for(const h of [3.4,4.3,5.1])slab(-.52,.52,h,h+.05,rotCream,.13);
    slab(-.56,.56,-.4,2.35,bronze);for(let q=-4;q<=4;q++)slab(q*.115-.012,q*.115+.012,.42,2.23,shade(bronze,2.1),.13)
   }
   for(let j=0;j<10;j++){
    const p=(t,R)=>E(R*Math.cos(t*PI/10),5.85+R*Math.sin(t*PI/10),R>.99?.2:.12);
    quad(p(j,1.02),p(j+1,1.02),p(j+1,1.2),p(j,1.2),13,shade(rotCream,1.07));quad(p(j,.98),p(j+1,.98),p(j,0),p(j,0),13,shade(rotCream,.88+j%2*.04))
   }
   for(const [u,h,w] of [[0,6.2,.3],[-.45,6.1,.2],[.45,6.1,.2]])for(let j=0;j<8;j++){const p=t=>E(u+w*Math.cos(t*PI/4),h+w*.8*Math.sin(t*PI/4),.13);quad(p(j),p(j+1),E(u,h,.28),E(u,h,.28),13,shade(rotCream,.8+.25*Math.max(0,Math.sin((j+.5)*PI/4))))}
  }
  strip(7.4,7.7,r-.16,13,shade(rotCream,1.05));strip(7.7,7.8,r-.3,13,shade(rotCream,1.1));
  let e=D(a,r-.19,0),f=D(b,r-.19,0);
  const span=landmarkFace([e[0],e[2]],[f[0],f[2]],y);
  if(i%2===0)span.block(.01,-1,.5,8.5,0,.12,shade(rotCream,.95));
  if(i%2===0){
   const Q=(j,r,h)=>D(a+Math.sin(j*PI/6)*r/7.6,7.59+r*Math.cos(j*PI/6),h);
   for(const [h,H,R] of [[-.65,.2,.52],[.2,.42,.45],[.42,7.05,.33],[7.05,7.2,.4],[7.2,7.6,.38],[7.6,7.9,.5],[7.9,9.45,.42]])
    for(let j=0;j<12;j++)quad(Q(j,R,h),Q(j+1,R,h),Q(j+1,R,H),Q(j,R,H),13,shade(rotCream,.98+.1*Math.sin(j*PI/6)))
  }
 }
 // The shallow radial vault is separate from the outer weather dome.
 const porcelain=[1,.966,.891],rose=[.49,.282,.22],lit=[2.12,1.79,1.21];
 const profile=[[r,9.45],[7.24,9.45],[7.05,9.69],[6.34,10.12],[5.5,10.52],[4.43,10.84],[3.33,11.05],[2.89,11.05],[2.76,10.88],[2.17,10.88],[2.06,11.09],[0,11.09]];
 for(let i=0;i<96;i++){
  let a=PI*i/48,b=a+PI/48;
  for(let k=1;k<profile.length;k++){
   const [R,H]=profile[k-1],[S,V]=profile[k],tone=k===9?lit:k===8||k===10||k===2?brass:porcelain;
   quad(D(a,R,H),D(b,R,H),D(b,S,V),D(a,S,V),13,tone);
   if(i%6===0&&k>=3&&k<=6){
    for(let e of [-1,1])quad(D(a+e*.038,R,H-.08),D(a+e*.059,R,H-.06),D(a+e*.059,S,V-.06),D(a+e*.038,S,V-.08),13,lime);
    quad(D(a-.038,R,H-.07),D(a+.038,R,H-.07),D(a+.038,S,V-.07),D(a-.038,S,V-.07),13,[.93,.775,.54]);
    for(let f of [.2,.7]){
     const q=D(a,R+(S-R)*f,H+(V-H)*f-.14);
     cube(...q,.167,.167,.09,13,lit,a)
    }
   }
   if(k===9&&i%4===0)quad(D(a,R,H-.02),D(a+.021,R,H-.02),D(a+.021,S,V-.02),D(a,S,V-.02),13,brass)
  }
  const floor=(a,R)=>floorPoint(D(a,R,0),.083);
  for(const [inR,outR,color] of [[0,1.18,porcelain],[1.18,1.32,rose],[1.32,1.68,porcelain],[1.68,2.14,i%6===0?porcelain:rose],[2.14,2.34,porcelain],[2.34,2.44,rose],[2.44,6.54,i%6===0?porcelain:[.63,.48,.36]],[6.54,6.75,porcelain],[6.75,7.09,rose],[7.09,r,porcelain]])
   quad(floor(a,inR),floor(b,inR),floor(b,outR),floor(a,outR),13,color)
 }

}
function memorialDome(o,y){
 const [a,b]=rotundaAxis(o.p),x=a[0]+(b[0]-a[0])*.65,z=a[1]+(b[1]-a[1])*.65;
 const at=(t,r,h)=>[x+r*Math.cos(t),y+h,z+r*Math.sin(t)];
 const slate=shade(o.color||metal,.79);
 const levels=[[11.43,19.73],[11.43,20.35],[10.74,20.64],[10.74,23.6],[11.1,23.78],[11.1,24.26],[10.62,24.46],[10.25,25.58],[9.4,26.98],[7.87,28.65],[5.99,29.94],[3.56,30.9],[1.52,31.34],[1.52,31.67],[0,31.9]];
 for(let k=0;k<64;k++){
  const t=k*PI/32,u=t+PI/32,light=.73+.3*Math.cos(t+1.03);
  for(let i=1;i<levels.length;i++){
   const [r,h]=levels[i-1],[s,v]=levels[i],c=i<7?i===3&&k%4===1?smoke:i===2?ash:lime:i>12?brass:slate;
   quad(at(t,r,h),at(u,r,h),at(u,s,v),at(t,s,v),13,shade(c,light));
   if(i>=7&&i<=12&&k%2===0)
    quad(at(t,r+.11,h+.085),at(t+.019,r+.11,h+.085),at(t+.019,s+.11,v+.085),at(t,s+.11,v+.085),13,shade(slate,light*1.46))
  }
  if(k%4===0)quad(at(t,10.98,20.52),at(t+.052,10.98,20.52),at(t+.052,10.98,23.78),at(t,10.98,23.78),13,shade(lime,light*1.18))
 }
}
const copper=[.57,.215,.15],alloy=[.72,.76,.75],steel=[.17,.235,.27];
// Curtain wall is broken into floor plates and shaded sun-control assemblies.
function scienceWall(f,h,i,bridge){
 const {len:L,block,face,band}=f,m=L*.5,bays=Math.max(1,Math.round(L/5.5)),w=L/bays;
 const levels=bridge?5:7,dy=(h-.45)/levels;
 // The south door of the science building opens through the lowest wall.
 const door=sci&&!bridge&&i===4?17.95:null;
 if(door===null)face(m,-4,L,4.11,0,13,steel);
 else{
  const sill=sci.Y+sciDrop-f.pt(0,0)[1],head=sill+2.6;
  for(const [p,q] of [[0,door-2.85],[door+2.85,L]])face((p+q)/2,-4,q-p,4.11,0,13,steel);
  face(door,-4,5.7,4+sill,0,13,steel);if(head<.11)face(door,head,5.7,.11-head,0,13,steel)
 }
 for(let k=0;k<levels;k++){
  let y=k*dy;
  if(door!==null&&!k){
   const head=sci.Y+sciDrop-f.pt(0,0)[1]+2.6;
   for(const [p,q] of [[0,door-2.85],[door+2.85,L]])face((p+q)/2,y,q-p,dy,0,22,[.95,.9,.82],bays*(q-p)/L,1);
   face(door,head,5.7,dy-head,0,22,[.95,.9,.82],1,.5)
  }else face(m,y,L,dy,0,22,k===0?[.95,.9,.82]:[.8,.82,.86],bays,1);
  band(y+dy-.71,.69,.22,steel);
  band(y+dy-.22,.18,.28,alloy);
  if(!bridge&&L>7){
   for(let k=0;k<4;k++)block(m,y+dy-1.3-k*.24,L,.11,.36,.42,shade(copper,.9+.08*k));
   block(m,y+dy-1.16,L,.115,.92,.1,steel);
   for(let j=0;j<bays;j++)block((j+.5)*w,y+dy-1.51,.079,.27,.02,.88,smoke)
  }
 }
 for(let k=0;k<=bays;k++){
  const x=clamp(w*k,.18,L-.18);
  block(x,-1.65,.36,h+1.68,0,.48,steel);
  if(!bridge){
   block(x,-1.58,.53,h+1.6,.34,.43,copper);
   block(x+.19,-1.58,.08,h+1.6,.76,.09,[.84,.51,.31]);
   for(let j=1;j<levels;j++)block(x,j*dy,.54,.067,.76,.02,smoke)
  }
 }
 band(h-.49,.54,.67,smoke);band(h+.05,.13,.73,alloy);
 if(!bridge&&i===3){
  let x=w*(Math.floor(bays*.28)+.5);
  block(x,3.86,w*1.65,.25,0,2.71,smoke);
  block(x,3.74,w*1.6,.13,.11,2.44,brass);
  face(x,-.55,4.05,4.15,.11,22,[.75,.78,.77]);
  for(let j of [-1,1])block(x+j*.13,.93,.045,1.02,.23,.11,alloy)
 }
}
function greenhouse(f,h){
 const {block,pt}=f,m=f.len/2;
 // Parallel glazed ridges, pitched roof panels and aluminum glazing bars.
 block(m,h,18.8,.45,-36,32,smoke);
 for(let b=-1;b<=1;b++){
  const x=m+6.12*b;
  block(x,h+.45,6.08,3.02,-35.7,31.4,[1.25,1.18,1.1],22);
  for(let side of [-1,1]){
   let a=x+side*3.06;
   const E=(z,t=0)=>pt(a,h+3.47+t,z),R=(z,t=0)=>pt(x,h+5.18+t,z);
   quad(E(-4.3),E(-35.7),R(-35.7),R(-4.3),22,[1.57,1.41,1.31],6,1);
   for(let k=0;k<=20;k++){
    let z=-4.3-k*1.57;
    quad(E(z,.05),E(z-.085,.05),R(z-.085,.05),R(z,.05),13,alloy)
   }
  }
  for(let z of [-4.3,-35.7]){
   let t=pt(x,h+5.18,z);
   quad(pt(x-3.06,h+3.47,z),pt(x+3.06,h+3.47,z),t,t,13,[.5,.67,.69])
  }
  block(x,h+5.12,.21,.16,-35.78,31.56,alloy)
 }
}
function courts(o,kind){
 if(kind==='pavilion'){drawSteep();drawMarsh();return true}
 const p=o.p,h=o.h,[x,z]=center(p),y=ground(x,z);
 group(x,z);
 const fronts=p.map((a,i)=>landmarkFace(a,p[(i+1)%p.length],y));
 fronts.forEach((f,i)=>{
  if(kind==='science'&&i===3&&hillYsb)return;
  if(kind==='commons')commonsHall(f,i,h);
  else if(kind==='woolsey'){
   // Continue the adjoining limestone elevations on both sides of Memorial Hall.
   if(i!==6)commonsHall(f,i===1?11:2,h);
  }
  else scienceWall(f,h,i,kind==='bridge')
 });
 roof([p],y+h,13,o.color||alloy);
 if(kind==='commons'){
  pave(fronts[14],0,fronts[14].len,-4.62,2.14);
  rotundaPassage(p,y);memorialDome(o,y);
  // The Commons ridge follows Grove Street, inset from the colonnade.
  const f=fronts[11];
  slateRoof(f,f.len/2,-1,f.len-1.6,65.8,h+.015,4.8,shade(o.color||metal,.66));
  for(let j=0;j<7;j++)f.block(f.len/2,h+4.66,1.52,.63,-7-8.4*j,2.42,metal);
 }else if(kind==='science'){
  pave(fronts[3],0,fronts[3].len,0,3.8);
  greenhouse(fronts[4],h);
  const back=fronts[9];
  back.block(22,h,33,3.41,-35.3,29.5,alloy);
  for(let j=0;j<6;j++)back.block(22,h+.26+.52*j,32.94,.16,-5.84,.15,smoke);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   let x=10+8*i,z=-31+8*j;
   back.block(x,h+3.39,5.84,.52,z,5.64,smoke);
   back.block(x,h+3.91,5.58,.11,z+.11,5.38,alloy)
  }
 }
 return true
}
