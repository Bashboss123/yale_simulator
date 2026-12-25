// High Street Bridge, Swartwout to Street Hall. Road and span from the
// two OSM geometries, proportions estimated. Clocks and three-panel facade:
// Yale University Art Gallery magazine, Fall 2021, pp. 12–13.
const highAngle=.48, highC=Math.cos(highAngle), highS=Math.sin(highAngle);
const highOrigin=campusXY(-51.5-1.3*highC,130.4-1.3*highS);
function highArchPass(x,z){
 const dx=x-highOrigin[0],dz=z-highOrigin[1];
 if(Math.abs(dx)>13||Math.abs(dz)>13||!campusActive)return 0;
 const u=dx*highC+dz*highS,v=dz*highC-dx*highS;
 if(Math.abs(u)<5.76&&Math.abs(v)<5.48)return 1;
 if(Math.abs(v)<4.72&&u>-7.85&&u<10.12)return -1;
 return 0
}
function highArchBuilding(o){
 if(o.name!=='Yale University Art Gallery'||o.p.length!==5)return false;
 const [x,z]=highOrigin,y=ground(x,z),r=5.86,d=4.72;
 group(x,z);
 const stone=[.96,.82,.67],trim=[.74,.61,.46],lead=[.16,.18,.18],silver=[.79,.8,.75];
 const pt=(u,h,v)=>[x+u*highC-v*highS,y+h,z+u*highS+v*highC];
 const box=(u,b,v,w,h,l,t=15,c=stone)=>{
  const [a,k,j]=pt(u,b,v);cube(a,k,j,w,l,h,t,c,highAngle)
 };
 // Two unequal shoulders keep the vault centred on the driveable lanes.
 for(const edge of [-7.85,10.12]){
  const w=Math.abs(edge)-r,m=edge-Math.sign(edge)*w/2;
  box(m,-1,0,w,8.67,d*2);
  for(const b of [0,2.56,2.78])box(m,b,0,w+.16,.16,d*2+.18,13,trim)
 }
 box(1.135,7.67,0,17.97,8.3,2*d);
 for(const b of [7.62,8,11.3,11.6,15.5,15.86])
  box(1.135,b,0,18.03,.19,2*d+.53,13,trim);
 const arch=(i,v,off=0)=>pt((r+off)*Math.cos(i*Math.PI/29),2.94+(3.93+off)*Math.sin(i*Math.PI/29),v);
 for(let i=0;i<29;i++){
  quad(arch(i,-d),arch(i+1,-d),arch(i+1,d),arch(i,d),15,shade(stone,.68),.2,2.5);
  for(const sign of [-1,1]){
   const v=sign*d,a=arch(i,v),b=arch(i+1,v);
   quad(a,b,[b[0],y+7.67,b[2]],[a[0],y+7.67,a[2]],15,stone,.17,1);
   const k=v+sign*.09;
   quad(arch(i,k),arch(i+1,k),arch(i+1,k,.62),arch(i,k,.62),13,shade(trim,.88+.065*(i%4)));
   quad(arch(i,k),arch(i+1,k),b,a,13,ash)
  }
 }
 for(const sign of [-1,1]){
  const v=d*sign;
  for(let j=-3;j<=3;j++){
   const u=1.135+j*2.12;
   box(u,8.19,v,1.84,3.05,.19,13,trim);
   quad(pt(u-.75,8.37,v*1.025),pt(u+.75,8.37,v*1.025),pt(u+.75,11.08,v*1.025),pt(u-.75,11.08,v*1.025),21);
   box(u,8.33,v*1.03,.09,2.79,.12,13,lead);
   box(u,10.18,v*1.03,1.56,.09,.12,13,lead)
  }
  for(const j of [-3,-1,1,3])box(1.135+j*2.66,11.8,v,.26,3.7,.36,13,trim);
  // Monel dial. Reverse local horizontal on the northern face.
  const polar=(a,l,k)=>pt(1.135+sign*l*Math.sin(a),13.65+l*Math.cos(a),v+sign*k);
  const arc=(a,b,l,h,k,c)=>quad(polar(a,l,k),polar(a,h,k),polar(b,h,k),polar(b,l,k),13,c);
  for(let i=0;i<48;i++){
   const a=i*Math.PI/24,b=(i+1)*Math.PI/24;
   arc(a,b,0,1.3,.16,lead);arc(a,b,1.19,1.25,.18,silver);
   if(i%4===0)arc(a-.038,a+.038,.86,1.12,.2,silver)
  }

 }
 return true
}
