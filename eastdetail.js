// Estimated elevations on mapped edges. References for the mixed Silliman ranges,
// Georgian court and TD clock tower:
// https://nhba.yale.edu/building?id=677
// https://timothydwight.yale.edu/about/early-history
// https://ead-pdfs.library.yale.edu/2129.pdf
function eastDetail(o){
 const td=o.name==='Timothy Dwight College';
 if(!o.campus||o.min||(!td&&o.name!=='Silliman College'))return;
 const {p,h}=o,y=buildingPad(p).pad,edges=scienceEdges(p,y);
 group(...center(p));
 const cream=[.96,.926,.813],limestone=[.795,.754,.664],green=[.105,.214,.184],
 glass=[.157,.237,.286],bronze=[.25,.4,.35],gold=[.99,.755,.29],iron=[.096,.118,.147];
 const floors=Math.max(1,Math.round(h/4.15)),r=h/floors;
 // A glazed fanlight with separate radial glazing bars and wedge-shaped voussoirs.
 function light(f,x,b,w,v){
  const R=w/2,H=b+v-R;
  f.block(x,b-.17,w+.54,.17,-.02,.5,limestone);
  f.face(x,b,w,H-b,.31,13,glass);
  for(const s of [-1,1])f.block(x+s*(R+.105),b,.21,H-b,-.015,.413,cream);
  for(const s of [-1,0,1])f.face(x+s*R*.5,b,.051,H-b,.338,13,cream);
  for(let j=1;j<=6;j++)f.face(x,b+(H-b)*j/6-.034,w,.067,.347,13,cream);
  const pt=(j,t,d)=>f.pt(x+t*Math.cos(j*PI/12),H+t*Math.sin(j*PI/12),d);
  for(let j=0;j<12;j++){
   quad(pt(j,R,.31),pt(j+1,R,.31),pt(0,0,.31),pt(0,0,.31),13,glass);
   quad(pt(j,R,.394),pt(j+1,R,.394),pt(j+1,R+.21,.394),pt(j,R+.21,.394),13,j%2?cream:limestone);
   if(j%2===0)quad(pt(j-.08,R,.34),pt(j+.08,R,.34),pt(0,0,.34),pt(0,0,.34),13,cream)
  }
  f.block(x,b+v-.06,.29,.415,.29,.17,cream)
 }
 for(const [i,f] of edges.entries()){
  const L=f.len;if(L<7)continue;
  const n=Math.round(L/3.65),bay=L/n;
  // TD's lower wing faces the long narrow court. The Silliman stone ranges
  // face College and Wall, with the monumental lights turned into the quad.
  const hall=td&&h===10.1&&i===1,stone=!td&&h>17;
  const arcade=hall||stone&&((h===20.4&&i===11)||(h===19.1&&i===5));
  if(arcade){
   f.band(8.07,.28,.49,cream);f.band(8.49,.14,.39,limestone)
  }
  if(!td&&!stone&&L>12){
   f.band(h-.51,.125,.31,limestone);
   for(let j=1;j<L-.4;j+=.68)f.face(j,h-.39,.185,.25,.24,13,cream)
  }
  for(let j=0;j<n;j++){
   const x=(j+.5)*bay,[a,,b]=f.pt(x,0,.11);
   if(passage(a,b)||collegeTunnels.some(g=>dist([a,b],g.front)<5||dist([a,b],g.end)<5))continue;
   if(arcade){
    light(f,x,1.17,bay*.649,6.04);
    f.block(x-bay/2,.46,.42,7.62,-.02,.395,limestone);
    f.block(x-bay/2,7.75,.69,.32,0,.455,cream);
    continue
   }
   if(stone){
    for(let k=1;k<floors;k++){
     f.block(x,r*(k+.158),bay*.68,.13,-.012,.21,limestone);
     f.face(x,r*(k+.19),.103,r*.61,.1,13,cream);
     f.face(x,r*(k+.57),bay*.54,.088,.11,13,cream)
    }
   }else{
    for(let k=0;k<floors;k++){
     const v=r*k;
     f.face(x,v+r*.504,bay*.36,.073,.051,13,cream);
     f.face(x,v+r*.829,bay*.448,.107,.078,13,cream);
     if(k)f.face(x,v+r*.167,bay*.485,.14,.045,13,limestone);
     if(td&&k<2)for(const s of [-1,1]){
      const t=x+s*bay*.272;
      f.face(t,v+r*.19,bay*.143,r*.632,.054,13,green);
      for(let m of [.225,.486,.77])f.face(t,v+m*r,bay*.143,.087,.072,13,shade(green,1.42))
     }
    }
    if(!td&&j%3===1){
     // Dark wrought iron Juliet rail, supported on paired stone brackets.
     const base=r*1.16;
     f.block(x,base,2.21,.154,-.04,.54,limestone);
     for(let s of [-1,1])f.block(x+s*.77,base-.33,.21,.34,0,.345,cream);
     for(let m=-6;m<=6;m++)f.face(x+m*.166,base+.13,.036,.93,.499,13,iron);
     for(let u of [.28,.93,1.04])f.block(x,base+u,2.055,.051,.462,.078,iron)
    }
   }
  }
 }
 if(!td||h!==10.1||edges.length!==15)return;
 // Place the lantern in the mapped low range, clear of the entry passage.
 const F=edges[1],c=F.pt(F.len*.22,0,-6.3);
 if(!inside([c[0],c[2]],p))return;
 const P=(a,b,v)=>F.pt(F.len*.22+a,h+v,b-6.3);
 const deck=(v,w,d,col)=>F.block(F.len*.22,h+v,w,d,-6.3-w/2,w,col);
 deck(0,4.7,4.1,limestone);deck(3.94,5.05,.31,cream);
 deck(4.25,4.45,3.91,cream);deck(8.15,4.88,.32,limestone);
 for(let k=0;k<4;k++){
  const corner=j=>{const [x,,z]=P([-1,1,1,-1][j]*2.225,[-1,-1,1,1][j]*2.225,0);return [x,z]};
  const f=landmarkFace(corner((k+1)%4),corner(k),y+h+6.22);
  const dial=(j,r,d)=>f.pt(2.225+r*Math.sin(PI*j/12),r*Math.cos(PI*j/12),d);
  for(let j=0;j<24;j++){
   quad(dial(j,1.56,.08),dial(j+1,1.56,.08),dial(j+1,1.39,.08),dial(j,1.39,.08),13,gold);
   quad(dial(j,1.39,.08),dial(j+1,1.39,.08),dial(0,0,.08),dial(0,0,.08),13,iron);
   if(!(j%2))quad(dial(j-.122,1.28,.1),dial(j+.122,1.28,.1),dial(j+.122,.99,.1),dial(j-.122,.99,.1),13,cream)
  }
  for(let j of [20,4])quad(dial(j-6,.077,.13),dial(j,j===20?.76:1.14,.13),dial(j+6,.077,.13),dial(j,-.22,.13),13,gold)
 }
 const profile=[[8.47,2.2],[8.96,1.54],[11.19,1.54],[11.19,1.77],[11.4,1.77],[11.97,1.41],[12.6,.68],[13.53,.13],[14.7,.06],[14.77,0]];
 const Q=(j,v,r)=>P(r*Math.cos(j*PI/4),r*Math.sin(j*PI/4),v);
 for(let j=0;j<8;j++){
  for(let i=1;i<profile.length;i++){
   const [v,a]=profile[i-1],[w,b]=profile[i];
   quad(Q(j,v,a),Q(j+1,v,a),Q(j+1,w,b),Q(j,w,b),13,shade(i===2?iron:i<5?cream:i<8?bronze:gold,.85+.17*Math.sin(j*.785)))
  }
  const [x,v,z]=Q(j,8.94,1.54);
  cube(x,v,z,.233,.233,2.26,13,cream)
 }
}
