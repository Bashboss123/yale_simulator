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

// Four leafy twigs for the crowns: oak, elm, a conifer bough and a sparse twig. Each
// grows from the bottom of its quarter of the sheet to the top.
const leafCard=116;
function sprayPixels(bare=season===3){
 const g=canvas(512).getContext('2d');let seed=91;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,tone=(v,a=1)=>'rgba('+[v,v,v*.9].map(k=>Math.max(0,Math.min(255,Math.round(k)))).join()+','+a+')';
 // One leaf from its stalk to its tip. Oak leaves have rounded lobes.
 function leaf(x,y,a,l,w,v,lobed){
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle=tone(v);g.beginPath();g.moveTo(0,0);
  const n=lobed?26:12,edge=t=>w*(lobed?Math.pow(Math.sin(Math.PI*Math.pow(t,.72)),.7)*(.74+.26*Math.cos(t*22)):Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.9));
  for(let i=1;i<=n;i++)g.lineTo(l*i/n,-edge(i/n));for(let i=n;i>=0;i--)g.lineTo(l*i/n,edge(i/n));g.fill();
  g.fillStyle=tone(v-17);g.beginPath();g.moveTo(0,0);for(let i=1;i<=n;i++)g.lineTo(l*i/n,edge(i/n));g.fill();
  g.strokeStyle=tone(v+24,.8);g.lineWidth=.9;g.beginPath();g.moveTo(0,0);g.lineTo(l*.94,0);g.stroke();g.restore()
 }
 for(let k=0;k<4;k++){
  const cx=128+256*(k%2),base=254+256*(k>>1),top=base-244;
  g.save();g.beginPath();g.rect(cx-126,top-6,252,250);g.clip();
  if(k===2){
   // A flat bough: side shoots sweep forward, each fringed with short needles.
   for(let i=0;i<26;i++){
    const t=i/26,side=i%2?1:-1,l=(1-t*.86)*104*(.84+.3*rand()),x0=cx,y0=base-4-t*214,a=-Math.PI/2+side*(1.12-.4*t);
    for(let j=0;j<24;j++){
     const u=j/23,x=x0+Math.cos(a)*l*u,y=y0+Math.sin(a)*l*u-9*u*u,q=13-5*u;
     for(const s of [-1,1]){const d=a+s*(.9-.4*u);g.strokeStyle=tone(98+rand()*62+18*u);g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(d)*q,y+Math.sin(d)*q);g.stroke()}
    }
   }
   g.restore();continue
  }
  if(bare){twigSpray(g,cx,base-6,rand,tone,k===3);g.restore();continue}
  // Shoots leave the twig on alternate sides. Leaves sit along all of them.
  const lobed=k===0,n=k===3?8:13,shoots=[[cx,base,-Math.PI/2,226]],leaves=[];
  for(let i=0;i<n;i++){const t=.1+.8*i/n,side=i%2?1:-1;shoots.push([cx+(rand()-.5)*6,base-t*226,-Math.PI/2+side*(1.02-.42*t+.2*(rand()-.5)),(116-46*t)*(.86+.3*rand())])}
  g.lineCap='round';
  shoots.forEach(([x,y,a,l],i)=>{
   g.strokeStyle='rgb(92,82,68)';g.lineWidth=i?2:3.4;const bend=(rand()-.5)*.35,at=t=>{const b=a+bend*t;return [x+Math.cos(b)*l*t,y+Math.sin(b)*l*t,b]};
   g.beginPath();g.moveTo(x,y);for(let t=.2;t<=1.01;t+=.2){const p=at(t);g.lineTo(p[0],p[1])}g.stroke();
   const m=Math.round(l/(k===3?12:k===1?6.6:8.2));
   for(let j=1;j<=m;j++){const p=at(j/m),side=j%2?1:-1;leaves.push([p[0],p[1],p[2]+(j===m?0:side*(.75+.5*rand())),(k===1?19:lobed?25:21)*(.72+.5*rand())])}
  });
  leaves.sort(()=>rand()-.5).forEach(([x,y,a,l],i)=>leaf(x,y,a,l,l*(lobed?.27:.24),96+i/leaves.length*74+rand()*44,lobed));
  g.restore()
 }
 const image=g.getImageData(0,0,512,512).data;
 for(let i=0;i<image.length;i+=4)if(image[i+3]<150){image[i]=image[i+1]=135;image[i+2]=122}
 return image
}
const fallenLeaves=[[.5,.68,.3],null,[.78,.42,.12],[.34,.28,.22]];
// A falling tree is drawn like any other object, so its sprays become flat cards.
function flattenSprays(a){
 const out=a.slice();
 for(let i=0;i<a.length;i+=9)if(a[i+5]===leafCard){
  const c=Math.floor(a[i+8]+.001),t=a[i]*31+a[i+2]*57,u=(c===1||c===2?1:-1)*a[i+7],v=(c>1?1:-1)*a[i+7];
  out[i]+=u*Math.cos(t);out[i+1]+=v;out[i+2]+=u*Math.sin(t);
  const base=a[i+4]>.5&&a[i+3]<.5?[.2,.42,.29]:fallenLeaves[season]||(a[i+3]>.5?[.46,.68,.26]:[.37,.6,.22]);
  for(let k=0;k<3;k++)out[i+6+k]=base[k]*a[i+6]
 }
 return out
}

const groveModels=()=>treeModels();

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
 const cells=new Map(),size=76;
 for(const [x,z,height,kind,own] of trees){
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
  if(!cells.has(key))cells.set(key,{x:(i+.5)*size,z:(j+.5)*size,min:Infinity,max:-Infinity,types:treeForms.map(()=>[])});
  const cell=cells.get(key),y=ground(x,z),h=Math.max(2,height*(.945+.105*random()));
  const pick=random(),type=kind??(pick<.12?2:pick<.52?1:0);
  const value=.8+.32*random(),hue=random()-.5;
  const autumn=type!==2&&random()<.074&&kind===undefined;
  const tint=own||(autumn?[type===1?2.08:2.58,1.025,.68]:[1+.45*hue,1+.057*hue,1-.34*hue]);
  const form=treeAlternates[type],shape=form[Math.floor(random()*form.length)];
  cell.types[shape].push(x,y,z,h,tint[0]*value,tint[1]*value,tint[2]*value,random()*2*Math.PI);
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
function drawGrove(casting=false,reach=260){
 let calls=0,triangles=0;
 if(!groveState)return {calls,triangles};
 const {vao,instances,groups}=groveState;
 const horizon=(started&&mode!==2?650:1300)+Math.min(500,player.h);
 const fx=aspect*fov,fy=fov,hx=Math.hypot(1,fx),hy=Math.hypot(1,fy);
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,instances);
 for(const cell of groups){
  const x=cell.x-cam[0],y=cell.y-cam[1],z=cell.z-cam[2],r=cell.r;
  const depth=x*dir[0]+y*dir[1]+z*dir[2],dist2=x*x+y*y+z*z;
  if(casting?x*x+z*z>(r+reach)**2:(depth < -r||dist2>(horizon+r)**2||
     Math.abs(x*side[0]+z*side[2])>fx*depth+r*hx||
     Math.abs(x*up[0]+y*up[1]+z*up[2])>fy*depth+r*hy))continue;
  const level=casting?1:dist2<(r+(graphicsMode===2?26:4))**2&&graphicsMode?2:dist2<(r+(graphicsMode?150:60))**2?1:0;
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
