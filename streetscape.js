// Furniture placement is illustrative. Use the mapped path network for alignment
// and as an exclusion zone, including intersecting paths and gate approaches.
function buildStreetscape(){
 if(!campusActive)return;
 const roads=new Map(),options=[],placed=[];
 const key=(x,z)=>Math.floor(x/20)*10000+Math.floor(z/20);
 for(const road of lines){
  if(!road.campus)continue;
  const w=road.w/2;
  for(let i=1;i<road.p.length;i++){
   const [x,z]=road.p[i-1],[X,Z]=road.p[i],L=Math.hypot(X-x,Z-z);
   if(L<.1)continue;
   const u=(X-x)/L,v=(Z-z)/L;
   const edge={x,z,u,v,L,w};
   for(let a=Math.floor((Math.min(x,X)-8)/20);a<=Math.floor((Math.max(x,X)+8)/20);a++)
   for(let b=Math.floor((Math.min(z,Z)-8)/20);b<=Math.floor((Math.max(z,Z)+8)/20);b++){
    const k=a*10000+b;
    if(!roads.has(k))roads.set(k,[]);
    roads.get(k).push(edge)
   }
   if(road.under||w>2.5||L<8)continue;
   const count=Math.ceil(L/29);
   for(let j=0;j<count;j++){
    const t=L*(j+.5)/count,px=x+t*u,pz=z+t*v;
    const r=Math.hypot(px,pz);
    if(r>1170)continue;
    const hash=(Math.imul(Math.floor(px*10),73856093)^Math.imul(Math.floor(pz*10),19349663))>>>0;
    options.push({px,pz,u,v,w,hash,rank:r*(1+3*(hash%997)/997)})
   }
  }
 }
 function clear(x,z){
  if(davenportClear(x,z)||hallAt(x,z)||yorkNear(x,z,.6)||tsLevel(x,z)!==null||memLevel(x,z)!==null||onSteps(x,z)||heightAt(x,z)||passage(x,z)||onRail(x,z,1)||navePass(x,z)||beineckePass(x,z)||isPlaza(x,z)||campusActive&&(highArchPass(x,z)||bassClear(x,z)))return false;
  for(const r of roads.get(key(x,z))||[]){
   const a=x-r.x,b=z-r.z,t=clamp(a*r.u+b*r.v,0,r.L);
   if((a-t*r.u)**2+(b-t*r.v)**2<(r.w+.31)**2)return false
  }
  return true
 }
 const iron=[.10,.145,.143],bronze=[.55,.38,.19],oak=[.56,.33,.165],blue=[.028,.217,.46];
 for(const {px,pz,u,v,w,hash} of options.sort((a,b)=>a.rank-b.rank)){
  if(placed.length>=260)break;
  const kind=hash%10;
  for(const side of hash&16?[1,-1]:[-1,1]){
   const c=u*side,s=v*side,x=px-s*(w+1.06),z=pz+c*(w+1.06);
   if(onPitch(x,z)||placed.some(p=>dist(p,[x,z])<17)||!clear(x,z))continue;
   if(entrances.some(d=>Math.hypot(d.x-x,d.z-z)<9)||collegeTunnels.some(g=>dist(g.end,[x,z])<7))continue;
   if(trees.some(t=>Math.abs(x-t[0])<2.2&&Math.abs(z-t[1])<2.2))continue;
   const y=ground(x,z),angle=Math.atan2(s,c);
   const at=(a,b,h)=>[x+c*a-s*b,y+h,z+s*a+c*b];
   if([-.98,.98].some(a=>[-.43,.43].some(b=>{
    const [X,,Z]=at(a,b,0);
    return !clear(X,Z)||Math.abs(ground(X,Z)-y)>.13
   })))continue;
   placed.push([x,z]);group(x,z);
   function box(a,b,h,width,depth,height,color){
    const [X,Y,Z]=at(a,b,h);
    cube(X,Y,Z,width,depth,height,13,color,angle)
   }
   if(kind<6){
    const start=batch.length;
    // Cast pedestal, tapered shaft, glass lantern and a patinated copper hood.
    let radius=.22,base=-.17;
    function turn(r,h,color){
     const p=(i,d,H)=>at(Math.cos(i*PI/3)*d,Math.sin(i*PI/3)*d,H);
     for(let i=0;i<6;i++)quad(p(i,radius,base),p(i+1,radius,base),p(i+1,r,h),p(i,r,h),13,color);
     radius=r;base=h
    }
    turn(.22,.10,iron);turn(.133,.18,iron);turn(.123,.71,iron);turn(.075,.82,bronze);
    turn(.059,3.45,iron);turn(.17,3.55,iron);turn(.21,3.59,bronze);
    turn(.30,4.15,[1.55,1.29,.84]);
    for(let i=0;i<6;i++){
     const a=i*PI/3,p=(d,h,k)=>at(Math.cos(a+k)*d,Math.sin(a+k)*d,h);
     quad(p(.218,3.58,-.059),p(.218,3.58,.059),p(.31,4.16,.059),p(.31,4.16,-.059),13,iron)
    }
    turn(.36,4.16,iron);turn(.36,4.23,iron);turn(.053,4.44,iron);turn(0,4.59,bronze);
    if(kind<2){
     for(const h of [2.05,3.28])box(.46,0,h,.95,.036,.036,bronze);
     box(.51,0,2.078,.72,.018,1.21,blue);
     for(const h of [2.14,3.20])box(.51,0,h,.72,.023,.024,bronze);
     for(const b of [-.013,.013]){
      function strip(a,h,A,H,w){
       quad(at(a-w,b,h),at(a+w,b,h),at(A+w,b,H),at(A-w,b,H),13,white)
      }
      for(const a of [.31,.71]){
       strip(a,2.94,.51,2.67,.049);strip(a,2.94,a,2.965,.093)
      }
      strip(.51,2.67,.51,2.39,.05);strip(.51,2.39,.51,2.365,.116)
     }
    }
    registerLamp(x,z,4.59,start)
   }else if(kind<9){
    prop(x,z,c,s,1.88,.54,.469,true);const start=batch.length;
    for(const a of [-.72,.72]){
     for(const b of [-.19,.19])box(a,b,-.16,.064,.075,.58,iron);
     box(a,0,.38,.075,.57,.055,iron);
     box(a,.27,.4,.06,.058,.53,iron);
     box(a,-.19,.41,.047,.054,.25,iron);
     box(a,.03,.66,.065,.54,.045,iron)
    }
    for(let i=0;i<5;i++)box(0,i*.1-.214,.425,1.88,.086,.044,shade(oak,1-.05*(i%3)));
    for(let i=0;i<3;i++)box(0,.216,.57+i*.126,1.88,.045,.107,shade(oak,1-.07*i));
    registerBench(start)
   }else{
    prop(x,z,c,s,1.73,.77,.795);
    // Three inverted U bicycle stands oriented perpendicular to the walk.
    for(const a of [-.8,0,.8]){
     for(const b of [-.36,.36]){
      box(a,b,-.16,.05,.05,.91,iron);
      box(a,b,-.035,.13,.13,.085,bronze)
     }
     box(a,0,.745,.05,.77,.05,iron)
    }
   }
   break
  }
 }
 return placed.length
}
