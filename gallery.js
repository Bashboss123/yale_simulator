// The Yale University Art Gallery, drawn from photographs.
//  Building histories and photographs: sah-archipedia.org/node/83397
//  Chapel Street corner and High Street bridge: buildingsofnewengland.com/tag/skybridge/
// Swartwout Hall (Egerton Swartwout, 1928): five great arches, a corner block with
// arcades and a rear tower. Louis Kahn's building (1953): a blank brick wall with a
// stone course at every floor on Chapel Street, and glass between concrete piers on
// York Street and behind. Outlines come from the campus map. Heights are measured
// against people in the photographs. The backs that no photograph shows are estimates.
//
// d runs along Chapel Street from the High Street corner to York Street, u runs in.
const galParts={
 kahn:[[62.4,-1.3],[62.2,4.9],[48,4.4],[47.6,18],[62.1,18.4],[61.9,24.5],[79.3,25],[83.7,25.2],[95.8,25.4],[96.8,-.2]],
 dock:[[79.3,25],[78.7,39],[83.2,39.1],[83.7,25.2]],
 swart:[[48,4.4],[48.2,0],[0,0],[-2.5,26.5],[24.3,27.1],[24.5,22.8],[47.4,23.5],[47.6,18]]
};
const galHeights={kahn:16.2,dock:4.6,swart:16.5};
// The sunken court along York Street, and the raised way in from Chapel Street.
const galCourt=[97,-.35,103.2,25.6],galWay={foot:53.4,top:57,u:2.05,w:4.4,n:8,rise:1.3},galDoor={d:14.4,w:3.2,foot:-2.5,top:-.95,n:5,rise:.95};
let galPlan=null;
// The map draws one outline of even height around all of it.
function splitGallery(o){
 if(o?.name!=='Yale University Art Gallery'||o.p.length!==18)return [];
 const k=o.p.findIndex((a,i)=>Math.abs(dist(a,o.p[(i+1)%18])-48.2)<.4),A=o.p[(k+1)%18],B=o.p[k],l=dist(A,B),c=(B[0]-A[0])/l,s=(B[1]-A[1])/l;
 // Seen from Chapel Street the plan runs from right to left, so u turns the other way.
 const m=center(o.p),t=(m[1]-A[1])*c-(m[0]-A[0])*s<0?-1:1;
 galPlan={a:Math.atan2(s,c),th:Math.atan2(s,c),t,at:(d,u)=>[A[0]+d*c-u*s*t,A[1]+d*s+u*c*t],local:([x,z])=>[(x-A[0])*c+(z-A[1])*s,((z-A[1])*c-(x-A[0])*s)*t]};
 const P=q=>galParts[q].map(v=>galPlan.at(...v)),make=q=>({...o,mapRecord:0,yuag:q,h:galHeights[q],holes:[],color:null,p:P(q)});
 o.drawn=o.p;const rest=[make('dock'),make('swart')];o.p=P('kahn');o.yuag='kahn';o.h=galHeights.kahn;return rest
}
function galLevel(){return galPlan.Y??=ground(...galPlan.at(40,-.6))+.12}
// Both flights belong to the ground, so people can walk up them.
function planGallerySteps(add){
 if(!galPlan||!buildings.some(b=>b.yuag))return;
 const {at}=galPlan;galPlan.Y=undefined;
 for(const [q,a,b,land] of [[galWay,[galWay.foot,galWay.u],[galWay.top,galWay.u],5.2],[galDoor,[galDoor.d,galDoor.foot],[galDoor.d,galDoor.top],1]]){
  const foot=at(...a),low=bareGround(...foot),f=add('Art Gallery steps',foot,at(...b),q.w,q.n,low,q.rise,false,true);
  f.tight=.4;f.side=.05;f.landing=land;f.built=true;q.floor=low+q.rise;q.low=low
 }
}
function planGalleryWalls(){
 if(!galPlan||!buildings.some(b=>b.yuag))return;
 const wall=(d0,u0,d1,u1,h,t=.2)=>courtSolid(galPlan,(d0+d1)/2,(u0+u1)/2,Math.abs(d1-d0)/2+t,Math.abs(u1-u0)/2+t,h),[a,b,c,e]=galCourt;
 wall(a,b,c,b,1.3);wall(c,b,c,e,1.3);wall(a,e,c,e,1.3);
 wall(galWay.foot-1.2,-.4,62.3,-.4,2.1,.18);
 for(const s of [-1,1])wall(galDoor.d+s*(galDoor.w/2+.2),galDoor.foot+.3,galDoor.d+s*(galDoor.w/2+.2),0,1.2,.18);
 for(const d of [22.6,28.2,33.8,39.4,45])wall(d-1.6,-3.6,d+1.6,-3.6,.5,.22)
}
const galStone=[107,[1.33,1.21,1.06],3.4],galTrim=[.84,.755,.64],galPale=[.91,.835,.72],galCarve=[.62,.545,.45];
const galBrick=[108,[.98,.88,.80],1.75],galLime=[.76,.735,.68],galFrame=[.062,.066,.07],galPier=[.74,.725,.69];
function galleryBuild(o){
 const q=o.yuag;if(!q||!galPlan)return false;
 const Y=galLevel(),S={wall:q==='swart'?galStone:galBrick,trim:q==='swart'?galTrim:galLime,sash:3,reveal:q==='swart'?shade(galTrim,.8):galFrame,plan:{Y,a:galPlan.a,at:galPlan.at,local:galPlan.local}};
 const K=hallKit(o,0,S);
 if(q==='swart')swartwoutHall(o,K);else if(q==='kahn')kahnGallery(o,K);else galleryDock(o,K);
 return true
}
function swartwoutHall(o,K){
 const {wall,sub,B,frame}=K,low=-1.6,eave=14.2,top=16.5,high=23.7,dark=[.07,.075,.085],M=galStone;
 // A row of small arches on brackets under a cornice.
 const corbels=(f,x0,x1,h,{gap=.86,v=.8,out=.3}={})=>{
  const n=Math.max(1,Math.round((x1-x0)/gap)),w=(x1-x0)/n;btSteps=3;
  for(let i=0;i<n;i++){const x=x0+(i+.5)*w;f.ring(x,w*.62,h+v*.3,.5,w*.19,0,out,galTrim);f.over(x-w/2,x+w/2,x,w*.62+w*.36,h+v*.3,.5,h+v*.3,h+v,out-.02,13,galTrim)}
  for(let i=0;i<=n;i++)f.box(x0+i*w,h-.28,w*.32,v*.6,0,out*.9,shade(galTrim,.9));
  f.box((x0+x1)/2,h+v,x1-x0+.1,.2,0,out+.16,galPale);btSteps=8
 };
 // Big round arch, set back in two steps, with a stone screen of narrow lights.
 const great=(f,x,w,h,v,n)=>{
  const sp=h+v-w/2,g=sub(f,x,-.78,w),gap=w/n;btSteps=8;
  f.ring(x,w+.62,sp,.5,.26,0,.17,galPale);
  f.ring(x,w,sp,.5,.31,-.34,.07,galTrim,shade(galTrim,.93),h);
  f.ring(x,w-.36,sp,.5,.18,-.78,-.33,shade(galTrim,.95),undefined,h);
  const lights=Array.from({length:n},(_,i)=>({x:gap*(i+.5),h:h+.42,w:gap*.72,v:(n===3&&i===1?4.45:3.75)*(v/6.3),k:.5,rows:6,cols:2,ring:.09,proud:.05,back:.14,sill:0}));
  btSteps=5;wall(g,0,w,h,h+v,lights,[13,galTrim]);
  const eyes=n===3?[[.33,.79],[.67,.79]]:[[.5,.82]];
  for(const [a,b] of eyes){const r=n===3?.33:.46,X=w*a,H=h+v*b;g.disc(X,H,r,.02,13,dark);g.hoop(X,H,r,.09,0,.08,galTrim);for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])g.box(X+i*r*.82,H+j*r*.82-.07,.14,.14,0,.06,galTrim)}
  for(let i=1;i<n;i++){g.box(gap*i,h+.42,.17,sp-h-.4,.02,.13,galPale);g.box(gap*i,sp-.12,.32,.2,.0,.2,galTrim)}
  // Sloping sill down to the face of the wall.
  quad(f.pt(x-w/2,h-.1,.1),f.pt(x+w/2,h-.1,.1),f.pt(x+w/2,h+.42,-.78),f.pt(x-w/2,h+.42,-.78),13,shade(galPale,f.light*.98));btSteps=8
 };
 const hole=(x,w,h,v)=>({x,w,h,v,k:.5,open:true,back:.02,ring:.01,proud:-.02});
 // Stone base with a bench and low windows to the floor below.
 const plinth=(f,x0,x1,slots)=>{
  const m=(x0+x1)/2,w=x1-x0;f.rect(x0,x1,low,1.42,.34,M[0],shade(M[1],.93),M[2]);f.box(m,1.4,w+.06,.17,0,.42,galPale);f.box(m,.1,w+.1,.16,.3,.34,galPale);f.box(m,low,w+.1,.1-low,.3,.24,shade(galTrim,.86));
  for(const x of slots){f.rect(x-.52,x+.52,.5,1.12,.355,13,dark);f.box(x,.42,1.2,.08,.34,.06,galPale);f.box(x,1.12,1.2,.08,.34,.06,galPale);f.box(x,.5,.07,.62,.35,.03,galTrim)}
 };
 const cornice=(f,x0,x1)=>{corbels(f,x0,x1,eave-.95,{gap:.9,v:.62,out:.26});f.box((x0+x1)/2,eave-.12,x1-x0+.2,.34,0,.62,galPale);f.box((x0+x1)/2,eave-.34,x1-x0+.1,.22,0,.5,galCarve)};
 const parapet=(f,x0,x1,h0,h1,z=-.12)=>{f.rect(x0,x1,h0,h1-.2,z,M[0],shade(M[1],.96),M[2]);f.box((x0+x1)/2,h1-.22,x1-x0+.1,.24,z-.5,.62,galPale)};
 // Chapel Street: the long block of five arches.
 {
  const f=frame([17,0],[48.2,0],[30,-9]),L=f.len,X=d=>d-17,xs=[23.1,28.45,33.8,39.15,44.5].map(X);
  wall(f,0,L,low,eave,xs.map(x=>hole(x,3.7,1.8,6.3)));for(const x of xs)great(f,x,3.7,1.8,6.3,3);
  plinth(f,0,L,xs.flatMap(x=>[x-1.3,x+1.3]));
  f.box(1.65,6.05,3.3,.34,0,.13,galCarve);f.box(1.65,6.39,3.3,.12,0,.2,galPale);
  // Carved tablets and a shield.
  for(const x of xs){f.box(x,10.45,2.5,.82,0,.05,galPale);f.rect(x-1.14,x+1.14,10.54,11.18,.055,13,galCarve);for(let i=0;i<9;i++)f.box(x-1.0+i*.25,10.62,.1,.46,.05,.03,galTrim)}
  f.disc(2.1,10.9,.72,.06,13,galTrim);f.hoop(2.1,10.9,.72,.16,0,.14,galPale);f.box(2.1,10.5,.5,.8,.06,.08,galPale);
  cornice(f,0,L);parapet(f,0,L,eave,top)
 }
 // The corner block.
 const front=frame([0,0],[17,0],[8,-9]),street=frame([0,0],[-1.65,17.6],[-12,8]),west=frame([17,0],[17,17.6],[40,8]),north=frame([-1.65,17.6],[17,17.6],[8,40]);
 {
  const f=front,six=Array.from({length:6},(_,i)=>({x:4.4+i*1.72,h:17.5,w:.95,v:2.7,k:.5,rows:4,ring:.16,sill:0}));
  wall(f,0,17,low,21.7,[hole(3.75,3.6,1.8,6.3),hole(9.3,3.6,1.8,6.3),{x:14.4,h:.6,w:1.9,v:4.7,k:.5,open:true,back:.7,ring:.36,trim:galPale},{x:14.4,h:10.1,w:2.5,v:4.3,k:.5,n:2,rows:5,ring:.3,back:.4,mull:.18,sill:0},...six]);
  great(f,3.75,3.6,1.8,6.3,2);great(f,9.3,3.6,1.8,6.3,2);plinth(f,0,12.2,[2.5,4.9,8.1,10.5]);f.box(16.7,low,.6,3.1,0,.42,galPale);
  {const g=sub(f,14.4,-.68,1.9);K.door(g,.95,galDoor.floor?galDoor.floor-galPlan.Y:.6,{w:1.86,v:4.55,k:.5,leaf:[.27,.17,.11],fan:[.34,.255,.185],z:.03});g.rect(-.3,2.2,.2,5.6,-.02,13,dark)}
  // Balcony in front of the tall window.
  f.box(14.4,9.35,3.3,.2,0,.95,galPale);f.box(14.4,10.2,3.3,.14,.72,.23,galPale);for(let i=0;i<9;i++)f.box(13+i*.35,9.55,.12,.66,.78,.12,galTrim);for(const x of [12.95,15.85]){f.box(x,8.75,.3,.62,0,.7,galTrim);f.box(x,9.55,.12,.66,0,.8,galTrim)}
  f.disc(14.4,13.35,.36,-.36,13,dark);f.hoop(14.4,13.35,.36,.1,-.4,-.3,galTrim);
  f.box(8.7,17.2,10.6,.2,0,.16,galPale);for(let i=0;i<7;i++)f.box(3.54+i*1.72,17.4,.24,1.95,0,.14,galPale);
  for(const [x0,x1] of [[0,1.35],[6.0,7.05],[11.6,13.05]]){f.box((x0+x1)/2,5.95,x1-x0,.44,0,.13,galCarve);f.box((x0+x1)/2,6.39,x1-x0,.12,0,.2,galPale)}
 }
 {
  const f=street,L=f.len;
  wall(f,0,L,low,21.7,[hole(3.5,3.6,1.8,6.3),...[2.15,3.75].map(x=>({x,h:16.1,w:1.15,v:3.5,k:.5,rows:5,ring:.2,back:.35,sill:0})),...[8.1,11,13.9].map(x=>({x,h:15.7,w:2.0,v:4.2,k:.5,n:1,cols:3,rows:5,ring:.32,back:.55,sill:0})),{x:8.4,h:8.7,w:.42,v:1.7,rows:3,head:.12},{x:15.9,h:10.4,w:.42,v:1.7,rows:3,head:.12}]);
  great(f,3.5,3.6,1.8,6.3,2);plinth(f,0,9.2,[2.3,4.7,7.4]);
  f.box(11,15.45,9.6,.24,0,.24,galPale);f.box(2.95,15.86,3.6,.22,0,.18,galPale);
  for(const x of [6.9,9.4,9.7,12.3,12.6,15.1]){f.box(x,15.7,.22,2.9,.02,.2,galPale);f.box(x,18.6,.36,.24,0,.28,galTrim)}
  for(const [x0,x1] of [[0,1.1],[5.9,7]]){f.box((x0+x1)/2,5.95,x1-x0,.44,0,.13,galCarve);f.box((x0+x1)/2,6.39,x1-x0,.12,0,.2,galPale)}
  // The covered gallery that hangs over the sidewalk on carved brackets.
  const m=12,w=4.9,z=1.2,g=sub(f,m,z,w),ends=[frame(f.at(m-w/2,0),f.at(m-w/2,z),f.at(m-9,.5)),frame(f.at(m+w/2,0),f.at(m+w/2,z),f.at(m+9,.5))];
  btSteps=5;wall(g,0,w,5.7,9.7,Array.from({length:5},(_,i)=>({x:.6+i*.925,h:6.75,w:.66,v:2.15,k:.5,rows:4,ring:.08,back:.2,sill:0})));for(const e of ends)wall(e,0,z,5.7,9.7,[{x:z/2,h:6.75,w:.62,v:2.15,k:.5,rows:4,ring:.08,back:.12,sill:0}]);
  for(let i=0;i<6;i++){const x=.14+i*.925;g.box(x,6.7,.13,1.75,.0,.15,galPale);g.box(x,8.42,.24,.16,0,.2,galTrim)}
  g.box(w/2,6.45,w+.2,.26,-z,z+.18,galPale);g.box(w/2,5.6,w+.1,.2,-z,z+.1,galPale);g.box(w/2,9.6,w+.3,.24,-z,z+.3,galPale);g.box(w/2,9.36,w+.1,.24,-z,z+.12,galCarve);
  quad(g.pt(-.1,9.84,.28),g.pt(w+.1,9.84,.28),g.pt(w+.1,10.7,-z),g.pt(-.1,10.7,-z),13,shade(hallLead,1.05));
  for(let i=0;i<5;i++){const x=m-w/2+.32+i*1.065;for(let j=0;j<4;j++)f.box(x,3.8+j*.47,.34,.48,0,.22+j*.3,j%2?galTrim:shade(galTrim,.92))}
  btSteps=8
 }
 wall(west,0,17.6,top-1,21.7,[4,8.8,13.6].map(x=>({x,h:17.5,w:1,v:2.7,k:.5,rows:4,ring:.16})));
 wall(north,0,north.len,top-1,21.7,[]);
 for(const f of [front,street,west,north]){corbels(f,.1,f.len-.1,21);f.box(f.len/2,21.98,f.len+.5,.22,0,.42,galPale);parapet(f,0,f.len,22.1,high)}
 roof2([[0,0],[17,0],[17,17.6],[-1.65,17.6]].map(p=>galPlan.at(...p)),galPlan.Y+22.6);
 // A low glazed roof behind the parapet.
 K.roof(1.5,15.5,8.8,[[0,24.5],[6.6,22.7]],{ends:5,M:[13,[.47,.50,.51],4]});
 // The rear tower stands over the end of the bridge.
 {
  const [a,b,c,e]=[-2.1,5.4,17.6,26.3],faces=[frame([a,c],[b,c],[2,0]),frame([a,c],[a,e],[-20,22]),frame([b,c],[b,e],[30,22]),frame([a,e],[b,e],[2,50])];
  for(const [i,f] of faces.entries()){
   const L=f.len,base=i?14.5:21.5,pair=i===1||i===2?[2.9,5.8]:[2.45,5.05];
   wall(f,0,L,i===1||i===3?low:base,24.1,pair.map(x=>({x,h:17.6,w:1.2,v:5.4,k:.5,rows:7,cols:2,ring:.24,back:.4,sill:0})));
   for(const x of [.35,L-.35]){f.box(x,i===1||i===3?low:base,.7,24.1-(i===1||i===3?low:base),0,.2,M[1],107);f.box(x,16.9,.86,.24,0,.3,galPale)}
   f.box(L/2,17.25,L,.2,0,.14,galPale);corbels(f,.1,L-.1,23.75,{gap:.7,v:.55,out:.24});f.box(L/2,24.4,L+.6,.24,0,.48,galPale);
   f.rect(0,L,24.6,26.3,.02,M[0],M[1],M[2]);for(const x of [L*.27,L*.73]){f.disc(x,25.4,.42,.05,13,galTrim);f.hoop(x,25.4,.42,.1,0,.1,galPale)}
   f.box(L/2,26.25,L+.7,.26,-.4,.78,galPale);f.box(L/2,26.5,L+.3,.16,-.4,.55,galTrim)
  }
  roof2([[a,c],[b,c],[b,e],[a,e]].map(p=>galPlan.at(...p)),galPlan.Y+26.35)
 }
 // The back, in red brick.
 const red=[108,[.80,.47,.36],2.6],back=(p,q,to,h,xs)=>{const f=frame(p,q,to);wall(f,0,f.len,low,h,xs.flatMap(x=>[2.4,8.6].map(y=>({x,h:y,w:1.5,v:2.6,rows:5,cols:3,head:.22}))),red);f.box(f.len/2,h-.2,f.len+.1,.3,-.4,.5,galPale)};
 back([5.4,26.7],[24.3,27.1],[14,60],top,[4,9.4,14.8]);back([24.3,27.1],[24.5,22.8],[60,25],top,[]);back([24.5,22.8],[47.4,23.5],[36,60],top,[4,9.5,15,20]);back([47.4,23.5],[47.6,18],[80,20],top,[]);
 {const f=frame([48.2,0],[48,4.4],[80,2]);wall(f,0,f.len,low,eave,[]);cornice(f,0,f.len);parapet(f,0,f.len,eave,top)}
 roof2([[17,0],[48.2,0],[47.4,23.5],[24.5,22.8],[24.3,27.1],[5.4,26.7],[5.4,17.6],[17,17.6]].map(p=>galPlan.at(...p)),galPlan.Y+15.4);
 // The galleries that Ennead added on the roof: folded zinc over a band of glass.
 {
  const [a,b,c,e]=[21.5,46.6,7.5,21.5],zinc=[.30,.325,.345];
  for(const f of [frame([a,c],[b,c],[30,-20]),frame([b,c],[b,e],[90,14]),frame([a,e],[b,e],[30,60]),frame([a,c],[a,e],[-20,14])]){
   f.rect(0,f.len,15.3,19.5,0,13,zinc,4);const n=Math.round(f.len/.62);for(let i=0;i<=n;i++)f.box(i*f.len/n,15.4,.05,4.1,0,.06,shade(zinc,1.3));f.box(f.len/2,19.4,f.len+.2,.16,-.2,.3,shade(zinc,1.4))
  }
  roof2([[a,c],[b,c],[b,e],[a,e]].map(p=>galPlan.at(...p)),galPlan.Y+19.5);
  for(let i=0;i<5;i++)B(25+i*4.6,14.5,19.5,2.6,8,.5,[.42,.47,.49])
 }
 galleryForecourt(K)
}
// Flagstones between the building and the sidewalk, with stone benches.
function galleryForecourt(K){
 const Y=galPlan.Y,P=(d,u)=>{const q=galPlan.at(d,u);return point(q,bareGround(...q)+.05)};
 const lay=(d0,u0,d1,u1)=>{const n=Math.ceil((d1-d0)/1.2),m=Math.ceil((u1-u0)/1.2);for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=d0+(d1-d0)*i/n,b=d0+(d1-d0)*(i+1)/n,c=u0+(u1-u0)*j/m,e=u0+(u1-u0)*(j+1)/m;if([[galWay.foot-.1,-.3,62.4,4.3],[galDoor.d-1.6,galDoor.foot-.1,galDoor.d+1.6,0]].some(([p,q,r,s])=>a>p-.6&&b<r+.6&&c>q-.6&&e<s+.6))continue;
  // Slabs of slightly different gray, laid in a running pattern.
  quad(P(a,c),P(b,c),P(b,e),P(a,e),13,shade([.545,.54,.525],.9+.035*((Math.round(a*3.1)*5+j*7)%5)))
 }};
 // The paving meets the city sidewalk, which runs at a slight angle to the building.
 const curb=[[0,-7],[24,-6.2],[47,-5.6],[56,-5.9],[62.4,-5.3],[82,-4.9],[97,-4.4]],edge=d=>{for(let i=1;i<curb.length;i++)if(d<=curb[i][0]+.01){const [a,p]=curb[i-1],[b,q]=curb[i];return p+(q-p)*(d-a)/(b-a)}return -4.4};
 for(let d=0;d<96.9;d+=1.94)lay(d,edge(d+.97),d+1.94,d<52?0:d<61?-.6:-.15);
 lay(48.2,0,53.6,4.6);lay(53.2,-.6,53.6,4.6);lay(-1.9,-6.6,0,-.1);lay(-1.9,-.1,-.4,14);lay(97,-4.4,108.8,-.6);lay(103.4,-.6,108.8,25.6);
 for(const d of [22.6,28.2,33.8,39.4,45]){const y=ground(...galPlan.at(d,-3.6))-Y;for(const s of [-1.1,1.1])K.B(d+s,-3.6,y,.36,.4,.36,galTrim);K.B(d,-3.6,y+.36,3.2,.5,.13,galPale)}
 // The landings, level with the top step. The ground under them stays as it is.
 for(const [q,d0,u0,d1,u1] of [[galWay,galWay.top-.02,-.3,62.4,5.1],[galDoor,galDoor.d-1.6,galDoor.top-.02,galDoor.d+1.6,.1]]){const h=q.floor-Y;quad(K.P(d0,u0,h),K.P(d1,u0,h),K.P(d1,u1,h),K.P(d0,u1,h),13,[.58,.57,.55])}
 // Steps and cheek walls at the old front door.
 const q=galDoor,l=q.low-Y,h=q.floor-Y;
 for(const s of [-1,1]){const d=q.d+s*(q.w/2+.2);K.B(d,(q.top-.05)/2,l-.4,.34,-q.top,h-l+.75,galPale);K.B(d,(q.foot+q.top)/2+.12,l-.4,.34,1.5,(h-l)*.6+.65,galPale)}
 // Concrete parapet and rail beside the way in to the Kahn building.
 const w=galWay,a=w.foot-1.2,b=62.3,fl=w.floor-Y,lo=w.low-Y,grey=[.58,.575,.555];
 K.B((w.top+b)/2,-.4,lo-.5,b-w.top,.3,fl-lo+.95,grey);const f=K.frame([a,-.55],[w.top,-.55],[55,-9]),r=K.frame([a,-.25],[w.top,-.25],[55,9]);
 for(const g of [f,r])g.poly([[0,lo-.5],[g.len,lo-.5],[g.len,fl+.45],[0,lo+.85]],0,13,grey);
 quad(P0(a,-.55,lo+.85),P0(w.top,-.55,fl+.45),P0(w.top,-.25,fl+.45),P0(a,-.25,lo+.85),13,shade(grey,1.12));quad(P0(a,-.55,lo-.5),P0(a,-.25,lo-.5),P0(a,-.25,lo+.85),P0(a,-.55,lo+.85),13,shade(grey,.9));
 for(let i=0;i<7;i++)K.B(w.top+.4+i*.78,-.4,fl+.45,.04,.04,.45,[.6,.6,.58]);K.B((w.top+b)/2,-.4,fl+.88,b-w.top,.05,.05,[.7,.7,.68]);
 function P0(d,u,y){return K.P(d,u,y)}
}
function kahnGallery(o,K){
 const {wall,B,frame,glaze}=K,low=-2,top=16.2,floor=4,M=galBrick;
 // One floor of glass between two lines: large panes above, twice as many below.
 const windows=(f,x0,x1,{n=2,m=2,from=0}={})=>{
  const w=(x1-x0)/n;f.rect(x0,x1,low,.12,-.05,13,shade(galFrame,1.6),4);
  for(let k=from;k<4;k++){
   const h=k*floor+.12,mid=h+1.62,up=h+floor-.34;
   for(let i=0;i<n;i++)for(let j=0;j<=m;j++){
    const big=j===m,a=x0+i*w+(big?0:j*w/m),b=a+(big?w:w/m),lo=big?mid:h,hi=big?up:mid;hallPanes++;
    // Pale blinds hang behind many of the panes.
    if((i*7+k*5+j*3+Math.round(x0))%5<(big?4:3))f.rect(a,b,lo,hi,-.1,13,shade([.56,.68,.62],.88+((i*3+k*7+j)%5)*.055),4);else glaze(f,a,b,lo,hi,-.1)
   }
   for(let i=0;i<=n;i++)f.box(x0+i*w,h,.13,floor,-.12,.2,galFrame);
   for(let i=0;i<n;i++)for(let j=1;j<m;j++)f.box(x0+(i+j/m)*w,h,.07,mid-h,-.12,.16,galFrame);
   f.box((x0+x1)/2,mid-.05,x1-x0,.1,-.12,.17,galFrame);f.box((x0+x1)/2,up,x1-x0,.36,-.12,.24,galFrame)
  }
 };
 const pier=(f,x,w=.72)=>f.box(x,low,w,top-low,-.1,.42,galPier);
 const coping=f=>f.box(f.len/2,top-.04,f.len+.3,.22,-.5,.72,galPier);
 // Blank brick with a course of limestone at every floor.
 const blank=(f,courses=true)=>{wall(f,0,f.len,low,top,[],M);if(courses)for(let k=0;k<4;k++)f.box(f.len/2,k*floor+.1,f.len+.02,.2,-.02,.11,galLime);coping(f)};
 blank(frame([62.4,-1.3],[96.8,-.2],[80,-20]));blank(frame([48,4.4],[62.2,4.9],[55,-20]));
 // York Street: four bays between piers.
 {
  const f=frame([96.8,-.2],[95.8,25.4],[140,12]),L=f.len,bay=(L-.72)/4;
  for(let i=0;i<4;i++)windows(f,.72+i*bay,(i+1)*bay);for(let i=0;i<=4;i++)pier(f,.36+i*bay);coping(f)
 }
 // The wall of glass above the entrance looks east, toward Swartwout Hall.
 {
  const f=frame([62.4,-1.3],[62.2,4.9],[20,2]),L=f.len,h=galWay.floor-galPlan.Y;
  pier(f,.18,.36);windows(f,.36,L,{n:2,m:2,from:1});
  f.rect(.36,L,low,h,0,13,shade(galPier,.8),4);f.rect(.36,L,h+2.9,floor+.14,.02,13,galFrame,4);
  // Glass doors under a dark panel that carries the name.
  for(let i=0;i<4;i++){const a=1.35+i*1.12;hallPanes++;glaze(f,a,a+1.12,h,h+2.45,-.06);f.box(a,h,.08,2.5,-.08,.14,galFrame);f.box(a+(i%2?.18:.94),h+.8,.04,.7,.02,.06,[.7,.7,.68])}
  f.rect(.36,1.35,h,h+2.9,.01,13,galFrame);f.box(5.83,h,.08,2.5,-.08,.14,galFrame);f.box(3.6,h+2.45,L-1.2,.5,-.08,.16,galFrame);
  f.rect(.36,L,floor+.14,floor+3.6,.12,13,galFrame,4);
  const at=(x,y)=>f.pt(x,y,.15);['YALE','UNIVERSITY','ART','GALLERY'].forEach((t,i)=>strokeText(at,t,.75,floor+2.75-i*.7,.4,[1.15,1.15,1.1]));
  coping(f)
 }
 // Behind: glass bays, a brick core for the lifts and more glass to the corner.
 {
  const g=frame([47.6,18],[62.1,18.4],[55,60]),L=g.len;g.rect(0,1.9,low,top,0,13,galFrame,4);pier(g,2.2,.7);windows(g,2.55,L,{n:8,m:1});coping(g);
  const r=frame([62.1,18.4],[61.9,24.5],[20,20]);windows(r,0,r.len-.6,{n:4,m:1});pier(r,r.len-.3,.6);coping(r);
  const s=frame([61.9,24.5],[79.3,25],[70,60]);pier(s,.3,.6);windows(s,.6,9.7,{n:6,m:1});pier(s,10.05,.7);windows(s,10.4,12.2,{n:1,m:2});wall(s,12.2,s.len,low,top,[],M);coping(s);
  const c=frame([79.3,25],[83.7,25.2],[81,60]);wall(c,0,c.len,low,top,[],M);coping(c);
  const t=frame([83.7,25.2],[95.8,25.4],[90,60]);pier(t,.36);windows(t,.72,t.len-.72,{n:5,m:2});pier(t,t.len-.36);coping(t)
 }
 roof2(o.p,galPlan.Y+top-.1);
 // Brick lift house and the drum of the round stair.
 for(const f of [frame([66.5,13.5],[83,13.5],[70,0]),frame([83,13.5],[83,24.6],[99,18]),frame([66.5,24.6],[83,24.6],[70,60]),frame([66.5,13.5],[66.5,24.6],[0,18])]){f.rect(0,f.len,top-.1,20,0,...M);f.box(f.len/2,19.9,f.len+.1,.2,-.4,.5,galPier)}
 roof2([[66.5,13.5],[83,13.5],[83,24.6],[66.5,24.6]].map(p=>galPlan.at(...p)),galPlan.Y+19.95);
 K.turret(73,9.4,3.1,top-.1,17.6,{n:16,M:[13,galPier],crown:'none'});K.turret(73,9.4,3.1,17.6,17.6,{n:16,M:[13,galPier],crown:'none',cone:.25,coneM:[13,[.5,.52,.52]]});
 // The sunken court on York Street behind a brick wall.
 const [a,b,c,e]=galCourt,Y=galPlan.Y,y=Math.min(...[[a,b],[c,b],[c,e],[a,e]].map(q=>ground(...galPlan.at(...q))))-Y-.5;
 for(const [p,q] of [[[a,b],[c,b]],[[c,b],[c,e]],[[a,e],[c,e]]]){
  const L=dist(p,q),n=Math.max(1,Math.round(L/4)),alongD=p[1]===q[1];
  for(let i=0;i<n;i++){const s=(i+.5)/n,d=p[0]+(q[0]-p[0])*s,u=p[1]+(q[1]-p[1])*s,h=ground(...galPlan.at(p[0]+(q[0]-p[0])*.5,p[1]+(q[1]-p[1])*.5))-Y+1.25,l=L/n;B(d,u,y,alongD?l+(i===n-1?.18:0):.36,alongD?.36:l,h-y,M[1],108);B(d,u,h,alongD?l+(i===n-1?.22:0):.46,alongD?.46:l,.09,galLime)}
 }
 for(let i=0;i<3;i++)for(let j=0;j<11;j++){const q=(x,z)=>{const p=galPlan.at(a-1.3+(c-a+1.3)*x/3,b+(e-b)*z/11);return point(p,ground(...p)+.05)},t=shade([.60,.595,.575],.94+.03*((i*5+j*3)%4));quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),13,t)}
}
// One floor behind the building: the loading dock and its roof.
function galleryDock(o,K){
 const {wall,side,B}=K,top=4.6;
 for(let i=0;i<4;i++){
  const f=side(i),L=f.len;if(L<3)continue;
  wall(f,0,L,-2,top,[],galBrick);f.box(L/2,top-.02,L+.2,.2,-.4,.5,galPier);
  if(i===2&&L>9)for(const x of [3.6,8.2]){f.rect(x-1.6,x+1.6,-.6,3.1,.03,13,galFrame);for(let k=0;k<5;k++)f.box(x,-.5+k*.72,3.1,.05,.03,.04,[.2,.2,.21]);for(const s of [-1,1])f.box(x+s*1.5,-.5,.16,2.6,.04,.12,[.62,.50,.12])}
 }
 roof2(o.p,galPlan.Y+top-.05);for(const u of [29,34])B(81,u,top-.05,1.5,1.5,.8,[.6,.61,.6])
}
