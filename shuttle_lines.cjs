// Turn Yale's published shuttle routes into paths on the game's own streets.
// Input: the two JSON files that https://yale.downtownerapp.com/routes loads,
// routes_routes.php and routes_stops.php. Output: shuttle-lines.js.
//   node shuttle_lines.cjs routes.json stops.json
// Run it again after a rebuild with a newer download when Yale changes a line.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const [routeFile,stopFile]=process.argv.slice(2);
if(!stopFile)throw Error('Usage: node shuttle_lines.cjs routes.json stops.json');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
const out=[];
vm.runInNewContext(s+`
initGL=()=>{};start();
out.push(roadEdges.map(e=>[e.p[0]-campusOrigin[0],e.p[1]-campusOrigin[1],e.q[0]-campusOrigin[0],e.q[1]-campusOrigin[1],e.w,e.next.map(o=>roadEdges.indexOf(o))]),campusOrigin,R)
`,{...context,out});
const [raw,origin,R]=out;
const edges=raw.map(([a,b,c,d,w,next],i)=>{const len=Math.hypot(c-a,d-b);return {i,a,b,c,d,w,next,len,dx:(c-a)/len,dz:(d-b)/len}});
const lat0=41.309406,lon0=-72.929483,east=111320*Math.cos(lat0*Math.PI/180),north=111132;
const list=v=>typeof v==='string'?JSON.parse(v):v,xy=(lat,lon)=>[(lon-lon0)*east,(lat0-lat)*north];
const inside=([x,z])=>Math.abs(x+origin[0])<R-45&&Math.abs(z+origin[1])<R-45;
const routes=JSON.parse(fs.readFileSync(routeFile)),stops=new Map(JSON.parse(fs.readFileSync(stopFile)).map(q=>[q.id,q]));
const cells=new Map();
for(const e of edges)for(let t=0;t<=e.len+20;t+=20){
 const f=Math.min(t,e.len),k=Math.floor((e.a+f*e.dx)/40)+'/'+Math.floor((e.b+f*e.dz)/40);
 if(!cells.has(k))cells.set(k,new Set());cells.get(k).add(e)
}
function near([x,z],reach){
 const found=new Set(),I=Math.floor(x/40),J=Math.floor(z/40),n=Math.ceil(reach/40);
 for(let i=I-n;i<=I+n;i++)for(let j=J-n;j<=J+n;j++)for(const e of cells.get(i+'/'+j)||[])found.add(e);
 return [...found].map(e=>{
  const t=Math.max(0,Math.min(e.len,(x-e.a)*e.dx+(z-e.b)*e.dz)),u=x-e.a-t*e.dx,v=z-e.b-t*e.dz;
  return {e,t,d:Math.hypot(u,v),right:-u*e.dz+v*e.dx}
 }).filter(q=>q.d<reach)
}
// Shortest way along the streets from one position to every edge within reach.
function reachable({e,t},limit){
 const best=new Map(),via=new Map(),queue=[[e.len-t,e.i,-1]];
 const done=new Map();
 while(queue.length){
  let k=0;for(let i=1;i<queue.length;i++)if(queue[i][0]<queue[k][0])k=i;
  const [d,i]=queue.splice(k,1)[0];if(done.has(i)&&i!==e.i||d>limit)continue;done.set(i,d);
  for(const n of edges[i].next)if(!best.has(n)||d<best.get(n)){best.set(n,d);via.set(n,i);queue.push([d+edges[n].len,n])}
 }
 return {best,via}
}
function match(points){
 let states=null;const legs=[];
 function close(){
  if(!states?.length)return;
  let q=states.reduce((a,b)=>a.cost<b.cost?a:b);const chain=[];
  for(;q;q=q.prev)chain.push(q);chain.reverse();
  const run=[chain[0].e.i];
  for(let i=1;i<chain.length;i++)for(const k of chain[i].hop)run.push(k);
  if(chain.length>8)legs.push(run);states=null
 }
 for(const {p,h} of points){
  const options=near(p,34).map(q=>({...q,own:(q.d/9)**2/2+2.6*(1-(q.e.dx*h[0]+q.e.dz*h[1]))})).filter(q=>q.own<9);
  if(!options.length||!inside(p)){if(!inside(p)||(states&&++states.miss>5))close();continue}
  if(!states){states=options.map(q=>({...q,cost:q.own,prev:null,hop:[],p}));states.miss=0;continue}
  const next=[];
  const step=Math.hypot(p[0]-states[0].p[0],p[1]-states[0].p[1]);
  const maps=states.map(a=>reachable(a,step*2+130));
  for(const q of options){
   let best=null;
   states.forEach((a,k)=>{
    let way,hop=[];
    if(a.e===q.e&&q.t>=a.t-4)way=Math.max(0,q.t-a.t);
    else if(maps[k].best.has(q.e.i)){way=maps[k].best.get(q.e.i)+q.t;for(let i=q.e.i,n=0;n<60;n++){hop.unshift(i);i=maps[k].via.get(i);if(i===a.e.i||i===undefined)break}}
    else return;
    const cost=a.cost+Math.abs(way-step)/7+q.own;
    if(!best||cost<best.cost)best={...q,cost,prev:a,hop,p}
   });
   if(best)next.push(best)
  }
  if(next.length){next.miss=0;states=next}else if(++states.miss>5)close()
 }
 close();return legs
}
function trace(route){
 const v=list(route.path),line=[];for(let i=0;i<v.length;i+=2)line.push(xy(v[i],v[i+1]));
 line.push(line[0]);const points=[];
 for(let i=1;i<line.length;i++){
  const [a,b]=[line[i-1],line[i]],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.5)continue;
  const h=[(b[0]-a[0])/len,(b[1]-a[1])/len],n=Math.max(1,Math.round(len/22));
  for(let k=0;k<n;k++)points.push({p:[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],h})
 }
 // Start just after a gap at the edge of the map, so a leg is never cut in two.
 const gap=points.findIndex((q,i)=>inside(q.p)&&!inside(points[(i+points.length-1)%points.length].p));
 const loop=gap<0;if(!loop)points.unshift(...points.splice(gap));else points.push(...points.slice(0,14));
 let legs=match(points);
 if(loop&&legs.length===1){
  // Close the loop where the end runs over the beginning again.
  const run=legs[0],n=Math.min(40,run.length>>2);let cut=null;
  for(let i=run.length-1;i>run.length-n&&!cut;i--)for(let j=0;j<n;j++)if(run[i]===run[j]&&(cut===null||i-j>cut[1]-cut[0]))cut=[j,i];
  if(cut)legs=[run.slice(cut[0],cut[1])];else console.error('no seam in',route.name)
 }
 return {legs,loop}
}
// Put the stops on the route in their published order. Try every starting stop.
function place(route,legs){
 const calls=list(route.stops).map(i=>stops.get(i)).filter(Boolean).map(q=>({name:q.name,id:q.id,p:xy(q.lat,q.lon)})).filter(q=>inside(q.p));
 const seq=[];let m=0;legs.forEach((run,leg)=>run.forEach((i,k)=>{seq.push({e:edges[i],leg,k,m});m+=edges[i].len}));
 const spots=calls.map(c=>seq.map(q=>{
  const e=q.e,t=Math.max(4,Math.min(e.len-3,(c.p[0]-e.a)*e.dx+(c.p[1]-e.b)*e.dz)),u=c.p[0]-e.a-t*e.dx,v=c.p[1]-e.b-t*e.dz,d=Math.hypot(u,v),right=-u*e.dz+v*e.dx;
  return {...q,t,at:q.m+t,cost:(d/12)**2+(right<-3?2.5:0),d}
 }).filter(q=>q.d<60&&q.e.len>8));
 let win=null;
 for(let r=0;r<calls.length;r++){
  let states=[{at:-1,cost:0,prev:null}];
  for(let i=0;i<calls.length;i++){
   const options=spots[(i+r)%calls.length],next=[];
   for(const q of options){let best=null;for(const a of states)if(q.at>a.at+25&&(!best||a.cost+q.cost<best.cost))best={...q,call:calls[(i+r)%calls.length],cost:a.cost+q.cost,prev:a};if(best)next.push(best)}
   // A published stop that the route doesn't pass is left out, at a price.
   for(const a of states)next.push({...a,cost:a.cost+14});
   states=next.sort((a,b)=>a.cost-b.cost).slice(0,60)
  }
  if(!win||states[0].cost<win.cost)win=states[0]
 }
 const chain=[];for(let q=win;q&&q.call;q=q.prev)chain.unshift(q);
 return {chain,missed:calls.filter(c=>!chain.some(q=>q.call===c)).map(c=>c.name)}
}
const wanted=[[1,'Blue'],[2,'Orange'],[3,'Red'],[19,'Brown'],[15,'Gold']];
const text=[],tidy=v=>Math.round(v*100)/100;
for(const [id,name] of wanted){
 const route=routes.find(r=>r.id===id),{legs,loop}=trace(route),{chain,missed}=place(route,legs);
 const len=legs.map(run=>Math.round(run.reduce((s,i)=>s+edges[i].len,0)));
 console.log(name,'legs',len,loop?'loop':'leaves the map','stops',chain.length,'worst',Math.max(...chain.map(q=>q.d)).toFixed(0),'m','missed',missed.join('; ')||'none');
 const n=parseInt(route.color,16),color=[n>>16,n>>8&255,n&255].map(v=>tidy(v/255));
 // A closed line stays on the map all the way round. The others leave it and come back.
 text.push(' '+JSON.stringify({name,hours:route.description,color,closed:loop&&legs.length===1,legs:legs.map((run,leg)=>({
  nodes:run.flatMap((i,k)=>k?[tidy(edges[i].c),tidy(edges[i].d)]:[tidy(edges[i].a),tidy(edges[i].b),tidy(edges[i].c),tidy(edges[i].d)]),
  stops:chain.filter(q=>q.leg===leg).map(q=>[q.call.name.trim(),q.k,tidy(q.t/q.e.len)])})).filter(g=>g.stops.length)}))
}
fs.writeFileSync('shuttle-lines.js','// Yale Shuttle weekday lines and stops, from https://yale.downtownerapp.com/routes on December 25, 2026.\n// Written by shuttle_lines.cjs. Nodes are metres east and south on the campus map.\nconst shuttleLines=[\n'+text.join(',\n')+'\n];\n');
console.log(fs.statSync('shuttle-lines.js').size,'bytes')
