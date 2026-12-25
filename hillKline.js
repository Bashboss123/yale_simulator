// Kline Tower. The Capital Projects first-floor photographs guide the
// brick piers, coffered oak panels and arrangement of the window lounge.
// https://capitalprojects.yale.edu/project/kline-tower-renovation
let hillKline=null;
function hillKlineLevel(x,z){
 const h=hillKline;if(!h||Math.abs(x-h.X)>34||Math.abs(z-h.Z)>34)return null;
 const [u,v]=h.local(x,z);
 if(v< -3||v>26.4||Math.abs(u)>(v<0?2.75:8.15))return null;
 return v>=0?h.Y:h.Y+(stairHeight(...h.at(u,-3))-h.Y)*(-v/3)
}
function hillKlinePass(x,z){
 if(hillKlineLevel(x,z)===null)return 0;
 const {local,blocks}=hillKline,[u,v]=local(x,z);
 if(v<-.35)return 1;
 if(v<.3&&Math.abs(u)>1.61||Math.abs(u)>7.72||v>25.65)return -1;
 return blocks.some(([r,d,w,l])=>Math.abs(u-r)<w*.5+.16&&Math.abs(v-d)<l*.5+.16)?-1:1
}
function hillKlineVisit(){
 if(hillKline)visitSpot(hillKline.at(0,-5),hillKline.at(0,8),'Kline Tower · Walk into the lobby',.11)
}
function hillKlineBuild(o){
 if(!o.campus||o.name!=='Kline Biology Tower'||o.p.length!==12)return false;
 const {p,h}=o;
 o.fabric=architectureProfile(o);o.fabric.detail='Landmark';
 const [X,Z]=center([p[0],p[1]]),a=Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]),c=Math.cos(a),s=Math.sin(a);
 const at=(u,v)=>[X+c*u-s*v,Z+s*u+c*v],local=(x,z)=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s];
 const Y=Math.max(...[0,6,12,18,23,26].flatMap(v=>[-8,0,8].map(u=>ground(...at(u,v)))))+.12;
 const blocks=[];
 hillKline={X,Z,Y,a,local,at,blocks};
 const P=(u,v,y)=>point(at(u,v),Y+y),B=(u,v,y,w,l,t,col)=>cube(...P(u,v,y),w,l,t,13,col,a);
 const iron=[.15,.136,.124],bronze=[.368,.265,.216],ice=[.77,.85,.89],oak=[.68,.387,.19],bone=[.98,.944,.86],lit=[2,1.88,1.6];
 // Purple-brown brick. The tower piers are half-round columns.
 const brick=[.49,.53,.66];
 const pier=(f,x,y,w,v,z,d)=>{
  for(let j=0;j<6;j++){
   const e=PI*j/6,g=e+PI/6,q=(t,h)=>f.pt(x-w/2*Math.cos(t),h,z+d*Math.sin(t));
   quad(q(e,y),q(g,y),q(g,y+v),q(e,y+v),17,shade(brick,.94+.22*Math.sin((e+g)/2)),.12,v/3)
  }
 };
 const column=(u,v,r,t)=>{
  for(let j=0;j<16;j++){
   const q=(i,h)=>P(u+r*Math.cos(i*PI/8),v+r*Math.sin(i*PI/8),h);
   quad(q(j,0),q(j+1,0),q(j+1,t),q(j,t),17,shade([.72,.78,.86],.88+.14*Math.cos(j*PI/8)),.13,t/3)
  }
 };
 group(...center(p));
 for(let i=0;i<p.length;i++){
  const f=landmarkFace(p[(i+1)%p.length],p[i],Y),{len:L,face,block,band}=f,m=L/2;
  const n=i===3||i===9?7:i===0||i===6?4:0;
  const base=Math.min(-1,ground(...p[i])-Y-1,ground(...p[(i+1)%p.length])-Y-1);
  face(m,base,L,-base,0,17,brick,L/3,-base/3);
  if(!n){
   face(m,0,L,h,0,17,brick,L/3.5,h/3.5);
   if(L>8)for(const x of [m-.48,m+.48])block(x,0,.18,h-.61,.01,.11,bronze);
   band(h-.54,.54,.3,bronze);continue
  }
  const pitch=L/n,rise=(h-14.45)/12;
  // Recess the spandrels behind warm red brick mullions, keeping the
  // meeting floor at the crown nearly continuous glass.
  face(m,7.4,L,h-7.4,0,20,ice,n,13);
  for(let j=0;j<12;j++){
   const y=7.4+j*rise;
   block(m,y,L,1.17,.03,.26,[.47,.42,.4]);
   block(m,y+1.16,L,.14,.02,.41,bronze);
   block(m,y-.11,L,.11,.04,.29,iron);
   face(m,y+1.32,L,rise-1.34,.022,20,shade(ice,1+.16*Math.sin(j*17)),n,1);
   for(let k=0;k<n;k++)if((j*13+k*3+i)%9===0)face((k+.5)*pitch,y+1.36,pitch-.96,rise-1.47,.04,20,[2.2,1.68,1.14])
  }
  for(let k=0;k<=n;k++){
   const x=clamp(k*pitch,.46,L-.46);
   pier(f,x,7.22,1.5,h-14.14,.02,.92);
   block(x,h-7.18,.47,6.97,.04,.24,iron);
   if(k<n)for(let j=1;j<4;j++)block(k*pitch+j*pitch/4,7.43,.061,h-7.93,.06,.09,iron);
   if(!i&&k===2)continue;
   pier(f,x,base,1.56,7.42-base,-.01,.98);
   pier(f,x,.04,1.6,.02,.01,1.0)
  }
  face(m,h-7,L,6.48,.016,20,[1.24,1.23,1.26],n,1);
  band(h-7.22,.32,.9,bronze);band(h-.73,.52,1,iron);band(h-.21,.21,1.04,ash);
  if(!i)continue;
  face(m,0,L,7.4,0,22,ice,n,1);
  for(let k=0;k<n;k++)block((k+.5)*pitch,0,.09,7.25,.02,.14,iron);
  band(3.28,.14,.16,iron)
 }
 roof([p],Y+h,13,o.color||ash);
 group(...at(0,12));
 // Full-height glazing with a recessed central pair of open doors.
 for(let k of [-1,1]){
  B(k*1.93,0,0,.146,.26,3.42,iron);
  B(k*2.05,.85,.01,.09,1.69,3.26,bronze);
  B(k*1.92,1.46,.96,.17,.061,1.02,bone);
  for(let j=1;j<=4;j++)B(k*2.096*j,0,0,.086,.16,7.33,iron);
  for(let j=0;j<3;j++)B(k*(3.1+j*2.1),0,.055,1.99,.096,.09,bronze)
 }
 B(0,0,3.31,16.89,.29,.28,iron);B(0,0,5.28,16.89,.21,.134,iron);
 B(0,-.88,3.61,7.12,2.72,.28,bronze);B(0,-1.05,3.587,6.5,.11,.024,lit);
 B(0,-2.23,3.53,7.1,.11,.75,iron);
 // Folded bronze returns, suspended canopy and ribbed soffit.
 for(let k of [-1,1]){
  B(k*3.48,-1.11,3.51,.14,2.31,.54,iron);
  B(k*3.19,-1.91,3.89,.044,.044,3.39,bronze);
  B(k*3.19,-1.91,3.88,.19,.19,.12,iron);
  B(k*3.19,-.95,7.22,.14,2.12,.18,bronze);
  B(k*1.82,-.15,1.04,.16,.09,.3,iron);
  B(k*1.82,-.202,1.22,.092,.018,.029,lit)
 }
 for(let j=-10;j<=10;j++)B(j*.311,-1.12,3.547,.069,2.16,.059,oak);
 // Metal lettering on the canopy, readable from the approach.
 const letters={K:'101101110101101',L:'100100100100111',I:'111010010010111',N:'101111111111101',E:'111100110100111',T:'111010010010010',O:'111101101101111',W:'101101111111101',R:'110101110101101'};
 for(const [j,ch] of [...'KLINE TOWER'].entries())if(letters[ch])for(let b=0;b<15;b++)if(letters[ch][b]==='1')B((5-j)*.426+(1-b%3)*.089,-2.302,4.07-Math.floor(b/3)*.089,.091,.051,.091,bone);
 for(let i=-3;i<3;i++){
  const q=(x,z)=>point(at(x,z),hillKlineLevel(...at(x,z))+.013);
  const u=i*.9;
  quad(q(u,-3),q(u+.9,-3),q(u+.9,0),q(u,0),15,white)
 }
 B(0,13,-.25,16.15,26,.25,[.83,.81,.76]);
 B(0,13,7.21,16.5,26,.28,bone);
 for(let j=0;j<14;j++)for(let i=-5;i<5;i++){
  B(i*1.52+.76,1+j*1.84,7.155,1.395,1.71,.063,shade(oak,.94+.09*Math.sin(i+j*3)));
  if((i+6)%3===0&&j%2===0)B(i*1.52+.76,1+j*1.84,7.134,.124,.124,.022,lit)
 }
 for(let i=-5;i<=5;i++)B(i*1.48,13,.001,.009,26,.002,ash);
 for(let i=1;i<18;i++)B(0,i*1.46,.001,16,.01,.002,ash);
 B(0,1.61,.007,3.87,2.85,.01,iron);
 for(let k of [-1,1]){
  const side=landmarkFace(at(k*8,0),at(k*8,26),Y);
  side.face(13,0,26,7.24,0,17,[.68,.74,.82],8,2.35);
  for(let j=0;j<5;j++){
   const d=2.68+j*5.1;
   quad(P(k*7.955,d-1.96,.23),P(k*7.955,d+1.96,.23),P(k*7.955,d+1.96,6.88),P(k*7.955,d-1.96,6.88),22,[1.45,1.53,1.51],1,1);
   for(let l of [-1,0,1])B(k*7.86,d+l*1.98,0,.17,.128,7.17,iron);
   B(k*7.87,d,3.48,.18,4.1,.155,iron);
   B(k*7.87,d,.08,.17,4.1,.16,iron);
   B(k*7.87,d,6.88,.17,4.1,.22,iron)
  }
  for(let d of [5.21,15.41,20.51]){
   column(k*3.32,d,.52,7.22);
   blocks.push([k*3.32,d,.99,.97]);
   B(k*3.32,d,0,.72,.72,.02,iron)
  }
  // Bronze band below the clerestory, with small adjustable spotlights.
  B(k*7.72,13,3.25,.24,25.6,1.55,[.42,.335,.285]);
  for(let j=0;j<9;j++)B(k*7.59,1.6+j*2.85,3.27,.012,.02,1.5,iron);
  for(let j=0;j<5;j++){B(k*7.45,3+j*5,4.86,.3,.05,.05,iron);B(k*7.3,3+j*5,4.74,.14,.16,.16,[.75,.76,.77]);B(k*7.22,3+j*5,4.77,.02,.1,.1,lit)}
 }
 landmarkFace(at(-8,26),at(8,26),Y).face(8,0,16,7.2,0,17,[.68,.74,.82],5,2.1);
 for(let j=-1;j<=1;j++){
  let u=j*3;
  B(u,25.89,0,2.12,.21,3.2,iron);
  for(let k of [-1,1])B(u+k*.475,25.75,0,.93,.1,3,[.53,.51,.47]);
  B(u,25.73,3.27,.47,.08,.13,lit);B(u+1.23,25.78,1.15,.18,.16,.33,iron)
 }
 // Reception station, adjoining breakout areas and shared study table.
 B(-4.99,9,.01,4.41,1.18,1.04,bronze);B(-4.99,9,1.05,4.48,1.24,.075,bone);
 blocks.push([-4.99,9,4.48,1.24]);
 for(let i=0;i<31;i++)B(-7.1+i*.14,8.396,.1,.066,.04,.9,oak);
 for(let u of [-6,-4]){
  B(u,9,1.12,.068,.12,.38,iron);B(u,9,1.34,.69,.08,.44,iron);
  B(u,9.05,1.36,.61,.02,.38,ice)
 }
 for(let [u,d] of [[5.51,8.2],[5.51,16.42],[-5.51,16.42]]){
  B(u,d,.012,3.61,4.45,.014,[.31,.316,.315]);
  B(u,d,.03,1.27,.83,.36,iron);B(u,d,.39,1.38,.95,.069,oak);
  blocks.push([u,d,1.38,.95]);
  for(let k of [-1,1]){
   const col=k===1?[.25,.105,.16]:[.33,.14,.19];
   B(u,d+k*1.45,.069,2.8,.86,.41,col);B(u,d+k*1.81,.47,2.8,.19,.56,col);
   for(let v of [-1,0,1])B(u+.847*v,d+k*1.39,.47,.82,.64,.072,shade(col,1.11));
   blocks.push([u,d+k*1.45,2.8,.94]);
   prop(...at(u,d+k*1.45),c,s,2.8,.85,.54,true)
  }
 }
 B(5.32,22.69,.76,3.49,1.45,.07,oak);
 for(let k of [-1,1]){
  B(5.32+k*1.47,22.69,0,.13,1.32,.76,iron);
  for(let j=-1;j<=1;j++){
   B(5.32+j,22.69+k*1.08,0,.46,.44,.46,iron);
   B(5.32+j,22.69+k*1.29,.45,.46,.07,.49,[.12,.22,.29])
  }
 }
 blocks.push([5.32,22.69,3.5,2.88]);
 return true
}
