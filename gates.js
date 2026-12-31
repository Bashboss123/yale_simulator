// Gate axes are in the source map's east/south metre grid. Two endpoints
// run from the street to the court. The edges below snap to the actual walls.
const collegePlan=[
 // name, search abbreviations, architecture, axis, open forecourt, approach distance
 ['Benjamin Franklin College','bf bfc','point',[375.2,-561.1,360.9,-564.5]],
 ['Berkeley College (North)','bk bkn','rail',[143.32,-171.3,143.97,-172.53],true,6.5],
 ['Berkeley College (South)','bk bks','rail',[115.45,-132.87,114.81,-131.63],true,6],
 ['Branford College','br','point',[10.24,-6.6,.75,-11.76]],
 ['Davenport College','dc','round',[-97.864,-84.143,-107.757,-89.828]],
 ['Ezra Stiles College','es','modern',[-107.2,-310.8,-110.2,-314.8],false,8],
 ['Hopper College','gh grace hopper','point',[182.8,-30.7,187.8,-40.8]],
 ['Jonathan Edwards College','je','point',[-26.76,34.83,-30.86,41.82]],
 ['Morse College','mc','modern',[-33.1,-360.6,-34.45,-360.55],true,7],
 ['Pauli Murray College','pm pmc','point',[401.7,-674.1,386.7,-676.9]],
 ['Pierson College','pc','round',[-267.26,-57.1,-256.22,-51.02]],
 ['Saybrook College','sy','point',[34,-85.6,29.7,-78]],
 ['Silliman College','sm','round',[412.1,-190.3,406.3,-179.8]],
 ['Timothy Dwight College','td','round',[453.6,-119,465.4,-112.4]],
 ['Trumbull College','tc','point',[-.91,-133.23,3.73,-141.87],false,7]
];
// Fill gaps in the map's path graph between enclosed secondary courts.
const innerPlan=[
 [4,[-163.669,-120.498,-173.881,-126.452]],
 // Davenport, from the college plan of about 1970 in Yale's library: the covered way at the
 // York Street corner by Entry E, the one from the alley's foot to the Lower Court, and the
 // side gate that joins it halfway.
 [4,[-100.648,-107.309,-98.538,-111.171],{through:true}],
 [4,[-155.959,-144.249,-162.102,-147.605],{through:true}],
 [4,[-152.89,-157.272,-158.25,-147.461],{meets:true}],
 [9,[318.3,-710,319.8,-717.3]],
 [9,[338.09,-706,339.48,-713.66]]
];
// Further ways in, in each college's own directions, from the reference sheets: Branford's York
// Street tower, Franklin's Main and Goldman gates, Saybrook's western gate on Elm Street,
// Timothy Dwight's passage from Grove Street, Jonathan Edwards' west and Library Walk gates,
// Trumbull's Stone Court, Pierson's white temple and the tower at the end of Library Walk, and Murray's plaza and Sachem Street gates.
const sideGates=[
 [3,'br',[-53,-1.5],[-41.4,-1.5]],[0,'bf',[30.7,-64.1],[30.8,-53]],[0,'bf',[-35,-51.4],[-34.8,-41.2]],
 [11,'sy',[-32.1,-23.1],[-32.2,-13.9]],[13,'td',[-18,51.4],[-18,38.6]],[7,'je',[-44.5,26],[-35.1,26.2]],[7,'je',[-33.1,-28.3],[-32.9,-21.3]],
 [14,'tc',[42,20.4],[41.7,11]],[10,'pc',[-39.1,-35.3],[-28,-35.2]],[10,'pc',[18,-35],[5.9,-34.9]],[9,'pm',[-11.5,24],[-24.2,23.7]],[9,'pm',[-34.5,-27.2],[-34.6,-15.9]]
];
let collegeGates=[],collegeTunnels=[],replacedPassages=new Set(),gateMap=false;
const gateSignLayer=23,gateGrid=new Map(),noGates=[];
const gatesHere=(x,z)=>gateGrid.get(gkey(x,z))||noGates;
function gateSigns(){
 const c=canvas(512).getContext('2d');
 c.fillStyle='#32332b';c.fillRect(0,0,512,512);
 c.textAlign='center';c.textBaseline='middle';c.font='bold 24px Georgia,serif';
 collegePlan.forEach(([name],i)=>{
  c.fillStyle='#e3c691';
  const label=name.replace('College (','').replace(')','').replace(/ College$/,'').toUpperCase();
  c.save();c.translate(256,i*32+17);c.scale(1.96,1);
  c.fillText(label,0,0,234);c.restore()
 });
 return c.getImageData(0,0,512,512).data
}
function setupCollegeGates(){
 collegeGates=[];collegeTunnels=[];replacedPassages.clear();gateGrid.clear();bkRails.length=0;
 if(!campusActive)return;
 function make(index,spec,inner=false,elm="",extra={}){
  let [name,aliases,style,_,free=false,back=9]=collegePlan[index];
  const blocks=buildings.filter(o=>o.campus&&o.name===name);
  if(!blocks.length)return;
  if(style==='rail'){
   if(elm){style='point';free=false;back=6;aliases+=' elm '+elm}
   else aliases+=' cross';
   name+=' · '+(elm?'Elm Street '+elm:'Cross Campus')
  }
  const colonnade=index===4&&inner&&spec[0]<-150&&!extra.through&&!extra.meets,rear=index===4&&elm==='Park';
  if(index===4&&!inner){
   name+=rear?' (Park Street)':' (York Street)';
   if(rear){back=5;aliases+=' rear back park'}else aliases+=' york front'
  }
  const [x,z,u,v]=spec,a=campusXY(x,z),b=campusXY(u,v),len=dist(a,b);
  const dx=(u-x)/len,dz=(v-z)/len,w=colonnade?3.3:rear?1.64:inner?1.72:elm?1.81:style==="rail"?1.65:free?2.23:(style==='modern'?2.22:1.98);
  const pos=(t,s=0)=>[a[0]+t*dx-s*dz,a[1]+t*dz+s*dx];
  function project(p){let i=p[0]-a[0],j=p[1]-a[1];return [i*dx+j*dz,j*dx-i*dz]}
  // Intersect the passage with every edge in the named footprint, including holes.
  const edges=[];
  for(const o of blocks)for(const ring of [o.p,...o.holes])for(let i=0;i<ring.length;i++){
   let [t,s]=project(ring[i]),[q,r]=project(ring[(i+1)%ring.length]);
   if(Math.abs(r-s)<.00001)continue;
   edges.push({t,s,q,r})
  }
  function edge(target,side=0){
   let best=Infinity;
   for(const {t,s,q,r} of edges){
    let f=(side-s)/(r-s);if(f<-.00001||f>1.00001)continue;
    let k=t+f*(q-t);
    if(Math.abs(k-target)<Math.abs(best-target))best=k
   }
   return best
  }
  const lo=free?0:edge(0),hi=free||extra.meets?len:edge(len);
  if(!Number.isFinite(lo+hi)||Math.abs(lo)>3.2||Math.abs(hi-len)>3.2||hi-lo<1)return;
  const front=pos(lo),end=pos(hi),p=pos(lo-back);
  const gate={colonnade,rear,index,name,aliases,style,inner,free,lo,hi,w,dx,dz,pos,project,edge,front,end,p,back,...extra};
  if(style==="rail")planRails(gate);
  collegeTunnels.push(gate);
  for(let i=Math.floor((Math.min(front[0],end[0])-6)/32);i<=Math.floor((Math.max(front[0],end[0])+6)/32);i++)
   for(let j=Math.floor((Math.min(front[1],end[1])-6)/32);j<=Math.floor((Math.max(front[1],end[1])+6)/32);j++){
    const key=i*1000+j;if(!gateGrid.has(key))gateGrid.set(key,[]);
    gateGrid.get(key).push(gate)
   }
  if(!inner)collegeGates.push(gate);
  if(!free)for(const road of lines)if(road.under&&road.p.length===2){
   const [A,B]=road.p;
   if(Math.min(dist(A,front)+dist(B,end),dist(A,end)+dist(B,front))<2.6)replacedPassages.add(road)
  }
 }
 // Jonathan Edwards' gate opens into a slot between two wings, so it is a narrow one.
 collegePlan.forEach((v,i)=>make(i,v[3],false,'',i===7?{w:1.13}:{}));
 make(4,[-202.955,-169.245,-194.976,-165.473],false,"Park");
 make(2,[87.8,-83.3,96.8,-100.2],false,'West');
 make(2,[110.4,-71.3,119,-88.2],false,'East');
 // Silliman's main entrance, a wide pointed arch under the four turrets on College Street.
 {const F=rescoFrame('sm'),[ox,oz]=campusXY(0,0),q=u=>{const [x,z]=F.at(u,sillAxis);return [x-ox,z-oz]};make(12,[...q(-71.4),...q(-56.8)],false,'',{name:'Silliman College (College Street)',aliases:'sm main entrance tower',style:'point',portal:'collegiate',grille:'bars',w:2.2})}
 for(let [i,spec,extra] of innerPlan)make(i,spec,true,"",extra);
 {const [ox,oz]=campusXY(0,0);for(const [i,k,a,b] of sideGates){const F=rescoFrame(k);make(i,[a,b].flatMap(p=>{const [x,z]=F.at(...p);return [x-ox,z-oz]}),true)}}
 // Where one passage opens off the side of another, leave a gap in that wall.
 for(const g of collegeTunnels)if(g.meets)for(const o of collegeTunnels){
  const [t,s]=o.project(g.end);
  if(o!==g&&t>o.lo&&t<o.hi&&Math.abs(Math.abs(s)-o.w)<.4)o.gap=[Math.sign(s),t,g.w]
 }
}
function collegeTransit(x,z){
 if(onRail(x,z))return -1;
 let side=0;
 for(const g of gatesHere(x,z)){
  const k=gateTransit(g,x,z);if(k===1)return 1;side=k||side
 }
 return side
}
function gateTransit(g,x,z){
  let [t,s]=g.project([x,z]);
  if(t<g.lo-1.15||t>g.hi+(g.meets?.35:1.15))return 0;
  if(g.colonnade&&(Math.abs(t-g.lo+.1)<.66||Math.abs(t-g.hi-.1)<.66)&&Math.abs(s)<g.w+.83&&!dcArches.some(c=>Math.abs(s-c)<dcArchR-.22))return -1;
  if(Math.abs(s)<g.w-.16)return 1;
  if(!g.free&&Math.abs(s)<g.w+.12&&t>g.lo&&t<g.hi)return -1;
  const thick=g.free||g.colonnade||g.index===4?.8:.34;
  if(Math.abs(s)<g.w+.83&&(Math.abs(t-g.lo)<thick||Math.abs(t-g.hi)<thick||g.free&&t>g.lo&&t<g.hi))return -1;
 return 0
}
function jumpGate(g){
 if(noTeleport())return;
 if(mode===2)choose(0);resetMotion();
 const p=player;
 [p.x,p.z]=g.p;p.a=heading=Math.atan2(g.dx,-g.dz);p.s=p.v=0;
 look=.095;route=-1;closePanel();refresh();
 toast(g.name+' · Approach the gate · F to open',3300)
}
function gateMatch(g,q){
 const normal=s=>s.toLowerCase().replace(/[()]/g,'').replace(/\s+/g,' ').trim();
 const query=normal(q).replace(/^(grace )?hopper/,'hopper').replace(/\s+(gate|courtyard)$/,'');
 const name=normal(g.name);
 if(g.index===4&&['davenport back','davenport rear','davenport park street','davenport front','davenport york street'].includes(query))return g.rear===/back|rear|park/.test(query);
 return ['gate','gates','courtyard','courtyards','colleges','residential colleges'].includes(query)||name.includes(query)||name.replace(' college','').includes(query)||g.aliases.split(' ').includes(query)
}
const ironGate=[.077,.096,.111],limestoneGate=[.835,.788,.684],gateGold=[.83,.61,.294];
function drawCollegeGate(g){
 const {index,pos,w,lo,hi,free,style,inner,edge}=g;
 if(style==='rail')return drawRailGate(g);
 const framed=!g.colonnade,plaza=portalKind(g)==='open';
 const modern=style==='modern',round=style==='round';
 const h=g.colonnade?5.73:inner?4.23:5.39,spring=g.colonnade?3.38:modern?h-.58:round?h-w-.18:h-2.29;
 const rise=h-.24-spring,stone=modern?[.67,.63,.555]:limestoneGate;
 const top=q=>modern?spring:spring+rise*(round?Math.sqrt(Math.max(0,1-q*q)):Math.sqrt(Math.max(0,1-Math.abs(q)))*(1-.18*Math.abs(q)));
 const groundT=t=>ground(...pos(t));
 const dotPt=(t,s,y)=>{let p=pos(t,s);return [p[0],groundT(t)+y,p[1]]};
 const ends=(t,sign,s)=>free||g.meets&&sign<0?t:t+clamp(edge(t,s)-t,-1.4,1.4)-sign*.08;
 group(...g.front);
 if(g.colonnade)dcLoggia(g);
 if(plaza)openPortal(g);
 // Walkway follows the actual terrain, with dark stone edging.
 const approach=g.through?.3:inner?1.45:free?3.45:4.2,low=lo-approach,high=hi+(g.meets?w:g.through?.3:inner?1.55:3.25);
 if(free&&!plaza){
  const p=dotPt(lo,0,0),f=landmarkFace(pos(lo,-w),pos(lo,w),p[1]);
  f.block(w,h+.23,w*2+.15,.35,lo-hi-.23,hi-lo+.46,stone)
 }
 const n=Math.ceil((high-low)/2.2);
 for(let j=0;j<n;j++){
  let t=low+(high-low)*j/n,u=low+(high-low)*(j+1)/n;
  let G=(d,s)=>floorPoint(dotPt(d,s,0),.062);
  for(let [l,r,col] of [[-w,-w+.2,[.6,.57,.52]],[-w+.2,w-.2,stone],[w-.2,w,[.6,.57,.52]]]){
   const shadeVal=t>lo&&t<hi&&!free?.82:1.22;
   quad(G(t,l),G(t,r),G(u,r),G(u,l),15,shade(col,shadeVal),(r-l)/7,(u-t)/6)
  }
 }
 if(plaza)return;
 if(framed&&!g.through)portalHead(g,top);
 // A curved vault and full-height side walls meet both faces of the gate.
 const N=modern?1:24;
 for(let j=0;j<N;j++){
  let a=2*j/N-1,b=2*(j+1)/N-1;
  const V=(t,dir,q)=>dotPt(ends(t,dir,q*w)+(g.colonnade?.3*dir:0),w*q,top(q));
  quad(V(lo,1,a),V(lo,1,b),V(hi,-1,b),V(hi,-1,a),13,shade(stone,.52+.08*(j%2)));
 }
 for(let dir of [-1,1]){
  const s=w*dir,from=ends(lo,1,s),to=ends(hi,-1,s),runs=[];
  let at=from;
  // A doorway keeps the wall over its head. A side passage takes out the full height.
  for(const [,t,q,head] of [g.gap,...g.leaves||[]].filter(o=>o&&o[0]===dir).sort((a,b)=>a[1]-b[1])){
   runs.push([at,t-q]);at=t+q;
   if(head){
    const P=(d,y)=>dotPt(d,s,y),L=landmarkFace(pos(t-q,s),pos(t+q,s),groundT(t));quad(P(t-q,head),P(t+q,head),P(t+q,spring+.03),P(t-q,spring+.03),15,.67,q/2,(spring-head)/4);
    // The reveal, as deep as the leaf that closes it.
    const V=(d,y,z)=>dotPt(d,s+dir*z,y);for(const d of [t-q,t+q])quad(V(d,0,0),V(d,0,.14),V(d,head,.14),V(d,head,0),13,shade(stone,.6));quad(V(t-q,.062,-.02),V(t+q,.062,-.02),V(t+q,.062,.14),V(t-q,.062,.14),13,shade(stone,.8));quad(V(t-q,head,0),V(t+q,head,0),V(t+q,head,.14),V(t-q,head,.14),13,shade(stone,.45));
    for(const x of [-.09,2*q+.09])L.block(x,0,.18,head,0,-dir*.06,stone);L.block(q,head,2*q+.36,.22,0,-dir*.08,stone)
   }
  }
  runs.push([at,to]);
  for(const [t,u] of runs){
  const P=(d,y,f=0)=>dotPt(d,s-dir*f,y);
  quad(P(t,-1),P(u,-1),P(u,spring+.03),P(t,spring+.03),g.colonnade?17:15,g.colonnade?.92:.67,(u-t)/4,spring/4);
  for(let [y,k] of [[.09,.29],[spring-.21,.22]])quad(P(t,y,.035),P(u,y,.035),P(u,y+k,.035),P(t,y+k,.035),13,shade(stone,.77));
  if(!free)for(let j=2.6;j<u-t-1;j+=3.6){
   const d=t+j;
   quad(P(d,.36,.026),P(d+.16,.36,.026),P(d+.16,spring,.026),P(d,spring,.026),13,smoke)
  }
  }
 }
 for(let side of g.colonnade?[]:g.meets?[1]:[1,-1]){
  const t=side===1?lo:hi;
  const F=(x,y,z=0)=>dotPt(t-side*z,side*x,y);
  let L=pos(t,-side*w),R=pos(t,side*w),f=landmarkFace(L,R,groundT(t));
  // Only York Street's limestone frame and the loggia keep the older built-up surround.
  if(framed&&!free&&!(index===4&&!inner&&!g.rear&&side===1)){
   const {F:P,block}=drawPortal(g,side,h,spring,top);
   if(!inner){const slim=portalKind(g)==='pediment';gateTablet(P,block,w+(slim?.62:.74),1.34,slim?.21:.12,index,slim?.17:.27)};
   continue
  }
  const box=(x,y,width,height,z,d,c=stone,mat=13)=>f.block(x+w,y,width,height,z,d,c,mat);
  const lip=modern?.4:.32;
  const lipDepth=Math.max(.15,...[-w,0,w].map(s=>side*(t-ends(t,side,s))+.076));
  for(let j=0;j<N;j++){
   const a=2*j/N-1,b=2*(j+1)/N-1;
   const arch=(q,d,z)=>F(q*(w+d),top(q)+d+(modern?0:-d*Math.abs(q)),z);
   const d=clamp(lipDepth,.13,.62);
   const join=q=>dotPt(ends(t,side,side*q*w),side*q*w,top(q));
   quad(join(a),join(b),arch(b,0,d+.18),arch(a,0,d+.18),13,shade(stone,.54));
   quad(arch(a,0,d+.18),arch(b,0,d+.18),arch(b,lip,d+.18),arch(a,lip,d+.18),13,shade(stone,j%2?.94:1.05));
   quad(arch(a,lip,d+.17),arch(b,lip,d+.17),F(b*(w+lip),h+.38,d+.17),F(a*(w+lip),h+.38,d+.17),13,shade(stone,.82));
   if(!modern)quad(arch(a,.035,d+.21),arch(b,.035,d+.21),arch(b,.104,d+.21),arch(a,.104,d+.21),13,sand)
  }
  for(let j of [-1,1]){
   const x=j*(w+.33);
   box(x,-1,.77,h+1.59,free?-.71:-.36,free?1.49:1.12,stone);
   box(x,-.8,.99,1.39,-.5,1.46,ash);
   box(x,.56,.93,.19,-.41,1.34,stone);
   box(x,spring-.17,.98,.31,-.37,1.36,stone);
   box(x,h+.19,1,.32,-.44,1.42,stone);
   if(free&&!modern&&!inner){
    box(x,h+.54,.59,.55,-.04,.74);
    f.finial(w+x,h+1.07,.34,.73,round?.4:1.16)
   }
   // Fixed lanterns. Doors are drawn in the dynamic batch.
   const y=Math.min(spring-.53,2.34);
   box(x,y-.39,.17,.75,.77,.21,ironGate);
   box(x,y-.27,.31,.56,1,.29,[1,.79,.41]);
   if(free||!inner){const p=f.pt(w+x,y,1.15);wallLamps.push({x:p[0],y:p[1],z:p[2]})}
   for(let k of [-1,1]){
    box(x,y+k*.305,.47,.095,.94,.41,ironGate);
    box(x+.139*k,y-.26,.037,.54,1.285,.034,ironGate)
   }

  }
  box(0,h+.24,2*w+1.68,.29,-.57,1.39,stone);
  box(0,h+.47,2*w+1.83,.16,-.52,1.46,ash);
  if(index===4&&!inner&&!g.rear&&side===1){
   // Recessed limestone frame on York Street. The courtyard face is Georgian.
   for(const sign of [-1,1]){
    box(sign*(w+.82),-.3,.51,h+.93,.04,.79,ash);
    box(sign*(w+.82),.06,.372,h+.54,.72,.26,stone);
    for(let b of [.4,2.93,5.47])box(sign*(w+.82),b,.66,.18,.24,.89,stone);
    box(sign*(w+.82),5.61,.42,.81,.42,.48,stone);
    f.finial(w+sign*(w+.82),6.42,.65,.42,.57);
    for(let j=0;j<3;j++)box(sign*(.89+j*.57),5.42,.33,.42,.73,.15,sand)
   }
   box(0,5.675,6.41,.219,.12,.86,stone);
   box(0,5.234,.828,.934,.89,.165,stone);
   const v=(x,b)=>F(x,5.67+b,1.064);
   quad(v(-.3,.31),v(.3,.31),v(.26,-.137),v(-.26,-.137),13,steel);
   quad(v(-.26,-.137),v(.26,-.137),v(0,-.36),v(0,-.36),13,steel);
   for(const k of [-1,1])quad(v(k*.23,.24),v(k*.12,.24),v(0,.02),v(0,-.105),13,gateGold);
   box(0,5.46,.081,.24,1.068,.02,gateGold)
  }
  if(!inner){
   // Inset bronze tablet on the jamb instead of an overhead banner.
   gateTablet(F,box,w+.33,1.34,.99,index,.415);
   if(!modern){
    for(const sign of [-1,1]){
     for(let k=0;k<4;k++)box(sign*(w+.305),.78+k*.48,.78,.027,.756,.025,ash);
     box(sign*(w+.061),.73,.088,spring-.86,.762,.107,stone)
    }
    box(0,h-.27,.35,.48,.62,.25,stone)
   }
  }
 }
 if(!free){
  const count=Math.max(1,Math.round((hi-lo)/5));
  for(let i=0;i<count;i++){
   const t=lo+(i+.5)*(hi-lo)/count;
   const [x,z]=pos(t);
   cube(x,groundT(t)+top(0)-.43,z,.36,.36,.25,13,[1,.81,.49],Math.atan2(g.dz,g.dx));
   cube(x,groundT(t)+top(0)-.2,z,.44,.44,.22,13,ironGate,Math.atan2(g.dz,g.dx))
  }
 }
}

// Cross Campus. Each boundary returns to the surveyed wing corners.
// Local s runs to the viewer's right. Keep the two central paths open.
const bkRails=[];
function planRails(g){
 const N=g.index===1;
 const wing=N?[[138.7,-184.7],[166.1,-162]]:[[142.6,-118.5],[109.5,-130.6]];
 wing.forEach((q,i)=>{
  let a=g.pos(.5,(i?1:-1)*(g.w+.31)),b=campusXY(...q);
  const [t,s]=g.project(b),corner=g.pos(.5,s);
  function rail(a,b){
   let len=dist(a,b);if(len<.05)return;
   bkRails.push({g,a,b,len,dx:(b[0]-a[0])/len,dz:(b[1]-a[1])/len})
  }
  rail(a,corner);rail(corner,b)
 })
}
function onRail(x,z,margin=.23){
 if(!bkRails.length||Math.abs(x-campusOrigin[0]-140)>53||Math.abs(z-campusOrigin[1]+155)>43)return false;
 for(const {a,len,dx,dz} of bkRails){
  const u=x-a[0],v=z-a[1],t=clamp(u*dx+v*dz,0,len);
  if((u-t*dx)**2+(v-t*dz)**2<margin**2)return true
 }
 return false
}
function gateTablet(F,box,x,y,z,index,r){
 box(x,y-.134,2*r+.046,.268,z-.044,.05,gateGold);
 const S=(j,k)=>vertex(F(x+r*j,y+.116*k,z+.012),j<0?.006:.994,(32*index+16-14.9*k)/512,gateSignLayer,white);
 S(-1,-1);S(1,-1);S(1,1);S(1,1);S(-1,1);S(-1,-1)
}
function drawRailGate(g){
 const {pos,w,index}=g,stone=[.73,.684,.59],dark=[.115,.143,.136],cap=limestoneGate;
 group(...g.front);
 const mid=.5,base=ground(...pos(mid));
 // Stone walls, from https://berkeley.yalecollege.yale.edu/. They follow the grade by bay.
 for(const {g:owner,a,b,len} of bkRails){
  if(owner!==g)continue;
  const n=Math.ceil(len/2.8),l=len/n;
  for(let i=0;i<n;i++){
   const start=i*l,x=start+l*.5,y=ground(...a)+(ground(...b)-ground(...a))*x/len;
   const f=landmarkFace(a,b,y),B=f.block;
   // Coursed stone with a flat coping and a small pierced panel in every other bay.
   const H=index===1?2.15:1.75;
   B(x,-.55,l+.02,H+.55,-.2,.4,stone,15);B(x,H,l+.04,.13,-.29,.58,cap);B(x,H-.12,l+.02,.1,-.23,.46,shade(cap,.92));
   if(i%2)for(const z of [-.215,.2]){B(x,H-.72,.62,.5,z,.015,shade(cap,.96));for(const k of [-1,1])B(x+k*.14,H-.62,.17,.3,z-.004,.023,dark)}
  }
 }
 const f=landmarkFace(pos(mid,-w),pos(mid,w),base);
 const B=(x,y,l,h,z,d,c=stone,t=13)=>f.block(x+w,y,l,h,z,d,c,t);
 const F=(x,y,z)=>f.pt(x+w,y,z);
 for(let sign of [-1,1]){
  let x=sign*(w+.31);
  B(x,-.5,.66,3.26,-.33,.66,stone,15);
  for(let [y,l,h] of [[.02,.82,.32],[.34,.76,.12],[2.32,.74,.12],[2.66,.8,.13],[2.79,.92,.1],[2.89,.65,.12]])B(x,y,l,h,-l/2,l,cap);
  B(x,3.01,.32,.18,-.16,.32,dark);
  B(x,3.19,.285,.41,-.142,.285,[1,.82,.48]);
  B(x,3.6,.44,.07,-.22,.44,dark);
  f.finial(w+x,3.67,0,.43,.23);
  for(let j of [-1,1])for(let k of [-1,1])B(x+j*.14,3.17,.033,.44,k*.14-.015,.03,dark);

 }
 gateTablet(F,B,w+.31,1.47,.35,index,.304)
}
