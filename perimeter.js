// World metres. Local t points into the grounds, u runs along the fence.
// End lengths overlap the surveyed masonry so there are no walk-around gaps.
const perimeter=[
 ['Daniels Gate',44.65,140.55,-.49,.87,1.79,2.85,2.85],
 ['Miller Gate',97.14,169.48,-.49,.87,1.34,3.3,2.65],
 ['High Street Gate',-21.4,191,.878,.479,2.42,37,42],
 ['Linsly-Chittenden Gate',-75.7,304.3,.878,.479,2.22,8,6.8],
 ['Noah Porter Gate',88.15,129.0,.479,-.878,3.45,14,14]
].map(([name,x,z,a,b,w,left,right])=>{
 const l=Math.hypot(a,b),dx=a/l,dz=b/l;
 const at=(u,t=0)=>[x-dz*u+dx*t,z+dx*u+dz*t];
 return {name,x,z,dx,dz,w,left,right,at,p:at(0,-3.6),porter:name==='Noah Porter Gate'}
});
function boundaryHeight(x,z){
 if(!campusActive||x< -88||x>108||z<112||z>318)return 0;
 for(const g of perimeter){
  const a=x-g.x,b=z-g.z,t=a*g.dx+b*g.dz,u=b*g.dx-a*g.dz;
  if(u< -g.left||u>g.right||Math.abs(u)<g.w)continue;
  const pier=Math.abs(u)<g.w+(g.porter?1.14:.54);
  if(Math.abs(t)<(pier?(g.porter?.62:.31):.13))return pier?(g.porter?4.7:2.78):2.12
 }
 return 0
}
function drawPerimeter(){
 if(!campusActive)return;
 const iron=[.085,.112,.12],gold=[.91,.68,.28],stone=[.74,.70,.61],brick=[.49,.238,.157];
 for(const {x,z,at,dx,dz,w,left,right,porter} of perimeter){
  group(x,z);
  const y=ground(x,z),angle=Math.atan2(dx,-dz);
  function block(u,h,width,depth,height,color,t=0){
   const [a,b]=at(u,t);cube(a,y+h,b,width,depth,height,13,color,angle)
  }
  function line(u,v,r,s,width,color,t=0){
   const scale=.5*width/Math.hypot(r-u,s-v),a=(v-s)*scale,b=(r-u)*scale;
   const p=(i,j)=>point(at(i,t),y+j);
   quad(p(u-a,v-b),p(r-a,s-b),p(r+a,s+b),p(u+a,v+b),13,color)
  }
  for(const sign of [-1,1]){
   const d=porter?1.12:.49,u=sign*(w+d/2),h=porter?4.56:2.64;
   block(u,-.25,d,d,h+.25,porter?brick:shade(stone,.78));
   for(const [v,k,l] of [[-.1,.14,.42],[.32,.09,.12],[h-.28,.08,.12],[h-.1,.22,.16],[h+.06,.08,.1]])
    block(u,v,d+k,d+k,l,stone);
   if(porter){
    for(let j=1;j<18;j++)block(u,.35+j*.21,d+.012,d+.012,.018,shade(brick,1.38));
    block(u,h+.16,.64,.64,.26,stone);
    block(u,h+.42,.36,.36,.28,stone)
   }
   const start=w+d,end=sign<0?left:right,n=Math.ceil((end-start)/2.55);
   for(let j=0;j<n;j++){
    const a=sign*(start+(end-start)*j/n),b=sign*(start+(end-start)*(j+1)/n);
    const low=ground(...at(a))-y,high=ground(...at(b))-y;
    if(j)block(a,low,.115,.115,2.26,iron);
    for(const v of [.12,1.66,1.9])line(a,low+v,b,high+v,.065,iron);
    const bars=Math.ceil(Math.abs(b-a)/.155);
    for(let i=0;i<bars;i++){
     const f=(i+.5)/bars,r=a+(b-a)*f,v=low+(high-low)*f;
     line(r,.085+v,r,2.04+v,.038,iron);
     line(r,2.01+v,r,2.115+v,.071,iron)
    }
   }
  }
  if(!porter)continue;
  // Double curved iron ribs with radial ties and scrolls flanking the crest.
  const crown=u=>4.05+1.17*(1-(u/w)**2);
  for(let i=0;i<48;i++){
   const a=w*(i/24-1),b=a+w/24;
   for(let v of [0,.12,.53,.63])line(a,crown(a)+v,b,crown(b)+v,.066,iron);
   line(a,crown(a)+.12,i%2?a:b,crown(i%2?a:b)+.53,.036,iron);
   if(i%3===0)line(a,crown(a)+.57,a,crown(a)+.82,.053,gold)
  }
  for(let side of [-1,1]){
   for(let i=0;i<6;i++){
    const c=side*(.82+i*.46),v=crown(c)-.235;
    for(let j=0;j<22;j++){
     const pos=k=>[c+.236*Math.cos(k*.4)*(1-k/29),v+.236*Math.sin(k*.4)*(1-k/29)];
     line(...pos(j),...pos(j+1),.032,iron)
    }
   }
   block(0,4.28,1.17,.08,.85,iron,.07*side);
   for(const [a,b,c,d] of [[-.38,4.98,0,4.65],[.38,4.98,0,4.65],[0,4.65,0,4.42]])
    line(a,b,c,d,.087,gold,.124*side)
  }
 }
}
