// The surfaces that people are made of. Every corner carries its own normal, so a sleeve or a
// cheek is round however few polygons it has, and its place on the garment, from which the
// shader draws folds, weave and strands of hair (see personSurface in gl.js).
const hairFinish=117.1,clothFinish=117.2,skinFinish=117.35;
const woven=id=>id>117.05&&id<117.45;
let bodyP=new Float64Array(6144),bodyW=new Float32Array(9216),bodyU=new Float64Array(2048),bodyV=new Float64Array(256),bodyC=new Float64Array(256);
let bodyOut=new Float32Array(9*4096);
function bodyCorner(O,t,W,a){O[t]=W[a];O[t+1]=W[a+1];O[t+2]=W[a+2];O[t+3]=W[a+3];O[t+4]=W[a+4];O[t+5]=W[a+5];O[t+6]=W[a+6];O[t+7]=W[a+7];O[t+8]=W[a+8]}
// Rings of n points are written to bodyP by the caller, m of them. Colors and the distance
// along the limb go by ring. The skin closes around the ring.
function bodySkin(m,n,id,tipA=false,tipB=false){
 const P=bodyP,w=n*3,near=woven(id),e=n+1,size=m*e*9;
 if(bodyW.length<size)bodyW=new Float32Array(size*2);
 const W=bodyW;
 // Every corner once: place, color, place on the garment, finish and normal.
 for(let k=0,q=0;k<m;k++){
  const here=k*w,up=k<m-1?here+w:here,down=k?here-w:here,color=bodyC[k],v=near?Math.floor(clamp(bodyV[k]*512+1024,0,4095)):1;
  for(let i=0;i<n;i++,q+=9){
   const o=here+i*3,a=i<n-1?o+3:here,b=i?o-3:here+w-3,c=up+i*3,d=down+i*3;
   const tx=P[a]-P[b],ty=P[a+1]-P[b+1],tz=P[a+2]-P[b+2],vx=P[c]-P[d],vy=P[c+1]-P[d+1],vz=P[c+2]-P[d+2];
   let x=ty*vz-tz*vy,y=tz*vx-tx*vz,z=tx*vy-ty*vx,l=Math.sqrt(x*x+y*y+z*z);
   if(l<1e-8){
    // The tip of a closed end looks along the limb.
    const r=k?here-w:here+w;let X=0,Y=0,Z=0;for(let j=0;j<n;j++){X+=P[r+j*3];Y+=P[r+j*3+1];Z+=P[r+j*3+2]}
    x=P[o]-X/n;y=P[o+1]-Y/n;z=P[o+2]-Z/n;l=Math.sqrt(x*x+y*y+z*z);if(l<1e-8){y=1;l=1}
   }
   W[q]=P[o];W[q+1]=P[o+1];W[q+2]=P[o+2];W[q+3]=color;W[q+4]=near?Math.floor(bodyU[i])*4096+v:1;W[q+5]=id;W[q+6]=x/l;W[q+7]=y/l;W[q+8]=z/l
  }
  // The seam: the first corner again, all the way around.
  const f=q-n*9;for(let j=0;j<9;j++)W[q+j]=W[f+j];if(near)W[q+4]=Math.floor(bodyU[n])*4096+v;q+=9
 }
 const typed=!!batch.data,room=(m-1)*n*54;
 if(typed)batch.reserve(room);else if(bodyOut.length<room)bodyOut=new Float32Array(room*2);
 const out=typed?batch.data:bodyOut;let t=typed?batch.length:0;
 const row=e*9;
 for(let k=1;k<m;k++){
  // Around a tip one triangle does.
  const low=(k-1)*row,high=k*row,first=k>1||!tipA,second=k<m-1||!tipB;
  for(let i=0;i<n;i++){
   const a=low+i*9,b=high+i*9;
   if(first){bodyCorner(out,t,W,a);bodyCorner(out,t+9,W,a+9);bodyCorner(out,t+18,W,b+9);t+=27}
   if(second){bodyCorner(out,t,W,b+9);bodyCorner(out,t+9,W,b);bodyCorner(out,t+18,W,a);t+=27}
  }
 }
 if(typed)batch.length=t;else for(let i=0;i<t;i++)batch.push(out[i])
}
// A smooth curve through a list of numbers per row, at row k and a fraction u of the way on.
function alongRows(rows,k,u,j,other=0){
 const at=i=>rows[clamp(i,0,rows.length-1)][j]??other,a=at(k-1),b=at(k),c=at(k+1),d=at(k+2);
 // Never overshoot between two rows: slopes are limited where the curve turns.
 const s=c-b,m=(b-a)*s>0?Math.sign(s)*Math.min(Math.abs(c-a)/2,2*Math.min(Math.abs(b-a),Math.abs(s))):0,n=(d-c)*s>0?Math.sign(s)*Math.min(Math.abs(d-b)/2,2*Math.min(Math.abs(d-c),Math.abs(s))):0;
 const q=u*u,r=q*u;return b+(3*q-2*r)*s+(r-2*q+u)*m+(r-q)*n
}
const ringTurns=[];
// Points around a ring. A squareness above 2 flattens the front, the back and the sides.
function ringTurn(n,square){
 const key=n*100+Math.round(square*10);let q=ringTurns[key];
 if(!q){
  const f=v=>Math.sign(v)*Math.pow(Math.abs(v),2/square);
  q=ringTurns[key]=Array.from({length:n},(_,i)=>{const a=2*PI*(i+.5)/n;return [f(Math.sin(a)),f(Math.cos(a))]})
 }
 return q
}
// A head, a hand or a shoe is drawn in its own axes. f moves a point from them to the person's
// own right, up and forward, and never bends, so four points tell all.
function bodyFrame(f){
 const o=f(0,0,0),r=f(1,0,0),h=f(0,1,0),d=f(0,0,1),m=new Float64Array(12);
 for(let j=0;j<3;j++){m[j*4]=r[j]-o[j];m[j*4+1]=h[j]-o[j];m[j*4+2]=d[j]-o[j];m[j*4+3]=o[j]}
 return m
}
// Moves the first count numbers of bodyP from the person's own axes to the campus.
function bodyPlace(st,count){
 const P=bodyP,m=st.frame,put=st.put;
 if(m)for(let o=0;o<count;o+=3){const r=P[o],h=P[o+1],f=P[o+2];put(P,o,m[0]*r+m[1]*h+m[2]*f+m[3],m[4]*r+m[5]*h+m[6]*f+m[7],m[8]*r+m[9]*h+m[10]*f+m[11])}
 else for(let o=0;o<count;o+=3)put(P,o,P[o],P[o+1],P[o+2])
}
const limbAt=new Float64Array(5*64),limbColor=[0,0,0];
// The rings of a limb around the points in limbAt.
function limbRing(o,p,n,turn,u1,u2,v0,v1,v2,k,ahead,X,Y,Z){
 const P=bodyP,A=limbAt,x=A[p]+X*ahead,y=A[p+1]+Y*ahead,z=A[p+2]+Z*ahead,w=A[p+3]*k,d=A[p+4]*k;
 for(let i=0;i<n;i++,o+=3){const t=turn[i],s=t[0]*w,c=t[1]*d;P[o]=x+v0*s;P[o+1]=y+u1*c+v1*s;P[o+2]=z+u2*c+v2*s}
 return o
}
// The tools that avatar.js, looks.js and faces.js draw with. st.put moves a point from the
// person's own right, up and forward to the campus, after st.frame if there is one.
function bodyTools(st,lod,tone,hairColor){
 const like=(c,q)=>{const s=q[0]+q[1]+q[2],t=c[0]+c[1]+c[2];if(s<.02||t<.02)return false;return Math.abs(c[0]/t-q[0]/s)<.012&&Math.abs(c[1]/t-q[1]/s)<.012};
 const finish=c=>st.plain?117:like(c,tone)?skinFinish:st.hair&&like(c,hairColor)?hairFinish:clothFinish;
 function loft(r,y,f,rings,col,n=14,square=2,smooth=true){
  n=lod===2?Math.min(n,5):lod?Math.min(n,7):st.fine?n:n>12?11:n>8?8:n;
  const turn=ringTurn(n,square),last=rings.length-1,span=Math.abs(rings[last][0]-rings[0][0]),sub=lod||!smooth||last<2||span<.1||!st.fine&&last>4?1:2,m=last*sub+3,id=finish(col),flat=packColor(col);
  if(bodyP.length<m*n*3)bodyP=new Float64Array(m*n*6);
  let round=0;for(const q of rings)round=Math.max(round,q[1],q[2]);
  for(let i=0;i<=n;i++)bodyU[i]=i/n*round*6.283*128;
  let o=0,row=0;
  const ring=(h,w,d,F,R,light)=>{
   const P=bodyP,x=r+R,z=f+F,v=y+h;
   for(let i=0;i<n;i++,o+=3){const t=turn[i];P[o]=x+w*t[0];P[o+1]=v;P[o+2]=z+d*t[1]}
   let c=flat;if(light!==1){for(let j=0;j<3;j++)limbColor[j]=col[j]*light;c=packColor(limbColor)}
   bodyV[row]=h;bodyC[row++]=c
  };
  const a=rings[0],b=rings[last];
  // Far away nobody sees the underside.
  const tipA=!lod&&a[1]>.004,tipB=b[1]>.004;
  if(tipA)ring(a[0],0,0,a[3]||0,a[4]||0,(a[5]??1)*.8);
  for(let k=0;k<=last;k++)for(let j=0;j<(k<last?sub:1);j++){
   if(!j){const q=rings[k];ring(q[0],q[1],q[2],q[3]||0,q[4]||0,q[5]??1);continue}
   const u=j/sub;ring(blend(rings[k][0],rings[k+1][0],u),alongRows(rings,k,u,1),alongRows(rings,k,u,2),alongRows(rings,k,u,3),alongRows(rings,k,u,4),blend(rings[k][5]??1,rings[k+1][5]??1,u))
  }
  if(tipB)ring(b[0],0,0,b[3]||0,b[4]||0,b[5]??1);
  bodyPlace(st,o);bodySkin(row,n,id,tipA||a[1]<1e-6,tipB||b[1]<1e-6)
 }
 // A limb along a curve through points [right, up, forward, radius, depth]. It bends at the
 // joints like a sleeve, and may be wider than deep.
 function limb(path,col,n=10,sub=4,ends=true){
  n=lod===2?4:lod?6:st.fine?n:Math.min(n,8);sub=lod||!st.fine?1:Math.min(sub,2);
  const last=path.length-1,id=finish(col),turn=ringTurn(n,2),c0=packColor(col),Q=limbAt;
  let o=0,row=0,gone=0;const N=last*sub+1;
  if(bodyP.length<(N+2)*n*3)bodyP=new Float64Array((N+2)*n*6);
  let R=0;for(const q of path)R=Math.max(R,q[3]);for(let i=0;i<=n;i++)bodyU[i]=i/n*R*6.283*128;
  for(let k=0;k<=last;k++){
   const A=path[k?k-1:0],B=path[k],C=path[k<last?k+1:last],D=path[k+1<last?k+2:last];
   for(let j=0;j<(k<last?sub:1);j++){
    const u=j/sub,q=(k*sub+j)*5;
    for(let g=0;g<5;g++){const b=B[g]??B[3];if(!j){Q[q+g]=b;continue}const a=A[g]??A[3],c=C[g]??C[3],d=D[g]??D[3];Q[q+g]=.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)}
   }
  }
  for(let k=0;k<N;k++){
   const p=k*5,a=k?p-5:p,b=k<N-1?p+5:p,X=Q[b]-Q[a],Y=Q[b+1]-Q[a+1],Z=Q[b+2]-Q[a+2],D=Math.sqrt(X*X+Y*Y+Z*Z)||1,K=Math.sqrt(Y*Y+Z*Z);
   const u1=K>1e-6?Z/K:0,u2=K>1e-6?-Y/K:1,v0=(Y*u2-Z*u1)/D,v1=-X*u2/D,v2=X*u1/D;
   if(k){const x=Q[p]-Q[p-5],y=Q[p+1]-Q[p-4],z=Q[p+2]-Q[p-3];gone+=Math.sqrt(x*x+y*y+z*z)}
   o=limbRing(o,p,n,turn,u1,u2,v0,v1,v2,1,0,0,0,0);bodyV[row]=gone;bodyC[row++]=c0;
   if(k===N-1&&ends&&!lod)for(const [far,k2] of [[.45,.72],[.75,0]]){o=limbRing(o,p,n,turn,u1,u2,v0,v1,v2,k2,Q[p+3]*far/D,X,Y,Z);bodyV[row]=gone;bodyC[row++]=c0}
  }
  bodyPlace(st,o);
  bodySkin(row,n,id,false,ends&&!lod)
 }
 const tube=(a,b,r,t,col,n=8)=>{
  n=lod===2?3:lod?4:Math.min(n,r<.012?4:st.fine?8:6);
  const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],D=Math.hypot(X,Y,Z)||1,K=Math.hypot(Y,Z),turn=ringTurn(n,2),c=packColor(col);
  const u1=K>1e-6?Z/K:0,u2=K>1e-6?-Y/K:1,v0=(Y*u2-Z*u1)/D,v1=-X*u2/D,v2=X*u1/D;let o=0,row=0;
  for(let i=0;i<=n;i++)bodyU[i]=i/n*Math.max(r,t)*6.283*128;
  const ring=(p,ahead,k,v)=>{const P=bodyP,x=p[0]+X/D*ahead,y=p[1]+Y/D*ahead,z=p[2]+Z/D*ahead;for(let i=0;i<n;i++,o+=3){const w=turn[i],s=w[0]*k,q=w[1]*k;P[o]=x+v0*s;P[o+1]=y+u1*q+v1*s;P[o+2]=z+u2*q+v2*s}bodyV[row]=v;bodyC[row++]=c};
  const capped=!lod&&(st.fine?t>.006:t>.012),tail=!lod&&r>.02;
  if(tail)ring(a,-r*.6,0,0);
  ring(a,0,r,0);ring(b,0,t,D);if(capped)ring(b,t*.6,0,D);
  bodyPlace(st,o);bodySkin(row,n,finish(col),tail,capped)
 };
 const ball=(r,y,f,w,h,d,c,n=8)=>{
  loft(r,y,f,lod?[[-h,w*.35,d*.35],[-h*.3,w*.96,d*.96],[h*.45,w*.9,d*.9],[h,w*.3,d*.3]]:!st.fine||w<.016?[[-h,0,0],[-h*.6,w*.8,d*.8],[h*.1,w,d],[h*.72,w*.69,d*.69],[h,0,0]]:[[-h,0,0],[-h*.78,w*.63,d*.63],[-h*.3,w*.96,d*.96],[h*.3,w*.96,d*.96],[h*.78,w*.63,d*.63],[h,0,0]],c,w<.012?5:st.fine?Math.max(n,w>.03?10:n):7,2,false)
 };
 return {loft,limb,tube,ball}
}
// A flat piece of cloth between four points, as a sheet that faces along its own normal.
function bodyPatch(a,b,c,d,n,col){
 const k=packColor(col),e=1024*4096+1024;
 for(const p of [a,b,c,c,d,a])batch.push(p[0],p[1],p[2],k,e,clothFinish,n[0],n[1],n[2])
}
