// Each range stays in its original VBO so street furniture can still be
// updated in place. A range is rejected only if every corner is outside.
function campusRanges(a){
 const spans=[];
 for(let i=0;i<a.length;){
  const from=i,end=Math.min(a.length,i+27*768);
  let l=Infinity,b=l,n=l,r=-l,t=r,f=r;
  for(;i<end;i+=9){
   let x=a[i],y=a[i+1],z=a[i+2];
   if(x<l)l=x;if(x>r)r=x;if(y<b)b=y;if(y>t)t=y;if(z<n)n=z;if(z>f)f=z
  }
  spans.push({start:from/9,end:end/9,l,b,n,r,t,f})
 }
 return spans
}
function campusPlanes(){
 const planes=[];
 for(const axis of [side,up]){
  const w=axis===side?aspect*fov:fov;
  for(const sign of [1,-1]){
   const x=dir[0]*w+sign*axis[0],y=dir[1]*w+sign*axis[1],z=dir[2]*w+sign*axis[2];
   planes.push({x,y,z,d:x*cam[0]+y*cam[1]+z*cam[2]-1})
  }
 }
 return planes
}
function campusVisible(s,planes){
 for(let i=0;i<4;i++){
  const p=planes[i];
  if(p.x*(p.x>0?s.r:s.l)+p.y*(p.y>0?s.t:s.b)+p.z*(p.z>0?s.f:s.n)<p.d)return false
 }
 return true
}
function drawCampusRanges(m,planes){
 let first=-1,end=0,bound=false;
 function flush(){
  if(!bound){gl.bindVertexArray(m.vao);bound=true}
  gl.drawArrays(gl.TRIANGLES,first,end-first);
  frameMetrics.calls++;frameMetrics.triangles+=(end-first)/3;drawn+=end-first;first=-1
 }
 for(const s of m.spans){
  if(campusVisible(s,planes)){if(first<0)first=s.start;end=s.end}
  else if(first>=0)flush()
 }
 if(first>=0)flush()
}
