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
 g.fillStyle=i===91?'#8f5d3c':i===90?orange:'#162931';g.fillRect(0,0,512,512);
 if(i===91){
  // Flat oak ceiling panels between pale battens.
  for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=128){
   g.fillStyle='#d99a72';g.fillRect(x+7,y+7,114,114);
   for(let j=0;j<15;j++){g.fillStyle=j%2?'#d3926a':'#dda27b';g.fillRect(x+7,y+9+j*7.5,114,3)}
  }
 }else if(i===90){
  // Café wordmark with curling steam.
  g.strokeStyle=g.fillStyle='#fff8ea';g.lineWidth=13;g.lineCap='round';
  for(let k=0;k<4;k++){g.beginPath();g.arc(256,236,46+k*25,-PI*(.93-k*.05),-PI*(.12+k*.09));g.stroke()}
  g.textAlign='center';g.font='bold 116px Arial';g.fillText('STEEP',256,356,430);
  g.font='34px Arial';g.fillText('C A F É',256,418)
 }else if(i===92){
  // Orange drinks board beside the blue food board.
  g.fillStyle=orange;g.fillRect(0,0,254,512);g.fillStyle=royal;g.fillRect(258,0,254,512);
  g.fillStyle='#fff';
  const board=(x,title,rows)=>{
   g.textAlign='left';g.font='bold 34px Arial';g.fillText(title,x+18,54,220);g.fillRect(x+18,68,216,3);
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
// Room proportions, materials and layout follow Yale News, Yale Hospitality and
// Education Snapshots photographs. Dimensions between them are estimates.
function drawSteep(){
 const {at,Y,a,blocks,seats,counters}=steep;
 group(...at(0,14));
 const P=(u,v,h)=>point(at(u,v),Y+h),B=(u,v,h,w,d,t,col)=>cube(...P(u,v,h),w,d,t,13,col,a);
 const dark=[.075,.08,.088],wood=[.66,.4,.24],maple=[.86,.63,.42],milk=[.95,.94,.9],blue=[.1,.12,.14],glow=[2,1.8,1.4];
 const walnut=[.235,.135,.105],steel=[.62,.65,.67],ember=[.93,.31,.09],neon=[2.2,.82,.2],slate=[.15,.16,.17];
 const top=11.3,sign=(u,v,h,w,t,id)=>quad(P(u-w/2,v,h),P(u+w/2,v,h),P(u+w/2,v,h+t),P(u-w/2,v,h+t),id,white);
 const post=(u,v,h,r,t,col)=>{
  const pt=(i,k)=>P(u+r*Math.cos(i*PI/6),v+r*Math.sin(i*PI/6),k);
  for(let i=0;i<12;i++){
   quad(pt(i,h),pt(i+1,h),pt(i+1,h+t),pt(i,h+t),13,shade(col,.85+.15*Math.cos(i*PI/6)));
   quad(pt(i,h+t),pt(i+1,h+t),P(u,v,h+t),P(u,v,h+t),13,col)
  }
 };
 const beam=(p,q,w,col)=>{
  // A square rail or stringer between two (v,h) points at a fixed u.
  const [u,v,h]=p,[U,V,H]=q;
  for(const k of [-1,1])quad(P(u+k*w,v,h),P(U+k*w,V,H),P(U+k*w,V,H+w*2),P(u+k*w,v,h+w*2),13,col);
  quad(P(u-w,v,h+w*2),P(u+w,v,h+w*2),P(U+w,V,H+w*2),P(U-w,V,H+w*2),13,col);
  quad(P(u-w,v,h),P(u+w,v,h),P(U+w,V,H),P(U-w,V,H),13,shade(col,.7))
 };
 // Polished terrazzo by the counter, oak herringbone in the seating area.
 for(let j=0;j<14;j++){
  B(-3.7,j*1.98+.99,-.86,12.5,1.98,.86,[.755,.71,.63]);
  B(6.25,j*1.98+.99,-.86,7.5,1.98,.86,[.45,.29,.2])
 }
 for(let j=-3;j<11;j++){
  const x=[-9.2,2.5],v=j*2.6,edge=(u,w)=>P(u,clamp(v+w+(u+9.2)*.42,.1,27.4),.004);
  quad(edge(x[0],0),edge(x[1],0),edge(x[1],.95),edge(x[0],.95),13,j%2?[.66,.62,.55]:[.82,.785,.71])
 }
 for(let i=0;i<6;i++)for(let j=0;j<44;j++){
  const u=2.55+i*1.24,v=.2+j*.62,d=i%2?.62:-.62,y=v+(i%2?0:.62);
  quad(P(u,y,.004),P(u+1.22,y+d,.004),P(u+1.22,y+d+.59,.004),P(u,y+.59,.004),13,shade([.56,.36,.24],.88+.2*((i*7+j*5)%6)/6))
 }
 // Tall panelled ceiling above the glass room.
 for(let j=0;j<7;j++)quad(P(-9.95,j*4,top),P(9.95,j*4,top),P(9.95,j*4+4,top),P(-9.95,j*4+4,top),91,white,2.5,.5);
 // The mezzanine deck carries a rolling oak-fin ceiling over the counter.
 const L=[-9.35,2.1],M=[5.2,22.8];
 B((L[0]+L[1])/2,14,6.25,L[1]-L[0],M[1]-M[0],.34,slate);
 B((L[0]+L[1])/2,14,6.59,L[1]-L[0]-.1,M[1]-M[0]-.1,.02,[.55,.53,.5]);
 const wave=(u,v)=>5.02+.36*Math.sin(v*.47+u*.33)+.2*Math.sin(v*.24-u*.62+1);
 for(let i=0;i<31;i++){
  const u=L[0]+.18+i*.375;
  for(let j=0;j<20;j++){
   const v=M[0]+j*.88,w=v+.88,x=wave(u,v),y=wave(u,w),lit=(i*5+j*3)%17===0;
   quad(P(u,v,x),P(u,w,y),P(u,w,y+.46),P(u,v,x+.46),13,shade(lit?[1.5,1.05,.6]:wood,.9+.13*Math.sin(v*.47+u*.33)));
   quad(P(u-.03,v,x),P(u+.03,v,x),P(u+.03,w,y),P(u-.03,w,y),13,lit?glow:maple)
  }
 }
 // Glass guard rail around the upper level.
 for(let j=0;j<=10;j++)B(L[1]-.08,M[0]+j*1.76,6.6,.05,.05,1.1,dark);
 B(L[1]-.08,14,7.7,.07,17.6,.05,steel);
 for(const v of M){for(let j=0;j<=5;j++)B(-6.6+j*1.72,v,6.6,.05,.05,1.1,dark);B(-2.3,v,7.7,8.7,.07,.05,steel)}
 // Two open stairs with dark stringers, seen from outside through the glass.
 for(const [v,V] of [[1.1,7.4],[26.7,20.6]]){
  const n=26;
  for(let i=0;i<n;i++)B(-8.2,v+(V-v)*(i+.5)/n,(i+1)*6.5/n-.07,1.5,Math.abs(V-v)/n+.05,.07,[.68,.66,.62]);
  for(const u of [-7.4,-9]){
   beam([u,v,.02],[u,V,6.26],.055,dark);beam([u,v,.26],[u,V,6.5],.04,dark);
   for(const h of [.62,1.02])beam([u,v,h],[u,V,h+6.3],.018,steel);
   for(let i=0;i<=5;i++)B(u,v+(V-v)*i/5,.1+6.24*i/5,.035,.035,1.02,steel)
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
  B(0,v,3.37,5.56,.2,.12,dark);B(0,v,3.4,2.5,.2,1.05,dark);
  sign(0,v-.13,3.42,2.2,1,90);
  quad(P(1.1,v+.13,3.42),P(-1.1,v+.13,3.42),P(-1.1,v+.13,4.42),P(1.1,v+.13,4.42),90,white)
 }
 // Charcoal stone wall, steel back counter and the long quartz bar.
 B(-9.58,13.8,0,.32,27.68,6.3,slate);B(-9.58,13.8,6.3,.32,27.68,top-6.3,[.86,.83,.77]);
 for(let h=0;h<17;h++)for(let j=0;j<9;j++)if((h+j)%2===0)B(-9.405,8.7+j*1.32+(h%2)*.3,.05+h*.37,.02,1.28,.35,shade([.2,.21,.22],.85+.05*((h*3+j*5)%5)));
 B(-8.98,14,0,.83,12.6,.92,steel);B(-8.99,14,.92,.86,12.6,.05,shade(steel,1.2));
 B(-6.48,14,.0,1.1,11.9,.13,[.78,.76,.71]);B(-6.48,14,.13,1.02,11.8,.78,ember);
 B(-6.48,14,.91,1.24,12.08,.07,dark);B(-6.48,14,.98,1.33,12.16,.085,milk);
 blocks.push([-7.72,14,3.81,12.13]);
 // Light strip above textured orange front panels.
 B(-5.955,14,.87,.02,11.8,.045,neon);
 for(let j=0;j<8;j++){
  B(-5.96,8.83+j*1.478,.15,.018,1.44,.7,shade(ember,.8+.06*(j%3)));
  for(let k=0;k<6;k++)B(-5.948,8.83+j*1.478,.18+k*.11,.012,1.42,.018,shade(ember,1.12+k*.08))
 }
 for(let v of [10.1,14,17.9]){
  let [x,z]=at(-6.48,v);counters.push({x,z,a:a-PI/2})
 }
 // Hung menus above the counter.
 for(const [v,w,id] of [[10.55,3.5,92],[13.6,2.3,90],[16.65,3.5,92]]){
  B(-9.28,v,2.62,.1,w+.08,1.72,dark);
  quad(P(-9.2,v-w/2,2.66),P(-9.2,v+w/2,2.66),P(-9.2,v+w/2,4.3),P(-9.2,v-w/2,4.3),id,1.35)
 }
 // Focaccia pizzas on boards, a glass guard, soup kettles and espresso machines.
 for(let j=0;j<4;j++){
  const v=8.9+j*.82;
  B(-6.35,v,1.065,.82,.74,.03,maple);B(-6.35,v,1.095,.7,.64,.05,[.8,.52,.25]);
  B(-6.35,v,1.145,.6,.55,.012,j%2?[.94,.81,.53]:[.74,.2,.1]);
  for(let k=0;k<8;k++)B(-6.58+(k%4)*.155,v-.16+(k>>2)*.31,1.157,.075,.085,.012,j%2?[.98,.94,.8]:[.93,.78,.47]);
  B(-5.9,v,1.065,.02,.24,.15,milk)
 }
 for(let v=8.4;v<12.4;v+=1.28)B(-5.99,v,1.065,.025,.025,.5,steel);B(-5.99,10.32,1.56,.03,3.9,.02,steel);
 for(let j=0;j<3;j++){post(-8.95,10+j*.62,.97,.21,.4,dark);post(-8.95,10+j*.62,1.37,.17,.05,steel)}
 for(const v of [14.6,16.1]){B(-8.95,v,.97,.62,1.05,.62,dark);B(-8.95,v,1.59,.6,1,.05,steel);for(let i=-2;i<=2;i++)post(-8.95,v+i*.19,1.64,.075,.11,milk)}
 // Pastry case on the quieter end of the bar.
 for(let h of [1.07,1.42,1.77])B(-6.46,18.2,h,.86,2.2,.03,h>1.7?steel:milk);
 for(const v of [17.1,19.3])for(const u of [-6.86,-6.06])B(u,v,1.07,.025,.025,.72,steel);
 for(let h of [1.1,1.45])for(let k=0;k<10;k++)post(-6.6+(k%2)*.3,17.35+(k>>1)*.42,h,.12,.1,[[.78,.5,.24],[.5,.29,.17],[.92,.74,.45]][k%3]);
 post(-6.3,13,1.065,.2,.09,dark);for(let k=0;k<6;k++)post(-6.3+.1*Math.cos(k),13+.1*Math.sin(k),1.13,.065,.1,k%2?[.95,.75,.12]:[.8,.13,.08]);
 // Register, order sign and staff in navy.
 for(const v of [14.2,16]){B(-6.5,v,1.065,.08,.08,.22,dark);B(-6.46,v,1.24,.05,.42,.32,dark)}
 [[10.9,1],[14.4,0],[16.8,2]].forEach(([v,k])=>{
  const [x,z]=at(-7.75,v);person(x,z,a+PI/2,0,false,[.05,.075,.16],skins[k],hairs[k],0,.28,false,{woman:k%2},false);
  B(-7.6,v,1.3,.02,.2,.2,ember)
 });
 for(const [v,w] of [[15.1,1.6],[19.6,1.1]]){B(-5.7,v,3.15,.06,w,.24,[.05,.07,.13]);for(const k of [-1,1])B(-5.7,v+k*w*.4,3.39,.018,.018,1.5,dark)}
 // Rolling snack bins and wire racks stand against the bar.
 for(let j=0;j<3;j++){
  const v=9.1+j*1.35;
  B(-5.62,v,.09,.42,1.08,.42,walnut);B(-5.62,v,.51,.34,1,.01,dark);
  for(let k=0;k<8;k++)B(-5.71+(k%2)*.17,v-.4+(k>>1)*.27,.5,.13,.2,.11,[[.86,.12,.12],[.13,.24,.66],[.96,.76,.14],[.9,.9,.88]][(k+j)%4]);
  for(const k of [-.42,.42])B(-5.62,v+k,0,.3,.07,.09,dark)
 }
 for(const v of [16.9,18.1]){
  for(let k=0;k<4;k++)B(-5.6+.2*Math.cos(k*PI/2+.8),v+.2*Math.sin(k*PI/2+.8),0,.025,.025,1.5,dark);
  for(const h of [.35,.8,1.25]){post(-5.6,v,h,.25,.025,dark);for(let k=0;k<6;k++)B(-5.6+.13*Math.cos(k),v+.13*Math.sin(k),h+.03,.11,.11,.17,[[.9,.75,.2],[.16,.5,.36],[.75,.14,.14]][k%3])}
 }
 let n=0;
 for(let u of [-4.25,3.94,7.47])for(let v of [3.52,7.52,11.52,15.52,19.52,23.52]){
  if(u<0&&v>5&&v<22)continue;
  blocks.push([u,v,1.33,2.52]);B(u,v,.81,1.38,1.34,.07,u>5?[.62,.63,.62]:maple);
  if(u>5)for(const k of [-1,1])B(u+k*.62,v,0,.07,1.28,.81,walnut);
  else{post(u,v,0,.05,.81,dark);post(u,v,0,.35,.04,dark)}
  post(u+.37,v-.3,.88,.076,.17,milk);post(u+.37,v-.3,1.05,.082,.024,dark);
  for(let k of [-1,1]){
   const t=v+k*.99,[x,z]=at(u,t),yaw=Math.atan2(-k*Math.sin(a),-k*Math.cos(a));
   const col=u<5&&n%3===0?[.09,.22,.18]:blue;
   B(u,t,.44,.55,.55,.086,col);
   for(let j of [-1,1])for(let m of [-1,1])B(u+j*.195,t+m*.19,0,.036,.036,.45,dark);
   for(let j=-2;j<=2;j++)B(u+j*.111,t+k*(.25-.02*j*j),.51,.112,.067,.43,col);
   if(++n%5===0){
    person(x,z,yaw,0,false,colors[n%colors.length],skins[n%skins.length],hairs[n%hairs.length],0,0,false,{sit:.52,woman:n%2});
    B(u,v+.32*k,.89,.49,.35,.02,dark);B(u,v+.15*k,.9,.49,.023,.32,dark)
   }else seats.push({x,z,a:yaw,h:.52,dining:steep.name})
  }
 }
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
