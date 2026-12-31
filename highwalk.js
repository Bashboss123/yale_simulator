// High Street between Elm Street and Sterling: a wide paved walk with curbs, beds of
// ground cover behind low walls on both sides, shade trees and bollards. Drawn from
// the 360-degree campus tour https://www.youtube.com/watch?v=o-k2Vbqp_FM. Widths are
// judged from the video. Places are in the library's own directions: u runs along its
// front toward Elm Street (negative) and d is measured away from it (negative).
const highWalkFrom=-86.4,highWalkTo=-33,highWalkNear=-16.9,highWalkFar=-25.1;
// [start, end, the walk's edge, side]. The gap at -47.8 is the crossing path.
const highWalkBeds=[[-83.8,-50.2,highWalkNear,1],[-83.8,-50.2,highWalkFar,-1],[-45.4,-35,highWalkFar,-1]];
const highWalkBollards=[-17.8,-19.6,-21.4,-23.2,-24.7];
const highWalkOaks=[[-81.5,-14.7,12.5,0],[-71.5,-14.9,13.5,0],[-54.5,-14.8,12,0],[-81,-27.3,13,0],[-71,-27.2,12,0],[-53.5,-27.1,13.5,0]];
function highWalk(){
 if(!naveFrame||!campusActive)return;
 const P=(u,d,h)=>{const [x,z]=naveXY(u,d);return [x,ground(x,z)+h,z]};
 group(...naveXY(-62,-21));
 const curb=[.71,.68,.62],stone=[.74,.66,.54];
 const flat=(a,b,c,d,h,col)=>quad(P(a,c,h),P(b,c,h),P(b,d,h),P(a,d,h),13,col);
 // Pavers in staggered rows over a dark bed that shows as joints.
 const row=.62,rows=Math.floor((highWalkTo-highWalkFrom)/row),n=7,wide=(highWalkNear-highWalkFar)/n;
 for(let j=0;j<rows;j++){
  for(let k=0;k<n;k++)flat(highWalkFrom+j*row,highWalkFrom+(j+1)*row,highWalkFar+k*wide,highWalkFar+(k+1)*wide,.045,[.39,.33,.28]);
  for(let k=0;k<=n;k++){
  const shift=j%2?0:-wide/2,l=Math.max(highWalkFar,highWalkFar+k*wide+shift),r=Math.min(highWalkNear,highWalkFar+(k+1)*wide+shift);if(r-l<.1)continue;
  const tone=.93+.035*((j*7+k*5+(j*k)%3)%5),u=highWalkFrom+j*row;
  flat(u+.012,u+row-.012,l+.012,r-.012,.07,shade([.655,.54,.44],tone))
 }}
 for(const [u0,u1,edge,s] of highWalkBeds){
  // The bed runs back from the walk to the building.
  const N=Math.round((u1-u0)/1.45),at=i=>u0+(u1-u0)*i/N;
  const deep=i=>{let q=.6;while(q<6.6&&!heightAt(...naveXY(clamp(at(i),u0+.4,u1-.4),edge+s*q)))q+=.2;return q};
  const D=Array.from({length:N+1},(_,i)=>deep(i));
  const ripple=(i,j)=>{const v=Math.sin(i*12.9+j*78.2+edge)*43758.5;return v-Math.floor(v)};
  for(let i=0;i<N;i++){
   const a=at(i),b=at(i+1),w0=edge,w1=edge+s*.36,w=(u,d,h)=>P(u,d,h);
   for(const [d,k] of [[w0,1],[w1,.8]])quad(w(a,d,-.2),w(b,d,-.2),w(b,d,.4),w(a,d,.4),13,shade(stone,k*(.95+.05*(i%3))));
   for(const d of [w0-s*.04,w1+s*.04])quad(w(a,d,.4),w(b,d,.4),w(b,d,.49),w(a,d,.49),13,curb);
   quad(w(a,w0-s*.04,.49),w(b,w0-s*.04,.49),w(b,w1+s*.04,.49),w(a,w1+s*.04,.49),13,shade(curb,1.1));
   const M=4;
   for(let j=0;j<M;j++)for(const [h,id,k] of [[.2,13,.34]]){
    const q=(i,j)=>{const u=at(i),v=.3+(D[i]-.3)*j/M;return [u,edge+s*v,h+(j&&j<M?.13*ripple(i,j):0)]},c=[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],col=shade([.31,.43,.2],k*(.82+.3*ripple(i+3,j+7)));
    for(const x of [0,1,2,0,2,3]){const v=c[x];vertex(P(...v),v[0]*.8+h*3,v[1]*.8+h*5,id,col)}
    leafyPatch(...c.map(v=>P(...v)),[0,1,0],shade([.31,.43,.2],.82+.3*ripple(i+3,j+7)),{size:.38,gap:.66,rise:.7})
   }
   if(i%3===1&&D[i]>2.4)smlShrub((u,d,h)=>P(u,d,h),(a+b)/2,edge+s*(D[i]-.85),0,.66+.16*ripple(i,2),1.1+.3*ripple(i,5),i*3.1+edge,[[.33,.45,.21],[.40,.42,.2],[.29,.42,.23]][i%3])
  }
  for(const u of [u0,u1])quad(P(u,edge,-.2),P(u,edge+s*Math.min(D[0],3.8),-.2),P(u,edge+s*Math.min(D[0],3.8),.44),P(u,edge,.44),13,stone)
 }
 for(const d of highWalkBollards)smlTurned(P,-85.8,d,8,[[-.1,.13],[.06,.13,[.11,.115,.12]],[.1,.085,[.13,.135,.14]],[.82,.08,[.13,.135,.14]],[.86,.105,[.16,.165,.17]],[.94,.09,[.16,.165,.17]],[1.0,.02,[.16,.165,.17]]])
}
// Walls of the beds and the bollards stop walkers and cars.
function highWalkBlocks(q){
 const [u,d]=q;if(u<highWalkFrom-1||u>-34||d>-12||d<-33)return false;
 if(Math.abs(u+85.8)<.24&&highWalkBollards.some(b=>Math.abs(b-d)<.24))return true;
 return highWalkBeds.some(([a,b,edge,s])=>u>a-.12&&u<b+.12&&(d-edge)*s>-.15&&(d-edge)*s<.6)
}
function highWalkTrees(){
 if(!naveFrame||!campusActive)return;
 // Mapped trees stay unless they stand in the walk or in a wall.
 trees=trees.filter(t=>{const q=smlXY(t[0],t[1]);return !q||q[0]<highWalkFrom||q[0]>-34||q[1]>highWalkNear+.7||q[1]<highWalkFar-.7});
 for(const [u,d,h,kind] of highWalkOaks){const [x,z]=naveXY(u,d);if(!heightAt(x,z)&&!trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<5))trees.push([x,z,h,kind])}
}
