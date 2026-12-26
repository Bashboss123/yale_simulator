// William L. Harkness Hall. The recess between the two south pavilions
// follows vertices 2–3. The return at 5 faces Sterling across the lawn.
// Reference: bridgeandtunnelclub.com/.../yale/20harknesshall.jpg
function wlhBuilding(o){
 if(o.name!=='William L. Harkness Hall'||o.p.length!==16)return false;
 const p=o.p,{pad:y,base}=buildingPad(p),eave=14.55;
 const sill=[.49,.445,.37],trim=[.77,.722,.615],dark=[.20,.198,.175];
 group(...center(p));
 for(let i=0;i<p.length;i++){
  const f=landmarkFace(p[(i+1)%p.length],p[i],y),{len:L,block:B,face:F,band}=f;
  const pavilion=i===0||i===4,main=i===2||i===5;
  const h=pavilion?19.3:eave;
  F(L/2,base-y,L,h+y-base,0,15,[1.07,1.04,.99],L/4,h/4);
  band(.16,.52,.21,sill);band(h-.46,.4,.36,sill);band(h-.07,.16,.46,trim);
  if(L<3.2)continue;
  const n=i===2?7:i===5?10:pavilion?3:Math.max(1,Math.round(L/4.2)),w=(L-.62)/n;
  for(let j=0;j<=n;j++){
   const x=.31+j*w;
   if(main||pavilion){
    B(x,.49,.6,h-1,-.03,.47,trim,15);
    B(x,.22,.72,5.87,0,.56,white,15);
    B(x,6.09,.78,.22,.02,.63,sill);
    B(x,12.63,.76,.22,0,.54,trim);
    B(x,13.24,.34,.31,.4,.32,dark)
   }
   if(j===n)break;
   const a=x+w/2;
   const door=(pavilion&&j===1)||(i===5&&j===4)||(i===6&&j===1);
   if(door){
    const v=ground(...[f.pt(a,0)[0],f.pt(a,0)[2]])-y;
    f.lancet(a,v,2.83,4.95,.08,19,.29);
    for(let k=0;k<3;k++){
     const r=1.42+.14*k;
     archivolt(f,a,v+3.02,r,1.94+k*.12,.34+.11*k,.135);
     for(let s of [-1,1])B(a+s*(r+.06),v,.14,3.04,.14,.2+.11*k,k===1?sill:trim)
    }
    B(a,v+5.42,4.12,.2,0,.76,trim);
    for(let s of [-1,1])bronzeSconce(f,a+s*1.97,v+2.61,.38);
    B(a,v+1.04,2.4,.05,.166,.056,dark);
    B(a,v, .065,3.97,.16,.06,dark)
   }
   for(const row of [0,1]){
    if(door&&!row)continue;
    const bottom=row?7.97:1.13,bw=Math.min(w*.61,2.56),bh=row?3.85:4.12;
    B(a,bottom-.19,bw+.38,.19,.01,.34,sill);
    F(a,bottom,bw+.22,bh+.08,.052,13,dark);
    F(a,bottom,bw,bh,.068,44,[.82,.82,.78],1,1);
    for(let k=0;k<4;k++)B(a+bw*(k/3-.5),bottom,.115,bh,.08,.15,trim);
    B(a,bottom+bh*.6,bw,.108,.08,.14,trim);
    if(row)for(let k=-1;k<=1;k++)archivolt(f,a+k*bw/3,bottom+bh-.52,bw/6-.05,.5,.229,.077);
    B(a,bottom+bh+.05,bw+.36,.17,0,.29,trim);
    if(main)for(let k=-1;k<=1;k++)B(a+k*bw/3,5.6,.09,2.17,.013,.064,sill)
   }
   if(pavilion){
    F(a,15.01,1.56,3.14,.12,44);
    for(let k=-1;k<=1;k++)B(a+k*.78,14.96,.14,3.26,.13,.21,trim);
    B(a,18.24,1.93,.16,0,.31,trim);
    B(x,19.25,1.88,.67,-.34,.72,white,15)
   }
  }
  if(pavilion){
   B(L/2,eave,L,4.75,-6.1,6.09,white,15);
   F(L/2,eave,L,4.75,-6.11,15,white,L/4,1.2)
  }
  if(main){
   const depth=i===2?12.5:11.1;
   for(const [d,col] of [[0,[.31,.326,.34]],[-depth,[.226,.24,.26]]]){
    const Q=(x,z,t)=>f.pt(x,t,z);
    quad(Q(0,d,eave),Q(L,d,eave),Q(L,-depth/2,19.1),Q(0,-depth/2,19.1),13,col)
   }
   for(const end of [0,L]){
    const peak=f.pt(end,19.1,-depth/2);
    quad(f.pt(end,eave,0),f.pt(end,eave,-depth),peak,peak,15,.89,3,1.3)
   }
   B(L/2,19,L,.22,-depth/2-.14,.28,dark);
   for(let k=0;k<n;k++)B(.31+w*(k+.5),14.69,1.8,.36,-.73,.57,sill);
   for(let x of [L*.27,L*.73]){
    B(x,17.39,1.24,4.21,-depth*.5-1.1,2.2,white,15);
    F(x,17.39,1.24,4.21,-depth*.5-1.1,15,white,.31,1.05);
    B(x,21.57,1.42,.25,-depth*.5-1.19,2.38,dark)
   }
  }
 }
 roof([p],y+eave,13,[.254,.262,.26]);
 return true
}
// One atlas layer for clear, small rectangular leaded panes.
function leadedGlass(){
 const a=new Uint8Array(512*512*4);
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const i=4*(512*y+x),k=Math.floor(x*12/512),j=y>>5;
  const c=12*Math.sin(k*53+j*9)+19*(1-y/512);
  const bar=x*12%512<33||y%32<2;
  a[i]=bar?30:47+c;a[i+1]=bar?33:62+c;a[i+2]=bar?35:69+c;a[i+3]=bar?255:198
 }
 return a
}
function sterlingInscription(){
 const c=canvas(512).getContext('2d');
 c.fillStyle='#0f2f5f';c.fillRect(0,0,512,512);c.scale(1,1.9);c.fillStyle='#ffffff';
 c.font='600 34px Georgia,serif';c.fillText('Yale',34,52);
 c.font='600 58px Georgia,serif';c.fillText('Sterling',34,122);c.fillText('Memorial Library',34,182,450);
 c.fillStyle='#c9d6ea';c.font='27px Georgia,serif';c.fillText('120 High Street',34,234);
 return c.getImageData(0,0,512,512).data
}
function sterlingWallAt(x,z){
 const q=smlXY(x,z);if(q&&highWalkBlocks(q))return true;if(q&&Math.abs(q[1]-smlFence)<.42&&Math.abs(q[0])>14.7&&Math.abs(q[0])<43.9)return true;
 if(!naveFrame||Math.abs(x-naveFrame.X)>24||Math.abs(z-naveFrame.Z)>24)return false;
 const f=stairCells.get(stairKey(x,z))?.find(s=>s.id===802073122);
 if(!f)return false;
 const a=x-f.a[0],b=z-f.a[1],u=a*f.dx+b*f.dz,r=Math.abs(b*f.dx-a*f.dz);
 return (u>-.48&&u<f.length+.48&&Math.abs(r-f.w/2-.29)<.46)||
   (Math.abs(u+.18)<.31&&r>f.w/2&&r<f.w/2+7.17)
}
function sterlingTerrace(f){
 const {length:L,w,low,rise,dx,dz,at}=f,angle=Math.atan2(dz,dx);
 const y=d=>low+rise*d/L;
 for(const s of [-1,1]){
  const edge=s*(w/2+.29);
  for(let j=0;j<6;j++){
   const u=L*(j+.5)/6,[x,z]=at(u,edge);
   cube(x,y(u)-.57,z,L/6+.012,.59,1.26,107,smlWallStone[1],angle);
   cube(x,y(u)+.68,z,L/6+.026,.72,.123,13,sand,angle)
  }
  for(let u of [0,L]){
   const [x,z]=at(u,edge);
   cube(x,y(u)-.64,z,.93,.93,1.6,107,smlWallStone[1],angle);
   cube(x,y(u)+.955,z,1.12,1.12,.152,13,chalk,angle);
   cube(x,y(u)+1.106,z,.89,.89,.082,13,sand,angle)
  }
  const [x,z]=at(-.18,edge+s*3.58);
  cube(x,low-.42,z,.48,6.6,1.14,107,smlWallStone[1],angle);
  cube(x,low+.71,z,.61,6.64,.14,13,chalk,angle);
  const lamp=landmarkFace(at(-.35,edge+s*3.58-.5),at(-.35,edge+s*3.58+.5),low);
  lamp.block(.5,-.25,.138,3.65,0,.16,charcoal);
  lamp.block(.5,0,.33,.66,-.09,.34,charcoal);
  bronzeSconce(lamp,.5,3.42,-.51)
 }
}
