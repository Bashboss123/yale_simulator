// The rotunda and Memorial Hall, 1901. Plan from Yale's first floor visitor map at
// schwarzman.yale.edu/node/866: a round lobby with sixteen bays, and a curved corridor
// wrapped around its inner side. Commons, Woolsey Hall and the way to the Hewitt
// Quadrangle all open off the corridor. Three short flights climb to it from the lobby.
// phi runs from the Hewitt side toward Commons, R out from the center of the lobby.
const memBay=PI/8,memCol=7.6,memWall=8.35,memIn=9,memOut=13.8,memHalf=.162,memTop=1.18,memFloor=.4,
 memRise=5,memTread=.3,memFoot=7.75,memPlaza=22.6,memFall=7,memStair=66*PI/180,memLast=88*PI/180;
function memXY(x,z){
 const a=x-memorial.x,b=z-memorial.z,{cx,cz}=memorial;
 return [-a*cx-b*cz,a*cz-b*cx]
}
function memAt(phi,R,h=0){
 const u=R*Math.cos(phi),v=R*Math.sin(phi),{cx,cz}=memorial;
 return [memorial.x-u*cx+v*cz,memorial.y+h,memorial.z-u*cz-v*cx]
}
const memGround=(x,z)=>stairCells.size?stairHeight(x,z):bareGround(x,z);
// Floor height anywhere under the dome, in the corridor and in the two ways out.
function memLevel(x,z){
 if(!memorial||!halls.length||Math.abs(x-memorial.x)>25||Math.abs(z-memorial.z)>25)return null;
 const [u,v]=memXY(x,z),R=Math.hypot(u,v),y=memorial.y;
 if(u<0&&R>=memFoot&&R<=portFoot){
  const angle=Math.atan2(-v,-u);
  if(Math.abs(angle)<=porchArc)return y+porchY(angle,R)
 }
 if(R<memFoot)return y+memFloor;
 if(u<0&&Math.abs(v)<2.7&&R<14){
  const out=memGround(x,z);return y+memFloor+(out-y-memFloor)*smoothGrade((R-memFoot)/6)
 }
 if(R<memOut+.05&&u>-.6)return y+memFloor+(memTop-memFloor)*Math.min(memRise,1+Math.floor((R-memFoot)/memTread))/memRise;
 if(u>0&&Math.abs(v)<2.7&&R<memPlaza){
  const low=memGround(...hallPoint(memPlaza+.3,0)),n=Math.min(memFall,Math.ceil((memPlaza-R)/memTread));
  return low+(y+memTop-low)*n/memFall
 }
 return null
}
function hallPoint(u,v){const {x,z,cx,cz}=memorial;return [x-u*cx+v*cz,z-u*cz-v*cx]}
// Memorial Hall facing the intersection. The street bays share angles with
// the inner rotunda, so openings, hinges, stonework and walking all line up.
const portWall=9.13,portCol=12.65,portTop=13.96,portFoot=15.96,porchArc=2.82*memBay,portDeck=1.27;
function portPoint(a,r,h){return memAt(PI+a,r,h)}
function porchY(a,r){
 if(r<=portTop)return memFloor+(portDeck-memFloor)*smoothGrade(clamp((r-9.21)/3.07,0,1));
 const [x,,z]=portPoint(a,portFoot,0),base=memGround(x,z)-memorial.y;
 return blend(portDeck,base,clamp(Math.ceil((r-portTop)/.4-1e-6),0,5)/5)
}
function portCollision(x,z){
 const [u,v]=memXY(x,z),r=Math.hypot(u,v);
 if(u>=0||r<7.12||r>portFoot)return null;
 const a=Math.atan2(-v,-u),k=Math.round(a/memBay),t=a-k*memBay;
 if(Math.abs(a)>porchArc)return null;
 if(r<9.54)return Math.abs(k)<=2&&Math.abs(r*Math.sin(t))<.91?0:19.8;
 if(Math.abs(a)>porchArc-.029&&r<13.7)return 19.8;
 // Six plinths. Stone balustrades flank the middle stair. The walk behind
 // them leads from all three flights to each of the five bronze doors.
 if(r>11.28&&r<14.02&&Math.abs(a)<2.72*memBay){
  const offset=memBay/2-Math.abs(t);
  if(Math.abs(r*Math.sin(offset))<1.15&&Math.abs(r*Math.cos(offset)-portCol)<1.15)return 16;
  if(Math.abs(k)===1&&Math.abs(r-portCol)<.49)return 1.36
 }
 if(r>13.43&&r<15.93&&Math.abs(k)!==1&&Math.abs(Math.abs(t)-.112)*r<.17)return 1.2;
 return 0
}
function schwarzPorch(p,roofH){
 const T=portPoint,half=memBay/2,F=memFloor,H=16.09;
 const chalk=[.97,.91,.817],stone=[.842,.758,.659],warm=[.91,.847,.75],shadow=[.56,.473,.392],blue=[.151,.202,.224],
 bronze=[.213,.159,.113],iron=[.12,.124,.132],glow=[1.78,1.48,.87],gold=[.804,.58,.31];
 const Q=(A,B,C,D,c)=>quad(A,B,C,D,13,c);
 function arc(a,b,r,R,h,H,col,n=Math.max(1,Math.ceil((b-a)*30))){
  for(let i=0;i<n;i++){
   const l=blend(a,b,i/n),t=blend(a,b,(i+1)/n);
   Q(T(l,r,h),T(t,r,h),T(t,R,H),T(l,R,H),col)
  }
 }
 function strip(a,b,r,h,v,d,col){
  arc(a,b,r,r+d,h,h,shade(col,.73));arc(a,b,r+d,r+d,h,h+v,col);arc(a,b,r+d,r,h+v,h+v,shade(col,1.08))
 }
 const radial=a=>Math.atan2(memorial.cx*Math.cos(a)-memorial.cz*Math.sin(a),-memorial.cx*Math.sin(a)-memorial.cz*Math.cos(a));
 // The tangent at the front points towards positive z. Its normal points in.
 const at=(a,r,u,h)=>{const [x,y,z]=T(a,r,h);return [x+u*Math.cos(radial(a)),y,z+u*Math.sin(radial(a))]};
 function box(a,r,u,h,w,d,v,c){cube(...at(a,r,u,h),w,d,v,13,c,radial(a))}
 function lathe(a,r,u,rows,c,n=16){
  const [x,y,z]=at(a,r,u,0);
  smoothRows(rows.map(([h,w])=>Array.from({length:n},(_,i)=>[x+w*Math.cos(i*2*PI/n),y+h,z-w*Math.sin(i*2*PI/n)])),c)
 }
 function balustrade(a,r,w,h,n){
  for(const [v,t,b] of [[0,.21,.5],[.2,.085,.4],[.87,.12,.46],[.99,.12,.55]])box(a,r,0,h+v,w,b,t,warm);
  for(let i=0;i<n;i++)lathe(a,r,w*((i+.5)/n-.5),[[h+.27,.115],[h+.38,.078],[h+.49,.129],[h+.59,.126],[h+.78,.061],[h+.86,.112],[h+.9,.112]],chalk,8)
 }
 // Continuous forecourt. Each stair descends toward the actual sidewalk
 // elevation at its angle, including the grade change on the Grove side.
 for(let i=0;i<72;i++){
  const a=porchArc*(i/36-1),b=porchArc*((i+1)/36-1);
  const P=(t,r,y=r)=>T(t,r,porchY(t,y)+.023);
  const splits=[8.74,9.21,9.72,10.22,10.74,11.24,11.76,12.28,13.1,portTop];
  for(let j=1;j<splits.length;j++){
   const r=splits[j-1],s=splits[j];
   Q(P(a,r),P(b,r),P(b,s),P(a,s),shade(warm,.86+.018*((j+i)%4)))
  }
  Q(P(a,portFoot),P(b,portFoot),T(b,portFoot,porchY(b,portFoot)-.27),T(a,portFoot,porchY(a,portFoot)-.27),stone);
  for(let j=0;j<5;j++){
   const r=portTop+.4*j,s=r+.4;
   Q(P(a,r,r),P(b,r,r),P(b,r,s),P(a,r,s),stone);
   Q(P(a,r,s),P(b,r,s),P(b,s,s),P(a,s,s),shade(chalk,.89+.019*((i+2*j)%4)))
  }
 }
 for(const k of [-2,0,2])for(const j of [-1,1]){
  const m=k*memBay+j*.112;
  const rail=(r,d,h)=>at(m,r,d,blend(portDeck,porchY(m,portFoot),clamp((r-portTop)/1.6,0,1))+h);
  for(const r of [13.6,14.1,15,15.78])box(m,r,0,porchY(m,r),.047,.054,1.06,iron);
  for(const [r,s] of [[13.6,13.96],[13.96,15.56],[15.56,15.81]]){
   for(const v of [-.028,.028])Q(rail(r,v,.99),rail(s,v,.99),rail(s,v,1.053),rail(r,v,1.053),iron);
   Q(rail(r,-.028,1.053),rail(s,-.028,1.053),rail(s,.028,1.053),rail(r,.028,1.053),iron)
  }
 }
 // Five door surrounds, three tall windows with pediments and balcony rails.
 for(let k=-2;k<=2;k++){
  const a=k*memBay,lo=a-half,hi=a+half;
  arc(lo,hi,portWall,portWall,F+3.46,H+.1,warm);
  const B=(u,h,w,d,v,c,r=portWall+.1)=>box(a,r,u,h,w,d,v,c);
  for(const s of [-1,1]){
   const e=a+s*.121,l=a+s*half;
   arc(Math.min(e,l),Math.max(e,l),portWall,portWall,F-.41,F+3.475,warm);
   const jamb=(r,h)=>at(a,r,1.087*s,h);
   Q(jamb(8.52,F),jamb(9.22,F),jamb(9.22,F+3.5),jamb(8.52,F+3.5),stone);
   B(s*1.248,F-.09,.28,.34,3.79,chalk);
   B(s*1.102,F,.062,.14,3.49,bronze);
   for(let j=0;j<8;j++)B(s*1.53,F+.56*j,.48,.17,.52,warm,9.1)
  }
  Q(at(a,8.4,-1.15,F+3.49),at(a,9.26,-1.15,F+3.49),at(a,9.26,1.15,F+3.49),at(a,8.4,1.15,F+3.49),stone);
  B(0,3.89,2.84,.39,.22,stone);B(0,4.11,3.02,.47,.14,chalk);
  B(0,4.29,.058,.12,.89,bronze,9.5);B(0,4.03,.23,.23,.4,glow,9.51);
  for(const v of [3.98,4.42])B(0,v,.34,.31,.071,bronze,9.51);
  if(Math.abs(k)<2){
   B(0,5.63,2.75,.84,.26,stone);B(0,5.87,3.03,1.03,.23,chalk);
   B(0,6.07,2.13,.22,4.2,bronze);B(0,6.22,1.86,.1,3.9,blue,9.32);
   B(0,6.16,.095,.13,3.08,bronze,9.395);B(0,9.23,2,.15,.124,bronze,9.395);
   for(const s of [-1,1]){
    B(1.195*s,6.07,.26,.33,4.81,chalk);B(1.315*s,5.15,.29,.6,.53,stone);
    const V=(x,h)=>at(a,9.43,x*s,h);
    Q(V(0,11.95),V(1.55,11.18),V(1.55,10.91),V(0,11.66),chalk);
    Q(V(0,11.65),V(1.39,10.95),V(0,10.95),V(0,10.95),shadow)
   }
   B(0,10.38,2.74,.4,.39,stone);B(0,10.8,3.02,.53,.2,chalk);
   balustrade(a,9.57,2.7,6.02,8);
   for(let j=-5;j<=5;j++)B(j*.201,12.46+.024*j*j,.207,.22,.24,stone,9.18)
  }else{
   B(0,6.46,.89,.21,2.51,blue);
   for(let j=-1;j<=1;j++)B(j*.43,6.46,.06,.11,2.56,bronze,9.28);
   B(0,7.65,.92,.13,.06,bronze,9.28)
  }
 }
 // Six tapered limestone shafts on independent square plinths. The leaf
 // tiers fold outward below the four corners of each abacus.
 for(let i=-3;i<3;i++){
  const a=(i+.5)*memBay,r=portCol;
  box(a,r,0,.91,1.89,1.89,1.55,stone);box(a,r,0,2.44,2,2,.16,chalk);
  lathe(a,r,0,[[2.59,.97],[2.72,.97],[2.76,.83],[2.84,.9],[2.93,.9],[3.01,.76],[3.09,.79],[3.17,.702],[7,.69],[14.48,.598],[14.53,.68],[14.62,.69],[14.7,.6],[15.42,.82],[15.76,1]],chalk,24);
  for(let j=0;j<12;j++){
   const m=j*PI/6;
   const leaf=(t,w,h)=>{const [x,y,z]=T(a,r,h);return [x+Math.cos(m+t)*w,y,z+Math.sin(m+t)*w]};
   for(let row=0;row<2;row++){
    const q=row*.37,b=row*.26;
    const L=(t,w,y)=>leaf(t+b,w+row*.14,y+q);
    Q(L(-.22,.625,14.68),L(.22,.625,14.68),L(.12,.882,15.18),L(-.12,.882,15.18),warm);
    Q(L(-.12,.882,15.18),L(.12,.882,15.18),L(0,.993,15.05),L(0,.993,15.05),chalk)
   }
  }
  box(a,r,0,15.73,2,2,.19,warm);box(a,r,0,15.92,2.11,2.11,.19,chalk)
 }
 for(const k of [-1,1]){
  const a=k*memBay;
  box(a,portCol,0,1.21,3.36,.62,.56,stone);balustrade(a,portCol,3.29,1.74,10);
  // Hinged poster cases at the outer pillars, with colored glass insets.
  const t=1.5*a;
  box(t,13.76,0,1.22,.96,.18,3.52,iron);box(t,13.87,0,1.52,.78,.07,2.96,blue);
  for(let i=0;i<11;i++)for(let j=0;j<3;j++){
   const h=1.68+.262*i,u=(j-1)*.22,C=(x,y)=>at(t,13.921,u+x,h+y);
   Q(C(0,-.119),C(.101,0),C(0,.119),C(-.101,0),[[.23,.71,.76],gold,[.74,.34,.435],[.29,.48,.66]][(i*3+j*7)%4])
  }
 }
 // Join the portico to the two existing street wings.
 for(const [s,index] of [[-1,7],[1,2]]){
  const a=s*porchArc,[x,,z]=T(a,13.92,0),e=T(s*half*5,portWall,0);
  Q([e[0],memorial.y-.7,e[2]],[x,memorial.y-.7,z],[x,memorial.y+H,z],[e[0],memorial.y+H,e[2]],warm);
  const f=landmarkFace(...(s<0?[[x,z],p[index]]:[p[index],[x,z]]),memorial.y);
  f.face(f.len/2,-2,f.len,roofH+2,0,15,white,1.4,4);
  f.band(4.86,.25,.27,stone);f.band(15.72,.39,.48,chalk);
  strip(s<0?a:5*half,s<0?-5*half:a,portWall,F,15.7,.03,warm)
 }
 arc(-porchArc,porchArc,9.02,14.02,H,H,warm);
 arc(-porchArc,porchArc,13.94,13.94,H,roofH,stone);
 for(const [r,h,v,d,c] of [[13.91,H,.23,.27,chalk],[13.91,16.36,.16,.18,stone],[13.91,16.54,1.04,.145,warm],[13.91,17.59,.2,.31,chalk],[13.91,17.87,.26,.49,stone],[13.91,18.15,.27,.72,chalk],[13.91,18.44,.15,.59,stone],[13.91,18.62,.22,.39,chalk],[13.91,20.6,.35,.37,chalk]])strip(-porchArc,porchArc,r,h,v,d,c);
 // A shallow pitch drains toward the rim and clears the flat roof beneath.
 arc(-porchArc,porchArc,9,14.28,roofH+.13,roofH,warm);
 for(let i=-26;i<=26;i++)box(porchArc*i/27,14.31,0,17.77,.196,.49,.312,chalk);
 for(let i=-6;i<=6;i++){
  const a=i*porchArc/7;
  box(a,14.01,0,18.94,1.57,.09,1.47,shadow);
  balustrade(a,14.18,1.85,19.15,6)
 }
}
function memPass(x,z){
 const [u,v]=memXY(x,z),R=Math.hypot(u,v),phi=Math.atan2(v,u);
 if(R<7.3)return true;
 if(R<9.4)for(const a of u<0?[PI]:[-PI/4,0,PI/4]){
  if(Math.abs(Math.sin(phi-a)*R)<1.02&&Math.cos(phi-a)>0)return true
 }
 if(R>9.3&&R<memOut-.3)return Math.abs(phi)<memStair-.03||Math.abs(phi)<memLast-.05&&R<11.0;
 return R>=memOut-.4?Math.abs(v)<2.36&&(u>0||R>8):u<0&&R>8.3&&Math.abs(v)<2.36
}
function drawMemorial(){
 const T=memAt,cream=[.92,.885,.805],marble=[.95,.93,.885],white=[1.02,1,.95],bronze=[.115,.085,.06],glass=[.62,.70,.70],
  brassy=[.74,.58,.30],bulb=[2.12,1.82,1.28],tan=[.63,.48,.36],rose=[.43,.20,.17],grey=[.60,.57,.53],F=memFloor,S=F+5.5,rise=1.25;
 const face=(R,a,b,lo,hi,c)=>quad(T(a,R,lo),T(b,R,lo),T(b,R,hi),T(a,R,hi),13,c);
 const curve=(R,a,b,lo,hi,c,step=.045)=>{const n=Math.max(1,Math.ceil((b-a)/step));for(let i=0;i<n;i++)face(R,a+(b-a)*i/n,a+(b-a)*(i+1)/n,lo,hi,c)};
 const floor=(r,R,a,b,h,c,step=.066)=>{const n=Math.max(1,Math.ceil((b-a)/step));for(let i=0;i<n;i++){const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n;quad(T(p,r,h),T(q,r,h),T(q,R,h),T(p,R,h),13,c)}};
 // A moulding that stands off a curved wall by o, toward the center when o is positive.
 const mould=(R,a,b,lo,hi,o,c)=>{curve(R-o,a,b,lo,hi,c);floor(R-o,R,a,b,hi,shade(c,1.08));floor(R-o,R,a,b,lo,shade(c,.7))};
 const turned=(phi,R,profile,n=16)=>smoothRows(profile.map(([h,r])=>Array.from({length:n},(_,j)=>{const t=-2*PI*j/n,p=T(phi,R,h);return [p[0]+r*Math.cos(t),p[1],p[2]+r*Math.sin(t)]})),cream);
 const column=(phi,R,base,top,r)=>{
  const plinth=r*1.5,d=plinth/R;
  for(const [lo,hi,e] of [[base-.3,base+.16,1]])for(const [a,b,p,q] of [[phi-d,phi+d,R-plinth,R-plinth],[phi-d,phi+d,R+plinth,R+plinth],[phi-d,phi-d,R-plinth,R+plinth],[phi+d,phi+d,R-plinth,R+plinth]])quad(T(a,p,lo),T(b,q,lo),T(b,q,hi),T(a,p,hi),13,grey);
  quad(T(phi-d,R-plinth,base+.16),T(phi+d,R-plinth,base+.16),T(phi+d,R+plinth,base+.16),T(phi-d,R+plinth,base+.16),13,shade(grey,1.15));
  const v=top-base;
  turned(phi,R,[[base+.16,r*1.4],[base+.25,r*1.44],[base+.33,r*1.36],[base+.37,r*1.15],[base+.44,r*1.22],[base+.51,r*1.1],[base+.62,r],[base+v*.4,r*.99],[top-.62,r*.86],[top-.58,r*.95],[top-.53,r*.95],[top-.5,r*.86],[top-.34,r*.87],[top-.22,r*1.12],[top-.17,r*1.2]]);
  const e=r*1.34,g=e/R;
  for(const [a,b,p,q] of [[phi-g,phi+g,R-e,R-e],[phi-g,phi+g,R+e,R+e],[phi-g,phi-g,R-e,R+e],[phi+g,phi+g,R-e,R+e]])quad(T(a,p,top-.17),T(b,q,top-.17),T(b,q,top),T(a,p,top),13,shade(cream,1.05));
  quad(T(phi-g,R-e,top-.17),T(phi+g,R-e,top-.17),T(phi+g,R+e,top-.17),T(phi-g,R+e,top-.17),13,shade(cream,.8))
 };
 const H=R=>S+3*Math.sqrt(Math.max(0,1-((R-3.1)/4.5)**2)),back=h=>3.1+4.5*Math.sqrt(Math.max(0,1-((h-S)/3)**2)),arch=s=>S+rise*Math.sqrt(Math.max(0,1-s*s));
 for(let k=0;k<16;k++){
  const m=k*memBay,open=k===0||k===2||k===14,street=k>=6&&k<=10,door=k===4||k===12,window=k===5||k===11;
  column(m+memBay/2,memCol,F,S,.33);
  // Vault: a quarter ellipse from the capitals to the light ring, cut by the arch of each bay.
  const cols=[-1,-.93];for(let i=0;i<=12;i++)cols.push(Math.sin((i/6-1)*PI/2)*memHalf/(memBay/2));cols.push(.93,1);
  const angles=cols.map(c=>m+c*memBay/2).sort((a,b)=>a-b);
  smoothRows(Array.from({length:10},(_,t)=>angles.map(a=>{
   const s=(a-m)/memHalf,from=Math.abs(s)>=1?memCol:back(arch(s)),g=t/9,R=from+(3.1-from)*(1-(1-g)**1.5);return T(a,R,H(R))
  })),cream,matte,false);
  // Soffit of the arch, and the wall under it.
  const soffit=(R0,R1)=>{for(let i=0;i<12;i++){const a=Math.cos(PI*i/12),b=Math.cos(PI*(i+1)/12),p=m+a*memHalf,q=m+b*memHalf,r=R0??0;
   quad(T(p,R0||Math.min(memWall,back(arch(a))),arch(a)),T(q,R0||Math.min(memWall,back(arch(b))),arch(b)),T(q,R1,arch(b)),T(p,R1,arch(a)),13,shade(cream,.92+.02*Math.abs(6-i)))}};
  soffit(0,open?memIn:memWall);
  for(const e of [-1,1]){
   const a=m+e*memHalf,b=m+e*memBay/2;
   face(memWall,Math.min(a,b),Math.max(a,b),F-.6,S+.02,cream);
   if(open){for(const [lo,hi,c] of [[F-.6,F+1.9,shade(marble,.97)],[F+1.9,S,cream]])quad(T(a,memWall,lo),T(a,memIn,lo),T(a,memIn,hi),T(a,memWall,hi),13,c)}
   floor(memCol-.1,memWall,Math.min(b,m+e*memHalf*.6),Math.max(b,m+e*memHalf*.6),S-.01,shade(cream,.95));
   // Archivolt around the lunette.
   if(e>0)for(let i=0;i<12;i++){const p=t=>[m+Math.cos(PI*t/12)*memHalf*.985,arch(Math.cos(PI*t/12)*.985)-.015],o=t=>[m+Math.cos(PI*t/12)*memHalf*.86,S+(rise-.2)*Math.sin(PI*t/12)],[a0,h0]=p(i),[a1,h1]=p(i+1),[b0,g0]=o(i),[b1,g1]=o(i+1);if(!open)quad(T(a0,memWall-.12,h0),T(a1,memWall-.12,h1),T(b1,memWall-.12,g1),T(b0,memWall-.12,g0),13,shade(cream,1.06))}
  }
  if(open)continue;
  // Wall of the bay, with the arched way to the street left clear.
  const w=memHalf*memWall,hole=street?1.16:0,hs=F+3.35;
  for(let i=0;i<16;i++){
   const a=(i/8-1),b=(i+1)/8-1,top=[arch(a),arch(b)],low=s=>{const q=Math.abs(s*w);return hole&&q<hole+1e-6?hs+Math.sqrt(Math.max(0,hole*hole-q*q)):F-.6};
   const inside=hole&&Math.abs((a+b)/2*w)<hole;
   const l0=inside?hs+Math.sqrt(Math.max(0,hole*hole-(a*w)**2)):F-.6,l1=inside?hs+Math.sqrt(Math.max(0,hole*hole-(b*w)**2)):F-.6;
   quad(T(m+a*memHalf,memWall,l0),T(m+b*memHalf,memWall,l1),T(m+b*memHalf,memWall,top[1]),T(m+a*memHalf,memWall,top[0]),13,cream)
  }
  if(street){
   const edge=1*memHalf;
   for(let i=0;i<14;i++){const a=PI*i/14,b=a+PI/14,p=(t,r)=>[m+r*Math.cos(t)/memWall,hs+r*Math.sin(t)],q=(t,r,R)=>{const [x,h]=p(t,r);return T(x,R,h)};
    quad(q(a,1.16,memWall-.1),q(b,1.16,memWall-.1),q(b,1.34,memWall-.1),q(a,1.34,memWall-.1),13,shade(cream,1.07));quad(q(a,1.16,memWall-.1),q(b,1.16,memWall-.1),q(b,1.16,memWall+.3),q(a,1.16,memWall+.3),13,shade(cream,.82))}
   for(const e of [-1,1]){const a=m+e*1.16/memWall;quad(T(a,memWall-.1,F-.5),T(a,memWall+.3,F-.5),T(a,memWall+.3,hs),T(a,memWall-.1,hs),13,shade(cream,.85));face(memWall-.1,Math.min(a,m+e*1.34/memWall),Math.max(a,m+e*1.34/memWall),F-.3,hs,shade(cream,1.05))}
   floor(memWall-.03,8.77,m-memHalf,m+memHalf,F+.012,grey);continue
  }
  const E=(u,h,o)=>T(m+u/memWall,memWall-o,F+h),slab=(l,q,lo,hi,c,o)=>quad(E(l,lo,o),E(q,lo,o),E(q,hi,o),E(l,hi,o),13,c);
  for(const [l,q] of door?[[-w,-.98],[.98,w]]:[[-w,0],[0,w]]){slab(l,q,-.5,.34,grey,.05);slab(l,q,.34,.42,shade(cream,1.06),.07)}
  slab(-w,w,5.02,5.2,shade(cream,1.07),.13);slab(-w,w,5.2,5.42,shade(cream,1.02),.09);slab(-w,w,5.42,5.52,shade(cream,1.12),.17);
  if(door){
   slab(-.98,.98,-.4,4.42,shade(cream,1.07),.09);slab(-.8,.8,-.4,4.2,bronze,.12);
   for(const e of [-1,1]){
    const u=e*.38;slab(u-.29,u+.29,1.05,2.95,glass,.14);slab(u-.28,u+.28,.24,.86,shade(bronze,1.8),.14);
    for(let q=0;q<4;q++){const y=1.05+q*.475;for(const f of [-1,1]){const l=.018;quad(E(u-.29*f,y,.16),E(u-.29*f+l*2,y,.16),E(u+.29*f+l,y+.475,.16),E(u+.29*f-l,y+.475,.16),13,bronze)}slab(u-.29,u+.29,y-.014,y+.014,bronze,.165)}
    slab(u-.014,u+.014,1.05,2.95,bronze,.165);slab(e*.06-.018,e*.06+.018,1.15,1.7,brassy,.2)
   }
   slab(-.7,.7,3.18,4.02,glass,.14);for(let q=-3;q<=3;q++)slab(q*.2-.012,q*.2+.012,3.18,4.02,bronze,.16);slab(-.7,.7,3.58,3.62,bronze,.16);
   slab(-.17,.17,4.24,4.38,[1.5,.32,.2],.15)
  }else if(window){
   slab(-.62,.62,2.32,4.92,shade(cream,1.07),.08);slab(-.5,.5,2.45,4.8,[1.55,1.6,1.58],.1);
   slab(-.028,.028,2.45,4.8,white,.13);for(const h of [3.2,3.98])slab(-.5,.5,h,h+.05,white,.13);slab(-.72,.72,2.2,2.34,shade(cream,1.12),.2);
   slab(-.6,.6,-.3,2.16,bronze,.12);for(let q=-6;q<=6;q++)slab(q*.088-.012,q*.088+.012,.5,2.02,shade(bronze,2.1),.14);for(const h of [.42,2.02])slab(-.56,.56,h,h+.06,shade(bronze,2.4),.15)
  }else{
   // Marble panel and a wall lamp between the flights.
   slab(-.92,.92,.95,4.4,shade(cream,1.06),.07);slab(-.8,.8,1.07,4.28,marble,.09);
   for(let j=0;j<24;j++){const l=.42+.2*Math.sin(j*5.3+k);slab(-l,l,3.95-j*.112,3.985-j*.112,[.52,.49,.44],.15)}
  }
  // Carved trophy in the half-round.
  for(const [u,h,r] of [[0,6.05,.34],[-.5,5.86,.24],[.5,5.86,.24],[-.86,5.72,.15],[.86,5.72,.15]])
   smoothRows([[r,0],[r*.85,.1],[r*.45,.17],[0,.19]].map(([q,o])=>Array.from({length:10},(_,t)=>E(u+q*Math.cos(t*PI/5),h+q*.72*Math.sin(t*PI/5),.03+o))),cream)
 }
 // Paired ribs of bulbs over every column, with a carved field between them.
 for(let k=0;k<16;k++)for(const e of [-1,1]){
  const c=(k+.5)*memBay,at=(R,s,d)=>T(c+(e*.24+s)/R*(.45+.55*R/memCol),R,H(R)-d);
  for(let i=0;i<14;i++){
   const R=i=>7.42-4.2*(1-(1-i/14)**1.35),a=R(i),b=R(i+1);
   for(const [l,r,d,col] of [[-.12,.12,.075,shade(cream,1.03)]])quad(at(a,l,d),at(a,r,d),at(b,r,d),at(b,l,d),13,col);
   for(const f of [-.12,.12])quad(at(a,f,.075),at(b,f,.075),at(b,f,0),at(a,f,0),13,shade(cream,.8));
   for(const q of [.27,.77]){const r=a+(b-a)*q;quad(at(r+.05,-.045,.13),at(r+.05,.045,.13),at(r-.05,.045,.13),at(r-.05,-.045,.13),13,bulb);quad(at(r+.09,-.08,.082),at(r+.09,.08,.082),at(r-.09,.08,.082),at(r-.09,-.08,.082),13,brassy)}
   if(e>0&&i%2===0&&i<11){const r=(a+b)/2,z=.13*r/memCol;quad(T(c-z/r,r+.12,H(r)-.05),T(c,r+.24,H(r)-.09),T(c+z/r,r+.12,H(r)-.05),T(c,r-.14,H(r)-.09),13,shade(cream,.86))}
  }
 }
 // Light ring: a deep garland moulding, lamps in coffers, then a plain shallow dish.
 const top=S+3,rings=[[3.12,top+.02,cream],[3.16,top-.16,cream],[3.02,top-.3,cream],[2.84,top-.32,shade(cream,1.05)],[2.7,top-.2,cream],[2.56,top-.12,cream],[2.5,top+.05,cream]];
 const round=(list,n=48)=>smoothRows(list.map(([r,h])=>Array.from({length:n},(_,j)=>T(j*2*PI/n,r,h))),cream);
 round(rings);round([[1.76,top+.05],[1.72,top-.1],[1.62,top-.14],[1.55,top-.05],[1.5,top+.1],[1.1,top+.3],[.55,top+.4],[0,top+.43]]);
 for(let j=0;j<48;j++){
  const a=j*PI/24,b=a+PI/24,lit=j%2===0;quad(T(a,2.5,top+.05),T(b,2.5,top+.05),T(b,1.76,top+.05),T(a,1.76,top+.05),13,lit?bulb:shade(cream,.9));
  if(!lit)for(const s of [a,b])quad(T(s,2.5,top-.1),T(s,1.76,top-.1),T(s,1.76,top+.05),T(s,2.5,top+.05),13,cream);
  if(!lit)quad(T(a,2.5,top-.1),T(b,2.5,top-.1),T(b,1.76,top-.1),T(a,1.76,top-.1),13,shade(cream,1.05));
  const g=a+PI/48;quad(T(g-.028,2.93,top-.33),T(g,2.99,top-.37),T(g+.028,2.93,top-.33),T(g,2.87,top-.37),13,shade(cream,.78+.2*(j%3===0)))
 }
 // Terrazzo: tan fields between pale spokes, dark red borders.
 for(let k=0;k<16;k++){
  const m=k*memBay,h=memBay/2,sp=.2,ring=(r,R,c,a=m-h,b=m+h)=>floor(r,R,a,b,F,c);
  ring(0,1.75,white);ring(1.75,1.88,rose);ring(1.88,2.3,white);ring(2.3,2.75,rose,m-h*.62,m+h*.62);ring(2.3,2.75,white,m-h,m-h*.62);ring(2.3,2.75,white,m+h*.62,m+h);ring(2.75,3,white);
  const spoke=(R,d)=>h-d/R;
  for(const [e,c0,c1,col] of [[1,.0,.13,rose],[1,.13,.34,white]])for(const f of [-1,1]){
   const q=(d,R)=>T(m+f*(h-d/R),R,F);quad(q(c0,3),q(c1,3),q(c1,6.5),q(c0,6.5),13,col)
  }
  for(let i=0;i<4;i++){const q=(t,R)=>{const s=h-.34/R;return T(m-s+2*s*t,R,F)};quad(q(i/4,3),q((i+1)/4,3),q((i+1)/4,6.5),q(i/4,6.5),13,k%2?tan:shade(tan,1.05))}
  ring(6.5,6.72,white);ring(6.72,7.08,rose);ring(7.08,memWall,white)
 }
 // Three flights between the columns, each with a pair of rails.
 const step=(memTop-F)/memRise,wood=[.13,.075,.05];
 for(const m of [-PI/4,0,PI/4]){
  for(let i=0;i<memRise;i++){
   const R=memFoot+i*memTread,h=F+(i+1)*step,e=i===memRise-1?memIn+.02:R+memTread;
   curve(R,m-memHalf,m+memHalf,h-step,h,shade(marble,.74));floor(R-.03,e,m-memHalf,m+memHalf,h,marble);floor(R-.03,R+.03,m-memHalf,m+memHalf,h+.003,shade(marble,.84))
  }
  for(const e of [-1,1]){
   const a=R=>m+e*1.13/R,rail=(R,h)=>T(a(R),R,h),path=[[7.3,F+.88],[7.45,F+.93],[7.7,F+.99],[8.95,memTop+.95],[9.2,memTop+.97],[9.35,memTop+.92]];
   smoothRows(path.map(([R,h])=>Array.from({length:8},(_,j)=>{const t=j*PI/4;return T(a(R)+.038*Math.cos(t)/R,R,h+.03*Math.sin(t))})),wood,gloss);
   for(const [R,b,t] of [[7.45,F,F+.9],[8.3,F+2*step,F+1.27],[9.2,memTop,memTop+.94]])smoothRows([[b,.05],[b+.03,.05],[b+.05,.019],[t,.019]].map(([h,r])=>Array.from({length:8},(_,j)=>{const p=rail(R,h),q=j*PI/4;return [p[0]+r*Math.cos(q),p[1],p[2]+r*Math.sin(q)]})),brassy,gloss)
  }
 }
 // Memorial Hall: a curved vaulted corridor lined with tablets of names.
 const L=memLast,V=6.9,crown=8.1,mid=(memIn+memOut)/2,half=(memOut-memIn)/2,names=[.50,.47,.42];
 for(const [r,R,c] of [[memIn,9.4,rose],[9.4,9.55,white],[9.55,13.25,grey],[13.25,13.4,white],[13.4,memOut,rose]])floor(r,R,-L,L,memTop,c===grey?[.80,.77,.71]:c);
 for(let a=-L;a<L-.05;a+=.17)floor(9.55,13.25,a,a+.012,memTop+.004,[.52,.36,.30]);
 smoothRows(Array.from({length:13},(_,i)=>{const t=PI*(i/12);return Array.from({length:61},(_,j)=>T(-L+2*L*j/60,mid-half*Math.cos(t),V+(crown-V)*Math.sin(t)))}),cream,matte,false);
 const wall=(R,a,b,side)=>{
  // side 1 faces the center, -1 faces away from it.
  curve(R,a,b,memTop-.8,V,cream);
  mould(R,a,b,memTop,memTop+.32,.04*side,grey);mould(R,a,b,memTop+.92,memTop+1.02,.07*side,shade(cream,1.05));mould(R,a,b,memTop+4.05,memTop+4.2,.09*side,shade(cream,1.05));mould(R,a,b,V-.42,V-.2,.12*side,shade(cream,1.03));mould(R,a,b,V-.2,V,.2*side,shade(cream,1.07));
  const len=(b-a)*R,n=Math.floor((len-.2)/1.75);if(n<1)return;
  for(let i=0;i<n;i++){
   const c=a+(b-a)*(i+.5)/n,w=.72/R;curve(R-.05*side,c-w,c+w,memTop+1.16,memTop+3.9,marble);
   for(const e of [-1,1])for(let j=0;j<27;j++){const l=.24+.08*Math.sin(j*5.3+i*7.7+e*2),u=c+e*.35/R;face(R-.062*side,u-l/R,u+l/R,memTop+3.68-j*.09,memTop+3.71-j*.09,names)}
   if(i<n-1){const q=a+(b-a)*(i+1)/n,p=.11/R;curve(R-.09*side,q-p,q+p,memTop+1.02,memTop+4.05,shade(cream,1.02));
    if(i%2===0)smoothRows([[4.42,.02],[4.46,.12],[4.6,.17],[4.76,.13],[4.84,.03]].map(([h,r])=>Array.from({length:8},(_,j)=>{const o=T(q,R-.26*side,memTop+h),t=j*PI/4;return [o[0]+r*Math.cos(t),o[1],o[2]+r*Math.sin(t)]})),[1.9,1.62,1.1])}
  }
 };
 const gate=.171,wide=2.59/memOut;
 for(const [a,b] of [[-L,-PI/4-memHalf],[-PI/4+memHalf,-memHalf],[memHalf,PI/4-memHalf],[PI/4+memHalf,L]])wall(memIn,a,b,-1);
 for(const m of [-PI/4,0,PI/4])for(let i=0;i<12;i++){const s=i/6-1,t=(i+1)/6-1;quad(T(m+s*memHalf,memIn,arch(s)),T(m+t*memHalf,memIn,arch(t)),T(m+t*memHalf,memIn,Math.max(V,arch(t))+.02),T(m+s*memHalf,memIn,Math.max(V,arch(s))+.02),13,cream)}
 for(const [a,b] of [[-L,-PI/4-gate],[-PI/4+gate,-wide],[wide,PI/4-gate],[PI/4+gate,L]])wall(memOut,a,b,1);
 for(const m of [-PI/4,PI/4]){curve(memOut,m-gate,m+gate,memTop+3.9,V,cream);mould(memOut,m-gate,m+gate,V-.42,V-.2,.12,shade(cream,1.03));mould(memOut,m-gate,m+gate,V-.2,V,.2,shade(cream,1.07))}
 for(let i=0;i<14;i++){const a=PI*i/14,b=a+PI/14,q=(t,h)=>T(Math.asin(2.59*Math.cos(t)/memOut),memOut,h??4+2.59*Math.sin(t));quad(q(a),q(b),q(b,V),q(a,V),13,cream)}
 for(const e of [-1,1])for(let j=0;j<2;j++)column(e*(PI/8+(j?.06:-.06)),memIn+.42,memTop,V-.42,.27);
 // Stairs to the other floors rise along the outer wall at both ends, roped off.
 for(const e of [-1,1]){
  const n=14,da=(L-memStair)/n,A=i=>e*(memStair+i*da),in0=11.25;
  for(let i=0;i<n;i++){
   const h=memTop+(i+1)*.168;
   quad(T(A(i),in0,h-.168),T(A(i),memOut,h-.168),T(A(i),memOut,h),T(A(i),in0,h),13,shade(marble,.72));quad(T(A(i),in0,h),T(A(i+1),in0,h),T(A(i+1),memOut,h),T(A(i),memOut,h),13,marble);
   quad(T(A(i),in0,memTop),T(A(i+1),in0,memTop),T(A(i+1),in0,h),T(A(i),in0,h),13,shade(cream,.95));
   const p=T(A(i+.5),in0+.06,h),r=.016;smoothRows([[0,r],[.92,r]].map(([v,q])=>Array.from({length:5},(_,j)=>[p[0]+q*Math.cos(j*1.257),p[1]+v,p[2]+q*Math.sin(j*1.257)])),wood)
  }
  smoothRows(Array.from({length:n+1},(_,i)=>Array.from({length:8},(_,j)=>T(A(i),in0+.06+.04*Math.cos(j*PI/4),memTop+1.09+i*.168+.032*Math.sin(j*PI/4)))),wood,gloss);
  for(const R of [in0+.06,13.5])turned(A(-.35),R,[[memTop,.13],[memTop+.05,.13],[memTop+.08,.03],[memTop+.94,.03],[memTop+.96,.06],[memTop+1.02,.05],[memTop+1.04,0]],8);
  const f=(t,o)=>T(A(-.35),in0+.06+(13.5-in0-.06)*t,memTop+.88-.5*t*(1-t)*1.6+o);for(let i=0;i<10;i++)quad(f(i/10,-.025),f(i/10+.1,-.025),f(i/10+.1,.025),f(i/10,.025),13,[.42,.06,.09]);
  // End wall with a bronze door on the level.
  const q=(R,h)=>T(e*L,R,memTop+h);quad(q(memIn,-.6),q(memOut,-.6),q(memOut,7),q(memIn,7),13,cream);
  const d=(r,R,lo,hi,c,o)=>{const s=e*(L-o/10);quad(T(s,r,memTop+lo),T(s,R,memTop+lo),T(s,R,memTop+hi),T(s,r,memTop+hi),13,c)};
  d(9.3,11,0,2.75,shade(cream,1.07),.05);d(9.45,10.85,0,2.6,bronze,.08);for(const c of [9.82,10.48]){d(c-.25,c+.25,1.1,2.35,glass,.1);d(c-.25,c+.25,.2,.95,shade(bronze,1.8),.1);d(c-.015,c+.015,1.1,2.35,bronze,.12)}
 }
 // The level way toward the plaza, and seven steps down to it.
 const U=(u,v,h)=>{const [x,z]=hallPoint(u,v);return [x,memorial.y+h,z]},low=memGround(...hallPoint(memPlaza+.3,0))-memorial.y,end=memPlaza-memTread*(memFall-1),each=(memTop-low)/memFall;
 for(let u=13.4;u<end-.01;u+=(end-13.4)/4){const b=u+(end-13.4)/4;for(const [l,r,c] of [[-2.6,-2.05,rose],[-2.05,-1.9,white],[-1.9,1.9,[.80,.77,.71]],[1.9,2.05,white],[2.05,2.6,rose]])quad(U(u,l,memTop+.002),U(b,l,memTop+.002),U(b,r,memTop+.002),U(u,r,memTop+.002),13,c)}
 for(let i=0;i<memFall;i++){
  const u=memPlaza-i*memTread,h=low+(i+1)*each;quad(U(u,-2.6,h-each),U(u,2.6,h-each),U(u,2.6,h),U(u,-2.6,h),13,shade(marble,.74));quad(U(u+.03,-2.6,h),U(u+.03,2.6,h),U(u-memTread,2.6,h),U(u-memTread,-2.6,h),13,marble)
 }
 for(const s of [-2.35,0,2.35]){
  const path=[[memPlaza+.35,low+.9],[memPlaza+.1,low+.95],[end-.1,memTop+.95],[end-.4,memTop+.95]];
  if(!s)continue;
  smoothRows(path.map(([u,h])=>Array.from({length:8},(_,j)=>U(u,s+.038*Math.cos(j*PI/4),h+.03*Math.sin(j*PI/4)))),wood,gloss);
  for(const [u,b,t] of [[memPlaza+.2,low,low+.92],[end-.25,memTop,memTop+.94]])smoothRows([[b,.05],[b+.05,.019],[t,.019]].map(([h,r])=>Array.from({length:8},(_,j)=>{const p=U(u,s,h),q=j*PI/4;return [p[0]+r*Math.cos(q),p[1],p[2]+r*Math.sin(q)]})),brassy,gloss)
 }
}
