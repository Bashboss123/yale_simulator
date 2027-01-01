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
  block(m,5.93,6.15,.69,-.2,1.15,lime);if(i===0)rotundaDoorcase(f);
  for(let j of [-1,1]){
   block(m+j*3.08,4.75,.29,1.21,.42,.3,smoke);
   block(m+j*3.08,4.85,.32,.81,.43,.32,[1,.82,.46])
  }
 }else{
  face(m,-3,L,h+3,recess,15,covered?[.72,.73,.74]:white,L/4,5.7);
  if(covered){
   // The front row follows the measured edge. The Commons wall sits behind it.
   for(let j of [0,L])quad(pt(j,-3,0),pt(j,-3,recess),pt(j,h,recess),pt(j,h,0),15,.83,1,5);
   // Seat the lintel below the roof deck, hidden by the coping.
   block(m,15.66,L,h-15.66-.08,recess,4.58,lime);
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
 for(let [y,v,d,c] of [[15.55,.31,.69,lime],[15.86,.18,.56,ash],[16.04,1.16,.47,sand],[17.2,.37,.77,lime],[17.57,.15,.88,ash],[17.72,.42,1.02,lime],[h-.29,.37,.41,lime]])band(y,v,d,c);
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
 const R=Math.hypot(t-l*.65,s);
 if(memorial&&R<memOut&&(t<l*.65+.6||R<9)){if(memPass(x,z))return true}
 else if(t>-.8&&t<l+.8&&Math.abs(s)<(t>-.35&&t<.6?plazaDoorHalf-.23:2.36))return true;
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
 const {a,cx,cz,length,c,r}=axisFrame(p),inner=side=>Math.sqrt((side<0?memOut-.02:memWall)**2-2.59**2);
 const F=(t,s,h)=>[a[0]+cx*t-cz*s,y+h,a[1]+cz*t+cx*s];
 const D=(u,R,h)=>F(c+R*Math.cos(u),R*Math.sin(u),h);
 const A=landmarkFace(p[0],p[1],y),B=landmarkFace(p[4],p[5],y);
 for(let side of [-1,1]){
  if(side===1&&memorial)continue;
  const end=side===-1?A:B,cut=inner(side);
  function P(u,s,h){
   const outer=end.pt(end.len/2-side*s,h),near=F(c+side*cut,s,h);
   return outer.map((q,i)=>q+u*(near[i]-q))
  }
  const n=side===-1?6:2;
  for(let k=0;k<n;k++){
   let u=k/n,v=(k+1)/n;
   const up=side<0&&k>1?memTop:0,tall=up?1.55:2.05,sink=up+1.38-(up?.12:0);
   for(let j of [-1,1]){
    const s=2.59*j;
    quad(P(u,s,-3),P(v,s,-3),P(v,s,4.01),P(u,s,4.01),13,rotCream);
    for(let [lo,hi,tone] of [[up+.03,up+.34,shade(rotCream,.7)],[up+.98,up+1.1,shade(rotCream,1.05)],[3.85,4.05,shade(rotCream,1.04)]])
      quad(P(u,s*.98,lo),P(v,s*.98,lo),P(v,s*.98,hi),P(u,s*.98,hi),13,tone);
    quad(P(u+.012,s*.97,sink),P(v-.012,s*.97,sink),P(v-.012,s*.97,sink+tall),P(u+.012,s*.97,sink+tall),13,shade(rotCream,1.05));
    // Engraved names, line by line.
    for(let c=0;c<3;c++)for(let j=0;j<(up?15:20);j++){const w=(v-u)/3,q=u+w*(c+.12),e=q+w*(.6+.18*Math.sin(j*5.3+c*2.1+k*1.7)),h=sink+.12+j*.092;quad(P(q,s*.96,h),P(e,s*.96,h),P(e,s*.96,h+.03),P(q,s*.96,h+.03),13,[.50,.47,.42])}
   }
   for(let j=0;j<16;j++){
    const C=(t,a,r)=>P(t,r*Math.cos(a*PI/16),4+r*Math.sin(a*PI/16));
    quad(C(u,j,2.59),C(v,j,2.59),C(v,j+1,2.59),C(u,j+1,2.59),13,shade(rotCream,j%2?.95:1));
    quad(C(u,j,2.48),C(u+.02,j,2.48),C(u+.02,j+1,2.48),C(u,j+1,2.48),13,lime);
    for(let t of k===0?side<0?[0]:[0,1]:[]){
     let a=C(t,j,2.59),b=C(t,j+1,2.59);
     quad(a,b,[b[0],y+(t?9.48:6.61),b[2]],[a[0],y+(t?9.48:6.61),a[2]],13,lime)
    }
   }
   if(k%2===0)quad(P(u,-.3,5.78),P(v-.04,-.3,5.78),P(v-.04,.3,5.78),P(u,.3,5.78),13,[1,.85,.53]);
   if(side<0&&k>1)continue;
   const G=(t,x)=>{const p=P(t,x,0);return [p[0],memGround(p[0],p[2])+.06,p[2]]},
    K=side<0?G:(t,x)=>floorPoint(P(t,x,0),.02);
   for(let [l,b,col] of [[-2.6,-1.95,ash],[-1.95,1.95,lime],[1.95,2.6,ash]])
    for(let e=0;e<4;e++){const p=u+(v-u)*e/4,q=p+(v-u)/4;quad(K(p,l),K(q,l),K(q,b),K(p,b),13,l>-1.96&&l<1?[.86,.83,.76]:[.55,.40,.34])}
  }
 }
 if(memorial)drawMemorial()
}
function memorialDome(o,y){
 const [a,b]=rotundaAxis(o.p),x=a[0]+(b[0]-a[0])*.65,z=a[1]+(b[1]-a[1])*.65;
 const at=(t,r,h)=>[x+r*Math.cos(t),y+h,z+r*Math.sin(t)];
 const slate=[.372,.406,.452];
 const levels=[[11.43,19.73],[11.43,20.35],[10.74,20.64],[10.74,23.6],[11.1,23.78],[11.1,24.26],[10.62,24.46],[10.25,25.58],[9.4,26.98],[7.87,28.65],[5.99,29.94],[3.56,31.03],[2.89,31.26],[2.98,31.46],[2.45,31.57],[2.33,32.35],[2.62,32.44],[2.62,32.68],[2.16,32.92],[0,33.05]];
 for(let k=0;k<64;k++){
  const t=k*PI/32,u=t+PI/32,light=.73+.3*Math.cos(t+1.03);
  for(let i=1;i<levels.length;i++){
   const [r,h]=levels[i-1],[s,v]=levels[i],c=i<7?i===3&&k%4===1?smoke:i===2?ash:lime:i===15?shade(slate,.62):i===13||i===17?shade(slate,1.31):slate;
   quad(at(t,r,h),at(u,r,h),at(u,s,v),at(t,s,v),13,shade(c,light));
   if(i>=7&&i<=12&&k%4===0)
    quad(at(t,r+.11,h+.085),at(t+.041,r+.11,h+.085),at(t+.041,s+.11,v+.085),at(t,s+.11,v+.085),13,shade(slate,light*1.46))
  }
  if(k%4===0)quad(at(t,10.98,20.52),at(t+.052,10.98,20.52),at(t+.052,10.98,23.78),at(t,10.98,23.78),13,shade(lime,light*1.18))
 }
}
const copper=[.57,.215,.15],alloy=[.72,.76,.75],steel=[.17,.235,.27];
// Curtain wall is broken into floor plates and shaded sun-control assemblies.
// The lower walls of the Yale Science Building are red brick: broad piers with a wide
// window in every bay, for as many storeys as the falling ground lays bare. Drawn from
// Yale's and the architects' photographs of the east side.
const ysbBrick=[108,[.93,.57,.47],1.55],ysbTrim=[.50,.235,.185];
function scienceBase(f,dy,i,top=dy){
 const {len:L,block,face,pt}=f,bays=Math.max(1,Math.round(L/5.5)),w=L/bays,y0=pt(0,0)[1],[id,clay,size]=ysbBrick;
 const land=x=>{const [X,,Z]=pt(clamp(x,.1,L-.1),0,.5);return ground(X,Z)-y0};
 const brick=(x,l,low,high,z=0,k=1)=>face(x,low,l,high-low,z,id,shade(clay,k),l/size,(high-low)/size);
 // The south door opens through the lowest wall.
 const door=sci&&i===4?17.95:null,sill=door===null?0:sci.Y+sciDrop-y0,head=sill+2.6,gap=x=>door!==null&&Math.abs(x-door)<2.85;
 const wallTo=(a,b,low,high)=>{const n=Math.max(1,Math.ceil((b-a)/3));for(let j=0;j<n;j++){const p=a+(b-a)*j/n,q=a+(b-a)*(j+1)/n;brick((p+q)/2,q-p,Math.min(land(p),land(q))-.7,high)}};
 if(door===null)wallTo(0,L,0,top);
 else{wallTo(0,door-2.85,0,top);wallTo(door+2.85,L,0,top);brick(door,5.7,head,top);brick(door,5.7,land(door)-1,sill)}
 for(let j=0;j<=bays;j++){
  let x=clamp(w*j,.55,L-.55);if(door!==null&&Math.abs(x-door)<3.45)x=door+3.42*Math.sign(x-door);
  const low=Math.min(land(x-.5),land(x+.5))-.7;if(low>top-.6)continue;
  brick(x,1.1,low,top-.02,.3,1.05);
  for(const s of [-1,1])quad(pt(x+s*.55,low,0),pt(x+s*.55,low,.3),pt(x+s*.55,top-.02,.3),pt(x+s*.55,top-.02,0),id,shade(clay,s<0?.66:.8),.3/size,(top-low)/size)
 }
 for(let j=0;j<bays;j++){
  const x=(j+.5)*w,W=w-1.5,high=Math.max(land(x-W/2),land(x),land(x+W/2));if(gap(x)||gap(x-W/2+.3)||gap(x+W/2-.3))continue;
  for(const [y,v,two] of [[.85,2.55,1],[-3.1,1.9,0]]){
   if(y<high+.25)continue;
   face(x,y,W,v,.03,22,[.84,.86,.88],two?1.5:1,.62);
   block(x,y-.14,W+.1,.14,0,.17,ysbTrim);block(x,y+v,W+.1,.17,0,.14,shade(ysbTrim,.8));
   for(const s of [-1,1])block(x+s*(W/2-.04),y,.08,v,.02,.1,steel);
   for(let k=1;k<3;k++)block(x-W/2+W*k/3,y,.06,v,.02,.09,steel);
   block(x,y+v*.36,W,.06,.02,.08,steel);
   if(two)for(let k=0;k<3;k++)block(x,y+v-.24-k*.17,W,.05,.1,.2,shade(copper,.95))
  }
  // A course of paler brick marks the floor between the storeys.
  if(high<-.7)block(x,-.36,w-1.1,.2,0,.06,shade(ysbTrim,1.3))
 }
}
// The low east wing: two brick storeys on the slope under a planted roof terrace.
function scienceWing(p,y,dy){
 const top=dy+.25,fronts=[[p[0],p[1]],[p[1],p[2]],[p[2],p[3]]].map(([a,b])=>landmarkFace(a,b,y));
 for(const f of fronts){
  scienceBase(f,dy,9,top);const {len:L,block,band}=f;
  for(let k=0;k<4;k++)block(L/2,top-.14+k*.24,L+.5,.11,.1,.4,shade(copper,.9+.08*k));
  band(top+.8,.12,.5,shade(copper,1.05));
  f.face(L/2,top-.2,L,1,.04,13,ysbTrim);
  f.face(L/2,top,L,.9,-.3,13,shade(ysbTrim,1.1))
 }
 roof([p],y+top,13,[.56,.545,.52]);
 // Long planters of grasses and small trees with paved walks between them.
 const at=(s,t,h)=>{const a=[0,1].map(k=>p[0][k]+(p[3][k]-p[0][k])*s),b=[0,1].map(k=>p[1][k]+(p[2][k]-p[1][k])*s);return [a[0]+(b[0]-a[0])*t,y+top+h,a[1]+(b[1]-a[1])*t]};
 const rnd=(i,j)=>{const s=Math.sin(i*12.9+j*78.2+5.1)*43758.5;return s-Math.floor(s)};
 for(const [a,b,c,d] of [[.05,.30,.62,.88],[.36,.62,.62,.88],[.68,.95,.62,.88],[.05,.24,.14,.34],[.42,.74,.14,.34]]){
  const P=(s,t,h)=>at(a+(b-a)*s,c+(d-c)*t,h),box=[[0,0],[1,0],[1,1],[0,1]];
  for(let k=0;k<4;k++){const [s,t]=box[k],[u,v]=box[(k+1)%4];quad(P(s,t,0),P(u,v,0),P(u,v,.45),P(s,t,.45),13,shade([.52,.33,.25],k%2?.8:1))}
  quad(P(0,0,.42),P(1,0,.42),P(1,1,.42),P(0,1,.42),13,[.24,.21,.15]);
  const n=Math.round((b-a)*17);for(let k=0;k<n;k++)for(let m=0;m<2;m++)smlShrub((x,z,h)=>[x,y+top+h,z],...[P((k+.5)/n,.28+.44*m,0)].flatMap(q=>[q[0],q[2]]),.4,.5+.12*rnd(k,m),.55+.5*rnd(m+3,k),k*3.1+m,[[.40,.47,.22],[.56,.50,.26],[.33,.43,.21]][Math.floor(rnd(k,m+a*9)*3)])
 }
}
function scienceWall(f,h,i,bridge,from=0){
 const {len:L,block,face,band}=f,m=L*.5,bays=Math.max(1,Math.round(L/5.5)),w=L/bays;
 const levels=bridge?5:7,dy=(h-.45)/levels;
 // Brick below, metal and glass above, on every side where the hill falls away.
 const base=!bridge&&i>=4,first=Math.max(from,base?1:0);
 if(base){if(!from)scienceBase(f,dy,i)}else face(m,-4,L,4.11,0,13,steel);
 for(let k=first;k<levels;k++){
  let y=k*dy;
  face(m,y,L,dy,0,22,k===0?[.95,.9,.82]:[.8,.82,.86],bays,1);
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
  const foot=first?first*dy:-1.65,tall=h-foot;
  block(x,foot,.36,tall+.03,0,.48,steel);
  if(!bridge){
   block(x,foot+.07,.53,tall-.05,.34,.43,copper);
   block(x+.19,foot+.07,.08,tall-.05,.76,.09,[.84,.51,.31]);
   for(let j=first+1;j<levels;j++)block(x,j*dy,.54,.067,.76,.02,smoke)
  }
 }
 band(h-.49,.54,.67,smoke);
 if(!bridge&&i===3){
  let x=w*(Math.floor(bays*.28)+.5);
  block(x,3.86,w*1.65,.25,0,2.71,smoke);
  block(x,3.74,w*1.6,.13,.11,2.44,brass);
  face(x,-.55,4.05,4.15,.11,22,[.75,.78,.77]);
  for(let j of [-1,1])block(x+j*.13,.93,.045,1.02,.23,.11,alloy)
 }
}
// Offset the whole outline so neighboring runs meet at a miter. The
// inner loop also bounds the roof slab, so its surface never covers trim.
function scienceCoping(p,deck,inset,overhang,base,cap,color){
 const inner=stepIn(p,inset),outer=stepIn(p,-overhang);
 for(let i=0;i<p.length;i++){
  const j=(i+1)%p.length;
  wall(outer[i],outer[j],deck+base,deck+cap,13,color);
  if(cap>0)wall(inner[j],inner[i],deck,deck+cap,13,shade(color,.76));
  quad(point(inner[i],deck+cap),point(inner[j],deck+cap),point(outer[j],deck+cap),point(outer[i],deck+cap),13,color)
 }
 return inner
}
// Roof equipment can be seen from behind. A facade block has an open back
// and a bottom that would coincide with the deck. Use four walls and a cap.
function ysbRoofBox(f,x,h,w,v,z,d,col){
 const base=f.pt(x,h,z)[1];
 const ring=[[-1,0],[1,0],[1,d],[-1,d]].map(([side,t])=>{
  const [u,,v]=f.pt(x+side*w/2,h,z+t);return [u,v]
 });
 solid(ring,base,base+v,13,col,13)
}
// A recessed fan in a pressed square housing. The annular faces share
// their edges, so the dark well never competes with a second lid.
function ysbFan(f,x,h,z){
 const pt=(a,r,v)=>f.pt(x+r*Math.cos(a),h+v,z+r*Math.sin(a));
 const outside=(a,v)=>pt(a,Math.min(2.79/Math.abs(Math.cos(a)),2.69/Math.abs(Math.sin(a))),v);
 const hub=[],n=24,angle=Math.atan2(2.69,2.79);
 // Include all four corners of the rectangular cap.
 const bearing=j=>j%6===3?(j%12===3?angle:PI-angle)+(j>=12?PI:0):j*2*PI/n;
 for(let i=0;i<n;i++){
  const a=bearing(i),b=bearing(i+1);
  quad(outside(a,0),outside(b,0),outside(b,.11),outside(a,.11),13,steel);
  quad(outside(a,.11),outside(b,.11),pt(b,2.36,.11),pt(a,2.36,.11),13,alloy);
  quad(pt(a,2.36,.11),pt(b,2.36,.11),pt(b,2.21,.07),pt(a,2.21,.07),13,steel);
  quad(pt(a,2.21,.07),pt(b,2.21,.07),pt(b,2.21,0),pt(a,2.21,0),13,smoke);
  if(i%3===0){
   quad(pt(a,.4,.05),pt(a+.52,.4,.05),pt(a+.83,2.11,.05),pt(a+.46,2.11,.05),13,[.35,.41,.44]);
   quad(pt(a,.48,.11),pt(a+.13,.48,.11),pt(a+.03,2.24,.11),pt(a,2.24,.11),13,alloy)
  }
  if(i%2===0){const [u,,v]=pt(a,.54,0);hub.push([u,v])}
 }
 const y=pt(0,0,0)[1];
 for(let i=0;i<hub.length;i++){
  const a=hub[i],b=hub[(i+1)%hub.length];
  wall(a,b,y,y+.11,13,steel);
  for(const p of [pt(0,0,.11),point(a,y+.11),point(b,y+.11)])vertex(p,0,0,13,alloy)
 }
}
function greenhouse(f,h){
 const {pt}=f,m=f.len/2,glass=[1.25,1.18,1.1];
 ysbRoofBox(f,m,h,18.8,.45,-36,32,smoke);
 // A shared glazed envelope, with both gables closed and no doubled walls
 // or flat ceilings poking through the valleys between adjacent ridges.
 for(const z of [-35.7,-4.3])f.face(m,h+.45,18.36,3.02,z,22,glass,6,1);
 for(const side of [-1,1]){
  const end=(z,y)=>pt(m+side*9.18,h+y,z);
  quad(end(-35.7,.45),end(-4.3,.45),end(-4.3,3.47),end(-35.7,3.47),22,glass,8,1)
 }
 for(let b=-1;b<=1;b++){
  const x=m+6.12*b;
  for(const side of [-1,1]){
   const a=x+side*3.06,E=(z,t=0)=>pt(a,h+3.47+t,z),R=(z,t=0)=>pt(x,h+5.18+t,z);
   quad(E(-4.3),E(-35.7),R(-35.7),R(-4.3),22,[1.57,1.41,1.31],6,1);
   for(let k=0;k<=20;k++){
    const z=-4.3-k*(31.4-.085)/20;
    quad(E(z,.05),E(z-.085,.05),R(z-.085,.05),R(z,.05),13,alloy)
   }
  }
  for(const z of [-4.3,-35.7]){
   const t=pt(x,h+5.18,z);
   quad(pt(x-3.06,h+3.47,z),pt(x+3.06,h+3.47,z),t,t,13,[.5,.67,.69])
  }
  ysbRoofBox(f,x,h+5.09,.21,.19,-35.7,31.4,alloy)
 }
}
function courts(o,kind){
 if(kind==='pavilion'){drawSteep();drawMarsh();return true}
 let p=o.p;const h=o.h,[x,z]=center(p),y=ground(x,z);
 group(x,z);
 // The east side of the Yale Science Building steps back above a low wing.
 if(kind==='science'){const along=(a,b,d)=>a.map((q,k)=>q+(b[k]-q)*d/dist(a,b)),a=along(p[9],p[8],13.4),b=along(p[10],p[0],13.4);group(...center([a,b]));scienceWing([a,p[9],p[10],b],y,(h-.45)/7);p=[...p];p[9]=a;p[10]=b;group(x,z)}
 const fronts=p.map((a,i)=>landmarkFace(a,p[(i+1)%p.length],y));
 fronts.forEach((f,i)=>{
  if(kind==='science'&&i===3&&hillYsb)return;
  if(kind==='commons'){if(!memorial||i<2||i>6)commonsHall(f,i,h)}
  else if(kind==='woolsey'){
   // Continue the adjoining limestone elevations on both sides of Memorial Hall.
   if(i!==6)commonsHall(f,i===1?11:2,h);
  }
  else scienceWall(f,h,i,kind==='bridge',kind==='science'&&i===9?1:0)
 });
 const deck=kind==='science'||kind==='bridge'?scienceCoping(p,y+h,.09,kind==='science'?.99:.72,-.035,.18,alloy):p;
 if(kind==='science'||kind==='bridge')roof([deck],y+h,33,o.color||alloy);
 else roof([deck],y+h,13,o.color||alloy);
 if(kind==='commons'){
  pave(fronts[14],0,fronts[14].len,-4.62,2.14);
  rotundaPassage(p,y);memorialDome(o,y);if(memorial)schwarzPorch(p,y+h-memorial.y);
  // The Commons ridge follows Grove Street, inset from the colonnade.
  const f=fronts[11];
  slateRoof(f,f.len/2,-1,f.len-1.6,65.8,h+.015,4.8,shade(o.color||metal,.66));
  for(let j=0;j<7;j++)f.block(f.len/2,h+4.66,1.52,.63,-7-8.4*j,2.42,metal);
 }else if(kind==='science'){
  pave(fronts[3],0,fronts[3].len,0,3.8);
  greenhouse(fronts[4],h);
  const back=fronts[9];
  ysbRoofBox(back,22,h,33,3.41,-21.9,17,alloy);
  for(const z of [-21.97,-4.83])for(let j=0;j<6;j++)back.face(22,h+.26+.52*j,32.54,.16,z,13,smoke);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   let x=10+8*i,z=-20.4+8*j;
   ysbRoofBox(back,x,h+3.41,5.84,.5,z,5.64,[.11,.15,.17]);
   ysbFan(back,x,h+3.91,z+2.82)
  }
 }
 return true
}
