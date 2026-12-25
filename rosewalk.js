// Rose Walk. Annual enrollment series from Yale OIR, A Yale Book of Numbers,
// 1976–2000, p.12. First 172 entries are zeroes. Last entry is 1992.
const roseSeries=Array(172).fill(0).concat([13,38,20,13,18,23,30,35,39,34,45,33,43,36,51,39,33,37,31,47,54,62,62,193,235,259,276,247,247,169,290,252,450,247,108,126,117,124,128,203,150,177,204,157,110,91,163,218,209,254,230,299,336,405,396,435,480,499,476,480,464,462,475,510,496,468,465,475,486,523,545,723,811,678,581,560,548,514,519,548,570,566,569,565,553,565,554,600,636,635,682,706,770,878,956,1002,1718,1796,1866,2184,2547,2918,3273,3532,3818,3975,4129,4147,4273,4451,4490,4734,4780,4745,4850,4903,4849,4823,4815,4947]);
const roseCenter=campusXY(104.82,-152.83);
// Long axis nearly parallel to the facade. Offset the bench towards Cross Campus.
const roseA=1.69,roseB=2.07,roseAngle=.32;
function rosePoint(x,y,z,u,v,h){
 const c=Math.cos(roseAngle),s=Math.sin(roseAngle);
 return [x+c*u-s*v,y+h,z+s*u+c*v]
}
function roseStone(numbers){
 const k=canvas(512).getContext('2d');
 if(numbers){
  k.clearRect(0,0,512,512);k.font='106px Georgia';k.textAlign='center';
  for(let i=0;i<10;i++){
   const x=i%4*128+64,y=Math.floor(i/4)*148+112;
   k.fillStyle='#c1bf9f';k.fillText(''+i,x+3,y+5);
   k.fillStyle='#1d241e';k.fillText(''+i,x,y)
  }
 }else{
  let seed=1717;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  k.fillStyle='#5b6051';k.fillRect(0,0,512,512);
  const palette=['#42483f','#787b63','#939176','#282e2c','#b3ae94','#606458'];
  for(let i=0;i<49000;i++){
   const w=.5+random()**3*4;
   k.fillStyle=palette[Math.floor(random()*6)];
   k.fillRect(random()*512,random()*512,w,w*(.45+random()))
  }
 }
 return k.getImageData(0,0,512,512).data
}
function drawRose(){
 if(!campusActive)return;
 const [x,z]=roseCenter,y=ground(x,z);
 group(x,z);
 const P=(u,v,h)=>rosePoint(x,y,z,u,v,h);
 const charcoal=[.125,.139,.142],edge=(t,r,h)=>P(roseA*r*Math.cos(t),roseB*r*Math.sin(t),h);
 // Low rectangular seat, with a narrow bevel and a recessed foot.
 for(const [h,u,w,l,t,col] of [[-.23,1.04,2.06,4.17,.31,[.064,.073,.08]],[.08,1.04,2.14,4.24,.435,charcoal],[.515,1.04,2.116,4.216,.017,[.24,.258,.264]]]){
  for(const s of [-1,1]){
   quad(P(u+s*w/2,-l/2,h),P(u+s*w/2,l/2,h),P(u+s*w/2,l/2,h+t),P(u+s*w/2,-l/2,h+t),87,shade(col,2.41),4,1);
   quad(P(u-w/2,s*l/2,h),P(u+w/2,s*l/2,h),P(u+w/2,s*l/2,h+t),P(u-w/2,s*l/2,h+t),87,shade(col,2.08),2,1)
  }
  quad(P(u-w/2,-l/2,h+t),P(u+w/2,-l/2,h+t),P(u+w/2,l/2,h+t),P(u-w/2,l/2,h+t),87,shade(col,2.96),2,4)
 }
 const C=Math.cos(roseAngle),S=Math.sin(roseAngle);
 for(const side of [-1,1]){
  const [a,,b]=P(1.82,side*1.32,0);
  prop(a,b,-S,C,1.5,.53,y+.532-ground(a,b),true)
 }
 const [a,,b]=P(1.04,0,0);prop(a,b,C,S,2.14,4.24,y+.532-ground(a,b));
 for(let i=0;i<128;i++){
  const t=i*PI/64,T=t+PI/64;
  const ring=(r,h,R,H,col,id=13)=>quad(edge(t,r,h),edge(T,r,h),edge(T,R,H),edge(t,R,H),id,col,.115,1);
  ring(1.135,-.27,1.135,.041,charcoal);ring(1.135,.041,1.102,.041,[.18,.194,.185]);
  ring(1.102,.037,0,.037,[.046,.056,.056]);ring(.716,.038,.716,.529,[.082,.094,.083]);
  ring(.716,.529,.848,.536,[.176,.187,.15]);
  ring(.848,.536,1,.912,[.79,.85,.78],87);ring(1,.912,.994,.925,[.57,.59,.49]);
  const disk=(t,r)=>vertex(edge(t,r,.925),.5+1.8*r*Math.cos(t),.5+2.2*r*Math.sin(t),89,white);
  disk(t,1);disk(T,1);disk(t,0);
  ring(.039,.926,.026,.941,[.47,.5,.416]);ring(.026,.941,0,.938,[.07,.099,.087])
 }
 // The first zeros start at the spring. Space characters by arc length.
 const labels=roseSeries.join(' '),N=labels.length;
 for(let i=0;i<N;i++){
  if(labels[i]===' ')continue;
  const digit=+labels[i],r=Math.sqrt(.007+.916*i/N),t=-r*PI*14;
  const c=Math.cos(t),s=Math.sin(t);
  const V=(u,v)=>vertex(P(roseA*(r*c+.032*s*(u-.5)-.053*c*(v-.5)),roseB*(r*s-.032*c*(u-.5)-.053*s*(v-.5)),.928),(digit%4+u)*.25,(Math.floor(digit/4)+1-v)*148/512,88,white);
  V(0,0);V(1,0);V(1,1);V(0,0);V(1,1);V(0,1)
 }
 // Fit the walkable support to the actual oval rather than its bounding box.
 for(let j=-8;j<=8;j++){
  const [a,,b]=P(0,j*roseB/8.5,0);
  prop(a,b,C,S,roseA*2*Math.sqrt(1-(j/8.5)**2),roseB/8.5,y+.925-ground(a,b))
 }
}
function waterRose(){
 const [x,z]=roseCenter;
 if(!campusActive||Math.hypot(cam[0]-x,cam[2]-z)>32)return;
 const y=ground(x,z),P=(t,r,h)=>rosePoint(x,y,z,roseA*r*Math.cos(t),roseB*r*Math.sin(t),h);
 for(let j=0;j<64;j++){
  const a=j*PI/32,b=a+PI/32;
  for(const k of [0,.5]){
   const r=.018+.067*((time*.78+k)%1);
   quad(P(a,r,.945),P(b,r,.945),P(b,r+.003,.945),P(a,r+.003,.945),13,[.55,.625,.59])
  }
  const h=.91-((time*1.3+j*.437)%.36),r=1-(.912-h)*.4;
  quad(P(a,r+.004,h),P(a+.004,r+.004,h),P(a+.004,r-.024,h-.07),P(a,r-.024,h-.07),13,[.54,.58,.53])
 }
}
