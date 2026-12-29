// Residential wings. Profile values are material, ridge rise, bay rhythm,
// chimney spacing and characteristic trim. All decoration is modeled.
const residentialPlans=new Map([
 ['Berkeley College (North)',[31,3.65,3,23,'tudor']],
 ['Berkeley College (South)',[31,3.65,3,23,'tudor']],
 ['Branford College',[25,4.4,3,29,'arcade']],
 ['Saybrook College',[25,4.2,4,27,'battlement']],
 ['Jonathan Edwards College',[25,3.8,4,31,'oriel']],
 ['Hopper College',[25,3.6,3,22,'oriel']],
 ['Davenport College',[26,3.3,4,25,'mixed']],
 ['Trumbull College',[25,4.1,3,26,'battlement']],
 ['Timothy Dwight College',[26,3.1,3,22,'colonial']],
 ['Pierson College',[26,3.8,4,27,'georgian']],
 ['Silliman College',[26,3.5,4,24,'mixed']],
 ['Benjamin Franklin College',[36,4.5,4,32,'stepped']],
 ['Pauli Murray College',[36,4.15,3,34,'stepped']],
 ['Ezra Stiles College',[37,0,2,0,'fluted']],
 ['Morse College',[37,0,3,0,'ribbed']]
]);
function collegeMaterial(o,ring,i){
 const p=residentialPlans.get(o.name);
 if(!p)return null;
 if(o.name==='Davenport College'&&ring===o.p&&i===0)return 25;
 if(o.name==='Silliman College'&&o.h>17)return 25;
 return p[0]
}
function collegeDetail(o,y,top){
 const plan=residentialPlans.get(o.name);if(!plan)return false;
 const [,rise,rhythm,spacing,style]=plan,h=top-y;
 const finish=courtFinish.get(o.name);
 const ivory=[.92,.87,.76],buff=[.77,.684,.557],slate=finish?.[1]||[1.03,1.06,1.11],bronze=style==='fluted'?[.24,.32,.29]:[.23,.245,.218];
 const rings=[o.p,...o.holes||[]];
 group(...center(o.p));
 for(const ring of rings){
  const reverse=(ring.reduce((s,a,i)=>{let b=ring[(i+1)%ring.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0)===(ring===o.p);
  for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length];if(reverse)[a,b]=[b,a];
   const L=dist(a,b);if(L<2.6)continue;
   const f=landmarkFace(a,b,y),N=Math.max(1,Math.round(L/3.65)),bay=L/N,york=yorkEdge(o,ring,i);
   const mat=collegeMaterial(o,ring,i),classic=mat===26,trim=classic?ivory:style==='stepped'?[.87,.821,.706]:chalk;
   const safe=x=>{
    const [u,,v]=f.pt(x,0,.1);
    return !passage(u,v)&&!collegeTunnels.some(g=>dist([u,v],g.front)<4.1||dist([u,v],g.end)<4.1)
   };
   if(!york)courtAccent(f,finish?.[2],h,N,bay,trim,classic,safe);
   if(mat===36&&L>6){
    const course=h/Math.round(h/4.15);
    for(let j=0;j<N;j++){
     const x=(j+.5)*bay;
     if(!safe(x))continue;
     for(let k=0;k<Math.round(h/course);k++){
      f.block(x,(k+.165)*course,bay*.61,.105,-.015,.15,trim);
     }
     if(j%rhythm===1){
      f.block(x,.04,bay*.98,.39,-.035,.1,trim);
      if(style==='stepped'&&o.name.startsWith('Benjamin'))
       for(let q=0;q<5;q++)f.face(x+(q-2)*.255,h-.96+(q%2)*.245,.245,.245,.045,13,trim);
     }
    }
   }
   if(!rise){
    // Exposed concrete blades and staggered projected glazing.
    f.band(h-.46,.54,.33,buff);
    for(let j=1;j<N;j+=rhythm){
     let x=bay*j,d=style==='fluted'?.36:.54;
     if(!safe(x))continue;
     f.block(x,.04,.29,h+.36,-.05,d,buff);
     if(h>9&&j%2===1){
      f.block(x+bay*.5,4,bay*.67,h-5,.01,d*.6,bronze);
      f.face(x+bay*.5,4.2,bay*.6,h-5.5,d*.6+.025,20,white,1,Math.max(1,Math.round((h-5)/4)))
     }
    }
    continue
   }
   if(!york)f.band(h-.18,.25,.36,trim);
   if(L<7)continue;
   if(!york)f.band(h-.48,.16,.23,classic?ivory:sand);
   if(h>26){
    f.band(h-4,.4,.46,ivory);
    f.face(L/2,h-3.3,Math.min(L*.62,2.4),2.6,.11,21);
    continue
   }
   // Short hip faces slope into the footprint. Clip the depth on narrow wings.
   const within=(x,d)=>{
    const [u,,v]=f.pt(x,0,-d);
    return inside([u,v],o.p)&&!(o.holes||[]).some(p=>inside([u,v],p))
   };
   let depth=0;
   const M=collegeStone(mat,o),slateId=finish?34:2,tone=finish?shade(slate,.51):slate,gables=[];
   while(depth<5&&depth<L*.36&&[.17,.5,.83].every(t=>within(L*t,depth+.5)))depth+=.5;
   if(depth>1.4){
    const r=rise*depth/5,hip=Math.min(depth*.8,L*.3);
    const left=f.pt(0,h+.08,.26),right=f.pt(L,h+.08,.26);
    const A=f.pt(hip,h+r,-depth),B=f.pt(L-hip,h+r,-depth);
    quad(left,right,B,A,finish?34:2,finish?shade(slate,.51):slate,L/5,1.34);
    quad(A,B,f.pt(L-hip,h+.03,-depth*1.43),f.pt(hip,h+.03,-depth*1.43),finish?34:2,finish?shade(slate,.37):.76,L/5,.82);
    for(let side of [-1,1]){
     let point=side<0?A:B,corner=side<0?left:right;
     quad(corner,point,f.pt(side<0?hip:L-hip,h+.03,-depth*1.43),corner,finish?34:2,finish?shade(slate,.44):.81)
    }
    if(york)continue;
    if(depth>=3&&ring===o.p){
     for(let j=spacing*.51,k=0;j<L-3;j+=spacing,k++){
      if(!within(j,2.8))continue;
      const p=f.pt(j,h,-2.8),angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
      collegeChimney(p,p[1],p[1]+r+1.75,angle,classic?2:2+k%2,classic?[17,white]:M,trim,!classic)
     }
    }
    // Cross gables break up the long stone ranges. They keep clear of gates and corners.
    if(!classic&&L>17&&depth>=3.5&&h<22){
     const g=Math.min(r*.92,4),w=g*1.72,run=Math.max(1,Math.round((L-8)/(style==='stepped'?21:26)));
     for(let k=0;k<run;k++){
      const x=(Math.round(L*(k+(run>1?.5:.36))/run/bay-.5)+.5)*bay;
      if(x<w*.75+1||x>L-w*.75-1||![-.5,0,.5].every(t=>safe(x+t*w)&&within(x+t*w,3.5)))continue;
      gables.push([x,w]);collegeGable(f,x,h+.05,g,depth*g/r+.1,M,tone,slateId,trim)
     }
    }
    if(depth>=2.5)for(let j=1;j<N-1;j+=classic?2:3){
     const x=(j+.5)*bay;
     if(!within(x,2.4)||x<hip+1||x>L-hip-1||gables.some(([q,w])=>Math.abs(x-q)<w/2+1.1))continue;
     collegeDormer(f,x,h+.08,r/depth,tone,slateId,trim,classic?1.45:1.7)
    }
   }
   if(classic){
    if(L>15&&o.name!=='Davenport College')f.band(h-1.02,.1,.14,ivory);
    if(style==='georgian'||style==='colonial'){
     for(let j=1;j<N;j+=rhythm)if(safe(bay*j))f.block(bay*j,.2,.34,h-.52,-.018,.19,style==='colonial'?sand:ivory)
    }
    continue
   }
   const inGable=x=>gables.some(([q,w])=>Math.abs(x-q)<w/2+.35);
   if(style==='battlement'||style==='arcade')collegeBattlement(f,L,h+.05,M,trim,inGable);
   for(let j=1;j<N;j+=rhythm){
    const x=bay*j;if(!safe(x))continue;
    const tall=style==='stepped'||style==='arcade';
    collegeButtress(f,x,h,M,trim,tall?{w:.82,d:.86}:style==='oriel'?{d:.42}:{});
    if(inGable(x))continue;
    f.block(x,h-.15,.73,.51,-.18,.5,trim);
    if(tall&&j%2===1)f.finial(x,h+.32,.14,.66,style==='arcade'?1.6:1.14);
    if(style==='oriel'&&j<N-1&&safe(x+bay*.5)){
     f.block(x+bay*.5,4.15,2.46,4.1,-.06,.76,trim);
     f.face(x+bay*.5,4.45,2.08,3.5,.72,18);
     f.block(x+bay*.5,8.22,2.74,.25,-.04,.93,trim)
    }
   }
  }
 }
 return true
}

// Styles from Yale College Viewbook 2024–25, Residential College rundown.
// https://bulletin.yale.edu/sites/default/files/viewbook-2024-2025.pdf
// https://www.docomomo-us.org/register/samuel-f-b-morse-and-ezra-stiles-colleges-yale-university
// Estimated wall multiplier, roof multiplier and projecting detail for each court.
const courtFinish=new Map([
 ['Pauli Murray College',[[1,1,1],[.79,.85,.9],'hood']],
 ['Benjamin Franklin College',[[1,1,1],[.75,.81,.86],'corbel']],
 ['Berkeley College (North)',[[.96,1.03,1.09],[.94,.98,1.06],'hood']],
 ['Berkeley College (South)',[[.99,1.04,1.09],[.98,1,1.06],'hood']],
 ['Branford College',[[.89,.91,.94],[.84,.89,.96],'corbel']],
 ['Saybrook College',[[.95,.96,.97],[.92,.94,1],'cap']],
 ['Jonathan Edwards College',[[1.03,1.01,.99],[1,.98,.96],'bracket']],
 ['Hopper College',[[.94,.96,.99],[.91,.98,1.06],'apron']],
 ['Davenport College',[[1.02,.99,.96],[.86,.9,.93],'keystone']],
 ['Trumbull College',[[1,.97,.94],[.89,.91,.98],'pier']],
 ['Timothy Dwight College',[[1.09,1.04,.99],[1.01,1.04,1.06],'frieze']],
 ['Pierson College',[[.95,.93,.91],[.85,.9,.96],'dentil']],
 ['Silliman College',[[1.03,1.03,1.02],[.97,1.03,1.09],'quoin']],
 ['Morse College',[[.99,.97,.93],[1,1,1],'bronze']],
 ['Ezra Stiles College',[[1.03,1.03,1.01],[1,1,1],'copper']]
]);
function collegeTint(o,tint){
 const finish=courtFinish.get(o.name);
 if(finish)for(let i=0;i<3;i++)tint[i]=finish[0][i]*(.8+.2*tint[i]);
 return tint
}
function courtAccent(f,kind,h,N,bay,trim,classic,safe){
 const L=f.len;
 if(!kind||L<8||h<8||h>26)return;
 if(kind==='frieze')f.band(h-.83,.23,.27,trim);
 if(kind==='dentil')for(let x=.22;x<L;x+=.58)f.face(x,h-.65,.26,.18,.28,13,trim);
 if(kind==='quoin')for(let k=0;k<9;k++)f.block(.24,h-1.2-k*.43,k%2?.44:.69,.39,-.02,.13,trim);
 for(let j=1;j<N-1;j+=2){
  const x=(j+.5)*bay,u=j*bay;if(!safe(x)||!safe(u))continue;
  const floor=h/Math.round(h/4.15);
  if(kind==='hood'){
   f.block(x,floor*1.87,bay*.8,.13,-.025,.2,trim);
   for(let s of [-1,1])f.block(x+s*bay*.38,floor*1.87-.24,.1,.25,-.01,.17,trim)
  }
  if(kind==='keystone'&&classic)f.block(x,floor*1.85,.23,.31,-.02,.15,trim);
  if(kind==='corbel')for(let k=0;k<3;k++)f.block(u,h-1.2+k*.23,.38+k*.12,.24,-.02,.48+k*.09,trim);
  if(kind==='cap')f.block(u,h-1.34,.78,.21,-.02,.54,sand);
  if(kind==='bracket'&&j%4===1)for(let s of [-1,1])f.block(x+s*.85,3.65,.29,.5,-.01,.57,sand);
  if(kind==='apron'&&j%3===1)f.block(x,3.82,2.34,.34,-.02,.63,sand)
 }
}
