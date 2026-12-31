// Survey data are in the Yale east/south grid. Each run keeps its own
// horizontal length, grade, direction, tread count and material.
const flights=[],stairCells=new Map();
let wellStair=null;
function hillHeight(x,z,h){
 // Beyond its perimeter the finer survey fades into the map-wide one.
 const edgeX=clamp(x,430,780),edgeZ=clamp(z,-1050,-650);
 const distance=Math.hypot(x-edgeX,z-edgeZ);
 if(distance>=40)return h;
 const u=(edgeX-430)/10,v=(edgeZ+1050)/10;
 const i=Math.min(34,Math.floor(u)),j=Math.min(39,Math.floor(v)),k=i+36*j;
 const row=n=>hillDEM[n]+(hillDEM[n+1]-hillDEM[n])*(u-i);
 let y=(row(k)+(row(k+36)-row(k))*(v-j))*.01;
 // Watson and the adjacent plaza share a shallow grade between the
 // south survey edge and the base of the Prospect Street climb.
 const plaza=Math.hypot(Math.max(0,Math.abs(x-487)-30),Math.max(0,Math.abs(z+690)-34));
 y+=(13.65+.018*(x-487)-.006*(z+690)-y)*(1-smoothGrade(plaza/46));
 return y+(h-y)*smoothGrade(distance/40)
}
function stairKey(x,z){return Math.floor(x/12)*4096+Math.floor(z/12)}
function prepareSteps(){
 stairCells.clear();flights.length=0;wellStair=null;
 if(!campusActive||!buildings.some(b=>b.name==='Sterling Memorial Library'&&b.p.length===27))return;
 function add(id,a,b,w,n,low,rise,rail,stone,well=false){
  const length=dist(a,b),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length;
  const f={id,a,b,w,n,low,rise,rail,stone,well,length,dx,dz,depth:length/n,step:rise/n,
   at:(t,r=0)=>[a[0]+dx*t-dz*r,a[1]+dz*t+dx*r]};
  // Between Elm Street and Miller Gate a paved ramp runs up each side of the steps.
  if(id===1344490322){f.ramp=1.12;f.landing=1.25}
  // Cross Campus, below Sterling. Both runs fit between the handrails
  // and the brick walls at the top, including the outside kerbs.
  if(id===802073124){f.ramp=1.65;f.landing=1.25}
  flights.push(f);
  const pad=w/2+Math.max(6,rise*1.4);
  for(let i=Math.floor((Math.min(a[0],b[0])-pad)/12);i<=Math.floor((Math.max(a[0],b[0])+pad)/12);i++)
  for(let j=Math.floor((Math.min(a[1],b[1])-pad)/12);j<=Math.floor((Math.max(a[1],b[1])+pad)/12);j++){
   const key=i*4096+j;
   if(!stairCells.has(key))stairCells.set(key,[]);
   stairCells.get(key).push(f)
  }
  return f
 }
 for(const [id,path,h0,h1,t] of stairSurvey){
  if(id>=1050642736&&id<=1050642738)continue; // The rotunda has continuous curved steps.
  if(hillGrid&&hillFlightIds.has(id))continue; // Science Hill's flights are measured in hillyard.js.
  if(alleyStair(id))continue; // Davenport's pair is drawn with its alley.
  if([363474099,363474108,979863320,852505484,979437260,1090282829,258551421,775637770,259142252].includes(id))continue; // Steps drawn elsewhere or on level ground.
  if(id===802073081)continue; // Bass South has a dedicated descending staircase.
  const sml=id===802073122||id===802073124,rot=id>=1050642736&&id<=1050642738;
  const hill=id>=773712613&&id<=773712648;
  const p=path.map(q=>campusXY(...q));
  if(id===1344490322){ // Leave a level landing in front of the gate.
   const [a,b]=p,k=1.25/dist(a,b);p[0]=a.map((v,i)=>blend(v,b[i],k))
  }
  // On Science Hill the finer survey says which way the ground goes, and how far.
  const lie=q=>bareGround(...q)+hillCut(...q),fit=!hill&&hillGrid&&p.every(q=>q[0]>330&&q[1]<-500)&&Math.abs(lie(p[0])-lie(p.at(-1)))>.2;
  if(fit?lie(p[0])>lie(p.at(-1)):t.incline==='down'||(!t.incline&&h0>h1))p.reverse();
  if(wrightStair(p))continue;
  if(id===1347401594){const [a,b]=p,k=2/dist(a,b);p[0]=a.map((v,i)=>blend(v,b[i],k))} // Clear of the sidewalk.
  // Between Morse and Stiles a few broad steps share the slope of the ground.
  if(id===45252847){
   let at=bareGround(...p[0]);
   for(let j=1;j<p.length;j++){const to=bareGround(...p[j]),up=to-at;if(up>.05)add(id,p[j-1],p[j],2.35,Math.max(1,Math.round(up/.15)),at,up,false,true);at=to}
   continue
  }
  // Steps beside the terrace wall climb from the yard to the south end of Tsai CITY's terrace.
  if(id===1126768332){
   const low=bareGround(...p[0]),k=1-3.4/dist(...p);
   add(id,p[0].map((v,i)=>blend(v,p[1][i],k)),p[1],2.35,7,low,tsY-low,true,true).tight=.5;
   continue
  }
  // Four broad steps climb from the walk to the terrace at Tsai CITY's east door.
  if(id===1126768326){
   const foot=tsXZ(1.775,14.26),low=bareGround(...foot);
   add(id,foot,tsXZ(1.775,11.1),2.35,4,low,tsY-low,false,true);
   continue
  }
  let total=p.slice(1).reduce((s,b,i)=>s+dist(p[i],b),0);
  let count=+t.step_count||(sml?6:rot?4:Math.max(2,Math.round(clamp(Math.abs(h1-h0)/.15,total/1.25,total/.29))));
  let rise=clamp(Math.abs(h1-h0),count*(sml?.09:.105),count*.183);
  // The ground of the map is smoother than the real one. Where it climbs less than the steps do,
  // keep a shorter flight, or its foot stands in a pit and its top on a mound.
  let climb=bareGround(...p.at(-1))-bareGround(...p[0]);
  // Steps go up the way the ground does, whatever the map says.
  if(fit){climb=lie(p.at(-1))-lie(p[0]);rise=climb;count=+t.step_count||Math.max(1,Math.round(clamp(climb/.15,Math.min(total/1.25,climb/.07),total/.29)))}
  if(!fit&&!sml&&!rot&&!hill&&climb<-.15){p.reverse();climb=-climb}
  if(id===1344490322){rise=.75;count=5}
  if(!fit&&!sml&&!rot&&!hill&&id!==1344490322&&rise>Math.max(0,climb)+.3){
   rise=Math.max(0,climb)+.3;count=Math.max(2,Math.round(rise/.14));
   if(climb>.6)count=Math.max(count,Math.round(total/1.6));
   else{let k=1;for(let j=2;j<p.length;j++)if(dist(p[j-1],p[j])>dist(p[k-1],p[k]))k=j;
   const a=p[k-1],b=p[k],L=dist(a,b),run=Math.min(L,count*.38)/L/2;
   p.length=0;p.push([.5-run,.5+run].map(q=>a.map((v,i)=>blend(v,b[i],q)))[0],[.5-run,.5+run].map(q=>a.map((v,i)=>blend(v,b[i],q)))[1]);total=dist(...p)}
  }
  const w=sml?(id===802073122?15.8:11.6):rot?4.72:hill?4.2:t['handrail:center']==='yes'?3.2:2.35;
  const rail=sml||t.handrail==='yes'||t['handrail:left']==='yes'||t['handrail:right']==='yes';
  const middle=fit?(lie(p[0])+lie(p.at(-1)))/2:(bareGround(...p[0])+bareGround(...p.at(-1)))/2;
  let low=sml||hill&&flatCampus&&!rawRelief?Math.min(h0,h1):middle-rise/2;
  let used=0,run=0;
  for(let j=1;j<p.length;j++){
   const a=p[j-1],b=p[j];run+=dist(a,b);
   const n=Math.max(1,Math.round(count*run/total)-used);
   add(id,a,b,w,n,low+used*rise/count,n*rise/count,rail,sml||rot||t.surface==='paving_stones');
   used+=n
  }
 }
 if(hillGrid)for(const [id,a,b,w,n,low,top] of hillFlights)add(id,hillAt(...a),hillAt(...b),w,n,low,top-low,true,true).hill=true;
 planYork(add);planSillSteps(add);planCourtSteps(add);planGallerySteps(add);planWoodbridgeSteps(add);
 // Three low granite risers on the Commons approach.
 const foot=hewittXY(52,-24.6);
 add('Commons terrace',foot,hewittXY(52,-24.6-plazaDeep),20,3,bareGround(...foot),plazaRise,false,true);
 // Woolsey side of the rotunda approach. The upper landing faces the plaza.
 // Estimated arc. Both the CPU contacts and the shader use this same frame.
 const {u:U,v:V,R,turn}=wellArc,L=R*wellArc.sweep,center=hewittXY(U,V);
 const at=(t,r=0)=>hewittXY(U+(R+r)*Math.cos(turn+t/R),V+(R+r)*Math.sin(turn+t/R));
 const bottom=at(0),top=at(L),rise=3.85;
 const f=wellStair=add('Hewitt',bottom,top,5.1,26,bareGround(...top)-rise,rise,true,true,true);
 Object.assign(f,{center,R,at,length:L,depth:L/f.n});
 f.local=(x,z)=>{
  const a=x-center[0],b=z-center[1],u=a*bkC+b*bkS,v=b*bkC-a*bkS;
  return [R*(Math.atan2(v,u)-turn),Math.hypot(u,v)-R]
 }
}
function wellWall(x,z){
 const f=wellStair;if(!f||Math.abs(x-f.a[0])>20||Math.abs(z-f.a[1])>20)return false;
 const [d,offset]=f.local(x,z),r=Math.abs(offset);
 return d>=-2.62&&d<f.length-.12&&r<f.w/2+.32&&(r>f.w/2-.15||d< -2.08)
}
// Render the terrain slightly under the treads. Foot contacts use the
// exact tread planes. Blend back to the underlying relief past the landings.
function stairHeight(x,z,mesh=false){
 let h=baseStairHeight(x,z,mesh);if(mesh)h=yorkMesh(x,z,h);
 if(!mesh||!memorial||Math.abs(x-memorial.x)>17||Math.abs(z-memorial.z)>17)return h;
 const [u,v]=memXY(x,z),r=Math.hypot(u,v);
 if(r>16.35||u>0&&r>8.5)return h;
 const a=Math.atan2(-v,-u);
 if(r>8.5&&Math.abs(a)>porchArc+.022)return h;
 const ceiling=memorial.y+(r<9.65?memFloor:porchY(a,Math.max(9.6,r-.5)))-.16;
 return blend(Math.min(h,ceiling),h,smoothGrade((r-15.45)/.9))
}
function baseStairHeight(x,z,mesh=false){
 const yard=hillYard(x,z);if(yard!==null&&!mesh)return yard;
 const base=bareGround(x,z)+terraceRise(x,z,mesh)+hillCut(x,z)+sillRise(x,z)+courtRise(x,z),list=stairCells.get(stairKey(x,z)),lay=y=>!mesh?y:yard!==null||cafeOver(x,z)?yardMesh(x,z,y):y-hillWayDip(x,z);
 if(!list)return lay(base);
 let weight=0,y=base;
 for(const f of list){
  const u=x-f.a[0],v=z-f.a[1],d=u*f.dx+v*f.dz,r=Math.abs(v*f.dx-u*f.dz);
  const beyond=Math.max(-d,d-f.length,0),edge=Math.max(0,r-f.w/2);
  if(f.id==='Commons terrace')continue;
  if(f.well){
   const [t,b]=f.local(x,z);
   if(!mesh&&t>=-2.4&&t<=f.length&&Math.abs(b)<=f.w/2)return f.low+Math.min(f.n,Math.ceil(Math.max(0,t-1e-7)/f.depth))*f.step;
   continue
  }
  if(f.ramp&&!mesh&&r<f.w/2+f.ramp&&d>-.05&&d<f.length+f.landing&&(edge||d>f.length))return f.low+f.rise*clamp(d/f.length,0,1);
  if(!mesh&&!beyond&&!edge)return f.low+Math.max(1,Math.ceil(d/f.depth))*f.step;
  // Ramps and the landing belong to the flight as far as the ground is concerned.
  const out=Math.max(0,edge-(f.ramp?f.ramp+.16:0)),past=Math.max(-d,d-f.length-(f.landing||0),0);
  const fade=f.tight||(f.hill?2.2:Math.max(2.4,f.rise*1.32)),w=1-smoothGrade(Math.hypot(f.side?out*fade/f.side:out,past)/fade);
  if(w<=weight||mesh&&f.built)continue;
  const tread=f.low+f.rise*clamp(d/f.length,0,1);
  // Bring the path up flush with each end of a ramp. Keep the terrain
  // recessed under the middle so it cannot show through the paving.
  const clearance=mesh&&f.ramp?smoothGrade(Math.min(d,f.length+f.landing-d)):1;
  const cover=mesh?.115*clearance*(1-smoothGrade(Math.max(out,past)/.85)):0;
  weight=w;y=base+(tread-base-cover)*w
 }
 return lay(y)
}
function ground(x,z){
 const cafe=sciLevel(x,z)??battellLevel(x,z)??wrightLevel(x,z)??hillYsbLevel(x,z)??hillKroonLevel(x,z)??hillChemLevel(x,z)??tsLevel(x,z)??alleyLevel(x,z)??yorkLevel(x,z);if(cafe!==null)return cafe;
 const local=smlXY(x,z);
 if(local&&smlIndex(...local)>=0)return naveFrame.Y;
 if(dcRoomPass(x,z))return dcHall.level;
 if(galleryPass(x,z))return gallery.level;
 const level=tombLevel(x,z);if(level!==null)return level;
 const lobby=memLevel(x,z);if(lobby!==null)return lobby;
 const room=hallAt(x,z);
 if(room)return hallLevel(room,x,z);
 return stairCells.size?stairHeight(x,z):bareGround(x,z)}
function drawSteps(){
 const steel=[.22,.24,.245],cap=[.75,.73,.67];
 for(const f of flights){
  if(f.id==='Commons terrace')continue;
  const {a,w,n,low,length:L,depth,step,rail,well,stone}=f;
  group(...a);
  const p=(d,r,h)=>point(f.at(d,r),h),half=w/2;
  const color=f.hill?[.70,.68,.635]:stone?[.71,.68,.62]:[.615,.615,.59];
  for(let i=0;i<n;i++){
   const d=i*depth,e=d+depth,h=low+(i+1)*step;
   const top=(r,s,u,v,y,col)=>quad(p(u,r,y),p(u,s,y),p(v,s,y),p(v,r,y),poured,col);
   quad(p(d,-half,h-step-.012),p(d,half,h-step-.012),p(d,half,h),p(d,-half,h),poured,shade(color,.65));
   top(-half,half,d,d+.045,h,shade(color,1.18));
   const pieces=Math.ceil(w/(stone?1.62:2.5));
   for(let k=0;k<pieces;k++){
    const x=w*k/pieces-half;
    top(x,x+w/pieces,d+.045,e,h,shade(color,.96+.015*((i*3+k*7)%6)));
    if(k)top(x,x+.014,d+.045,e,h+.003,shade(color,.56))
   }
   for(const r of [-half,half])quad(p(d,r,h),p(e,r,h),p(e,r,h-step-.32),p(d,r,h-step-.32),poured,shade(color,.72))
  }
  // On the hill the painted ground dips to pass under the treads. A slab at each end covers the dip.
  if(f.hill)for(const [from,to] of [[-hillApron,-.002],[L-.012,L+hillApron]])for(let i=0;i<4;i++)for(let k=0;k<4;k++){
   const at=(m,q)=>{const d=from+(to-from)*(i+m)/4,r=w*(k+q)/4-half;return p(d,r,stairHeight(...f.at(d<0?d:Math.max(d,L+.01),r))+.04)};
   quad(at(0,0),at(0,1),at(1,1),at(1,0),poured,shade(color,.98))
   // Closed edges, so that no grass shows between the slab and the pavement beside it.
   const skirt=(q,r)=>quad(q,r,[r[0],r[1]-.2,r[2]],[q[0],q[1]-.2,q[2]],poured,shade(color,.9));
   if(!k)skirt(at(0,0),at(1,0));if(k===3)skirt(at(0,1),at(1,1));if(from<0?!i:i===3)skirt(at(from<0?0:1,0),at(from<0?0:1,1));
   if(from>0&&!i)quad(...[at(0,0),at(0,1)].flatMap((q,j)=>j?[q,[q[0],q[1]-.1,q[2]]]:[[q[0],q[1]-.1,q[2]],q]),poured,shade(color,.98))
  }
  if(well){
   const rim=low+f.rise+.86,wall=[.79,.755,.69],bronze=[.27,.213,.131],warm=[1.52,1.14,.63];
   const door=landmarkFace(f.at(-2.36,-half),f.at(-2.36,half),low);
   for(const j of [-1,1])door.face(half+.6*j,0,1.16,2.54,0,19);
   quad(p(-2.4,-half,low),p(-2.4,half,low),p(-2.4,half,rim),p(-2.4,-half,rim),15,white);
   for(let i=-6;i<n;i++){
    const a=i<0?i*.4:i*depth,b=i<0?a+.4:a+depth;
    if(i<0)quad(p(a,-half,low),p(a,half,low),p(b,half,low),p(b,-half,low),13,cap);
    for(const sign of [-1,1]){
     const r=half*sign,o=r+sign*.32;
     const band=(u,v,h,k,H,K,col)=>quad(p(a,u,h),p(b,u,k),p(b,v,K),p(a,v,H),13,col);
     const sec=shade(wall,i%2?.98:1);
     band(r,r,low,low,rim,rim,sec);
     band(o,o,rim-1.25,rim-1.25,rim,rim,sec);
     band(r,o,rim,rim,rim,rim,[.9,.887,.831]);
     const y=t=>low+.92+Math.max(0,t)*f.rise/L;
     const h=y(a),k=y(b),u=r-sign*.095;
     band(u,u,h,k,h+.065,k+.065,bronze);
     band(u,r,h+.065,k+.065,h+.065,k+.065,bronze);
     band(u,u,h-.032,k-.032,h,k,warm);
     if(i%4===0){
      const [X,Z]=f.at(a,u);cube(X,h-1.08,Z,.052,.052,1.08,13,bronze)
     }
     if(i===n-1)quad(p(L,r,rim-1.27),p(L,o,rim-1.27),p(L,o,rim),p(L,r,rim),13,wall)
    }
   }
   continue
  }
  if(f.ramp){
   const paver=[.6,.585,.55],end=L+f.landing,far=half+f.ramp,lift=(d,h=.012)=>low+f.rise*clamp(d/L,0,1)+h;
   for(const s of [-1,1]){
    const strip=(u,v,a,b,h,c)=>quad(p(u,s*a,lift(u,h)),p(u,s*b,lift(u,h)),p(v,s*b,lift(v,h)),p(v,s*a,lift(v,h)),13,c);
    for(let i=0;i<7;i++){
     strip(L*i/7,L*(i+1)/7,half,far,.012,shade(paver,.95+.03*((i*3+(s>0?1:0))%4)));
     if(i)strip(L*i/7,L*i/7+.018,half,far,.016,shade(paver,.6))
    }
    // Granite kerbs keep wheels off the steps and off the grass.
    for(const [a,b] of [[half-.05,half+.09],[far-.02,far+.14]]){
     for(let i=0;i<8;i++){
      const u=L*i/8,v=L*(i+1)/8;strip(u,v,a,b,.13,shade(color,1.12));
      for(const e of [a,b])quad(p(u,s*e,lift(u,.13)),p(v,s*e,lift(v,.13)),p(v,s*e,lift(v,-.3)),p(u,s*e,lift(u,-.3)),13,shade(color,.78))
     }
     quad(p(0,s*a,lift(0,.13)),p(0,s*b,lift(0,.13)),p(0,s*b,low-.2),p(0,s*a,low-.2),13,shade(color,.7))
    }
   }
   const edge=far+.14;
   for(let i=0;i<4;i++)quad(p(L,-edge+edge*i/2,lift(L)),p(L,-edge+edge*(i+1)/2,lift(L)),p(end,-edge+edge*(i+1)/2,lift(L)),p(end,-edge+edge*i/2,lift(L)),13,shade(paver,.96+.03*(i%3)))
  }
  if(f.id===802073122)sterlingTerrace(f);
  const offset=f.id===802073122?5.17:half-.165;
  if(rail)for(const r of [-offset,offset]){
   const y=t=>low+.93+step*.5+t*f.rise/L;
   const posts=Math.max(1,Math.ceil(L/1.95));
   for(let j=0;j<=posts;j++){
    const t=.13+(L-.26)*j/posts,[x,z]=f.at(t,r);
    cube(x,y(t)-1.08,z,.052,.052,1.08,13,steel)
   }
   for(const off of [-.043,0]){
    quad(p(0,r+off,y(0)),p(L,r+off,y(L)),p(L,r+off,y(L)-.065),p(0,r+off,y(0)-.065),13,steel)
   }
   quad(p(0,r,y(0)),p(L,r,y(L)),p(L,r-.043,y(L)),p(0,r-.043,y(0)),13,cap)
  }
 }
}
function onSteps(x,z){
 const list=stairCells.get(stairKey(x,z));
 return list&&list.some(f=>{
  if(f.well){const [t,r]=f.local(x,z);return t>=-2.5&&t<=f.length+1&&Math.abs(r)<f.w/2+.7}
  const a=x-f.a[0],b=z-f.a[1],d=a*f.dx+b*f.dz;
  // Keep vegetation, street furniture and parked scooters clear of both ramps.
  return d>=-1&&d<=f.length+(f.landing||0)+1&&Math.abs(b*f.dx-a*f.dz)<f.w/2+(f.ramp||0)+.7
 })
}
// Stitch fine and coarse terrain on shared edge vertices, including where
// the five-metre central mesh meets the outer fifteen-metre lattice.
// Whether the ground needs smaller triangles than this one: near steps, walls and terraces.
function gradeFiner(cx,cz,s){
 const list=stairCells.get(stairKey(cx,cz));
 return !!(s>.7&&memorial&&Math.hypot(cx-memorial.x,cz-memorial.z)<17+s*.71||s>.95&&alleyNear(cx,cz,s*.71)||s>.7&&yorkNear(cx,cz,s*.71)||s>.95&&hillWayNear(cx,cz,3.6+s*.71)||s>.7&&yardEdge(cx,cz,s)||s>.45&&plazaStepsNear(cx,cz,s*.71)||sillRefine(cx,cz,s)||courtRefine(cx,cz,s)||s>.85&&list&&list.some(f=>{
  const a=cx-f.a[0],b=cz-f.a[1],d=a*f.dx+b*f.dz;
  const reach=s*.71+(s>3?Math.max(2.4,f.rise*1.32):.62);
  return !f.well&&d>=-reach&&d<=f.length+(f.landing||0)+reach&&Math.abs(b*f.dx-a*f.dz)<f.w/2+(f.ramp||0)+reach
 }))
}
function drawGrade(count,step){
 const lib=buildings.find(o=>o.name==='Sterling Memorial Library'&&o.p.length===27);
 const lobby=lib&&center([lib.p[21],lib.p[22]]),level=lobby&&stairHeight(...lobby,true);
 const patches=[],points=new Map(),key=(x,z)=>x*1048576+z;
 function gradePatch(x,z,s){
 const cx=x+s/2,cz=z+s/2;
 if(gradeFiner(cx,cz,s)){
  const t=s/2;
  for(const i of [0,t])for(const j of [0,t])gradePatch(x+i,z+j,t);
  return
 }
 patches.push([x,z,s]);
 for(const i of [x,x+s])for(const j of [z,z+s]){
  const k=key(i,j);if(!points.has(k))points.set(k,stairHeight(i,j,true))
 }
 }
 for(let i=0;i<count;i++)for(let j=0;j<count;j++){
  const x=i*step-R,z=j*step-R,k=detailed(x,z)?3:1,s=step/k;
  for(let m=0;m<k;m++)for(let n=0;n<k;n++)gradePatch(x+m*s,z+n*s,s)
 }
 function emit(x,z){
  let h=points.get(key(x,z))??stairHeight(x,z,true);
  if(lobby&&h>level&&Math.abs(x-lobby[0])<116&&Math.abs(z-lobby[1])<116){
   const u=(x-lobby[0])*.487-(z-lobby[1])*.873,d=-(x-lobby[0])*.873-(z-lobby[1])*.487;
   if(smlRooms.some(([,a,b,c,e])=>u>=a-5&&u<=c+5&&d>=b-5&&d<=e+5))h=level
  }
  vertex([x,h,z],.5+x/N,.5+z/N,-1,white)
 }
 for(const [x,z,s] of patches){
  group(x,z);
  const t=s/2,edge=[];
  function side(a,b,u,v){
   edge.push([a,b]);
   if(points.has(key(a+u/2,b+v/2))){
    sideInner(a,b,u,v)
   }else if(s===15&&points.has(key(a+u/3,b+v/3))){
    for(let i=0;i<3;i++){
     if(i)edge.push([a+i*u/3,b+i*v/3]);
     sideInner(a+i*u/3,b+i*v/3,u/3,v/3)
    }
   }
  }
  function sideInner(a,b,u,v){
   const m=a+u/2,n=b+v/2;
   if(!points.has(key(m,n)))return;
   sideInner(a,b,u/2,v/2);edge.push([m,n]);sideInner(m,n,u/2,v/2)
  }
  side(x,z,s,0);side(x+s,z,0,s);side(x+s,z+s,-s,0);side(x,z+s,0,-s);
  if(edge.length===4){
   emit(x,z);emit(x+s,z);emit(x+s,z+s);emit(x+s,z+s);emit(x,z+s);emit(x,z)
  }else for(let i=0;i<edge.length;i++){
   emit(x+t,z+t);emit(...edge[i]);emit(...edge[(i+1)%edge.length])
  }
 }
}
const stepTours=[
 ['Sterling Library · Upper steps',802073122],['Sterling Library · Cross Campus steps',802073124],
 ['Schwarzman Center · Plaza steps','Commons terrace'],['Schwarzman Center · Rotunda steps',1050642737],['Schwarzman Center · Hewitt staircase','Hewitt'],
 ['YSB · Science Hill steps',773712629],['YSB · Pavilion steps',773712631],
 ['SSS · Sheffield-Sterling-Strathcona Hall',1126768336]
];
function goSteps(id){
 if(id===1050642737&&memorial)return visitSpot(hallPoint(-19.2,0),hallPoint(-9,0),'Schwarzman Center · F at any bronze door',.24);
 const f=flights.find(q=>q.id===id);if(!f||noTeleport())return;
 choose(0);resetMotion();route=-1;
 const side=f.well?-1:1;
 const [x,z]=f.at(f.well?f.length+3.6:id===1126768336?-6:-3.2);
 [player.x,player.z]=clearPoint(x,z);
 const aim=f.at(f.length-1.65);
 heading=player.a=f.well?Math.atan2(aim[0]-x,z-aim[1]):Math.atan2(side*f.dx,-side*f.dz);
 first=false;look=f.well?-.46:id===1126768336?.39:-.16;
 closePanel();refresh()
}
