// Campus Toolkit approach, adapted for the simulator's shared WebGL2 program.
// Both levels of all three tree silhouettes share one geometry buffer.
// Instance layout: world xyz, height, rgb tint and rotation in radians.
let groveState=null;

// One seamless cutout tile for all crowns. Overlapping sprays let sky through
// the margins; the mip chain closes tiny gaps as a tree recedes.
function leafPixels(){
 const pixels=new Uint8Array(512*512*4);
 let seed=374;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<365;i++){
  const x=512*rand(),y=512*rand(),bearing=rand()*Math.PI*2;
  const shade=124+rand()*90;
  for(let j=0;j<18;j++){
   const t=bearing+j*2.4,d=rand()*28;
   const cx=x+Math.cos(t)*d,cy=y+Math.sin(t)*d;
   const a=t+rand()-.5,u=Math.cos(a),v=Math.sin(a),r=5.6+rand()*4.7;
   const col=shade+rand()*48;
   for(let py=Math.floor(cy-r);py<=cy+r;py++)for(let px=Math.floor(cx-r);px<=cx+r;px++){
    const b=((px-cx)*u+(py-cy)*v)/r,c=((px-cx)*v-(py-cy)*u)/r;
    if(b*b+Math.abs(c)*1.95>1)continue;
    const k=((py&511)*512+(px&511))*4;
    // A folded lamina and pale central vein survive even when the crown
    // texture is viewed edge-on against the sun.
    const value=Math.min(255,col+(Math.abs(c)<.057?22:c<0?-23:-2)+b*13);
    pixels[k]=value;pixels[k+1]=value;pixels[k+2]=value*(.845+.09*b);pixels[k+3]=255
   }
  }
 }
 // Fill transparent texels with a midtone so filtering doesn't create black fringes.
 for(let i=0;i<pixels.length;i+=4)if(!pixels[i+3])pixels[i]=pixels[i+1]=pixels[i+2]=180;
 return pixels
}

function groveModels(){
 const vertices=[],models=[];
 const tau=2*Math.PI;
 for(let type=0;type<3;type++){
  const levels=[];
  for(const fine of [false,true]){
   const first=vertices.length/9;
   // Shared vertex lighting across a lobe keeps its outline from reading
   // as a row of flat triangular panels. Retain the alpha-cutout atlas.
   function tri(a,b,c,color,k){
    const area=(u,v)=>Math.abs((b[u]-a[u])*(c[v]-a[v])-(b[v]-a[v])*(c[u]-a[u]));
    const xy=area(0,1),xz=area(0,2),yz=area(1,2);
    const i=yz>xy&&yz>=xz?2:0,j=xz>xy&&xz>yz?2:1;
    for(const p of [a,b,c]){
     const light=k*1.36*(p[3]??1);
     vertices.push(p[0],p[1],p[2],p[i]*3.9,p[j]*3.9,35,color[0]*light,color[1]*light,color[2]*light)
    }
   }
   // Sweep a tapered branch round its own axis. The mineral grain texture
   // wraps the stem with compressed U coordinates for long bark striations.
   function stem(a,b,r,s,n,root=false){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);
    const u=Math.hypot(dx,dy),ex=dy/u,ey=-dx/u,fx=ey*dz/len,fy=-ex*dz/len,fz=u/len;
    const ring=(p,rad,i)=>{
     const t=tau*i/n,c=Math.cos(t),v=Math.sin(t);
     if(root&&p===a)rad*=1+.32*Math.sin(5*t);
     const k=(1.55+.29*Math.sin(t+.4)+.075*Math.cos(t*4))*(root&&p===a?.64:1);
     return [p[0]+rad*(c*ex+v*fx),p[1]+rad*(c*ey+v*fy),p[2]+rad*v*fz,
       i/n,p[1]*1.2,14,.335*k,.244*k,.173*k]
    };
    for(let i=0;i<n;i++){
     const p=ring(a,r,i),q=ring(a,r,i+1),u=ring(b,s,i),v=ring(b,s,i+1);
     vertices.push(...p,...u,...q,...q,...u,...v)
    }
   }
   const evergreen=type===2,elm=type===1;
   let apex=[elm?.02:0,evergreen?.55:.51,0];
   if(fine){
    const ankle=[0,.056,0],bend=[elm?.008:-.004,.234,.004];
    stem([0,-.018,0],ankle,.042,.018,12,true);
    stem(ankle,bend,.018,.014,12);
    stem(bend,apex,.014,.007,9)
   }else stem([0,-.06,0],apex,.019,.009,4);
   if(evergreen){
    const n=fine?20:6;
    const whorls=fine?[[.208,.21,.54],[.32,.217,.64],[.455,.176,.755],[.589,.139,.873],[.724,.11,.949],[.84,.068,1]]:[[.23,.216,.78],[.54,.154,1]];
    for(let [h,r,tip] of whorls){
     const ring=i=>{
      let t=i*tau/n+h*5;
      const fringe=fine&&i%2;
      const rad=r*(fringe?.75:1)*(.94+.08*Math.cos(t*5+h));
      return [rad*Math.cos(t),h+.024*Math.sin(3*t)+(fringe?.049:0),rad*Math.sin(t),.87+.16*Math.cos(t)]
     };
     for(let j=0;j<n;j++){
      const a=ring(j),b=ring(j+1),k=.72+.28*h;
      tri(a,[0,tip,0],b,[.157,.372,.262],k);
      if(fine)tri(a,b,[0,h+.075,0],[.109,.213,.149],.9)
     }
    }
   }else{
    const leaves=elm?[.376,.552,.209]:[.293,.477,.174];
    // Staggered polygon rings keep silhouettes full from above and from the lawn.
    function crown(x,y,z,r,h,phase,k){
     const n=r<.12?5:fine?9:6,top=[x+r*.09,y+h,z,1.18],bottom=[x,y-h,z,.56];
     const ring=(i,upper)=>{
      const a=(i+(upper?.43:0))*tau/n+phase;
      const radius=r*(.91+.08*Math.sin(3*a+phase)+.035*Math.cos(5*a));
      return [x+Math.cos(a)*radius,y+h*((upper?.42:-.39)+.095*Math.cos(a*2)),z+Math.sin(a)*radius,
       (upper?1.03:.762)+.103*Math.cos(a)+.04*Math.sin(4*a+phase)]
     };
     for(let j=0;j<n;j++){
      let a=ring(j,false),b=ring(j+1,false),c=ring(j,true),d=ring(j+1,true);
      tri(a,b,bottom,leaves,k);
      tri(a,c,b,leaves,k);
      tri(b,c,d,leaves,k);
      tri(c,top,d,leaves,k)
     }
    }
    if(!fine)crown(0,elm?.712:.66,0,elm?.353:.306,elm?.288:.34,1,1);
    else{
     crown(0,elm?.777:.712,0,elm?.251:.23,elm?.223:.288,0,1.035);
     for(let j=0;j<4;j++){
      const angle=j*tau/4+.29*type+.19*Math.sin(j*1.7);
      const x=(elm?.192:.145)*Math.cos(angle),z=(elm?.182:.154)*Math.sin(angle);
      const y=(elm?.638:.56)+.045*Math.sin(3.8*j);
      const fork=[x*.57,y*.64,z*.57];
      stem([elm?.009:-.004,.222+.024*j,.004],fork,.012,.008,5);
      stem(fork,[x,y,z],.008,.003,3);
      stem(fork,[x*.93-z*.59,y-.042,z*.93+x*.59],.006,.002,3);
      crown(x,y,z,elm?.182:.17,elm?.177:.209,j+.2,.954+.051*Math.cos(j*1.9))
     }
     // Light-catching leaf sprays project past the rounded crown in separate
     // planes, with a few low drooping branches on American elms.
     for(let j=0;j<16;j++){
      const t=j*2.4,b=Math.cos(t),c=Math.sin(t),upper=j%3===1;
      const d=upper?.156:elm?.265:.228;
      const y=(elm?.636:.586)+(upper?.184:0)+.062*Math.sin(j*3.71);
      function leaf(r,u,v,k){return [(d+r)*b-u*c,y+v,(d+r)*c+u*b,k]}
      const base=leaf(-.095,0,.018,.76),tip=leaf(.077,0,elm?-.094:-.042,.94);
      for(let side of [-1,1]){
       const edge=leaf(.021,side*.078,.038,1.07);
       tri(base,edge,tip,leaves,.94);
       tri(tip,edge,leaf(.1,side*.038,-.014,1.09),leaves,.94)
      }
     }
     // Small offset sprays break up the upper outline and the lower skirt.
     for(let j=0;j<5;j++){
      let angle=j*2.4+.63,r=j%2?.176:.247;
      crown(r*Math.cos(angle),(elm?.68:.61)+(j%2?.144:-.047),r*Math.sin(angle),
       elm?.107:.089,.102,angle,j%2?1.12:.94)
     }
    }
   }
   levels.push({first,count:vertices.length/9-first})
  }
  models.push(levels)
 }
 return {vertices:new Float32Array(vertices),models}
}

function rebuildGrove(trees){
 if(groveState){
  gl.deleteVertexArray(groveState.vao);
  gl.deleteBuffer(groveState.geometry);
  gl.deleteBuffer(groveState.instances);
  groveState=null
 }
 if(!trees.length)return;
 // Finer visibility cells offset the extra branch detail and keep the
 // high resolution mesh out of most distant canopy batches.
 const cells=new Map(),size=152;
 for(const [x,z,height] of trees){
  if(!Number.isFinite(x+z+height)||height<=0)continue;
  // Hash world coordinates, not source order, to keep every tree stable on reload.
  let seed=Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(z*10),19349663);
  function random(){
   seed=seed+0x6d2b79f5|0;
   let a=Math.imul(seed^(seed>>>15),1|seed);
   a^=a+Math.imul(a^(a>>>7),61|a);
   return ((a^(a>>>14))>>>0)/4294967296
  }
  let i=Math.floor(x/size),j=Math.floor(z/size),key=i*65536+j;
  if(!cells.has(key))cells.set(key,{x:(i+.5)*size,z:(j+.5)*size,min:Infinity,max:-Infinity,types:[[],[],[]]});
  const cell=cells.get(key),y=ground(x,z),h=Math.max(2,height*(.945+.105*random()));
  const pick=random(),type=pick<.12?2:pick<.52?1:0;
  const value=.8+.32*random(),hue=random()-.5;
  const autumn=type!==2&&random()<.074;
  const tint=autumn?[type===1?2.08:2.58,1.025,.68]:[1+.45*hue,1+.057*hue,1-.34*hue];
  cell.types[type].push(x,y,z,h,tint[0]*value,tint[1]*value,tint[2]*value,random()*2*Math.PI);
  cell.min=Math.min(cell.min,y-h*.06);cell.max=Math.max(cell.max,y+h)
 }
 const {vertices,models}=groveModels(),data=[],groups=[];
 for(const c of cells.values()){
  const ranges=[];
  c.types.forEach((v,type)=>{
   if(v.length){ranges.push({offset:data.length*4,n:v.length/8,levels:models[type]});data.push(...v)}
  });
  groups.push({x:c.x,y:(c.min+c.max)*.5,z:c.z,r:Math.hypot(size*.70711+12,(c.max-c.min)*.5),ranges})
 }
 const vao=gl.createVertexArray(),geometry=gl.createBuffer(),instances=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,geometry);
 gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
 for(let i=0;i<3;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,instances);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 for(let i=3;i<5;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
 gl.bindVertexArray(null);
 indexTrunks(data,groups,vertices);
 groveState={vao,geometry,instances,groups}
}
function drawGrove(casting=false){
 let calls=0,triangles=0;
 if(!groveState)return {calls,triangles};
 const {vao,instances,groups}=groveState;
 const horizon=(started&&mode!==2?650:1300)+Math.min(500,player.h);
 const fx=aspect*fov,fy=fov,hx=Math.hypot(1,fx),hy=Math.hypot(1,fy);
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,instances);
 for(const cell of groups){
  const x=cell.x-cam[0],y=cell.y-cam[1],z=cell.z-cam[2],r=cell.r;
  const depth=x*dir[0]+y*dir[1]+z*dir[2],dist2=x*x+y*y+z*z;
  if(casting?x*x+z*z>(r+260)**2:(depth < -r||dist2>(horizon+r)**2||
     Math.abs(x*side[0]+z*side[2])>fx*depth+r*hx||
     Math.abs(x*up[0]+y*up[1]+z*up[2])>fy*depth+r*hy))continue;
  const level=!casting&&dist2<(r+64)**2?1:0;
  for(const {offset,n,levels} of cell.ranges){
   const model=levels[level];
   gl.vertexAttribPointer(3,4,gl.FLOAT,false,32,offset);
   gl.vertexAttribPointer(4,4,gl.FLOAT,false,32,offset+16);
   gl.drawArraysInstanced(gl.TRIANGLES,model.first,model.count,n);
   calls++;triangles+=model.count*n/3
  }
 }
 gl.bindVertexArray(null);
 return {calls,triangles}
}
