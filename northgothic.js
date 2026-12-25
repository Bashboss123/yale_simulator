// Secondary masonry and roof silhouettes for the northern colleges.
// Match collegeDetail's outward-facing bays, including the courtyard reversals.
function northGothic(o){
 const pm=o.name==='Pauli Murray College',bf=o.name==='Benjamin Franklin College',
       gh=o.name==='Hopper College',bk=/^Berkeley College \((North|South)\)$/.test(o.name);
 if(!(pm||bf||gh||bk)||o.h<10||o.min)return;
 const h=o.h,y=buildingPad(o.p).pad,trim=bk?[.86,.76,.6]:gh?chalk:[.91,.85,.73];
 group(...center(o.p));
 for(const ring of [o.p,...o.holes||[]]){
  const reverse=(ring.reduce((area,a,i)=>{
   const b=ring[(i+1)%ring.length];return area+a[0]*b[1]-a[1]*b[0]
  },0)>0)===(ring===o.p);
  for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length];if(reverse)[a,b]=[b,a];
   const L=dist(a,b);if(L<12)continue;
   const f=landmarkFace(a,b,y),N=Math.round(L/3.65),bay=L/N;
   const clear=x=>{
    const [u,,v]=f.pt(x,0,.16);
    return !passage(u,v)&&!collegeTunnels.some(g=>Math.min(dist([u,v],g.front),dist([u,v],g.end))<5)
   };
   // Canted supporting stonework and leaded glazing on Hopper's existing oriels.
   if(gh){
    for(let j=1;j<N-1;j+=3){
     const x=bay*(j+.5);
     if(!clear(x)||!clear(j*bay))continue;
     for(let k=0;k<3;k++)f.block(x,3.52+k*.21,1.5+.42*k,.21,-.01,.36+.19*k,k===2?trim:sand);
     for(let s of [-1,1])f.face(x+s*.35,4.43,.079,3.56,.756,13,trim);
     f.face(x,6.95,2.15,.1,.77,13,trim);
     f.block(x,8.47,2.49,.24,.08,.66,sand);
     for(let k=-1;k<=1;k++)f.block(x+k*.97,8.71,.48,.42,.46,.28,trim)
    }
    continue
   }
   // One feature bay per long wing. Avoid existing piers and dormers.
   if(L<16)continue;
   let j=-1;
   for(let n=1;n<N-1;n++){
    const x=(n+.5)*bay;
    if((bk&&n%3===1)||!clear(x)||!clear(x-1.5)||!clear(x+1.5))continue;
    if(j<0||Math.abs(n+.5-N/2)<Math.abs(j+.5-N/2))j=n
   }
   if(j<0)continue;
   const x=(j+.5)*bay;
   if(bk){
    // Faceted limestone bay with a projecting apron, transom and drip cap.
    const floor=h/Math.round(h/4.15),base=floor+.34,top=2*floor-.32;
    const P=(u,v,d)=>f.pt(x+u,v,d);
    for(let s of [-1,1]){
     const edge=(v,d)=>P(s*1.39,v,d),front=v=>P(s*.89,v,.9);
     quad(edge(base,.01),front(base),front(top),edge(top,.01),21,.86);
     quad(edge(base,.01),front(base),P(s*.76,base-.59,.06),edge(base,.01),13,sand);
     f.block(x+s*.89,base,.13,top-base,.73,.24,trim)
    }
    f.face(x,base,1.78,top-base,.9,21);
    quad(P(-.76,base-.59,.06),P(.76,base-.59,.06),P(.89,base,.9),P(-.89,base,.9),13,sand);
    for(let s=-1;s<=1;s++)f.face(x+s*.435,base,.072,top-base,.96,13,trim);
    f.face(x,top-.8,1.8,.107,.97,13,trim);
    for(let level of [base-.13,top])f.block(x,level,2.84,.16,-.01,1.04,trim);
    f.block(x,top+.16,2.98,.092,-.01,1.13,trim);
    continue
   }
   // Brick gables tie into the slate hip instead of floating above the eave.
   const w=Math.min(bay*.45,1.72);
   if(![-w,0,w].every(offset=>{
    const [u,,v]=f.pt(x+offset,h,-3);
    return inside([u,v],o.p)&&!(o.holes||[]).some(r=>inside([u,v],r))
   }))continue;
   const P=(u,v,d=.49)=>f.pt(x+u,h+v,d);
   f.block(x,h-.42,2*w,2.6,-2.8,3.29,white,40);
   if(bf){
    for(let k=0;k<4;k++){
     const span=2*w*(1-k*.22),level=h+2.18+.53*k;
     f.block(x,level,span,.53,-.32,.81,white,40);
     f.block(x,level+.4,span+.14,.14,-.42,1.01,trim)
    }
   }else{
    for(let d of [.49,-.33])quad(P(-w,2.18,d),P(w,2.18,d),P(0,4.34,d),P(0,4.34,d),40,white,2*w/4,2.16/4);
    for(let s of [-1,1]){
     const e=s*(w+.08);
     quad(P(e,2.11,.58),P(0,4.29,.58),P(0,4.52,.58),P(e,2.34,.58),13,trim);
     quad(P(e,2.34,.58),P(0,4.52,.58),P(0,4.52,-.37),P(e,2.34,-.37),13,trim)
    }
    f.finial(x,h+4.4,.12,.38,.83)
   }
   for(let s of [-1,1])f.lancet(x+s*.49,h+.28,.75,1.88,.526,18,.084);
   f.block(x,h+.07,2.31,.155,.47,.34,trim);
   for(let [r,d,c] of [[.47,.53,trim],[.32,.56,bf?charcoal:metal]])
    quad(P(-r,2.81,d),P(0,2.81-r,d),P(r,2.81,d),P(0,2.81+r,d),13,c)
  }
 }
}
