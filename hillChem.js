// Sterling Chemistry Laboratory. Survey calls this Sterling Hall.
// Entry after Yale Chemistry's 225 Prospect approach photo. Corridor and
// lockers after CannonDesign CAN1457 N47/N49. Interior dimensions estimated.
let hillChem=null;
function hillChemVisit(){
 if(hillChem)visitSpot(hillChem.at(0,-11),hillChem.at(0,4),'Sterling Chemistry Laboratory · Main steps',.24)
}
function hillChemLevel(x,z){
 const h=hillChem;if(!h||Math.abs(x-h.X)>33||Math.abs(z-h.Z)>33)return null;
 const [u,d]=h.local(x,z);
 if(d< -6.1||d>17.2||Math.abs(u)>(d<0?7:22))return null;
 if(d>=0){
  if(Math.abs(u)<2.97&&d<3.5)return h.Y-.16*clamp(Math.ceil((3.5-d)/.36),0,6);
  return h.Y
 }
 if(d>=-1.7)return h.Y-.96;
 return h.Y-.96-.083*Math.floor((-d-1.7)/.367)
}
function hillChemPass(x,z){
 if(hillChemLevel(x,z)===null)return 0;
 const [u,d]=hillChem.local(x,z);
 if(d<-.46)return Math.abs(u)>6.68||d< -1.2&&Math.abs(Math.abs(u)-2.01)<.2?-1:1;
 if(d<.34)return Math.abs(u)<1.59?1:-1;
 if(Math.abs(u)>21.5||d>16.68)return -1;
 return hillChem.blocks.some(([i,j,w,l])=>Math.abs(i-u)<w/2+.18&&Math.abs(j-d)<l/2+.18)?-1:1
}
function hillChemBuild(o){
 if(o.name!=='Sterling Hall'||o.p.length!==34)return false;
 const p=o.p,[X,Z]=center([p[13],p[14]]),a=Math.atan2(p[13][1]-Z,p[13][0]-X),c=Math.cos(a),s=Math.sin(a);
 const at=(u,d)=>[X+c*u+s*d,Z+s*u-c*d],local=(x,z)=>[(x-X)*c+(z-Z)*s,(x-X)*s-(z-Z)*c];
 const Y=ground(...at(0,-6.1))+1.956,blocks=[];
 hillChem={X,Z,a,at,local,Y,blocks};
 o.fabric=architectureProfile(o);o.fabric.detail='Landmark';
 group(X,Z);
 const P=(u,d,h)=>point(at(u,d),Y+h),B=(u,d,h,w,l,t,col)=>cube(...P(u,d,h),w,l,t,13,col,a);
 const cream=[.96,.92,.84],stone=[.81,.74,.625],oak=[.7,.45,.237],bronze=[.27,.22,.18],light=[1.62,1.56,1.43];
 const H=o.h;
 roof([p],Y+H,13,[.34,.32,.29]);
 for(let i=0;i<p.length;i++){
  const f=landmarkFace(p[(i+1)%p.length],p[i],Y),{block,face,band,len:L}=f,m=L/2;
  if(i!==13){
   face(m,-5,L,H+5,0,16,[1.05,1.16,1.26],L/4,5);
   const n=Math.floor(L/4.5);
   for(let j=0;j<n;j++){
    const x=L*(j+.5)/n;
    for(let h of [.5,5.32,10.14]){
     face(x,h,2.76,3.44,.07,21,[1.18,1.24,1.28]);
     block(x,h-.16,3.07,.17,.02,.28,stone)
    }
    block(x-L/n/2,-1,.4,H+.55,0,.29,stone)
   }
  }else{
   for(let k of [-1,1]){
    face(m+k*(m+4.7)/2,-5,m-4.7,H+5,0,16,[1.05,1.16,1.26],(m-4.7)/4,5);
    for(let j=0;j<4;j++){
     const x=m+k*(5.18+j*4.51);
     f.pier(x,-2.15,H+2.5,.73,.68,1.12);
     block(x,-2.1,1.08,6.32,.02,.91,stone);
     face(x+k*2.23,.72,2.68,3.45,.045,21,[1.41,1.32,1.23]);
     for(let v of [-1.39,-.46,.46,1.39])block(x+k*2.23+v,.6,.12,3.63,0,.21,stone);
     for(let h of [.56,4.18])block(x+k*2.23,h,3.06,.18,0,.35,stone);
     // Split the tall lights with a transom and return the buttress caps in steps.
     block(x+k*2.23,2.94,2.83,.113,.045,.21,stone);
     block(x,4.22,1.17,.14,.02,.99,cream);
     block(x,4.36,.94,.18,.02,.79,stone);
     block(x+k*2.23,6.12,.61,.71,0,.17,stone)
    }
    block(m+k*3.28,-2.2,2.88,5.44,-.02,.12,stone);
    face(m+k*2.78,.05,1.58,3.01,.11,19);
    block(m+k*1.88,0,.22,3.35,0,.43,stone);
    block(m+k*4.7,-1,.57,11.25,0,.66,stone);
    block(m+k*5.23,2.1,.39,.88,.92,.38,bronze);
    block(m+k*5.23,2.21,.42,.62,.94,.39,light);
    // Bronze lantern frames and side door kick plates.
    for(let t of [-1,1]){
     block(m+k*5.23+t*.202,2.2,.032,.65,1.325,.05,bronze);
     block(m+k*5.23,2.5+t*.342,.51,.073,.89,.51,bronze)
    }
    block(m+k*2.78,.05,1.51,.24,.12,.043,bronze);
    block(m+k*2.29,.89,.066,.64,.12,.115,cream)
   }
   face(m,3.21,9.41,H-3.21,0,15,white,2.4,3);
   f.lancet(m,3.48,8.19,10.17,.09,21,.49);
   for(let j=-5;j<=5;j++){
    let v=4.49+5.65*Math.sqrt(1-Math.abs(j)*.17)*(1-.026*Math.abs(j));
    block(m+j*.693,3.33,j%2?.25:.065,v,.22,.21,j%2?stone:bronze)
   }
   for(let h of [3.18,3.39])block(m,h,9.34,.21,0,.69,stone);
   for(let j=-20;j<=20;j++){
    const x=m+j*1.1;
    block(x,14.8,.12,1.29,0,.24,stone);
    block(x,14.37,.32,.24,0,.43,ash)
   }
  }
  band(H-.23,.23,.4,stone);band(H-1.77,.23,.38,stone);
  if(i!==13)band(-.27,.34,.38,stone)
 }
 for(let i=0;i<12;i++)B(0,-1.7-(i+.5)*.367,-2.56,13.84,.368,1.6-.083*i,stone);
 B(0,-.85,-2.63,13.84,1.702,1.67,stone);
 for(let k of [-1,1]){
  for(let u of [2.01,6.88]){
   for(let i=0;i<=4;i++)B(u*k,-1.34-1.19*i,-.96-i*.249,.08,.08,1.07,bronze);
   for(let j of [-1,1])quad(P(k*u+.04*j,-1.34,.11),P(k*u+.04*j,-6.1,-.886),P(k*u+.04*j,-6.1,-.99),P(k*u+.04*j,-1.34,.006),13,bronze)
  }
 }
 // Enter through bronze grillwork and climb a short flight to the teaching hall.
 const marble=[.872,.845,.79],iron=[.154,.144,.137],gold=[.853,.635,.26],walnut=[.41,.215,.108];
 B(0,10.26,-.36,43.96,13.52,.36,[.76,.735,.69]);
 B(0,.671,-1.2,6,1.343,.24,marble);
 for(let i=0;i<6;i++){
  const d=1.52+i*.36,y=-.96+.16*i;
  B(0,d,-1.21,6,.36,1.21+y,i%2?marble:cream);
  B(0,d-.153,y,.72*7,.043,.008,bronze)
 }
 for(const k of [-1,1]){
  B(k*12.49,1.75,-.36,18.98,3.5,.36,[.76,.735,.69]);
  B(k*2.94,1.78,-1,.155,3.56,5.56,stone);
  blocks.push([k*2.94,1.78,.155,3.56]);
  B(k*2.16,1.13,-.96,1.51,.111,5.47,iron);
  B(k*2.16,1.13,-.86,1.37,.139,5.22,walnut);
  blocks.push([k*2.16,1.13,1.51,.14]);
  for(let j=0;j<8;j++)B(k*(1.48+.19*j),1.13,-.86,.036,.184,5.22,iron);
  for(const h of [-.64,.54,1.36,2.32,3.72])B(2.16*k,1.13,h,1.55,.197,.075,iron);
  for(let j=0;j<7;j++){
   const x=(.113+.198*j)*k,h=2.16-.45*(j/6)**2;
   B(x,1.13,h,.049,.099,4.55-h,iron);B(x,1.13,h,.211,.15,.095,bronze)
  }
  B(1.415*k,1.13,-.96,.135,.2,5.5,iron);
  B(1.415*k,1.13,1.27,.166,.23,.118,gold);
  // Central sightline remains clear up the stairs.
  B(2.27*k,3.51,.01,1.46,.22,4.53,stone);
  blocks.push([2.27*k,3.51,1.46,.22]);
  for(const j of [0,1,2,3,4,5])B(k*2.8,1.46+j*.36,-.96+j*.16,.057,.061,.95,bronze);
  for(const side of [-1,1]){
   const x=k*2.8+.032*side;
   quad(P(x,1.32,-.056),P(x,3.5,.908),P(x,3.5,.993),P(x,1.32,.029),13,walnut)
  }
 }
 B(0,1.13,2.48,5.8,.148,.103,iron);
 B(0,3.51,3.36,3.25,.22,1.18,stone);
 // Bronze and warm glass pendant above the marble flight.
 B(0,2.39,3.19,.046,.046,1.36,iron);
 B(0,2.39,3.11,.47,.47,.11,bronze);
 for(let i=0;i<8;i++){
  const x=.62*Math.cos(i*Math.PI/4),d=2.39+.62*Math.sin(i*Math.PI/4);
  B(x,d,2.995,.196,.196,.114,bronze);B(x,d,3.108,.143,.143,.326,light);
  B(x,d,3.433,.167,.167,.046,bronze)
 }
 for(let i=0;i<4;i++)cube(...P(0,2.39,3.026),1.22,.048,.067,13,bronze,a+i*Math.PI/4);
 // SCL 110 is on the left after turning right at the top of the steps.
 B(8,6.793,.001,3.34,.215,3.44,walnut);
 for(const k of [-1,1]){
  const x=8+k*.675;
  B(x,6.663,.03,1.291,.107,2.77,oak);
  B(x,6.59,1.35,.837,.063,1.121,bronze);B(x,6.549,1.41,.73,.03,1.004,[.343,.378,.356]);
  B(x,6.587,.18,1.075,.064,.622,walnut);B(x,6.534,.218,.974,.052,.51,oak);
  B(x,6.546,.917,1.144,.122,.09,gold);
  B(8+k*1.504,6.677,0,.203,.267,3.32,bronze)
 }
 B(8,6.577,2.925,1.39,.11,.441,iron);
 for(let j=0;j<2;j++)B(7.657+.264*j,6.507,2.987,.048,.05,.31,gold);
 for(const k of [-1,1]){
  B(8.27+k*.105,6.507,2.987,.048,.05,.31,gold);B(8.27,6.507,3.122+k*.135,.207,.05,.043,gold)
 }
 B(0,8.51,4.55,43.96,17.02,.16,cream);
 B(0,16.98,0,43.97,.19,4.6,cream);
 for(let k of [-1,1]){
  B(21.91*k,8.5,0,.17,17,4.6,cream);
  B(11.84*k,.11,-1,20.07,.18,5.6,cream);
  for(let j=0;j<4;j++)quad(P((6.1+j*4.5)*k,.224,.73),P((8.75+j*4.5)*k,.224,.73),P((8.75+j*4.5)*k,.224,4.11),P((6.1+j*4.5)*k,.224,4.11),21,[2.2,2.15,2.1]);
  for(let j=0;j<3;j++){
   const u=(5.4+6*j)*k;
   blocks.push([u,2.22,3.9,.88]);
   B(u,2.22,0,3.9,.88,.96,oak);B(u,2.22,.96,4,.96,.08,oak);
   for(let z=-3;z<=3;z++){
    B(u+z*.54,2.68,.12,.49,.04,.73,metal);
    B(u+z*.54,2.72,.39,.08,.05,.17,cream);
    for(let h of [.22,.27,.7,.75])B(u+z*.54,2.71,h,.27,.03,.02,charcoal)
   }
  }
 }
 for(let j=-5;j<=5;j++){
  const x=j*4;
  for(let d of [2.5,6.5,10.5,14.5]){
   B(x,d,4.26,4,.18,.29,cream);B(x-1.95,d,4.26,.17,4,.29,cream)
  }
  for(let i=0;i<20;i++){
   const Q=(n,r)=>P(x+r*Math.cos(n*PI/10),4.5+r*Math.sin(n*PI/10),3.84);
   quad(Q(i,.71),Q(i+1,.71),Q(i+1,.59),Q(i,.59),13,light)
  }
  B(x,4.5,3.86,.04,.04,.69,metal);
  if(j!==0&&Math.abs(j)!==4){
   blocks.push([x,7,4,.14]);
   B(x,7,0,4,.14,.95,cream);B(x,7,3.05,4,.14,1.53,cream);
   for(let i=-2;i<=2;i++)B(x+i,7,.93,.058,.16,2.14,bronze);
   for(let y of [.93,3.01])B(x,7,y,4,.18,.077,bronze)
  }
  if(j%2===0)continue;
  for(let d of [10.2,14.32]){
   blocks.push([x,d,4.77,1.21]);
   B(x,d,0,4.72,1.17,.9,[.77,.8,.79]);B(x,d,.9,4.84,1.28,.085,charcoal);
   B(x,d,3.79,4.25,.27,.095,light);
   for(let k of [-1,1]){
    B(x+k*1.54,d,.97,.062,.06,.4,metal);B(x+k*1.54,d-.1,1.35,.06,.24,.045,metal);
    B(x+k*1.54,d-.27,.99,.57,.39,.02,ash);
    for(let i=0;i<6;i++)B(x+k*(.35+i*.12),d,.985,.079,.081,.16+.04*(i%3),[oak,metal,cream][i%3])
   }
  }
 }
 return true
}
