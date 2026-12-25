// Saarinen colleges. Tower outlines and courtyard lawns from the campus map.
// Reference features: https://ezrastiles.yale.edu/spaces/courtyard and
// https://bulletin.yale.edu/sites/default/files/viewbook-2025-2026.pdf (Morse).
// Basin, seating and window dimensions are interpretive.
function modernDetail(o){
 const es=o.name==='Ezra Stiles College';
 if(!es&&o.name!=='Morse College'||o.min)return;
 const {p,h}=o,y=buildingPad(p).pad;
 const metal=es?[.205,.319,.298]:[.26,.208,.157],glass=[.154,.228,.259],
 stone=[.719,.671,.57],cedar=[.587,.36,.201],foam=[.742,.855,.851];
 group(...center(p));
 // Articulate the stepped edges of the two irregular towers. Each tall
 // window has a solid cheek, a recessed return and offset transom bars.
 if(h>25){
  const reverse=p.reduce((s,a,i)=>{let b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0;
  p.forEach((a,i)=>{
   let b=p[(i+1)%p.length];
   const f=reverse?landmarkFace(b,a,y):landmarkFace(a,b,y);
   const L=f.len;
   if(L<1)return;
   f.band(h+.15,.16,.37,metal);
   if(L<3.3)return;
   const n=Math.round(h/4.15),step=h/n;
   for(const side of L>9?[-1,1]:[es?1:-1]){
    const x=side>0?L-1.27:1.27,w=es?1.56:1.27;
    f.block(x,step*.82,w,h-step*.82-.57,-.015,.47,metal);
    f.block(x+side*w*.51,step*.75,.19,h-step*.75-.47,-.013,.61,stone);
    for(let j=1;j<n;j++){
     const b=j*step-.21,lit=(i*13+j*7+side)%11===0;
     f.face(x,b,w-.15,step-.62,.461,13,lit?[.806,.646,.425]:glass);
     f.face(x-side*.17,b,.055,step-.62,.469,13,metal);
     f.face(x,b+step*(es?.57:.29),w-.11,.078,.472,13,metal);
     f.face(x,b-.045,w,.054,.478,13,stone)
    }
   }
  });
  return
 }
 if(h<16)return;
 // Work in local metres on each lawn. Morse has a broad stepped beach,
 // Stiles a narrower runnel and a striped sling on two timber posts.
 const origin=es?campusXY(-134,-346):campusXY(-51.8,-359.8);
 group(...origin);
 const angle=es?.135:-.445,c=Math.cos(angle),s=Math.sin(angle);
 const pos=(u,v)=>[origin[0]+u*c-v*s,origin[1]+u*s+v*c];
 const Y=ground(...origin);
 function box(u,v,b,w,d,H,col){
  const [x,z]=pos(u,v);
  cube(x,Y+b,z,w,d,H,13,col,angle)
 }
 const pt=(u,v,b)=>point(pos(u,v),Y+b);
 const W=es?6.6:7.3,D=es?1.85:3.45;
 box(0,0,-.38,W+.54,D+.54,.54,stone);
 box(0,0,.16,W,D,.039,[.185,.395,.416]);
 for(const i of [-1,1]){
  box(i*(W/2+.1),0,.16,.21,D+.42,.08,stone);
  box(0,i*(D/2+.1),.16,W,.21,.08,stone)
 }
 for(let i=0;i<50;i++){
  const u=Math.sin(i*73)*(W/2-.52),v=Math.cos(i*137)*(D/2-.09);
  const l=.08+.33*(i%5)/5;
  quad(pt(u-l,v,.204),pt(u,v-.023,.204),pt(u+l,v,.204),pt(u,v+.023,.204),13,i%3?foam:[.13,.317,.359])
 }
 for(let i=0;i<3;i++){
  const u=-W*.5+.42+i*.36,b=.51-i*.114;
  box(u,0,.2,.363,D-.18,b-.2,stone);
  box(u,0,b,.362,D-.33,.016,[.316,.545,.55]);
  quad(pt(u+.183,.165-D/2,b+.016),pt(u+.183,D/2-.165,b+.016),
       pt(u+.184,D/2-.165,b-.101),pt(u+.184,.165-D/2,b-.101),13,foam)
 }
 // Slatted seating follows the opposite curb.
 const v=-D/2-.71;prop(...pos(0,v),-c,-s,4.7,.58,Y+.47-ground(...pos(0,v)),true);
 for(const x of [-2.1,0,2.1])box(x,v,-.37,.21,.49,.76,metal);
 for(let i=-2;i<=2;i++)box(0,v+i*.117,.39,4.7,.099,.08,cedar);
 if(!es){
  for(let j=0;j<3;j++)box(.1,D/2+.54+j*.47,-.35,6.9-j*.71,.465,.6-j*.055,shade(stone,1-j*.06));
  return
 }
 const swing=campusXY(-116,-334);
 const sling=(u,t)=>{
  const [x,z]=[swing[0]+u*1.85-t*.24,swing[1]+u*.89+t*.49];
  return [x,ground(...swing)+.52+.87*u*u+.125*t*t,z]
 };
 for(const u of [-1,1]){
  const [x,,z]=sling(u,0);
  cube(x,ground(x,z)-.15,z,.135,.14,1.79,13,cedar,.44)
 }
 for(let i=-8;i<8;i++)for(let j=-3;j<3;j++){
  const node=(a,b)=>sling(a/8,b/3*(1-(a/8)**4));
  quad(node(i,j),node(i+1,j),node(i+1,j+1),node(i,j+1),13,j%2?[.796,.69,.421]:[.204,.375,.35])
 }
}
