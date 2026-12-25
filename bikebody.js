// Motorcycles: spoked wheels with round tires, chrome forks, a teardrop tank, a stitched
// saddle, an air-cooled engine and a swept exhaust. Lengths are in meters, front forward.
const bikeRing=(()=>{const m=new Map();return n=>{if(!m.has(n))m.set(n,Array.from({length:n},(_,i)=>[Math.sin(2*PI*i/n),Math.cos(2*PI*i/n)]));return m.get(n)}})();
function bikeBody(pt,paint,near){
 const steel=[.5,.52,.55],dark=[.16,.165,.18],rubber=[.085,.087,.095],n=near?12:7,ring=bikeRing(n);
 // Sections stacked along the machine: forward, height, half width, half depth.
 const loft=(rows,color,id=gloss)=>smoothRows(rows.map(([f,h,w,d])=>ring.map(([u,v])=>pt(w*u,h+d*v,f))),color,id);
 function pipe(points,r,color,id=gloss){
  smoothRows(points.map((p,k)=>{
   const a=points[Math.max(0,k-1)],b=points[Math.min(points.length-1,k+1)],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(y,z)||1,R=Array.isArray(r)?r[k]:r;
   return bikeRing(near?8:5).map(([u,v])=>pt(p[0]+R*u,p[1]+R*v*z/l,p[2]-R*v*y/l))
  }),color,id)
 }
 const bar=(a,b,r,color,id=gloss)=>{const m=bikeRing(near?6:4);smoothRows([a,b].map(p=>m.map(([u,v])=>pt(p[0],p[1]+r*u,p[2]+r*v))),color,id)};
 for(const f of [-.71,.71]){
  const wheel=near?26:14,w=bikeRing(wheel),at=(u,r)=>w.map(([i,k])=>pt(u,.335+r*i,f+r*k));
  smoothRows([at(-.045,.225),at(-.066,.26),at(-.06,.305),at(-.03,.33),at(0,.336),at(.03,.33),at(.06,.305),at(.066,.26),at(.045,.225)],rubber);
  smoothRows([at(-.045,.236),at(-.035,.21),at(.035,.21),at(.045,.236)],steel,gloss);
  for(const u of [-1,1]){
   smoothRows([at(u*.07,0),at(u*.07,.05),at(u*.03,.055)],steel,gloss);
   for(let j=0,m=near?10:6;j<m;j++){
    const a=2*PI*j/m+.2*u,p=(r,t,x)=>pt(u*x,.335+r*Math.sin(t),f+r*Math.cos(t));
    flatPanel(p(.04,a-.12,.06),p(.04,a+.12,.06),p(.215,a+.022,.03),p(.215,a-.022,.03),steel,gloss)
   }
  }
  // Mudguard hugging the top of the tire.
  const from=f>0?.35:.15,to=f>0?2.35:2.75;
  smoothRows(Array.from({length:near?9:5},(_,k,)=>{const t=from+(to-from)*k/(near?8:4),R=.365,c=f>0?1:-1;return [[-.085,-.03],[-.06,.004],[0,.012],[.06,.004],[.085,-.03]].map(([u,o])=>pt(u,.335+(R+o)*Math.sin(t),f+c*(R+o)*Math.cos(t)))}),paint,gloss,false)
 }
 for(const s of [-1,1]){
  pipe([[s*.105,.335,.71],[s*.105,.62,.575],[s*.105,1.0,.4]],[.026,.024,.03],steel);
  pipe([[s*.1,.335,-.71],[s*.09,.4,-.2]],.024,dark);pipe([[s*.13,.42,-.66],[s*.13,.74,-.52]],.026,steel);
  // Handlebar with a rubber grip and a lever, and a mirror.
  bar([s*.03,1.055,.36],[s*.24,1.075,.32],.014,steel);bar([s*.22,1.075,.32],[s*.36,1.06,.28],.02,rubber,matte);
  bar([s*.24,1.075,.35],[s*.35,1.065,.36],.007,steel);bar([s*.21,1.08,.33],[s*.27,1.2,.33],.006,steel);
  smoothRows([[0,.0],[0,.05],[.012,.045],[.016,0]].map(([f,r])=>ring.map(([u,v])=>pt(s*.29+r*1.35*u,1.215+r*v,.335+f))),dark,gloss);
  // Side panels under the saddle, and foot pegs.
  loft([[-.42,.63,.0,.0],[-.4,.63,.05,.06],[-.25,.6,.055,.085],[-.1,.6,.05,.08],[-.06,.6,0,0]].map(([f,h,w,d])=>[f,h,w,d]),paint);
  bar([s*.1,.37,-.04],[s*.27,.37,-.04],.017,rubber,matte)
 }
 // Frame, engine and cooling fins.
 pipe([[0,.98,.36],[0,.62,.33],[0,.3,.2],[0,.28,-.25],[0,.6,-.42],[0,.78,-.62]],.03,dark);
 loft([[-.3,.4,0,0],[-.28,.4,.1,.1],[-.12,.4,.145,.135],[.08,.38,.14,.13],[.2,.37,.1,.09],[.22,.37,0,0]],[.36,.37,.39]);
 for(let k=0,m=near?6:3;k<m;k++){const h=.52+k*.16/m,r=.1-.012*(k%2);smoothRows([[h,0],[h,r],[h+.1/m,r],[h+.1/m,0]].map(([y,q])=>ring.map(([u,v])=>pt(q*u,y,.09+q*1.1*v+(y-.5)*.3))),k%2?dark:[.5,.51,.54],gloss)}
 for(const s of [-1,1])smoothRows([[.1,0],[.1,.085],[.155,.075],[.165,0]].map(([x,r])=>ring.map(([u,v])=>pt(s*x,.4+r*u,-.06+r*v))),steel,gloss);
 // Tank, saddle, tail and lamps.
 loft([[-.13,.8,.03,.02],[-.1,.8,.095,.055],[.02,.81,.135,.092],[.17,.82,.15,.108],[.29,.84,.12,.095],[.35,.855,.05,.05],[.36,.86,0,0]],paint);
 smoothRows([[.905,.034],[.93,.034],[.935,.026],[.936,0]].map(([h,r])=>ring.map(([u,v])=>pt(r*u,h,.15+r*v))),steel,gloss);
 loft([[-.72,.86,0,0],[-.7,.86,.07,.03],[-.55,.845,.115,.045],[-.42,.815,.12,.045],[-.28,.79,.13,.045],[-.14,.8,.1,.045],[-.1,.805,0,0]],[.13,.125,.13],matte);
 loft([[-.86,.8,0,0],[-.84,.8,.05,.03],[-.66,.78,.09,.05],[-.45,.72,.1,.06],[-.4,.72,0,0]],paint);
 smoothRows([[-.845,.04],[-.87,.036],[-.875,0]].map(([f,r])=>ring.map(([u,v])=>pt(1.5*r*u,.765+r*v,f))),[1.1,.06,.04],lens);
 smoothRows([[.36,.03],[.42,.085],[.5,.105],[.525,.108],[.53,.095]].map(([f,r])=>ring.map(([u,v])=>pt(r*u,.93+r*v,f))),steel,gloss);
 smoothRows([[.527,.097],[.545,.06],[.55,0]].map(([f,r])=>ring.map(([u,v])=>pt(r*u,.93+r*v,f))),[1.7,1.65,1.45],lens);
 smoothRows([[.36,.045],[.41,.045],[.41,0]].map(([f,r])=>ring.map(([u,v])=>pt(r*u,1.075+(f-.36)*.5+r*v,f-.05))),dark,gloss);
 // Header pipe curling into a silencer on the right.
 pipe([[.05,.5,.2],[.08,.42,.34],[.13,.27,.3],[.16,.23,0],[.17,.26,-.3]],.027,steel);
 pipe([[.17,.26,-.28],[.175,.27,-.34],[.18,.33,-.74],[.18,.335,-.8],[.18,.335,-.79]],[.03,.048,.052,.045,.02],steel)
}
