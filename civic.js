// Exterior studies on the rotated downtown street grid. Dimensions of the
// ornament are estimates. Index-specific doors and pediments use Yale's rings.
const civicPlans=new Map([
 ['United Church on the Green','united'],['Center Church on the Green','center'],
 ['Trinity Episcopal Church','trinity'],['Christ Church','christ'],["Saint Mary's Church",'mary'],
 ['Sterling Law Building','law'],['Yale Center for British Art','british'],
 ['Yale University Art Gallery','gallery'],['Rudolph Hall','rudolph'],
 ['Yale Repertory Theatre','rep'],['Shubert Performing Arts Center','shubert'],
 ['New Haven City Hall','city'],['Sprague Memorial Hall','sprague'],
 ['Stoeckel Hall','stoeckel'],['Hendrie Hall','hendrie'],['Woodbridge Hall','woodbridge']
]);
// Materials, with estimated colour multipliers (not measured albedo).
// https://britishart.yale.edu/architecture — matte steel and reflective glass
// https://www.trinitynewhaven.org/historic-trinity/ — local trap rock
// https://artgallery.yale.edu/sites/default/files/2023-04/2023-Ed-Kids-Architecture-Guide-SU2017.pdf
const civicFinishes={
 united:[26,[1.08,1.18,1.16],[.28,.28,.29]],
 center:[26,[1.01,1.09,1.08],[.24,.27,.29]],
 trinity:[25,[.61,.65,.72],[.23,.26,.27]],
 christ:[26,[.94,1.12,1.06],[.31,.28,.24]],
 mary:[25,[1.14,1.17,1.24],[.28,.32,.33]],
 law:[25,[1.05,1.07,1.09],[.32,.35,.36]],
 british:[29,[.75,.8,.87],[.57,.59,.62]],
 gallery:[31,[1.02,1.09,1.21],[.42,.44,.45]],
 rudolph:[29,[.94,.91,.88],[.52,.49,.45]],
 rep:[26,[.98,1.03,1.13],[.24,.26,.28]],
 shubert:[27,[1.17,1.19,1.15],[.33,.32,.34]],
 city:[31,[.94,.92,.96],[.25,.42,.38]],
 sprague:[26,[1.15,1.27,1.18],[.32,.32,.3]],
 stoeckel:[31,[.87,.7,.59],[.29,.32,.37]],
 hendrie:[26,[1.04,1.09,.97],[.25,.34,.36]],
 woodbridge:[31,[1.14,1.28,1.51],[.33,.42,.39]]
};
function civicFinish(o,profile){
 const entry=civicFinishes[civicPlans.get(o.name)];
 if(!entry)return profile;
 const [id,tint,roof]=entry;
 profile.id=id;profile.tint=tint.slice();
 // Preserve most of the footprint-specific roof sample when one exists.
 profile.roofTint=roof.map((v,i)=>o.color?.length===3?v*.3+profile.roofTint[i]*.7:v);
 return profile
}
function civicDetail(o,y,top){
 const kind=civicPlans.get(o.name);if(!kind)return;
 const p=o.p,h=top-y,mid=center(p);
 group(...mid);
 const cream=[.945,.916,.822],ivory=[.99,.971,.923],rust=[.56,.293,.205],lead=[.225,.243,.251],brass=[.851,.632,.296],slate=[.135,.171,.204],oxide=[.275,.456,.398],basalt=[.375,.348,.322],red=[.574,.076,.052];
 function ring(pt,Y,r,s,v,c,n=8,rot=.495){
  const P=(i,R,H)=>[pt[0]+R*Math.cos(rot+i*2*PI/n),H,pt[1]+R*Math.sin(rot+i*2*PI/n)];
  for(let j=0;j<n;j++){
   const a=P(j,s,Y+v),b=P(j+1,s,Y+v);
   quad(P(j,r,Y),P(j+1,r,Y),b,a,13,shade(c,.84+.16*Math.cos((j+.5)*2*PI/n)));
   if(s>0)quad(a,b,[pt[0],Y+v,pt[1]],[pt[0],Y+v,pt[1]],13,c)
  }
 }
 function steeple(pt,z,r,v){
  for(const [t,a,b,length,col] of [[0,1.24,1.24,.028,ivory],[.028,1,1,.205,cream],[.233,1.12,1.12,.021,ivory],[.254,1,.69,.09,lead],[.344,.75,.75,.028,ivory],[.372,.64,.64,.137,cream],[.509,.74,.74,.017,ivory],[.526,.64,.025,.422,slate],[.948,.08,.08,.016,brass],[.964,.03,.015,.036,brass]])ring(pt,z+t*v,a*r,b*r,length*v,col,8,.495+PI/8);
  for(let i=0;i<8;i++){
   const t=.495+(i+.5)*PI/4,L=r*Math.cos(PI/8),a=[pt[0]+L*Math.cos(t),pt[1]+L*Math.sin(t)],b=[pt[0]+L*Math.cos(t+PI/4),pt[1]+L*Math.sin(t+PI/4)];
   const f=landmarkFace(b,a,z);
   f.face(f.len/2,.047*v,.43*r,.162*v,.095*r,13,lead);
   for(let j=0;j<10;j++)f.face(f.len/2,(.05+j*.016)*v,.46*r,.005*v,.101*r,13,ash)
  }
 }
 if(kind==='center'&&o.h===56){steeple(mid,y+29.8,3.65,26.2);return}
 // Maintain the local facade frame even if a ring has the opposite winding.
 const turn=q=>q.reduce((s,[x,z],i)=>s+x*q[(i+1)%q.length][1]-z*q[(i+1)%q.length][0],0)>0;
 function side(q,i){
  const a=q[i],b=q[(i+1)%q.length];
  return turn(q)===(q===p)?landmarkFace(b,a,y):landmarkFace(a,b,y)
 }
 function dial(f,x,z,r,depth,clock){
  const P=(a,R,d)=>f.pt(x+R*Math.cos(a),z+R*Math.sin(a),d);
  for(let j=0;j<24;j++){
   const a=j*PI/12,b=a+PI/12,c=f.pt(x,z,depth);
   quad(c,P(a,r,depth),P(b,r,depth),c,13,clock?slate:metal);
   quad(P(a,r,depth),P(b,r,depth),P(b,1.13*r,depth+.08),P(a,1.13*r,depth+.08),13,clock?brass:cream);
   if(j%2===0)quad(P(a-.028,r*.93,depth+.02),P(a+.028,r*.93,depth+.02),P(a+.028,r*(clock?.71:0),depth+.02),P(a-.028,r*(clock?.71:0),depth+.02),13,ivory)
  }
  if(clock)for(let i of [2.6,.54])quad(P(i-1.57,r*.046,depth+.034),P(i+1.57,r*.046,depth+.034),P(i,r*.71,depth+.034),P(i,r*.71,depth+.034),13,brass)
 }
 function pediment(f,m,w,z,h,d,c){
  const P=(i,H,D)=>f.pt(m+i*w/2,z+H,D);
  quad(P(-1,0,d),P(1,0,d),P(0,h,d),P(0,h,d),13,c);
  for(let i of [-1,1]){
   quad(P(i,0,d+.13),P(i,.32,d+.13),P(0,h+.32,d+.13),P(0,h,d+.13),13,ivory);
   quad(P(i,.32,d+.13),P(i,.32,-.06),P(0,h+.32,-.06),P(0,h+.32,d+.13),13,cream)
  }
  f.block(m,z-.39,w+.4,.4,-.02,d+.36,ivory)
 }
 function temple(f,count,w,z,d){
  const m=f.len/2;
  for(let i=0;i<count;i++){
   const x=m+(i/(count-1)-.5)*(w-1.42),pt=f.pt(x,0,d-.56),P=[pt[0],pt[2]],r=Math.min(.54,w/count*.153);
   if(passage(...P))continue;
   ring(P,y-.5,r*1.39,r*1.39,.92,cream);ring(P,y+.42,r,r*.84,z-1.69,ivory,12);
   ring(P,y+z-1.27,r*.84,r*1.45,.49,cream);
   f.block(x,z-.78,r*2.9,.32,d-.56-r*1.45,r*2.9,ivory);
  }
  f.block(m,z-.52,w,.55,-.03,d+.22,cream);pediment(f,m,w,z,w*.185,d,sand);
  dial(f,m,z+w*.071,w*.038,d+.06,false)
 }
 function merlons(f,z){
  const n=Math.ceil(f.len/2);
  f.band(z-.4,.43,.44,sand);
  for(let j=0;j<n;j++)f.block((j+.5)*f.len/n,z,f.len/n*.56,.77,-.52,.86,ash,15)
 }
 function brickTower(f,m,w,v,d,c,crenel){
  const O=f.pt(m,h-.1,-d/2),box=boxPath(O[0],O[2],w,d,Math.atan2(f.pt(1,0)[2]-f.pt(0,0)[2],f.pt(1,0)[0]-f.pt(0,0)[0]));
  solid(box,top-.1,top+v,15,c,2);
  for(let j=0;j<4;j++){
   const a=landmarkFace(box[(j+1)%4],box[j],top);
   a.band(v-.86,.23,.29,ash);
   if(crenel)merlons(a,v);
   for(let k of [.3,.7])a.lancet(k*a.len,v*.25,a.len*.24,v*.56,.12,18,.14)
  }
  return [O[0],O[2]]
 }
 if(kind==='center'||kind==='united'){
  const central=kind==='center';
  if(h>23){
   for(let j=0;j<4;j++){
    const f=side(p,j);
    f.face(f.len/2,15.4,f.len,14.6,.07,13,cream);
    for(let x of [.43,f.len-.43])f.block(x,15.3,.57,14.4,.1,.17,ivory);
    for(let H of [19.6,20.2,29.2,29.75])f.band(H,.3,.69,ivory);
    dial(f,f.len/2,24.8,2.56,.24,true)
   }
   return
  }
  const f=side(p,3),m=f.len/2;
  slateRoof(f,m,-2.5,central?22.8:21.6,31,h,5,slate);
  temple(f,central?4:6,f.len,h+.37,1.59);
  if(!central){
   let pt=brickTower(f,m,7.7,8,8,cream,false);
   steeple(pt,top+8,3.5,22)
  }
  for(let s of [-1,0,1]){
   f.block(m+s*4.6,.03,2.49,4.83,.01,.09,cream);
   f.face(m+s*4.6,.05,2.03,4.38,.12,13,rust)
  }
 }
 if(['trinity','christ','mary','rep'].includes(kind)){
  const [ix,depth,width,extra]=({trinity:[2,40,21,13],christ:[4,39,18,9],mary:[0,42,21,13],rep:[9,36,19,0]})[kind];
  const f=side(p,ix);
  slateRoof(f,f.len/2,kind==='rep'?-1:-2,width,depth-2,h,6.3,slate);
  if(extra){
   const pt=brickTower(f,f.len/2,kind==='christ'?6.5:8.7,extra,8.2,kind==='trinity'?basalt:ash,true);
   if(kind==='mary')steeple(pt,top+extra,3.8,25)
  }
  if(kind==='rep'){
   const g=side(p,15);g.canopy(g.len/2,3.5,5,1.73);
   for(const i of [15,4]){const a=side(p,i);a.lancet(a.len/2,5,Math.min(a.len*.69,3),9,.15)}
  }
 }
 for(const q of [p,...o.holes||[]])for(let i=0;i<q.length;i++){
  const f=side(q,i),L=f.len,m=L/2;
  if(L<1.15)continue;
  const clear=x=>{const a=f.pt(x,0,.1);return !passage(a[0],a[2])};
  if(kind==='law'){
   f.band(h-.93,.31,.46,ash);f.band(h-.59,.43,.6);
   if(L<6)continue;
   let n=Math.max(1,Math.round(L/7.3));
   for(let j=0;j<n;j++){
    let x=(j+.5)*L/n;
    if(j%3===1&&L>15){
     f.block(x,5.3,3.4,8,-.1,.76,sand,15);
     f.lancet(x,5.76,2.68,7.18,.7);
     f.block(x,13.21,3.87,.36,-.075,1.03);
     for(let s of [-1,1])f.pier(x+s*1.65,5.14,8.8,.36,.9,.86)
    }
    if(clear(x)&&j%2===0)f.pier(x,4.42,h-3.79,.65,.61,1.38);
    if(j%4===0){f.block(x,h,1.81,3.8,-2.7,1.1,ash,15);f.block(x,h+3.58,2.11,.42,-2.83,1.36)}
   }
   if(q===p&&L>30)merlons(f,h)
  }else if(kind==='british'){
   const cols=Math.max(1,Math.round(L/6.1));
   for(let j=0;j<cols;j++){
    const w=L/cols,x=w*(j+.5);
    for(let k=0;k<4;k++){
     const z=k*h/4;
     if(!k&&!clear(x))continue;
     f.face(x,z,w,h/4,.09,13,lead);
     if(k===0||k===1||(k===3&&j%4!==3)){
      f.face(x,z+.68,w-.38,h/4-1.18,.115,21,[.89,.97,1.05],1,1);
      for(let edge of [-1,1]){
       f.block(x+edge*(w*.5-.2),z+.64,.082,h/4-1.11,.12,.095,metal);
       f.block(x,z+h/8+edge*(h/8-.57)+.083,w-.36,.082,.12,.095,metal)
      }
      f.block(x,z+.63,.095,h/4-1,.1,.1,metal)
     }else for(let s of [-1,1])f.face(x+s*w*.244,z+.19,w*.477,h/4-.39,.11,13,shade([.48,.49,.5],.88+((j*3+k+s+1)%5)*.035));
    }
    f.block(w*j,0,.39,h,-.05,.44,sand)
   }
   for(let j=1;j<=4;j++)f.band(j*h/4-.32,.34,.39,sand);
   if(i===1)for(let k=0;k<cols;k++)for(let j=0;j<5;j++){
    let x=(k+.5)*L/cols;f.block(x,h,4.96,.55,-5-j*6.1,4.55,ash);f.block(x,h+.56,4.74,.12,-4.89-j*6.1,4.33,metal)
   }
  }else if(kind==='gallery'){
   if(p.length===18&&[0,1,13].includes(i)){
    f.face(m,0,L,h,.065,i===1?32:21,white,L/4,h/4);
    for(let j=1;j<=4;j++)f.band(j*h/4-.24,.28,.24,sand);
    if(i!==1)for(let x=.4;x<L;x+=1.41)f.block(x,.12,.079,h-.24,.09,.16,lead)
   }else{
    f.band(h-1,.56,.52);
    if(L>6){const n=Math.floor(L/5);for(let j=0;j<n;j++)f.lancet((j+.5)*L/n,5.33,3.22,h-7,.11)}
   }
  }else if(kind==='rudolph'){
   for(let j=1;j<=6;j++)f.band(j*h/6-.67,.7,.54,sand);
   if(L<4||L>9)continue;
   const v=1.4+(i%3)*1.6;
   f.block(m,3.8,L,h+v-3.8,-.17,.64,ash);
   for(let x=.09;x<L;x+=.26){
    const gain=.84+.12*Math.sin(45*x+i);
    f.block(x,3.82,.12,h+v-3.85,.465,.079,shade([.72,.68,.61],gain));
    f.face(x-.082,3.82,.048,h+v-3.85,.481,13,[.31,.29,.26])
   }
   f.block(m,h+v-.11,L+.25,.17,-.97,1.62,sand)
  }else if(kind==='shubert'&&i===10){
   f.block(m,3.5,L-.25,1.5,-.1,3.18,lead);
   for(let j=0;j<3;j++)f.block(m,3.6+j*.51,L-.18,.17,3.08,.15,brass);
   for(let j=0;j<23;j++)f.face((j+.55)*L/23,4.35,.182,.173,3.166,13,[1.37,1.2,.7]);
   f.block(m+L*.41,5,1.31,10,.08,.65,red);
   for(let j=0;j<7;j++)f.face(m+L*.41,5.51+j*1.31,.87,.94,.75,13,brass)
  }else if(['city','sprague','stoeckel','hendrie','woodbridge'].includes(kind)){
   f.band(h-.92,.54,.59,cream);f.band(h-1.39,.27,.4,ash);
   // The course runs along a floor line, between two rows of windows.
   {const floors=Math.max(1,Math.round(h/4.15));if(floors>1)f.band(Math.max(1,Math.round(floors*.34))*h/floors-.14,.29,.35)}
   if(L>9){
    f.band(h-.35,.11,.64,ivory);
    for(const x of [.32,L-.32])for(let k=0;k<(h-2)/.62;k++){
     f.block(x,.13+.62*k,k%2?.52:.76,.58,-.035,.16,k%2?cream:ash,15)
    }
   }
   if(kind==='city'&&i===24){
    const pt=brickTower(f,L*.28,6.7,9,7,sand,false);
    ring(pt,top+9,5.12,1.08,7,oxide,4);ring(pt,top+16,1.2,0,2.7,brass);
    dial(f,L*.28,h-4.7,2.51,.39,true)
   }
   if(kind==='woodbridge'&&i===1)temple(f,4,L,h-.4,1.56);
   if(kind==='sprague'&&i===2)temple(f,4,L*.64,h-.46,1.28);
   if(L>12)for(let x=.34;x<L-.35;x+=.97)f.block(x,h-1.21,.27,.36,.15,.34,cream);
   if(kind==='stoeckel'&&L>16)pediment(f,m,9,h+.02,3.77,.15,rust)
  }else if(kind!=='center'&&kind!=='united'){
   f.band(h-.52,.45,.51,sand);
   if(L>14){
    const n=Math.round(L/5.5);
    const rock=kind==='trinity'?basalt:kind==='christ'||kind==='rep'?rust:sand;
    f.face(m,4.52,L,h-5.08,.042,kind==='christ'||kind==='rep'?32:15,kind==='christ'||kind==='rep'?white:rock,L/4,h/4);
    if(kind==='trinity'){
     for(let k=0;k<=n;k++){
      const x=.38+k*(L-.76)/n;
      if(!clear(x))continue;
      f.block(x,.13,.68,h-.28,-.03,.83,basalt,15);
      for(let t of [.12,.49,.79,.97])f.block(x,h*t,.78,.23,-.05,.97,ash);
      f.finial(x,h,.36,.59,1.36)
     }
    }
    for(let k=0;k<n;k++)f.lancet((k+.5)*L/n,5.26,L/n*.51,h-6.6,.085)
   }
  }else{
   f.band(h-.55,.42,.52,cream);
   if(L>25)for(let k=0;k<6;k++)f.block((k+.5)*L/6,4.7,.33,h-5,-.06,.26,cream)
  }
 }
}
