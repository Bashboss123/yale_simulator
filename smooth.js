// Rounded surfaces. These carry a normal at every corner, so light rolls across
// them and the polygons disappear. The color travels packed in one number.
const matte=117,gloss=118,clear=119,lens=119.3;
function packColor(c){
 if(c===-1)return -1;
 const f=v=>v<0?0:v>2?254:Math.round(v*127);
 return f(c[0])*65536+f(c[1])*256+f(c[2])
}
const rounded=id=>id>116.5&&id<119.5;
// Moving geometry is gathered in one typed buffer that is reused every frame.
const rawBatch=()=>batch.data||batch;
function tintBatch(start,tint){
 const v=rawBatch();
 for(let i=start;i<batch.length;i+=9){
  if(rounded(v[i+5])){
   const c=v[i+3],place=4*Math.floor(v[i+4]/4),k=(v[i+4]-place)/127;
   v[i+3]=packColor([Math.floor(c/65536)*k*tint[0],Math.floor(c%65536/256)*k*tint[1],c%256*k*tint[2]]);v[i+4]=place+1
  }else for(let k=0;k<3;k++)v[i+6+k]*=tint[k]
 }
}
function smoothVertex(p,n,k,color,id){batch.push(p[0],p[1],p[2],color,1,id,n[k],n[k+1],n[k+2])}
let smoothOut=new Float32Array(9*4096),smoothP=new Float64Array(3072),smoothN=new Float64Array(3072);
// Join rows of points into a skin. Closed rows wrap around, like the rings of a
// limb. Colors go by row, or by row and column. A material of 0 leaves a gap.
// Wear, when given, packs the light and the place on the body for each corner.
let smoothW=new Float64Array(1024);
function smoothRows(rows,color,id=matte,closed=true,wear=null){
 const m=rows.length,n=rows[0].length,w=n*3;
 if(smoothP.length<m*w){smoothP=new Float64Array(m*w*2);smoothN=new Float64Array(m*w*2)}
 const P=smoothP,N=smoothN;
 for(let k=0,o=0;k<m;k++)for(let i=0,row=rows[k];i<n;i++,o+=3){const p=row[i];P[o]=p[0];P[o+1]=p[1];P[o+2]=p[2]}
 for(let k=0;k<m;k++){
  const here=k*w,up=k<m-1?here+w:here,down=k?here-w:here;
  for(let i=0;i<n;i++){
   const o=here+i*3,a=here+3*(i<n-1?i+1:closed?0:i),b=here+3*(i?i-1:closed?n-1:0),c=up+i*3,d=down+i*3;
   const tx=P[a]-P[b],ty=P[a+1]-P[b+1],tz=P[a+2]-P[b+2],vx=P[c]-P[d],vy=P[c+1]-P[d+1],vz=P[c+2]-P[d+2];
   let x=ty*vz-tz*vy,y=tz*vx-tx*vz,z=tx*vy-ty*vx,l=Math.sqrt(x*x+y*y+z*z);
   if(l<1e-7){
    // A ring closed to a point faces away from the ring next to it.
    const q=(k?here-w:here+w),e=q+i*3,h=closed?q+3*((i+(n>>1))%n):e;
    x=P[o]-(P[e]+P[h])/2;y=P[o+1]-(P[e+1]+P[h+1])/2;z=P[o+2]-(P[e+2]+P[h+2])/2;l=Math.sqrt(x*x+y*y+z*z);
    if(l<1e-7){
     // The point lies in the plane of that ring: a flat cap.
     const f=q+3*((i+Math.max(1,n>>2))%n),X=P[e]-P[o],Y=P[e+1]-P[o+1],Z=P[e+2]-P[o+2],U=P[f]-P[o],V=P[f+1]-P[o+1],W=P[f+2]-P[o+2];
     x=Y*W-Z*V;y=Z*U-X*W;z=X*V-Y*U;l=Math.sqrt(x*x+y*y+z*z);if(l<1e-12){y=1;l=1}
    }
   }
   N[o]=x/l;N[o+1]=y/l;N[o+2]=z/l
  }
 }
 if(wear){
  if(smoothW.length<m*(n+1))smoothW=new Float64Array(m*(n+1)*2);
  for(let k=0,o=0;k<m;k++)for(let i=0;i<=n;i++)smoothW[o++]=wear(k,i)
 }
 const cells=closed?n:n-1,paint=typeof color==='function',byRow=!paint&&color!==-1&&Array.isArray(color[0]),pick=typeof id==='function';
 // Always write into typed storage. Mixing in ordinary arrays here is ten times slower.
 const typed=!!batch.data,size=(m-1)*cells*54;
 if(typed)batch.reserve(size);else if(smoothOut.length<size)smoothOut=new Float32Array(size*2);
 const out=typed?batch.data:smoothOut;let t=typed?batch.length:0,c=paint||byRow?0:packColor(color);
 for(let k=1;k<m;k++){
  const A=(k-1)*w,B=k*w;if(byRow)c=packColor(color[k]);
  for(let i=0;i<cells;i++){
   const g=pick?id(k,i):id;if(!g)continue;
   if(paint)c=packColor(color(k,i));
   const j=i<n-1?i+1:0;
   for(let v=0;v<6;v++,t+=9){
    const o=(v===0||v===1||v===5?A:B)+3*(v===1||v===2||v===3?j:i);
    out[t]=P[o];out[t+1]=P[o+1];out[t+2]=P[o+2];out[t+3]=c;out[t+4]=wear?smoothW[(v===0||v===1||v===5?k-1:k)*(n+1)+(v===1||v===2||v===3?i+1:i)]:1;out[t+5]=g;out[t+6]=N[o];out[t+7]=N[o+1];out[t+8]=N[o+2]
   }
  }
 }
 if(typed)batch.length=t;else for(let i=0;i<t;i++)batch.push(out[i])
}
