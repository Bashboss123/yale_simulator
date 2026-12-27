// Payne Whitney Gymnasium, John Russell Pope, 1932. Proportions were read from photographs:
// visitorcenter.yale.edu/node/15, commons.wikimedia.org/wiki/Category:Payne_Whitney_Gymnasium and
// femenellaassociates.com (tower window tracery). The street face of the tower has two great
// windows and each side has three, so the tower stands with its narrow side to the street.
const gymWarm=[1.46,1.38,1.20],gymTrim=[.94,.865,.72],gymShade=[.68,.61,.49],gymGlass=[.115,.15,.17],gymOak=[.40,.205,.095],gymLead=[.42,.50,.50];
// The mapped tower outline, turned so that it is 20 m wide and 24.9 m deep behind the same front line,
// and centered between the two entrance pavilions. The map draws the gymnasium over Ray Tompkins
// House as well; the lower house at the west end keeps its own walls and roof.
function gymPlan(){
 const own=buildings.filter(b=>b.name==='Payne Whitney Gym'),o=own.find(b=>b.p.length===4&&b.h>50),g=own.find(b=>b.p.length===35);if(!o||!g)return;
 const q=g.p;g.p=q.slice(9,30);
 const [a,b,c,d]=o.p,l=dist(c,d),u=[(c[0]-d[0])/l,(c[1]-d[1])/l],w=dist(b,c),n=[(b[0]-c[0])/w,(b[1]-c[1])/w],m=[(q[15][0]+q[16][0])/2,(q[15][1]+q[16][1])/2];
 const at=(i,j)=>[m[0]+u[0]*i+n[0]*j,m[1]+u[1]*i+n[1]*j];
 o.p=[at(-w/2,l),at(w/2,l),at(w/2,0),at(-w/2,0)]
}
// Drawing kit for one wall. Points are [along, up, out]; stone courses run on across every piece.
function gymKit(f){
 const {pt,light}=f,L=f.len;
 const V=(p,side,t,c)=>vertex(pt(...p),(side?p[2]:p[0])/4,-p[1]/4,t,shade(c,light));
 const Q=(a,b,c,d,col=gymWarm,t=15)=>{const side=Math.abs(a[0]-b[0])+Math.abs(b[0]-c[0])<.02;for(const p of [a,b,c,c,d,a])V(p,side,t,col)};
 const wall=(x0,x1,y0,y1,z,c=gymWarm,t=15)=>{const n=Math.max(1,Math.ceil((x1-x0)/12)),m=Math.max(1,Math.ceil((y1-y0)/14));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n,g=y0+(y1-y0)*j/m,h=y0+(y1-y0)*(j+1)/m;Q([a,g,z],[b,g,z],[b,h,z],[a,h,z],c,t)}};
 const cheek=(x,y0,y1,z0,z1,c)=>Q([x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0],c);
 const mass=(x0,x1,y0,y1,z0,z1,c=gymWarm)=>{wall(x0,x1,y0,y1,z1,c);cheek(x0,y0,y1,z0,z1,shade(c,.72));cheek(x1,y0,y1,z0,z1,shade(c,.86));Q([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],gymTrim,13)};
 const trim=(x0,x1,y,v,z0,z1,c=gymTrim)=>f.block((x0+x1)/2,y,x1-x0,v,z0,z1-z0,c);
 // Buttress in stages. Each stage ends in a steep little gable that throws off the rain.
 const gablet=(x,w,y,z0,z1,v)=>{const l=x-w/2,r=x+w/2;Q([l,y,z1],[r,y,z1],[x,y+v,z1],[x,y+v,z1],gymWarm);Q([l-.06,y-.05,z1+.06],[x,y+v+.05,z1+.06],[x,y+v+.05,z0],[l-.06,y-.05,z0],shade(gymTrim,.86),13);Q([r+.06,y-.05,z1+.06],[x,y+v+.05,z1+.06],[x,y+v+.05,z0],[r+.06,y-.05,z0],gymTrim,13);trim(l-.07,r+.07,y-.16,.14,z0,z1+.07)};
 const buttress=(x,stages,z0=0)=>{for(let i=0;i<stages.length;i++){const [y0,y1,w,d,v]=stages[i];mass(x-w/2,x+w/2,y0,y1,z0,d);gablet(x,w,y1,z0,d,v)}};
 // Round-headed opening with stepped, moulded reveals. The wall around it is filled from y0 to y1.
 const arc=(x,r,s,t,rise=r)=>[x+r*Math.cos(PI-t*PI),s+rise*Math.sin(t*PI)];
 const opening=(x,w,y0,spring,y1,z,depth,o={})=>{
  const r=w/2,n=o.n||16,k=o.orders||3,rise=o.rise??r,edge=o.edge??.17,P=(i,g,q)=>{const [a,b]=arc(x,r+g,spring,i/n,rise+g);return [a,b,q]};
  for(let i=0;i<n;i++){const a=P(i,k*edge,z),b=P(i+1,k*edge,z);Q(a,b,[b[0],y1,z],[a[0],y1,z])}
  for(let j=0;j<k;j++){
   // From the wall face inward, each order steps back and closes in.
   const g=(k-j)*edge,q0=z-depth*j/k,q1=z-depth*(j+1)/k,c=j%2?shade(gymTrim,.92):gymTrim;
   for(let i=0;i<n;i++){Q(P(i,g,q0),P(i+1,g,q0),P(i+1,g-edge*.45,q0-.05),P(i,g-edge*.45,q0-.05),shade(c,1.08),13);Q(P(i,g-edge*.45,q0-.05),P(i+1,g-edge*.45,q0-.05),P(i+1,g-edge,q1),P(i,g-edge,q1),shade(c,.52+.3*Math.abs(i/n*2-1)),13)}
   for(const e of [-1,1]){const a=x+e*(r+g),m=x+e*(r+g-edge*.45),b=x+e*(r+g-edge);Q([a,y0,q0],[m,y0,q0-.05],[m,spring,q0-.05],[a,spring,q0],shade(c,1.08),13);Q([m,y0,q0-.05],[b,y0,q1],[b,spring,q1],[m,spring,q0-.05],shade(c,e>0?.84:.6),13)}
  }
  return {r,P,back:z-depth}
 };
 // Leaded glass, mullions and flowing tracery in an arched head.
 const bar=(x0,x1,y0,y1,z,c=gymTrim)=>f.block((x0+x1)/2,y0,x1-x0,y1-y0,z-.16,.16,c);
 const loop=(x,y,r,w,z,n=12,c=gymTrim)=>{for(let i=0;i<n;i++){const p=(j,q)=>[x+q*Math.cos(2*PI*j/n),y+q*Math.sin(2*PI*j/n),z];Q(p(i,r),p(i+1,r),p(i+1,r-w),p(i,r-w),c,13)}};
 const glaze=(x,w,y0,spring,z,o={})=>{
  const r=w/2,n=o.n||16,rise=o.rise??r,g=z+.02,lights=o.lights||3,P=(i,q)=>{const [a,b]=arc(x,r-q,spring,i/n,rise-q);return [a,b,g]};
  Q([x-r,y0,g],[x+r,y0,g],[x+r,spring,g],[x-r,spring,g],gymGlass,13);
  for(let i=0;i<n;i++)Q(P(i,0),P(i+1,0),[x,spring,g],[x,spring,g],shade(gymGlass,.9+.2*(i%3)/2),13);
  // Panes catch the sky in a loose pattern.
  const rows=Math.round((spring-y0)/1.05),cols=lights*2,cw=w/cols,rh=(spring-y0)/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const s=(i*7+j*5+(x*3|0))%6;if(s<3)Q([x-r+i*cw,y0+j*rh,g+.01],[x-r+(i+1)*cw,y0+j*rh,g+.01],[x-r+(i+1)*cw,y0+(j+1)*rh,g+.01],[x-r+i*cw,y0+(j+1)*rh,g+.01],[[.17,.225,.25],[.215,.28,.31],[.14,.165,.165]][s],13)}
  for(let j=1;j<rows;j++)f.face(x,y0+j*rh-.02,w,.045,g+.03,13,[.20,.215,.21]);
  const m=z+.24;
  for(let i=1;i<lights;i++)bar(x-r+i*w/lights-.085,x-r+i*w/lights+.085,y0,spring+(o.plain?r*.5:.1),m);
  for(const y of o.transoms||[])bar(x-r,x+r,y-.09,y+.09,m);
  const lw=w/lights;
  for(let i=0;i<lights;i++){const c=x-r+(i+.5)*lw;
   // Cusped head of each light.
   for(let q=0;q<8;q++){const a=q/8,b=(q+1)/8,A=t=>[c+lw/2*Math.cos(PI-t*PI),spring-.35+lw*.62*Math.sin(t*PI)**.8,m-.02],B=t=>[c+(lw/2-.13)*Math.cos(PI-t*PI),spring-.35+(lw*.62-.16)*Math.sin(t*PI)**.8,m-.02];Q(A(a),A(b),B(b),B(a),gymTrim,13)}}
  if(!o.plain){
   // A wheel of six small circles stands on the lights, as in the tower.
   const R=r*.6,cy=spring+rise-R-.1;loop(x,cy,R,.13,m,20);loop(x,cy,R*.36,.09,m,10);
   if(!o.small)for(let i=0;i<6;i++){const a=i*PI/3+PI/6;loop(x+R*.66*Math.cos(a),cy+R*.66*Math.sin(a),R*.33,.08,m-.02,9)}
   for(const e of [-1,1]){loop(x+e*r*.66,spring+r*.22,r*.24,.08,m-.02,9);loop(x+e*r*.82,spring+r*.02,r*.15,.06,m-.02,7)}
  }
 };
 // Height of the pavement outside this wall, measured from the building's own floor line.
 const street=x=>{const p=pt(x,0,1.6);return ground(p[0],p[2])-(pt(0,0)[1])};
 return {f,L,street,Q,wall,cheek,mass,trim,gablet,buttress,opening,glaze,bar,loop,arc}
}
function gymSkyline(K,x0,x1,y,z,merlons){
 // Crenellated parapet between the solid corners, with slim pinnacles through it.
 const {mass,trim}=K,w=(x1-x0)/merlons;
 mass(x0,x1,y-2.4,y-1.5,z-.7,z);
 for(let i=0;i<merlons;i++){const c=x0+(i+.5)*w;mass(c-w*.31,c+w*.31,y-1.5,y-.12,z-.7,z);trim(c-w*.36,c+w*.36,y-.14,.2,z-.78,z+.08);trim(c-w*.36,c-w*.28,y-1.5,1.4,z-.05,z+.05);trim(c+w*.28,c+w*.36,y-1.5,1.4,z-.05,z+.05)}
 for(let i=0;i<merlons;i++)trim(x0+i*w,x0+i*w+w*.2,y-1.52,.12,z-.76,z+.06)
}
function gymTowerFace(f,h,i){
 const K=gymKit(f),{L,wall,mass,trim,buttress,opening,glaze,Q}=K,street=i===2,rear=i===0;
 // Corner masses stand forward; between them the great windows share one tall sunk bay.
 const n=L>22?3:2,ww=n===3?3.05:3.15,corner=L/2-(n*ww+(n-1)*1.55)/2-.75,x0=corner,x1=L-corner,base=street?0:21,top=h;
 for(const [a,b] of [[0,x0],[x1,L]]){wall(a,b,base,top,0);trim(a-(a?0:.12),b+(b===L?.12:0),52.6,.24,-.1,.17);trim(a-(a?0:.16),b+(b===L?.16:0),top-.2,.34,-.9,.2);trim(a,b,43.5,.16,-.1,.1)}
 for(const [x,e] of [[x0,1],[x1,-1]]){K.cheek(x,26,top,-.55,0,shade(gymWarm,e>0?.62:.86));K.mass(e>0?x-.02:x-.3,e>0?x+.3:x+.02,26,53.6,-.55,.12)}
 const z=-.55,W=i=>L/2+(i-(n-1)/2)*(ww+1.55);
 // Wall strips between the windows, then the openings themselves.
 wall(x0,x1,base,26.2,z);trim(x0,x1,26,.3,z,z+.4);trim(x0,x1,25.6,.4,z,z+.22,gymShade);
 for(let i=0;i<n;i++){
  const x=W(i),e=.51,s=47.6;
  opening(x,ww,26.3,s,53.4,z,1.05);
  glaze(x,ww,33.4,s,z-1.05,{lights:3,transoms:[38.1,42.8]});
  // Panelled apron with small lights under each great window.
  wall(x-ww/2,x+ww/2,32.2,33.4,z-.75);trim(x-ww/2,x+ww/2,33.25,.18,z-1,z-.55);trim(x-ww/2,x+ww/2,32.1,.16,z-1,z-.6);
  for(let j=0;j<3;j++)K.loop(x+(j-1)*ww/3,32.8,.36,.09,z-.72,8,gymShade);
  glaze(x,ww,26.6,31.4,z-1.05,{lights:4,plain:true,rise:.6});Q([x-ww/2,26.3,z],[x+ww/2,26.3,z],[x+ww/2,27.1,z-1.05],[x-ww/2,27.1,z-1.05],gymTrim,13);
  for(const k of [-1,1])if(i+k<0||i+k>=n)wall(k<0?x0+.3:x+ww/2+e,k<0?x-ww/2-e:x1-.3,26.2,53.4,z)
 }
 for(let i=1;i<n;i++){
  // Slim shafts run past the parapet and end in crocketed pinnacles.
  const x=(W(i-1)+W(i))/2;wall(W(i-1)+ww/2+.51,W(i)-ww/2-.51,26.2,53.4,z);mass(x-.27,x+.27,26.2,top-.9,z,.12);trim(x-.36,x+.36,51.5,.2,z,.24);gymPinnacle(K,x,top-.9,.12-.3,.52,2.5)
 }
 // Panel under the battlements.
 wall(x0,x1,53.4,top-2.4,z+.1);trim(x0-.02,x1+.02,53.4,.34,z,.2);trim(x0,x1,53.1,.3,z,z+.3,gymShade);
 for(let i=0;i<n;i++){const x=W(i);for(const e of [-1,1]){trim(x+e*.05-.6*(e<0),x+e*.05+.6*(e>0),54.3,2.9,z+.1,z+.16,shade(gymTrim,.88))}}
 gymSkyline(K,x0,x1,top-.9,.02,n*2);
 // Stepped buttresses, one to each corner of every face.
 const steps=street?[[0,22.6,2.5,2.3,2.6],[22.6,31.2,2.05,1.75,2.4],[31.2,40.4,1.75,1.25,2.2],[40.4,48.4,1.4,.8,2]]:[[21,31.2,2.05,1.55,2.4],[31.2,40.4,1.75,1.15,2.2],[40.4,48.4,1.4,.75,2]];
 for(const x of [2.15,L-2.15]){if(!street&&!rear&&Math.abs(x-gymStair(i,L))<1)continue;buttress(x,steps);trim(x-.32,x+.32,44,2.9,.7,.84,shade(gymTrim,.8));trim(x-.2,x+.2,44.2,2.5,.84,.86,gymShade)}
 for(const x of [.35,L-.35])trim(x-.35,x+.35,base,52.5-base,-.1,.14,shade(gymTrim,.97));
 if(!street&&!rear&&gymStair(i,L)>0)gymTurret(f,gymStair(i,L));
 // Stone quoins catch the light along both arrises.
 for(const e of [0,1])for(let j=0;j<(top-base)/1.5-1;j++){const y=base+j*1.5+.2,w=j%2?.95:.55;trim(e?L-w:0,e?L:w,y,.62,-.02,.035,shade(gymTrim,j%3?1.02:.93))}
 if(street)gymPorch(K,f)
}
// The stair turret climbs the side of the tower nearest the street corner.
function gymStair(i,L){return i===1?L-2.6:-9}
function gymTurret(f,x){
 const R=2.05,n=8,P=(j,r,y)=>f.pt(x+r*Math.cos((j+.5)*2*PI/n),y,.55+r*Math.sin((j+.5)*2*PI/n));
 for(let j=0;j<n;j++){
  const c=.62+.4*Math.max(0,Math.sin((j+1)*2*PI/n+.5));
  for(let k=0;k<3;k++)quad(P(j,R,21+k*8.4),P(j+1,R,21+k*8.4),P(j+1,R,21+(k+1)*8.4),P(j,R,21+(k+1)*8.4),15,shade(gymWarm,c),.4,2.1);
  for(const [y,r,v] of [[28.6,2.2,.24],[37.4,2.2,.24],[45.4,2.24,.8],[46.2,2.4,.26]]){quad(P(j,r,y),P(j+1,r,y),P(j+1,r,y+v),P(j,r,y+v),13,shade(gymTrim,c+.06));quad(P(j,r,y+v),P(j+1,r,y+v),P(j+1,R,y+v+.14),P(j,R,y+v+.14),13,gymTrim)}
  quad(P(j,2.3,46.4),P(j+1,2.3,46.4),P(j+1,.05,47.5),P(j,.05,47.5),13,shade(gymLead,c+.2));
  if(j===1||j===3||j===2)for(const y of [25,31.5,34,40.2,43]){const q=(t,h)=>{const a=P(j,R+.03,h),b=P(j+1,R+.03,h);return a.map((v,k)=>v+(b[k]-v)*t)};quad(q(.4,y),q(.6,y),q(.6,y+1.7),q(.4,y+1.7),13,gymGlass);quad(q(.34,y+1.7),q(.66,y+1.7),q(.66,y+1.9),q(.34,y+1.9),13,gymTrim)}
 }
}
function gymPinnacle(K,x,y,z,w,v){
 const {Q,trim}=K,h=w/2,top=[x,y+v,z];trim(x-h,x+h,y,v*.36,z-h,z+h);
 const p=[[x-h*1.2,y+v*.36,z-h*1.2],[x+h*1.2,y+v*.36,z-h*1.2],[x+h*1.2,y+v*.36,z+h*1.2],[x-h*1.2,y+v*.36,z+h*1.2]];
 for(let j=0;j<4;j++)Q(p[j],p[(j+1)%4],top,top,shade(gymTrim,[.6,.8,1.05,.86][j]),13);
 for(let j=1;j<4;j++){const t=j/4,r=h*1.2*(1-t)+.06;for(const [a,b] of [[-r,r],[r,r]])trim(x+a-.05,x+a+.05,y+v*(.36+.64*t),.09,z+b-.05,z+b+.05)}
 trim(x-.09,x+.09,y+v-.05,.2,z-.09,z+.09)
}
// Main entrance: a deep arch under a pierced balcony with a canopied figure.
function gymPorch(K,f){
 const {L,Q,wall,mass,trim,opening,loop}=K,m=L/2,z=1.15,w=5.4,s=5.1,l=m-6.35,r=m+6.35,e=4*.2;
 wall(l,m-w/2-e,0,16.6,z);wall(m+w/2+e,r,0,16.6,z);
 const o=opening(m,w,0,s,9.2,z,1.5,{orders:4,edge:.2,n:20,rise:3.1});wall(m-w/2-e,m+w/2+e,9.2,16.6,z);
 for(const [x,c] of [[l,.72],[r,.86]])K.cheek(x,0,16.6,-.55,z,shade(gymWarm,c));
 // Oak doors with leaded lights, and a glazed head.
 const D=z-1.5;f.face(m,0,w,s,D+.03,13,gymOak);
 for(let i=-2;i<2;i++){const x=m+(i+.5)*w/4;f.face(x,.18,w/4-.16,2.5,D+.07,13,shade(gymOak,1.35));f.face(x,1.35,w/4-.42,1.15,D+.1,13,[.62,.48,.27]);for(let j=0;j<4;j++){f.face(x-.36+j*.24,1.35,.035,1.15,D+.12,13,gymOak);f.face(x,1.5+j*.28,w/4-.42,.03,D+.12,13,gymOak)}for(let j=0;j<3;j++)f.face(x+(j-1)*.3,.3,.2,.85,D+.1,13,shade(gymOak,.8));f.block(x+(i%2?.42:-.42),1,.05,.4,D+.07,.1,[.72,.55,.26])}
 f.block(m,2.85,w,.3,D,.22,gymTrim);for(let i=0;i<20;i++){const a=o.P(i,0,D+.05),b=o.P(i+1,0,D+.05);Q(a,b,[m,s-.6,D+.05],[m,s-.6,D+.05],shade(gymGlass,1.1+.3*(i%2)),13)}f.face(m,3.15,w,s-3.1,D+.05,13,shade(gymGlass,1.3));
 for(let i=1;i<6;i++){const x=m-w/2+i*w/6,t=(x-m)/(w/2);f.block(x,3.15,.13,s-3.15+3*Math.sqrt(1-t*t),D+.05,.15,gymTrim)}for(const y of [4.3,5.5,6.7])f.block(m,y,w*Math.sqrt(1-(Math.max(0,y-s)/3.15)**2)-.1,.1,D+.05,.13,gymTrim);
 // Lanterns beside the arch.
 for(const k of [-1,1])bronzeSconce(f,m+k*4.35,3.4,z);
 // Row of sunk panels with small windows between the arch and the balcony.
 trim(l,r,9.5,.22,z-.1,z+.16);trim(l,r,15.5,.3,z-.1,z+.24);
 for(let i=-3;i<=3;i++){if(!i)continue;const x=m+i*1.62;f.face(x,10.5,.95,3.9,z+.02,13,gymShade);f.face(x,10.65,.7,3.5,z+.04,13,gymGlass);f.block(x,10.5,.09,3.9,z,.1,gymTrim);f.block(x,12.4,.95,.1,z,.1,gymTrim);for(const e of [-1,1])f.block(x+e*.52,10.4,.12,4.1,z,.13,gymTrim);f.block(x,14.4,1.25,.2,z,.24,gymTrim);f.block(x,10.25,1.25,.18,z,.24,gymTrim)}
 // Balustrade: an open run of pointed arches with a coping.
 trim(l-.1,r+.1,16.45,.32,z-.5,z+.34);trim(l-.1,r+.1,18.25,.24,z-.2,z+.3);Q([l,16.6,-.55],[r,16.6,-.55],[r,16.6,z],[l,16.6,z],shade(gymTrim,.8),13);
 for(let x=l+.2;x<r;x+=.62){trim(x-.09,x+.09,16.75,1.5,z-.06,z+.16);if(x+.62<r){loop(x+.31,17.95,.27,.1,z+.05,8)}}
 for(const x of [l,m-3.2,m+3.2,r]){trim(x-.3,x+.3,16.6,2.2,z-.16,z+.36);gymPinnacle(K,x,18.8,z+.1,.5,1.5)}
 // Canopied niche with an athlete's figure over the arch.
 mass(m-.85,m+.85,12.4,19.4,z,z+.5);f.face(m,13.3,1.05,4.1,z+.52,13,gymShade);trim(m-.95,m+.95,12.2,.5,z,z+.95);trim(m-.95,m+.95,17.7,.35,z,z+1);
 const fig=(y,v,w,d,c=1.05)=>f.block(m,y,w,v,z+.6,d,shade(gymTrim,c));fig(12.7,.25,.8,.3,.9);for(const k of [-1,1])f.block(m+k*.14,12.95,.2,1.3,z+.62,.2,gymTrim);fig(14.2,1,.56,.26);for(const k of [-1,1])f.block(m+k*.36,14.35,.14,.85,z+.62,.18,gymTrim);fig(15.25,.36,.26,.24,1.1);
 K.gablet(m,1.9,19.4,z,z+.5,1.6);gymPinnacle(K,m,20.6,z+.3,.45,2.4);for(const k of [-1,1])gymPinnacle(K,m+k*.8,19.2,z+.45,.34,1.5)
}
// Gabled entrance pavilions on either side of the tower.
function gymGable(f,h){
 const K=gymKit(f),{L,Q,wall,trim,buttress,opening,glaze,mass}=K,m=L/2,eave=26.2,apex=30.1,w=3.5,top=22,e=.51,G=K.street(m);
 for(const k of [-1,1])wall(k<0?0:m+w/2+e,k<0?m-w/2-e:L,-3,h,0);
 wall(m-w/2-e,m+w/2+e,G+8,G+12.4,0);
 opening(m,w,G+12.4,top,h+2.2,0,1.05);glaze(m,w,G+12.6,top,-1.05,{lights:3,transoms:[G/2+15.8,G/3+19]});Q([m-w/2,G+12.4,0],[m+w/2,G+12.4,0],[m+w/2,G+13.1,-1.05],[m-w/2,G+13.1,-1.05],gymTrim,13);
 // Raised gable with coping, returned as a roof over the wing.
 const l=.02,r=L-.02;for(const [a,b] of [[l,m-w/2-e],[m+w/2+e,r]])wall(a,b,h,eave,0);wall(m-w/2-e,m+w/2+e,h+2.2,eave+.001,0);
 Q([l,eave,0],[m,eave,0],[m,apex,0],[l,eave+.02,0]);Q([m,eave,0],[r,eave,0],[r,eave+.02,0],[m,apex,0]);
 for(const [x,c] of [[l,.72],[r,.86]])K.cheek(x,h,eave,-13,0,shade(gymWarm,c));
 for(const [a,b] of [[l-.3,m],[r+.3,m]])for(let j=0;j<3;j++){const g=-13*j/3,q=-13*(j+1)/3;Q([a,eave+.1,g+.25],[b,apex+.25,g+.25],[b,apex+.25,q+.25],[a,eave+.1,q+.25],shade(gymLead,a<m?.95:1.1),13)}
 for(const k of [-1,1])for(let j=0;j<8;j++){const a=j/8,b=(j+1)/8,p=(t,o,z)=>[m+k*(L/2+.25)*(1-t),eave+(apex-eave)*t+o,z];Q(p(a,-.05,.3),p(b,-.05,.3),p(b,.42,.3),p(a,.42,.3),gymTrim,13);Q(p(a,.42,.3),p(b,.42,.3),p(b,.42,-.4),p(a,.42,-.4),shade(gymTrim,1.08),13)}
 Q([l,eave,-13],[r,eave,-13],[m,apex,-13],[m,apex,-13]);
 gymPinnacle(K,m,apex+.3,.05,.5,1.7);K.loop(m,26.6,.75,.16,.04,14);f.face(m,26.2,.62,.8,.03,13,gymGlass);
 for(const x of [1,L-1])buttress(x,[[-2,G+9.4,2,1.5,1.9],[G+9.4,17.4,1.7,1.1,1.8],[17.4,23.4,1.4,.7,1.6]]);
 for(const x of [2.6,L-2.6]){trim(x-.07,x+.07,9.3,14,0,.12);}
 trim(0,L,G+11.5,.26,-.05,.2);trim(0,L,G+8.7,.2,-.05,.16);trim(0,L,G-1,1.7,-.05,.2,shade(gymTrim,.8));
 // Moulded doorway and a group of small windows over it, standing on the pavement.
 const F=gymRaise(f,G),D0=gymKit(F);gymDoorway(D0,F,m)
}
// Moulded doorway and a group of small windows over it.
function gymDoorway(K,f,m){
 const {Q,wall,trim,opening}=K,dw=3.1,s=3.2;
 const o=opening(m,dw,0,s,8.2,.5,1.2,{orders:4,edge:.18,n:16,rise:1.75});for(const k of [-1,1])K.cheek(m+k*(dw/2+.72),0,8.2,0,.5,shade(gymWarm,k<0?.72:.86));trim(m-dw/2-.8,m+dw/2+.8,6.3,.24,.45,.72);wall(m-dw/2-.72,m+dw/2+.72,6.5,8.2,.5);trim(m-dw/2-.72,m+dw/2+.72,8.1,.2,0,.56);
 const D=.5-1.2;f.face(m,0,dw,s,D+.03,13,gymOak);for(let i=0;i<16;i++)Q(o.P(i,0,D+.04),o.P(i+1,0,D+.04),[m,s-.1,D+.04],[m,s-.1,D+.04],shade(gymOak,.9),13);
 for(const k of [-1,1]){f.face(m+k*dw/4,.15,dw/2-.16,s+.5,D+.06,13,shade(gymOak,1.3));for(let j=0;j<4;j++)f.face(m+k*(.35+j*.3),.4,.05,s,D+.09,13,shade(gymOak,.75));f.block(m+k*.18,1.1,.05,.4,D+.06,.1,[.72,.55,.26]);for(const y of [.8,2.6])f.block(m+k*dw/4,y,dw/2-.3,.09,D+.06,.05,[.13,.13,.12])}
 for(let i=-1;i<=1;i++){f.face(m+i*1.05,9.2,.72,1.9,.03,13,gymGlass);for(const k of [-1,1])f.block(m+i*1.05+k*.42,9.1,.12,2.1,0,.12,gymTrim)}f.block(m,11.15,3.5,.2,0,.24,gymTrim);
 for(const k of [-1,1])bronzeSconce(f,m+k*2.95,2.7,.02)
}
// The same wall frame with its floor line moved up or down.
function gymRaise(f,g){
 const pt=(x,h,z=0)=>f.pt(x,h+g,z);
 return {...f,pt,face:(x,h,...r)=>f.face(x,h+g,...r),block:(x,h,...r)=>f.block(x,h+g,...r)}
}
// Long street wings: arched gateways with timber lattice, tall sunk arches and a plain upper wall.
function gymWing(f,h){
 const K=gymKit(f),{L,Q,wall,trim,buttress,mass}=K,n=Math.round(L/6.1),w=L/n,mean=K.street(L/2);
 // The street climbs along the wing, so gates follow the pavement while the courses above stay level.
 const U=y=>mean+y*(h-mean)/h,Z=mean+5.6,gw=3.7,e=2*.14,sp=2.55;
 wall(0,L,U(13.6),h,0);
 for(let i=0;i<n;i++){
  const x=(i+.5)*w,a=i*w,b=a+w,tall=i%2===0,g0=K.street(x)+.02,f0=gymRaise(f,g0),k0=gymKit(f0);
  // Ground storey and its low segmental arch.
  wall(a,x-gw/2-e,-3,Z,0);wall(x+gw/2+e,b,-3,Z,0);const o=k0.opening(x,gw,0,sp,Z-g0,0,.8,{orders:2,edge:.14,n:12,rise:.95});
  const D=-.8;f0.face(x,0,gw,sp,D+.02,13,[.10,.075,.06]);for(let q=0;q<12;q++)k0.Q(o.P(q,0,D+.02),o.P(q+1,0,D+.02),[x,sp-.02,D+.02],[x,sp-.02,D+.02],[.10,.075,.06],13);
  // Gate of crossed oak laths, its frame and middle posts.
  for(let q=0;q<=8;q++)f0.block(x-gw/2+q*gw/8,0,q%4?.09:.17,sp+.9*Math.sqrt(Math.max(0,1-((q-4)/4)**2)),D+.03,q%4?.07:.12,shade(gymOak,q%4?1.35:1.1));
  for(let q=0;q<6;q++)f0.block(x,.1+q*.5,gw,.09,D+.05,.07,shade(gymOak,1.2));
  f0.block(x,sp-.06,gw,.16,D+.03,.13,gymOak);
  // Shaded green lamp over each gate.
  f0.block(x,4.35,.1,.12,0,.5,[.12,.14,.13]);f0.block(x,4.05,.5,.24,.3,.42,[.28,.45,.38]);f0.block(x,3.98,.3,.09,.38,.26,[1.7,1.45,1]);
  // Slit windows; every other bay sits in a tall round-headed recess.
  const s=U(13.3)-2.25,r=1.75,top=U(13.6);
  if(tall){const q=2*.16;wall(a,x-r-q,Z,top,0);wall(x+r+q,b,Z,top,0);K.opening(x,2*r,Z,s,top,0,.42,{orders:2,edge:.16,n:14});wall(x-r,x+r,Z,s,-.42,shade(gymWarm,.93));for(let j=0;j<14;j++){const p=t=>{const [u,v]=K.arc(x,r,s,t/14);return [u,v,-.42]};Q(p(j),p(j+1),[x,s,-.42],[x,s,-.42],shade(gymWarm,.9))}Q([x-r,Z,0],[x+r,Z,0],[x+r,Z+.5,-.42],[x-r,Z+.5,-.42],gymTrim,13)}
  else wall(a,b,Z,top,0);
  const g=tall?-.42:0,l=Z+1.3,v=s-l;f.block(x,l-.2,1.5,v+.6,g-.02,.05,gymShade);f.face(x,l,1.1,v,g+.05,13,gymGlass);for(let j=1;j<5;j++)f.face(x,l+j*v/5,1.1,.04,g+.06,13,[.2,.21,.2]);for(const u of [-.62,0,.62])f.block(x+u,l-.1,.14,v+.3,g,.16,gymTrim);f.block(x,s,1.4,.18,g,.18,gymTrim);f.block(x,l-.35,1.7,.2,g,.26,gymTrim);for(const u of [-.31,.31])K.loop(x+u,s-.2,.3,.09,g+.12,8);
  if(i){buttress(a,[[-3,U(6.6),1.35,.95,1.2],[U(6.6),U(12),1.1,.6,1.2]]);
   // Short pilaster strips break the upper wall.
   mass(a-.3,a+.3,U(16.4),U(20.4),0,.22);K.gablet(a,.6,U(20.4),0,.22,.6);trim(a-.42,a+.42,U(16.4)-.2,.24,0,.36)}
  trim(a+.02,b-.02,g0-.7,1.4,-.02,.14,shade(gymTrim,.78));trim(a+.02,b-.02,U(19),.1,0,.05,gymShade)
 }
 trim(0,L,Z-.1,.2,-.05,.16);trim(0,L,U(14.2),.3,-.05,.3);trim(0,L,U(14.2)+.3,.12,-.05,.16);trim(0,L,h-2.3,.2,-.05,.18);trim(0,L,h-.28,.36,-.4,.26)
}
// Remaining sides: stone bays with one traceried window each and stepped buttresses.
function gymSide(f,h,quiet){
 const K=gymKit(f),{L,Q,wall,trim,buttress,opening,glaze}=K;
 const n=L<5.2?0:Math.max(1,Math.round(L/(quiet?9.3:7.2))),w=L/Math.max(1,n);
 wall(0,L,-4,0,0);
 if(!n){wall(0,L,0,h,0);if(L>2.6)for(const y of [6,14])if(L>3.4){f.face(L/2,y,.7,3.2,.03,13,gymGlass);for(const e of [-1,1])f.block(L/2+e*.42,y-.1,.13,3.4,0,.12,gymTrim);f.block(L/2,y+3.2,1.2,.2,0,.2,gymTrim)}}
 for(let i=0;i<n;i++){
  const x=(i+.5)*w,a=i*w,b=a+w,g=2.5,e=2*.17,s=17;
  wall(a,x-g/2-e,0,h,0);wall(x+g/2+e,b,0,h,0);wall(x-g/2-e,x+g/2+e,0,8.6,0);
  opening(x,g,8.6,s,h,0,.6,{orders:2,n:12});glaze(x,g,8.8,s,-.6,{lights:2,small:true,transoms:[12.6],n:12});Q([x-g/2,8.6,0],[x+g/2,8.6,0],[x+g/2,9.1,-.6],[x-g/2,9.1,-.6],gymTrim,13);
  const f0=gymRaise(f,clamp(K.street(x),-3,3.2));f0.face(x,2,2,3,.03,13,gymGlass);for(const u of [-1.05,-.35,.35,1.05])f0.block(x+u,1.9,.13,3.2,0,.14,gymTrim);f0.block(x,5,2.5,.2,0,.24,gymTrim);f0.block(x,1.75,2.5,.18,0,.26,gymTrim);f0.block(x,3.7,2,.09,0,.1,gymTrim);
  if(i)buttress(a,[[-2,8,1.3,1.05,1.3],[8,16.4,1.1,.7,1.3],[16.4,20.6,.9,.4,1]])
 }
 trim(0,L,8.2,.24,-.05,.2);trim(0,L,h-2.2,.2,-.05,.18);trim(0,L,h-.28,.36,-.4,.26)
}
function gymBuilding(o){
 const p=o.p,[x,z]=center(p),h=o.h,tower=h>50,y=ground(x,z);group(x,z);
 const reverse=p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0;
 p.forEach((a,i)=>{
  let b=p[(i+1)%p.length];if(reverse)[a,b]=[b,a];if(dist(a,b)<.025)return;
  // Walls start from the pavement of their own side: the street climbs nearly 7 m along the front.
  const f=landmarkFace(a,b,y);
  if(tower)return gymTowerFace(f,h,i);
  if(i===2||i===10)gymWing(f,h);else if(i===4||i===8)gymGable(f,h);
  else if(i===6){const K=gymKit(f);for(const [l,r] of [[0,5.2],[f.len-5.2,f.len]]){K.wall(l,r,-1,h,0);const m=(l+r)/2;f.face(m,8.8,1,9.5,.03,13,gymGlass);for(const u of [-.58,0,.58])f.block(m+u,8.7,.13,9.8,0,.16,gymTrim);for(const v of [11.8,15])f.block(m,v,1.1,.1,0,.14,gymTrim);f.block(m,18.3,1.6,.22,0,.26,gymTrim);f.block(m,8.5,1.6,.2,0,.28,gymTrim);K.trim(l,r,h-.28,.36,-.4,.26);K.trim(l,r,7,.24,-.05,.2)}}
  else gymSide(f,h,i>10);
  if(i===2||i===10)for(let j=0;j<4;j++){const L=f.len,cx=(j+.5)*L/4;f.block(cx,h+.03,L/4-3,.77,-44,37,ash);for(let k=0;k<8;k++)f.block(cx,h+.78,L/4-3.5,.12,-43.4+k*4.53,4.16,gymLead)}
 });
 roof([p],y+h-(tower?.9:0),13,o.color||charcoal);
 if(tower){
  // Masts and a plant room on the tower roof.
for(const [u,d,v] of [[-4,1,6.5],[-3.2,1.4,8],[2.5,-4,4],[5,6,3.4],[-6,-7,3.6]])cube(x+u,y+h-.9,z+d,.07,.07,v,13,[.5,.52,.54]);
  cube(x,y+h-.9,z,9,7,1.6,13,gymShade,Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]))
 }
 return true
}
// Ray Tompkins House: three storeys of the same stone under a red tile roof with dormers.
function gymHouse(o){
 const p=o.p,[x,z]=center(p),y=ground(x,z),eave=11.4,tile=[.56,.285,.205],reverse=p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0;group(x,z);
 p.forEach((a,i)=>{
  let b=p[(i+1)%p.length];if(reverse)[a,b]=[b,a];const L=dist(a,b);if(L<.05)return;
  const f=landmarkFace(a,b,y),K=gymKit(f),{wall,trim}=K,g0=clamp(K.street(L/2),-2,2.4);
  wall(0,L,-4,eave,0);trim(0,L,g0-1,1.6,-.05,.14,shade(gymTrim,.8));trim(0,L,eave-.3,.4,-.05,.34);trim(0,L,g0+3.95,.2,-.05,.16);
  if(L<3.4)return;const n=Math.max(1,Math.round(L/4.1)),w=L/n;
  for(let j=0;j<n;j++){const m=(j+.5)*w,F=gymRaise(f,g0);
   if(L>13&&j%3===1){
    // Arched doorway or passage arch with an oak door.
    const k=gymKit(F),q=F.block;k.Q([m-1.05,0,.03],[m+1.05,0,.03],[m+1.05,2.1,.03],[m-1.05,2.1,.03],gymOak,13);for(let t=0;t<10;t++){const A=(t,r,e)=>{const [u,v]=k.arc(m,r,2.1,t/10,r*.85);return [u,v,e]};k.Q(A(t,1.05,.03),A(t+1,1.05,.03),[m,2.1,.03],[m,2.1,.03],shade(gymOak,.8),13);k.Q(A(t,1.05,.16),A(t+1,1.05,.16),A(t+1,1.38,.16),A(t,1.38,.16),gymTrim,13)}for(const e of [-1,1])q(m+e*1.21,0,.33,2.1,0,.16,gymTrim);q(m,0,.07,2.8,.03,.05,shade(gymOak,.6))
   }else gymCasement(F,m,1.15,1.75,3);
   for(const v of [4.75,8.1])gymCasement(f,m,v+(g0>1?.5:0),1.85,j%2?2:3)
  }
 });
 // One long gabled roof follows the street, with gables over the two bays that step forward.
 const A=p[1],B=p[2],l=dist(A,B),u=[(B[0]-A[0])/l,(B[1]-A[1])/l],n=[p[0][0]-A[0],p[0][1]-A[1]],d=Math.hypot(...n);n[0]/=d;n[1]/=d;
 const V=(i,j,h)=>[A[0]+u[0]*i+n[0]*j,y+h,A[1]+u[1]*i+n[1]*j],top=eave+5.3,c=shade(tile,1.05);
 roof([p],y+eave,13,shade(gymLead,.7));
 const slope=(i0,i1,j0,h0,j1,h1,col)=>{const k=Math.ceil((i1-i0)/3);for(let q=0;q<k;q++){const a=i0+(i1-i0)*q/k,b=i0+(i1-i0)*(q+1)/k;quad(V(a,j0,h0),V(b,j0,h0),V(b,j1,h1),V(a,j1,h1),13,shade(col,.94+.1*(q%2)))}
  for(let q=1;q<9;q++){const t=q/9,s=(j0+(j1-j0)*t),r=h0+(h1-h0)*t+.03;quad(V(i0,s,r),V(i1,s,r),V(i1,s+(j1>j0?.09:-.09),r+.05),V(i0,s+(j1>j0?.09:-.09),r+.05),13,shade(col,.68))}};
 slope(-.2,l+.2,-.4,eave+.05,d/2,top,shade(c,.86));slope(-.2,l+.2,d+.4,eave+.05,d/2,top,c);
 for(const i of [0,l]){quad(V(i,0,eave),V(i,d,eave),V(i,d/2,top-.1),V(i,d/2,top-.1),15,shade(gymWarm,.86),d/4,1.3)}
 for(let i=5;i<l-3;i+=6.5)for(const s of [0,1]){const j=s?d-2.2:2.2,o=s?1:-1,F=(a,b,h)=>V(i+a,j+o*b,h),h=eave+1.4;
  quad(F(-.85,.5,h),F(.85,.5,h),F(.85,.5,h+1.4),F(-.85,.5,h+1.4),13,gymTrim);quad(F(-.62,.53,h+.12),F(.62,.53,h+.12),F(.62,.53,h+1.24),F(-.62,.53,h+1.24),13,gymGlass);quad(F(-.95,.6,h+1.36),F(.95,.6,h+1.36),F(0,.6,h+2.2),F(0,.6,h+2.2),13,gymTrim);
  for(const k of [-1,1]){quad(F(k*1,.65,h+1.32),F(0,.65,h+2.25),F(0,-2.2,h+2.25),F(k*1,-1.2,h+1.32),13,shade(tile,k>0?1.1:.84));quad(F(k*.85,.5,h),F(k*.85,.5,h+1.4),F(k*.85,-1.4,h+1.4),F(k*.85,-1,h),13,shade(gymTrim,.7))}}
 for(const i of [3,l*.36,l*.68,l-3]){const q=V(i,d/2+1.4,0);cube(q[0],y+eave+3,q[2],1.5,1,5,13,shade(gymTrim,.92),Math.atan2(u[1],u[0]));for(const e of [-.4,.4]){const w=V(i+e,d/2+1.4,0);cube(w[0],y+eave+8,w[2],.34,.34,.55,13,[.62,.32,.2])}}
 return true
}
// A group of leaded lights in a stone frame.
function gymCasement(f,x,y,v,n){
 const w=n*.56;f.face(x,y,w,v,.03,13,gymGlass);for(let i=0;i<=n;i++)f.block(x-w/2+i*.56,y-.06,.1,v+.12,0,.12,gymTrim);
 f.block(x,y+v,w+.3,.16,0,.2,gymTrim);f.block(x,y-.16,w+.34,.16,0,.24,gymTrim);f.block(x,y+v*.62,w,.08,0,.1,gymTrim);for(let i=1;i<6;i++)f.face(x,y+i*v/6,w,.025,.04,13,[.2,.21,.2])
}
