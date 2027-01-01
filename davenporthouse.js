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
// Free floor as a grid of tenths of a metre: 0 wall, 1 open, 2 furniture.
function houseGrid(f){
 const H=houseFloors[f]??={};if(H.grid)return H;
 const W=1400,D=800,g=new Uint8Array(W*D),P=dcPlans.floors[f-1],rows=Array.from({length:D},()=>[]);
 for(const l of P.loops)for(let i=1;i<l.length;i+=2){
  const k=i+2<l.length?i+2:1,x0=l[i]/2,y0=l[i+1]/2,x1=l[k]/2,y1=l[k+1]/2;if(y0===y1)continue;
  const a=Math.min(y0,y1),b=Math.max(y0,y1);for(let j=Math.ceil(a-.5);j+.5<b;j++)rows[j].push(x0+(x1-x0)*(j+.5-y0)/(y1-y0))
 }
 for(let j=0;j<D;j++){const r=rows[j].sort((a,b)=>a-b);for(let i=0;i+1<r.length;i+=2)for(let q=Math.ceil(r[i]-.5);q+.5<r[i+1];q++)g[j*W+q]=1}
 for(const [t,x,y,a,w,d] of P.fur){
  const W2=(a%2?d:w)/4,D2=(a%2?w:d)/4,cx=x/4,cy=y/4;
  for(let j=Math.round(cy-D2);j<cy+D2;j++)for(let i=Math.round(cx-W2);i<cx+W2;i++)if(g[j*W+i])g[j*W+i]=2
 }
 // The plan draws some doorways narrower than a person's shoulders. Nobody should catch on a frame.
 for(const [cx,cy,ax,w,t] of P.doors){
  const a=Math.max(w/4+.0,3.6),b=t/4+2,x=cx/4,y=cy/4,X=ax?b:a,Z=ax?a:b;
  for(let j=Math.round(y-Z);j<y+Z;j++)for(let i=Math.round(x-X);i<x+X;i++)if(i>=0&&j>=0&&i<W&&j<D)g[j*W+i]=1
 }
 // Doorways and the leaves standing open beside them, for the camera to stay under and out of.
 H.heads=P.doors.map(([cx,cy,ax,w,t])=>{const a=w*.025+.06,b=Math.min(.6,t*.05)/2+.1,x=houseU(cx/2),y=houseV(cy/2);return ax?[x-b,y-a,x+b,y+a]:[x-a,y-b,x+a,y+b]});
 H.leaves=P.doors.filter(q=>q[6]).map(([cx,cy,ax,w,t,e,s])=>{const W=w*.05,T=Math.min(.6,t*.05),j=e*(W/2-.03),d=s*(T/2+W/2),x=houseU(cx/2)+(ax?d:j),y=houseV(cy/2)+(ax?j:d),p=ax?W/2:.1,q=ax?.1:W/2;return [x-p,y-q,x+p,y+q]});
 H.grid=g;return H
}
const houseCell=(f,x,z)=>{const i=Math.floor((x+138)*10),j=Math.floor((z+36)*10);return i<0||j<0||i>=1400||j>=800?0:houseGrid(f).grid[j*1400+i]};
const houseIn=(L,x,z)=>L.some(q=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]);
function houseOpen(x,z,f,r=.2,tall=true){
 const shut=(q,a)=>{const c=houseCell(f,x+q*Math.cos(a),z+q*Math.sin(a));return !c||tall&&c===2};
 if(shut(0,0))return false;let near=0;
 for(let k=0;k<8;k++)if(shut(r,k*PI/4)){near|=1<<k;if(shut(.07,k*PI/4))return false}
 // Turn sideways through a gap with something on both sides, and keep clear of a single wall.
 return !near||tall&&[0,1,2,3].some(k=>near>>k&1&&(near>>k+4&1||near>>(k+3)%8&1||near>>(k+5)%8&1))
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
 const names=['Bedroom','Common room','College office','Seminar room','Study','Davenport Library','Lounge','Landing'];
 const z=dcPlans.floors[f-1].rooms.map(([k,a,b,c,e,name])=>{const x0=houseU(a),z0=houseV(b),x1=houseU(c),z1=houseV(e),x=(x0+x1)/2,y=(z0+z1)/2;return {x,z:y,w:x1-x0,d:z1-z0,name:name||(x>-34&&x<-11.7&&y>-20.5&&y<-14?'Entry D':'Entry '+near(x,y))+' · '+names[k],kind:k}});
 for(const [g,a,b,c,e] of dcPlans.baths)if(g===f)z.push({x:(a+c)/2,z:(b+e)/2,w:Math.abs(c-a),d:Math.abs(e-b),name:'Bathroom',kind:8});
 for(const s of houseStairList())if(f>=s.d[7]&&f<=s.d[8])z.push({x:(s.x0+s.x1)/2,z:(s.z0+s.z1)/2,w:s.x1-s.x0,d:s.z1-s.z0,name:'Entry '+s.k+' · Stairs',kind:9});
 return H.zones=z.sort((a,b)=>a.w*a.d-b.w*b.d)
}
const houseName=d=>houseZones(d.level).find(o=>Math.abs(d.x-o.x)<o.w/2&&Math.abs(d.z-o.z)<o.d/2)?.name||'Hallway';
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
 const cream=[.94,.9,.79],trim=[.96,.95,.9],oak=[.6,.39,.2],maple=[.68,.48,.28],birch=[.84,.62,.38],walnut=[.3,.17,.09],black=[.07,.07,.08],navy=[.07,.12,.26],lamp=[1.9,1.65,1.25];
 const pane=ROOM_DAY.map((v,i)=>blend(v,[.05,.075,.14][i],lit)),haze=[.6,.76,.66].map((v,i)=>blend(v,[.035,.05,.08][i],lit));
 const Q=(a,b,c,d,col)=>quad(a,b,c,d,13,col),flat=(x0,z0,x1,z1,y,col)=>Q([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],col);
 const box=(x,z,y,w,d,t,col)=>{if(w>0&&d>0){cube(x,Y+y,z,w,d,t,13,col,0);flat(x-w/2,z-d/2,x+w/2,z+d/2,Y+y+t+.001,shade(col,1.08))}};
 try{
  const zones=houseZones(f),spots=[];
  for(const r of houseSheets(f,false))flat(...r,Y,[.55,.53,.49]);
  for(const r of houseSheets(f,true))flat(...r,Y+h,[.95,.94,.9]);
  // Boards in the rooms, runners on the landings, tile in the bathrooms.
  for(const o of zones){
   const [x0,z0,x1,z1]=[o.x-o.w/2,o.z-o.d/2,o.x+o.w/2,o.z+o.d/2];if(o.kind===9||o.kind===7)continue;
   if(o.kind===8){flat(x0,z0,x1,z1,Y+.006,[.82,.84,.83]);for(let x=x0+.3;x<x1;x+=.3)flat(x-.006,z0,x+.006,z1,Y+.009,[.62,.65,.66]);for(let z=z0+.3;z<z1;z+=.3)flat(x0,z-.006,x1,z+.006,Y+.009,[.62,.65,.66]);continue}
   const n=Math.ceil(o.d/.17),y=Y+.004+.002*(o.kind&1);for(let i=0;i<n;i++)flat(x0,z0+i*.17,x1,Math.min(z1,z0+i*.17+.17),y,shade(o.kind>4?oak:maple,.96+.022*((i*7)%5)))
  }
  for(const o of zones)if(o.kind<8&&o.kind!==5){box(o.x,o.z,h-.13,.36,.36,.1,lamp);box(o.x,o.z,h-.04,.42,.42,.04,[.5,.4,.22])}
  for(const o of zones)if(o.kind===5)for(let z=o.z-o.d/2+1.3;z<o.z+o.d/2-.5;z+=3){box(o.x,z,h-.5,.5,.5,.16,lamp);box(o.x,z,h-.34,.03,.03,.34,[.5,.4,.22])}
  const roomy=(x,z)=>zones.find(o=>o.kind<8&&Math.abs(x-o.x)<o.w/2+.1&&Math.abs(z-o.z)<o.d/2+.1);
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
    const o=roomy((x0+x1)/2+nx*.3,(z0+z1)/2+nz*.3),pine=o&&(o.kind===1||o.kind===6||o.kind===5),hall=!o,col=shade(o?.kind===5?[.86,.83,.7]:cream,tone),low=pine?shade([.43,.25,.13],tone):hall?shade([.17,.28,.3],tone):null,holes=[];
    for(let j=0;j<W.length;j+=3)if(W[j]===i)holes.push([W[j+1]*.05,Math.min(L,W[j+2]*.05)]);
    const solid=(s,t)=>{if(t-s<.005)return;if(low){face(s,t,0,.95,0,low);face(s,t,.95,h,0,col);if(t-s>.25){face(s,t,.93,1.0,.03,pine?shade(oak,.9):trim);top(s,t,1.0,0,.03,trim)}}else face(s,t,0,h,0,col);
     if(t-s>.12){face(s,t,0,.13,.022,pine?shade([.43,.25,.13],.85):trim);top(s,t,.13,0,.022,trim);face(s,t,h-.09,h,.03,trim)}};
    let p=0;for(const [a,b] of holes){solid(p,a);p=b;
     const A=.72,B=2.32;face(a,b,0,A,0,low||col);face(a,b,B,h,0,col);const M=A+(B-A)*.36;face(a,b,A,M,-.06,haze);face(a,b,M,B,-.06,pane);
     for(const s of [a,b])Q(at(s,A),at(s,A,-.06),at(s,B,-.06),at(s,B),trim);
     const n=Math.max(2,Math.round((b-a)/.34)),q=5;for(let j=0;j<=n;j++){const s=a+(b-a)*j/n,w=j%n?.011:.05;face(Math.max(a,s-w),Math.min(b,s+w),A,B,-.03,trim)}for(let j=0;j<=q;j++){const y=A+(B-A)*j/q,w=j%q?.011:.045;face(a,b,Math.max(A,y-w),Math.min(B,y+w),-.028,trim)}
     face(a-.07,b+.07,A-.07,A,.07,trim);top(a-.07,b+.07,A,-.05,.07,trim);face(a-.07,b+.07,B,B+.09,.03,trim);for(const s of [a-.07,b])face(s,s+.07,A,B,.03,trim)}
    solid(p,L)
   }
  });
  // Door heads, casings, and leaves standing open.
  for(const [cx,cy,ax,w,t,e,s] of P.doors){
   const x=houseU(cx/2),z=houseV(cy/2),W=w*.05,T=Math.min(.6,t*.05),H=2.08,B=(a,d,y,l,k,v,c)=>ax?box(x+d,z+a,y,k,l,v,c):box(x+a,z+d,y,l,k,v,c);
   B(0,0,H,W,T,h-H,cream);B(0,0,H-.02,W+.16,T+.06,.1,trim);for(const j of [-1,1])B(j*(W/2+.035),0,0,.08,T+.06,H,trim);
   if(s){const j=e*(W/2-.03),D=s*(T/2+W/2);B(j,D,.01,.045,W-.03,2.04,[.95,.94,.89]);for(const [y,v] of [[.2,.62],[.98,.9]])B(j-e*.026,D,y,.008,W-.3,v,[.82,.8,.74]);B(j-e*.05,D+s*(W/2-.1),.96,.05,.1,.03,black)}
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
   if(f===hi){S(up,n+g*.03,0,half-.06,.05,.95,walnut);}
   // The shaft between this floor's ceiling and the next floor.
   if(f<hi){const q=ax?[a,Math.min(n,e),b,Math.max(n,e)]:[Math.min(n,e),a,Math.max(n,e),b],y0=Y+h,y1=Y+houseStory;
    for(const [A,B] of [[[q[0],q[1]],[q[2],q[1]]],[[q[2],q[1]],[q[2],q[3]]],[[q[2],q[3]],[q[0],q[3]]],[[q[0],q[3]],[q[0],q[1]]]])Q([A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],trim)}
  }
  // Furniture against the walls. X runs along the wall and D away from it.
  const facing=[PI,-PI/2,0,PI/2],panes=[];
  P.loops.forEach((l,li)=>{const m=(l.length-1)/2,W=P.win[li];for(let j=0;j<W.length;j+=3){const i=W[j],k=(i+1)%m,x=l[1+2*i],y=l[2+2*i],dx=l[1+2*k]-x,dy=l[2+2*k]-y,q=(W[j+1]+W[j+2])/2/(Math.hypot(dx,dy)||1);panes.push([houseU(x+dx*q),houseV(y+dy*q)])}});
  P.fur.forEach(([t,cx,cy,a,w,d],i)=>{
   const x=houseU(cx/2),z=houseV(cy/2),W=w*.05,D=d*.05,v=(i*7+f*3)%11,pick=(...c)=>c[v%c.length];
   const B=(X,o,y,l,k,tk,c)=>{const e=o-D/2;a===0?box(x+X,z+e,y,l,k,tk,c):a===1?box(x-e,z+X,y,k,l,tk,c):a===2?box(x-X,z-e,y,l,k,tk,c):box(x+e,z-X,y,k,l,tk,c)};
   const seat=(X,o,y,label='Sit down')=>{const e=o-D/2,p=a===0?[x+X,z+e]:a===1?[x-e,z+X]:a===2?[x-X,z-e]:[x+e,z-X];spots.push({x:p[0],z:p[1],a:facing[a],y:Y+y,label})};
   const chair=(X,o,c=birch,turn=0)=>{B(X,o,.43,.44,.44,.05,c);for(const q of [-.18,.18])for(const k of [-.18,.18])B(X+q,o+k,0,.04,.04,.43,c);B(X,o+(turn?-.21:.21),.48,.44,.04,.42,c)};
   // A print on the wall over a bed or a sofa, where there is no window behind it.
   if((t===0&&W>D||t===3)&&v%4){
    const e=[[0,-1],[1,0],[0,1],[-1,0]][a],bx=x+e[0]*D/2,bz=z+e[1]*D/2;
    if(panes.every(q=>Math.hypot(q[0]-bx,q[1]-bz)>W/2+.9)&&houseCell(f,bx+e[0]*.06,bz+e[1]*.06)===0){const w=.5+.12*(v%3),c=pick([.16,.26,.44],[.62,.3,.16],[.2,.38,.28],[.72,.58,.28]);B(.1,.022,1.35,w+.08,.03,.72,t===3?walnut:black);B(.1,.042,1.39,w,.01,.64,[.93,.91,.84]);B(.1,.05,1.5,w-.14,.01,.3,c);B(.02,.056,1.58,w*.3,.01,.34,shade(c,1.6));B(.1,.05,1.44,w-.14,.01,.03,[.3,.3,.32])}
   }
   if(t===0){
    const quilt=pick(navy,[.52,.12,.12],[.18,.36,.34],[.8,.76,.66],[.34,.38,.5],[.62,.42,.18]),long=W>D;
    for(const q of [-1,1])for(const k of [-1,1])B(q*(W/2-.05),D/2+k*(D/2-.05),0,.07,.07,.55,birch);B(0,D/2,.36,W-.04,D-.04,.1,birch);B(0,D/2,.46,W-.08,D-.08,.19,[.93,.92,.88]);
    if(long){for(const q of [-1,1])B(q*(W/2-.02),D/2,.2,.045,D-.02,q<0?.85:.55,birch);B(.24,D/2,.6,W-.58,D-.03,.08,quilt);B(-W/2+.27,D/2,.65,.36,D-.3,.12,[.98,.97,.94]);B(.55,D/2,.68,.5,D,.03,shade(quilt,1.5))}
    else{B(0,.02,.2,W-.02,.045,.85,birch);B(0,D-.02,.2,W-.02,.045,.55,birch);B(0,D/2+.24,.6,W-.03,D-.58,.08,quilt);B(0,.29,.65,W-.3,.36,.12,[.98,.97,.94]);B(0,D-.45,.68,W,.5,.03,shade(quilt,1.5))}
   }else if(t===1){
    B(0,D/2,.72,W,D,.04,birch);B(W/2-.2,D/2,.05,.36,D-.06,.67,shade(birch,.94));for(const y of [.14,.36,.56])B(W/2-.2,D-.02,y,.3,.02,.14,shade(birch,1.08));B(-W/2+.03,D/2,0,.04,D-.06,.72,birch);
    B(0,.1,.76,W,.18,.03,birch);for(let k=0;k<6;k++)B(-W/2+.16+k*.05,.1,.79,.035,.14,.2+.02*(k%3),[[.5,.1,.1],[.1,.2,.4],[.15,.35,.22],[.75,.6,.2],[.35,.3,.3],[.85,.83,.76]][(k+v)%6]);
    B(-.1,.36,.76,.34,.24,.02,[.14,.15,.17]);B(-.1,.24,.78,.34,.02,.22,[.14,.15,.17]);B(-.1,.255,.8,.3,.012,.18,[.45,.65,.95]);
    B(.4,.16,.79,.1,.1,.02,black);B(.4,.16,.8,.02,.02,.3,black);B(.4,.2,1.08,.17,.17,.09,lamp);chair(-.1,D-.02,birch);seat(-.1,D+.0,.48)
   }else if(t===2){
    const H=i%2?1.05:1.95;B(0,D/2,.06,W,D,H,birch);for(const q of [-1,1]){if(H>1.5){B(q*W/4,D-.005,.12,W/2-.04,.02,H-.14,shade(birch,1.06));B(q*.05,D+.015,1,.02,.03,.16,black)}else for(const y of [.14,.44,.74]){B(q*W/4,D-.005,y,W/2-.04,.02,.26,shade(birch,1.06));B(q*W/4,D+.012,y+.12,.12,.03,.02,black)}}
    if(H<1.5){B(-.2,D/2,H+.06,.2,.16,.24,pick([.8,.3,.2],[.2,.4,.6],[.3,.5,.3]));B(.22,D/2,H+.06,.14,.14,.12,[.9,.88,.82])}
   }else if(t===3||t===4){
    const c=pick(navy,[.32,.1,.07],[.2,.33,.27],[.45,.36,.26]),n=t===3?3:1;B(0,D/2,.08,W,D-.04,.2,shade(c,.85));B(0,.13,.28,W,.24,.6,c);for(const q of [-1,1])B(q*(W/2-.09),D/2,.28,.18,D-.06,.34,c);
    const l=(W-.38)/n;for(let k=0;k<n;k++){B(-W/2+.19+l*(k+.5),D/2+.08,.28,l-.02,D-.3,.17,shade(c,1.2));B(-W/2+.19+l*(k+.5),.29,.45,l-.04,.13,.36,shade(c,1.12));seat(-W/2+.19+l*(k+.5),D/2+.1,.47)}
    if(t===3)B(-W/2+.4,.4,.46,.36,.12,.32,[.86,.68,.3])
   }else if(t===5){
    B(0,.02,0,W,.04,2.05,walnut);for(const q of [-1,1])B(q*(W/2-.02),D/2,0,.04,D,2.05,oak);for(let r=0;r<6;r++){B(0,D/2,.06+r*.39,W,D,.03,oak);if(r<5)for(let s=-W/2+.06,k=0;s<W/2-.1;k++){const b=.03+.012*((k*5+r+v)%4);if((k+r*3+v)%13>1)B(s+b/2,D/2+.02,.09+r*.39,b-.004,D-.1,.2+.022*((k*3+r)%5),[[.45,.09,.08],[.08,.17,.33],[.1,.28,.17],[.56,.4,.16],[.33,.3,.28],[.8,.76,.66]][(k*3+r*5+v)%6]);s+=b}}
   }else if(t===6){
    flat(x-1.35,z-1.05,x+1.35,z+1.05,Y+.012,shade(navy,1.2));flat(x-1.2,z-.9,x+1.2,z+.9,Y+.014,[.62,.5,.32]);flat(x-1.1,z-.8,x+1.1,z+.8,Y+.016,pick([.35,.09,.09],[.1,.18,.34],[.14,.28,.24]));
    B(0,D/2,.38,W,D,.05,oak);for(const q of [-1,1])for(const k of [-1,1])B(q*(W/2-.06),D/2+k*(D/2-.06),0,.06,.06,.38,oak);B(-.2,D/2,.43,.3,.22,.03,[.9,.88,.8]);B(.22,D/2+.1,.43,.09,.09,.1,[.85,.3,.2])
   }else if(t===7){
    B(0,D/2-.06,0,W,D-.14,.55,oak);for(const q of [-1,1])B(q*W/4,D-.13,.08,W/2-.05,.02,.4,shade(oak,1.12));B(0,D/2-.06,.58,1.0,.06,.6,black);B(0,D/2-.02,.62,.94,.012,.52,[.1,.13,.2])
   }else if(t===8){
    B(0,D/2,.71,W,D,.05,oak);for(const q of [-1,1])B(q*(W/2-.3),D/2,0,.1,D*.55,.71,walnut);
    const n=Math.max(2,Math.round(W/.72));for(let k=0;k<n;k++){const X=-W/2+W*(k+.5)/n;for(const q of [0,1]){const o=q?D+.12:-.12;chair(X,o,walnut,!q);const e=o-D/2,p=a===0?[x+X,z+e]:[x-e,z+X];spots.push({x:p[0],z:p[1],a:facing[a]+(q?PI:0),y:Y+.48,label:'Sit down'})}}
    B(.1,D/2,.76,.3,.22,.02,[.95,.94,.88]);B(-.5,D/2+.1,.76,.34,.24,.02,black)
   }
  });
  for(const [g,x0,z0,x1,z1] of dcPlans.baths)if(g===f){
   // Stalls down one side, basins and a mirror on the other.
   const tall=Math.abs(z1-z0)>Math.abs(x1-x0),L=tall?z1-z0:x1-x0,n=Math.max(2,Math.floor((L-.9)/.88)),w=tall?x1-x0:z1-z0,S=(s,o,y,l,k,t,c)=>tall?box(x0+o,z0+s,y,k,l,t,c):box(x1-s,z0+o,y,l,k,t,c),cab=[.55,.62,.66],china=[.97,.98,.98];
   for(let i=0;i<n;i++){const s=.45+i*.88;S(s,.25,.0,.36,.44,.4,china);S(s,.08,.4,.42,.16,.4,china);if(i<n-1)S(s+.44,.47,.15,.03,.94,1.8,cab)}

  }
  for(const [k,g,u,v,du,dv] of dcPlans.doors)if(g===f){
   // The entry's own door, seen from inside.
   const px=u+du*.1,pz=v+dv*.1,B=(a,o,y,l,d,t,c)=>dv?box(px+a,pz+dv*o,y,l,d,t,c):box(px+du*o,pz+a,y,d,l,t,c),green=[.08,.164,.142];
   B(0,0,0,1.04,.06,2.12,green);for(const s of [-1,1])for(const [y,t] of [[.18,.7],[1.0,.95]])B(s*.25,.035,y,.36,.02,t,shade(green,1.7));B(0,.04,.05,.02,.02,2.05,black);B(.08,.06,1,.05,.05,.14,[1,.73,.3]);B(0,.02,2.12,1.2,.1,.12,trim);for(const s of [-1,1])B(s*.56,.02,0,.1,.1,2.12,trim);B(0,.03,2.34,.5,.03,.17,[.5,1.4,.7])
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
 const [,f,u,v,du,dv]=o,x=u+du*1.0,z=v+dv*1.0;
 dorm={i:4,name:'Davenport College',unit:k,house:true,third:true,academic:houseInfo,x,z,level:f,high:(f-1)*houseStory,shown:0,entry:k,blocks:[],spots:[],zones:[],exits:[],guests:[],seat:null,angle:heading+PI,tilt:-.05,base:ground(player.x,player.z),
  floor:(x,z)=>houseStep(x,z,dorm.level,dorm.high)?.[0]??(dorm.level-1)*houseStory,
  clear:(x,z)=>houseClear(dorm,x,z),
  air:(x,z)=>houseOpen(x,z,dorm.level,.1,false)&&!houseIn(houseGrid(dorm.level).leaves,x,z),
  lid:(x,z)=>(dorm.level-1)*houseStory+(houseIn(houseGrid(dorm.level).heads,x,z)?2.2:houseStairAt(x,z)&&houseStairAt(x,z).d[8]>dorm.level?5.6:houseHigh)};
 houseSettle(dorm);heading=Math.atan2(du,-dv);look=-.06;player.s=0;keys.KeyF=false;dormTick(0);
 toast('Davenport · '+(k.length===1?'Entry '+k:'College rooms')+' · Walk out of a front door to leave',2600);return true
}
function leaveHouse(k){
 const o=houseExit(k);if(!o)return false;
 [player.x,player.z]=porterWorld(o,0,-1.5);heading=player.a=Math.atan2(o.n[0],-o.n[1]);look=-.05;dorm=null;dcLobby=null;dcLow=false;inBass=dcDeep=false;player.s=player.h=0;resetMotion();refresh();return true
}
// Called each step: climb, change floors, and walk out of the front doors.
function houseTick(d,ox,oz){
 houseSettle(d);
 for(const [k,f,u,v,du,dv] of dcPlans.doors)if(f===d.level){
  const a=(d.x-u)*du+(d.z-v)*dv,b=Math.abs((d.x-u)*dv)+Math.abs((d.z-v)*du),out=(ox-d.x)*du+(oz-d.z)*dv;
  if(a<.5&&b<.55&&out>.002&&houseExit(k))return leaveHouse(k)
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
