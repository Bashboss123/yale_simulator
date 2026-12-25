// Preserve Georgian, mixed and Saarinen courts. Estimate trim from actual bay pitch.
// Pierson tower reference https://nhba-medium-imgs.s3.amazonaws.com/pierson-tower.jpg
function otherColleges(o){
 if(!o.campus||!['Pierson College','Timothy Dwight College','Silliman College','Morse College','Ezra Stiles College'].includes(o.name))return;
 const y=buildingPad(o.p).pad,h=o.h,cream=[.94,.91,.82],gilt=[1,.77,.31],ink=[.09,.14,.16];
 const [cx,cz]=center(o.p);
 group(cx,cz);
 const edges=scienceEdges(o.p,y);
 if(o.name==='Pierson College'&&h>30){
  if(h<40){
   for(const f of edges){
    const x=f.len/2;
    // Leave the base clear for the entry. Replace the dormitory texture up high.
    f.face(x,h-17,f.len,17,.32,17,[.95,.93,.93],f.len/2.6,6);
    for(const k of [17,11,9,3.6,.24])f.block(x,h-k,f.len+1,.27,-.1,.87,cream);
    for(const s of [-1,0,1])f.face(x+s*3.5,h-15.7,1.17,3,.36,21);
    for(const s of [-1,1])for(const i of [1.9,x-.24]){
     f.block(x+s*i,h-9,.6,5.4,.3,.36,cream);
     f.block(x+s*i,h-4.31,.86,.45,.3,.52,cream)
    }
    f.block(x,h-8.55,2.28,4,.32,.14,cream);
    f.face(x,h-8.28,1.76,3.45,.49,21);
    f.block(x,h-3.4,f.len+.72,3.18,.29,.22,cream);
    // Inset dark clock dial, gilded rim and hour markers.
    const point=(i,r,d)=>f.pt(x+r*Math.sin(i*Math.PI/12),h-1.82+r*Math.cos(i*Math.PI/12),d);
    for(let i=0;i<24;i++){
     quad(point(i,1.24,.56),point(i+1,1.24,.56),point(i+1,1.11,.56),point(i,1.11,.56),13,gilt);
     quad(point(i,1.11,.56),point(i+1,1.11,.56),point(0,0,.56),point(0,0,.56),13,ink);
     if(!(i%2))quad(point(i-.17,.98,.6),point(i+.17,.98,.6),point(i+.17,.75,.6),point(i-.17,.75,.6),13,gilt)
    }
    for(const i of [20,4])quad(point(i-6,.081,.63),point(i,i===20?.58:.87,.63),point(i+6,.081,.63),point(i,-.15,.63),13,gilt)
   }
  }else{
   // Octagonal louvered lantern, stepped cornices and a ribbed gold dome.
   const P=(i,r,k)=>[cx+r*Math.cos(i*Math.PI/4+.1),y+h+k,cz+r*Math.sin(i*Math.PI/4+.1)];
   const profile=[[-10,4],[-8,4],[-8,3.62],[-2.7,3.62],[-2.7,3.93],[-2.28,3.93],[-2,3.1],[.15,3.1],[.15,3.33],[.5,3.33],[.5,3],[1.6,2.78],[2.5,2.21],[3.2,1.21],[3.45,.22],[4.25,.22],[4.25,.068],[6.6,.068],[6.6,0]];
   for(let i=0;i<8;i++){
    for(let j=1;j<profile.length;j++){
     const [k,r]=profile[j-1],[l,s]=profile[j];
     quad(P(i,r,k),P(i+1,r,k),P(i+1,s,l),P(i,s,l),13,shade(j>16?ink:j>10?gilt:cream,.88+.18*Math.sin(i*.785)))
    }
    const edge=j=>{const [x,,z]=P(j,3.62,0);return [x,z]};
    const f=landmarkFace(edge(i+1),edge(i),y+h-8),x=f.len/2;
    f.block(x,.42,1.65,4.26,0,.14,cream);
    f.face(x,.59,1.34,3.9,.16,13,ink);
    for(let j=0;j<14;j++)f.face(x,.65+j*.27,1.34,.103,.19,13,ash)
   }
  }
  return
 }
 const modern=collegeMaterial(o,o.p,0)===37,gothic=collegeMaterial(o,o.p,0)===25;
 const step=h/Math.round(h/4.15);
 for(const f of edges.sort((a,b)=>b.len-a.len).slice(0,modern?7:6)){
  const L=f.len;if(L<5)continue;
  const end=x=>{const [u,,v]=f.pt(x,0);return [u,v]};
  const runs=wallRuns(end(0),end(L),L);
  if(runs.length!==1||runs[0][2])continue;
  const N=Math.round(L/3.65),bay=L/N;
  if(modern){
   // Deep, asymmetric window returns and thin metal coping on the angular towers.
   const stiles=o.name==='Ezra Stiles College',alloy=stiles?[.28,.4,.35]:[.32,.26,.2];
   f.band(h+.06,.08,.36,alloy);
   for(let j=0;j<N;j+=2){
    const x=bay*(j+.5);
    f.block(x+(stiles?-1:1)*bay*.181,step*.16,.1,h-step*.32,-.02,.29,alloy);
    for(let r=0;r<Math.round(h/step);r++)
     f.block(x,(r+.18)*step,bay*.395,.095,-.02,.28,alloy)
   }
  }else if(gothic){
   // Silliman's stone ranges use pointed lights and hood mouldings.
   for(let j=0;j<N;j+=2){
    const x=(j+.5)*bay;
    f.lancet(x,.21*step,.61*bay,.71*step,.08,18,.13);
    f.block(x,.21*step,.086,.59*step,.1,.17,chalk);
    f.block(x,.59*step,bay*.615,.085,.1,.17,chalk)
   }
   for(let j=1;j<N;j+=3)f.finial(j*bay,h+.26,.12,.57,1.13)
  }else{
   const colonial=o.name==='Timothy Dwight College',trim=colonial?[.88,.8,.66]:cream;
   f.band(step-.09,.135,.17,trim);
   for(let j=0;j<N;j++){
    const x=(j+.5)*bay;
    f.block(x,step*.173-.06,bay*.452,.13,-.02,.205,trim);
    const key=(r,w)=>f.pt(x+r*w,step*.85+(w-.1)*4.8,.129);
    quad(key(-1,.1),key(1,.1),key(1,.18),key(-1,.18),13,trim);
    if(colonial&&j%3===0&&j>0){
     f.block(j*bay,.18,.58,.54,-.03,.31,trim);
     f.block(j*bay,h-1.35,.63,.24,-.03,.32,trim)
    }
   }
  }
 }
}
