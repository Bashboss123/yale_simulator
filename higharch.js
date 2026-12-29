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
 const stone=[1.12,1.02,.87],trim=[.86,.755,.60],lead=[.16,.18,.18],silver=[.79,.8,.75];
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
  // Nine round arches on slender columns, each with a narrow light, as in the photographs.
  for(let j=-4;j<=4;j++){
   const u=1.135+j*1.93,k=v+sign*.02,out=v+sign*.2,mid=9.92,curve=(i,r,w)=>pt(u+r*Math.cos(i*Math.PI/10),mid+r*Math.sin(i*Math.PI/10),w);
   quad(pt(u-.66,8.45,k),pt(u+.66,8.45,k),pt(u+.66,mid,k),pt(u-.66,mid,k),13,shade(stone,.86));
   for(let i=0;i<10;i++){
    quad(curve(i,0,k),curve(i,.66,k),curve(i+1,.66,k),curve(i+1,0,k),13,shade(stone,.84));
    quad(curve(i,.66,out),curve(i+1,.66,out),curve(i+1,.9,out),curve(i,.9,out),13,shade(trim,1.06+.04*(i%2)));
    quad(curve(i,.66,k),curve(i+1,.66,k),curve(i+1,.66,out),curve(i,.66,out),13,shade(trim,.8));
    quad(curve(i,.9,k),curve(i+1,.9,k),curve(i+1,.9,out),curve(i,.9,out),13,shade(trim,.95))
   }
   quad(pt(u-.19,8.85,v+sign*.05),pt(u+.19,8.85,v+sign*.05),pt(u+.19,10.2,v+sign*.05),pt(u-.19,10.2,v+sign*.05),13,[.08,.1,.12]);
   for(const h of [9.15,9.5,9.85])box(u,h,v+sign*.055,.38,.03,.02,13,silver);
  }
  for(let j=0;j<=9;j++){const u=1.135+(j-4.5)*1.93;box(u,8.45,v+sign*.1,.2,1.38,.22,13,shade(trim,1.06));box(u,9.8,v+sign*.1,.34,.16,.3,13,trim);box(u,8.3,v+sign*.1,.32,.2,.3,13,trim)}
  for(let j=0;j<30;j++){const u=-7.6+j*.605;box(u,15.3,v+sign*.2,.26,.24,.3,13,shade(trim,.8))}
  // Three framed panels, with the clock in the middle one.
  for(const [a,w] of [[-4.75,4.3],[1.135,5.6],[7.02,4.3]]){for(const s of [-1,1])box(a+s*w/2,12,v,.3,3.2,.22,13,trim);for(const h of [11.95,15])box(a,h,v,w,.22,.22,13,trim);quad(pt(a-w/2+.2,12.2,v+sign*.05),pt(a+w/2-.2,12.2,v+sign*.05),pt(a+w/2-.2,15,v+sign*.05),pt(a-w/2+.2,15,v+sign*.05),107,shade(stone,1.12),(w-.4)/2.4,1.2)}
  // Swallow-tailed battlements.
  for(let j=0;j<9;j++){
   const u=-7.1+j*2.06,h=16.05,w=.66,a=v-sign*.42;
   box(u,h,v-sign*.21,w*2,.75,.42,13,shade(stone,.8));
   for(const s of [-1,1]){
    const tip=pt(u+s*w,h+1.42,v),foot=pt(u+s*w,h+.75,v),dip=pt(u,h+.75,v),tipB=pt(u+s*w,h+1.42,a),footB=pt(u+s*w,h+.75,a),dipB=pt(u,h+.75,a);
    quad(dip,foot,tip,tip,13,shade(stone,.8));quad(dipB,footB,tipB,tipB,13,shade(stone,.62));quad(foot,footB,tipB,tip,13,shade(stone,.7));quad(dip,tip,tipB,dipB,13,shade(trim,1.05))
   }
  }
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
