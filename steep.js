// YSB pavilion. The south curtain wall is the reference line for both doors.
let steep=null;
function planSteep(){
 steep=null;
 const o=campusActive&&buildings.find(b=>courtModel(b)==='pavilion');if(!o)return;
 const p=o.p,[X,Z]=center([p[2],p[3]]),a=Math.atan2(p[3][1]-p[2][1],p[3][0]-p[2][0]),c=Math.cos(a),s=Math.sin(a);
 const at=(u,v)=>[X+c*u+s*v,Z+s*u-c*v],local=(x,z)=>[(x-X)*c+(z-Z)*s,(x-X)*s-(z-Z)*c];
 const Y=ground(...center(p))+.28;
 steep={at,local,Y,a,X,Z,blocks:[],name:'Steep Café',seats:[],counters:[],guests:[]}
}
function steepLevel(x,z){
 if(!steep||Math.abs(x-steep.X)>35||Math.abs(z-steep.Z)>35)return null;
 const [u,v]=steep.local(x,z);
 if(Math.abs(u)>9.8||v< -3||v>27.82)return null;
 if(v<0){
  if(Math.abs(u)>2.85)return null;
  const low=stairHeight(...steep.at(u,-3));
  return low+(steep.Y-low)*(1+v/3)
 }
 return steep.Y
}
function steepPass(x,z){
 if(steepLevel(x,z)==null)return 0;
 const [u,v]=steep.local(x,z);
 if(v<-.32)return 1;
 if(Math.abs(u)>9.3||(v<.42||v>27.02)&&Math.abs(u)>1.56)return -1;
 return steep.blocks.some(([a,b,w,d])=>Math.abs(u-a)<w/2+.15&&Math.abs(v-b)<d/2+.15)?-1:1
}
function hospitalityArt(i){
 const g=canvas(512).getContext('2d'),orange='#f0612a',royal='#2137c4';
 g.fillStyle=i===91?'#e2b58c':i===90||i===92?royal:'#162931';g.fillRect(0,0,512,512);
 if(i===91){
  // Oak ceiling coffers. Fine slats with dark gaps inside every frame.
  for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=128){
   g.fillStyle='#6b432a';g.fillRect(x+8,y+8,112,112);
   for(let j=0;j<10;j++){g.fillStyle=(j+x/128+y/128)%3?'#c98f63':'#d29a6e';g.fillRect(x+8,y+9+j*11.2,112,7.4)}
  }
 }else if(i===90){
  // Café wordmark with curling orange steam on a blue screen.
  g.strokeStyle='#ff7a35';g.lineWidth=15;g.lineCap='round';
  for(let k=0;k<4;k++){g.beginPath();g.arc(256,226,42+k*25,-PI*(.93-k*.05),-PI*(.12+k*.09));g.stroke()}
  g.fillStyle='#fff';g.textAlign='center';g.font='bold 124px Arial';g.fillText('STEEP',256,356,440);
  g.font='34px Arial';g.fillText('C A F É',256,418)
 }else if(i===92){
  // Two blue menu screens side by side.
  g.fillStyle='#0b1240';g.fillRect(253,0,6,512);
  g.fillStyle='#fff';
  const board=(x,title,rows)=>{
   g.textAlign='left';g.font='bold 34px Arial';g.fillText(title,x+18,54,220);g.fillStyle='#ff9a5c';g.fillRect(x+18,68,216,4);g.fillStyle='#fff';
   g.font='bold 25px Arial';rows.forEach(([name,price],k)=>{
    g.textAlign='left';g.fillText(name,x+18,112+k*47,160);g.textAlign='right';g.fillText(price,x+236,112+k*47)})
  };
  board(0,'coffee & tea',[['Espresso','3.50'],['Cappuccino','4.50'],['Latte','4.75'],['Mocha','5.00'],['Cold brew','4.50'],['Matcha','4.95'],['Chai','4.75'],['House tea','3.25']]);
  board(258,'pizza & panini',[['Cheese','4.00'],['Pepperoni','4.50'],['Veggie','4.50'],['Caprese','8.75'],['Italian','9.25'],['Soup','5.50'],['Croissant','3.95'],['Muffin','3.50']])
 }else{
  g.textAlign='center';g.fillStyle='#fff1cd';
  const lines=[['PASTA','FRESHLY MADE'],['GRILL','FROM THE HEARTH'],['BOWLS','GRAINS  &  GREENS'],['PIZZA','WOOD FIRED']][i-93];
  lines.forEach((l,j)=>{g.font=(j?'36':'78')+'px Georgia';g.fillText(l,256,253+j*89,462)});
  g.strokeStyle='#d3a962';g.lineWidth=4;g.strokeRect(12,15,488,482)
 }
 return g.getImageData(0,0,512,512).data
}
// The seating hall, counter and furniture follow the owner's three photographs,
// with Yale Hospitality and Education Snapshots views for the rest. Dimensions
// between them are estimates.
function drawSteep(){
 const {at,Y,a,blocks,seats,counters}=steep;
 group(...at(0,14));
 const P=(u,v,h)=>point(at(u,v),Y+h),B=(u,v,h,w,d,t,col,turn=0,art=13)=>cube(...P(u,v,h),w,d,t,art,col,a-turn);
 const dark=[.075,.08,.088],oak=[.83,.6,.41],milk=[.95,.94,.9],glow=[2,1.75,1.3],steel=[.62,.65,.67];
 const rust=[.4,.125,.06],neon=[2.4,.85,.22],slate=[.13,.135,.145],stone=[.085,.09,.1],umber=[.17,.095,.07];
 const teal=[.035,.27,.29],navy=[.07,.13,.2],amber=[.82,.42,.13],beige=[.72,.65,.55],lime=[.66,.68,.1],plaster=[.74,.71,.66];
 const top=11.3,sign=(u,v,h,w,t,id)=>quad(P(u-w/2,v,h),P(u+w/2,v,h),P(u+w/2,v,h+t),P(u-w/2,v,h+t),id,white);
 const post=(u,v,h,r,t,col,n=12,R=r)=>{
  const pt=(i,k,q)=>P(u+q*Math.cos(i*2*PI/n),v+q*Math.sin(i*2*PI/n),k);
  for(let i=0;i<n;i++){
   quad(pt(i,h,r),pt(i+1,h,r),pt(i+1,h+t,R),pt(i,h+t,R),13,shade(col,.85+.15*Math.cos(i*2*PI/n)));
   quad(pt(i,h+t,R),pt(i+1,h+t,R),P(u,v,h+t),P(u,v,h+t),13,col)
  }
 };
 const beam=(p,q,w,col)=>{
  // A square rail or stringer between two (v,h) points at a fixed u.
  const [u,v,h]=p,[U,V,H]=q;
  for(const k of [-1,1])quad(P(u+k*w,v,h),P(U+k*w,V,H),P(U+k*w,V,H+w*2),P(u+k*w,v,h+w*2),13,col);
  quad(P(u-w,v,h+w*2),P(u+w,v,h+w*2),P(U+w,V,H+w*2),P(U-w,V,H+w*2),13,col);
  quad(P(u-w,v,h),P(u+w,v,h),P(U+w,V,H),P(U-w,V,H),13,shade(col,.7))
 };
 // Pale terrazzo by the counter and warm terracotta boards under the tables.
 const seam=v=>-1.1+.6*Math.sin(v*.13);
 for(let j=0;j<28;j++){
  const v=j*.99,w=v+.99,line=[.77,.735,.67],clay=[.5,.305,.215];
  quad(P(-9.95,v,0),P(seam(v),v,0),P(seam(w),w,0),P(-9.95,w,0),13,shade(line,j%7===3?.9:j%7===5?1.05:1));
  for(let i=0;i<9;i++){
   const x=k=>Math.max(seam(v),blend(-1.8,9.95,k/9)),y=k=>Math.max(seam(w),blend(-1.8,9.95,k/9));
   if(x(i+1)>x(i))quad(P(x(i),v,0),P(x(i+1),v,0),P(y(i+1),w,0),P(y(i),w,0),13,shade(clay,.9+.17*((i*5+j*3)%7)/6))
  }
  for(let k=0;k<5;k++){const y=v+k*.2;quad(P(seam(v)+.03,y,.003),P(9.9,y,.003),P(9.9,y+.012,.003),P(seam(v)+.03,y+.012,.003),13,[.42,.225,.145])}
 }
 B(0,13.86,-.9,19.9,27.72,.88,[.5,.45,.4]);
 // Coffered oak ceiling across the whole hall, with raised frames and downlights.
 const cell=1.42;
 for(let j=0;j<7;j++)quad(P(-9.95,j*4,top),P(9.95,j*4,top),P(9.95,j*4+4,top),P(-9.95,j*4+4,top),91,white,3.5,.7);
 for(let u=-9.94;u<10;u+=cell)B(u,13.86,top-.2,.13,27.7,.2,oak);
 for(let v=0;v<27.9;v+=cell)B(0,v,top-.15,19.9,.13,.15,shade(oak,.94));
 for(let i=1;i<14;i+=2)for(let j=1;j<19;j+=3)post(-9.94+i*cell,j*cell,top-.23,.06,.03,glow,6);
 // Tall round columns stand just inside the glass.
 const pillars=[[8.1,2.7],[8.1,10],[8.1,17.3],[8.1,24.6],[-2.2,2.7],[-2.2,24.6]];
 for(const [u,v] of pillars){post(u,v,0,.2,top-.1,plaster,14);post(u,v,0,.23,.05,steel,14);blocks.push([u,v,.36,.36])}
 // Low cloud of oak fins over the counter. Its edge curves like a shoreline.
 const L=[-9.35,-3.2],M=[5.2,22.8],edge=v=>-3.75+.75*Math.sin(v*.42+.6)+.3*Math.sin(v*.9);
 B((L[0]+L[1])/2,14,5.62,L[1]-L[0],M[1]-M[0],.34,stone);
 B((L[0]+L[1])/2,14,5.96,L[1]-L[0]-.1,M[1]-M[0]-.1,.02,[.55,.53,.5]);
 for(let i=0;i<24;i++){
  const u=L[0]+.15+i*.27;
  for(let j=0;j<22;j++){
   const v=M[0]+j*.8,w=v+.8,rise=x=>4.72+.09*Math.sin(x*.42+u*.3);
   if(u>Math.min(edge(v),edge(w)))continue;
   quad(P(u,v,rise(v)),P(u,w,rise(w)),P(u,w,rise(w)+.34),P(u,v,rise(v)+.34),13,shade([.7,.47,.3],.9+.1*Math.sin(j+i)));
   quad(P(u-.045,v,rise(v)),P(u+.045,v,rise(v)),P(u+.045,w,rise(w)),P(u-.045,w,rise(w)),13,oak);
   if((i*5+j*3)%23===0)quad(P(u+.07,v,rise(v)+.03),P(u+.2,v,rise(v)+.03),P(u+.2,w,rise(w)+.03),P(u+.07,w,rise(w)+.03),13,glow)
  }
 }
 for(let j=0;j<44;j++){
  // Bent oak fascia along the curved edge.
  const v=M[0]+j*.4,w=v+.4;
  quad(P(edge(v),v,4.68),P(edge(w),w,4.68),P(edge(w),w,5.12),P(edge(v),v,5.12),13,shade(oak,1.02));
  quad(P(edge(v),v,5.12),P(edge(w),w,5.12),P(L[1],w,5.6),P(L[1],v,5.6),13,stone)
 }
 // Glass guard rail around the upper level.
 for(let j=0;j<=10;j++)B(L[1]-.08,M[0]+j*1.76,5.96,.05,.05,1.1,dark);
 B(L[1]-.08,14,7.05,.07,17.6,.05,steel);
 for(const v of M){for(let j=0;j<=2;j++)B(-6.6+j*1.65,v,5.96,.05,.05,1.1,dark);B(-4.95,v,7.05,3.4,.07,.05,steel)}
 // Two open stairs with dark stringers, seen from outside through the glass.
 for(const [v,V] of [[1.1,6.9],[26.7,21.1]]){
  const n=24;
  for(let i=0;i<n;i++)B(-8.2,v+(V-v)*(i+.5)/n,(i+1)*5.94/n-.07,1.5,Math.abs(V-v)/n+.05,.07,[.68,.66,.62]);
  for(const u of [-7.4,-9]){
   beam([u,v,.02],[u,V,5.7],.055,dark);
   for(const h of [.62,1.02])beam([u,v,h],[u,V,h+5.75],.018,steel);
   for(let i=0;i<=5;i++)B(u,v+(V-v)*i/5,.1+5.7*i/5,.035,.035,1.02,steel)
  }
  blocks.push([-8.2,(v+V)/2,1.9,Math.abs(V-v)+.3])
 }
 for(let k=-3;k<3;k++){
  let q=(u,v)=>point(at(u,v),steepLevel(...at(u,v))+.012);
  quad(q(k*.94,-3),q((k+1)*.94,-3),q((k+1)*.94,0),q(k*.94,0),15,white)
 }
 for(let v of [0,27.48]){
  for(let i of [-1,1]){
   B(i*1.94,v,0,.12,.22,3.46,dark);
   for(const k of [-1,1])B(i*2.36+k*.36,v,.09,.05,.1,3.23,dark);B(i*2.36,v,.09,.76,.1,.12,dark);
   B(i*2.14,v-.1,.82,.05,.1,1,milk)
  }
  B(0,v,3.37,5.56,.2,.12,dark);B(0,v,3.4,1.5,.2,1.05,dark);
  sign(0,v-.13,3.42,1.3,1,90);
  quad(P(.65,v+.13,3.42),P(-.65,v+.13,3.42),P(-.65,v+.13,4.42),P(.65,v+.13,4.42),90,white)
 }
 // Black stone wall behind the bar.
 B(-9.58,13.8,0,.32,27.68,5.6,stone);B(-9.58,13.8,5.6,.32,27.68,top-5.6,[.86,.83,.77]);
 for(let h=0;h<9;h++)B(-9.41,14,.6+h*.6,.012,17.4,.012,slate);
 // The bar turns a corner at the near end: dark stone top, bronze panels, and a
 // thin orange light just above the steel base.
 const panel=(u,v,w,d,out)=>{
  const long=w>d,len=long?w:d,n=Math.round(len/1.95);
  B(u,v,0,w-.08,d-.08,.17,shade(steel,.8));B(u,v,.17,w,d,.8,rust);
  const face=(o,h,t,col,lift)=>long?B(u,v+out*(d/2+lift),h,w-o,.02,t,col):B(u+out*(w/2+lift),v,h,.02,d-o,t,col);
  face(.02,.175,.028,neon,.022);face(.02,.93,.03,shade(rust,.6),.012);
  for(let k=1;k<n;k++){const q=-len/2+k*len/n;long?B(u+q,v+out*(d/2+.012),.21,.014,.02,.72,umber):B(u+out*(w/2+.012),v+q,.21,.02,.014,.72,umber)}
  for(let k=0;k<5;k++)face(.02,.28+k*.13,.01,shade(rust,k%2?1.25:.82),.008);
  B(u,v,.97,w+.22,d+.22,.075,stone);B(u,v,1.045,w+.2,d+.2,.006,shade(stone,1.7))
 };
 panel(-6.42,14.2,.98,11.6,1);panel(-7.62,8.5,3.4,.98,-1);
 blocks.push([-7.72,14,3.81,12.13]);
 for(let v of [10.1,14,17.9]){let [x,z]=at(-6.48,v);counters.push({x,z,a:a-PI/2})}
 B(-8.98,14.4,0,.83,11.4,.92,steel);B(-8.99,14.4,.92,.86,11.4,.05,shade(steel,1.2));
 // One long row of blue menu screens ending with the café sign.
 for(const [v,w,id] of [[10.6,2.9,92],[13.55,2.9,92],[16.5,2.9,92],[19.05,2.1,90]]){
  B(-9.34,v,2.72,.09,w+.03,1.34,dark);
  quad(P(-9.28,v-w/2,2.76),P(-9.28,v+w/2,2.76),P(-9.28,v+w/2,4.02),P(-9.28,v-w/2,4.02),id,1.5)
 }
 // Low glass guards on slim steel posts along both sides of the corner.
 const sneeze=(u,v,w,d)=>{
  const long=w>d,len=long?w:d,n=Math.max(1,Math.round(len/1.2));
  for(let k=0;k<=n;k++){const q=-len/2+k*len/n;B(u+(long?q:0),v+(long?0:q),1.05,.022,.022,.36,steel)}
  B(u,v,1.41,long?len+.03:.34,long?.34:len+.03,.012,[.66,.8,.82]);
  for(const h of [1.13,1.27])B(u,v,h,long?len:.012,long?.012:len,.01,[.5,.63,.66])
 };
 sneeze(-6.12,10.6,.03,3.7);sneeze(-6.12,17.3,.03,3.6);sneeze(-7.7,8.2,2.6,.03);
 // Red espresso machine and grinders, steel urns, cups, pastries and fruit.
 const red=[.62,.035,.03];
 B(-8.95,13.2,.97,.62,1.25,.2,dark);B(-8.95,13.2,1.17,.58,1.2,.36,red);B(-8.95,13.2,1.53,.6,1.25,.05,steel);
 for(const k of [-.36,0,.36]){B(-8.6,13.2+k,1.3,.14,.13,.09,steel);post(-8.6,13.2+k,1.19,.038,.09,milk,8)}
 for(const v of [14.25,14.65,15.05]){B(-8.95,v,.97,.3,.27,.42,red);post(-8.95,v,1.39,.1,.3,[.35,.2,.13],8,.15);post(-8.95,v,1.69,.16,.03,dark,8)}
 for(let j=0;j<4;j++){post(-8.95,16+j*.5,.97,.17,.44,steel);post(-8.95,16+j*.5,1.41,.13,.05,dark);B(-8.74,16+j*.5,1.04,.09,.05,.05,dark)}
 for(let k=0;k<14;k++)post(-9.05+(k%2)*.13,18.2+(k>>1)*.16,.97,.05,.16+.1*(k%3),milk,7);
 for(let k=0;k<12;k++)post(-6.62+(k%2)*.3,9.2+(k>>1)*.5,1.055,.12,.09,[[.78,.5,.24],[.5,.29,.17],[.92,.74,.45]][k%3],8);
 for(let k=0;k<8;k++){B(-8.7+(k%4)*.5,8.35+(k>>2)*.3,1.055,.34,.2,.03,oak);B(-8.7+(k%4)*.5,8.35+(k>>2)*.3,1.085,.26,.14,.05,k%2?[.8,.55,.27]:[.62,.3,.16])}
 for(let k=0;k<9;k++)B(-6.62+(k%3)*.19,16+(k/3|0)*.24,1.055,.15,.2,.19,[[.86,.12,.12],[.13,.24,.66],[.96,.76,.14],[.18,.5,.3]][k%4]);
 post(-6.3,18.3,1.055,.2,.09,dark);for(let k=0;k<7;k++)post(-6.3+.11*Math.cos(k),18.3+.11*Math.sin(k),1.12,.065,.1,k%2?[.95,.75,.12]:[.8,.13,.08],7);
 for(const v of [12.9,14.9]){B(-6.55,v,1.055,.16,.2,.03,dark);B(-6.55,v,1.08,.05,.05,.17,dark);B(-6.52,v,1.23,.04,.4,.28,dark);B(-6.55,v,1.24,.03,.36,.25,[.5,.72,1.1])}
 // Furniture. A turn of zero faces along +u, and grows toward +v.
 const spin=(u,v,t)=>(r,f)=>[u+Math.cos(t)*f-Math.sin(t)*r,v+Math.sin(t)*f+Math.cos(t)*r];
 const face=t=>{const du=Math.cos(t),dv=Math.sin(t);return Math.atan2(Math.cos(a)*du+Math.sin(a)*dv,-(Math.sin(a)*du-Math.cos(a)*dv))};
 const legs=(q,r,h,col=dark,out=.06)=>{
  for(const i of [-1,1])for(const j of [-1,1]){
   const p=q(i*r,j*r),g=q(i*(r+out),j*(r+out)),w=.016;
   for(const [x,y] of [[w,0],[0,w]])quad(P(g[0]-x,g[1]-y,0),P(g[0]+x,g[1]+y,0),P(p[0]+x,p[1]+y,h),P(p[0]-x,p[1]-y,h),13,col)
  }
 };
 // Upholstered tub: a cushion wrapped by a shell that dips toward the front.
 const tub=(u,v,t,col,seat=.43)=>{
  const q=spin(u,v,t),rim=k=>[.31*Math.cos(k),.31*Math.sin(k)],tall=k=>seat+.17+.24*Math.max(0,-Math.cos(k))**.7;
  legs(q,.19,seat,dark,seat>.6?.09:.07);
  post(u,v,seat-.05,.25,.13,shade(col,1.08),12,.28);
  for(let i=0;i<14;i++){
   const k=.75+i*(2*PI-1.5)/14,m=k+(2*PI-1.5)/14;
   const V=(k,s,h)=>{const [f,r]=rim(k);return P(...q(r*s,f*s),h)};
   quad(V(k,.86,seat-.03),V(m,.86,seat-.03),V(m,1.08,tall(m)),V(k,1.08,tall(k)),13,shade(col,.82+.1*Math.cos(k+t)));
   quad(V(k,.84,seat+.06),V(m,.84,seat+.06),V(m,.93,tall(m)),V(k,.93,tall(k)),13,shade(col,1.12));
   quad(V(k,1.08,tall(k)),V(m,1.08,tall(m)),V(m,.93,tall(m)),V(k,.93,tall(k)),13,shade(col,1.3))
  }
  if(seat>.6){const h=.27;for(const [x,y,w,d] of [[0,.24,.5,.02],[0,-.24,.5,.02],[.24,0,.02,.5],[-.24,0,.02,.5]]){const p=q(x,y);B(p[0],p[1],h,w,d,.02,dark,t+PI/2)}}
 };
 // Seat somebody, or leave the place free for the player.
 let n=0;
 const jobs=['type','talk','read','type','eat','write','sip','type','phone','read'];
 const place=(u,v,t,h,table,taken)=>{
  const [x,z]=at(u,v),yaw=face(t);n++;
  if(taken){const m=castMember(x,z,yaw,jobs[(n*7)%10],{sit:h,table,y:Y,reach:46,hall:steep.name});steep.guests.push(m)}
  else seats.push({x,z,a:yaw,h,dining:steep.name})
 };
 // White tables and teal tub chairs by the windows.
 [[5.9,8.1,3],[5.75,11.9,4],[5.9,15.4,3],[5.75,19.1,4],[5.9,22.6,3],[5.4,25.6,2]].forEach(([u,v,k],i)=>{
  B(u,v,.735,1.14,1.14,.045,[1.02,1.01,.98]);post(u,v,0,.045,.735,dark,8);post(u,v,0,.34,.03,dark,14);
  blocks.push([u,v,1.05,1.05]);
  const turns=k===4?[0,PI/2,PI,PI*1.5]:k===3?[0,PI*.5,PI*1.5]:[PI/2,PI*1.5];
  turns.forEach((t,j)=>{
   const U=u-Math.cos(t)*.93,V=v-Math.sin(t)*.93;
   tub(U,V,t,(i*3+j)%7===5?amber:teal);place(U,V,t,.47,.745,(i*5+j*3)%5<3)
  })
 });
 // Long dark communal tables with high tub stools.
 [[2.55,11.1],[2.55,17.3],[2.55,23]].forEach(([u,v],i)=>{
  const l=i===2?3.9:4.9;
  B(u,v,1,1.02,l,.07,umber);for(const k of [-1,1])B(u,v+k*(l/2-.05),0,.98,.1,1,umber);B(u,v,.86,.1,l-.2,.14,shade(umber,.8));
  blocks.push([u,v,.95,l]);
  for(const side of [-1,1])for(let j=0;j<(i===2?3:4);j++){
   const V=v+(j-(i===2?1:1.5))*1.12,U=u+side*.88,t=side>0?PI:0;
   tub(U,V,t,(i+j)%3===2?navy:teal,.72);place(U,V,t,.76,1.01,(i*7+j*3+(side>0?1:0))%7<4)
  }
  for(let k=0;k<3;k++)post(u+.1*k-.1,v-1.4+k*1.3,1.07,.04,.11,k%2?milk:[.12,.13,.15],8)
 });
 // Beige sofa corner with green cushions, charcoal ottomans and a lime pouf.
 const soft=(u,v,h,w,d,t,col)=>{B(u,v,h,w,d,t-.04,col);B(u,v,h+t-.04,w-.06,d-.06,.04,shade(col,1.07))};
 soft(4.6,1.75,.1,3.7,.95,.34,beige);soft(4.6,1.28,.42,3.7,.28,.42,beige);
 soft(2.95,2.75,.1,.95,2.1,.34,beige);soft(2.48,2.75,.42,.28,2.1,.42,beige);
 for(const [u,v,t,col] of [[3.5,1.55,.3,lime],[4.25,1.52,-.15,lime],[5.6,1.53,.1,slate],[2.8,3.35,1.5,lime]])B(u,v,.46,.52,.16,.36,col,t);
 for(const [u,v] of [[4.55,3.25],[5.55,3.25]])soft(u,v,.05,.96,.96,.36,slate);
 post(6.9,2.35,.03,.27,.4,lime,16,.29);post(6.9,2.35,.43,.29,.03,shade(lime,1.15),16);
 blocks.push([4.6,1.6,3.6,.9],[2.75,2.8,.9,2],[5.05,3.25,1.9,.9]);
 place(4.75,1.85,PI/2,.44,.5,true);place(3.05,3.0,0,.44,.5,false);
 // Two tub chairs face the lounge.
 tub(4.6,4.7,-PI/2,amber);place(4.6,4.7,-PI/2,.47,.5,false);
 // Staff move between the espresso machine, the register and the pastry case.
 const spot=(u,v,t,job)=>{const [x,z]=at(u,v);return {x,z,a:face(t),job}};
 const apron={y:Y,reach:46,hall:steep.name,coat:[.05,.075,.16]};
 const staff=(route,o)=>{const p=route[0];castMember(p.x,p.z,p.a,p.job,{...apron,...o,route:route.length>1?route:null})};
 staff([spot(-8.2,13.2,PI,'brew'),spot(-7.35,14.9,0,'serve'),spot(-8.2,15.9,PI,'brew')],{woman:1,stay:9});
 staff([spot(-7.35,12.9,0,'serve')],{woman:0});
 staff([spot(-7.4,9.6,0,'serve'),spot(-7.9,9.35,-PI/2,'brew'),spot(-8.2,17.4,PI,'brew')],{woman:0,stay:11});
 // A short line waits to order without blocking the way through.
 [[-5.05,12.7,PI],[-4.55,13.65,PI*1.18],[-4.75,15.3,PI]].forEach(([u,v,t],i)=>{const p=spot(u,v,t,'wait');steep.guests.push(castMember(p.x,p.z,p.a,'wait',{y:Y,reach:46,hall:steep.name,woman:(i+1)%2}))});
 steepTerrace()
}
// Birch terrace north of the café: patterned pavers, planted beds and black tables.
function steepTerrace(){
 const {at,a}=steep,c=Math.cos(a),s=Math.sin(a);
 group(...at(0,38));
 const G=(u,v,h=0)=>{const q=at(u,v);return [q[0],ground(...q)+h,q[1]]},B=(u,v,h,w,d,t,col)=>{const q=at(u,v);cube(q[0],ground(...q)+h,q[1],w,d,t,13,col,a)};
 const black=[.09,.095,.105],stone=[.8,.78,.73];
 for(let i=0;i<14;i++)for(let j=0;j<9;j++){
  const u=-14+i*2,v=32.2+j*2,q=(x,y)=>G(x,y,.035);
  quad(q(u,v),q(u+2,v),q(u+2,v+2),q(u,v+2),15,shade((i+j*2)%5===0?[.8,.86,.95]:[.98,1.02,1.08],.92+.04*((i*3+j)%4)),.5,.5)
 }
 for(const [u,v,w,d] of [[-6.6,38,5.2,7],[7.2,40,6,5.4]]){
  for(const k of [-1,1]){B(u+k*w/2,v,0,.28,d+.28,.42,stone);B(u,v+k*d/2,0,w,.28,.42,stone)}
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   const x=u-w/2+.6+i*(w-1.2)/4,y=v-d/2+.6+j*(d-1.2)/4,r=.36+.12*((i*7+j*3)%4)/3;
   B(x,y,.08,r*1.8,r*1.8,r*1.2,shade([.25,.4,.17],.8+.13*((i+j*2)%4)))
  }
  const q=at(u,v);prop(...q,c,s,w+.2,d+.2,.45,true)
 }
 for(const [u,v] of [[-11.4,34.4],[-11.4,40],[11.8,34.6],[-11.4,45.6],[1.9,46.6]]){
  // Angular one-piece table and benches.
  B(u,v,.7,1.9,.85,.07,black);
  for(const k of [-1,1]){B(u,v+k*.85,.42,1.9,.36,.06,black);B(u+k*.7,v,0,.09,.6,.7,black);B(u+k*.7,v,.34,.08,1.75,.07,black)}
  prop(...at(u,v),c,s,1.9,2,.77,true)
 }
 for(const u of [-13.3,13.3])for(const v of [34,42,49]){
  B(u,v,0,.12,.12,5.1,black);
  const q=at(u,v),y=ground(...q)+5.1;
  for(let k=0;k<12;k++){
   const e=k*PI/6,f=e+PI/6,R=(b,r,h)=>[q[0]+r*Math.cos(b),y+h,q[1]+r*Math.sin(b)];
   quad(R(e,.48,.06),R(f,.48,.06),R(f,0,.12),R(e,0,.12),13,black);quad(R(e,.44,0),R(f,.44,0),R(f,0,0),R(e,0,0),13,[1.6,1.45,1.15]);
   quad(R(e,.48,0),R(f,.48,0),R(f,.48,.06),R(e,.48,.06),13,black)
  }
 }
}
