// Window frames, sills, shutters, piers, cornices and plinths as real meshes.
// Every painted bay of a facade gets one instance of a model that follows the
// same drawing as facade.js, so the modeled parts land exactly on the painted ones.
// One small model is shared by thousands of windows. Only the ones nearby are drawn.
let fitSpots=[],fitFaces=[],fitState=null;
const fitRound=v=>Math.round(v*1e4)/1e4;
function fitModels(){
 const data=[],models={};
 let flat=false;
 const put=(p,t,c,u=0,v=0)=>data.push(p[0],p[1],p[2],u,v,t,c[0],c[1],c[2]);
 const face=(a,b,c,d,t,col)=>{for(const q of [a,b,c,c,d,a])put(q,t,col,q[0]+.5,1-q[1])};
 // Pixels of the 512 px facade drawing. y runs down from the top of the storey.
 const X=x=>x/512-.5,Y=y=>1-y/512;
 function box(l,t,w,h,d,c,{id=13,from=0,ends=true,under=true,top=true}={}){
  const a=X(l),b=X(l+w),hi=Y(t),lo=Y(t+h);
  face([a,lo,d],[b,lo,d],[b,hi,d],[a,hi,d],id,c);
  if(top&&!(flat&&d<.1))face([a,hi,d],[b,hi,d],[b,hi,from],[a,hi,from],id,shade(c,1.08));
  if(under&&!flat)face([a,lo,from],[b,lo,from],[b,lo,d],[a,lo,d],id,shade(c,.52));
  if(ends&&!flat){face([a,lo,from],[a,lo,d],[a,hi,d],[a,hi,from],id,shade(c,.72));face([b,lo,d],[b,lo,from],[b,hi,from],[b,hi,d],id,shade(c,.82))}
 }
 // Four sides of a casing around an opening.
 function casing(l,t,w,h,k,d,c,o){box(l-k,t-k,w+2*k,k,d,c,o);box(l-k,t,k,h,d,c,{...o,top:false,under:false});box(l+w,t,k,h,d,c,{...o,top:false,under:false})}
 function bars(l,t,w,h,nx,ny,k,d,c){
  for(let i=1;i<nx;i++)box(l+w*i/nx-k/2,t,k,h,d,c,{top:false,under:false});
  for(let j=1;j<ny;j++)box(l,t+h*j/ny-k/2,w,k,d*.92,c,{ends:false})
 }
 const model=(name,near,far)=>{
  const at=f=>{const first=data.length/9;f();return {first,count:data.length/9-first}};
  // Far away only the faces toward the street are left.
  flat=true;const plain=at(far||near);flat=false;
  models[name]=[plain,at(far||near),at(near)]
 };
 const ivory=[.89,.86,.78],lime=[.93,.89,.79],paint=[-1,1,1];
 // Shutters are painted in one color per building, picked in the vertex shader.
 function shutter(x,t,w,h,near){
  box(x,t,w,h,near?.035:.055,shade(paint,.8));
  if(!near)return;
  for(const [a,b] of [[t,8],[t+h/2-5,10],[t+h-9,9]])box(x,a,w,b,.062,paint);
  for(const a of [x,x+w-8])box(a,t,8,h,.062,paint,{top:false,under:false});
  for(let j=0;j<2;j++){
   const a=t+8+j*(h/2-3),H=h/2-14,n=7;
   for(let k=0;k<n;k++){const y=a+H*k/n,z=a+H*(k+.92)/n;face([X(x+8),Y(z),.058],[X(x+w-8),Y(z),.058],[X(x+w-8),Y(y),.037],[X(x+8),Y(y),.037],13,paint)}
  }
 }
 function sash(near,w,l,t,h,wood){
  for(const x of [l-93,l+w+16])shutter(x,t-8,76,h+16,near);
  casing(l,t,w,h,13,.075,ivory);
  if(wood){box(l-22,t-24,w+44,14,.15,ivory);if(near)box(l-17,t-10,w+34,4,.10,shade(ivory,.8))}
  else{
   // A flat arch of limestone with a taller keystone.
   box(l-20,t-41,w+40,28,.05,[.80,.74,.63],{id:107});box(l+w/2-13,t-50,26,38,.085,[1.1,1.03,.88],{id:107})
  }
  box(l-24,t+h+8,w+48,13,.17,ivory);if(near)box(l-16,t+h+21,w+32,9,.09,shade(ivory,.85));
  box(l,t+h/2-5,w,11,.05,ivory,{ends:false});
  if(near){bars(l,t,w,h/2-5,3,3,5,.022,ivory);bars(l,t+h/2+6,w,h/2-6,3,3,5,.022,ivory)}
 }
 const f26=n=>sash(n,172,170,85,325,false),f30=n=>sash(n,214,149,103,291,true);
 model('26',()=>f26(true),()=>f26(false));model('30',()=>f30(true),()=>f30(false));
 const bronze=[.27,.28,.275],stone=[1.08,1.01,.90];
 const f27=n=>{
  box(47,48,418,27,.11,stone,{id:107});box(49,396,414,17,.16,stone,{id:107});
  casing(72,88,368,301,9,.05,shade(bronze,.8));
  for(const x of [162,254,346])box(x,88,8,301,.06,bronze,{top:false,under:false});
  box(72,186,368,9,.055,bronze,{ends:false});
  if(n)bars(72,88,368,301,8,6,4,.03,bronze)
 };
 model('27',()=>f27(true),()=>f27(false));
 // Stone openings: an outer molding, a sloping splay, then mullions and a sill.
 function arch(profile,W,foot,c,near){
  const n=near?7:flat?3:4,path=(k,d)=>{const out=[[256-W-k,foot,d]];for(let i=-n;i<=n;i++){const u=i/n;out.push([256+u*(W+k),profile(Math.abs(u))-k,d])}out.push([256+W+k,foot,d]);return out.map(([x,y,z])=>[X(x),Y(y),z])};
  const strip=(P,Q,col)=>{for(let i=1;i<P.length;i++){const lean=i===1?.78:i===P.length-1?.96:.84+.3*i/P.length*.5;face(P[i-1],P[i],Q[i],Q[i-1],107,shade(col,lean))}};
  const o=path(30,0),a=path(30,.13),b=path(17,.13),e=path(0,.012);
  if(!flat)strip(o,a,shade(c,1.1));strip(a,b,c);strip(b,e,shade(c,.70))
 }
 const tudor=u=>97+20*u*u,gothic=u=>41+156*(1-Math.sqrt(Math.max(0,1-.63*u-.37*u*u)));
 const f31=n=>{
  arch(tudor,166,413,stone,n);
  for(let i=0;i<3;i++)box(256+(i-1)*80-6,100,12,313,.075,stone,{id:107,top:false,under:false});
  box(92,228,328,14,.08,stone,{id:107,ends:false});box(56,411,400,17,.19,stone,{id:107})
 };
 model('31',()=>f31(true),()=>f31(false));
 const f25=n=>{
  arch(gothic,146,413,stone,n);
  for(const x of [210,302])box(x-6,206,12,207,.075,stone,{id:107,top:false,under:false});
  box(112,274,288,15,.08,stone,{id:107,ends:false});box(76,411,360,17,.19,stone,{id:107})
 };
 model('25',()=>f25(true),()=>f25(false));
 const steel=[.46,.51,.52];
 const f29=n=>{
  box(0,96,512,30,.20,[1.0,.965,.87],{id:107,ends:false});box(0,402,512,26,.15,[.95,.915,.83],{id:107,ends:false});
  for(let i=0;i<4;i++)box(i*128-4+(i?0:4),126,8,276,.09,bronze,{top:false,under:false});
  if(n)box(0,325,512,9,.06,steel,{ends:false})
 };
 model('29',()=>f29(true),()=>f29(false));
 const f28=n=>{
  for(const x of [0,170,341])box(x,0,9,512,.13,steel,{top:false,under:false});
  box(0,418,512,11,.075,steel,{ends:false});
  if(n){box(0,316,512,9,.06,steel,{ends:false});box(0,487,512,8,.05,steel,{ends:false})}
 };
 model('28',()=>f28(true),()=>f28(false));
 // Rows of blocks under a cornice. Heights are meters below the eave.
 const down=m=>(1+m)*512;
 model('dentils',()=>{for(let i=0;i<9;i++)box(i*512/9+12,down(.33),30,512*.13,.17,[.93,.9,.82],{from:.05})},()=>box(0,down(.33),512,512*.13,.09,[.62,.6,.55],{ends:false}));
 model('brackets',()=>{for(const x of [64,320])for(const [y,h,d] of [[.24,.2,.30],[.44,.18,.17]])box(x,down(y),52,512*h,d,[.93,.9,.82])},()=>{for(const x of [64,320])box(x,down(.24),52,512*.32,.24,[.93,.9,.82])});
 // Piers run the full height of a wall, one to each bay line.
 model('pier',()=>{box(236,14,40,498,.13,[.98,.63,.50],{id:108});box(230,6,52,10,.17,stone,{id:107})});
 model('buttress',()=>{
  box(232,250,48,262,.52,[1.06,1.0,.86],{id:106,top:false});box(236,60,40,190,.30,[1.06,1.0,.86],{id:106,top:false});
  for(const [l,w,y,d,e,k] of [[230,52,250,.55,.30,22],[234,44,60,.33,0,30]]){
   const a=X(l),b=X(l+w),lo=Y(y),hi=Y(y-k);
   face([a,lo,d],[b,lo,d],[b,hi,e],[a,hi,e],107,stone);
   face([a,lo,0],[a,lo,d],[a,hi,e],[a,hi,0],107,shade(stone,.7));face([b,lo,d],[b,lo,0],[b,hi,0],[b,hi,e],107,shade(stone,.8))
  }
 });
 // Moldings that run along a whole wall and turn its corners. Each point gives
 // height and depth in meters. The vertex shader cuts the miter.
 function molding(name,points,t,c){
  model(name,()=>{
   for(let i=1;i<points.length;i++){
    const [h,d]=points[i-1],[k,e]=points[i],rise=k-h,out=e-d,l=Math.hypot(rise,out)||1;
    const lit=Math.abs(rise)>Math.abs(out)?1:out<0===rise>=0&&out!==0?1.1:.55;
    face([-.5,h,d],[.5,h,d],[.5,k,e],[-.5,k,e],t,shade(c,lit))
   }
  })
 }
 const wood=[.93,.9,.83];
 molding('eave30',[[-.62,0],[-.62,.05],[-.22,.05],[-.16,.30],[-.05,.30],[.02,.36],[.05,.36],[.07,0]],13,wood);
 molding('eave26',[[-.52,0],[-.52,.06],[-.20,.06],[-.17,.27],[-.06,.29],[.02,.36],[.07,.36],[.09,0]],13,wood);
 molding('eave27',[[-.95,0],[-.95,.06],[-.55,.06],[-.55,.11],[-.14,.11],[-.14,.20],[.05,.20],[.08,-.02]],107,stone);
 molding('eave31',[[-.78,0],[-.74,.12],[-.62,.12],[-.58,.02],[-.30,.02],[-.18,.28],[.0,.32],[.06,.32],[.1,0]],107,stone);
 molding('eave25',[[-1.05,0],[-1.0,.14],[-.88,.14],[-.82,.03],[-.12,.03],[-.12,.12],[.02,.12],[.09,0]],107,stone);
 molding('eave29',[[-.42,0],[-.42,.09],[.04,.09],[.07,-.02]],107,[.98,.95,.86]);
 molding('eave28',[[-.34,0],[-.34,.16],[.04,.16],[.05,0]],13,[.55,.59,.61]);
 molding('belt',[[-.12,0],[-.10,.075],[.06,.09],[.11,.02]],107,stone);
 molding('base',[[-1.6,.09],[.40,.09],[.47,.0]],107,[.93,.88,.79]);
 molding('foot',[[-1.6,.05],[.34,.05],[.38,.0]],107,[.66,.64,.60]);
 return {vertices:new Float32Array(data),models}
}
let fitModelCache=null;
const fitKinds=new Set([25,26,27,28,29,30,31]);
// Called for each stretch of painted wall. k rows at the foot are plain.
function fitWall(o,v,w,y,top,skin,col,bays,rows,out,first){
 if(!fitKinds.has(skin)||o.bare)return;
 const L=dist(v,w),step=(top-y)/rows,span=L/bays,dx=(w[0]-v[0])/L,dz=(w[1]-v[1])/L;
 const nx=-dz*out,nz=dx*out,light=.815+.27*Math.max(0,(dx*.84+dz*.54)*out),tint=col.map(c=>fitRound(c*light));
 const seed=o.fabric?.r||0,at=u=>[v[0]+dx*u,v[1]+dz*u];
 for(let i=0;i<bays;i++){
  const p=at((i+.5)*span);
  for(let j=0;j<rows;j++)fitSpots.push({m:''+skin,o,p,y:y+j*step,w:span,h:step,a:seed,b:0,k:1,nx,nz,tint,low:j+first===0})
 }
 if(skin===25&&o.fabric.detail==='Neighborhood'&&L>9)for(let i=0;i<=bays;i+=2){
  const u=Math.max(.35,Math.min(L-.35,i*span));fitSpots.push({m:'buttress',o,p:at(u),y:y-1,w:6,h:(top-y)*.86+1,a:0,b:0,k:1,nx,nz,tint})
 }
 if(skin===27&&o.fabric.detail==='Neighborhood')for(let i=0;i<=bays;i++){
  const u=Math.max(.2,Math.min(L-.2,i*span));fitSpots.push({m:'pier',o,p:at(u),y:y-1,w:5,h:top-y+.1,a:0,b:0,k:1,nx,nz,tint})
 }
 if(o.fabric.detail==='Neighborhood'&&(skin===26||skin===30)&&!o.fabric.pitched&&seed*7%1<.6)
  for(let i=0;i<bays;i++)fitSpots.push({m:skin===26?'dentils':'brackets',o,p:at((i+.5)*span),y:top-1,w:span,h:1,a:0,b:0,k:1,nx,nz,tint})
}
// Moldings along every edge of a ring, mitered where two walls meet.
function fitRing(o,q,y,top,col,skip){
 const id=o.fabric.id;if(!fitKinds.has(id)||o.min||q.length<3)return;
 const n=q.length,hole=q!==o.p;
 const turn=(q.reduce((s,[x,z],i)=>{const b=q[(i+1)%n];return s+x*b[1]-z*b[0]},0)>0?-1:1)*(hole?-1:1);
 const side=i=>{const a=q[(i+n)%n],b=q[(i+1)%n],l=dist(a,b)||1;return {a,b,l,t:[(b[0]-a[0])/l,(b[1]-a[1])/l]}};
 const normal=e=>[-e.t[1]*turn,e.t[0]*turn],miter=(e,f)=>{const m=normal(e),r=normal(f),k=1+m[0]*r[0]+m[1]*r[1];return k<.35?0:Math.max(-1.4,Math.min(1.4,(r[0]*e.t[0]+r[1]*e.t[1])/k))};
 const rows=Math.max(1,Math.round((top-y)/4.15)),step=(top-y)/rows;
 for(let i=0;i<n;i++){
  const e=side(i);if(e.l<.25||skip(e.a,e.b))continue;
  const [nx,nz]=normal(e),light=.815+.27*Math.max(0,(e.t[0]*.84+e.t[1]*.54)*turn),tint=col.map(c=>fitRound(c*light));
  const first=-miter(e,side(i-1)),last=miter(e,side(i+1)),[left,right]=turn>0?[last,first]:[first,last];
  const add=(m,h)=>fitSpots.push({m,o,p:center([e.a,e.b]),y:h,w:e.l,h:1,a:left,b:right,k:2,nx,nz,tint,run:true,t:e.t});
  if(!o.fabric.pitched)add('eave'+id,top);
  if((id===26||id===31||id===25)&&rows>1)add('belt',y+step);
  if(id!==28)add(id===30||id===27||id===29?'foot':'base',y)
 }
}
// A door or shopfront that covers a bay takes its window with it.
function fitClear(o,x,z,reach){for(let i=fitSpots.length-1;i>=0&&fitSpots[i].o===o;i--){const f=fitSpots[i];if(f.low&&Math.hypot(f.p[0]-x,f.p[1]-z)<reach)fitSpots.splice(i,1)}}
// Named halls carry doors, tall windows and bays of their own. Where one of those
// stands in front of a painted window, the modeled window steps aside.
let fitMarks=null;
const fitMark=()=>{fitMarks=new Map();for(const b of batches.values())fitMarks.set(b.a,b.a.length)};
function fitYield(o){
 if(!fitMarks||!fitSpots.length||fitSpots[fitSpots.length-1].o!==o||o.fabric.detail==='Neighborhood'&&!o.name)return;
 let first=fitSpots.length;while(first&&fitSpots[first-1].o===o)first--;
 const mine=fitSpots.splice(first),walls=new Map();
 for(const f of mine){if(f.run||!fitKinds.has(+f.m))continue;const k=f.nx.toFixed(3)+f.nz.toFixed(3)+(f.p[0]*f.nx+f.p[1]*f.nz).toFixed(1);if(!walls.has(k))walls.set(k,{nx:f.nx,nz:f.nz,d:f.p[0]*f.nx+f.p[1]*f.nz,list:[]});const w=walls.get(k);f.u=-f.p[0]*f.nz+f.p[1]*f.nx;w.list.push(f)}
 for(const {a} of batches.values()){
  const from=fitMarks.get(a)||0;if(a.length<=from)continue;
  const v=a.view();
  for(let i=from;i<a.length;i+=27)for(const w of walls.values()){
   let near=0,u0=1e9,u1=-1e9,y0=1e9,y1=-1e9;
   for(let k=i;k<i+27;k+=9){
    const x=v[k],y=v[k+1],z=v[k+2],d=x*w.nx+z*w.nz-w.d;if(!(d>.012&&d<.5))break;near++;
    const u=-x*w.nz+z*w.nx;if(u<u0)u0=u;if(u>u1)u1=u;if(y<y0)y0=y;if(y>y1)y1=y
   }
   if(near<3)continue;
   for(const f of w.list)if(!f.gone&&u1>f.u-f.w*.3&&u0<f.u+f.w*.3&&y1>f.y+f.h*.26&&y0<f.y+f.h*(o.fabric.pitched?.6:.78))f.gone=true
  }
 }
 for(const f of mine)if(!f.gone)fitSpots.push(f)
}
function rebuildFittings(){
 if(fitState){gl.deleteVertexArray(fitState.vao);gl.deleteBuffer(fitState.geometry);gl.deleteBuffer(fitState.instances);fitState=null}
 const spots=fitSpots;fitSpots=[];if(!spots.length||!gl.drawArraysInstanced)return;
 const {vertices,models}=fitModelCache??=fitModels(),cells=new Map(),size=48;
 const near=new Map();
 for(const f of spots){
  // Nothing is built where the next house stands against the wall.
  if(!f.run){
   const x=f.p[0]+f.nx*.7,z=f.p[1]+f.nz*.7,k=Math.round(x*4)*65536+Math.round(z*4);
   if(!near.has(k)){let h=0;for(const b of grid.get(gkey(x,z))||[])if(b!==f.o&&!b.min&&inside([x,z],b.p)&&!(b.holes||[]).some(q=>inside([x,z],q)))h=Math.max(h,b.h);near.set(k,h?h+ground(x,z):-1e9)}
   if(near.get(k)>f.y+f.h*.6)continue
  }
  const i=Math.floor(f.p[0]/size),j=Math.floor(f.p[1]/size),key=i*65536+j;
  if(!cells.has(key))cells.set(key,{x:(i+.5)*size,z:(j+.5)*size,lo:1e9,hi:-1e9,types:{}});
  const c=cells.get(key);
  (c.types[f.m]??=[]).push(f.p[0],f.y,f.p[1],f.w,f.tint[0],f.tint[1],f.tint[2],Math.atan2(f.nz,f.nx),f.h,f.a,f.b,f.k);
  c.lo=Math.min(c.lo,f.y-1);c.hi=Math.max(c.hi,f.y+f.h+1)
 }
 const data=[],groups=[];let count=0;
 for(const c of cells.values()){
  const ranges=[];
  for(const [m,v] of Object.entries(c.types)){ranges.push({offset:data.length*4,n:v.length/12,levels:models[m],run:/^(eave|pier|butt)/.test(m)});for(const k of v)data.push(k);count+=v.length/12}
  groups.push({x:c.x,y:(c.lo+c.hi)/2,z:c.z,r:Math.hypot(size*.7072+18,(c.hi-c.lo)/2),ranges})
 }
 const vao=gl.createVertexArray(),geometry=gl.createBuffer(),instances=gl.createBuffer();
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,geometry);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,12*i)}
 gl.bindBuffer(gl.ARRAY_BUFFER,instances);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 for(let i=3;i<6;i++){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
 gl.bindVertexArray(null);
 fitState={vao,geometry,instances,groups,count}
}
const fitReach=()=>mirroring?60:[40,100,150][graphicsMode]||110;
function drawFittings(){
 let calls=0,triangles=0;if(!fitState)return {calls,triangles};
 const {vao,instances,groups}=fitState,reach=fitReach(),far=reach*2.4,light=mirroring||graphicsMode===0;
 const fx=aspect*fov,fy=fov,hx=Math.hypot(1,fx),hy=Math.hypot(1,fy);
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,instances);
 for(const cell of groups){
  const x=cell.x-cam[0],y=cell.y-cam[1],z=cell.z-cam[2],r=cell.r,away=Math.hypot(x,y,z)-r;
  if(away>far)continue;
  const depth=x*dir[0]+y*dir[1]+z*dir[2];
  if(depth< -r||Math.abs(x*side[0]+z*side[2])>fx*depth+r*hx||Math.abs(x*up[0]+y*up[1]+z*up[2])>fy*depth+r*hy)continue;
  for(const {offset,n,levels,run} of cell.ranges){
   if(!run&&away>reach)continue;
   const model=levels[light?+(away<0):away<reach*.1?2:away<reach*.3?1:0];
   gl.vertexAttribPointer(3,4,gl.FLOAT,false,48,offset);gl.vertexAttribPointer(4,4,gl.FLOAT,false,48,offset+16);gl.vertexAttribPointer(5,4,gl.FLOAT,false,48,offset+32);
   gl.drawArraysInstanced(gl.TRIANGLES,model.first,model.count,n);calls++;triangles+=model.count*n/3
  }
 }
 gl.bindVertexArray(null);return {calls,triangles}
}
