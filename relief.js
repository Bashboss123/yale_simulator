// Project the sill and lintel courses painted in facadePixels into the street.
// Prioritize campus buildings and their immediate neighbours on walking routes.
// Recompute the budget when campusPlan installs a fresh set of outlines.
let reliefBudgets=new WeakMap();
function buildRelief(o,y,top){
 if(!o.fabric||o.fabric.detail!=='Neighborhood'||o.fabric.id===32||broadwayRecords.has(o.mapRecord))return;
 if(!reliefBudgets.has(o)){
  reliefBudgets=new WeakMap();
  const rank=[];
  for(const b of buildings){
   reliefBudgets.set(b,0);
   if(!b.campus||b.min||b.h<4.1)continue;
   const [x,z]=center(b.p),d=Math.min(...sites.map(s=>Math.hypot(x-s[4],z-s[5])));
   if(b.t===0||d<155)rank.push({b,score:d+(b.t===0?0:90)+(b.name?0:60)})
  }
  rank.sort((a,b)=>a.score-b.score);
  // Exact upper bound of 80,000 triangles, independent of rendering order.
  let remaining=80000;
  for(const {b} of rank){
   const allowance=Math.min(remaining,b.t===0?280:120);
   if(!allowance)break;
   reliefBudgets.set(b,allowance);remaining-=allowance
  }
 }
 return
}
function oldRelief(o,y,top){
 let left=reliefBudgets.get(o);
 if(!left)return;
 const {id,tint}=o.fabric,h=top-y,rows=Math.max(1,Math.round(h/4.15)),step=h/rows;
 const trim=(id===28?[.38,.45,.48]:id===29?[.72,.7,.64]:id===30?[.94,.91,.84]:
             id===27?[.63,.6,.54]:id===31?[.82,.73,.62]:[.84,.81,.73]).map((c,i)=>c*tint[i]);
 const edges=scienceEdges(o.p,y).filter(f=>f.len>=4).sort((a,b)=>b.len-a.len);
 const main=edges[0],profiles=[];
 for(const f of edges){
  const L=f.len,a=f.pt(0,0),b=f.pt(L,0);
  // The wall texture starts a fresh repeat at each side of a passage.
  // Skip these edges completely to preserve the stone gate surrounds.
  const runs=wallRuns([a[0],a[2]],[b[0],b[2]],L);
  if(runs.length!==1||runs[0][2])continue;
  const bays=Math.max(1,Math.round(L/3.65)),span=L/bays;
  profiles.push({f,L,bays,span});
  if(profiles.length===4)break
 }
 // Emit unsplit, constant-colour facets. Rear faces sit inside the wall.
 function course(f,x,z,w,v,depth,c,ends=true){
  const l=x-w*.5,r=x+w*.5,p=f.pt;
  function plane(a,b,d,e,s){
   const color=shade(c,s);
   for(const q of [a,b,d,d,e,a])vertex(q,0,0,13,color)
  }
  const A=p(l,z,depth),B=p(r,z,depth),C=p(r,z+v,depth),D=p(l,z+v,depth);
  const E=p(l,z),F=p(r,z),G=p(r,z+v),J=p(l,z+v);
  plane(A,B,C,D,.92);plane(D,C,G,J,1.12);plane(E,F,B,A,.49);
  if(ends){plane(E,A,D,J,.67);plane(B,F,G,C,.78)}
  left-=ends?10:6
 }
 for(const {f,L} of profiles){
  if(left<10)return;
  course(f,L/2,h-.23,L+.06,.15,.29,trim)
 }
 // Each pass finishes a complete row before taking on another floor.
 const specs={25:[413,360,274],26:[418,220,71],27:[396,414,55],30:[402,262,82],31:[413,400,227]};
 for(let row=0;row<Math.min(4,rows);row++)for(const {f,L,bays,span} of profiles){
  const base=row*step;
  if(id===28||id===29||id===38||id===39){
   if(left<12)continue;
   for(const v of (id===28?[421,487]:id===38?[94,368]:id===39?[8,481]:[111,406]))course(f,L/2,base+step*(1-v/512)-.07,L,.09,v===111?.33:.185,trim,false);
   continue
  }
  const [sill,width,head]=specs[id];
  if(left<bays*10)continue;
  const lintels=left>=bays*20&&row===0;
  for(let k=0;k<bays;k++){
   if(!row&&f===main&&L<80&&k===Math.floor(bays*.5))continue;
   const x=(k+.5)*span,w=span*width/512;
   course(f,x,base+step*(1-sill/512)-.135,w,.135,.205,trim);
   if(lintels)course(f,x,base+step*(1-head/512)-.085,w*.94,.106,.113,trim)
  }
 }
}
