// Inside Davenport: every floor of the entries, as the housing plans draw them. The player walks
// in the college's own frame, x along York Street's depth (u) and z along its length (v), with
// heights above the first floor. Stairs are climbed step by step and floors share one frame, so
// nothing is swapped on the way up. Furniture, colors and heights are estimated.
const houseStory=3,houseHigh=2.72,houseAngle=Math.atan2(dcS,dcC);
const housePt=q=>q*.05;
const houseU=i=>-138+i*.05,houseV=j=>-36+j*.05;
let houseFloors=[],houseStairs=null;
function houseStairList(){
 return houseStairs??=Object.entries(dcPlans.stairs).map(([k,d])=>({k,d,mid:(d[1]+d[2])/2,far:Math.sign(d[5]-d[3]),x0:d[0]?d[1]:Math.min(d[11],d[5],d[10]),x1:d[0]?d[2]:Math.max(d[11],d[5],d[10]),z0:d[0]?Math.min(d[11],d[5],d[10]):d[1],z1:d[0]?Math.max(d[11],d[5],d[10]):d[2]}))
}
const houseStairAt=(x,z,m=0)=>houseStairList().find(s=>x>=s.x0-m&&x<=s.x1+m&&z>=s.z0-m&&z<=s.z1+m);
// Height above the first floor at a spot on floor f, and the floor it then belongs to. Null is no footing.
function houseLevel(x,z,f,from){
 const base=(f-1)*houseStory,s=houseStairAt(x,z);
 if(!s)return [base,f];
 const [ax,,,n,t,e,side,lo,hi,r0,r1]=s.d;if(f<lo||f>hi)return [base,f];
 const along=ax?z:x,over=(ax?x:z)-s.mid,g=s.far,down=over*side>0,past=(along-n)*g,run=(t-n)*g;
 // The lowest flight is straight, and comes down beside a passage.
 if(down&&(f===lo||f===lo+1)){
  const q=clamp((along-r0)*g/((r1-r0)*g),0,1);
  if(q<=0)return [base,f];
  const h=lo*houseStory-q*houseStory;
  if(q>=1)return f===lo||from===undefined||from<h+.6?[(lo-1)*houseStory,lo]:null;
  return [h,q>.5?lo:lo+1]
 }
 if(past<=0)return [base,f];
 if(f===lo)return [base,f];
 if(past>=run){
  if(down)return [base-houseStory/2,f];
  return f<hi?[base+houseStory/2,f]:null
 }
 const q=past/run*houseStory/2;
 return down?[base-q,f]:f<hi?[base+q,f]:null
}
function houseStep(x,z,f,h){
 // Crossing the landing changes floor.
 const s=houseStairAt(x,z);let best=null;
 for(const k of s?[f,f+1,f-1]:[f]){
  if(k<1||k>6)continue;const q=houseLevel(x,z,k,h);
  if(q&&(!best||Math.abs(q[0]-h)<Math.abs(best[0]-h)-.01))best=q
 }
 return best
}
// The suites' fireplaces, where the plans show a recess in the wall. Each stands a little forward.
const hearthOut=.22;
function houseHearths(f){
 const H=houseFloors[f]??={};return H.hearths??=dcPlans.floors[f-1].hearths.map(([x,z,nx,nz])=>({x,z,nx,nz,w:.72,room:houseZones(f).find(o=>Math.abs(x+nx*.5-o.x)<o.w/2&&Math.abs(z+nz*.5-o.z)<o.d/2)}))
}
const houseFur=f=>dcPlans.floors[f-1].fur;
// Free floor as a grid of tenths of a metre: 0 wall, 1 open, 2 furniture.
function houseGrid(f){
 const H=houseFloors[f]??={};if(H.grid)return H;
 const W=1400,D=800,g=new Uint8Array(W*D),P=dcPlans.floors[f-1],rows=Array.from({length:D},()=>[]);
 for(const l of P.loops)for(let i=1;i<l.length;i+=2){
  const k=i+2<l.length?i+2:1,x0=l[i]/2,y0=l[i+1]/2,x1=l[k]/2,y1=l[k+1]/2;if(y0===y1)continue;
  const a=Math.min(y0,y1),b=Math.max(y0,y1);for(let j=Math.ceil(a-.5);j+.5<b;j++)rows[j].push(x0+(x1-x0)*(j+.5-y0)/(y1-y0))
 }
 for(let j=0;j<D;j++){const r=rows[j].sort((a,b)=>a-b);for(let i=0;i+1<r.length;i+=2)for(let q=Math.ceil(r[i]-.5);q+.5<r[i+1];q++)g[j*W+q]=1}
 for(const [t,x,y,a,w,d] of houseFur(f)){
  const W2=(a%2?d:w)/4,D2=(a%2?w:d)/4,cx=x/4,cy=y/4;
  for(let j=Math.ceil(cy-D2-.5);j+.5<cy+D2;j++)for(let i=Math.ceil(cx-W2-.5);i+.5<cx+W2;i++)if(g[j*W+i])g[j*W+i]=2
 }
 const fill=(x0,z0,x1,z1)=>{for(let j=Math.round((z0+36)*10);j<Math.round((z1+36)*10);j++)for(let i=Math.round((x0+138)*10);i<Math.round((x1+138)*10);i++)if(g[j*W+i])g[j*W+i]=2};
 for(const o of houseHearths(f)){const a=o.nx?.13:.64,b=o.nx?.64:.13;fill(o.x+o.nx*.12-a,o.z+o.nz*.12-b,o.x+o.nx*.12+a,o.z+o.nz*.12+b)}
 // Nobody should catch on a door frame.
 for(const [cx,cy,ax,w,t] of P.doors){
  const a=Math.max(w/4,4),b=t/4,x=cx/4,y=cy/4,X=ax?b:a,Z=ax?a:b;
  for(let j=Math.round(y-Z);j<y+Z;j++)for(let i=Math.round(x-X);i<x+X;i++)if(i>=0&&j>=0&&i<W&&j<D&&!g[j*W+i])g[j*W+i]=1
 }
 // Wardrobes and bookcases, which reach over the camera's head.
 H.talls=houseFur(f).filter(([t])=>t===5||t===2||t===11).map(([t,cx,cy,a,w,d])=>{const x=houseU(cx/2),y=houseV(cy/2),p=(a%2?d:w)*.025+.12,q=(a%2?w:d)*.025+.12;return [x-p,y-q,x+p,y+q]}).concat(houseHearths(f).map(o=>{const a=o.nx?.42:.72,b=o.nx?.72:.42;return [o.x-a,o.z-b,o.x+a,o.z+b]}));
 // Doorways and the leaves standing open beside them, for the camera to stay under and out of.
 H.heads=P.doors.map(([cx,cy,ax,w,t])=>{const a=w*.025+.06,b=Math.min(.6,t*.05)/2+.1,x=houseU(cx/2),y=houseV(cy/2);return ax?[x-b,y-a,x+b,y+a]:[x-a,y-b,x+a,y+b]});
 H.leaves=P.doors.filter(q=>q[6]).map(([cx,cy,ax,w,t,e,s])=>{const W=w*.05,T=Math.min(.6,t*.05),j=e*(W/2-.03),d=s*(T/2+W/2),x=houseU(cx/2)+(ax?d:j),y=houseV(cy/2)+(ax?j:d),p=ax?W/2:.1,q=ax?.1:W/2;return [x-p,y-q,x+p,y+q]});
 H.grid=g;return H
}
const houseCell=(f,x,z)=>{const i=Math.floor((x+138)*10),j=Math.floor((z+36)*10);return i<0||j<0||i>=1400||j>=800?0:houseGrid(f).grid[j*1400+i]};
const houseIn=(L,x,z)=>L.some(q=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]);
function houseOpen(x,z,f,r=.2,tall=true){
 const shut=(q,a)=>!houseCell(f,x+q*Math.cos(a),z+q*Math.sin(a));
 if(shut(0,0))return false;
 if(tall){if(houseCell(f,x,z)===2)return false;for(let k=0;k<8;k++)if(houseCell(f,x+.14*Math.cos(k*PI/4),z+.14*Math.sin(k*PI/4))===2)return false}
 // Two rings, because some partitions are only a tenth of a metre thick.
 for(let k=0;k<8;k++)if(shut(r,k*PI/4)||shut(r/2,k*PI/4))return false;
 return true
}
// The railing between two flights.
function houseRail(x,z,f){
 const s=houseStairAt(x,z);if(!s)return false;
 const [ax,,,n,t,e,side,lo,hi,r0,r1]=s.d,along=ax?z:x,over=Math.abs((ax?x:z)-s.mid);if(f<lo||f>hi||over>.19)return false;
 const q=(along-n)*s.far;
 if(f<=lo+1&&(along-r0)*s.far>-.05&&(along-r1)*s.far<.1&&f===lo)return true;
 return q>-.05&&q<(t-n)*s.far+.05
}
function houseClear(d,x,z){
 const q=houseStep(x,z,d.level,d.high);if(!q||Math.abs(q[0]-d.high)>.42)return false;
 return houseOpen(x,z,q[1])&&!houseRail(x,z,q[1])
}
function houseZones(f){
 const H=houseFloors[f]??={};if(H.zones)return H.zones;
 const near=(x,z)=>{let b=null,g=1e9;for(const s of houseStairList())if(f>=s.d[7]&&f<=s.d[8]){const q=Math.hypot(x-(s.x0+s.x1)/2,(z-(s.z0+s.z1)/2)*1.4);if(q<g){g=q;b=s}}return b?.k||'D'};
 const names=['Bedroom','Common room','College office','Seminar room','Study','Davenport Library','Lounge','Landing','Bathroom','Stairs','Closet','Hallway','Hallway'];
 const z=dcPlans.floors[f-1].rooms.map(([k,a,b,c,e,name,own,part])=>{const x0=houseU(a),z0=houseV(b),x1=houseU(c),z1=houseV(e),x=(x0+x1)/2,y=(z0+z1)/2;return {x,z:y,w:x1-x0,d:z1-z0,name:name||(x>-34&&x<-11.7&&y>-20.5&&y<-14?'Entry D':'Entry '+(own||near(x,y)))+' · '+names[k],kind:k,part}});
 for(const s of houseStairList())if(f>=s.d[7]&&f<=s.d[8])z.push({x:(s.x0+s.x1)/2,z:(s.z0+s.z1)/2,w:s.x1-s.x0,d:s.z1-s.z0,name:'Entry '+s.k+' · Stairs',kind:9});
 return H.zones=z.sort((a,b)=>a.w*a.d-b.w*b.d)
}
const houseName=d=>[0,.3,.7].map(m=>houseZones(d.level).find(o=>Math.abs(d.x-o.x)<o.w/2+m&&Math.abs(d.z-o.z)<o.d/2+m)).find(Boolean)?.name||'Hallway';
// A floor level with the stairwells left out, as rectangles.
function houseSheets(f,ceiling){
 let R=dcPlans.areas[f-1].map(([a,b,c,d])=>[Math.min(a,c),Math.min(b,d),Math.max(a,c),Math.max(b,d)]);
 for(const s of houseStairList()){
  const [ax,a,b,n,t,e,side,lo,hi,r0,r1]=s.d;if(ceiling?f<lo||f>=hi:f<=lo||f>hi)continue;
  const p=ax?[a,Math.min(n,e),b,Math.max(n,e)]:[Math.min(n,e),a,Math.max(n,e),b],N=[];
  for(const q of R){
   const [x0,y0,x1,y1]=q;if(p[2]<=x0||p[0]>=x1||p[3]<=y0||p[1]>=y1){N.push(q);continue}
   if(p[1]>y0)N.push([x0,y0,x1,p[1]]);if(p[3]<y1)N.push([x0,p[3],x1,y1]);
   const u=Math.max(y0,p[1]),v=Math.min(y1,p[3]);if(p[0]>x0)N.push([x0,u,p[0],v]);if(p[2]<x1)N.push([p[2],u,x1,v])
  }
  R=N
 }
 return R
}
function houseGeometry(f){
 const H=houseFloors[f]??={};if(H.mesh)return H;
 const P=dcPlans.floors[f-1],Y=(f-1)*houseStory,h=houseHigh,save=batch,lit=campusSky.night;batch=new Strip();
 const cream=[.93,.865,.73],trim=[.96,.95,.9],oak=[.6,.39,.2],maple=[.72,.5,.28],birch=[.86,.64,.38],pine=[.5,.33,.18],brown=[.25,.15,.095],walnut=[.3,.17,.09],black=[.07,.07,.08],navy=[.07,.12,.26],lamp=[1.9,1.65,1.25];
 const pane=ROOM_DAY.map((v,i)=>blend(v,[.05,.075,.14][i],lit)),haze=[.6,.76,.66].map((v,i)=>blend(v,[.035,.05,.08][i],lit));
 const Q=(a,b,c,d,col)=>quad(a,b,c,d,13,col),flat=(x0,z0,x1,z1,y,col)=>Q([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],col);
 const box=(x,z,y,w,d,t,col)=>{if(w>0&&d>0){cube(x,Y+y,z,w,d,t,13,col,0);flat(x-w/2,z-d/2,x+w/2,z+d/2,Y+y+t+.001,shade(col,1.08))}};
 // A round shape: r0 at the bottom, r1 at the top.
 const drum=(x,z,y,r0,r1,t,col,n=14)=>{for(let i=0;i<n;i++){const p=(j,r,v)=>[x+r*Math.cos(2*PI*j/n),Y+v,z+r*Math.sin(2*PI*j/n)];Q(p(i,r0,y),p(i+1,r0,y),p(i+1,r1,y+t),p(i,r1,y+t),shade(col,.94+.06*Math.cos(2*PI*i/n)));Q([x,Y+y,z],p(i,r0,y),p(i+1,r0,y),p(i+1,r0,y),col);Q([x,Y+y+t,z],p(i,r1,y+t),p(i+1,r1,y+t),p(i+1,r1,y+t),col)}};
 try{
  const zones=houseZones(f),spots=[],hearths=houseHearths(f);
  for(const r of houseSheets(f,false))flat(...r,Y,[.55,.53,.49]);
  for(const r of houseSheets(f,true))flat(...r,Y+h,[.95,.94,.9]);
  // Boards in the rooms, runners on the landings, tile in the bathrooms.
  for(const o of zones){
   const [x0,z0,x1,z1]=[o.x-o.w/2,o.z-o.d/2,o.x+o.w/2,o.z+o.d/2];if(o.kind===9||o.kind===7||o.kind>10)continue;
   if(o.kind===8){flat(x0,z0,x1,z1,Y+.014,[.82,.84,.83]);for(let x=x0+.3;x<x1;x+=.3)flat(x-.006,z0,x+.006,z1,Y+.02,[.62,.65,.66]);for(let z=z0+.3;z<z1;z+=.3)flat(x0,z-.006,x1,z+.006,Y+.02,[.62,.65,.66]);continue}
   if(o.kind===1||o.kind===6){
    // Wide old boards, with dark joints and nail heads.
    const n=Math.ceil(o.d/.2),y=Y+.014;for(let i=0;i<n;i++){const a=z0+i*.2,b=Math.min(z1,a+.2);flat(x0,a,x1,b,y,shade([.7,.48,.27],.93+.03*((i*7)%5)));flat(x0,a-.005,x1,a+.005,y+.002,[.4,.26,.14]);for(let k=0;k<3;k++){const q=x0+((i*1.37+k*1.9)%Math.max(.5,o.w));if(q<x1-.05){flat(q-.004,a,q+.004,b,y+.002,[.4,.26,.14]);for(const s of [.04,.16])flat(q+.03,a+s,q+.045,a+s+.015,y+.003,brown)}}}
    continue
   }
   const n=Math.ceil(o.d/.095),y=Y+.014;for(let i=0;i<n;i++){flat(x0,z0+i*.095,x1,Math.min(z1,z0+i*.095+.095),y,shade(o.kind>4?oak:maple,.86+.06*((i*7)%5)));const q=x0+(i*1.71)%Math.max(.5,o.w);flat(q,z0+i*.095,Math.min(x1,q+.008),Math.min(z1,z0+i*.095+.095),y+.002,[.32,.2,.1])}
  }
  for(const o of zones)if(o.kind!==5&&o.kind<12&&o.kind!==9&&!o.part&&o.w*o.d>1.6){drum(o.x,o.z,h-.05,.26,.26,.05,trim);drum(o.x,o.z,h-.13,.15,.235,.08,lamp)}
  for(const o of zones)if(o.kind===1&&!o.part&&Math.min(o.w,o.d)>2.5){const u=o.w>o.d,n=u?o.w:o.d;for(const k of [.2,.8])box(u?o.x-o.w/2+n*k:o.x,u?o.z:o.z-o.d/2+n*k,h-.2,u?.3:o.w,u?o.d:.3,.2,[.95,.94,.9])}
  for(const o of zones)if(o.kind===5)for(let z=o.z-o.d/2+1.3;z<o.z+o.d/2-.5;z+=3){box(o.x,z,h-.5,.5,.5,.16,lamp);box(o.x,z,h-.34,.03,.03,.34,[.5,.4,.22])}
  const roomy=(x,z)=>zones.find(o=>o.kind!==9&&Math.abs(x-o.x)<o.w/2&&Math.abs(z-o.z)<o.d/2),shafts=houseStairList().filter(s=>f>=s.d[7]&&f<=s.d[8]);
  // Walls. The open floor is on the left of each edge.
  P.loops.forEach((l,li)=>{
   const shelf=l[0],m=(l.length-1)/2,W=P.win[li];
   for(let i=0;i<m;i++){
    const k=(i+1)%m,x0=houseU(l[1+2*i]),z0=houseV(l[2+2*i]),x1=houseU(l[1+2*k]),z1=houseV(l[2+2*k]),L=Math.hypot(x1-x0,z1-z0);if(L<.01)continue;
    const ux=(x1-x0)/L,uz=(z1-z0)/L,nx=uz,nz=-ux,at=(s,y,d=0)=>[x0+ux*s+nx*d,Y+y,z0+uz*s+nz*d];
    const face=(s,t,a,b,d,col)=>Q(at(s,a,d),at(t,a,d),at(t,b,d),at(s,b,d),col),top=(s,t,y,a,b,col)=>Q(at(s,y,a),at(t,y,a),at(t,y,b),at(s,y,b),col);
    const tone=.9+.1*Math.abs(nx);
    if(shelf){
     face(0,L,0,2.1,0,walnut);if(L>.7)for(let r=0;r<5;r++){for(let s=.06;s<L-.1;){const w=.035+.03*((s*97|0)%3),t=.22+.02*((s*61|0)%4);face(s,Math.min(L-.05,s+w),.1+r*.39,.1+r*.39+t,.012,[[.42,.09,.08],[.08,.17,.3],[.1,.25,.16],[.5,.36,.15],[.3,.28,.26]][(s*131|0)%5]);s+=w+.006}face(0,L,.05+r*.39,.1+r*.39,.02,shade(oak,.8))}
     face(0,L,2.02,2.14,.03,oak);continue
    }
    const mx=(x0+x1)/2,mz=(z0+z1)/2,o=roomy(mx+nx*.15,mz+nz*.15);
    // The sides of a doorway belong to its frame.
    if(L<.9&&P.doors.some(([cx,cy,ax,w,t])=>{const a=Math.abs(mx-houseU(cx/2)),b=Math.abs(mz-houseV(cy/2));return ax?a<.03&&Math.abs(b-w*.025)<.04&&Math.abs(nz)>.9:b<.03&&Math.abs(a-w*.025)<.04&&Math.abs(nx)>.9})){face(0,L,0,2.08,0,shade(trim,tone));continue}
    const board=o?.kind===1&&hearths.find(q=>q.room===o&&nx*q.nx+nz*q.nz>.97&&Math.abs((x0-q.x)*q.nx+(z0-q.z)*q.nz)<.13);
    if(board){
     face(0,L,0,h,0,shade(pine,tone));const n=Math.max(1,Math.round(L/.27));for(let k=0;k<n;k++){face(L*k/n,L*(k+1)/n,0,h,.004,shade(pine,tone*(.86+.07*((k*5+i)%5))));if(k)face(L*k/n-.006,L*k/n+.006,0,h,.007,brown)}
     face(0,L,0,.14,.03,shade(pine,.8));face(0,L,h-.2,h-.02,.07,shade(pine,.95));top(0,L,h-.2,0,.07,shade(pine,.5));face(0,L,h-.27,h-.2,.035,shade(pine,1.15));continue
    }
    const shaft=shafts.find(s=>mx+nx*.2>s.x0&&mx+nx*.2<s.x1&&mz+nz*.2>s.z0&&mz+nz*.2<s.z1),suite=o&&o.kind===1,bed=o&&o.kind===0,pine_=o&&(o.kind===6||o.kind===5),hall=!shaft&&(!o||o.kind===7||o.kind>10),tile=o?.kind===8,col=shade(o?.kind===5?[.86,.83,.7]:cream,tone),low=pine_?shade([.43,.25,.13],tone):hall?shade([.17,.28,.3],tone):tile?shade([.78,.84,.84],tone):null,holes=[];
    if(!shaft)for(let j=0;j<W.length;j+=3)if(W[j]===i)holes.push([W[j+1]*.05,Math.min(L,W[j+2]*.05)]);
    const solid=(s,t)=>{if(t-s<.005)return;if(low){face(s,t,0,.95,0,low);face(s,t,.95,h,0,col);if(t-s>.25){face(s,t,.93,1.0,.03,pine_?shade(oak,.9):trim);top(s,t,1.0,0,.03,trim)}}else face(s,t,0,h,0,col);
     if(t-s>.12&&!shaft){face(s,t,0,.13,.022,pine_?shade([.43,.25,.13],.85):suite?shade(pine,.8):trim);top(s,t,.13,0,.022,trim);if(suite){const p=s<.01?-.035:s,q=t>L-.01?L+.035:t;face(p,q,.86,.94,.035,brown);top(p,q,.94,0,.035,brown);face(p,q,h-.1,h,.035,brown);top(p,q,h-.1,0,.035,brown)}else if(!bed)face(s,t,h-.09,h,.03,trim)}};
    // Bedrooms have a white band above the cream, boxed out from the wall.
    if(bed&&L>.1){const E=[.97,.965,.94];face(-.09,L+.09,h-.33,h,.09,shade(E,tone));top(-.09,L+.09,h-.33,0,.09,shade(E,.8))}
    let p=0;for(const [a,b] of holes){solid(p,a);p=b;
     const A=.72,B=2.32;face(a,b,0,A,0,low||col);face(a,b,B,h,0,col);const M=A+(B-A)*.36;face(a,b,A,M,-.06,haze);face(a,b,M,B,-.06,pane);
     for(const s of [a,b])Q(at(s,A),at(s,A,-.06),at(s,B,-.06),at(s,B),trim);
     const n=Math.max(2,Math.round((b-a)/.34)),q=5;for(let j=0;j<=n;j++){const s=a+(b-a)*j/n,w=j%n?.011:.05;face(Math.max(a,s-w),Math.min(b,s+w),A,B,-.03,trim)}for(let j=0;j<=q;j++){const y=A+(B-A)*j/q,w=j%q?.011:.045;face(a,b,Math.max(A,y-w),Math.min(B,y+w),-.028,trim)}
     // A navy curtain drawn back to one side.
     if(bed){const w=Math.min(.5,(b-a)*.42),c=i%2?a-.1:b+.1-w;for(let k=0;k<6;k++){const s=c+w*k/6,t=c+w*(k+1)/6,d0=.06+.05*(k%2),d1=.11-.05*(k%2);Q(at(s,A-.06,d0),at(t,A-.06,d1),at(t,2.38,d1),at(s,2.38,d0),shade([.045,.065,.15],k%2?.8:1.15))}face(Math.max(0,a-.14),b+.14,2.37,2.4,.1,[.75,.75,.72])}
     face(a-.07,b+.07,A-.07,A,.07,trim);top(a-.07,b+.07,A,-.05,.07,trim);face(a-.07,b+.07,B,B+.09,.03,trim);for(const s of [a-.07,b])face(s,s+.07,A,B,.03,trim)}
    solid(p,L)
   }
  });
  // Door heads, casings, and leaves standing open.
  for(const [cx,cy,ax,w,t,e,s] of P.doors){
   const x=houseU(cx/2),z=houseV(cy/2),W=w*.05,T=Math.min(.6,t*.05),H=2.08,B=(a,d,y,l,k,v,c)=>ax?box(x+d,z+a,y,k,l,v,c):box(x+a,z+d,y,l,k,v,c);
   B(0,0,H,W,T,h-H,cream);B(0,0,H-.02,W+.16,T+.06,.1,trim);for(const j of [-1,1])B(j*(W/2+.035),0,0,.08,T+.06,H,trim);
   if(s){const j=e*(W/2-.03),D=s*(T/2+W/2);B(j,D,.01,.045,W-.03,2.04,[.95,.94,.89]);for(const [y,v] of [[.18,.56],[.9,.64],[1.68,.24]])for(const q of [-1,1]){const k=(W-.3)/2;for(const r of [-1,1]){B(j+r*.026,D+q*(k/2+.03),y,.008,k,v,[.8,.785,.73]);B(j+r*.03,D+q*(k/2+.03),y+.04,.008,k-.08,v-.08,[.97,.96,.92])}}for(const r of [-1,1]){B(j+r*.032,D+s*(W/2-.09),.88,.014,.055,.24,black);B(j+r*.065,D+s*(W/2-.14),1,.022,.13,.022,black)}}
  }
  // Stairs: oak treads, white risers and an iron rail.
  for(const s of houseStairList()){
   const [ax,a,b,n,t,e,side,lo,hi,r0,r1]=s.d;if(f<lo||f>hi)continue;
   const g=s.far,M=s.mid,half=(b-a)/2,S=(o,l,y,w,d,v,c)=>ax?box(o,l,y,w,d,v,c):box(l,o,y,d,w,v,c),stone=[.58,.56,.52];
   const flight=(o,from,to,y0,y1)=>{const N=Math.round(Math.abs(y1-y0)/.1875),run=(to-from)/N,ri=(y1-y0)/N;for(let k=0;k<N;k++){const y=y0+(ri>0?(k+1)*ri:k*ri);S(o,from+(k+.5)*run,y-.3,half-.05,Math.abs(run)+.01,.26,[.88,.86,.8]);S(o,from+(k+.5)*run,y-.04,half-.03,Math.abs(run)+.035,.04,oak);
     const r=M+Math.sign(o-M)*.04;S(r,from+(k+.5)*run,y,.02,.02,.9,black);}
    // One sloping handrail along the whole flight.
    const r=M+Math.sign(o-M)*.04,V=(d,l,y)=>ax?[r+d,Y+y,l]:[l,Y+y,r+d],ya=y0+.95+(ri>0?ri:0),yb=y1+.95+(ri>0?0:-ri)-(ri>0?0:0);
    for(const [d0,h0,d1,h1] of [[-.035,0,-.035,.07],[.035,0,.035,.07],[-.035,.07,.035,.07],[-.035,0,.035,0]])Q(V(d0,from,ya+h0),V(d0,to,yb+h0),V(d1,to,yb+h1),V(d1,from,ya+h1),walnut)};
   const up=M-side*half/2,down=M+side*half/2;
   if(f===lo){const L=Math.abs(r1-r0);S(M+side*.03,(r0+r1)/2+(r1-r0)*-.2,0,.05,L*.55,1.25,cream)}
   if(f===lo+1)flight(down,r0,r1,0,-houseStory);
   if(f>lo&&f<hi)flight(up,n,t,0,houseStory/2);
   if(f>lo&&f<hi){S(M,(t+e)/2,houseStory/2-.22,b-a,Math.abs(e-t),.22,stone)}
   if(f>lo+1)flight(down,n,t,0,-houseStory/2);
   if(f>lo&&f<hi){
    // A window on the half landing.
    const l=e-g*.015,V=(o,y,d=0)=>ax?[M+o,Y+y,l-g*d]:[l-g*d,Y+y,M+o],P4=(o0,o1,y0,y1,d,c)=>Q(V(o0,y0,d),V(o1,y0,d),V(o1,y1,d),V(o0,y1,d),c);P4(-.56,.56,2.14,3.56,0,trim);P4(-.5,.5,2.2,2.7,.004,haze);P4(-.5,.5,2.7,3.5,.004,pane);for(let k=1;k<3;k++)P4(-.5+k/3-.011,-.5+k/3+.011,2.2,3.5,.008,trim);for(let k=1;k<4;k++)P4(-.5,.5,2.2+k*.325-.011,2.2+k*.325+.011,.008,trim);S(M,l-g*.05,2.08,1.24,.1,.06,trim)
   }
   if(f===hi){S(up,n+g*.03,.9,half-.06,.06,.07,walnut);S(up,n+g*.03,.08,half-.06,.03,.03,black);for(let k=0;k<8;k++)S(up-half/2+.06+(half-.12)*k/7,n+g*.03,0,.02,.02,.9,black)}
   // The shaft between this floor's ceiling and the next floor.
   if(f<hi){const q=ax?[a,Math.min(n,e),b,Math.max(n,e)]:[Math.min(n,e),a,Math.max(n,e),b],y0=Y+h,y1=Y+houseStory;
    for(const [A,B] of [[[q[0],q[1]],[q[2],q[1]]],[[q[2],q[1]],[q[2],q[3]]],[[q[2],q[3]],[q[0],q[3]]],[[q[0],q[3]],[q[0],q[1]]]])Q([A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],trim)}
  }
  // Furniture against the walls. X runs along the wall and D away from it.
  const facing=[PI,-PI/2,0,PI/2],panes=[],china=[.97,.98,.98],cab=[.55,.62,.66];
  P.loops.forEach((l,li)=>{const m=(l.length-1)/2,W=P.win[li];for(let j=0;j<W.length;j+=3){const i=W[j],k=(i+1)%m,x=l[1+2*i],y=l[2+2*i],dx=l[1+2*k]-x,dy=l[2+2*k]-y,q=(W[j+1]+W[j+2])/2/(Math.hypot(dx,dy)||1);panes.push([houseU(x+dx*q),houseV(y+dy*q)])}});
  houseFur(f).forEach(([t,cx,cy,a,w,d],i)=>{
   const x=houseU(cx/2),z=houseV(cy/2),W=w*.05,D=d*.05,v=(i*7+f*3)%11,pick=(...c)=>c[v%c.length];
   const B=(X,o,y,l,k,tk,c)=>{const e=o-D/2;a===0?box(x+X,z+e,y,l,k,tk,c):a===1?box(x-e,z+X,y,k,l,tk,c):a===2?box(x-X,z-e,y,l,k,tk,c):box(x+e,z-X,y,k,l,tk,c)};
   const seat=(X,o,y,label='Sit down')=>{const e=o-D/2,p=a===0?[x+X,z+e]:a===1?[x-e,z+X]:a===2?[x-X,z-e]:[x+e,z-X];spots.push({x:p[0],z:p[1],a:facing[a],y:Y+y,label})};
   const desk=(X,o,y)=>{seat(X,o,y);spots[spots.length-1].a+=PI};
   const sled=(X,o,c=birch)=>{for(const q of [-.2,.2]){B(X+q,o,0,.04,.52,.045,c);B(X+q,o-.17,.04,.04,.05,.4,c);B(X+q,o+.16,.04,.04,.05,.8,c);B(X+q,o+.01,.3,.035,.34,.05,c)}B(X,o-.02,.43,.42,.42,.035,c);B(X,o+.18,.6,.43,.03,.27,shade(c,1.04));B(X,o+.2,.64,.3,.02,.2,shade(c,1.1))};
   const chair=(X,o,c=birch,turn=0)=>{B(X,o,.43,.44,.44,.05,c);for(const q of [-.18,.18])for(const k of [-.18,.18])B(X+q,o+k,0,.04,.04,.43,c);B(X,o+(turn?-.21:.21),.48,.44,.04,.42,c)};
   // A print on the wall over a bed or a sofa, where there is no window behind it.
   if((t===0&&W>D||t===3)&&v%4){
    const e=[[0,-1],[1,0],[0,1],[-1,0]][a],bx=x+e[0]*D/2,bz=z+e[1]*D/2;
    if(panes.every(q=>Math.hypot(q[0]-bx,q[1]-bz)>W/2+.9)&&houseCell(f,bx+e[0]*.06,bz+e[1]*.06)===0){const w=.5+.12*(v%3),c=pick([.16,.26,.44],[.62,.3,.16],[.2,.38,.28],[.72,.58,.28]);B(.1,.022,1.35,w+.08,.03,.72,t===3?walnut:black);B(.1,.042,1.39,w,.01,.64,[.93,.91,.84]);B(.1,.05,1.5,w-.14,.01,.3,c);B(.02,.056,1.58,w*.3,.01,.34,shade(c,1.6));B(.1,.05,1.44,w-.14,.01,.03,[.3,.3,.32])}
   }
   if(t===0){
    const quilt=pick(navy,[.055,.085,.2],navy,[.52,.12,.12],[.07,.1,.23],[.18,.36,.34],[.06,.09,.21],[.8,.76,.66],navy,[.34,.38,.5],[.08,.11,.24]),long=W>D,up=long&&v%3===0?.34:0;
    if(up){
     // Raised on its posts, with drawers, a laundry bag and a crate stowed underneath.
     B(.42,D/2+.1,0,.56,.5,.66,birch);for(const [y,q] of [[.04,.36],[.42,.2]]){B(.42,D/2+.356,y,.5,.012,q,shade(birch,1.07))}
     drum(...(a===0?[x-.62,z+.12]:a===1?[x-.12,z-.62]:a===2?[x+.62,z-.12]:[x+.12,z+.62]),0,.17,.2,.62,[.9,.89,.85],10);for(let k=0;k<9;k++)drum(...(a===0?[x-.62,z+.12]:a===1?[x-.12,z-.62]:a===2?[x+.62,z-.12]:[x+.12,z+.62]),.05+k*.062,.18+k*.003,.18+k*.003,.018,[.18,.2,.24],10);
     B(-.12,D/2,0,.34,.4,.3,black)
    }
    for(const q of [-1,1])for(const k of [-1,1])B(q*(W/2-.04),D/2+k*(D/2-.04),0,.08,.08,(long?q<0?.98:.8:.9)+up,birch);B(0,D/2,.34+up,W-.06,D-.04,.1,birch);B(0,D/2,.44+up,W-.1,D-.06,.2,[.07,.09,.17]);
    if(long){
     // Slatted ends, a quilt that hangs over the side, and a pillow.
     for(const q of [-1,1])for(const y of q<0?[.5,.66,.82]:[.48,.64])B(q*(W/2-.04),D/2,y+up,.03,D-.1,.1,birch);
     B(.2,D/2+.02,.62+up,W-.6,D+.02,.07,quilt);B(.2,D+.035,.38+up,W-.6,.03,.26,shade(quilt,.9));for(let k=1;k<6;k++)B(.2-(W-.6)/2+(W-.6)*k/6,D/2+.02,.688+up,.012,D,.006,shade(quilt,.7));for(const q of [-.25,0,.25])B(.2,D/2+q*D,.688+up,W-.6,.012,.006,shade(quilt,.7));
     B(-W/2+.3,D/2,.64+up,.38,D-.26,.09,shade(quilt,1.2));B(-W/2+.28,D/2,.72+up,.28,D-.36,.06,shade(quilt,1.35))}
    else{for(const [o,r] of [[.04,[.5,.66,.8]],[D-.04,[.46,.62]]])for(const y of r)B(0,o,y,W-.1,.03,.1,birch);B(0,D/2+.24,.6,W-.03,D-.58,.08,quilt);B(0,.29,.65,W-.3,.36,.12,[.98,.97,.94]);B(0,D-.45,.68,W,.5,.03,shade(quilt,1.5))}
   }else if(t===1){
    B(0,D/2,.72,W,D,.04,birch);B(W/2-.2,D/2,.05,.36,D-.06,.67,shade(birch,.94));for(const y of [.14,.36,.56])B(W/2-.2,D-.02,y,.3,.02,.14,shade(birch,1.08));B(-W/2+.03,D/2,0,.04,D-.06,.72,birch);
    B(0,.1,.76,W,.18,.03,birch);for(let k=0;k<6;k++)B(-W/2+.16+k*.05,.1,.79,.035,.14,.2+.02*(k%3),[[.5,.1,.1],[.1,.2,.4],[.15,.35,.22],[.75,.6,.2],[.35,.3,.3],[.85,.83,.76]][(k+v)%6]);
    B(-.1,.36,.76,.34,.24,.02,[.14,.15,.17]);B(-.1,.24,.78,.34,.02,.22,[.14,.15,.17]);B(-.1,.255,.8,.3,.012,.18,[.45,.65,.95]);
    B(.4,.16,.79,.1,.1,.02,black);B(.4,.16,.8,.02,.02,.3,black);B(.4,.2,1.08,.17,.17,.09,lamp);sled(-.1,D-.02);desk(-.1,D+.0,.48)
   }else if(t===2){
    // A wardrobe: panelled doors over three drawers, a hook, and things kept on top.
    const n=W>1.05?2:1,k=(W-.06)/n;B(0,D/2,.03,W,D,1.95,birch);B(0,D/2+.02,1.98,W+.06,D+.06,.05,shade(birch,1.06));
    for(let j=0;j<n;j++){const X=-W/2+.03+k*(j+.5);B(X,D+.008,.82,k-.02,.016,1.12,shade(birch,1.03));B(X,D+.02,.92,k-.16,.01,.92,shade(birch,.8));B(X,D+.028,.96,k-.24,.01,.84,shade(birch,1.1));B(X,D+.04,1.72,.03,.04,.07,black);B(X+(j?-1:1)*(k/2-.06),D+.035,1.2,.03,.04,.03,black);for(const y of [.07,.32,.57])B(X,D+.01,y,k-.02,.02+(v===3&&y===.32?.1:0),.23,shade(birch,1.05))}
    for(let q=0;q<7;q++)B(.02+q*.045,D/2,2.03,.038,.17,.2+.03*((q*5+v)%3),[[.1,.11,.14],[.55,.1,.1],[.9,.88,.8],[.6,.12,.13],[.92,.91,.88],[.86,.84,.78],[.13,.12,.14]][(q+v)%7]);for(let q=0;q<3;q++)B(-W/4,D/2,2.03+q*.06,.34-q*.03,.28,.055,[.9,.89,.86])
   }else if(t===9){
    const H=1.05;B(0,D/2,.06,W,D,H,birch);for(const q of [-1,1]){if(H>1.5){B(q*W/4,D-.005,.12,W/2-.04,.02,H-.14,shade(birch,1.06));B(q*.05,D+.015,1,.02,.03,.16,black)}else for(const y of [.14,.44,.74]){B(q*W/4,D-.005,y,W/2-.04,.02,.26,shade(birch,1.06));B(q*W/4,D+.012,y+.12,.12,.03,.02,black)}}
    if(H<1.5){B(-.2,D/2,H+.06,.2,.16,.24,pick([.8,.3,.2],[.2,.4,.6],[.3,.5,.3]));B(.22,D/2,H+.06,.14,.14,.12,[.9,.88,.82])}
   }else if(t===3||t===4){
    const c=t===3?pick([.05,.045,.045],[.07,.055,.05],[.05,.05,.055],[.15,.075,.05],navy):pick([.34,.045,.04],[.3,.05,.045],[.06,.05,.05],[.38,.06,.05]),n=t===3?3:1;B(0,D/2,.08,W,D-.04,.2,shade(c,.85));B(0,.13,.28,W,.24,.6,c);for(const q of [-1,1])B(q*(W/2-.09),D/2,.28,.18,D-.06,.34,c);
    const l=(W-.38)/n;for(let k=0;k<n;k++){B(-W/2+.19+l*(k+.5),D/2+.08,.28,l-.02,D-.3,.17,shade(c,1.2));B(-W/2+.19+l*(k+.5),.29,.45,l-.04,.13,.36,shade(c,1.12));seat(-W/2+.19+l*(k+.5),D/2+.1,.47)}
    if(t===3)B(-W/2+.4,.4,.46,.36,.12,.32,[.86,.68,.3])
   }else if(t===5){
    B(0,.02,0,W,.04,2.05,walnut);for(const q of [-1,1])B(q*(W/2-.02),D/2,0,.04,D,2.05,oak);for(let r=0;r<6;r++){B(0,D/2,.06+r*.39,W,D,.03,oak);if(r<5)for(let s=-W/2+.06,k=0;s<W/2-.1;k++){const b=.03+.012*((k*5+r+v)%4);if((k+r*3+v)%13>1)B(s+b/2,D/2+.02,.09+r*.39,b-.004,D-.1,.2+.022*((k*3+r)%5),[[.45,.09,.08],[.08,.17,.33],[.1,.28,.17],[.56,.4,.16],[.33,.3,.28],[.8,.76,.66]][(k*3+r*5+v)%6]);s+=b}}
   }else if(t===6){
    flat(x-1.35,z-1.05,x+1.35,z+1.05,Y+.026,shade(navy,1.2));flat(x-1.2,z-.9,x+1.2,z+.9,Y+.034,[.62,.5,.32]);flat(x-1.1,z-.8,x+1.1,z+.8,Y+.042,pick([.35,.09,.09],[.1,.18,.34],[.14,.28,.24]));
    B(0,D/2,.38,W,D,.05,oak);for(const q of [-1,1])for(const k of [-1,1])B(q*(W/2-.06),D/2+k*(D/2-.06),0,.06,.06,.38,oak);B(-.2,D/2,.43,.3,.22,.03,[.9,.88,.8]);B(.22,D/2+.1,.43,.09,.09,.1,[.85,.3,.2])
   }else if(t===7){
    B(0,D/2-.06,0,W,D-.14,.55,oak);for(const q of [-1,1])B(q*W/4,D-.13,.08,W/2-.05,.02,.4,shade(oak,1.12));B(0,D/2-.06,.58,1.0,.06,.6,black);B(0,D/2-.02,.62,.94,.012,.52,[.1,.13,.2])
   }else if(t===10){
    // A toilet between two partitions.
    B(0,.1,.36,.42,.18,.4,china);B(0,.4,.02,.24,.34,.36,china);B(0,.4,.38,.36,.46,.05,[.99,.99,.99]);B(.12,.1,.76,.08,.06,.02,[.7,.72,.74]);for(const q of [-1,1])B(q*(W/2+.02),D/2,.15,.025,D,1.75,cab)
   }else if(t===11){
    B(0,D/2,0,W,D,.1,china);B(0,D/2,.1,W-.1,D-.1,.012,[.8,.84,.84]);B(0,.012,.1,W,.024,2,[.84,.89,.9]);for(const q of [-1,1])B(q*(W/2-.012),D/2,.1,.024,D,2,[.84,.89,.9]);for(let r=0;r<8;r++)B(0,.026,.3+r*.22,W-.05,.004,.008,[.66,.7,.71]);
    B(0,.05,1.95,.03,.05,.03,[.7,.72,.74]);B(0,.12,1.9,.14,.14,.03,[.7,.72,.74]);B(0,D-.02,2.02,W,.025,.025,[.7,.72,.74]);for(let r=0;r<5;r++)B(-W/2+.07+r*.06,D-.02-.015*(r%2),.2,.055,.02,1.82,[.94,.95,.95])
   }else if(t===12){
    B(0,D/2,.72,W,D,.14,china);B(0,D/2+.03,.861,W-.14,D-.16,.004,[.72,.78,.8]);B(0,.1,.3,.06,.06,.42,[.7,.72,.74]);B(0,.08,.86,.04,.05,.14,[.7,.72,.74]);B(0,.13,.97,.03,.12,.025,[.7,.72,.74]);B(0,.02,1.2,W+.02,.03,.8,[.86,.86,.84]);B(0,.038,1.23,W-.05,.006,.74,[.6,.72,.78]);B(0,.05,2.1,.4,.07,.07,lamp)
   }else if(t===13){
    B(0,D/2,0,W,D,.5,china);B(0,D/2,.501,W-.16,D-.16,.004,[.74,.8,.82]);B(-W/2+.1,D/2,.5,.05,.1,.14,[.7,.72,.74])
   }else if(t===8){
    B(0,D/2,.71,W,D,.05,oak);for(const q of [-1,1])B(q*(W/2-.3),D/2,0,.1,D*.55,.71,walnut);
    const n=Math.max(2,Math.round(W/.72));for(let k=0;k<n;k++){const X=-W/2+W*(k+.5)/n;for(const q of [0,1]){const o=q?D+.12:-.12;chair(X,o,walnut,!q);const e=o-D/2,p=a===0?[x+X,z+e]:[x-e,z+X];spots.push({x:p[0],z:p[1],a:facing[a]+(q?PI:0),y:Y+.48,label:'Sit down'})}}
    B(.1,D/2,.76,.3,.22,.02,[.95,.94,.88]);B(-.5,D/2+.1,.76,.34,.24,.02,black)
   }
  });
  // Shaggy rugs beside some of the beds.
  for(const o of zones)if(o.kind===0&&Math.round(o.x*7+o.z*3)%3===0){const w=Math.min(.75,o.w/2-.5),d=Math.min(.95,o.d/2-.6),c=[[.1,.36,.4],[.5,.5,.52],[.12,.17,.32]][Math.abs(Math.round(o.x))%3];if(w>.35&&d>.35)for(let i=0;i<12;i++)for(let j=0;j<10;j++)flat(o.x-w+w*i/6,o.z-d+d*j/5,o.x-w+w*(i+1)/6+.01,o.z-d+d*(j+1)/5+.01,Y+.026+.002*((i*5+j*3)%4),shade(c,.92+.035*((i*7+j*11)%5)))}
  // Brick fireplaces in a wall of pine boards, with an arched cupboard beside them.
  for(const o of hearths){
   const tx=-o.nz,tz=o.nx,at=(s,y,d)=>[o.x+tx*s+o.nx*(d+hearthOut),Y+y,o.z+tz*s+o.nz*(d+hearthOut)],F=(s,t,a,b,d,c)=>Q(at(s,a,d),at(t,a,d),at(t,b,d),at(s,b,d),c);
   const S=(s,t,a,b,d,c)=>{F(s,t,a,b,d,c);for(const [q,k] of [[s,.78],[t,.86]])Q(at(q,a,-hearthOut),at(q,a,d),at(q,b,d),at(q,b,-hearthOut),shade(c,k));Q(at(s,b,-hearthOut),at(t,b,-hearthOut),at(t,b,d),at(s,b,d),shade(c,1.1));if(a>.1)Q(at(s,a,-hearthOut),at(t,a,-hearthOut),at(t,a,d),at(s,a,d),shade(c,.6))};
   const w=o.w/2,R=w+.27,top=1.06,mouth=.76;
   F(-w,w,0,mouth,-hearthOut+.045,[.12,.06,.045]);for(let y=.06;y<mouth;y+=.16)F(-w,w,y,y+.07,-hearthOut+.05,[.17,.08,.06]);
   S(-R-.13,R+.13,1.35,h,0,o.room?.kind===1?shade(pine,1.02):cream);if(o.room?.kind===1)for(let k=1;k<6;k++){const q=-R-.13+(2*R+.26)*k/6;F(q-.006,q+.006,1.4,h,.004,brown)}
   for(const [s,t,a] of [[-R,-w,0],[w,R,0],[-w,w,mouth]])S(s,t,a,top,.07,[.5,.42,.36]);
   for(let r=0;r<14;r++){const y=r*.0757,odd=r%2?.1:0;for(let s=-R-odd;s<R;s+=.2){const p=Math.max(-R,s+.006),q=Math.min(R,s+.194);if(q-p<.02)continue;const parts=y+.07>mouth?[[p,q]]:[[p,Math.min(q,-w)],[Math.max(p,w),q]];for(const [g,k] of parts)if(k-g>.015)F(g,k,y+.005,y+.07,.078,shade([.42,.17,.11],.8+.09*(Math.abs(Math.round(s*37+r*11))%5)))}}
   for(const s of [-1,1])S(Math.min(s*R,s*(R+.13)),Math.max(s*R,s*(R+.13)),0,1.3,.1,shade(pine,1.2));S(-R-.13,R+.13,top,1.3,.11,shade(pine,1.1));S(-R-.2,R+.2,1.3,1.35,.19,shade(pine,1.3));S(-R-.25,R+.25,1.35,1.4,.24,shade(pine,1.45));
   Q(at(-R-.1,.022,.55),at(R+.1,.022,.55),at(R+.1,.022,-hearthOut),at(-R-.1,.022,-hearthOut),[.2,.2,.21]);
   // A plain navy pennant and a few small things on the shelf.
   Q(at(-.13,2.2,.03),at(.13,2.2,.03),at(.02,1.6,.03),at(-.02,1.6,.03),[.05,.09,.2]);F(-.15,.15,2.2,2.24,.035,[.9,.9,.86]);for(let i=0;i<5;i++)S(.2+i*.045,.236+i*.045,1.4,1.54+.02*(i%3),.15,[[.4,.1,.09],[.1,.18,.34],[.8,.76,.66],[.14,.3,.2],[.5,.36,.16]][i]);
   if(o.room?.kind===1)for(const s of [-1,1]){
    // The cupboard needs a stretch of the same wall with nothing in it.
    const c=s*(R+.72);let clear=true;for(const q of [-.42,0,.42]){const p=at(c+q,0,.12-hearthOut),b=at(c+q,0,-.16-hearthOut);if(houseCell(f,p[0],p[2])!==1||houseCell(f,b[0],b[2])!==0)clear=false}if(!clear)continue;
    const z0=-hearthOut,k=.31,y0=.8,y1=1.8,arc=(r,j)=>[c+r*Math.cos(PI*j/10),y1+r*Math.sin(PI*j/10)];F(c-k,c+k,y0,y1,z0+.012,[.1,.055,.035]);for(let j=0;j<10;j++){const [a1,b1]=arc(k,j),[a2,b2]=arc(k,j+1),[a3,b3]=arc(k+.07,j),[a4,b4]=arc(k+.07,j+1);Q(at(c,y1,z0+.012),at(a1,b1,z0+.012),at(a2,b2,z0+.012),at(a2,b2,z0+.012),[.1,.055,.035]);Q(at(a1,b1,z0+.04),at(a3,b3,z0+.04),at(a4,b4,z0+.04),at(a2,b2,z0+.04),shade(pine,1.3))}
    for(const q of [-1,1])S(Math.min(c+q*k,c+q*(k+.07)),Math.max(c+q*k,c+q*(k+.07)),y0,y1,z0+.04,shade(pine,1.3));for(let r=0;r<4;r++){const y=y0+r*.32;S(c-k,c+k,y-.03,y,z0+.12,shade(pine,1.1));for(let j=0;j<4;j++)if((j+r+Math.abs(Math.round(o.x)))%3)S(c-k+.04+j*.14,c-k+.15+j*.14,y,y+.1+.04*((j+r)%3),z0+.1,[[.75,.3,.4],[.86,.84,.78],[.2,.35,.5],[.5,.4,.25]][(j*3+r)%4])}
    S(c-k-.07,c+k+.07,.1,.72,z0+.02,shade(pine,1.15));break
   }
  }
  for(const [k,g,u,v,du,dv] of dcPlans.doors)if(g===f&&k!=='I'){
   // The entry's own door, seen from inside.
   const px=u+du*.1,pz=v+dv*.1,B=(a,o,y,l,d,t,c)=>dv?box(px+a,pz+dv*o,y,l,d,t,c):box(px+du*o,pz+a,y,d,l,t,c),green=[.08,.164,.142];
   B(0,0,0,1.04,.06,2.12,green);for(const s of [-1,1])for(const [y,t] of [[.18,.7],[1.0,.95]])B(s*.25,.035,y,.36,.02,t,shade(green,1.7));B(0,.04,.05,.02,.02,2.05,black);B(.08,.06,1,.05,.05,.14,[1,.73,.3]);B(0,.02,2.12,1.2,.1,.12,trim);for(const s of [-1,1])B(s*.56,.02,0,.1,.1,2.12,trim);B(0,.03,2.34,.56,.03,.19,[.08,.3,.17]);
   // EXIT, in small lit blocks.
   ['111100110100111','101101010101101','111010010010111','111010010010010'].forEach((g,j)=>{for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(g[r*3+c]==='1')B((dv?dv:-du)*(-.21+j*.118+c*.03),.047,2.475-r*.027,.028,.006,.025,[1.5,1.7,1.5])})
  }
  H.mesh=new Float32Array(batch.view());H.spots=spots;H.guests=houseGuests(f,spots)
 }finally{batch=save}
 return H
}
// A few people at home, sitting where there is a seat to sit on.
function houseGuests(f,spots){
 const out=[];spots.forEach((q,i)=>{if((i*29+f*7)%17!==3||out.length>24)return;const n=i+f*40;out.push({id:n,beat:n*2.37%17,woman:n%2,coat:colors[(n*3+1)%colors.length],tone:skins[(n*5+2)%skins.length],hair:hairs[(n*7+1)%hairs.length],x:q.x,z:q.z,y:(f-1)*houseStory,a:q.a,sit:.48,table:.74,job:['phone','read','type','talk'][i%4],reach:16,near:2});q.taken=true});
 return out
}
// Draw the floor the player is on, and the next one where the stairs open onto it.
let houseMeshes={};
function drawHouse(){
 const d=dorm,s=houseStairAt(d.x,d.z,2.2),f=d.level,list=[f];
 if(s){if(f<s.d[8])list.push(f+1);if(f>s.d[7])list.push(f-1)}
 if(houseMeshes.night!==campusSky.night){for(const k in houseMeshes)if(houseMeshes[k]?.id)discard(houseMeshes[k]);houseMeshes={night:campusSky.night};for(const H of houseFloors)if(H)delete H.mesh}
 for(const k of list){
  if(!houseMeshes[k]){const H=houseGeometry(k);houseMeshes[k]=mesh(H.mesh);H.mesh=true}
  draw(houseMeshes[k])
 }
}
const houseInfo={id:'Davenport',title:'Davenport College'};
function houseSettle(d){
 const q=houseStep(d.x,d.z,d.level,d.high);if(!q)return;
 d.high=q[0];if(q[1]===d.shown)return;
 d.level=d.shown=q[1];const H=houseGeometry(d.level);d.spots=H.spots.filter(s=>!s.taken);d.guests=H.guests;d.zones=houseZones(d.level)
}
// Which way out a door of the plan leads, if the game has that door.
const houseExit=k=>dcHalls.get(k);
function enterHouse(k){
 const o=dcPlans.doors.find(q=>q[0]===k);if(!o)return false;
 const [,f,u,v,du,dv]=o;let x=u+du*1.95,z=v+dv*1.95;
 // Beside the lowest flight, not under it.
 const w=houseStairAt(x,z);if(w)w.d[0]?x=w.mid-w.d[6]*.58:z=w.mid-w.d[6]*.58;if(!houseOpen(x,z,f)){x=u+du;z=v+dv}
 dorm={i:4,name:'Davenport College',unit:k,house:true,third:true,academic:houseInfo,x,z,level:f,high:(f-1)*houseStory,shown:0,entry:k,blocks:[],spots:[],zones:[],exits:[],guests:[],seat:null,angle:heading+PI,tilt:-.05,base:ground(player.x,player.z),
  floor:(x,z)=>houseStep(x,z,dorm.level,dorm.high)?.[0]??(dorm.level-1)*houseStory,
  clear:(x,z)=>houseClear(dorm,x,z),
  see:houseSee};
 houseSettle(dorm);heading=Math.atan2(du,-dv);look=-.06;player.s=0;keys.KeyF=false;dormTick(0);
 toast('Davenport · '+(k.length===1?'Entry '+k:'College rooms')+' · Walk out of a front door to leave',2600);return true
}
function leaveHouse(k){
 const o=houseExit(k);
 if(o){[player.x,player.z]=porterWorld(o,0,-1.5);heading=player.a=Math.atan2(o.n[0],-o.n[1])}
 else if(k==='A'){const [,,u,v,du,dv]=dcPlans.doors.find(q=>q[0]===k),p=dcWorld(u,v),q=dcWorld(u-du*2,v-dv*2);[player.x,player.z]=q;heading=player.a=Math.atan2(q[0]-p[0],p[1]-q[1])}
 else return false;
 look=-.05;dorm=null;dcLobby=null;dcLow=false;inBass=dcDeep=false;player.s=player.h=0;resetMotion();refresh();frameStep(0);return true
}
// Whether the camera may hang at a point: off the floors and ceilings, clear of walls, doors and
// tall furniture, and neither inside a flight of stairs nor under one.
function houseSee(x,y,z){
 const s=houseStairAt(x,z);
 if(s){
  const [,,,n,,,side,lo,hi,r0]=s.d,along=s.d[0]?z:x,over=(s.d[0]?x:z)-s.mid;
  if((along-n)*s.far>0||over*side>0&&(along-r0)*s.far>0&&y<lo*houseStory){
   if(y<(lo-1)*houseStory+.2||y>(hi-1)*houseStory+houseHigh-.2)return false;
   for(let k=lo;k<=hi;k++){const q=houseLevel(x,z,k);if(q&&y>q[0]-.5&&y<q[0]+.2)return false}
   return houseOpen(x,z,clamp(Math.floor(y/houseStory)+1,lo,hi),.1,false)
  }
 }
 const k=Math.floor(y/houseStory)+1,r=y-(k-1)*houseStory;if(k<1||k>6||r<.2||r>houseHigh-.2)return false;
 const H=houseGrid(k);if(r>1.9&&houseIn(H.heads,x,z))return false;
 if(dcPlans.doors.some(([,f,u,v,du,dv])=>f===k&&Math.abs((x-u)*dv)+Math.abs((z-v)*du)<.75&&(x-u)*du+(z-v)*dv<.3))return false;
 return houseOpen(x,z,k,.1,false)&&!houseIn(H.leaves,x,z)&&!houseIn(H.talls,x,z)
}
// A nudge toward the middle of a doorway for somebody who walks into its frame.
function houseNudge(d,ox,oz){
 const f=pressed('KeyW')-pressed('KeyS')-joystick[1],r=pressed('KeyD')-pressed('KeyA')+joystick[0];if(!f&&!r)return;
 if(!houseClear(d,d.x,d.z)){
  for(const q of [.04,.08,.14,.2])for(let k=0;k<8;k++){const x=d.x+q*Math.cos(k*PI/4),z=d.z+q*Math.sin(k*PI/4);if(houseClear(d,x,z)){d.x=x;d.z=z;return}}
 }
 const X=Math.sin(heading)*f+Math.cos(heading)*r,Z=Math.sin(heading)*r-Math.cos(heading)*f,L=Math.hypot(X,Z);
 for(const [cx,cy,ax,w,t] of dcPlans.floors[d.level-1].doors){
  const u=houseU(cx/2)-d.x,v=houseV(cy/2)-d.z,across=ax?u:v,off=ax?v:u,go=(ax?X:Z)/L;
  if(Math.abs(across)>t*.025+.5||Math.abs(off)>w*.025+.3||Math.abs(off)<.03||Math.abs(go)<.5||across*go<-.3||(ax?Z:X)/L*Math.sign(off)<-.35||Math.abs(ax?d.x-ox:d.z-oz)>.01)continue;
  const q=Math.sign(off)*Math.min(.1,Math.abs(off)),x=d.x+(ax?0:q),z=d.z+(ax?q:0);if(houseClear(d,x,z)){d.x=x;d.z=z;return}
 }
 // The same for the front doors, which are wider and have a wall on either side.
 for(const [,f,u,v,du,dv] of dcPlans.doors){
  if(f!==d.level)continue;const a=d.x-u,b=d.z-v,deep=a*du+b*dv,off=a*dv-b*du,out=-(X*du+Z*dv)/L;
  if(deep<-.3||deep>1.1||Math.abs(off)>1||Math.abs(off)<.05||out<.7||Math.hypot(d.x-ox,d.z-oz)>.03)continue;
  const q=Math.sign(off)*Math.min(.08,Math.abs(off)),x=d.x-dv*q,z=d.z+du*q;if(houseClear(d,x,z)){d.x=x;d.z=z;return}
 }
 // Otherwise slip around the corner that is in the way, if there is room just beside it.
 const ux=X/L,uz=Z/L;
 if(d.slip?.n>0){
  const s=d.slip.s,g=houseClear(d,ox-uz*.05*s,oz+ux*.05*s)?.05:.1,a=ox-uz*g*s,b=oz+ux*g*s;d.slip.n--;
  if(Math.hypot(d.x-ox-ux*.05,d.z-oz-uz*.05)<.03||!houseClear(d,a,b))d.slip=null;else{d.x=a;d.z=b}
  return
 }
 if(Math.hypot(d.x-ox,d.z-oz)>.008||houseStairAt(d.x,d.z))return;
 const last=d.tried,stale=!last||time-last.t>1.5||Math.hypot(d.x-last.x,d.z-last.z)>.3;
 for(const q of [.05,.1,.16,.22,.3])for(const s of stale?[-1,1]:[-last.s]){
  const x=d.x-uz*q*s,z=d.z+ux*q*s;if(!houseClear(d,x,z)||!houseClear(d,x+ux*.1,z+uz*.1))continue;
  const g=houseClear(d,d.x-uz*.05*s,d.z+ux*.05*s)?.05:.1,a=d.x-uz*g*s,b=d.z+ux*g*s;if(!houseClear(d,a,b))continue;d.x=a;d.z=b;d.slip={s,n:Math.ceil(q/.05)};d.tried={s,t:time,x:ox,z:oz};return
 }
}
// Called each step: climb, change floors, and walk out of the front doors.
function houseTick(d,ox,oz){
 if(!menu&&!d.seat)houseNudge(d,ox,oz);houseSettle(d);
 for(const [k,f,u,v,du,dv] of dcPlans.doors)if(f===d.level){
  const a=(d.x-u)*du+(d.z-v)*dv,b=Math.abs((d.x-u)*dv)+Math.abs((d.z-v)*du),out=(ox-d.x)*du+(oz-d.z)*dv;
  if(a<.5&&a>-.5&&b<.55&&out>.002&&leaveHouse(k))return true
 }
}
// Entry D has a room upstairs that the plan reaches from the terrace steps.
function houseLink(d){
 for(const [k,to] of [['D','D2'],['D2','D']]){
  const o=dcPlans.doors.find(q=>q[0]===k),q=dcPlans.doors.find(q=>q[0]===to);
  const [,f,u,v,du,dv]=o,x=u+du*(k==='D'?3.6:.7),z=v+dv*(k==='D'?3.6:.7);
  if(f===d.level&&Math.hypot(d.x-x,d.z-z)<.9)return {label:k==='D'?'Go upstairs':'Go downstairs',go(){d.level=q[1];d.high=(q[1]-1)*houseStory;d.x=q[2]+q[4]*(to==='D'?3.6:.7);d.z=q[3]+q[5]*(to==='D'?3.6:.7);d.eye=null;houseSettle(d);heading=Math.atan2(q[4],-q[5])}}
 }
 return null
}
