// Broadleaf and conifer models. Limbs grow toward scattered points inside a crown
// outline, so each fork, gap and leaning limb comes from the space it had to fill.
// Everything is in units of the tree's height.
const treeForms=[
 {seed:41,cell:0,fork:.2,points:300,wide:.37,middle:.62,tall:.375,lobes:.2,lean:.012,twig:.115},   // round oak
 {seed:97,cell:1,fork:.25,points:300,wide:.36,middle:.67,tall:.325,lobes:.16,lean:-.01,twig:.11,vase:true}, // elm
 {seed:7,conifer:true},
 {seed:233,cell:0,fork:.26,points:290,wide:.32,middle:.635,tall:.365,lobes:.27,lean:-.02,twig:.11},  // taller, looser oak
 {seed:389,cell:1,fork:.17,points:310,wide:.42,middle:.6,tall:.37,lobes:.24,lean:.02,twig:.115}     // broad maple
];
const treeAlternates=[[0,3],[1,4],[2]];
function treeRandom(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
// Grow the limbs of one broadleaf tree. Returns nodes: place, parent, thickness, children.
function growLimbs(o){
 const rand=treeRandom(o.seed),pull=[],nodes=[],ph=rand()*6.28,step=.026;
 while(pull.length<o.points){
  const x=rand()*2-1,y=rand()*2-1,z=rand()*2-1,r=Math.hypot(x,y,z);if(r>1||r<.32)continue;
  const a=Math.atan2(z,x),edge=1-o.lobes*(.5+.5*Math.sin(3*a+ph+y*2.6))-.5*o.lobes*(.5+.5*Math.sin(5*a-ph*2+y*5)),k=edge*Math.pow(r,-.42);
  let X=x*k*o.wide,Y=o.middle+y*k*o.tall,Z=z*k*o.wide;
  if(o.vase){const t=clamp((Y-.34)/.5,0,1);X*=.45+.62*t;Z*=.45+.62*t}else if(y<-.3){X*=1.08;Z*=1.08}
  pull.push([X,Y,Z])
 }
 const add=(x,y,z,parent)=>{const n={x,y,z,parent,kids:[],r:0};if(parent)parent.kids.push(n);nodes.push(n);return n};
 let at=add(0,-.02,0,null);
 for(let y=.012;y<o.fork;y+=step)at=add(o.lean*Math.sin(y*9)+at.x*.4,y,.6*o.lean*Math.sin(y*13+ph),at);
 let left=pull;
 for(let turn=0;turn<70&&left.length;turn++){
  const wants=new Map();
  for(const p of left){
   let best=null,near=turn<4?9:.16;
   for(const n of nodes){if(n.y<o.fork-.05)continue;const d=(p[0]-n.x)**2+(p[1]-n.y)**2+(p[2]-n.z)**2;if(d<near){near=d;best=n}}
   if(!best)continue;
   const d=Math.sqrt(near)||1,w=wants.get(best)||[0,0,0];w[0]+=(p[0]-best.x)/d;w[1]+=(p[1]-best.y)/d;w[2]+=(p[2]-best.z)/d;wants.set(best,w)
  }
  const fresh=[];
  for(const [n,w] of wants){
   // Limbs keep some of the direction they had, and lift a little toward the light.
   const q=n.parent,ax=q?(n.x-q.x)/step:0,ay=q?(n.y-q.y)/step:1,az=q?(n.z-q.z)/step:0,l=Math.hypot(...w)||1;
   let x=w[0]/l+.55*ax+.24*(rand()-.5),y=w[1]/l+.55*ay+.1+.24*(rand()-.5),z=w[2]/l+.55*az+.24*(rand()-.5);const k=step/Math.hypot(x,y,z);
   x=n.x+x*k;y=n.y+y*k;z=n.z+z*k;
   if(n.kids.length>2||n.kids.some(c=>Math.hypot(c.x-x,c.y-y,c.z-z)<step*.45))continue;
   fresh.push(add(x,y,z,n))
  }
  if(!fresh.length)break;
  left=left.filter(p=>!fresh.some(n=>(p[0]-n.x)**2+(p[1]-n.y)**2+(p[2]-n.z)**2<.0019))
 }
 for(let i=nodes.length-1;i>=0;i--){
  const n=nodes[i];n.r=n.kids.length?Math.pow(n.kids.reduce((s,c)=>s+Math.pow(c.r,2.35),0),1/2.35)*1.004:.0017
 }
 const scale=.0205/nodes[1].r;for(const n of nodes){n.r*=scale;n.r*=1+1.15*Math.exp(-Math.max(0,n.y)*38)}
 return nodes
}
function treeModels(){
 const vertices=[],models=[],tau=2*Math.PI;
 // A tapering limb along a chain of nodes, with rings that share their corners.
 function limb(chain,sides){
  let ux=1,uy=0,uz=0;const rings=[];let along=0;
  chain.forEach((n,i)=>{
   const p=chain[Math.max(0,i-1)],q=chain[Math.min(chain.length-1,i+1)];let dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
   // Carry the last ring's side direction along, so the limb does not twist.
   let k=ux*dx+uy*dy+uz*dz;ux-=k*dx;uy-=k*dy;uz-=k*dz;l=Math.hypot(ux,uy,uz);if(l<.01){ux=dy;uy=-dx;uz=0;l=Math.hypot(ux,uy)||1}ux/=l;uy/=l;uz/=l;
   const vx=dy*uz-dz*uy,vy=dz*ux-dx*uz,vz=dx*uy-dy*ux;if(i)along+=Math.hypot(n.x-chain[i-1].x,n.y-chain[i-1].y,n.z-chain[i-1].z);
   const ring=[];
   for(let j=0;j<=sides;j++){
    const t=tau*j/sides,c=Math.cos(t),s=Math.sin(t),flare=n.y<.04?1+.24*Math.sin(5*t+1)*clamp(1-n.y/.04,0,1):1,r=(i===chain.length-1&&!n.kids.length?.35:1)*n.r*flare,
     g=clamp(1.02+.3*(uy*c+vy*s)-.35*clamp(1-Math.hypot(n.x,n.z)/.3,0,1)*clamp((n.y-.4)/.3,0,1),.45,1.4);
    ring.push([n.x+r*(c*ux+s*vx),n.y+r*(c*uy+s*vy),n.z+r*(c*uz+s*vz),j/sides*Math.max(.12,n.r*22),along*1.2,14,.52*g,.465*g,.40*g])
   }
   rings.push(ring)
  });
  for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){const a=rings[i-1][j],b=rings[i-1][j+1],c=rings[i][j],d=rings[i][j+1];vertices.push(...a,...c,...b,...b,...c,...d)}
 }
 function limbs(nodes,least,skip,sides){
  const starts=[[null,nodes[0]]];
  while(starts.length){
   const [from,first]=starts.pop(),chain=from?[{...from,r:Math.min(from.r,first.r*1.15)}]:[];let n=first,k=0;
   for(;;){
    const kids=n.kids.slice().sort((a,b)=>b.r-a.r),end=!kids.length||kids[0].r<least;
    if(end||kids.length>1&&!skip||k++%(skip?skip+1:n.r>.009?1:2)===0||n===first)chain.push(n);
    for(const c of kids.slice(1))if(c.r>=least)starts.push([n,c]);
    if(end)break;n=kids[0]
   }
   if(chain.length>1){const r=chain[Math.min(1,chain.length-1)].r;limb(chain,sides?sides(r):r>.012?9:r>.006?6:r>.0032?4:3)}
  }
 }
 // A leafy twig on a flat card. It starts at a limb and lies along "way".
 function card(x,y,z,way,roll,long,wide,light,cell){
  let [dx,dy,dz]=way,l=Math.hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;
  let ax=dz,ay=0,az=-dx;l=Math.hypot(ax,az);if(l<.05){ax=1;az=0;l=1}ax/=l;az/=l;
  const bx=dy*az-dz*ay,by=dz*ax-dx*az,bz=dx*ay-dy*ax,c=Math.cos(roll)*wide,s=Math.sin(roll)*wide;
  const wx=ax*c+bx*s,wy=ay*c+by*s,wz=az*c+bz*s,U=(cell%2)*.5,V=(cell>>1)*.5;
  const at=(e,f)=>[x+dx*long*f+wx*e,y+dy*long*f+wy*e,z+dz*long*f+wz*e,U+(e>0?.492:.008),V+(f>.5?.008:.492),leafCard,light*(f>.5?1.05:.9),0,0];
  const a=at(-1,-.06),b=at(1,-.06),d=at(1,.94),e=at(-1,.94);vertices.push(...a,...b,...d,...d,...e,...a)
 }
 for(const form of treeForms){
  const levels=[],rand=treeRandom(form.seed*31+5);
  if(form.conifer){
   for(const level of [0,1,2]){
    const first=vertices.length/9,tiers=[8,12,19][level],turn=treeRandom(form.seed);
    limb([{x:0,y:-.02,z:0,r:.022,kids:[1]},{x:0,y:.05,z:0,r:.015,kids:[1]},{x:0,y:.5,z:0,r:.009,kids:[1]},{x:0,y:.97,z:0,r:.002,kids:[]}],[4,5,8][level]);
    for(let k=0;k<tiers;k++){
     const t=(k+.5)/tiers,h=.1+.84*t,reach=(.235*Math.pow(1-t,.82)+.03),m=Math.max(3,Math.round([5,6,8][level]*(1-.5*t)));
     for(let j=0;j<m;j++){
      const a=(j+.5*(k%2)+.3*turn())*tau/m+k*.9,droop=-.34+.62*t+.14*(turn()-.5),l=reach*(.84+.3*turn()),light=(.62+.5*t)*(.88+.24*turn());
      const way=[Math.cos(a),droop,Math.sin(a)];
      card(way[0]*.01,h,way[2]*.01,way,.32,l,l*[.62,.55,.46][level],light,2);
      if(level)card(way[0]*.01,h-.004,way[2]*.01,way,-.5+Math.PI,l*.95,l*.42,light*.84,2)
     }
    }
    card(0,.9,0,[.02,1,0],0,.1,.03,1.15,2);card(0,.9,0,[0,1,.02],1.57,.1,.03,1.1,2);
    levels.push({first,count:vertices.length/9-first})
   }
   models.push(levels);continue
  }
  const nodes=growLimbs(form),twigs=[];
  // Leaves hang on the thin outer wood. Those deep inside the crown are darker.
  let low=9,high=0,span=0;for(const n of nodes)if(!n.kids.length){low=Math.min(low,n.y);high=Math.max(high,n.y);span=Math.max(span,Math.hypot(n.x,n.z))}
  nodes.forEach((n,i)=>{
   if(n.r>.0042||n.y<form.fork+.03||!n.parent)return;
   const tip=!n.kids.length,q=n.parent,out=Math.hypot(n.x,(n.y-form.middle)*.95,n.z)/.36;
   if(!tip&&i%2)return;
   const way=[(n.x-q.x)/.026+1.0*n.x+(rand()-.5)*(tip?.8:1.8),(n.y-q.y)/.026+.18+(rand()-.5)*(tip?.6:1.2),(n.z-q.z)/.026+1.0*n.z+(rand()-.5)*(tip?.8:1.8)];
   const light=clamp(.34+.52*out+.34*(n.y-low)/(high-low),.4,1.2)*(.86+.28*rand());
   twigs.push({n,way,tip,light,roll:rand()*tau,size:form.twig*(tip?1:.86)*(.8+.42*rand()),bend:rand()})
  });
  for(const level of [0,1,2]){
   const first=vertices.length/9;
   if(level===2){
    limbs(nodes,.0019,0,null);
    for(const t of twigs){card(t.n.x,t.n.y,t.n.z,t.way,t.roll,t.size,t.size*.5,t.light,form.cell);if(t.tip)card(t.n.x,t.n.y,t.n.z,[t.way[0]+.5*(t.bend-.5),t.way[1]-.25,t.way[2]-.5*(t.bend-.5)],t.roll+1.5,t.size*.9,t.size*.46,t.light*.93,t.bend>.7?3:form.cell)}
   }else if(level===1){
    limbs(nodes,.0052,2,r=>r>.012?6:r>.007?4:3);
    twigs.forEach((t,i)=>{if(i%2===0)card(t.n.x,t.n.y,t.n.z,t.way,t.roll,t.size*1.5,t.size*.85,t.light,form.cell)})
   }else{
    limbs(nodes,.0125,4,()=>3);
    const pick=twigs.filter((t,i)=>t.tip),every=Math.max(1,Math.floor(pick.length/34));
    pick.forEach((t,i)=>{if(i%every===0){const s=form.twig*2.5;card(t.n.x*.78,t.n.y-.05,t.n.z*.78,[t.n.x,t.n.y-form.middle+.15,t.n.z],t.roll,s,s*.62,t.light,form.cell)}})
   }
   levels.push({first,count:vertices.length/9-first})
  }
  models.push(levels)
 }
 return {vertices:new Float32Array(vertices),models}
}
