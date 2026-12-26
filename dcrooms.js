// York at the head of the plan. Dining wing faces the Upper Court.
// Yale Library image 15897 + NHBA 678. Internal divisions are interpretive.
let dcHall=null;
function dcEdge(a,b){
 const [u,v]=dcLocal(...a),[U,V]=dcLocal(...b);
 return Math.abs(v-22)<1&&Math.abs(V-22)<1&&u-U>60
}
function dcRoomLocal(x,z){
 if(!dcHall||Math.abs(x-dcHall.x)>53||Math.abs(z-dcHall.z)>53)return null;
 const {x:X,z:Z,c,s}=dcHall;
 return [(x-X)*c+(z-Z)*s,(x-X)*s-(z-Z)*c]
}
function dcRoomPass(x,z,view=false){
 const p=dcRoomLocal(x,z);if(!p)return 0;
 const [u,d]=p;
 if(u<1||u>49||d<-.25||d>8.85)return 0;
 if(d<.46)return dcHall.doors.some(i=>Math.abs(i-u)<1.26)?1:d<0?0:-1;
 if(u<1.53||u>48.39||d>8.23)return -1;
 if((Math.abs(u-9)<.44||Math.abs(u-38)<.44)&&Math.abs(d-4.4)>1.46)return -1;
 return !view&&dcHall.obstacles.some(([a,b,w,l])=>Math.abs(u-a)<w&&Math.abs(d-b)<l)?-1:1
}
function dcRoomFront(a,b,top,base){
 const [x,z]=a,L=dist(a,b),c=(b[0]-x)/L,s=(b[1]-z)/L;
 const at=(u,d)=>[x+c*u+s*d,z+s*u-c*d],doors=[5,43];
 const level=Math.max(...doors.map(i=>ground(...at(i,0))))+.17;
 const f=landmarkFace(a,b,level),obstacles=[];
 dcHall={x,z,c,s,level,at,doors,obstacles};
 const cream=[.97,.91,.78],oak=[.42,.22,.126],walnut=[.247,.125,.073],gold=[.91,.65,.29],navy=[.074,.149,.211],glow=[2.25,1.89,1.19],red=[.55,.146,.109];
 const B=(u,d,h,w,l,v,col,t=13)=>{
  f.block(u,h,w,v,-d-l/2,l,col,t);
  f.face(u,h,w,v,-d-l/2,t,shade(col,.88),w/4,v/4)
 };
 const low=Math.min(base-level,-2);
 f.face(L/2,low,L,-low,0,15,white,L/4,1);
 f.face(L/2,7.55,L,top-level-7.55,0,26,white,17,1);
 for(const [left,right] of [[0,3.6],[6.4,41.6],[44.4,L]]){
  f.face((left+right)/2,0,right-left,7.55,0,17,white,(right-left)/4,2);
  const n=Math.round((right-left)/3.95);
  for(let i=0;i<n;i++){
   const u=left+(i+.5)*(right-left)/n;
   for(const sign of [-1,1]){
    B(u,sign*.07,1.48,1.93,.09,4.64,cream);
    B(u,sign*.14,1.62,1.68,.08,4.35,sign>0?[.74,.86,.93]:navy);
    for(let k=-1;k<=1;k++)B(u+.42*k,sign*.2,1.62,.05,.055,4.35,cream);
    for(let k=1;k<=6;k++)B(u,sign*.2,1.62+k*.62,1.7,.06,k===3?.13:.056,cream);
    B(u,sign*.14,1.35,2.24,.4,.16,cream)
   }
  }
 }
 for(const u of doors){
  f.face(u,3.25,2.8,4.3,0,17,white,.7,1);
  for(const side of [-1,1]){
   B(u+side*1.57,0,0,.34,.66,3.49,cream);
   B(u+side*1.96,-.36,1.95,.28,.29,.56,glow);
   B(u+side*1.96,-.36,2.51,.36,.35,.11,navy)
  }
  B(u,-.4,3.28,3.93,1.65,.29,cream);B(u,-.14,3.57,3.43,.47,.58,navy);
  B(u,-.39,3.76,.22,.05,.23,gold);B(u,-.9,-.14,3.34,1.85,.14,cream)
 }
 // The rooms end inside the front wall. A molding marks the floor above on the outside.
 B(25,4.44,-.2,48,8.72,.2,oak);B(25,4.44,7.15,48,8.72,.2,cream);
 f.block(L/2,7.13,L,.24,.01,.08,cream);
 B(25,8.71,0,48,.24,7.15,cream);
 for(const u of [1.1,48.9])B(u,4.44,0,.22,8.72,7.15,cream);
 for(const u of [9,38]){
  for(const [d,l] of [[1.34,2.52],[7.5,2.6]])B(u,d,0,.33,l,7.15,oak);
  B(u,4.4,3.63,.34,3.6,3.52,oak);
  for(const d of [2.61,6.19])B(u,d,0,.56,.26,3.84,walnut)
 }
 for(let u=2;u<49;u+=2){
  B(u,8.53,0,2,.16,1.58,walnut);B(u,8.39,.2,1.8,.15,1.16,oak);
  B(u,8.41,1.58,2,.36,.12,gold);
  if(u%4)continue;
  B(u,4.4,6.65,.32,8.75,.5,walnut);
  B(u,8.45,1.7,.28,.23,5.1,cream);
  B(u,8.35,6.13,.45,.52,.55,oak)
 }
 for(let u=12;u<38;u+=6){
  B(u,4.4,4.38,.063,.063,2.37,walnut);
  for(let k=0;k<8;k++){
   const t=k*Math.PI/4,X=u+.7*Math.cos(t),Z=4.4+.7*Math.sin(t);
   B(X,Z,4.24,.34,.34,.14,gold);B(X,Z,4.38,.14,.14,.32,glow)
  }
  B(u,4.4,4.27,1.4,.1,.09,gold);B(u,4.4,4.27,.1,1.4,.09,gold);
  for(const d of [2.29,6.52]){
   if(u===12&&d===2.29)continue;
   obstacles.push([u,d,2.79,1.23]);
   B(u,d,.77,4.96,1.05,.11,oak);
   for(const j of [-1,1]){
    B(u+j*2,d,0,.16,.88,.77,walnut);
    B(u,d+j*.88,.43,4.69,.39,.095,walnut);
    for(const i of [-2,2])B(u+i,d+j*.88,0,.12,.37,.45,oak);
    for(let i=-2;i<=2;i++)B(u+i,d+.31*j,.88,.29,.29,.028,cream)
   }
  }
 }
 for(const u of [5,43]){
  B(u,4.4,.01,6,5.6,.021,gold);B(u,4.4,.033,5.82,5.42,.02,red);
  for(const side of [-1,1]){
   const X=u+side*2.25,D=side===1?6.45:2.32;
   B(X,D,.06,1,2,.44,navy);B(X+side*.42,D,.49,.25,2,.68,navy);
   obstacles.push([X,D,.81,1.24])
  }
  for(let j=0;j<6;j++){
   B(u,8.18,.41+j*.53,5,.64,.08,walnut);
   for(let k=0;k<19;k++)B(u-2.25+.25*k,8.17,.49+j*.53,.21,.42,.31+(k+j)%4*.04,[navy,red,oak,gold][(j*3+k)%4])
  }
  obstacles.push([u,8.24,2.8,.71])
 }
}
