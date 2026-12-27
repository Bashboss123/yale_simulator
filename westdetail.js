// Court walks follow embedded OSM paths. Millstone placement is illustrative.
// branford.yale.edu/about/history and saybrook.yale.edu/about-saybrook/courtyards
function westDetail(o){
 const br=o.name==='Branford College',sy=o.name==='Saybrook College',
       je=o.name==='Jonathan Edwards College',weir=o.name==='Weir Hall';
 if(!(br||sy||je||weir)||o.min||!o.campus)return;
 group(...center(o.p));
 const y=buildingPad(o.p).pad,h=o.h,ivory=[.88,.823,.705],buff=[.692,.615,.512],
       lead=[.189,.22,.223],blue=[.09,.21,.355],gold=[.97,.755,.32],red=[.553,.146,.115];
 if(weir)return;
 function paving(X,Z,dy=.035){
  const p=campusXY(X,Z);
  return point(p,ground(...p)+dy)
 }
 // Two runs of individually jointed flags conform to the walking plane.
 function walk(path,w){
  for(let j=2;j<path.length;j+=2){
   const x=path[j-2],z=path[j-1],u=path[j]-x,v=path[j+1]-z,L=Math.hypot(u,v),n=Math.ceil(L/1.19);
   const pt=(t,s)=>paving(x+(u*t-v*s)/L,z+(v*t+u*s)/L,.033+j*.00036);
   for(let k=0;k<n;k++)for(let side of [-1,1]){
    const l=.012+k*L/n,r=(k+1)*L/n-.012,m=side*.012,b=side*w*.5;
    quad(pt(l,m),pt(l,b),pt(r,b),pt(r,m),13,shade(je?[.59,.575,.541]:[.675,.639,.58],.955+.054*Math.sin(k*81+j*17+side)))
   }
  }
 }
 function millstone(x,z){
  const pt=(i,r,h)=>paving(x+r*Math.cos(i*PI/18),z+r*Math.sin(i*PI/18),h);
  for(let i=0;i<36;i++){
   const a=i+.02,b=i+.98;
   quad(pt(i,.95,.061),pt(i+1,.95,.061),pt(i+1,.11,.061),pt(i,.11,.061),13,lead);
   quad(pt(a,.89,.069),pt(b,.89,.069),pt(b-.7,.166,.069),pt(a-.7,.166,.069),13,shade(buff,.96+.063*Math.sin(i*14)));
   quad(pt(i,.165,.074),pt(i+1,.165,.074),pt(i+1,.101,.074),pt(i,.101,.074),13,ivory);
   quad(pt(i,.11,.057),pt(i+1,.11,.057),pt(i,0,.057),pt(i,0,.057),13,lead)
  }
 }
 if(br){
  walk([-6,-14.8,-65.4,-45.4,-57.7,-58.5,-39,-61.9,-31.2,-61.5,-11.2,-50,-5.4,-41.4,-1.7,-30,-1.5,-22.7,-6,-14.8],2.16);
  millstone(-31.2,-61.5)
 }else if(sy){
  walk([29.7,-78,18.9,-60.3,0,-71,6.6,-82.8,25.2,-71.7],2.03);
  walk([-32.1,-101.5,-23.9,-81.3,-16.7,-93.2,-32.1,-101.5],2.04);
  walk([-39.2,-90.9,-23.9,-81.3],2);
  millstone(-23.9,-81.3);millstone(18.9,-60.3)
 }else{
  walk([-103,11,-61,33,-66,42,-45,52,-41,44],1.98);
  walk([-112,27,-72,48,-68,48,-66,42],1.98)
 }
}
