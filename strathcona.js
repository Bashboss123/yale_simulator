// Sheffield-Sterling-Strathcona Hall, Zantzinger, Borie and Medary, 1932.
// The corner front, both wings and the tower follow these photographs:
// https://buildingsofnewengland.com/tag/clarence-c-zantzinger/
// https://jimsteinhart.com/v/USCT/CTY251.HTM
// Grove Street side, from a postcard of about 1936: https://nhfpl.omeka.net/items/show/274
// Tracery, stone and the court: https://www.superstructures.com/projects/yale-university-sheffield-sterling-strathcona-hall/
// Heights are measured from the first photograph, with the mapped width of the
// tower for scale. The north end and most of the court side are estimates.
//
// The tower has its own axes: d runs to the right along its front, u runs in from
// the street, and both start at the middle of the front. Each wing is drawn on the
// edges of the mapped plan.
const sssWalls=[];
// Porches and tower corners that stand outside the mapped plan.
function strathconaAt(x,z){
 return campusActive&&sssWalls.some(w=>x>w.x0&&x<w.x1&&z>w.z0&&z<w.z1&&inside([x,z],w.p))
}
function strathconaPlan(p){
 const A=p[16],B=p[11],[mx,mz]=center([A,B]),l=dist(A,B),c=(B[0]-A[0])/l,s=(B[1]-A[1])/l,X=mx+.7*c,Z=mz+.7*s;
 return {Y:buildingPad(p).pad,a:Math.atan2(s,c),at:(d,u)=>[X+c*d+s*u,Z+s*d-c*u],local:([x,z])=>[(x-X)*c+(z-Z)*s,(x-X)*s-(z-Z)*c]}
}
function strathcona(o){
 if(o.name!=='Sheffield-Sterling-Strathcona Hall'||o.p.length!==19)return false;
 const stone=[1.4,1.315,1.165],size=[2.5,1.3],M=[107,stone,size],trim=[.74,.69,.595],pale=[.84,.79,.69],dark=[.54,.50,.43];
 const slates=[109,[.78,.90,.86],[3,3]],oak=[.45,.19,.085],glassTrim={trim:pale,reveal:shade(trim,.78)};
 const plan=strathconaPlan(o.p),K=hallKit(o,11,{plan,wall:M,trim,sash:4,reveal:shade(trim,.78),roof:slates}),{P,frame,side,sub,wall,band,coping,tile,Y}=K;
 const eave=15.2,ridge=24,tone=k=>[107,shade(stone,k),size],level=(f,x,z)=>{const q=f.pt(x,0,z);return ground(q[0],q[2])-Y};
 const reach=btSteps;sssWalls.length=0;
 const keep=(...q)=>{const p=q.map(([d,u])=>plan.at(d,u)),x=p.map(v=>v[0]),z=p.map(v=>v[1]);sssWalls.push({p,x0:Math.min(...x),x1:Math.max(...x),z0:Math.min(...z),z1:Math.max(...z)})};
 const [sx,sy]=size,cut=(f,pts,k)=>{for(let i=1;i<pts.length-1;i++)for(const [x,h,z] of [pts[0],pts[i],pts[i+1]])vertex(f.pt(x,h,z),z/sx,-h/sy,107,shade(stone,k))};
 // A mass of wall stone whose courses match the wall.
 const block=(f,x,h,w,v,z,t,k=1)=>{
  const l=x-w/2,r=x+w/2,g=z+t,y=h+v;f.rect(l,r,h,y,g,107,shade(stone,k),size);
  cut(f,[[l,h,z],[l,h,g],[l,y,g],[l,y,z]],k*.8);cut(f,[[r,h,z],[r,h,g],[r,y,g],[r,y,z]],k*.88);
  quad(f.pt(l,y,z),f.pt(r,y,z),f.pt(r,y,g),f.pt(l,y,g),13,shade(pale,1.05));quad(f.pt(l,h,z),f.pt(r,h,z),f.pt(r,h,g),f.pt(l,h,g),13,shade(trim,.55))
 };
 const rect=(f,l,r,h0,h1,z,k=1)=>f.rect(l,r,h0,h1,z,107,shade(stone,k),size);
 // Sloping stone course on top of a mass. It runs from z1 at h0 back to z0 at h1.
 const slope=(f,x,w,h0,h1,z0,z1,col=dark)=>{
  const l=x-w/2,r=x+w/2,n=3,at=t=>[h0+(h1-h0)*t,z1+(z0-z1)*t];
  for(let i=0;i<n;i++){const [a,p]=at(i/n),[b,q]=at((i+1)/n);quad(f.pt(l,a+.05,p),f.pt(r,a+.05,p),f.pt(r,b,q),f.pt(l,b,q),13,shade(col,1.12-.07*(i%2)));quad(f.pt(l,a,p),f.pt(r,a,p),f.pt(r,a+.05,p),f.pt(l,a+.05,p),13,shade(col,.6))}
  for(const e of [l,r])cut(f,[[e,h0,z1],[e,h0,z0],[e,h1,z0]],e===l?.8:.88)
 };
 // Small gable that ends a buttress, with dark edges and turned ends.
 const gablet=(f,x,w,h,peak,z0,z1)=>{
  f.poly([[x-w/2,h],[x+w/2,h],[x,peak]],z1,107,stone,size);
  for(const m of [-1,1]){quad(f.pt(x+m*(w/2+.1),h-.12,z1+.1),f.pt(x,peak+.12,z1+.1),f.pt(x,peak+.12,z0),f.pt(x+m*(w/2+.1),h-.12,z0),13,shade(dark,m<0?.95:1.15));f.box(x+m*(w/2+.06),h-.42,.17,.26,z1,.2,dark)}
  smlRibbon(f,[[x-w/2-.1,h-.2],[x,peak+.03],[x+w/2+.1,h-.2]],.12,z1,z1+.1,shade(dark,1.12))
 };
 // Buttress. Each stage is [top, depth, height of its gable].
 const buttress=(f,x,w,foot,stages,k=1)=>{
  let h=foot;
  stages.forEach(([top,z,g],i)=>{const n=stages[i+1]?.[1]||0;block(f,x,h,w,top-h,0,z,k*(1-.025*i));if(g)gablet(f,x,w,top,g,n,z);else slope(f,x,w+.06,top-.02,top+(z-n)*1.35,n,z+.04);h=top})
 };
 const plinth=(f,x0,x1,z=0,foot=-2)=>{f.rect(x0-.1,x1+.1,foot,1.24,z+.1,107,shade(stone,.88),size);f.box((x0+x1)/2,1.24,x1-x0+.32,.17,z,.19,dark);f.box((x0+x1)/2,1.41,x1-x0+.2,.08,z,.1,trim)};
 // Rounded heads in the lights of a square window, and the label over it.
 const heads=(f,q)=>{
  const {x,h,w,v,n=1,back=.26}=q,g=w/n,top=h+v;
  for(let i=0;i<n;i++){const c=x-w/2+g*(i+.5),a=g/2-.04;for(const m of [-1,1])f.poly([[c+m*a,top],[c+m*a,top-.42],[c+m*a*.72,top-.17],[c,top-.05],[c,top]],-back+.05,13,shade(pale,.95))}
  if(q.head===0)return;
  for(const m of [-1,1]){f.box(x+m*(w/2+.19),top-.5,.1,.7,0,.1,trim);f.box(x+m*(w/2+.075),h,.15,v,0,.025,pale)}
 };
 const light=(x,h,w,v,n,q={})=>({x,h,w,v,n,mull:.12,rows:3,cols:2,transom:v>2.3?.64:0,head:.13,wide:.48,back:.26,...glassTrim,...q});
 const lancet=(x,h,v,w=.52)=>({x,h,w,v,k:.9,n:1,cols:2,rows:5,ring:.12,proud:.04,back:.24,...glassTrim});
 const front=(f,x0,x1,h0,top,holes=[],m=M)=>{wall(f,x0,x1,h0,top,holes,m);for(const q of holes)if(!q.k&&!q.open&&!q.plain)heads(f,q)};
 // Pointed window of two lights under flowing tracery.
 const tracery=(f,c,w,spring,rise,z)=>{
  const a=w/2,r=(pts,t=.075)=>smlRibbon(f,pts.map(([x,y])=>[c+x*a,spring+y*rise]),t,z,z+.15,pale);
  for(const m of [-1,1]){
   r([[m*.98,-.42],[m*.8,-.13],[m*.5,.1],[m*.2,-.13],[m*.02,-.42]]);
   r([[m*.02,-.3],[m*.16,.02],[m*.4,.32],[m*.3,.62],[0,.97]],.085);
   r([[m*.5,.1],[m*.68,.32],[m*.52,.62]]);r([[m*.4,.32],[m*.2,.42],[0,.3]],.055)
  }
 };
 // Bay with canted sides. floors: [sill, height]. pairs splits the middle window in two.
 const bay=(f,x,h0,h1,{w,depth,inner,floors,n=3,pairs=false,foot=1.1,cap=0})=>{
  const a=w/2,b=a*inner,e=[[x-a,0],[x-b,depth],[x+b,depth],[x+a,0]];
  for(let i=0;i<3;i++){
   const [l,r]=[e[i],e[i+1]],g=frame(f.at(...l),f.at(...r),f.at((l[0]+r[0])/2+(i-1)*9,9)),L=g.len,m=L/2,mid=i===1,holes=[];
   for(const [h,v] of floors)if(mid&&pairs)for(const s of [-1,1])holes.push(light(m+s*L*.235,h,L*.36,v,2,{head:0,back:.2}));else holes.push(light(m,h,L-(mid?.5:.42),v,mid?n:1,{head:0,back:.2}));
   front(g,0,L,h0,h1,holes);
   for(const [h,v] of floors){g.box(m,h+v+.02,L,.1,0,.07,trim);g.box(m,h-.26,L,.12,0,.08,trim)}
   band(g,h1-.18,.2,.12,dark);if(cap){band(g,cap,.2,.16,dark);smlCorbels(g,.05,L-.05,cap-.24,.1,trim,.5)}
   if(foot){
    const low=([t,z],k,y)=>f.pt(x+(t-x)*(1-.32*k),h0-foot*y,z*(1-k));
    for(const [k0,y0,k1,y1,c] of [[0,0,.12,.18,trim],[.12,.18,.42,.4,dark],[.42,.4,.5,.55,trim],[.5,.55,1,1,dark]])quad(low(l,k0,y0),low(r,k0,y0),low(r,k1,y1),low(l,k1,y1),13,shade(c,.72+.09*i))
   }
   quad(g.pt(0,h1,.02),g.pt(L,h1,.02),f.pt(r[0],h1,-.05),f.pt(l[0],h1,-.05),13,shade(trim,1.05))
  }
 };
 // Slate slope on a wall frame, from [x, height, z] at the eaves up to the ridge.
 const slate=(f,a,b,c,d,k=1)=>{
  const rise=(p,q)=>Math.hypot(q[1]-p[1],q[2]-p[2]),n=Math.max(1,Math.ceil(Math.abs(b[0]-a[0])/8)),mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t),V=(p,y)=>vertex(f.pt(...p),p[0]/3,-y/3,109,shade(slates[1],k));
  for(let i=0;i<n;i++){const A=mix(a,b,i/n),B=mix(a,b,(i+1)/n),C=mix(d,c,(i+1)/n),D=mix(d,c,i/n),y=rise(A,D);V(A,0);V(B,0);V(C,y);V(A,0);V(C,y);V(D,y)}
 };
 // Gable that rises flush with a wall and runs back into the main roof.
 const pitch=(ridge-eave)/7.9;
 const gable=(f,x,w,h,peak,{z=0,k=1,end=1}={})=>{
  const back=y=>-(y-eave)/pitch-.1;
  for(const m of [-1,1])slate(f,[x+m*(w/2+.02),h,z-.1],[x,peak,z-.1],[x,peak,back(peak)],[x+m*(w/2+.02),h,Math.min(z-.12,back(h))],k*(m<0?.92:1.02));
  const line=[[x-w/2,h],[x,peak],[x+w/2,h]];coping(f,line.map(q=>[q[0],q[1]]),.3,trim,{z:z+.14,back:-z+.3});
  if(end)for(const m of [-1,1])f.box(x+m*(w/2-.02),h-.3,.42,.5,z-.35,.55,dark);
  f.box(x,peak+.1,.2,.3,z-.12,.28,dark)
 };
 // Tall panelled stack that rises from a wall.
 const stack=(f,x,h0,h1,w,z0,t)=>{
  const foot=h0+2.4;
  for(const [a,b,e] of [[h0,foot,.16],[foot,h1,0]]){block(f,x,a,w+e*2,b-a,z0-e,t+e*2,.92);rect(f,x-w/2-e,x+w/2+e,a,b,z0-e,.8)}
  f.box(x,foot-.02,w+.5,.17,z0-.25,t+.5,dark);
  for(const z of [z0-.05,z0+t])for(let i=0;i<4;i++)f.box(x+(i/3-.5)*(w-.16),foot+.15,.16,h1-foot-1.6,z,.05,trim);
  f.box(x,h1-1.45,w+.16,.15,z0-.08,t+.16,dark);f.box(x,h1-.12,w+.26,.2,z0-.13,t+.26,dark);
  for(const m of [-1,0,1])f.box(x+m*w*.33,h1+.08,w*.2,.22,z0+.1,t-.2,shade(dark,.8))
 };
 // Stone porch around a deep pointed arch, with steps that climb inside it.
 const porch=(f,x,{l,r,depth,h,aw,ak=.8,spring,climb=1,run=1.9,ends=[1,1],shield=false,shoulder=0})=>{
  const foot=level(f,x,.35)-.03,sill=foot+climb+.03,off=.92,W=aw+2*off,wk=(aw*ak+off)/W,base=h-1.3,mid=(l+r)/2;
  btSteps=8;
  rect(f,l,x-W/2,-2,spring,0);rect(f,x+W/2,r,-2,spring,0);f.over(l,r,x,W,spring,wk,spring,base+.1,0,107,stone,size);
  const ring=e=>btArch(aw+2*e,(aw*ak+e)/(aw+2*e)).map(([a,y])=>[x+a,spring+y]),path=e=>{const q=ring(e);return [[q[0][0],foot-.3],...q,[q.at(-1)[0],foot-.3]]};
  const rows=[[0,-run-.5],[0,-.86],[.05,-.68],[.2,-.66],[.24,-.48],[.4,-.46],[.44,-.28],[.62,-.26],[.68,-.08],[off,0]].map(([e,z])=>[path(e),z]);
  for(let k=1;k<rows.length;k++){const [a,p]=rows[k-1],[b,q]=rows[k],c=shade(k===1?trim:k%2?pale:trim,k===1?.62:k%2?.72:1);for(let i=1;i<a.length;i++)quad(f.pt(...a[i-1],p),f.pt(...a[i],p),f.pt(...b[i],q),f.pt(...b[i-1],q),13,shade(c,.92+.1*((i*5+k*3)%3)/2))}
  const hood=ring(off+.12);smlRibbon(f,[[hood[0][0],spring-.45],...hood,[hood.at(-1)[0],spring-.45]],.17,0,.17,dark);
  for(const m of [-1,1])smlHalf(f,x+m*(W/2+.12),0,[[spring-.8,.03],[spring-.62,.17,dark],[spring-.42,.2,trim],[spring-.38,.05,dark]],5);
  // Steps, then oak doors under a glazed head.
  const n=Math.max(1,Math.round(climb/.17)),g=(run-.5)/n,rise=(sill-foot)/n;
  for(let i=0;i<n;i++){const y=foot+rise*i,z=-.3-g*i,e=i===n-1?-run-.5:z-g,q=[.70,.68,.62];quad(f.pt(x-W/2,y-.02,z),f.pt(x+W/2,y-.02,z),f.pt(x+W/2,y+rise,z),f.pt(x-W/2,y+rise,z),13,shade(q,.66));quad(f.pt(x-W/2,y+rise,z),f.pt(x+W/2,y+rise,z),f.pt(x+W/2,y+rise,e),f.pt(x-W/2,y+rise,e),13,shade(q,.98-.03*(i%2)))}
  K.door(sub(f,x,-run-.42,aw),aw/2,sill,{w:aw-.04,v:spring+btRise(aw,ak)-sill,k:ak,leaf:oak,fan:[.09,.075,.06],glassed:false});
  const door=sub(f,x,-run-.42,aw);for(const m of [-.75,-.45,-.15,.15,.45,.75])door.box(aw/2*(1+m),sill+2.35,.06,spring+btRise(aw,ak)*(1-m*m*.9)-sill-2.4,.04,.05,shade(oak,.9));
  // Parapet with small pointed panels.
  f.box(mid,base,r-l+.3,.2,-.1,.3,dark);block(f,mid,base+.2,r-l,.95,-.42,.42);f.box(mid,h-.15,r-l+.14,.16,-.48,.56,trim);
  const m=Math.max(4,Math.round((r-l)/.62)),s=(r-l)/m;
  for(let i=0;i<=m;i++)f.box(l+i*s,base+.2,.09,.98,0,.07,pale);
  for(let i=0;i<m;i++)smlRibbon(f,[[l+i*s+.05,base+.72],[l+(i+.5)*s,base+1.05],[l+(i+1)*s-.05,base+.72]],.07,0,.06,pale);
  for(const v of [-1,1])if(ends[(v+1)/2]){const e=mid+v*(r-l)/2;tile(f.pt(e,-2,0),f.pt(e,-2,-depth),f.pt(e,base+1.15,-depth),f.pt(e,base+1.15,0),[107,shade(stone,v<0?.82:.94),size],depth,base+3.15);const q=frame(f.at(e,-depth),f.at(e,0),f.at(e+v*9,0));q.box(depth/2,base,depth,.2,0,.2,dark);plinth(q,.1,depth-.05)}
  quad(f.pt(l,base+.6,0),f.pt(r,base+.6,0),f.pt(r,base+.6,-depth),f.pt(l,base+.6,-depth),13,[.33,.34,.34]);
  for(const [a,b] of [[l,x-W/2+.02],[x+W/2-.02,r]])plinth(f,a+.1,b-.1);
  if(shoulder)for(const v of [-1,1]){const c=mid+v*((r-l)/2+shoulder/2);block(f,c,-2,shoulder,h-1.1,-depth,depth-.3);slope(f,c,shoulder,h-3.1,h-1.4,-1.7,-.3);plinth(f,c-shoulder/2+.1,c+shoulder/2-.1,-.3)}
  if(shield){
   f.box(x,base+.1,1.35,1.75,-.44,.56,trim);f.box(x,h+.4,1.55,.2,-.5,.7,dark);for(const v of [-1,1])f.box(x+v*1.25,h-.02,1.1,.3,-.44,.5,trim);
   f.poly([[x-.42,base+1.5],[x-.42,base+.75],[x,base+.32],[x+.42,base+.75],[x+.42,base+1.5]],.16,13,[.045,.10,.25]);for(const v of [-1,1])f.poly([[x+v*.02,base+.95],[x+v*.27,base+.99],[x+v*.27,base+1.29],[x+v*.02,base+1.25]],.175,13,[.85,.8,.66])
  }
  btSteps=reach;return foot
 };

 // Tower. Four faces between paired buttresses, each with two tall recesses.
 const hw=4.75,u0=.2,u1=u0+2*hw,crown=40.2;
 const faces=[frame([-hw,u0],[hw,u0],[0,-9]),frame([hw,u0],[hw,u1],[40,5]),frame([-hw,u0],[-hw,u1],[-40,5]),frame([-hw,u1],[hw,u1],[0,60])];
 faces.forEach((f,k)=>{
  const c=hw,holes=[],low=k?10:5;
  for(const s of [-1,1])holes.push({x:c+s*1.32,h:25,w:2.26,v:14.6,open:true,k:0,ring:.13,back:.36,proud:.05,trim});
  if(!k)for(const x of [-1.6,-.85,.85,1.6])holes.push(lancet(c+x,21.95,1.6,.44));
  front(f,0,2*hw,low,crown,holes);
  for(const s of [-1,1]){
   const g=sub(f,c+s*1.32,-.36,2.26),x=1.13,w=1.62,n={n:2,back:.26,mull:.13,cols:2,head:0,sill:0,transom:0};
   front(g,0,2.26,25,39.6,[{x,h:31.1,w,v:7.95,k:.9,n:2,mull:.13,rows:9,cols:2,ring:.13,proud:.07,back:.26,sill:0,...glassTrim},light(x,28.05,w,1.85,2,{...n}),light(x,25.15,w,2.1,2,{...n})],tone(.96));
   const rise=btRise(w,.9);tracery(g,x,w,39.05-rise,rise,-.25);
   for(const y of [32.9,34.6,36.2])g.box(x,y,w,.08,-.26,.07,dark);
   for(const m of [-1,1]){
    const a=x+m*w/4;g.box(x+m*.95,25,.1,14.4,0,.12,pale);
    for(const [y,v] of [[29.95,1.1],[27.3,.7]]){smlRibbon(g,[[a-.38,y],[a-.2,y+v*.36],[a,y+v*.62],[a+.2,y+v*.36],[a+.38,y]],.08,0,.1,pale);g.box(a,y+v*.6,.07,v*.38,0,.09,trim)}
   }
   g.box(x,25,.13,14.1,-.02,.13,pale);
   slope(f,c+s*1.32,2.5,24.1,25.02,-.34,.14)
  }
  f.box(c,25,.3,14.7,0,.14,trim);f.box(c,39.72,5.2,.16,0,.2,dark);f.box(c,23.95,5.9,.17,0,.17,dark);band(f,crown-.05,.22,.24,dark);for(const s of [-1,1])gargoyle(f,c+s*1.9,crown-.3,.1,1.15,dark);
  for(const s of [-1,1]){
   const x=c+s*3.85;
   buttress(f,x,1.65,k?(k===3?10:6):-2,k===0||k===3?[[24.6,1.65,27.5],[36.3,1.1],[crown-.5,.55]]:[[25.6,1.6],[35.1,1.05],[crown-.5,.5]]);
   f.box(x,19.6,1.72,.16,0,k?1.66:1.72,dark);f.box(x,crown-.05,.5,.42,.2,.34,dark);
   // Shallow pier with a gabled head on the outer side of each turret.
   block(f,c+s*3.75,crown+.15,.95,2.5,-.2,.62,.95);gablet(f,c+s*3.75,.95,crown+2.65,crown+4,-.1,.42)
  }
  // Parapet of tall panels with narrow gaps, and a crowned pedestal in the middle.
  block(f,c,crown+.15,5.3,1.75,-.5,.5,.93);rect(f,c-2.65,c+2.65,crown+.15,crown+1.9,-.5,.8);
  for(let i=0;i<4;i++){
   const x=c+[-2.12,-1.02,1.02,2.12][i];block(f,x,crown+1.9,.94,1.8,-.5,.5,.93);rect(f,x-.47,x+.47,crown+1.9,crown+3.7,-.5,.8);f.box(x,crown+3.68,1.0,.13,-.55,.62,dark);
   for(const m of [-.4,0,.4])f.box(x+m,crown+.35,.08,3.1,0,.07,pale);
   for(const m of [-.2,.2])for(const y of [1.5,3.05])smlRibbon(f,[[x+m-.18,crown+y],[x+m,crown+y+.34],[x+m+.18,crown+y]],.06,0,.06,pale)
  }
  block(f,c,crown+.15,.62,4.0,-.5,.66,.9);rect(f,c-.31,c+.31,crown+.15,crown+4.15,-.5,.8);
  smlHalf(f,c,.16,[[crown+.5,.05],[crown+.75,.22,dark],[crown+1.1,.12,trim],[crown+1.2,.02,trim]],5);f.box(c,crown+4.1,.8,.2,-.58,.82,dark);
  for(const m of [-.28,0,.28])f.box(c+m,crown+4.3,.15,.42,-.35,.4,dark)
 });
 quad(P(-hw,u0,crown+.7),P(hw,u0,crown+.7),P(hw,u1,crown+.7),P(-hw,u1,crown+.7),13,[.36,.37,.37]);
 // Stone drums. Rows are [height, radius, color, wall stone].
 const drum=(d,u,n,rows)=>{
  const q=([h,r],j)=>P(d+r*Math.cos((j+.5)*2*PI/n),u+r*Math.sin((j+.5)*2*PI/n),h);
  for(let k=1;k<rows.length;k++)for(let j=0;j<n;j++){const a=rows[k-1],b=rows[k];if(b[2])tile(q(a,j),q(a,j+1),q(b,j+1),q(b,j),[b[3]?107:13,shade(b[2],.93-.09*Math.sin((j+1)*2*PI/n)),size],2*b[1]*Math.sin(PI/n),Math.max(.01,b[0]-a[0]))}
 };
 for(const d of [-3.75,3.75])for(const u of [u0+1,u1-1]){
  const t=shade(stone,.95),C=crown;
  drum(d,u,8,[[C-.4,1.2],[C+.1,1.38,dark],[C+.3,1.38,trim],[C+.32,1.24,trim],[C+4.1,1.2,t,1],[C+4.2,1.34,dark],[C+4.45,1.34,dark],[C+4.6,1.14,trim],[C+6.7,1.06,t,1],[C+6.8,1.2,dark],[C+6.95,1.2,trim],[C+7,.92,dark],[C+8.15,.9,shade(stone,.9),1],[C+8.25,1.04,dark],[C+8.4,1.02,trim],[C+9.75,.03,shade(dark,.95)]]);
  for(let j=0;j<8;j++){
   const a=(j+.5)*PI/4,x=Math.cos(a),y=Math.sin(a),b=j*PI/4;
   drum(d+.94*x,u+.94*y,4,[[C+6.95,.1],[C+8.2,.09,pale]]);
   // Carved shield with a pointed drop on every other side.
   if(j%2===0){const g=frame([d+1.07*Math.cos(b)+.4*Math.sin(b),u+1.07*Math.sin(b)-.4*Math.cos(b)],[d+1.07*Math.cos(b)-.4*Math.sin(b),u+1.07*Math.sin(b)+.4*Math.cos(b)],[d+9*Math.cos(b),u+9*Math.sin(b)]);g.poly([[.12,C+6.1],[.12,C+5.6],[.4,C+5.15],[.68,C+5.6],[.68,C+6.1]],.1,13,shade(trim,.9));smlRibbon(g,[[.05,C+4.7],[.4,C+5.3],[.4,C+6.55]],.09,-.02,.1,dark);smlRibbon(g,[[.75,C+4.7],[.4,C+5.3]],.09,-.02,.1,dark)}
  }
 }
 // Front bay over the porch, and the lower masses between the corner buttresses.
 bay(faces[0],hw,6.6,21.5,{w:4.75,depth:.95,inner:.79,pairs:true,floors:[[8.35,2.15],[12.2,2.75],[16.5,2.7]],foot:0,cap:19.7});
 for(const s of [-1,1]){
  const f=faces[0],g=sub(f,hw+s*5.52,1,1.72),e=s<0?0:1.72,q=frame(g.at(e,0),g.at(e,-3),g.at(e+s*9,0));
  front(g,0,1.72,-2,15.9,[light(.86,12.2,.98,2.75,2,{wide:.4}),light(.86,8.7,1.1,1.1,3,{transom:0,rows:2,wide:.3}),lancet(.86,3,3,.6)]);
  rect(q,0,3,-2,15.9,0,.95);const p=f.pt;slope(g,.86,1.76,15.9,18.9,-1.9,.04);for(const h of [6.9,11.6,15.75]){band(g,h,.15,.12,dark);q.box(1.4,h,2.8,.15,0,.12,dark)}
  plinth(g,.1,1.62);plinth(q,.1,2.6);plinth(sub(f,hw+s*3.85,1.65,1.65),.1,1.55);
  keep([s*2.9,-1.6],[s*4.7,-1.6],[s*6.45,-.95],[s*6.45,1.6],[s*2.9,1.6])
 }
 {
  const f=frame([-3.5,-4.86],[3.5,-4.86],[0,-9]);
  porch(f,3.5,{l:.5,r:6.5,depth:3.6,h:8.9,aw:2.6,spring:4.1,climb:1.02,run:2.1,shield:true,shoulder:.55});
  {const a=f.pt(0,0,0),b=f.pt(7,0,0),g=landmarkFace([a[0],a[2]],[b[0],b[2]],a[1]);for(const m of [-1,1]){wallLantern(g,3.5+m*2.62,4.1,0,1);canopiedFigure(g,3.5+m*2.62,5.75,0,1.35,m>0?13:4,pale)}}
  const w=f.at(1.25,.02);f.box(1.05,2.35,.5,.62,0,.05,[.05,.10,.24]);keep([-3.6,-4.9],[3.6,-4.9],[3.6,0],[-3.6,0])
 }

 // Prospect Street wing: gabled bay by the tower, chimney, two window bays with a
 // dormer between them, then a square stair block in the corner.
 const low=-2,rows=[2.75,7.1,11.75],pane3=(x,w=1.95)=>[light(x,rows[0],w,3,3),light(x,rows[1],w,2.95,3),light(x,rows[2],w,2.6,3)];
 {
  const f=side(16),l=f.len,b=3.05;
  front(f,-1.2,l,low,[[-1.2,eave],[b-2.45,eave],[b-2.45,17.2],[b,22],[b+2.45,17.2],[b+2.45,eave],[10.3,eave],[10.3,16.2],[11.95,20.6],[13.6,16.2],[13.6,eave],[l,eave]],
   [...pane3(9.3),...pane3(14.7,1.7),light(11.95,16,1,2.1,2,{transom:0,wide:.3}),light(b,17.55,1.1,1.8,2,{transom:0,wide:.3}),...[-1.95,-1.3,1.3,1.95].map(x=>lancet(b+x,2.9,2.8,.46))]);
  bay(f,b,7,16.9,{w:4.1,depth:.85,inner:.66,floors:[[7.6,2.85],[12.2,2.8]],foot:1.7,cap:15.5});
  gable(f,b,4.9,17.2,22);gable(f,11.95,3.3,16.2,20.6);
  for(const [a,c] of [[b+2.45,10.3],[13.6,l]])f.box((a+c)/2,eave-.2,c-a,.24,0,.2,dark);
  for(const x of [9.3,14.7]){f.box(x,6.05,1.95,.95,0,.05,trim);for(const m of [-.65,0,.65])smlRibbon(f,[[x+m-.28,6.15],[x+m,6.75],[x+m+.28,6.15]],.07,.05,.11,pale)}
  block(f,6.7,low,2.2,18.5,0,.55);stack(f,6.7,16.4,26,2.1,-1,1.45);buttress(f,6.05,.5,low,[[11.4,.95,12.6]]);
  plinth(f,-1.1,l);plinth(f,5.7,7.7,.55);
  slate(f,[-.9,eave-.1,.3],[l+.2,eave-.1,.3],[l+8.2,ridge,-7.5],[-9,ridge,-7.5]);slate(f,[-3,eave-.1,-15.3],[l+.2,eave-.1,-15.3],[l+8.2,ridge,-7.5],[-9,ridge,-7.5],.94);
  // Square stair block with one tall traceried window.
  const g=sub(f,l-1.65,2.5,3.3),q=frame(g.at(0,0),g.at(0,-4),g.at(-9,0));
  front(g,0,3.3,7,17.4);front(q,0,4,7,17.4,[{x:1.25,h:8.7,w:1.15,v:5.7,n:2,mull:.12,rows:7,cols:2,back:.26,wide:.4,head:.14,transom:.5,...glassTrim}]);
  for(const [e,w] of [[g,3.3],[q,4]]){e.box(w/2,15.2,w+.1,.18,0,.14,dark);e.box(w/2,17.3,w+.12,.2,-.4,.55,dark);rect(e,0,w,16.6,17.4,-.4,.8)}
  for(const m of [-.29,.29])smlRibbon(q,[[1.25+m-.24,11.25],[1.25+m,11.62],[1.25+m+.24,11.25]],.07,-.24,-.08,pale);
  quad(g.pt(0,16.7,0),g.pt(3.3,16.7,0),g.pt(3.3,16.7,-4),g.pt(0,16.7,-4),13,[.36,.37,.37]);
  // Entrance porch that fills the corner in front of it.
  const z=8.02,t0=l-7.6,W=sub(f,t0+3.8,z,7.6),S=frame(f.at(t0,0),f.at(t0,z),f.at(t0-9,4));
  porch(W,4.7,{l:0,r:7.6,depth:z,h:8.7,aw:2.4,spring:4.2,climb:.12,run:1.5,ends:[0,0]});
  const arch=[2.35,5.7].map(x=>({x,h:2.3,w:1.9,v:3.9,k:.78,n:2,mull:.13,rows:6,cols:2,ring:.22,proud:.08,back:.34,...glassTrim}));
  front(S,0,z,low,8.55,arch);for(const q of arch){const e=btRise(1.9,.78);tracery(S,q.x,1.9,6.2-e,e,-.33);smlRibbon(S,btArch(2.5,.74).map(([a,y])=>[q.x+a,6.2-e+y]),.14,0,.15,dark)}
  S.box(z/2,7.4,z+.2,.2,0,.2,dark);S.box(z/2,8.55,z+.2,.16,-.48,.56,trim);rect(S,0,z,7.9,8.6,-.42,.8);
  for(let i=0;i<=12;i++)S.box(z*i/12,7.6,.09,.96,0,.07,pale);for(let i=0;i<12;i++)smlRibbon(S,[[z*i/12+.05,8.1],[z*(i+.5)/12,8.42],[z*(i+1)/12-.05,8.1]],.07,0,.06,pale);
  buttress(S,4.05,.7,low,[[5.4,.6,6.5]]);buttress(S,7.6,.8,low,[[5.6,.6,6.8]]);buttress(W,.45,.8,low,[[5.6,.6,6.8]]);
  plinth(S,.1,z-.1);keep(f.at(t0-.05,0),f.at(t0-.05,z),f.at(l+.1,z),f.at(l+.1,0))
 }
 // Cross wing with its gable to Prospect Street.
 {
  const s=side(17),w=side(18),n=side(0),e=side(1),line=[[0,15.9],[.7,15.9],[8.05,24.3],[15.4,15.9],[16.1,15.9]];
  front(s,0,s.len,6,eave,[light(2.9,rows[2],1.25,2.5,2),light(5.9,rows[2],1.25,2.5,2)]);s.box(s.len/2,eave-.2,s.len,.24,0,.2,dark);
  front(w,0,16.1,low,line,[light(8.05,17.7,2.1,2.4,4,{transom:.5}),light(8.05,2.4,2.5,3.1,4)]);
  bay(w,8.05,7,16.3,{w:5,depth:.9,inner:.66,n:4,floors:[[7.6,2.85],[12.2,2.7]],foot:1.1,cap:15.3});
  coping(w,line.slice(1,4),.34,trim,{z:.18,back:.5});w.box(8.05,24.3,.3,.55,-.25,.45,dark);for(const m of [.45,15.65])w.box(m,15.7,1.05,.35,-.6,.85,dark);
  for(const x of [4.15,11.95])buttress(w,x,.8,low,[[6.1,1.1,7.3],[14.2,.7,15.5]]);for(const x of [.5,15.6])buttress(w,x,.9,low,[[5.4,1],[12.2,.6,13.6]]);
  plinth(w,.1,16);
  const row=[2.9,8.6,14.4,20.1];front(n,0,n.len,low,eave,row.flatMap(x=>[light(x,rows[0],2.6,3,4),light(x,rows[1],2.6,2.95,4),light(x,rows[2],2.6,2.6,4)]));
  n.box(n.len/2,eave-.2,n.len,.24,0,.2,dark);for(const x of [.45,5.75,11.5,17.25,n.len-.45])buttress(n,x,.75,low,[[6.2,.9],[13.4,.55]]);plinth(n,.1,n.len-.1);
  slate(s,[s.len-.1,eave-.1,.3],[-15.1,eave-.1,.3],[-15.1,ridge,-8.05],[s.len-.1,ridge,-8.05]);slate(s,[s.len-.1,eave-.1,-16.4],[-15.1,eave-.1,-16.4],[-15.1,ridge,-8.05],[s.len-.1,ridge,-8.05],.94);
  stack(s,3.4,18.4,25.6,2.3,-4.4,1.4);
  // Court side: wide windows of five lights between buttresses, and a tall gable.
  const back=[[0,15.9],[8.05,24.3],[16.1,15.9],[16.1,eave],[e.len,eave]],five=x=>[light(x,2.1,3,3,5),light(x,6.8,3,3.1,5),light(x,11.4,3,2.9,5)];
  front(e,0,e.len,low,back,[...five(2.7),...five(8.05),...five(13.4),...five(18.6),light(8.05,16.6,2.9,2.5,5)]);coping(e,back.slice(0,3),.34,trim,{z:.16,back:.5});
  for(const x of [5.4,10.7,16.1])buttress(e,x,.8,low,[[6.2,.95],[13.6,.6]]);for(const x of [6.6,8.05,9.5]){e.poly([[x-.27,16.05],[x-.27,15.7],[x,15.35],[x+.27,15.7],[x+.27,16.05]],.09,13,trim);e.box(x,15.98,.62,.1,0,.14,dark)}
  e.box(18.6,eave-.2,4.9,.24,0,.2,dark);plinth(e,.1,e.len-.1)
 }

 // Grove Street wing: a canted bay and a gable by the tower, then the porch and
 // four tall windows of the lecture hall under gabled dormers.
 {
  const f=side(9),l=f.len,q=side(10),s=side(8);
  front(q,0,q.len,low,eave);front(s,0,s.len,low,eave);front(f,0,l,low,eave,[6.55,7.2,9.7,10.15].map(x=>lancet(x-.05,2.9,2.8,.46)));
  bay(f,8.35,7,16.9,{w:3.3,depth:.85,inner:.66,floors:[[7.4,2.85],[12,2.8]],foot:1.7,cap:15.5});f.box(8.2,eave-.2,4.4,.24,0,.2,dark);
  const g=sub(f,3.05,.95,5.9),top=[[0,16.4],[.5,16.4],[2.95,22.9],[5.4,16.4],[5.9,16.4]];
  front(g,0,5.9,low,top,[light(2.95,11.2,2.1,3.9,3,{rows:4,transom:.55}),light(3.6,6.9,1.3,1.8,2,{transom:0}),light(3.6,2.7,1.2,1.3,2,{transom:0}),{x:2.95,h:18.2,w:.2,v:1.9,n:1,head:0,sill:0,back:.2,plain:true,...glassTrim}]);
  for(const x of [0,5.9])tile(g.pt(x,low,0),g.pt(x,low,-1),g.pt(x,16.4,-1),g.pt(x,16.4,0),[107,shade(stone,x?.92:.8),size],1,18.4);
  gable(g,2.95,4.9,16.4,22.9);for(const x of [.27,5.63])g.box(x,16.3,.7,.3,-.8,.95,dark);for(const h of [1.9,10.4])band(g,h,.14,.1,trim);
  stack(f,7.1,16.4,26.3,2.1,-1.5,1.4);plinth(f,6.1,l);plinth(g,.1,5.8);
  const h=side(7),L=h.len,t=x=>L-x,bays=[9.3,14.4,19.5,24.6];
  const line=[[0,eave],...[[19.5],[9.3]].flatMap(([x])=>[[t(x)-1.95,eave],[t(x)-1.95,16.3],[t(x),21.3],[t(x)+1.95,16.3],[t(x)+1.95,eave]]),[L,eave]];
  const tall=bays.map(x=>({x:t(x),h:2.6,w:2.35,v:6.75,k:.78,n:2,mull:.15,rows:10,cols:3,ring:.3,proud:.1,back:.42,trim:pale,reveal:shade(trim,.78)}));
  front(h,0,L,low,line,[...tall,...bays.map(x=>light(t(x),rows[2],1.85,2.5,3)),light(t(4.04),rows[2],1.85,2.5,3),light(t(4.04),9,1.7,1,3,{transom:0,rows:2}),...[9.3,19.5].map(x=>light(t(x),16.4,1.7,2,3,{transom:0}))]);
  for(const q of tall){const e=btRise(2.35,.78);tracery(h,q.x,2.35,9.35-e,e,-.41);h.box(q.x,5.2,2.35,.09,-.42,.08,dark);h.box(q.x,2.1,2.9,.4,0,.14,trim);
   btSteps=6;const a=btArch(3.15,.74),y=9.35-e;smlRibbon(h,[[q.x-1.575,y-.5],...a.map(([v,b])=>[q.x+v,y+b]),[q.x+1.575,y-.5]],.17,0,.2,dark);btSteps=reach;for(const m of [-1,1])smlHalf(h,q.x+m*1.575,0,[[y-.85,.04],[y-.66,.17,dark],[y-.46,.16,trim],[y-.42,.04,trim]],5)}
  for(const x of [9.3,19.5])gable(h,t(x),3.9,16.3,21.3);
  for(const [a,b] of [[0,t(21.45)],[t(17.55),t(11.25)],[t(7.35),L]])h.box((a+b)/2,eave-.2,b-a,.24,0,.2,dark);
  for(const x of [11.85,16.95,22.05,27.15])buttress(h,t(x),.85,low,[[5.4,1.35],[12.9,.85,14.3]]);buttress(h,t(7.45),.7,low,[[12.9,.6,14.2]]);
  plinth(h,0,L);for(const x of [11.85,16.95,22.05,27.15])plinth(sub(h,t(x),1.35,.85),.1,.75);
  const W=sub(h,t(4.04),3.0,6.3);porch(W,3.15,{l:0,r:6.3,depth:3,h:8.1,aw:2.2,spring:3.55,climb:.85,run:1.7});
  for(const x of [.5,5.8]){buttress(W,x,.85,low,[[4.9,.65,6.3]]);W.box(x<3?1.02:5.28,3.05,.05,.05,0,.3,[.1,.1,.1]);W.box(x<3?1.02:5.28,2.62,.2,.42,.18,.2,[1.6,1.22,.7])}
  keep(h.at(t(.8),0),h.at(t(.8),3.02),h.at(t(7.28),3.02),h.at(t(7.28),0));keep(f.at(0,0),f.at(0,1),f.at(6.05,1),f.at(6.05,0));
  // Roof over both parts, the gable at the east end and its corner piers.
  slate(h,[.2,eave-.1,.3],[L+.1,eave-.1,.3],[L+.1,ridge,-7.9],[.2,ridge,-7.9]);slate(h,[L-.4,eave-.1,-1.2],[40.4,eave-.1,-1.2],[47,ridge,-7.9],[L-.4,ridge,-7.9]);slate(h,[.2,eave-.1,-16.1],[36,eave-.1,-16.1],[45,ridge,-7.9],[.2,ridge,-7.9],.94);
  const e=side(6),E=e.len,up=[[0,15.9],[.9,15.9],[E/2,24.4],[E-.9,15.9],[E,15.9]];
  front(e,0,E,low,up,[{...tall[0],x:E/2,w:3.4,v:8.2,h:3,n:4},light(E/2,16.6,2,2.4,4),...[3,E-3].flatMap(x=>[light(x,rows[0],1.3,2.9,2),light(x,rows[2],1.3,2.5,2)])]);
  {const q=btRise(3.4,.78);tracery(e,E/2,3.4,11.2-q,q,-.41)}for(const y of [5.2,7.4])e.box(E/2,y,3.4,.1,-.42,.08,dark);e.box(E/2,2.55,4,.4,0,.14,trim);coping(e,up.slice(1,4),.34,trim,{z:.18,back:.5});e.box(E/2,24.4,.3,.6,-.25,.45,dark);for(const x of [5,E-5])buttress(e,x,.85,low,[[6.2,.72],[13.2,.5,14.6]]);plinth(e,.1,E-.1);
  for(const x of [.55,E-.55]){buttress(e,x,1.1,low,[[6,.9],[12.8,.5]]);block(e,x,14.8,1.2,2.3,-1.1,1.25);gablet(e,x,1.2,17.1,18.4,-1.1,.15);e.box(x,16.95,1.34,.18,-1.16,1.38,dark)}
 }
 // Court side: the back of the lecture hall, and the entrance behind the tower.
 {
  const f=side(5),L=f.len,n=6,g=L/n,x=i=>g*(i+.5);
  front(f,0,L,low,eave,Array.from({length:n},(_,i)=>[light(x(i),2.1,2.9,3,5),light(x(i),6.8,2.9,3.1,5),light(x(i),11.4,2.9,2.9,5)]).flat());
  f.box(L/2,eave-.2,L,.24,0,.2,dark);for(let i=0;i<=n;i++)buttress(f,clamp(i*g,.45,L-.45),.8,low,[[6.2,.95],[13.6,.6]]);plinth(f,.1,L-.1);
  for(const i of [1,4])K.dormer(f,x(i),eave+.5,{w:1.9,v:1.5,rise:.75,z:-.75,deep:2,M:tone(.95),win:{n:2,wide_:.66,rows:2,trim:pale}});
  for(const i of [2,4])front(side(i),0,side(i).len,low,eave);
  const c=side(3),W=c.len,m=W/2,line=[[0,eave],[m,22.4],[W,eave]];
  const foot=level(c,m,.4),door={x:m,h:foot,w:1.9,v:3.6,k:.75,open:true,back:.5,ring:.3,proud:.12,trim};
  front(c,0,W,low,line,[door,light(m,17.2,1.8,2,3,{transom:0}),...[1.9,W-1.9].flatMap(x=>[light(x,2.4,1.5,3,2),light(x,7,1.5,2.9,2),light(x,11.6,1.5,2.7,2)])]);
  bay(c,m,6.9,15.6,{w:4.6,depth:.95,inner:.7,n:4,floors:[[7.5,2.9],[11.9,2.7]],foot:1.2,cap:14.9});
  K.door(sub(c,m,-.48,1.9),.95,foot,{w:1.86,v:3.56,k:.75,leaf:[.58,.33,.13],fan:[.4,.23,.1]});coping(c,line,.32,trim,{z:.16,back:.5});
  for(const x of [3.1,W-3.1])buttress(c,x,.7,low,[[5.6,.75,6.8]]);for(const [a,b] of [[.1,m-1.5],[m+1.5,W-.1]])plinth(c,a,b);
  for(const [v,k] of [[-1,.92],[1,1.02]])slate(c,[m+v*(W/2+.2),eave-.1,-.05],[m+v*(W/2+.2),eave-.1,-14],[m,22.4,-14],[m,22.4,-.05],k)
 }
 // Concrete apron between the corner porch and the sidewalk, laid on the slope.
 {
  const ds=[-4.1,-2.9,-1.75,-.6,.6,1.75,2.9,4.1],us=[-4.9,-6.15,-7.4,-8.65,-9.9,-11.15,-12.4,-13.65],q=(d,u,h=.04)=>{const [x,z]=plan.at(d,u);return [x,ground(x,z)+h,z]};
  for(let i=1;i<us.length;i++)for(let j=1;j<ds.length;j++){
   if(i===1&&Math.abs(ds[j]+ds[j-1])<3||i===7&&ds[j]<1.5)continue;
   const g=.012,l=ds[j-1]+g,r=ds[j]-g,a=us[i-1]-g,b=us[i]+g,A=q(l,a),B=q(r,a),C=q(r,b),D=q(l,b),c=shade([.60,.575,.52],.95+.03*((i*5+j*3)%4));quad(A,B,C,D,13,c);quad(q(ds[j-1],us[i-1],.025),q(ds[j],us[i-1],.025),q(ds[j],us[i],.025),q(ds[j-1],us[i],.025),13,[.33,.31,.27])
  }
 }
 // Evergreen beds between the porches and the wings.
 const green=[[.24,.36,.19],[.29,.40,.2],[.33,.38,.19]],shrub=(f,x,z,r,i)=>{const [d,u]=f.at(x,z);smlShrub(P,d,u,level(f,x,z),r,r*1.15,i*3.7+x,green[i%3])};
 {const f=side(16),h=side(7),g=side(9);[[2.2,1.9],[4,1.8],[8.4,1.2],[9.1,2.3]].forEach(([x,z],i)=>shrub(f,x,z,.72+.1*(i%3),i));[[21.2,1.1],[17.7,1.1],[15.9,1],[12.7,1.2],[10.7,1],[7.4,1.1],[5.6,1.1]].forEach(([x,z],i)=>shrub(h,x-.25,z+.3,.7+.12*(i%3),i+5));[[8,1.6],[9.6,1.7],[5,2.1]].forEach(([x,z],i)=>shrub(g,x,z,.8,i+13))}
 btSteps=reach;return true
}
// Tall cedars stand on both sides of the corner porch, small trees along the wings.
function strathconaTrees(){
 const p=buildings.find(b=>b.name==='Sheffield-Sterling-Strathcona Hall'&&b.p.length===19)?.p;if(!p||!sssWalls.length)return;
 const {at,local}=strathconaPlan(p);
 trees=trees.filter(t=>{const [d,u]=local(t);return Math.abs(d)>13||u< -9.5||u>6});
 for(const [d,u,h,kind] of [[-5.3,-3.2,8.6,2],[5.5,-3.1,9.6,2],[8.3,-1.6,10.4,2],[-11.4,-.6,5.6,1],[11.2,-2.6,5.2,1]])if(!heightAt(...at(d,u)))trees.push([...at(d,u),h,kind])
}
