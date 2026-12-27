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

// Four sprays for the crowns: oak, elm, conifer and a sparse edge twig. Each
// fills one quarter of the sheet and fades out before the quarter's border.
const leafCard=116;
function sprayPixels(bare=season===3){
 const g=canvas(512).getContext('2d');let seed=91;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,tone=(v,a=1)=>'rgba('+[v,v,v*.9].map(k=>Math.max(0,Math.min(255,Math.round(k)))).join()+','+a+')';
 function leaf(x,y,a,l,w,v){
  g.save();g.translate(x,y);g.rotate(a);
  g.fillStyle=tone(v);g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(-l*.1,-w*1.5,l,0);g.quadraticCurveTo(-l*.1,w*1.5,-l,0);g.fill();
  g.fillStyle=tone(v-26);g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(-l*.1,w*1.5,l,0);g.fill();
  g.fillStyle=tone(v+30);g.fillRect(-l*.9,-.6,l*1.7,1.3);g.restore()
 }
 for(let k=0;k<4;k++){
  const cx=128+256*(k%2),cy=128+256*(k>>1);
  if(k===2){
   // Twigs fan out and down from the bough, each fringed with needles.
   for(let j=0;j<15;j++){
    const a=(.03+.94*((j*7)%15)/14)*Math.PI,l=(118+rand()*62)*(.82+.25*Math.sin(a)),x0=cx+(rand()-.5)*26,y0=cy-74+rand()*14,v0=88+j*7;
    for(let i=0;i<30;i++){
     const t=i/29,x=x0+Math.cos(a)*l*t*.78,y=y0+Math.sin(a)*l*t+16*t*t,q=(17-8*t)*(.8+.4*rand());
     for(const side of [-1,1]){
      const d=a+side*(.95-.45*t);g.strokeStyle=tone(v0+rand()*50);g.lineWidth=2.7;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(d)*q,y+Math.sin(d)*q);g.stroke()
     }
    }
   }
   continue
  }
  if(bare){twigSpray(g,cx,cy,rand,tone,k===3);continue}
  const n=[330,410,0,150][k],l=[11.8,9.4,0,11.5][k];
  for(let i=0;i<n;i++){
   // Dark leaves first, so bright ones sit on top.
   const u=i/n,t=rand()*2*Math.PI,r=112*Math.pow(rand(),k===3?.75:.58)*(.77+.15*Math.sin(t*5+k*2)+.08*Math.sin(t*8+k)),a=t+(rand()-.5)*1.7;
   leaf(cx+Math.cos(t)*r,cy+Math.sin(t)*r*.93,a,l*(.8+rand()*.45),l*.36*(.85+rand()*.4),92+u*96+rand()*34)
  }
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
   // One spray: its center, brightness, half-size, corner and turn. The vertex
   // program turns it toward the viewer.
   function spray(x,y,z,size,light,cell,turn){
    const U=(cell%2)*.5,V=(cell>>1)*.5;
    for(const c of [0,1,2,2,3,0])vertices.push(x,y,z,U+(c===1||c===2?.492:.008),V+(c>1?.008:.492),leafCard,light,size,c+turn*.98)
   }
   let pick=type*977+13;
   const rand=()=>((pick=Math.imul(pick,1664525)+1013904223|0)>>>0)/4294967296;
   // Even points over a lobe, dark underneath and bright on top.
   function lobe(x,y,z,r,h,n,size,cell){
    for(let i=0;i<n;i++){
     const v=1-2*(i+.5)/n,a=i*2.39996+x*9+y*5,w=Math.sqrt(1-v*v),d=.86+.2*rand();
     const Y=y+v*h*d,X=x+Math.cos(a)*w*r*d,Z=z+Math.sin(a)*w*r*d;
     // Skip sprays buried inside the crown, where nobody can see them.
     if(cell<2&&Math.hypot(X,Z)<.1&&Y<.66)continue;
     spray(X,Y,Z,size*(.82+.4*rand()),.6+.3*(v*.5+.5)+.62*Math.max(0,Y-.36)+.17*(rand()-.5),i%6===5?3:cell,rand())
    }
   }
   if(evergreen){
    const n=fine?9:8,core=[.157,.372,.262];
    const whorls=fine?[[.2,.165,.6],[.42,.12,.82],[.66,.07,.985]]:[[.2,.21,.66],[.44,.16,.84],[.68,.095,1]];
    for(const [h,r,tip] of whorls)for(let j=0;j<n;j++){
     const p=i=>{const t=i*tau/n+h*5,k=r*(.94+.08*Math.cos(t*5+h));return [k*Math.cos(t),h+.02*Math.sin(3*t),k*Math.sin(t),.87+.12*Math.cos(t)]};
     tri(p(j),[0,tip,0],p(j+1),core,(.72+.28*h)*(fine?.5:1));tri(p(j),p(j+1),[0,h+.05,0],core,.5)
    }
    // Tiers of drooping boughs, narrower toward the leader.
    if(fine)for(let k=0;k<13;k++){
     const h=.17+k*.063,r=.225*(1-(k/13.4)**1.15)+.012,m=Math.max(3,Math.round(13-k*.85));
     for(let j=0;j<m;j++){
      const a=(j+(k%2)*.5)*tau/m+k*.7,d=r*(.72+.34*rand());
      spray(d*Math.cos(a),h+.012*rand(),d*Math.sin(a),.05+.29*r,.72+.62*h+.34*(rand()-.5),2,(rand()*.09+.955)%1)
     }
    }
    if(fine)spray(0,.975,0,.035,1.15,2,0)
   }else{
    const leaves=elm?[.376,.552,.209]:[.293,.477,.174];
    // The solid middle of a crown. Up close it only shows as shade between sprays.
    function crown(x,y,z,r,h,phase,k){
     const n=fine?7:9,top=[x+r*.09,y+h,z,1.18],bottom=[x,y-h,z,.56];
     const ring=(i,upper)=>{
      const a=(i+(upper?.43:0))*tau/n+phase,radius=r*(.91+.08*Math.sin(3*a+phase)+.035*Math.cos(5*a));
      return [x+Math.cos(a)*radius,y+h*((upper?.42:-.39)+.095*Math.cos(a*2)),z+Math.sin(a)*radius,(upper?1.03:.762)+.103*Math.cos(a)+.04*Math.sin(4*a+phase)]
     };
     for(let j=0;j<n;j++){
      const a=ring(j,false),b=ring(j+1,false),c=ring(j,true),d=ring(j+1,true);
      tri(a,b,bottom,leaves,k);tri(a,c,b,leaves,k);tri(b,c,d,leaves,k);tri(c,top,d,leaves,k)
     }
    }
    if(!fine)crown(0,elm?.712:.66,0,elm?.353:.306,elm?.288:.34,1,1);
    else{
     const size=elm?.079:.082;
     crown(0,elm?.755:.69,0,elm?.2:.175,elm?.15:.2,0,.5);
     lobe(0,elm?.79:.735,0,elm?.235:.205,elm?.17:.215,42,size,elm?1:0);
     for(let j=0;j<5;j++){
      const angle=j*tau/5+.29*type+.19*Math.sin(j*1.7);
      const x=(elm?.22:.165)*Math.cos(angle),z=(elm?.212:.172)*Math.sin(angle);
      const y=(elm?.65:.565)+.045*Math.sin(3.8*j);
      const fork=[x*.57,y*.66,z*.57];
      stem([elm?.009:-.004,.222+.024*j,.004],fork,.012,.008,5);
      stem(fork,[x,y,z],.008,.003,3);
      stem(fork,[x*.93-z*.59,y-.042,z*.93+x*.59],.006,.002,3);
      crown(x,y,z,elm?.115:.11,elm?.095:.12,j+.2,.46);
      lobe(x,y,z,elm?.162:.148,elm?.128:.158,21,size,elm?1:0)
     }
     // Loose sprays break up the outline.
     for(let j=0;j<18;j++){
      const t=j*2.4,upper=j%3===1,d=(upper?.17:elm?.31:.262)*(.9+.16*rand());
      spray(d*Math.cos(t),(elm?.64:.575)+(upper?.27:0)+.075*Math.sin(j*3.71),d*Math.sin(t),size*.74,upper?1.12:.86,3,rand())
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
  if(!cells.has(key))cells.set(key,{x:(i+.5)*size,z:(j+.5)*size,min:Infinity,max:-Infinity,types:[[],[],[]]});
  const cell=cells.get(key),y=ground(x,z),h=Math.max(2,height*(.945+.105*random()));
  const pick=random(),type=kind??(pick<.12?2:pick<.52?1:0);
  const value=.8+.32*random(),hue=random()-.5;
  const autumn=type!==2&&random()<.074&&kind===undefined;
  const tint=own||(autumn?[type===1?2.08:2.58,1.025,.68]:[1+.45*hue,1+.057*hue,1-.34*hue]);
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
