// Rooms you walk through behind a college door. Like the teaching interiors in classrooms.js,
// each model has its own local metres: x and z follow the college's plan directions (z south),
// and y is height above the entrance floor. Rooms are rectangles. Walls, windows, ceilings and
// furniture are drawn from short descriptions in rescorooms.js.
const ROOM_DAY=[1.02,1.12,1.22],ROOM_LAMP=[2.05,1.72,1.16];
// A straight bar between two points, for trusses, rails and chandelier arms.
function roomBar(p,q,w,h,col){
 const Q=(a,b,c,d,k)=>quad(a,b,c,d,13,k);
 const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],L=Math.hypot(...d)||1,f=Math.hypot(d[0],d[2]);
 const s=f>1e-4?[-d[2]/f,0,d[0]/f]:[1,0,0],n=[(s[1]*d[2]-s[2]*d[1])/L,(s[2]*d[0]-s[0]*d[2])/L,(s[0]*d[1]-s[1]*d[0])/L];
 const c=(o,i,j)=>o.map((v,k)=>v+s[k]*w*.5*i+n[k]*h*.5*j),R=[[1,1],[1,-1],[-1,-1],[-1,1]];
 for(let i=0;i<4;i++){const [a,b]=[R[i],R[(i+1)%4]];Q(c(p,...a),c(p,...b),c(q,...b),c(q,...a),shade(col,[.86,.7,.92,1.06][i]))}
 Q(...R.map(r=>c(p,...r)),shade(col,.8));Q(...R.map(r=>c(q,...r)),shade(col,.8))
}

// Two rolled edges and a welt around the cushion. P maps across, along
// and out of the fabric, so the same shape works upright or reclined.
function roomCushion(P,w,d,h,c){
 const a=w/2,b=d/2,r=Math.min(.052,w*.14,d*.14,h*.32);
 const rim=(k,y)=>[[-a+r,-b+k],[a-r,-b+k],[a-k,-b+r],[a-k,b-r],
  [a-r,b-k],[-a+r,b-k],[-a+k,b-r],[-a+k,-b+r]].map(([x,z])=>P(x,z,y));
 let last=rim(.8*r,0);
 for(const [k,y,tone] of [[.08,h*.23,.72],[0,h*.68,.94],[.1,h*.75,1.22],[.82,h,1.06]]){
  const next=rim(k*r,y),col=shade(c,tone);
  for(let i=0;i<8;i++){
   const j=(i+1)%8;quad(last[i],last[j],next[j],next[i],13,col)
  }
  last=next
 }
 quad(last[0],last[1],last[4],last[5],13,c);
 quad(last[1],last[2],last[3],last[4],13,c);
 quad(last[5],last[6],last[7],last[0],13,c)
}
function suiteKit({box:B,block,zone,blocks,spots}){
 const rooms=[],links=[],people=[],exits=[],tall=[],Q=(a,b,c,d,col)=>quad(a,b,c,d,13,col);
 const lit=campusSky.night,pane=ROOM_DAY.map((v,i)=>blend(v,[.05,.075,.14][i],lit)),haze=[.66,.80,.74].map((v,i)=>blend(v,[.035,.05,.08][i],lit));
 const bar=roomBar;
 const poly=(pts,w,h,col)=>{for(let i=1;i<pts.length;i++)bar(pts[i-1],pts[i],w,h,col)};
 // One wall of a room. s runs left to right for someone facing it, h is height, d comes out.
 function side(r,k){
  const [x0,z0,x1,z1]=r.r,y=r.y;
  const at={N:(s,h,d=0)=>[x0+s,y+h,z0+d],S:(s,h,d=0)=>[x1-s,y+h,z1-d],W:(s,h,d=0)=>[x0+d,y+h,z1-s],E:(s,h,d=0)=>[x1-d,y+h,z0+s]}[k];
  const flat=k==='N'||k==='S';
  return {k,r,at,L:flat?x1-x0:z1-z0,a:{N:0,E:PI/2,S:PI,W:-PI/2}[k],
   // The distance along the wall of a plan coordinate.
   s:p=>k==='N'?p-x0:k==='S'?x1-p:k==='W'?z1-p:p-z0}
 }
 const flat=(w,s,h,a,v,d,col)=>Q(w.at(s-a/2,h,d),w.at(s+a/2,h,d),w.at(s+a/2,h+v,d),w.at(s-a/2,h+v,d),col);
 function slab(w,s,h,a,v,d,t,col){
  flat(w,s,h,a,v,d+t,col);
  for(const j of [-1,1])Q(w.at(s+j*a/2,h,d),w.at(s+j*a/2,h,d+t),w.at(s+j*a/2,h+v,d+t),w.at(s+j*a/2,h+v,d),shade(col,j<0?.76:.86));
  Q(w.at(s-a/2,h+v,d),w.at(s+a/2,h+v,d),w.at(s+a/2,h+v,d+t),w.at(s-a/2,h+v,d+t),shade(col,1.1));
  Q(w.at(s-a/2,h,d),w.at(s+a/2,h,d),w.at(s+a/2,h,d+t),w.at(s-a/2,h,d+t),shade(col,.6))
 }
 // The head of an opening: height above the springing at t from -1 to 1.
 const heads={flat:()=>0,round:t=>Math.sqrt(Math.max(0,1-t*t)),seg:t=>Math.sqrt(Math.max(0,1-t*t*.8))-.447,point:t=>{const u=Math.abs(t);return 1.36*Math.sqrt(Math.max(0,1-((u+.42)/1.42)**2))/.955},tudor:t=>.52*(1-Math.abs(t)**2.4)};
 // Cut openings into a wall and trim them. Each hole: {s,w,h0,h1,head,...}.
 function wall(w,H,holes,o){
  const {col,panel=0,wood=[.4,.22,.12],bay=1.15,rows=1,dado}=o,cuts=holes.slice().sort((a,b)=>a.s-b.s);
  const fill=(a,b,h0,h1)=>{
   if(b-a<.004||h1-h0<.004)return;
   if(panel&&h0<panel){
    const t=Math.min(h1,panel);flat(w,(a+b)/2,h0,b-a,t-h0,0,wood);
    const n=Math.max(1,Math.round((b-a)/bay)),s=(b-a)/n,m=Math.max(1,Math.round(rows*(t-h0)/panel));
    if(s>.3)for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const v=(t-h0-.1)/m;if(v<.24)continue;
     const S=a+(i+.5)*s,y=h0+.07+j*v;
     flat(w,S,y,s-.13,v-.09,.012,shade(wood,.72));flat(w,S,y+.045,s-.22,v-.18,.02,shade(wood,1.13))
    }
    if(t<h1)flat(w,(a+b)/2,t,b-a,h1-t,0,col);
   }else flat(w,(a+b)/2,h0,b-a,h1-h0,0,col)
  };
  let at=0;
  for(const c of cuts){
   const l=c.s-c.w/2,q=c.s+c.w/2;fill(at,l,0,H);at=q;
   if(c.h0>.01)fill(l,q,0,c.h0);
   const f=heads[c.head||'flat'],rise=c.w/2,n=c.head&&c.head!=='flat'?14:1,top=c.h1+(n>1?rise*1.02:0);
   if(n>1){
    for(let i=0;i<n;i++){
     const t0=-1+2*i/n,t1=-1+2*(i+1)/n,a=c.s+t0*rise,b=c.s+t1*rise;
     Q(w.at(a,c.h1+rise*f(t0)),w.at(b,c.h1+rise*f(t1)),w.at(b,top),w.at(a,top),c.h1>panel?col:o.arch||col);
     // The underside of the arch.
     Q(w.at(a,c.h1+rise*f(t0)),w.at(b,c.h1+rise*f(t1)),w.at(b,c.h1+rise*f(t1),-c.deep),w.at(a,c.h1+rise*f(t0),-c.deep),shade(c.jamb,.7));
     if(c.trim)Q(w.at(c.s+t0*rise,c.h1+rise*f(t0),.035),w.at(c.s+t1*rise,c.h1+rise*f(t1),.035),w.at(c.s+t1*(rise+c.trim),c.h1+(rise+c.trim)*f(t1)+.02,.035),w.at(c.s+t0*(rise+c.trim),c.h1+(rise+c.trim)*f(t0)+.02,.035),c.jamb)
    }
   }else Q(w.at(l,c.h1),w.at(q,c.h1),w.at(q,c.h1,-c.deep),w.at(l,c.h1,-c.deep),shade(c.jamb,.65));
   fill(l,q,Math.min(top,H),H);
   for(const [e,j] of [[l,-1],[q,1]])Q(w.at(e,c.h0),w.at(e,c.h0,-c.deep),w.at(e,c.h1,-c.deep),w.at(e,c.h1),shade(c.jamb,j<0?.8:.9));
   Q(w.at(l,c.h0),w.at(q,c.h0),w.at(q,c.h0,-c.deep),w.at(l,c.h0,-c.deep),c.jamb);
   if(c.trim){
    for(const j of [-1,1])slab(w,c.s+j*(rise+c.trim/2),c.h0>.1?c.h0-.02:0,c.trim,c.h1-c.h0+.02,0,.05,c.jamb);
    if(n<2)slab(w,c.s,c.h1,c.w+2*c.trim,c.trim,0,.05,c.jamb);
    if(c.h0>.1)slab(w,c.s,c.h0-.13,c.w+2*c.trim+.1,.11,0,.13,shade(c.jamb,1.05))
   }
  }
  fill(at,w.L,0,H);
  // Skirting and the cap of the paneling stop at the openings they meet.
  const strip=(h,v,t,c2)=>{let a=0;for(const c of [...cuts.filter(c=>c.h0<h+v&&c.h1+c.w/2*(heads[c.head||'flat'](0))>h),{s:w.L+1,w:2}]){const b=Math.min(w.L,c.s-c.w/2-(c.trim||0));if(b-a>.03)slab(w,(a+b)/2,h,b-a,v,0,t,c2);a=c.s+c.w/2+(c.trim||0)}};
  strip(0,.17,.035,shade(panel?wood:o.base||shade(col,.72),.85));if(panel)strip(panel,.12,.09,shade(wood,1.12));if(dado)strip(dado,.07,.05,wood)
 }
 // Leaded or many-paned glass in a hole.
 function glaze(w,c){
  const z=-c.deep+.015,col=c.bars||[.3,.3,.3],f=heads[c.head||'flat'],R=c.w/2,n=c.head&&c.head!=='flat'?14:1,H=c.h1-c.h0;
  flat(w,c.s,c.h0,c.w,H*.34,z,haze);flat(w,c.s,c.h0+H*.34,c.w,H*.66,z,pane);
  if(n>1)for(let i=0;i<n;i++){const t0=-1+2*i/n,t1=-1+2*(i+1)/n;Q(w.at(c.s+t0*R,c.h1,z),w.at(c.s+t1*R,c.h1,z),w.at(c.s+t1*R,c.h1+R*f(t1),z),w.at(c.s+t0*R,c.h1+R*f(t0),z),shade(pane,1.05))}
  const lights=c.lights||2,rows=c.rows||3,stone=c.mullion||c.jamb;
  for(let i=1;i<lights;i++){const t=-1+2*i/lights;flat(w,c.s+t*R,c.h0,c.bar||.09,H+R*f(t),z+.06,stone)}
  for(let j=1;j<rows;j++)flat(w,c.s,c.h0+H*j/rows,c.w,(c.bar||.09)*.9,z+.065,stone);
  const fine=c.fine||0;
  for(let i=1;i<lights*fine;i++)if(i%fine){const t=-1+2*i/(lights*fine);flat(w,c.s+t*R,c.h0,.03,H+R*f(t)*.97,z+.05,col)}
  if(fine)for(let j=1,m=Math.round(H/.42);j<m;j++)flat(w,c.s,c.h0+H*j/m,c.w,.028,z+.05,col);
  if(n>1&&c.head!=='tudor')flat(w,c.s,c.h1-.035,c.w,.08,z+.065,stone);
  for(const j of [-1,1])flat(w,c.s+j*(R-.03),c.h0,.06,H,z+.066,stone);
  if(c.curtain)for(const j of [-1,1])for(let i=0;i<4;i++)slab(w,c.s+j*(R+.05+i*.1),Math.max(.1,c.h0-.25),.095,H+R*.55+.25,.06+(i%2)*.045,.05,shade(c.curtain,.8+.13*(i%3)));
  if(c.valance)slab(w,c.s,c.h1-.5+(n>1?R*.2:0),c.w+.1,.62,.05,.09,c.valance);
  if(c.seat){slab(w,c.s,0,c.w,.45,0,.42,c.wood||[.4,.24,.13]);slab(w,c.s,.45,c.w-.06,.09,0,.42,c.seat)}
 }
 // A window set on the face of a wall, for a second row above arches or cases.
 function highWindow(w,c){
  if(c.p!=null)c.s=w.s(c.p);const j=c.jamb||[.76,.7,.6],t=.13;c={deep:-.03,jamb:j,...c};glaze(w,c);
  const R=c.w/2,f=heads[c.head||'flat'];for(const k of [-1,1])slab(w,c.s+k*(R+t/2),c.h0,t,c.h1-c.h0,0,.13,j);slab(w,c.s,c.h0-.12,c.w+2*t,.12,0,.17,j);
  if(!c.head||c.head==='flat')slab(w,c.s,c.h1,c.w+2*t,t,0,.13,j);
  else for(let i=0;i<14;i++){const a=-1+i/7,b=-1+(i+1)/7;Q(w.at(c.s+a*R,c.h1+R*f(a),.13),w.at(c.s+b*R,c.h1+R*f(b),.13),w.at(c.s+b*(R+t),c.h1+(R+t)*f(b),.13),w.at(c.s+a*(R+t),c.h1+(R+t)*f(a),.13),j)}
 }
 // Door leaves standing in an opening, or a plain opening when there is no wood.
 function leaves(w,c){
  if(!c.wood)return;
  const f=heads[c.head||'flat'],R=c.w/2,z=-c.deep+.05,n=c.w>1.35?2:1;
  if(c.shut){
   for(let i=0;i<n;i++){
    const a=c.w/n,s=c.s-R+a*(i+.5);slab(w,s,0,a-.03,c.h1,z,.07,c.wood);
    for(const [h,v] of [[.18,.75],[1.05,c.h1-1.25]])flat(w,s,h,a-.3,v,z+.085,shade(c.wood,.8));
    if(c.glass)flat(w,s,1.15,a-.42,c.h1-1.45,z+.095,c.glass===true?[1.1,1.0,.76]:c.glass);
    slab(w,s+(n>1?(i?-1:1)*(a/2-.12):a/2-.14),1,.05,.16,z+.07,.06,[.8,.6,.28])
   }
   if(c.head&&c.head!=='flat')for(let i=0;i<14;i++){const t0=-1+i/7,t1=-1+(i+1)/7;Q(w.at(c.s+t0*R,c.h1,z+.04),w.at(c.s+t1*R,c.h1,z+.04),w.at(c.s+t1*R,c.h1+R*f(t1),z+.04),w.at(c.s+t0*R,c.h1+R*f(t0),z+.04),c.fan?[1.2,1.12,.9]:c.wood)}
   if(c.fan)for(let i=1;i<6;i++){const a=PI*i/6;Q(w.at(c.s,c.h1,z+.06),w.at(c.s+.05,c.h1,z+.06),w.at(c.s+.05+R*.98*Math.cos(a),c.h1+R*.98*Math.sin(a),z+.06),w.at(c.s+R*.98*Math.cos(a),c.h1+R*.98*Math.sin(a),z+.06),c.jamb)}
  }else for(let i=0;i<n;i++){
   // Held open against the jamb.
   const j=n>1?(i?1:-1):-1,a=c.w/n-.04,p=w.at(c.s+j*(R-.02),0,.02),q=w.at(c.s+j*(R-.02),0,a);
   Q([p[0],p[1]+.02,p[2]],[q[0],q[1]+.02,q[2]],[q[0],q[1]+c.h1-.03,q[2]],[p[0],p[1]+c.h1-.03,p[2]],c.wood);
   const p2=w.at(c.s+j*(R-.075),0,.02),q2=w.at(c.s+j*(R-.075),0,a);
   Q([p2[0],p2[1]+.02,p2[2]],[q2[0],q2[1]+.02,q2[2]],[q2[0],q2[1]+c.h1-.03,q2[2]],[p2[0],p2[1]+c.h1-.03,p2[2]],shade(c.wood,.85));
   Q([q[0],q[1]+.02,q[2]],[q2[0],q2[1]+.02,q2[2]],[q2[0],q2[1]+c.h1-.03,q2[2]],[q[0],q[1]+c.h1-.03,q[2]],shade(c.wood,1.1))
  }
 }
 // The ceiling over a room, as a profile across its short side drawn along its long side.
 const curve=(n,f)=>Array.from({length:n+1},(_,i)=>{const t=-1+2*i/n;return [t,f(t)]});
 const profiles={flat:()=>[[-1,0],[1,0]],gable:h=>[[-1,0],[0,h],[1,0]],round:h=>curve(18,t=>h*Math.sqrt(Math.max(0,1-t*t))),
  pointed:h=>curve(18,t=>h*(1-Math.abs(t)**1.75)),low:h=>curve(18,t=>h*Math.sqrt(Math.max(0,1-(Math.abs(t)**2.3)))*(1-.1*Math.abs(t))),
  tray:(h,k=.45)=>[[-1,0],[-k,h],[k,h],[1,0]],barn:h=>[[-1,0],[-.78,.58*h],[-.36,h],[.36,h],[.78,.58*h],[1,0]],
  cove:h=>[[-1,0],[-.985,.38*h],[-.93,.7*h],[-.84,.92*h],[-.74,h],[.74,h],[.84,.92*h],[.93,.7*h],[.985,.38*h],[1,0]]};
 function roof(r,o={}){
  const [x0,z0,x1,z1]=r.r,long=o.axis?o.axis==='x':x1-x0>=z1-z0,W=long?z1-z0:x1-x0,L=long?x1-x0:z1-z0,H=r.y+r.H;
  const P=(t,h,l)=>long?[x0+l,H+h,(z0+z1)/2+t*W/2]:[(x0+x1)/2+t*W/2,H+h,z0+l];
  const pf=profiles[o.form||'flat'](o.rise||0,o.k),col=o.col||[.93,.9,.84],n=Math.max(1,Math.round(L/7));
  r.roof={P,W,L,H,rise:o.rise||0,long};
  for(let i=1;i<pf.length;i++)for(let j=0;j<n;j++){
   const [a,b]=[pf[i-1],pf[i]],k=o.form&&o.form!=='flat'?.86+.14*Math.min(1,Math.abs(b[0]+a[0])*.6+.35):1;
   Q(P(a[0],a[1],L*j/n),P(b[0],b[1],L*j/n),P(b[0],b[1],L*(j+1)/n),P(a[0],a[1],L*(j+1)/n),shade(col,k))
  }
  if(o.rise)for(const l of [0,L])for(let i=1;i<pf.length;i++)if(pf[i][1]+pf[i-1][1]>0)Q(P(pf[i-1][0],0,l),P(pf[i][0],0,l),P(pf[i][0],pf[i][1],l),P(pf[i-1][0],pf[i-1][1],l),o.end||r.wall?.col||col);
  const ribs=o.ribs;
  if(ribs)for(let i=0;i<=ribs.n;i++){const l=.12+(L-.24)*i/ribs.n;poly(pf.map(([t,h])=>P(t*.994,h-.06,l)),ribs.w||.2,ribs.d||.16,ribs.col)}
  if(o.lines)for(const t of o.lines.at){const j=pf.findIndex(p=>p[0]>=t),a=pf[Math.max(0,j-1)],b=pf[Math.max(1,j)],h=a[1]+(b[1]-a[1])*((t-a[0])/((b[0]-a[0])||1));bar(P(t,h-.05,.05),P(t,h-.05,L-.05),o.lines.w||.14,o.lines.d||.12,o.lines.col)}
  if(o.beams)for(let i=1;i<o.beams.n;i++){const l=L*i/o.beams.n;bar(P(-1,-(o.beams.d||.4)/2,l),P(1,-(o.beams.d||.4)/2,l),o.beams.w||.32,o.beams.d||.4,o.beams.col);if(o.beams.corbel)for(const s of [-1,1])bar(P(s*.985,-.95,l),P(s*.93,-.35,l),.3,.26,o.beams.corbel)}
  if(o.cross)for(let i=1;i<o.cross.n;i++){const t=-1+2*i/o.cross.n;bar(P(t,-(o.cross.d||.2)/2,0),P(t,-(o.cross.d||.2)/2,L),o.cross.w||.18,o.cross.d||.2,o.cross.col)}
  const tr=o.truss;
  if(tr)for(let i=0;i<tr.n;i++){
   const l=L*(i+(tr.off??.5))/tr.n,h=o.rise,w=tr.w||.3,c=tr.col,p=(t,y)=>P(t,y,l),stone=tr.stone||[.74,.67,.55];
   for(const s of [-1,1]){
    bar(p(s*.985,-.02),p(0,h-.16),w,w*1.15,c);bar(p(s*.97,-1.75),p(s*.97,-1.3),w*1.3,.34,stone);
    if(tr.type==='hammer'){
     bar(p(s,-.04),p(s*.52,-.04),w,w*1.1,c);poly([0,.35,.7,1].map(k=>p(s*(.97-.43*Math.sin(k*PI/2)),-1.35+1.2*(1-Math.cos(k*PI/2)))),w*.8,w*.8,c);
     bar(p(s*.54,-.55),p(s*.54,h*.46),w*.85,w*.85,c);poly([0,.25,.5,.75,1].map(k=>p(s*.54*Math.cos(k*PI/2),h*.12+h*.5*Math.sin(k*PI/2))),w*.75,w*.75,c)
    }else if(tr.type==='arch')poly([0,.17,.34,.5,.67,.84,1].map(k=>p(s*.95*Math.cos(k*PI/2),-1.3+(h*.72+1.3)*Math.sin(k*PI/2))),w*1.1,w*1.05,c);
    else{poly([0,.35,.7,1].map(k=>p(s*(.97-.4*Math.sin(k*PI/2)),-1.35+1.15*(1-Math.cos(k*PI/2)))),w*.8,w*.8,c);for(const t of [.3,.62])bar(p(s*t,.05),p(s*t,h*(1-t)-.1),w*.6,w*.6,c)}
   }
   if(tr.type==='hammer'||tr.type==='arch')bar(p(-.42,h*.6),p(.42,h*.6),w*.8,w*.95,c);else bar(p(-1,-.05),p(1,-.05),w,w*1.25,c);
   bar(p(0,tr.type==='tie'?0:h*.6),p(0,h-.1),w*.7,w*.7,c)
  }
  return r.roof
 }
 // Finish a room: floor, four walls with their openings, ceiling, and its place in the plan.
 function room(name,r,H,o={}){
  const R={name,r,y:o.y||0,H,wall:o.wall,sides:{}},[x0,z0,x1,z1]=r,F=o.floor||[.6,.42,.26],w=o.wall||{col:[.93,.9,.83]};
  rooms.push(R);zone((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,name);
  // Boards along the longer side, or square slabs.
  const long=x1-x0>=z1-z0;
  if(o.slabs){const nx=Math.round((x1-x0)/o.slabs),nz=Math.round((z1-z0)/o.slabs);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=x0+(x1-x0)*i/nx,b=x0+(x1-x0)*(i+1)/nx,c=z0+(z1-z0)*j/nz,d=z0+(z1-z0)*(j+1)/nz;Q([a,R.y,c],[b-.02,R.y,c],[b-.02,R.y,d-.02],[a,R.y,d-.02],shade(F,.93+.14*((i*7+j*13)%5)/4))}Q([x0,R.y-.006,z0],[x1,R.y-.006,z0],[x1,R.y-.006,z1],[x0,R.y-.006,z1],shade(F,.6))}
  else{const W=long?z1-z0:x1-x0,n=Math.max(4,Math.round(W/.3));for(let i=0;i<n;i++){const a=W*i/n,b=W*(i+1)/n-.012,c=shade(F,.92+.16*((i*13)%7)/6);long?Q([x0,R.y,z0+a],[x1,R.y,z0+a],[x1,R.y,z0+b],[x0,R.y,z0+b],c):Q([x0+a,R.y,z0],[x0+b,R.y,z0],[x0+b,R.y,z1],[x0+a,R.y,z1],c)}Q([x0,R.y-.006,z0],[x1,R.y-.006,z0],[x1,R.y-.006,z1],[x0,R.y-.006,z1],shade(F,.55))}
  for(const k of 'NESW'){
   const s=side(R,k),spec=o[k]||{};R.sides[k]=s;if(spec.open)continue;
   const S={...w,...spec},holes=[];
   for(const c of spec.win||[])holes.push({deep:.32,jamb:S.stone||[.78,.72,.62],trim:.13,...S.glass,...c,s:c.p!=null?s.s(c.p):c.s,glazed:true});
   for(const c of spec.door||[])holes.push({deep:.16,jamb:S.doorcase||S.wood||[.5,.42,.32],trim:.14,h0:0,h1:2.3,w:1.6,...c,s:c.p!=null?s.s(c.p):c.s});
   wall(s,H,holes,S);
   for(const c of holes)c.glazed?glaze(s,c):leaves(s,c)
  }
  if(o.roof!==false)roof(R,o.roof);
  return R
 }
 // A walkable way between rooms or out of them, with the floor going from one height to another.
 const link=(x0,z0,x1,z1,y0=0,y1=y0,axis='x')=>links.push({x0,z0,x1,z1,y0,y1,axis});
 function stairs(r,y0,y1,axis,o={}){
  // Steps rise or fall along +axis from y0 to y1 between plain walls.
  const [x0,z0,x1,z1]=r,L=axis==='x'?x1-x0:z1-z0,n=Math.max(2,Math.round(Math.abs(y1-y0)/.17)),c=o.col||[.62,.58,.52],land=.5,run=(L-2*land)/n,low=Math.min(y0,y1),wall=o.wall||[.88,.85,.78];
  const S=(a,b,y)=>axis==='x'?B((x0+a+x0+b)/2,low-.2,(z0+z1)/2,b-a,z1-z0,y-low+.2,c):B((x0+x1)/2,low-.2,(z0+a+z0+b)/2,x1-x0,b-a,y-low+.2,c);
  S(0,land,y0);S(L-land,L,y1);
  for(let i=0;i<n;i++)S(land+i*run,land+(i+1)*run+.002,y0+(y1-y0)*(i+(y1>y0?1:0))/n);
  const top=Math.max(y0,y1)+(o.H||2.9);
  for(const k of [0,1]){
   const e=k?axis==='x'?z1:x1:axis==='x'?z0:x0,p=(l,y)=>axis==='x'?[x0+l,y,e]:[e,y,z0+l],rail=k?-.08:.08,q=(l,y)=>{const v=p(l,y);v[axis==='x'?2:0]+=rail;return v};
   Q(p(0,low),p(L,low),p(L,top),p(0,top),shade(wall,k?.94:1));bar(q(land*.5,y0+.92),q(L-land*.5,y1+.92),.05,.07,o.rail||[.42,.26,.13])
  }
  const C=(l,k)=>axis==='x'?[x0+l,top,k?z1:z0]:[k?x1:x0,top,z0+l];Q(C(0,0),C(L,0),C(L,1),C(0,1),[.93,.91,.86]);
  // Close the wall over the lower doorway.
  const e=y0<y1?0:L,ly=Math.min(y0,y1)+2.4;Q([...C(e,0).slice(0,1),ly,C(e,0)[2]],[...C(e,1).slice(0,1),ly,C(e,1)[2]],C(e,1),C(e,0),wall);
  const m=axis==='x'?[(x0+x1)/2,(z0+z1)/2]:[(x0+x1)/2,(z0+z1)/2];lamp('flush',m[0],top-.05,m[1]);
  link(x0,z0,x1,z1,y0,y1,axis);links.at(-1).land=land/L;zone(m[0],m[1],x1-x0,z1-z0,o.name||'Stairs')
 }
 const within=(b,x,z,m=0)=>x>b.x0+m&&x<b.x1-m&&z>b.z0+m&&z<b.z1-m;
 const boxOf=r=>({x0:r.r[0],z0:r.r[1],x1:r.r[2],z1:r.r[3]});
 const plan=()=>rooms.map(r=>({...boxOf(r),y:r.y}));
 function finish(m){
  const R=plan(),floor=(x,z)=>{
   for(const l of links)if(within(l,x,z)&&l.y0!==l.y1){const t=l.axis==='x'?(x-l.x0)/(l.x1-l.x0):(z-l.z0)/(l.z1-l.z0),e=l.land||0;return l.y0+(l.y1-l.y0)*clamp((t-e)/(1-2*e),0,1)}
   for(const r of R)if(within(r,x,z))return r.y;
   for(const l of links)if(within(l,x,z))return l.y0;
   let best=0,d=1e9;for(const r of R){const e=Math.hypot(Math.max(r.x0-x,0,x-r.x1),Math.max(r.z0-z,0,z-r.z1));if(e<d){d=e;best=r.y}}return best
  };
  const open=(x,z,m)=>R.some(r=>within(r,x,z,m))||links.some(l=>x>l.x0+(l.axis==='z'?m:-m-.02)&&x<l.x1-(l.axis==='z'?m:-m-.02)&&z>l.z0+(l.axis==='x'?m:-m-.02)&&z<l.z1-(l.axis==='x'?m:-m-.02));
  const lid=(x,z)=>{for(const r of rooms)if(within(boxOf(r),x,z))return r.y+r.H;const f=floor(x,z);return f+2.4};
  return {...m,floor,open:(x,z)=>open(x,z,.28),air:(x,z)=>open(x,z,.14)&&!tall.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d),lid,people,exits,rooms,third:true,minX:-1e4,maxX:1e4,minZ:-1e4,maxZ:1e4}
 }
 // ---- Lights ----
 const black=[.045,.045,.05];
 function lamp(type,x,y,z,o={}){
  const r=o.r||.62,top=o.top??y+2,metal=o.col||black,glow=o.glow||ROOM_LAMP,n=o.n||8,ring=(R,h,w=.05)=>{const m=12;for(let i=0;i<m;i++){const a=i*2*PI/m,b=(i+1)*2*PI/m;bar([x+R*Math.cos(a),h,z+R*Math.sin(a)],[x+R*Math.cos(b),h,z+R*Math.sin(b)],w,w*1.3,metal)}};
  const cups=(R,h,m,v=.17,w=.075)=>{for(let i=0;i<m;i++){const a=(i+.5)*2*PI/m;B(x+R*Math.cos(a),h,z+R*Math.sin(a),w,w,v,glow,a)}};
  if(type==='flush'){B(x,y-.09,z,.42,.42,.07,glow);return}
  if(type==='globe'){B(x,y+.3,z,.03,.03,Math.max(0,top-y-.3),metal);for(const [w,h,v] of [[.24,-.02,.06],[.38,.04,.22],[.26,.26,.05]])B(x,y+h,z,w,w,v,glow,.4);B(x,y+.31,z,.12,.12,.04,metal);return}
  if(type==='can'){B(x,y,z,.26,.26,.2,metal);B(x,y-.012,z,.2,.2,.014,glow);return}
  if(type==='drum'){B(x,y,z,r*1.5,r*1.5,.34,glow,.4);B(x,y+.34,z,.025,.025,Math.max(0,top-y-.34),metal);return}
  if(type==='lantern'){for(const i of [-1,1])for(const j of [-1,1])B(x+i*.17,y,z+j*.17,.03,.03,.62,metal);for(const h of [0,.6])B(x,y+h,z,.4,.4,.045,metal);for(let i=0;i<4;i++)B(x+(i%2?.06:-.06),y+.06,z+(i>1?.06:-.06),.05,.05,.46,glow);B(x,y+.64,z,.03,.03,Math.max(0,top-y-.64),metal);return}
  if(type==='star'){bar([x,y+.5,z],[x,top,z],.03,.03,metal);B(x,y+.1,z,.16,.16,.3,glow,.3);for(let i=0;i<6;i++){const a=i*PI/3,c=Math.cos(a),s=Math.sin(a),p=(R,h)=>[x+c*R,y+h,z+s*R];Q(p(.1,.02),p(.52,-.12),p(.3,.22),p(.13,.42),metal);Q(p(.13,.42),p(.3,.22),p(.5,.6),p(.1,.5),shade([.4,.26,.12],1.1))}return}
  if(type==='brass'){
   const c=o.col||[.72,.52,.22];B(x,y,z,.2,.2,.2,c,.4);B(x,y+.2,z,.07,.07,Math.max(.1,top-y-.2),c);
   for(const [R,h,m] of o.tiers||[[r,.18,8],[r*.62,.5,6]])for(let i=0;i<m;i++){const a=(i+.5*(h>.3))*2*PI/m,q=(k,v)=>[x+k*R*Math.cos(a),y+h+v,z+k*R*Math.sin(a)];poly([q(.1,.1),q(.45,-.1),q(.85,-.05),q(1,.06)],.032,.032,c);B(...q(1,.07),.07,.07,.14,glow,a)}
   return
  }
  // Iron rings on rods.
  for(const [R,h,m] of o.tiers||[[r,0,n]]){ring(R,y+h);cups(R,y+h+.04,m);for(let i=0;i<3;i++){const a=i*2*PI/3;bar([x+R*Math.cos(a),y+h,z+R*Math.sin(a)],[x,y+h+.95,z],.02,.02,metal)}}
  const u=Math.max(...(o.tiers||[[r,0]]).map(t=>t[1]))+.95;if(top>y+u)B(x,y+u,z,.03,.03,top-y-u,metal)
 }
 const lampRow=(r,type,y,o={})=>{const {P,W,L,H}=r.roof,n=o.count||4;for(let i=0;i<n;i++)for(const t of o.lanes||[0]){const p=P(t,0,L*(i+.5)/n);lamp(type,p[0],r.y+y,p[2],{top:H+r.roof.rise*(1-Math.abs(t))-.1,...o})}};
 // A shallow dome in a flat ceiling, round or oval, over the middle of a room.
 function dome(r,{rx,rz=rx,rise=1,col,ceiling=[.94,.92,.87],trim=[.97,.95,.9],lit}){
  const [x0,z0,x1,z1]=r.r,x=(x0+x1)/2,z=(z0+z1)/2,y=r.y+r.H,n=32,W=(x1-x0)/2,D=(z1-z0)/2;
  for(let i=0;i<n;i++){
   const a=i*2*PI/n,b=(i+1)*2*PI/n,e=t=>{const c=Math.cos(t),s=Math.sin(t),k=Math.min(W/Math.abs(c||1e-9),D/Math.abs(s||1e-9));return [x+c*k,y,z+s*k]},p=(t,q,h)=>[x+rx*q*Math.cos(t),y+h,z+rz*q*Math.sin(t)];
   const A=e(a),C=e(b);if(Math.abs(Math.abs(A[0]-x)-W)<1e-6!==Math.abs(Math.abs(C[0]-x)-W)<1e-6){const K=[x+Math.sign(Math.cos((a+b)/2))*W,y,z+Math.sign(Math.sin((a+b)/2))*D];Q(A,K,C,C,ceiling)}
   Q(A,C,p(b,1,0),p(a,1,0),ceiling);Q(p(a,1.05,-.05),p(b,1.05,-.05),p(b,.94,-.05),p(a,.94,-.05),trim);
   for(let j=0;j<5;j++){const q=v=>Math.cos(v*PI/10),h=v=>rise*Math.sin(v*PI/10);Q(p(a,q(j),h(j)),p(b,q(j),h(j)),p(b,q(j+1),h(j+1)),p(a,q(j+1),h(j+1)),lit&&j>2?lit:shade(col,.9+.03*j))}
   Q(p(a,.2,rise*.985),p(b,.2,rise*.985),p(b,.02,rise*.98),p(a,.02,rise*.98),lit||trim)
  }
 }
 // Saarinen's open lattice of concrete beams under a white ceiling.
 function lattice(r,col=[.6,.51,.41]){
  const [x0,z0,x1,z1]=r.r,y=r.y+r.H-1.9,n=7,s=(z1-z0)/n,m=5,w=(x1-x0)/m;
  for(let i=0;i<=n;i++){const z=clamp(z0+i*s,z0+.2,z1-.2);bar([x0,y,z],[x1,y,z],.3,.42,col);for(let j=0;j<=m;j++)B(clamp(x0+j*w,x0+.15,x1-.15),y+.2,z,.24,.24,1,shade(col,.8),0)}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=[x0+j*w,y+1.05,z0+i*s],b=[x0+(j+1)*w,y+1.05,z0+(i+1)*s],c=[x0+(j+1)*w,y+1.05,z0+i*s],d=[x0+j*w,y+1.05,z0+(i+1)*s];(i+j)%2?bar(a,b,.26,.34,shade(col,1.08)):bar(c,d,.26,.34,shade(col,1.08))}
  for(let i=0;i<n;i+=2)for(let j=0;j<m;j+=2)lamp('can',x0+(j+.5)*w,r.y+r.H-.3,z0+(i+.5)*s,{col:[.9,.9,.88]})
 }
 // Its white six-sided columns, whose ribs run out into a ceiling of triangles.
 function treeColumn(x,z,H,reach=2.6,col=[.92,.88,.8]){
  const y=at(x,z);for(let i=0;i<3;i++)B(x,y,z,.62,.36,H-.75,col,i*PI/3);B(x+.3,y+.8,z,.05,.13,1.3,ROOM_LAMP);
  for(let i=0;i<6;i++){const a=i*PI/3,c=Math.cos(a),s=Math.sin(a);poly([[x+.2*c,y+H-1.1,z+.2*s],[x+.75*c,y+H-.42,z+.75*s],[x+reach*c,y+H-.13,z+reach*s]],.42,.3,shade(col,.95+.05*(i%2)))}
  block(x,z,.6,.6);tall.push([x,z,.42,.42])
 }
 const slats=(w,a,b,y,h,col=[.13,.12,.13])=>{flat(w,(a+b)/2,y,b-a,h,.03,shade(col,.5));for(let s=a+.1;s<b;s+=.2)slab(w,s,y,.09,h,.03,.14,col)};
 // Rubble piers: rough stones of a few greys.
 const rubble=(w,s,a,h,d=.35,col=[.47,.43,.41])=>{slab(w,s,0,a,h,0,d,col);for(let i=0;i<h*a*5;i++){const q=n=>{const v=Math.sin(n*127.1+s*31.7+w.L)*43758.5;return v-Math.floor(v)},b=.18+.3*q(i),t=.12+.16*q(i+.5);flat(w,s+(q(i+.2)-.5)*(a-b),q(i+.7)*(h-t),b,t,d+.006+.001*(i%5),shade(col,.75+.55*q(i+.9)))}};
 // ---- Furniture. a is the way a sitter faces. ----
 const turn=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return (r,f)=>[x+r*c+f*s,z+r*s-f*c]};
 const at=(x,z)=>{for(const l of links)if(within(l,x,z)&&l.y0!==l.y1)return 0;const r=rooms.find(r=>within(boxOf(r),x,z));return r?r.y:0};
 let sitters=0;
 function chair(x,z,a,o={}){
  const y=at(x,z),p=turn(x,z,a),W=o.wood||[.4,.24,.13],S=o.seat||W,put=(r,f,h,w,d,v,c)=>{const [X,Z]=p(r,f);B(X,y+h,Z,w,d,v,c,a)};
  for(const r of [-1,1]){put(r*.19,.17,0,.045,.045,.43,W);put(r*.19,-.19,0,.045,.045,o.back==='low'?.72:.93,W)}
  put(0,0,.42,.44,.43,.05,S);
  if(o.back==='pad'){put(0,-.19,.55,.4,.05,.36,S);put(0,-.2,.9,.42,.05,.05,W)}
  else if(o.back==='captain'){for(let i=-2;i<=2;i++)put(i*.085,-.19,.46,.025,.025,.24,W);put(0,-.19,.7,.5,.07,.1,W);for(const r of [-1,1]){put(r*.25,-.02,.66,.05,.38,.04,W);put(r*.25,.13,.45,.03,.03,.22,W)}}
  else if(o.back==='low')put(0,-.2,.6,.46,.05,.15,W);
  else{for(let i=-1;i<=1;i++)put(i*.11,-.2,.47,.05,.025,.38,W);put(0,-.2,.84,.42,.04,.08,W)}
  const n=spots.length+sitters*7;
  if(o.busy&&(n*7919)%100<o.busy*100){sitters++;people.push({x,z,a,y,sit:.47,table:.735,job:['eat','talk','eat','sip','phone','eat','talk'][n%7],n});return}
  if(o.study&&(n*7919)%100<o.study*100){sitters++;people.push({x,z,a,y,sit:.47,table:.735,job:['read','type','write','type','read'][n%5],n});return}
  spots.push({x,z,a,y:y+.47,label:'Sit down'})
 }
 function table(x,z,w,d,o={}){
  const y=at(x,z),c=o.top||[.5,.3,.16],l=shade(o.leg||c,.75);
  if(o.round){for(let i=0;i<3;i++)B(x,y+.7,z,w*.98,w*.42,.045,c,i*PI/3);B(x,y,z,.16,.16,.7,l);B(x,y,z,.7,.12,.06,l,.6);B(x,y,z,.7,.12,.06,l,2.17);block(x,z,w*.8,w*.8);return}
  B(x,y+.695,z,w,d,.055,c);B(x,y+.62,z,w-.16,d-.16,.075,shade(c,.85));
  const flat=w>d;for(const s of [-1,1]){const X=flat?x+s*(w/2-.3):x,Z=flat?z:z+s*(d/2-.3);B(X,y+.06,Z,flat?.1:d*.12,flat?d*.12:.1,.56,l);B(X,y,Z,flat?.12:w*.82,flat?d*.82:.12,.07,l)}
  block(x,z,w,d);
  if(o.lamp)for(let i=0;i<(o.lamps||1);i++){const t=((i+.5)/(o.lamps||1)-.5)*Math.max(w,d);deskLamp(flat?x+t:x,y+.75,flat?z:z+t,o.lamp)}
 }
 // A table with chairs on both long sides (and the ends if asked).
 function set(x,z,w,d,o={}){
  table(x,z,w,d,o);const flat=w>=d,L=flat?w:d,D=flat?d:w,n=o.n||Math.max(1,Math.floor((L-.15)/.68));
  if(o.round){for(let i=0;i<(o.n||6);i++){const a=i*2*PI/(o.n||6)+.3,R=w/2+.27;chair(x+R*Math.cos(a),z+R*Math.sin(a),Math.atan2(-Math.cos(a),Math.sin(a)),o.chair)}return}
  for(let i=0;i<n;i++)for(const s of o.sides||[-1,1]){const t=(i-(n-1)/2)*(L-.2)/n,e=s*(D/2+.24);flat?chair(x+t,z+e,s>0?0:PI,o.chair):chair(x+e,z+t,s>0?-PI/2:PI/2,o.chair)}
 }
 // Rows of dining tables. lines are offsets across the room, from/to along it.
 function dining(r,{lines,from,to,len=2.4,gap=.45,w=.9,cross=false,axis,...o}){
  const [x0,z0,x1,z1]=r.r,long=axis?axis==='x':x1-x0>=z1-z0,n=Math.max(1,Math.floor((to-from+gap)/((cross?w+1.45:len)+gap))),step=(to-from)/n;
  for(let i=0;i<n;i++)for(const t of lines){
   const l=from+(i+.5)*step,[X,Z]=long?[l,t]:[t,l],a=cross?!long:long;
   set(X,Z,a?len:w,a?w:len,o)
  }
 }
 function deskLamp(x,y,z,c=[1.9,1.62,1.1]){B(x,y,z,.13,.13,.025,[.7,.5,.2]);B(x,y,z,.03,.03,.32,[.7,.5,.2]);B(x,y+.28,z,.26,.26,.17,c,.4)}
 function sofa(x,z,a,w=2,c=[.42,.24,.13],o={}){
  const y=at(x,z),p=turn(x,z,a),put=(r,f,h,W,d,v,k)=>{const [X,Z]=p(r,f);B(X,y+h,Z,W,d,v,k,a)},D=.86,n=Math.max(1,Math.round(w/.72));
  put(0,0,.1,w,D,.24,shade(c,.8));put(0,-D/2+.1,.3,w,.22,.52,c);for(const s of [-1,1])put(s*(w/2-.1),.02,.1,.2,D-.04,.5,shade(c,.93));
  const width=(w-.42)/n;
  const point=(u,v,h)=>{const [X,Z]=p(u,v);return [X,y+h,Z]};
  for(let i=0;i<n;i++){
   const t=(i-(n-1)/2)*width;
   roomCushion((u,v,h)=>point(t+u,.09+v,.34+h),width-.018,D-.25,.13,shade(c,1.12));
   roomCushion((u,v,h)=>point(t+u,-.25-v*.14+h,.65+v),width-.02,.37,.15,shade(c,1.06));
   const [X,Z]=p(t,.12);spots.push({x:X,z:Z,a,y:y+.46,label:'Sit down'})
  }
  for(const s of [-1,1])for(const f of [-1,1])put(s*(w/2-.1),f*(D/2-.1),0,.06,.06,.1,[.15,.09,.05]);
  block(x,z,w-.1,D-.2,a)
 }
 const armchair=(x,z,a,c,o={})=>{sofa(x,z,a,.88,c);if(o.wing){const p=turn(x,z,a),y=at(x,z);for(const s of [-1,1]){const [X,Z]=p(s*.36,-.2);B(X,y+.6,Z,.1,.34,.42,c,a)}const [X,Z]=p(0,-.36);B(X,y+.8,Z,.8,.16,.3,shade(c,1.05),a)}};
 const coffee=(x,z,w=1.1,d=.6,c=[.24,.13,.07])=>{const y=at(x,z);B(x,y+.36,z,w,d,.05,c);for(const i of [-1,1])for(const j of [-1,1])B(x+i*(w/2-.07),y,z+j*(d/2-.07),.06,.06,.36,shade(c,.8));block(x,z,w-.1,d-.1)};
 function rug(x,z,w,d,c=[.42,.1,.1],e=[.08,.1,.2],m=[.82,.72,.55]){
  const y=at(x,z),R=(W,D,h,k)=>Q([x-W/2,y+h,z-D/2],[x+W/2,y+h,z-D/2],[x+W/2,y+h,z+D/2],[x-W/2,y+h,z+D/2],k);
  R(w,d,.008,e);R(w-.16,d-.16,.011,m);R(w-.24,d-.24,.014,c);R(w-.75,d-.75,.017,e);R(w-.85,d-.85,.02,shade(c,1.15));
  const L=(X,Z,s,k)=>Q([X-s,y+.025,Z],[X,y+.025,Z-s],[X+s,y+.025,Z],[X,y+.025,Z+s],k),n=Math.floor((w-1.2)/.7),v=Math.floor((d-1.2)/.7);
  for(let i=0;i<=n;i++)for(let j=0;j<=v;j++)L(x-(w-1.2)/2+(n?(w-1.2)*i/n:(w-1.2)/2),z-(d-1.2)/2+(v?(d-1.2)*j/v:(d-1.2)/2),.17,(i+j)%2?m:e)
 }
 function piano(x,z,a,c=[.05,.05,.055]){
  const y=at(x,z),p=turn(x,z,a),put=(r,f,h,W,d,v,k)=>{const [X,Z]=p(r,f);B(X,y+h,Z,W,d,v,k,a)};
  put(0,.62,.62,1.46,.72,.3,c);put(-.14,1.25,.62,1.16,.6,.3,c);put(-.3,1.75,.62,.82,.45,.3,c);put(0,.17,.62,1.46,.22,.1,c);put(0,.16,.72,1.22,.14,.02,[.95,.94,.9]);
  for(let i=0;i<17;i++)put(-.56+i*.07,.2,.735,.022,.08,.018,[.03,.03,.03]);
  for(const [r,f] of [[-.6,.5],[.6,.5],[-.3,1.75]])put(r,f,0,.1,.1,.62,c);put(0,-.42,.42,.8,.34,.09,c);for(const r of [-.33,.33])put(r,-.42,0,.05,.26,.42,c);
  const l=[p(-.72,.35),p(-.72,1.95),p(-.72+.75,1.95),p(.2,.35)];Q([l[0][0],y+.93,l[0][1]],[l[1][0],y+.93,l[1][1]],[l[2][0],y+1.6,l[2][1]],[l[3][0],y+1.75,l[3][1]],shade(c,1.6));
  const [X,Z]=p(-.05,1.05);block(X,Z,1.3,1.75,a);const [sx,sz]=p(0,-.42);spots.push({x:sx,z:sz,a,y:y+.51,label:'Sit at the piano'})
 }
 const plant=(x,z,h=1.5)=>{const y=at(x,z);B(x,y,z,.36,.36,.36,[.55,.3,.18],.3);for(let i=0;i<9;i++){const a=i*2.4,r=.18+.1*(i%3);bar([x,y+.36,z],[x+r*2.1*Math.cos(a),y+h*(.62+.1*(i%4)),z+r*2.1*Math.sin(a)],.16,.02,shade([.16,.42,.16],.8+.12*(i%4)))}block(x,z,.3,.3)};
 // Books in cases against a wall between two points along it.
 function books(w,a,b,h=2.2,o={}){
  const wood=o.wood||[.36,.2,.1],d=o.d||.34,n=Math.max(1,Math.round((b-a)/.95)),s=(b-a)/n,m=Math.round((h-.2)/.36),y0=o.h0||0,ink=[[.45,.1,.09],[.1,.18,.32],[.12,.28,.2],[.55,.42,.22],[.3,.2,.14],[.62,.58,.5]];
  flat(w,(a+b)/2,y0,b-a,h,.09,shade(wood,.5));
  for(let i=0;i<=n;i++)slab(w,a+i*s,y0,.06,h,0,d,wood);
  for(let j=0;j<=m;j++)slab(w,(a+b)/2,y0+(j?.12+(h-.18)*j/m:0),b-a,j?.035:.14,0,d,wood);slab(w,(a+b)/2,y0+h,b-a+.08,.08,0,d+.05,shade(wood,1.1));
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){let u=a+i*s+.05;const e=u+s-.12,y=y0+.155+(h-.18)*j/m;for(let q=0;u<e-.1;q++){const v=.12+.09*((i*5+j*3+q*7)%4)/3;flat(w,Math.min(u+v/2,e-v/2),y,v-.012,.2+.075*((i+j*2+q*5)%4)/3,d-.05,shade(ink[(i*3+j*5+q)%6],.8+.1*(q%4)));u+=v}}
  if(!o.h0||o.h0<1)solidAt(w,(a+b)/2,b-a,d,h>1.6)
 }
 const solidAt=(w,s,a,d,high)=>{const p=w.at(s,0,d/2),f=w.k==='N'||w.k==='S';if(high)tall.push([p[0],p[2],(f?a:d)/2+.12,(f?d:a)/2+.12]);block(p[0],p[2],f?a:d,f?d:a)};
 function fire(w,s,o={}){
  const {w:W=2.4,h=1.5,open=1.4,high=1,stone=[.72,.66,.56],d=.4,over=1.9,wood}=o,deep=.02;
  for(const j of [-1,1])slab(w,s+j*(W/2-(W-open)/4),0,(W-open)/2,h,deep,d,stone);slab(w,s,high,open,h-high,deep,d,stone);slab(w,s,h,W+.24,.13,deep,d+.1,shade(stone,1.08));
  flat(w,s,0,open,high,.03,[.05,.045,.04]);for(let j=0;j<3;j++)slab(w,s+(j-1)*.24,.1+.05*(j%2),.42,.1,.12,.12,[.22,.12,.07]);flat(w,s,.18,open*.5,.22,.2,[1.8,.72,.16]);flat(w,s+.12,.2,open*.26,.34,.17,[2.1,1.2,.35]);
  slab(w,s,0,W+.3,.05,0,d+.5,shade(stone,.8));
  if(wood){slab(w,s,h+.13,W,over,0,.12,wood);for(const j of [-1,1])slab(w,s+j*(W/2-.12),h+.13,.2,over,.12,.06,shade(wood,1.15));slab(w,s,h+over+.1,W+.3,.16,0,.26,shade(wood,1.1))}
  if(o.crest)crest(w,s,h+.5,o.crest);else if(o.art!==false)art(w,s,h+.38,Math.min(1.3,W*.5),Math.min(1.5,over*.72),7,wood?.14:.02);
  solidAt(w,s,W+.1,d+.12)
 }
 // Dark canvases in gilt frames, with an invented sitter.
 function art(w,s,h,a,v,i=0,d=.02){i=Math.abs(i|0);
  if(typeof s==='object')s=w.s(s.p);
  slab(w,s,h,a+.16,v+.16,d,.05,[.62,.44,.18]);flat(w,s,h+.08,a,v,d+.06,[[.15,.11,.08],[.1,.13,.13],[.18,.12,.09],[.09,.1,.16]][i%4]);
  const p=(x,y)=>w.at(s+x*a,h+.08+y*v,d+.066),tone=skins[(i*3+1)%skins.length];
  Q(p(-.34,0),p(.34,0),p(.17,.45),p(-.17,.45),[[.05,.05,.07],[.17,.06,.06],[.06,.09,.16]][i%3]);
  for(const [r,k,y,c] of [[.15,.13,.62,hairs[(i*2+1)%hairs.length]],[.115,.115,.585,tone]])for(let j=0;j<8;j++){const q=n=>w.at(s+r*a*Math.cos(n*PI/8),h+.08+y*v+k*v*Math.sin(n*PI/8),d+(r>.12?.068:.071));Q(w.at(s,h+.08+y*v,d+(r>.12?.068:.071)),q(j*2),q(j*2+1),q(j*2+2),c)}
 }
 function crest(w,s,h,[c,e]=[[.05,.12,.34],[.86,.68,.26]]){const p=(x,y,d)=>w.at(s+x*.42,h+y*.5,d);for(const [k,d,col] of [[1.12,.1,e],[1,.12,c]]){Q(p(-k*.8,0,d),p(k*.8,0,d),p(k*.8,k*1.1,d),p(-k*.8,k*1.1,d),col);Q(p(0,-k*.95,d),p(k*.46,-k*.55,d),p(k*.8,0,d),p(-k*.8,0,d),col);Q(p(0,-k*.95,d),p(-k*.46,-k*.55,d),p(-k*.8,0,d),p(0,0,d),col)}slab(w,s,h+.16,.62,.1,.12,.01,e);slab(w,s,h-.22,.1,.3,.12,.012,e)}
 // A balcony across one end, with its front and rail.
 function gallery(w,o={}){
  const {y=3,d=1.7,h=1.05,col=[.35,.2,.11],s=w.L/2,a=w.L,rail}=o;
  slab(w,s,y-.22,a,.22,0,d,col);if(rail){slab(w,s,y+h-.06,a,.06,d-.08,.06,rail);for(let i=0;i<=a/.14;i++)slab(w,s-a/2+i*.14,y,.02,h,d-.06,.02,rail)}
  else{slab(w,s,y,a,h,d-.1,.1,col);const n=Math.round(a/.8);for(let i=0;i<n;i++)flat(w,s-a/2+(i+.5)*a/n,y+.16,a/n-.16,h-.34,d+.012,shade(col,1.2));slab(w,s,y+h,a,.08,d-.16,.22,shade(col,1.2))}
 }
 // The serving line: counters with food under lights.
 function counter(x,z,w,a=0,o={}){
  const y=at(x,z),p=turn(x,z,a),put=(r,f,h,W,d,v,k)=>{const [X,Z]=p(r,f);B(X,y+h,Z,W,d,v,k,a)},c=o.col||[.32,.18,.1],food=[[.82,.36,.12],[.3,.52,.16],[.78,.6,.24],[.7,.16,.1]];
  put(0,0,0,w,.85,.86,c);put(0,0,.86,w+.1,.95,.06,o.top||[.86,.85,.82]);put(0,-.28,1.38,w-.2,.4,.03,[.7,.8,.84]);for(const s of [-1,1])put(s*(w/2-.15),-.12,.92,.04,.04,.48,[.6,.62,.64]);
  const n=Math.max(1,Math.floor(w/.62));for(let i=0;i<n;i++){const r=(i-(n-1)/2)*w/n;put(r,.06,.92,.5,.42,.05,[.72,.74,.76]);for(let j=0;j<4;j++)put(r-.15+.1*j,.06+.07*(j%2),.965,.085,.26,.035+.02*(j%2),shade(food[(i+(o.i||0))%4],.85+.1*j))}
  put(0,-.1,2.25,w,.3,.06,[.5,.5,.52]);put(0,-.1,2.235,w-.2,.18,.016,ROOM_LAMP);block(x,z,w,.85,a);
  const [X,Z]=p(0,.95);if(o.staff!==false)people.push({x:X,z:Z,a:a+PI,y,sit:0,table:.88,job:'serve',n:x*3|0,coat:[.93,.93,.9]})
 }
 // Reading places along a wall.
 const carrel=(w,s,o={})=>{const c=o.wood||[.44,.26,.14];slab(w,s,.7,1,.05,0,.62,c);slab(w,s,.75,1,.55,0,.06,c);for(const j of [-1,1])slab(w,s+j*.5,0,.04,1.3,0,.62,c);const p=w.at(s,0,.86);chair(p[0],p[2],w.a,{study:o.study??.3,seat:o.seat,wood:c});solidAt(w,s,1,.6)};
 const sconce=(w,s,h,o={})=>{slab(w,s,h,.1,.3,0,.05,o.col||[.7,.5,.22]);for(const j of [-1,1])slab(w,s+j*.11,h+.2,.07,.16,.09,.07,ROOM_LAMP)};
 const clock=(w,s,h,r=.32)=>{for(let i=0;i<12;i++){const q=(n,k)=>w.at(s+k*Math.cos(n*PI/6),h+k*Math.sin(n*PI/6),.07);Q(w.at(s,h,.072),q(i,r),q(i+.5,r),q(i+1,r),[.94,.92,.86]);Q(q(i,r),q(i+1,r),q(i+1,r+.06),q(i,r+.06),[.2,.12,.07])}slab(w,s,h,.03,r*.75,.075,.01,[.05,.05,.05]);slab(w,s+r*.25,h-.015,r*.55,.03,.075,.01,[.05,.05,.05])};
 const post=(x,z,w,h,col,o={})=>{const y=at(x,z);B(x,y,z,w,w,h,col,o.a||0);B(x,y,z,w*1.35,w*1.35,.18,shade(col,.92),o.a||0);B(x,y+h-.2,z,w*1.35,w*1.35,.2,shade(col,1.04),o.a||0);block(x,z,w,w);tall.push([x,z,w/2+.1,w/2+.1])};
 // An arch standing free across a room, from post to post.
 function arcade(p,q,o){
  const {n,h=2.6,col=[.72,.65,.52],w=.55,head='round',top}=o,L=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L,y=at((p[0]+q[0])/2+uz*.4,(p[1]+q[1])/2-ux*.4)||0,f=heads[head],s=L/n,R=(s-w)/2,P=(l,H,d)=>[p[0]+ux*l-uz*d,y+H,p[1]+uz*l+ux*d];
  for(let i=0;i<=n;i++){const c=P(i*s,0,0);B(c[0],y,c[2],w,w,h,col,Math.atan2(uz,ux));B(c[0],y+h-.16,c[2],w*1.25,w*1.25,.16,shade(col,1.08),Math.atan2(uz,ux));block(c[0],c[2],w,w)}
  for(let i=0;i<n;i++)for(let j=0;j<12;j++){const t0=-1+j/6,t1=-1+(j+1)/6,a=(i+.5)*s+t0*(R),b=(i+.5)*s+t1*(R);for(const d of [-w/2,w/2])Q(P(a,h+R*f(t0),d),P(b,h+R*f(t1),d),P(b,top,d),P(a,top,d),col);Q(P(a,h+R*f(t0),-w/2),P(b,h+R*f(t1),-w/2),P(b,h+R*f(t1),w/2),P(a,h+R*f(t0),w/2),shade(col,.7))}
  for(let i=0;i<=n;i++)for(const d of [-w/2,w/2])Q(P(i*s-w/2,h,d),P(i*s+w/2,h,d),P(i*s+w/2,top,d),P(i*s-w/2,top,d),col);
 }
 const exit=(x,z,label,door)=>exits.push({x,z,label,exit:true,index:door||0});
 return {highWindow,dome,lattice,treeColumn,slats,rubble,B,Q,bar,poly,side,flat,slab,room,roof,link,stairs,finish,lamp,lampRow,chair,table,set,dining,sofa,armchair,coffee,rug,piano,plant,books,fire,art,crest,gallery,counter,carrel,sconce,clock,post,arcade,exit,block,zone,people,spots,deskLamp,rooms}
}
