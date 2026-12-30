// Car bodies. Each style is one skin stretched over cross sections from bumper to
// bumper, with a second skin for the cabin. A body is built once per style and
// detail level in local right, up, forward coordinates, then placed every frame.
const carMeshes=new Map(),carTrimColor=[.05,.055,.065],carSteel=[.58,.61,.63],carGlass=[.075,.115,.14];
const ease=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t)};
// The paint slot is replaced with each car's own color when it is placed.
const paintSlot=-1;
function carShape(q){
 const {low,top,cowl,roof,back,tail}=q,F=q.front,B=-q.rear,deck=low+(q.rise||0),arch=q.tire*1.19,axleY=q.tire-.008;
 const nose=q.cute===2?low-.13:q.sport?low-.05:q.name==='Van'?low-.09:low-.15,sill=q.sport?.15:.2;
 const sweepF=q.cute===2?.42:q.cute?.26:q.sport?.3:.17,sweepB=q.cute===2?.4:q.cute?.2:q.sport?.13:.1;
 const slim=q.cute===2?.62:q.sport?.62:.69;
 const hood=f=>{
  if(f>=cowl)return nose+(deck-nose)*Math.pow(Math.max(0,(F-f)/(F-cowl)),q.cute===2?.55:.62);
  if(f>=tail)return deck;
  const t=(tail-f)/Math.max(.2,tail-B);
  return deck-(q.cute===2?.2:q.sport?-.02:.05)*t*t
 };
 const width=f=>.91-.075*ease((f-F+.62)/.62)-.05*ease((B+.5-f)/.5);
 const sweep=(f,r)=>{
  const a=clamp((f-F+.75)/.75,0,1),b=clamp((B+.6-f)/.6,0,1),k=Math.abs(r)/.86;
  return f-a*a*sweepF*k*k*k+b*b*sweepB*k*k*k
 };
 // Fenders swell over the wheels where a low body needs room for them.
 const swell=f=>{let h=0;for(const z of [-q.axle,q.axle]){const t=Math.abs(f-z)/(arch*1.7);if(t<1)h=Math.max(h,Math.cos(t*PI/2)**2)}return h};
 const lower=f=>{for(const z of [-q.axle,q.axle]){const t=Math.abs(f-z);if(t<arch-1e-4)return Math.max(sill,axleY+Math.sqrt(arch*arch-t*t))}return sill};
 const shoulder=f=>{const h=hood(f)-.07,need=axleY+arch+.055;return Math.max(h,h+(need-h)*swell(f))};
 return {F,B,deck,arch,axleY,sill,slim,hood,width,sweep,lower,shoulder,low,top,cowl,roof,back,tail}
}
function sectionStations(list,gap){
 const out=[];for(const f of list.sort((a,b)=>b-a))if(!out.length||out[out.length-1]-f>gap)out.push(f);return out
}
function carHull(q,g,lod,stripes,open){
 const close=!lod,near=close?[1,.94,.72,.38,0,-.38,-.72,-.94,-1]:lod===1?[1,.7,0,-.7,-1]:[1,0,-1];
 const list=[g.F-.1,g.F-.24,g.cowl,g.B+.12,...(close?[g.F-.42,g.cowl+.25,.35,g.tail,g.tail-.2,g.B+.28]:[-.1])];
 for(const z of [-q.axle,q.axle])for(const k of near)list.push(k===1?z+g.arch:k===-1?z-g.arch:z+k*g.arch);
 if(open)list.push(.82,-.32);
 // The rim of each wheel opening needs its own section. One that merely comes
 // close would drag the arch out along the sill.
 const gap=open?.012:.035,rims=[];for(const z of [-q.axle,q.axle])rims.push(z-g.arch,z+g.arch);
 const spans=sectionStations(list.filter(f=>f<g.F-.09&&f>g.B+.11&&rims.every(r=>f===r||Math.abs(f-r)>gap)),gap);
 // Half section, from the sill over the shoulder to the center line.
 function half(f){
  const W=g.width(f),L=g.lower(f),H=g.hood(f),S=g.shoulder(f),D=S-L,lift=Math.max(0,S-H+.07);
  const bed=q.bed&&f<g.tail-.02,rim=H+(bed?.21:0);
  if(bed)return close?[[W-.045,L],[W-.004,L+D*.13],[W,L+D*.56],[W,rim-.06],[W-.015,rim-.01],[W-.05,rim],[W-.1,rim],[.5,rim],[.08,rim]]:[[W-.03,L],[W,L+D*.5],[W,rim-.03],[W-.1,rim],[.26,rim]];
  return close?[[W-.045,L],[W-.004,L+D*.13],[W,L+D*.56],[W-.012,S-.015],[W-.05,S+.03],[W-.17,H-.012+lift*.5],[.42,H+.008],[.26,H+.014],[.08,H+.018]]
   :[[W-.03,L],[W,L+D*.5],[W-.015,S-.01],[W-.15,H-.008+lift*.5],[.26,H+.014]]
 }
 const mirror=h=>[...h,...h.slice().reverse().map(([r,y])=>[-r,y])];
 const place=(p,f)=>p.map(([r,y])=>[r,y,g.sweep(f,r)]);
 // Bumpers: the end section folds down to the sill, bulging at bumper height.
 function face(f,sign){
  const m=mirror(half(f)),L=g.sill-.03,rows=close?[[.9,.055,.985],[.62,.085,.965],[.36,.1,.965],[.12,.085,.95],[0,.04,.93]]:[[.85,.065,.98],[.35,.1,.965],[0,.05,.94]];
  return rows.map(([k,out,w])=>m.map(([r,y])=>[r*w,L+(y-L)*k,g.sweep(f,r*w)+sign*out]))
 }
 const front=face(spans[0],1).reverse(),rear=face(spans[spans.length-1],-1);
 const rows=[...front,...spans.map(f=>place(mirror(half(f)),f)),...rear],n=rows[0].length,h=n/2,a=front.length;
 const at=k=>k<a?spans[0]:k<a+spans.length?spans[k-a]:spans[spans.length-1];
 smoothRows(rows,(k,i)=>{
  const mid=(at(k)+at(k-1))/2,c=i<h?i:n-2-i;
  const bumper=k<2||k>rows.length-2;
  if(bumper||c===0&&k>=a&&k<=a+spans.length-1&&Math.abs(Math.abs(mid)-q.axle)>g.arch)return carTrimColor;
  if(stripes&&close&&c===h-2&&k>=a-1&&k<a+spans.length)return stripes;
  return paintSlot
 },(k,i)=>{
  const mid=(at(k)+at(k-1))/2,c=i<h?i:n-2-i;
  if(k>a&&k<a+spans.length){
   if(q.bed&&mid<g.tail-.02&&mid>g.B+.17&&c>=(close?6:3))return 0;
   if(open&&i>=h&&c<(close?5:3)&&mid<.82&&mid>-.32)return 0
  }
  return gloss
 },false)
}
function carCabin(q,g,lod,stripes,open){
 const close=!lod,{deck,top,cowl,roof,back,tail}=g,T=top-deck,rows=[],info=[];
 const wind=close?[0,.05,.3,.6,.85,1]:[0,.5,1],rear=close?[1,.85,.55,.22,.05,0]:[1,.5,0];
 for(const t of wind)rows.push([cowl+(roof-cowl)*t,1-Math.pow(1-t,q.cute===2?1.75:1.42),t<1?'w':'r',1-t]);
 const door=q.sport||q.bed?null:clamp(back+(q.name==='Sedan'||q.cute?.52:.95),-.36,.1),cuts=[];
 if(door!==null)cuts.push(door+.045,door-.045);
 if(close&&/SUV|Van/.test(q.name))cuts.push(back+.42,back+.34);
 if(open)cuts.push(.82,-.32);
 const steps=close?[.33,.66]:[.5];for(const t of steps)cuts.push(roof+(back-roof)*t);
 for(const f of sectionStations(cuts.filter(f=>f<roof-.03&&f>back+.03),.012))rows.push([f,1+.04*Math.sin(PI*(roof-f)/(roof-back)),'r',0]);
 for(const t of rear)rows.push([tail+(back-tail)*t,1-Math.pow(1-t,q.name==='SUV'||q.name==='Van'?2:1.45),t<1?'b':'r',0]);
 const n=close?12:8,h=n/2;
 smoothRows(rows.map(([f,v,,w])=>{
  const y=deck+T*v,u=Math.min(1,v),lean=g.slim+(.06+.05*(q.cute===2))*(1-u);
  const side=.84+(g.slim+.055-.84)*Math.pow(u*.8,q.cute===2?1.7:1.1);
  const half=close?[[.852,deck-.03],[side,deck+T*v*.79-.006*(1-u)],[lean+.012,deck+T*v*.925],[Math.min(.76,lean-.06+.04*(1-u)),y-.018*u],[.26,y+.012],[.08,y+.015]]
   :[[.852,deck-.03],[side,deck+T*v*.79],[Math.min(.76,lean-.03),y-.03*u],[.26,y+.01]];
  const bow=r=>.1*w*(1-r*r/.6);
  return [...half.map(([r,y])=>[r,y,f+bow(r)]),...half.slice().reverse().map(([r,y])=>[-r,y,f+bow(r)])]
 }),(k,i)=>{
  const c=i<h?i:n-2-i,mid=(rows[k][0]+rows[k-1][0])/2,zone=rows[k-1][2]==='w'?'w':rows[k][2]==='b'?'b':'r',cap=q.white?[.94,.94,.9]:paintSlot;
  if(c===0){
   if(door!==null&&Math.abs(mid-door)<.05)return carTrimColor;
   if(close&&/SUV|Van/.test(q.name)&&Math.abs(mid-back-.38)<.05)return carTrimColor;
   if(zone==='b'||q.sport&&mid<back+.12)return q.name==='SUV'||q.name==='Van'||q.cute?cap:paintSlot;
   return carGlass
  }
  if(c<(close?3:2))return zone==='w'&&close&&k===1?carTrimColor:cap;
  if(zone==='w'||zone==='b')return close&&(k===1||k===rows.length-1)?carTrimColor:carGlass;
  return stripes&&close&&c===h-2&&q.sport?stripes:cap
 },(k,i)=>{
  const c=i<h?i:n-2-i,mid=(rows[k][0]+rows[k-1][0])/2,zone=rows[k-1][2]==='w'?'w':rows[k][2]==='b'?'b':'r';
  if(open&&i>=h&&c===0&&mid<.82&&mid>-.32)return 0;
  const glass=c===0?!(zone==='b'||q.sport&&mid<back+.12):c>=(close?3:2)&&zone!=='r';
  return glass?clear:gloss
 },false)
}
// Flat pieces with their own facing: lamps, plates, wings and badges.
function flatPanel(a,b,c,d,color,id=matte){
 const x=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),y=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),z=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]),l=Math.hypot(x,y,z)||1;
 const n=[x/l,y/l,z/l],p=packColor(color);
 for(const v of [a,b,c,c,d,a])smoothVertex(v,n,0,p,id)
}
function buildCar(q,lod,brake,look,open,fine=false){
 const g=carShape(q),close=!lod,{F,B,deck}=g,stripe=q.stripe?[.95,.95,.91]:q.sport&&look%2?look===1?[.96,.96,.95]:carTrimColor:null;
 carHull(q,g,lod,stripe,open);carCabin(q,g,lod,stripe,open);
 // Where the bumper surface sits at a given side offset and height.
 const skin=(front,r,h)=>{
  const f=front?F-.1:B+.12,L=g.sill-.03,H=g.hood(f),k=clamp((h-L)/(H-L),0,1);
  const out=k>.62?.055+.03*(1-k)/.38+(k>.9?-.35*(k-.9):0):k>.36?.085+.015*(.62-k)/.26:.085+.015*k/.36;
  return g.sweep(f,r)+(front?out:-out)
 };
 function badge(front,x,w,h,v,color,id=matte,lift=.012,n=close?4:2){
  const z=(r,y)=>skin(front,r,y)+(front?lift:-lift);
  for(let y=h,m=v>.1&&close?3:1,j=0;j<m;j++,y+=v/m)for(let i=0;i<n;i++){
   const a=x-w/2+w*i/n,b=x-w/2+w*(i+1)/n,t=y+v/m;flatPanel([a,y,z(a,y)],[b,y,z(b,y)],[b,t,z(b,t)],[a,t,z(a,t)],color,id)
  }
 }
 function disc(front,x,h,rad,color,id,lift){
  const rim=rimAngles(close?14:8),n=rim.length-1,z=(r,y)=>skin(front,r,y)+(front?lift:-lift),at=i=>{const r=x+rad*rim[i][0],y=h+rad*rim[i][1];return [r,y,z(r,y)]},c=[x,h,z(x,h)];
  for(let i=0;i<n;i++)flatPanel(at(i),at(i+1),c,c,color,id)
 }
 const slab=(r,k,h,v,front,rear,col,id=gloss)=>{
  const p=[[r,h,front],[k,h,front],[k,h,rear],[r,h,rear]],u=p.map(([x,,z])=>[x,v,z]);
  for(let i=0;i<4;i++)flatPanel(p[i],p[(i+1)%4],u[(i+1)%4],u[i],col,id);flatPanel(...u,col,id)
 };
 const lamp=[1.9,1.86,1.62],red=brake?[2,.3,.1]:[.78,.035,.025],lampY=g.hood(F-.1)-.2;
 for(const r of [-1,1]){
  if(q.cute){
   const x=r*(q.cute===2?.47:.54),y=lampY+.02;
   disc(true,x,y,.155,carSteel,alloyFinish,.01);disc(true,x,y,.125,lamp,lens,.022);disc(false,x,y,.1,red,lens,.014)
  }else{
   badge(true,r*.6,.36,lampY-.03,q.sport?.085:.135,carTrimColor,clear);
   badge(true,r*.6,.31,lampY-.012,q.sport?.035:.095,lamp,lens,.02);
   if(q.name==='Pickup'||q.name==='Van')badge(false,r*.72,.12,g.low-.34,.27,red,lens,.035);
   else badge(false,r*.57,q.sport?.44:.4,lampY-.02,q.sport?.06:.13,red,lens)
  }
  if(close){
   badge(true,r*.62,.17,.3,.055,q.sport?carTrimColor:[1.3,1.28,1.2],clear);
   if(q.sport)badge(false,r*.36,.17,.17,.085,carSteel,alloyFinish,.03,2)
  }
 }
 if(lod<2){
 if(!q.cute){
  badge(true,0,q.sport?.92:.74,q.sport?.2:lampY-.15,q.sport?.13:.21,carTrimColor);
  if(close&&!q.sport){for(let k=0;k<4;k++)badge(true,0,.68,lampY-.125+k*.046,.012,carSteel,alloyFinish,.019);badge(true,0,.09,lampY-.075,.075,[.85,.88,.9],alloyFinish,.028,1)}
 }else{badge(true,0,.44,.34,.06,carTrimColor);if(close)badge(true,0,.6,.42,.02,carSteel,alloyFinish)}
 badge(false,0,.5,q.sport?.3:.44,.14,[.79,.86,.91],matte,.014,2);
 if(close){badge(false,0,.38,q.sport?.345:.49,.036,[.17,.26,.42],matte,.018,2);badge(true,0,1.1,.215,.05,carTrimColor)}
 }
 // Wheel housings and arches.
 const rim=rimAngles(12);
 if(lod<2)for(const r of [-1,1])for(const z of [-q.axle,q.axle]){
  const R=g.arch,W=g.width(z),at=(i,x,k=R)=>[r*x,g.axleY+k*rim[i][1],g.sweep(z+k*rim[i][0],r*W)];
  for(let i=0;i<6;i++)flatPanel(at(i,W-.05),at(i+1,W-.05),at(i+1,.58),at(i,.58),[.03,.03,.034]);
  if(close)for(let i=0;i<6;i++)flatPanel(at(i,.6),at(i+1,.6),[r*.6,g.axleY,z],[r*.6,g.axleY,z],[.03,.03,.034]);
  if(q.fender)smoothRows(Array.from({length:7},(_,i)=>[at(i,.74,R+.02),at(i,.86,R+.1),at(i,.95,R+.06),at(i,.985,R-.005),at(i,.955,R-.04)]),paintSlot,gloss,false);
  else if(q.name==='SUV')smoothRows(Array.from({length:7},(_,i)=>[at(i,W-.015,R+.055),at(i,W+.014,R+.045),at(i,W+.016,R),at(i,W-.02,R-.015)]),carTrimColor,matte,false)
 }
 // Belt line, mirrors, handles and door seams.
 if(lod<2)for(const r of [-1,1]){
  if(open&&r<0)continue;
  const m=g.cowl-.36,y=deck+.075,mir=(x,u,v)=>[r*x,y+u,m+v];
  smoothRows([[.84,.02,.02,.02],[.93,.05,.075,.06],[1.03,.058,.085,.06],[1.075,.02,.04,.03]].map(([x,a,b,c])=>[mir(x,-a,-c),mir(x,-a,c),mir(x,b,c*.55),mir(x,b,-c)]),paintSlot,gloss);
  if(close){
   flatPanel(mir(.94,-.035,-.066),mir(1.045,-.035,-.066),mir(1.045,.066,-.066),mir(.94,.066,-.066),[.4,.5,.58],clear);
   if(!q.cute)flatPanel([r*.862,deck-.034,g.tail+.12],[r*.862,deck-.034,g.cowl-.1],[r*.853,deck-.012,g.cowl-.1],[r*.853,deck-.012,g.tail+.12],carSteel,alloyFinish);
   const y0=g.shoulder(0),W=g.width(0)+.004;
   for(const z of q.front<2||q.sport||q.bed?[-.16]:[-1.02,-.16]){if(z<-q.axle+g.arch+.05)continue;slab(r*W,r*(W+.022),y0-.115,y0-.085,z+.2,z,carSteel)}
   for(const z of [Math.max(-.42,-q.axle+g.arch+.06),Math.min(.82,q.axle-g.arch-.05)])flatPanel([r*(W-.004),g.sill+.09,z],[r*(W-.004),g.sill+.09,z+.012],[r*W,y0-.03,z+.012],[r*W,y0-.03,z],[.02,.02,.024])
  }
 }
 if(q.wing){
  for(const r of [-.55,.55])slab(r-.025,r+.025,deck-.02,deck+.2,B+.36,B+.2,carTrimColor);
  smoothRows([-.86,-.6,0,.6,.86].map(r=>[[r,deck+.2,B+.4],[r,deck+.24,B+.3],[r,deck+.245,B+.06],[r,deck+.215,B+.08]]),carTrimColor,gloss)
 }
 if(q.sport){
  for(const r of [-1,1])flatPanel([r*.914,.27,-.4],[r*.914,.27,-.78],[r*.916,.53,-.74],[r*.914,.44,-.4],carTrimColor);
  slab(-.8,.8,.09,.125,F-.02,F-.4,carTrimColor)
 }
 if(q.bed){
  const f=g.tail-.03,b=B+.17,l=g.low+.012,h=g.low+.205,w=.8;
  flatPanel([-w,l,f],[w,l,f],[w,l,b],[-w,l,b],[.1,.105,.11]);
  for(const r of [-1,1])flatPanel([r*w,l,f],[r*w,l,b],[r*w,h,b],[r*w,h,f],[.12,.125,.13]);
  for(const z of [f,b])flatPanel([-w,l,z],[w,l,z],[w,h,z],[-w,h,z],[.12,.125,.13]);
  if(look%2)slab(-.5,.18,l,l+.29,-1.0,-1.62,[.62,.43,.24],matte)
 }
 if(fine)carFittings(q,g,brake,look,open,{skin,badge,disc,slab});
 // Tires and rims. Spokes turn, so they are drawn live up close.
 for(const r of [-1,1])for(const z of [-q.axle,q.axle]){
  const from=batch.length;
  const n=close?20:lod===1?10:7,a=rimAngles(n),size=q.tire,at=(k,x)=>Array.from({length:n},(_,i)=>[r*x,g.axleY+k*size*a[i][1],z+k*size*a[i][0]]);
  smoothRows([at(.93,.67),at(1,.71),at(1,.86),at(.95,.9),at(.72,.905)],[.045,.047,.052]);
  smoothRows([at(.72,.905),at(.68,.9),at(.62,.84)],q.cute?[.93,.92,.87]:q.sport?[.16,.17,.19]:[.5,.53,.56],gloss);
  smoothRows([at(.62,.84),at(0,.83)],close?[.06,.062,.068]:q.cute?[.9,.89,.84]:[.36,.38,.4],gloss);
  if(z>0)wheelParts.push([from,batch.length,r*.78,z])
 }
}
// Panel gaps, trim and working parts that only show up close. Everything here
// follows the skin of the body, so the gaps bend with the metal.
function carFittings(q,g,brake,look,open,{skin,badge,disc,slab}){
 const {F,B,deck}=g,dark=[.025,.025,.03],top=(r,f)=>{
  const H=g.hood(f),W=g.width(f),a=Math.abs(r),lift=Math.max(0,g.shoulder(f)-H+.07),edge=H-.012+lift*.5;
  return a<.26?H+.016:a<.42?blend(H+.014,H+.008,(a-.26)/.16):blend(H+.008,edge,Math.min(1,(a-.42)/(W-.59)))
 };
 // A seam drawn along the top of the hood or trunk through points [r, f].
 const seam=(pts,w=.006,color=dark,id=matte,raise=.009)=>{
  for(let k=1;k<pts.length;k++){
   const [r,f]=pts[k-1],[u,v]=pts[k],l=Math.hypot(u-r,v-f)||1,x=(v-f)/l*w,z=-(u-r)/l*w,P=(a,b)=>[a,top(a,b)+raise,g.sweep(b,a)];
   flatPanel(P(r-x,f-z),P(r+x,f+z),P(u+x,v+z),P(u-x,v-z),color,id)
  }
 };
 const along=(r,a,b,n=7)=>Array.from({length:n},(_,k)=>[r,a+(b-a)*k/(n-1)]),across=(f,r,n=9)=>Array.from({length:n},(_,k)=>[-r+2*r*k/(n-1),f]);
 const hoodEnd=F-(q.sport?.36:.3),hoodSide=q.cute===2?.46:.6;
 for(const r of [-1,1])seam(along(r*hoodSide,g.cowl-.02,hoodEnd));
 seam(across(hoodEnd,hoodSide));seam(across(g.cowl-.02,hoodSide));
 // A pressed crease on each side of the hood catches the light.
 if(q.sport||q.name==='Pickup')for(const r of [-1,1])for(const [o,k] of [[0,.62],[.014,1.25]])seam(along(r*(.3+o),g.cowl-.12,hoodEnd+.2),.006,[.4*k,.4*k,.42*k],gloss,.005);
 if(g.tail-B>.42&&!q.bed){
  const a=g.tail-.05,b=B+.24;for(const r of [-1,1])seam(along(r*.62,a,b,5));seam(across(b,.62));
  if(q.sport===2)for(let k=0;k<5;k++)slab(-.46,.46,top(0,a-.1-k*.1)+.002,top(0,a-.1-k*.1)+.022,a-.08-k*.1,a-.125-k*.1,carTrimColor)
 }
 // Wipers rest along the bottom of the windshield.
 for(const r of [-.38,.24])flatPanel([r-.02,deck+.032,g.cowl+.085],[r-.02,deck+.044,g.cowl+.06],[r+.4,deck+.075,g.cowl+.02],[r+.4,deck+.062,g.cowl+.045],dark);
 const long=q.name==='SUV'||q.name==='Van'||q.name==='Pickup';
 if(q.name==='SUV')for(const r of [-1,1]){
  const f=g.roof-.12,b=g.back+.2,y=g.top+.012,x=r*.6;
  slab(x-.016,x+.016,y+.035,y+.062,f,b,carSteel);for(const z of [f-.03,(f+b)/2,b+.09])slab(x-.014,x+.014,y-.03,y+.036,z,z-.06,carTrimColor)
 }
 if(!q.cute&&!q.bed){const f=g.back+(long?.3:.14),y=g.top+(long?.01:-.012);flatPanel([0,y,f],[.018,y,f-.17],[0,y+.075,f-.16],[0,y+.075,f-.16],dark,gloss);flatPanel([0,y,f],[-.018,y,f-.17],[0,y+.075,f-.16],[0,y+.075,f-.16],dark,gloss)}
 // Lamp internals: round projectors behind the lens and a bright running strip.
 const y=g.hood(F-.1)-.2;
 if(!q.cute){
  for(const r of [-1,1]){
   if(!q.sport)for(const x of [.51,.66]){disc(true,r*x,y+.036,.044,[.32,.34,.37],clear,.026);disc(true,r*x,y+.036,.027,[1.9,1.88,1.75],lens,.03)}
   badge(true,r*.6,.32,q.sport?y-.03:y+.092,.013,[1.6,1.6,1.55],lens,.027)
  }
  badge(false,0,.72,q.sport?y+.055:Math.min(g.low-.05,y+.17),.02,brake?[2,.25,.08]:[.55,.03,.02],lens,.02)
 }else for(const r of [-1,1])disc(true,r*(q.cute===2?.47:.54),y+.02,.05,[.5,.53,.57],clear,.03);
 // Tailpipes, a rear diffuser on the fast ones and a frame round the plate.
 for(const r of q.sport?[-.5,-.4,.4,.5]:q.cute?[.38]:[-.44]){disc(false,r,q.sport?.215:.2,.042,carSteel,alloyFinish,.05);disc(false,r,q.sport?.215:.2,.031,dark,matte,.054)}
 if(q.sport)for(let k=-3;k<=3;k++)slab(k*.13-.006,k*.13+.006,.11,.22,B+.1,B-.02,carTrimColor);
 const py=q.sport?.3:.44;for(const v of [py-.012,py+.14])badge(false,0,.53,v,.012,carSteel,alloyFinish,.017,2);
 // Sill, side crease, fuel flap.
 const W=g.width(0)+.003,front=q.axle-g.arch-.07,back=-q.axle+g.arch+.07;
 for(const r of [-1,1]){
  if(open&&r<0)continue;
  const h=g.sill+(g.shoulder(0)-g.sill)*.60;
  flatPanel([r*W,h,back],[r*W,h,front],[r*(W-.001),h+.011,front],[r*(W-.001),h+.011,back],[1.05,1.05,1.05].map(v=>v*.42),gloss);
  flatPanel([r*W,h-.013,back],[r*W,h-.013,front],[r*W,h,front],[r*W,h,back],dark,gloss);
  if(q.sport)slab(r*(W-.05),r*(W+.035),g.sill-.03,g.sill+.015,front,back,carTrimColor);
  if(r>0&&!q.bed){const z=-q.axle+g.arch*.1,yy=g.shoulder(z)-.11;disc3(r*(g.width(z)+.004),yy,z,.066)}
 }
 function disc3(x,cy,cz,rad){for(let i=0;i<14;i++){const a=i*PI/7,b=a+PI/7,p=(t,k)=>[x,cy+k*Math.sin(t),cz+k*Math.cos(t)];flatPanel(p(a,rad),p(b,rad),p(b,rad-.007),p(a,rad-.007),dark)}}
 // Brake discs and calipers sit behind the spokes. Tires get grooves.
 for(const r of [-1,1])for(const z of [-q.axle,q.axle]){
  const from=batch.length,cy=g.axleY,p=(k,a,x)=>[r*x,cy+k*Math.sin(a),z+k*Math.cos(a)];
  for(let i=0;i<16;i++){const a=i*PI/8,b=a+PI/8;flatPanel(p(q.tire*.18,a,.846),p(q.tire*.18,b,.846),p(q.tire*.52,b,.846),p(q.tire*.52,a,.846),[.46,.47,.49],gloss)}
  const c=z>0?PI*.82:PI*.18,col=q.sport?[.85,.1,.06]:[.3,.31,.33];
  for(let i=0;i<4;i++){const a=c-.36+i*.18,b=a+.18;flatPanel(p(q.tire*.36,a,.862),p(q.tire*.36,b,.862),p(q.tire*.58,b,.862),p(q.tire*.58,a,.862),col,gloss)}
  for(const x of [.75,.785,.82])for(let i=0;i<20;i++){const a=i*PI/10,b=a+PI/10,k=q.tire*1.002;flatPanel(p(k,a,x-.005),p(k,b,x-.005),p(k,b,x+.005),p(k,a,x+.005),[.012,.012,.014])}
  if(z>0)wheelParts.push([from,batch.length,r*.78,z])
 }
}
// Where the front wheels sit in the list of vertices, so they can be steered.
let wheelParts=[];
function carMesh(q,lod,brake,look,open,fine=false){
 const key=`${q.name}/${lod}/${+brake}/${look}/${+open}/${+fine}`;
 let m=carMeshes.get(key);
 if(!m){
  const kept=batch;batch=[];wheelParts=[];buildCar(q,lod,brake,look,open,fine);m=new Float32Array(batch);m.wheels=wheelParts.sort((a,b)=>a[0]-b[0]);batch=kept;carMeshes.set(key,m)
 }
 return m
}
function placeCar(m,c,s,b,y,slope,paint){
 const color=packColor(paint),x=c.x,z=c.z;const typed=!!batch.data;if(typed)batch.reserve(m.length);else if(smoothOut.length<m.length)smoothOut=new Float32Array(m.length*2);
 const out=typed?batch.data:smoothOut;let t=typed?batch.length:0;
 const rack=c.rack||0,parts=Math.abs(rack)>.004&&m.wheels||[],rc=Math.cos(rack),rs=Math.sin(rack);let k=0;
 for(let i=0;i<m.length;i+=9,t+=9){
  let r=m[i],f=m[i+2],u=m[i+6],w=m[i+8];const h=m[i+1],p=m[i+3];
  while(k<parts.length&&i>=parts[k][1])k++;
  if(k<parts.length&&i>=parts[k][0]){
   const [,,x0,z0]=parts[k],a=r-x0,b0=f-z0;r=x0+a*rc+b0*rs;f=z0+b0*rc-a*rs;
   const n=u*rc+w*rs;w=w*rc-u*rs;u=n
  }
  out[t]=x+b*r+s*f;out[t+1]=y+h+slope*f;out[t+2]=z+s*r-b*f;out[t+3]=p<0?color:p;out[t+4]=m[i+4];out[t+5]=m[i+5];
  out[t+6]=b*u+s*w;out[t+7]=m[i+7]-slope*w;out[t+8]=s*u-b*w
 }
 if(typed)batch.length=t;else for(let i=0;i<t;i++)batch.push(out[i])
}
function carSpokes(c,q,pt,s,b){
 const y=q.tire-.008,size=q.tire*.66,col=q.cute?[.95,.94,.9]:q.sport?[.2,.21,.24]:[.7,.73,.77],n=q.sport?10:5,wide=q.sport?.1:.2;
 for(const r of [-1,1])for(const z of [-q.axle,q.axle]){
  const rc=z>0?Math.cos(c.rack||0):1,rs=z>0?Math.sin(c.rack||0):0,place=(x,h,f)=>pt(r*.78+(x-r*.78)*rc+f*rs,h,z+f*rc-(x-r*.78)*rs);
  const at=(l,a)=>place(r*.888,y+l*Math.sin(a),l*Math.cos(a)),hub=place(r*.9,y,0);
  for(let i=0;i<n;i++){
   const a=2*PI*i/n+(c.roll||0);
   flatPanel(at(size*.2,a-.5),at(size*.2,a+.5),at(size,a+wide),at(size,a-wide),col,gloss);
   flatPanel(at(size*.26,a-.63),at(size*.26,a+.63),hub,hub,shade(col,.8),gloss)
  }
 }
}
function drawCarBody(c,d){
 const s=Math.sin(c.a),b=Math.cos(c.a),y=ground(c.x,c.z);
 const slope=d>105?0:(ground(c.x+2*s,c.z-2*b)-ground(c.x-2*s,c.z+2*b))/4;
 const pt=(r,h,f)=>[c.x+b*r+s*f,y+h+slope*f,c.z+s*r-b*f],q=carStyle(c),close=d<30,skin=c.dmg&&d<75?carShape(q):null,bent=[0,0,0];
 // Anything stuck to the body follows its dents.
 const on=skin?(r,h,f)=>{dentPoint(c.dmg,q,skin,r,h,f,bent);return pt(...bent)}:pt;
 const nose=q.front-.13-.4*Math.min(1,c.dmg?.front||0),back=.12-q.rear+.4*Math.min(1,c.dmg?.rear||0);
 if(d<60)quad(pt(-.86,.037,nose),pt(.86,.037,nose),pt(.86,.037,back),pt(-.86,.037,back),13,[.146,.158,.168]);
 if(close){
  if(c.wheelX!==undefined)c.roll=((c.roll||0)-((c.x-c.wheelX)*s-(c.z-c.wheelZ)*b)/q.tire)%(2*PI);
  c.wheelX=c.x;c.wheelZ=c.z
 }
 const open=sequence?.kind==='car'&&sequence.car===c&&sequence.door>.02;
 const shellFrom=batch.length;
 const lod=close?0:d<75?1:2,trim=(c.id||0)%4===1?1:(c.id||0)%2?3:0,fine=d<15&&graphicsMode>0,shared=carMesh(q,lod,!!c.brake,trim,open,fine);
 placeCar(c.dmg&&lod<2?hurtMesh(c,shared,lod+(c.brake?'b':'')+(open?'o':'')+(fine?'f':''),close):shared,c,s,b,y,slope,c.paint);
 if(close&&(c===driving||c===circuit?.me)){
  if(Math.abs(c.bank||0)>.0005)rotateFall(shellFrom,c.x,y+.45,c.z,b,s,c.bank);
  if(Math.abs(c.dive||0)>.0005)rotateFall(shellFrom,c.x,y+.45,c.z,s,-b,c.dive)
 }
 if(close)carSpokes(c,q,pt,s,b);
 // Amber indicators at the corners while the car moves over.
 if(c.blink&&d<75&&!c.parked&&(time*1.5+(c.id||0)*.17)%1<.55)for(const f of [1,-1]){
  const r=c.blink*.64,h=q.low-(f>0?.32:.24),g=carShape(q),o=f>0?g.sweep(g.F-.1,.64)+.105:g.sweep(g.B+.12,.64)-.105;
  quad(on(r-.09,h,o),on(r+.09,h,o),on(r+.09,h+.085,o),on(r-.09,h+.085,o),13,[2.6,1.15,.12])
 }
 if(c.ypd&&d<78)policeLivery(c,on,q.top);
 if(open){
  const deck=q.low+(q.rise||0);
  hingedDoor((r,h,f)=>pt(r,h<=.9?h*deck/.91:deck+(h-.9)*(q.top-deck)/.54,f),sequence.door*1.22,c.paint);
  quad(pt(-.34,.2,-.34),pt(-.34,.2,.85),pt(-.34,q.top-.05,.85),pt(-.34,q.top-.05,-.34),13,[.09,.11,.13])
 }
}
