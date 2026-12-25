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
 const g=canvas(512).getContext('2d');
 g.fillStyle=i===91?'#b3794d':'#162931';g.fillRect(0,0,512,512);
 if(i===91){
  for(let y=0;y<512;y+=128)for(let x=0;x<512;x+=128){
   g.fillStyle='#d4a373';g.fillRect(x+2,y+2,124,124);
   for(let j=0;j<12;j++){g.fillStyle='#5b3829';g.fillRect(x+8+j*10,y+9,3,110)}
  }
 }else{
  g.textAlign='center';g.fillStyle='#fff1cd';
  let lines=[['S T E E P','C A F É'],[],['ESPRESSO   /   TEA','Cappuccino     •     Latte','Cold brew     •     Matcha','Chai     •     Earl Grey'],['PASTA','FRESHLY MADE'],['GRILL','FROM THE HEARTH'],['BOWLS','GRAINS  &  GREENS'],['PIZZA','WOOD FIRED']][i-90];
  lines.forEach((l,j)=>{g.font=(j?'36':i===92?'45':'78')+'px Georgia';g.fillText(l,256,lines.length===2?253+j*89:114+96*j,462)});
  g.strokeStyle='#d3a962';g.lineWidth=4;g.strokeRect(12,15,488,482)
 }
 return g.getImageData(0,0,512,512).data
}
function drawSteep(){
 const {at,Y,a,blocks,seats,counters}=steep;
 group(...at(0,14));
 const P=(u,v,h)=>point(at(u,v),Y+h),B=(u,v,h,w,d,t,col)=>cube(...P(u,v,h),w,d,t,13,col,a);
 const dark=[.105,.12,.13],wood=[.66,.37,.2],maple=[.93,.72,.48],milk=[.97,.95,.88],blue=[.09,.3,.335],glow=[1.9,1.67,1.29];
 const sign=(u,v,h,w,t,id)=>quad(P(u-w/2,v,h),P(u+w/2,v,h),P(u+w/2,v,h+t),P(u-w/2,v,h+t),id,white);
 const post=(u,v,h,r,t,col)=>{
  const pt=(i,k)=>P(u+r*Math.cos(i*PI/6),v+r*Math.sin(i*PI/6),k);
  for(let i=0;i<12;i++){
   quad(pt(i,h),pt(i+1,h),pt(i+1,h+t),pt(i,h+t),13,shade(col,.85+.15*Math.cos(i*PI/6)));
   quad(pt(i,h+t),pt(i+1,h+t),P(u,v,h+t),P(u,v,h+t),13,col)
  }
 };
 for(let j=0;j<14;j++){
  for(let i=-5;i<5;i++)B(i*2+1,j*1.98+.99,-.86,1.998,1.979,.86,shade([.52,.335,.252],.96+.04*Math.sin(i*28+j*139)));
  quad(P(-9.95,j*2,7.28),P(9.95,j*2,7.28),P(9.95,j*2+2,7.28),P(-9.95,j*2+2,7.28),91,white,5,.5);
  if(j%2===0)for(let i of [-7,-3,3,7])B(i,1+j*2,7.21,.12,1.6,.065,glow)
 }
 for(let k=-3;k<3;k++){
  let q=(u,v)=>point(at(u,v),steepLevel(...at(u,v))+.012);
  quad(q(k*.94,-3),q((k+1)*.94,-3),q((k+1)*.94,0),q(k*.94,0),15,white)
 }
 for(let v of [0,27.48]){
  for(let i of [-1,1]){
   B(i*1.94,v,0,.12,.22,3.46,dark);
   B(i*2.36,v,.09,.76,.14,3.23,blue);
   B(i*2.14,v-.1,.82,.05,.1,1,milk)
  }
  B(0,v,3.37,5.56,.29,.85,dark);
  sign(0,v-.16,3.39,2.85,.8,90);
  quad(P(1.42,v+.16,3.39),P(-1.42,v+.16,3.39),P(-1.42,v+.16,4.19),P(1.42,v+.16,4.19),90,white)
 }
 // Kitchen and service line along the solid connector wall.
 B(-9.58,13.8,0,.32,27.68,7.32,wood);
 for(let j=0;j<94;j++)B(-9.38,.22+j*.293,0,.09,.047,7.28,maple);
 B(-8.98,14,0,.83,13,1,dark);B(-8.99,14,1,.86,13,.09,milk);
 B(-6.48,14,0,1.19,12,.97,blue);B(-6.48,14,.97,1.29,12.12,.085,milk);
 blocks.push([-7.72,14,3.81,12.13]);
 for(let v of [10.1,14,17.9]){
  let [x,z]=at(-6.48,v);counters.push({x,z,a:a-PI/2});
  quad(P(-9.29,v-1.61,2.15),P(-9.29,v+1.61,2.15),P(-9.29,v+1.61,3.8),P(-9.29,v-1.61,3.8),v===14?90:92,white);
  for(let k of [-1,1]){
   post(-6.42,v+k,2.38,.24,.23,glow);post(-6.42,v+k,2.61,.024,4.67,dark);
   for(let j=0;j<5;j++)post(-8.75,v+k,1.09+j*.048,.104,.11,milk)
  }
 }
 for(let j=0;j<5;j++){
  const v=8.6+j*.93;
  for(let h of [1.06,1.4]){
   B(-6.36,v,h,.92,.91,.04,dark);
   for(let k=-1;k<=1;k++)post(-6.17,v+.265*k,h+.05,.119,.13,[maple,mealColours[1],mealColours[2]][(j+k+1)%3])
  }
  B(-6.02,v-.44,1.05,.04,.04,.74,milk);B(-6.38,v,1.78,.94,.92,.048,milk)
 }
 for(let v of [15,18]){
  B(-6.5,v,1.05,.65,1.24,.48,dark);B(-6.5,v,1.53,.71,1.29,.13,milk);
  for(let i=-2;i<=2;i++)post(-6.51,v+i*.205,1.66,.078,.115,milk)
 }
 let n=0;
 for(let u of [-4.25,3.94,7.47])for(let v of [3.52,7.52,11.52,15.52,19.52,23.52]){
  if(u<0&&v>5&&v<22)continue;
  blocks.push([u,v,1.33,2.52]);B(u,v,.81,1.38,1.32,.07,maple);
  post(u,v,0,.078,.81,dark);post(u,v,0,.35,.04,dark);
  post(u+.37,v-.3,.88,.076,.17,milk);post(u+.37,v-.3,1.05,.082,.024,dark);
  for(let k of [-1,1]){
   const t=v+k*.99,[x,z]=at(u,t),yaw=Math.atan2(-k*Math.sin(a),-k*Math.cos(a));
   const col=n%5?blue:[.61,.185,.124];
   B(u,t,.44,.55,.55,.086,col);
   for(let j of [-1,1])for(let m of [-1,1])B(u+j*.195,t+m*.19,0,.036,.036,.45,dark);
   for(let j=-2;j<=2;j++)B(u+j*.111,t+k*(.25-.02*j*j),.51,.112,.067,.43,col);
   if(++n%5===0){
    person(x,z,yaw,0,false,colors[n%colors.length],skins[n%skins.length],hairs[n%hairs.length],0,0,false,{sit:.52,woman:n%2});
    B(u,v+.32*k,.89,.49,.35,.02,dark);B(u,v+.15*k,.9,.49,.023,.32,dark)
   }else seats.push({x,z,a:yaw,h:.52,dining:steep.name})
  }
 }
}
