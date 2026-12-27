// Sterling Memorial Library from outside, James Gamble Rogers, 1931.
// Wall lines and room sizes follow the 1931 first floor plan. Heights are measured
// from the front photograph on the same page, using that plan for scale:
// https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/intro
// Entrance, York Street side and carving programme, with plates from 1931:
// https://leelawrie.com/works/sterling-memorial-library
// The Wall Street side and most of the roofs are estimates.
//
// Everything here is placed in library coordinates. u runs along the front from
// the axis of the nave and d runs into the building, both in metres.
const smlTop={link:5.8,wing:10.4,range:12.6,starr:14.6,rear:13.8,nave:17.1,stack:43.3,pavilion:45.7};
const smlWallStone=[107,[1.2,1.05,.84],[3.1,1.6]],smlDressed=[107,[1.27,1.20,1.03],3.8],smlSlates=[109,[.86,.92,.92],3];
const smlTrim=[.70,.62,.50],smlPale=[.79,.71,.58],smlWeathered=[.45,.41,.345],smlOchre=[.66,.50,.32],smlVerdigris=[.36,.55,.48];
function sterlingEdge(p,i){
 const turn=p.reduce((s,a,k)=>{const b=p[(k+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)>0,a=p[i],b=p[(i+1)%p.length];
 return turn?[b,a]:[a,b]
}
// Axes shared by the library and its book tower, whichever is built first.
function sterlingPlan(){
 const p=buildings.find(b=>b.name==='Sterling Memorial Library'&&b.p.length===27)?.p;if(!p)return null;
 const [a,b]=sterlingEdge(p,21),[X,Z]=center([a,b]),l=dist(a,b),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l;
 return {Y:ground(...center([p[21],p[22]])),a:Math.atan2(uz,ux),edge:[a,b],at:(u,d)=>[X+ux*u+uz*d,Z+uz*u-ux*d],local:([x,z])=>[(x-X)*ux+(z-Z)*uz,(x-X)*uz-(z-Z)*ux]}
}
function sterlingStyle(plan){
 return {plan,wall:smlWallStone,trim:smlTrim,sash:4,reveal:shade(smlTrim,.8),roof:smlSlates}
}
// A block of wall stone whose courses match the wall.
function smlBlock(f,x,h,w,v,z,t,col=smlWallStone[1]){
 const [id,,[sx,sy]]=smlWallStone,l=x-w/2,r=x+w/2,g=z+t;
 f.rect(l,r,h,h+v,g,id,col,[sx,sy]);
 for(const i of [l,r]){const c=[[i,h,z,0],[i,h,g,t],[i,h+v,g,t],[i,h+v,z,0]];for(const k of [0,1,2,0,2,3])vertex(f.pt(c[k][0],c[k][1],c[k][2]),c[k][3]/sx,-c[k][1]/sy,id,shade(col,.78))}
 quad(f.pt(l,h+v,z),f.pt(r,h+v,z),f.pt(r,h+v,g),f.pt(l,h+v,g),13,shade(smlPale,1.05));quad(f.pt(l,h,z),f.pt(r,h,z),f.pt(r,h,g),f.pt(l,h,g),13,shade(col,.5))
}
// Half of a many-sided shape against a wall: canopies, bosses and corbels.
function smlHalf(f,x,z,rows,n=6){
 const q=([h,r],j)=>f.pt(x-r*Math.cos(j*PI/n),h,z+r*Math.sin(j*PI/n));
 for(let k=1;k<rows.length;k++){const lo=rows[k-1],hi=rows[k];if(hi[2])for(let j=0;j<n;j++)quad(q(lo,j),q(lo,j+1),q(hi,j+1),q(hi,j),13,shade(hi[2],.9+.12*Math.sin((j+.5)*PI/n)))}
}
// A strip of stone that follows points across a wall.
function smlRibbon(f,pts,w,z0,z1,col){
 for(let i=1;i<pts.length;i++){
  const [a,p]=pts[i-1],[b,q]=pts[i],l=Math.hypot(b-a,q-p);if(l<1e-4)continue;
  const nx=-(q-p)/l*w/2,ny=(b-a)/l*w/2;
  quad(f.pt(a-nx,p-ny,z1),f.pt(b-nx,q-ny,z1),f.pt(b+nx,q+ny,z1),f.pt(a+nx,p+ny,z1),13,shade(col,f.light));
  for(const s of [-1,1])quad(f.pt(a+s*nx,p+s*ny,z0),f.pt(b+s*nx,q+s*ny,z0),f.pt(b+s*nx,q+s*ny,z1),f.pt(a+s*nx,p+s*ny,z1),13,shade(col,s<0?.62:.8))
 }
}
// Row of small corbels under a moulding.
function smlCorbels(f,x0,x1,h,t,col=smlTrim,pitch=.62){
 const n=Math.max(1,Math.round((x1-x0)/pitch)),g=(x1-x0)/n;
 for(let i=0;i<n;i++)f.box(x0+(i+.5)*g,h,g*.42,.27,0,t,shade(col,i%2?.92:.8));
 f.box((x0+x1)/2,h+.27,x1-x0+.1,.2,0,t+.1,col);f.box((x0+x1)/2,h+.47,x1-x0+.04,.1,0,t*.55,shade(col,.82))
}
// Stepped buttress with a gabled head.
function smlButtress(f,x,foot,top,{w=.95,z=.8}={}){
 const mid=foot+(top-foot)*.36;
 smlBlock(f,x,foot-3,w+.22,mid-foot+3,0,z+.22);
 for(const [h,a,b,l] of [[mid,z+.22,z,w+.22]])quad(f.pt(x-l/2,h,a),f.pt(x+l/2,h,a),f.pt(x+l/2-.1,h+.3,b),f.pt(x-l/2+.1,h+.3,b),13,smlPale);
 smlBlock(f,x,mid,w,top-mid-1.05,0,z);
 const h=top-1.05;f.box(x,h-.02,w+.16,.12,0,z+.08,smlTrim);
 f.poly([[x-w/2,h+.1],[x+w/2,h+.1],[x,top]],z,13,smlPale);
 for(const s of [-1,1])quad(f.pt(x+s*(w/2+.08),h+.06,z+.08),f.pt(x,top+.1,z+.08),f.pt(x,top+.1,0),f.pt(x+s*(w/2+.08),h+.06,0),13,shade(smlTrim,s<0?.86:1.05));
 f.box(x,h-1.5,.3,1.05,z,.03,shade(smlWeathered,.8))
}
// Pointed heads with a small foil, in every light of a square window.
function smlHeads(f,{x,h,w,v,n,back=.34,transom}){
 const g=w/n;
 const deep=Math.min(back-.03,.22);
 for(const top of transom?[h+v,h+v*transom]:[h+v])for(let i=0;i<n;i++){
  const c=x-w/2+g*(i+.5),a=g/2-.03,z=-back+Math.min(.12,deep);
  smlRibbon(f,[[c-a,top-.62],[c-a*.72,top-.36],[c,top-.06],[c+a*.72,top-.36],[c+a,top-.62]],.07,-back,z,smlPale);
  for(const m of [-1,1])f.poly([[c+m*a,top],[c+m*a,top-.55],[c+m*a*.7,top-.34],[c,top]],-back+.03,13,smlTrim)
 }
}
// Leaded lancets in a row, each with an ogee point, inside one square label.
function smlLancets(K,f,x,h,v,n,{w=.46,gap=.24}={}){
 const g=w+gap,span=n*g+.2,holes=[];
 for(let i=0;i<n;i++)holes.push({x:x+(i-(n-1)/2)*g,h,w,v,k:.95,ring:.075,proud:.03,back:.2,sill:0,trim:smlPale,cols:3,rows:5});
 return {holes,dress(){
  f.box(x,h-.16,span,.16,0,.12,smlPale);
  for(const q of holes){
   const y=h+v;smlRibbon(f,[[q.x-.2,y-.12],[q.x-.07,y+.12],[q.x,y+.36]],.06,0,.1,smlPale);smlRibbon(f,[[q.x+.2,y-.12],[q.x+.07,y+.12],[q.x,y+.36]],.06,0,.1,smlPale);
   f.box(q.x,y+.3,.13,.17,0,.13,smlPale);
   for(const s of [-1,1])f.box(q.x+s*g/2,h-.02,.085,v+.62,0,.1,smlPale)
  }
  // Relieving arch in stones of two colors.
  const R=span*.92,y0=h+v+.95-Math.sqrt(R*R-span*span/4),half=Math.asin(span/2/R),m=17;
  for(let i=0;i<m;i++){const g=t=>[Math.sin(-half+2*half*t),Math.cos(-half+2*half*t)],[a,b]=[g((i+.06)/m),g((i+.94)/m)],r0=R,r1=R+.44+.1*(i%2);f.poly([[x+a[0]*r0,y0+a[1]*r0],[x+b[0]*r0,y0+b[1]*r0],[x+b[0]*r1,y0+b[1]*r1],[x+a[0]*r1,y0+a[1]*r1]],.03,13,i%2?smlOchre:smlPale)}
  f.box(x,h+v+.62,span+.12,.13,0,.17,smlTrim);for(const s of [-1,1])f.box(x+s*(span/2+.02),h+v*.55,.1,v*.45+.66,0,.14,smlTrim)
 }}
}
function sterlingHall(o){
 const plan=sterlingPlan(),lf=landmarkFace(...plan.edge,plan.Y),p=o.p;
 buildNave(lf);
 const K=hallKit(o,21,sterlingStyle(plan)),{P,frame,wall,band,roof,coping,tile,L,Y}=K,T=smlTop,M=smlWallStone,[id,stone,size]=M;
 const face=(u0,d0,u1,d1,U,D)=>frame([u0,d0],[u1,d1],[U,D]);
 const flat=(ring,h)=>roof2(ring.map(q=>plan.at(...q)),Y+h);
 const base=i=>Math.min(-2,ground(...p[i])-Y-1,ground(...p[(i+1)%p.length])-Y-1);
 // Moulded top edge of a wall with a plain parapet.
 const crown=(f,h,t=.2)=>{band(f,h-1.35,.26,t,smlTrim);band(f,h-.2,.2,t*.7,smlPale)};
 // Step walls between roofs of different heights.
 const step=(u0,d0,u1,d1,U,D,h0,h1)=>{const f=face(u0,d0,u1,d1,U,D);f.rect(0,f.len,h0-.2,h1,0,id,stone,size);band(f,h1-.2,.2,.12,smlPale);return f};
 // Street and side elevations, bay by bay.
 function range(i,h,{pitch=4.9,upper=5.9}={}){
  const f=K.side(i),l=f.len,b=base(i);
  if(l<3.4){wall(f,0,l,b,h);band(f,.35,.3,.12,smlTrim);crown(f,h);return f}
  const n=Math.max(1,Math.round(l/pitch)),g=l/n,holes=[];
  for(let j=0;j<n;j++){
   const x=(j+.5)*g;
   holes.push({x,h:1.5,w:Math.min(2.2,g*.5),v:2.5,n:3,mull:.12,rows:3,trim:smlPale,back:.24,wide:.5});
   holes.push({x,h:upper,w:Math.min(2.6,g*.56),v:h-upper-2.1,k:.78,n:3,mull:.13,transom:.46,rows:5,trim:smlPale,ring:.22,proud:.07,back:.28})
  }
  wall(f,0,l,b,h,holes);band(f,.3,.35,.14,smlTrim);band(f,upper-.75,.24,.12,smlTrim);crown(f,h);
  for(let j=1;j<n;j++)smlButtress(f,j*g,.3,h-1.7,{w:.8,z:.62});
  return f
 }
 // Reading room wings on either side of the entrance court.
 function wing(i){
  const f=K.side(i),l=f.len,n=6,g=(l-1.7)/n,holes=[],b=base(i);
  for(let j=0;j<n;j++)holes.push({x:.85+(j+.5)*g,h:3.2,w:2.9,v:4.7,n:4,mull:.14,transom:.46,rows:5,cols:2,trim:smlPale,back:.36,head:.24,wide:.44});
  wall(f,0,l,b,T.wing,holes,M);
  band(f,-.1,.5,.2,smlTrim);band(f,.4,.14,.12,smlPale);band(f,2.72,.22,.15,smlTrim);
  smlCorbels(f,0,l,8.72,.2);band(f,T.wing-.2,.2,.16,smlPale);
  for(let j=0;j<=n;j++)smlButtress(f,.85+j*g+(j?0:.1)-(j===n?.1:0),.4,8.5,{w:1.05,z:.86});
  for(const q of holes){
   smlHeads(f,q);for(const m of [-1,1])f.box(q.x+m*1.63,3.0,.16,5.0,0,.1,smlPale);
   for(const m of [-1,1])f.box(q.x+m*1.78,7.55,.2,.3,0,.2,smlTrim);
   f.box(q.x,2.98,1.1,.3,0,.07,smlPale);f.disc(q.x,3.13,.1,.09,13,smlWeathered)
  }
  // Parapet panels between low piers.
  for(let j=0;j<=2*n;j++)f.box(clamp(.85+j*g/2,.3,l-.3),T.wing-1.2,.3,1.15,0,.1,smlTrim)
 }
 // Low vestibules that close the entrance court.
 function link(i){
  const side=K.side(i),l=side.len,b=base(i),f=i===19||i===23?K.sub(side,l/2,.18,l):side;
  const set=l>7?[smlLancets(K,f,l*.31,.95,2.35,4),smlLancets(K,f,l*.74,.95,2.35,4)]:[smlLancets(K,f,l/2,.95,2.35,4)];
  wall(f,0,l,b,T.link,set.flatMap(q=>q.holes),M);for(const q of set)q.dress();
  band(f,-.1,.45,.16,smlTrim);band(f,.35,.12,.1,smlPale);band(f,4.72,.2,.14,smlTrim);band(f,T.link-.22,.24,.2,smlPale);
  for(const x of [.24,l-.24]){smlBlock(f,x,-1.6,.5,6.15,0,.24);f.box(x,4.55,.56,.18,0,.3,smlPale)}
 }
 const kinds=i=>i===0||i===26||i>=2&&i<=8?T.wing:i===1?T.starr:T.range;
 for(let i=0;i<p.length;i++){
  if(dist(p[i],p[(i+1)%p.length])<.03||i===21)continue;
  if(i===17||i===25)wing(i);
  else if(i===19||i===20||i===22||i===23)link(i);
  else if(i===18||i===24)wall(K.side(i),0,K.side(i).len,base(i),T.wing);
  else if(i===1)starrSide();
  else if(i===6)yorkFront(K,K.side(i),base(i));
  else range(i,kinds(i),i===0||i===26?{upper:3.4}:{upper:5.5})
 }
 // Main reading room: a long hall of tall windows with a gable toward the court.
 function starrSide(){
  const f=K.side(1),l=f.len,n=11,g=l/n,holes=[];
  for(let j=0;j<n;j++)holes.push({x:(j+.5)*g,h:3.7,w:3.1,v:8.6,k:.74,n:4,mull:.14,transom:.5,rows:5,trim:smlPale,ring:.26,proud:.08,back:.13});
  wall(f,0,l,base(1),T.starr,holes);band(f,.3,.35,.14,smlTrim);band(f,2.9,.24,.14,smlTrim);smlCorbels(f,0,l,12.95,.2);band(f,T.starr-.2,.2,.16,smlPale);
  for(let j=0;j<=n;j++)smlButtress(f,clamp(j*g,.55,l-.55),.3,12.4,{w:1.05,z:.95})
 }
 {
  const f=face(-26,10,-14.7,10,-20,0),line=[[0,T.starr],[5.65,18.7],[11.3,T.starr]];
  wall(f,0,11.3,T.wing-.3,line,[-.45,.45].map(x=>({x:5.65+x,h:14.4,w:.5,v:1.35,n:1,rows:2,trim:smlPale,ring:0,head:.14,back:.2})));
  coping(f,line,.4,smlPale,{z:.16,back:.5});f.box(5.65,18.75,.34,.6,-.2,.34,smlTrim);f.box(5.65,19.3,.75,.2,-.16,.26,smlTrim);
  for(const x of [.4,10.9])f.box(x,T.starr-.9,.8,1.15,0,.2,smlPale);
  // A second gable stands farther back, where the hall meets the delivery room.
  const g=face(-26,37,-14.7,37,-20,0),up=[[0,T.starr+.5],[5.65,19.5],[11.3,T.starr+.5]];
  g.poly([[0,T.starr-.6],[11.3,T.starr-.6],up[2],up[1],up[0]],0,id,stone,size);coping(g,up,.4,smlPale,{z:.16,back:.5});
  roof(10.1,69.5,-20.35,[[0,18.45],[5.85,T.starr-.12]],{across:true});
  step(-14.7,10,-14.7,69.5,0,20,T.wing,T.starr);wall(face(-26,69.5,-14.7,69.5,-20,90),0,11.3,T.wing-.6,line)
 }
 // Entrance court: plain walls rise behind the vestibules.
 for(const s of [-1,1]){
  // The reading room on the right reaches farther over the vestibule than the one on the left.
  const e=s<0?13.72:11.02,f=face(s*8.9,0,s*e,0,s*11,-9);
  wall(f,0,f.len,-1.5,T.wing);band(f,T.wing-.22,.22,.14,smlPale);
  const g=face(s*e,s<0?-11.2:-9.84,s*e,0,0,-5);
  const lights=[2.9,7.0].map(x=>({x,h:6.55,w:1.35,v:1.85,n:3,mull:.11,rows:3,trim:smlPale,back:.1,wide:.34}));
  wall(g,0,g.len,T.link-.3,T.wing,lights);for(const w of lights)smlHeads(g,w);
  smlCorbels(g,0,g.len,8.72,.2);band(g,T.wing-.2,.2,.16,smlPale);
  if(s>0){const h=face(e,-9.84,13.78,-9.84,12,-20);wall(h,0,h.len,T.link-.3,T.wing,[{x:h.len/2,h:6.75,w:1.3,v:1.55,n:3,mull:.11,rows:3,trim:smlPale,back:.1,wide:.34}]);smlCorbels(h,0,h.len,8.72,.2);band(h,T.wing-.2,.2,.16,smlPale)}
  flat([[s*8.93,-9.7],[s*14.17,-9.7],[s*14.17,0],[s*8.93,0]],T.link)
 }
 // Lead roofs, then slate over them.
 flat([[-44.8,-11.25],[-14.17,-11.25],[-14.17,0],[-5.8,0],[-5.8,35],[-14.7,35],[-14.7,10],[-26,10],[-26,12.6],[-44.8,12.6]],T.wing-.45);
 flat([[5.8,0],[13.75,0],[13.75,-11.1],[44.5,-11.1],[43.3,35],[38.6,35],[38.6,5.8],[11.2,5.8],[11.2,35],[5.8,35]],T.wing-.45);
 flat([[44.49,-14.29],[54.29,-14.2],[53.04,22.6],[59.08,22.6],L[12],L[11],L[10],[49.2,89.2],[49.2,70.8],[43.3,70.8],[43.3,-11.1]],T.range-.4);
 flat([[-14.7,35],[-5.8,35],[-5.8,50.5],[5.8,50.5],[5.8,35],[43.3,35],[43.3,70.8],[16.8,70.8],[16.8,53],[-14.7,53]],T.rear-.3);
 flat([L[3],L[4],L[5],L[6],L[7],L[8],[49.2,89.2],[49.2,70.8],[16.8,70.8],[16.8,70],[-14.8,70],[-14.8,69.5]],T.wing-.4);
 for(const [a,b] of [[-44.3,-14.7],[14.3,43.6]])roof(a,b,-5.5,[[0,14.1],[5.25,T.wing-.28]],{ends:5.1});
 roof(-44.3,-26.3,6.9,[[0,13.4],[5.3,T.wing-.28]],{ends:4.6});
 for(const [u,d,h] of [[-19.8,-5.5,14.1],[-39.2,-5.5,14.1],[19.4,-5.5,14.1],[38.5,-5.5,14.1]])smlTurned(P,u,d,6,[[h-.2,.2],[h+.25,.24,smlVerdigris],[h+.5,.1,smlVerdigris],[h+.8,.2,smlVerdigris],[h+1.05,.03,smlVerdigris]]);
 // Wall Street range, music library, periodical room and the long low range on York Street.
 const gable=(u0,u1,d,D,h,peak)=>{const f=face(u0,d,u1,d,(u0+u1)/2,D),l=[[0,h],[f.len/2,peak],[f.len,h]];f.poly(l,0,id,stone,size);coping(f,l,.36,smlPale,{z:.14,back:.4})};
 roof(-13.9,23,49,[[0,16.6],[4.5,T.range-.2]],{across:true,ends:4.2});
 roof(22.8,88.9,51.2,[[0,17.4],[7.6,T.range-.2]],{across:true});gable(43.4,59,22.7,0,T.range,17.5);gable(43.4,59,89,120,T.range,17.5);
 roof(17.4,42.9,59,[[0,17.4],[7.3,T.rear-.2]],{ends:4.6});roof(14.6,42.9,42.6,[[0,17.2],[7.2,T.rear-.2]],{ends:4.4});
 roof(-34,48.6,80.6,[[0,14.2],[8.3,T.wing-.25]],{ends:5.5});
 step(43.3,-11.1,43.3,35,0,5,T.wing-.6,T.range);step(43.3,35,43.3,70.8,90,50,T.range-.6,T.rear);step(49.2,70.8,49.2,89.2,0,80,T.wing-.6,T.range);
 step(16.8,70.8,43.3,70.8,30,99,T.wing-.6,T.rear);step(43.3,70.8,49.2,70.8,46,99,T.wing-.6,T.range);
 for(const [a,b] of [[-14.7,-5.9],[5.9,11.2],[38.6,43.3]])step(a,35,b,35,(a+b)/2,0,T.wing-.6,T.rear);
 band(face(11.2,35,38.6,35,25,0),T.rear-.2,.3,.16,smlPale);
 // Clerestory of the nave under its own slate roof.
 for(const s of [-1,1]){
  const f=face(s*5.95,0,s*5.95,51.6,s*20,20),holes=[];
  for(let j=0;j<6;j++)holes.push({x:4+4+j*8,h:11.1,w:4.4,v:4.7,k:.7,n:4,mull:.14,rows:4,trim:smlPale,ring:.24,proud:.07,back:.2});
  wall(f,0,f.len,T.wing-.6,T.nave,holes);band(f,T.nave-.3,.3,.2,smlPale);for(let j=0;j<=5;j++)smlButtress(f,4+j*8,T.wing-.2,T.nave-.5,{w:.8,z:.6})
 }
 roof(4,51.6,0,[[0,20.6],[6.2,T.nave-.05]],{across:true});
 for(const [u,d] of [[36,80.6],[12,80.6],[-10,80.6]]){K.B(u,d,13,1.8,2.1,3.2,stone,id);K.B(u,d,16.1,2.1,2.4,.32,smlTrim)}
 smlGarden(K);sterlingCourt(K);
 // The porch keeps the height of the doors. The parts above it follow the photograph.
 sterlingPortal(hallKit(o,21,sterlingStyle({...plan,lift:h=>h>7.1?7.1+(h-7.1)*.835:h})),lf);
 return true
}

// Rounded bush: a dark core inside a skin of cut-out leaves.
function smlShrub(P,u,d,y,r,h,seed,col=[.35,.47,.22]){
 const n=9,m=5,rand=(i,j)=>{const v=Math.sin(seed*17.3+i*12.9+j*78.2)*43758.5;return v-Math.floor(v)};
 for(const [k,id] of [[.86,13],[1,35],[1.13,35]]){
  const q=(i,j)=>{const a=2*PI*(i+j*.5)/n,b=PI*(.06+.5*j/m)+.12,e=k*(.86+.3*rand(i%n,j));return [u+r*e*Math.cos(a)*Math.cos(b-.18),d+r*e*Math.sin(a)*Math.cos(b-.18),y-.1+h*e*Math.sin(b)]};
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const c=[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)],t=(j+.5)/m,g=id===13?.34:(.62+.5*t)*(.85+.3*rand(i,j+9));
   for(const x of [0,1,2,0,2,3]){const v=c[x];vertex(P(...v),(v[0]+v[2])*.95+k*.37,(v[1]-v[2])*.95,id,shade(col,g))}
  }
 }
}
// Ivy hanging from the top of a wall in uneven strands.
function smlIvy(f,x0,x1,top,seed,col=[.33,.43,.2]){
 const n=Math.ceil((x1-x0)/.32),g=(x1-x0)/n,len=i=>{const v=Math.sin((i+seed)*91.7)*9341.3;return (v-Math.floor(v))};
 for(const [z,k] of [[.09,.62],[.17,1]])for(let i=0;i<n;i++){
  const a=1-Math.abs((i+.5)/n*2-1)**2.5,low=t=>top-(top-.7)*clamp(a*(.55+.55*t),.12,.98),y0=low(len(i)),y1=low(len(i+1)),x=x0+i*g;
  for(let j=0;j<4;j++){
   const l=t=>top+.06+(y0-top)*t,r=t=>top+.06+(y1-top)*t,c=[[x,l((j+1)/4)],[x+g,r((j+1)/4)],[x+g,r(j/4)],[x,l(j/4)]];
   for(const w of [0,1,2,0,2,3]){const [X,Y]=c[w];vertex(f.pt(X,Y,z+.05*Math.sin(X*7+Y*3)),X*.8+z*3,Y*.8,35,shade(col,k*(.8+.3*len(i*3+j))))}
  }
 }
}
// Low walls in front of the reading rooms, planting beds, ivy and the library sign.
const smlFence=-14.35;
// A mapped tree that would stand in the garden wall moves to the lawn in front of it,
// and the one by the entrance steps moves clear of the vestibule.
function sterlingTrees(){
 if(!naveFrame)return;
 trees=trees.map(t=>{const q=smlXY(t[0],t[1]);if(q&&q[0]>7&&q[0]<14&&q[1]>-10.4&&q[1]<0)return [...naveXY(11.4,-12.5),...t.slice(2)];
  if(!q||Math.abs(q[0])<14.4||Math.abs(q[0])>44.2||Math.abs(q[1]-smlFence)>1.3)return t;return [...naveXY(q[0],smlFence-1.9),...t.slice(2)]});
 for(const [u,d,h,kind] of smlCourtTrees)trees.push([...naveXY(u,d),h,kind])
}
function smlGarden(K){
 const {P,frame,Y}=K,[id,stone,size]=smlWallStone,at=(u,d)=>ground(...naveXY(u,d))-Y;
 for(const s of [-1,1]){
  const n=10,u0=15.2,u1=43.4,f=frame([s*u0,smlFence],[s*u1,smlFence],[s*30,-40]);
  for(let i=0;i<n;i++){
   const a=(u1-u0)*i/n,b=(u1-u0)*(i+1)/n,A=at(s*(u0+a),smlFence),B=at(s*(u0+b),smlFence);
   for(const z of [-.24,.24])f.poly([[a,A-.6],[b,B-.6],[b,B+.92],[a,A+.92]],z,id,shade(stone,z>0?1:.85),size);
   for(const z of [-.31,.31])f.poly([[a,A+.9],[b,B+.9],[b,B+1.05],[a,A+1.05]],z,13,smlPale);
   quad(f.pt(a,A+1.05,-.31),f.pt(b,B+1.05,-.31),f.pt(b,B+1.05,.31),f.pt(a,A+1.05,.31),13,shade(smlPale,1.08))
  }
  for(const x of [0,u1-u0]){const g=at(s*(u0+x),smlFence);smlBlock(f,x,g-.6,.95,1.75,-.48,.96);f.box(x,g+1.15,1.12,.16,-.56,1.12,smlPale);f.box(x,g+1.31,.7,.12,-.35,.7,smlPale)}
  // Shrubs between the buttresses.
  const from=s<0?15.2:15,wide=(s<0?44:44)-from;
  for(let k=0;k<15;k++){const u=s*(from+wide*(k+.5)/15),d=-12.35-.35*((k*7)%3)/2,r=.62+.22*((k*5)%4)/3;smlShrub(P,u,d,at(u,d),r,r*1.25,k+s*20,[[.35,.47,.22],[.42,.42,.2],[.30,.44,.24],[.46,.36,.22]][(k*3+(s>0?1:0))%4])}
  for(const [u,d,r] of [[9.9,-10.7,.6],[12.9,-10.9,.75],[8.0,-1.2,.55],[8.1,-3.1,.7]])smlShrub(P,s*u,d,at(s*u,d),r,r*1.35,u*3+s,[.33,.46,.23]);
  const front=frame([s*9,-9.87],[s*13.6,-9.87],[s*11,-30]),court=frame([s*8.93,-9.75],[s*8.93,0],[0,-5]);
  // A pier closes the corner between the two walls.
  const g=at(s*9,-9.9)-.5;smlBlock(front,.13,g,.86,smlTop.link-.02-g,-1.1,1.38);front.box(.13,smlTop.link-.03,1.0,.16,-1.15,1.5,smlPale);
  smlIvy(front,.6,1.6,smlTop.link,s*4+9);smlIvy(court,1.05,3.6,smlTop.link,s*7+20)
 }
 // Blue sign on the wall by the steps, as in the photograph.
 const w=frame([9.3,-14.6],[10.5,-14.6],[10,-40]),h=at(10,-14.8);
 w.box(.6,h+.18,1.28,.72,-.05,.09,[.05,.13,.27]);const c=[[0,h+.22,0,1],[1.2,h+.22,1,1],[1.2,h+.86,1,0],[0,h+.86,0,0]];for(const k of [0,1,2,0,2,3])vertex(w.pt(c[k][0],c[k][1],.055),c[k][2],c[k][3],45,white)
}

// The entrance: twin doors in a carved porch, one great splayed arch over them, a
// smooth panel with a crown of seven canopies, and stepped masses at both sides.
function sterlingPortal(K,lf){
 const {P,frame,tile,coping}=K,[id,stone,size]=smlWallStone,M=8.93,f=frame([-M,0],[M,0],[0,-9]);
 const box=(u,h,w,v,z,t,col=smlTrim,mat=13)=>f.box(u+M,h,w,v,z,t,col,mat);
 const block=(u,h,w,v,z,t)=>smlBlock(f,u+M,h,w,v,z,t);
 const poly=(pts,z,mat,col,m)=>f.poly(pts.map(([u,h])=>[u+M,h]),z,mat,col,m),rect=(a,b,h0,h1,z,mat,col,m)=>f.rect(a+M,b+M,h0,h1,z,mat,col,m);
 const strip=(pts,w,z0,z1,col)=>smlRibbon(f,pts.map(([u,h])=>[u+M,h]),w,z0,z1,col),half=(u,z,rows,n)=>smlHalf(f,u+M,z,rows,n);
 const turned=(u,z,n,rows,turn)=>smlTurned(P,u,-z,n,rows,turn);
 const front=1.45,panel=1.75,spring=10.9,sill=5.9,pale=smlPale,trim=smlTrim,dark=smlWeathered;
 // Wall behind the porch, open at the two doors.
 rect(-M,M,3.96,smlTop.wing,0,id,stone,size);
 for(const s of [-1,1])rect(s<0?-M:4.06,s<0?-4.06:M,-2,3.96,0,id,stone,size);
 rect(-.42,.42,-2,3.96,0,id,stone,size);
 // Masses on both sides of the panel, each with a lower stepped shoulder.
 for(const s of [-1,1]){
  // Behind the front wall the masses start above the ceilings of the side aisles.
  block(s*5.79,-2.2,2.94,21.2,0,front);block(s*6.62,10.4,1.28,8.6,-4.4,4.4);
  box(s*5.79,18.95,3.1,.27,-4.45,4.6+front,pale);box(s*5.15,19.2,1.7,.36,-4.4,4.35+front,pale);
  for(const [a,b,h,z] of [[7.26,8.93,10.6,1.05],[7.26,7.75,15.7,1.25]]){
   block(s*(a+b)/2,-2.2,b-a,h+2.2,0,z);if(h>10.45)block(s*(a+b)/2,10.4,b-a,h-10.4,-3.2,3.2);
   quad(f.pt(M+s*b,h,z),f.pt(M+s*b,h,-3.2),f.pt(M+s*a,h+(b-a)*1.25,-3.2),f.pt(M+s*a,h+(b-a)*1.25,z),13,shade(pale,.92));
   poly([[s*a,h],[s*b,h],[s*a,h+(b-a)*1.25]],z,id,stone,size)
  }
  // Machicolated band: small arches that hang on carved bosses.
  for(let k=0;k<4;k++){
   const u=s*(4.72+.7*k);box(u,17.7,.62,.66,front,.1,shade(stone,.6));
   half(u-.35,front,[[17.35,.03],[17.55,.13,dark],[17.75,.2,trim],[18.0,.2,trim],[18.05,.24,pale],[18.2,.24,pale]],5);
   strip([[u-.36,18.02],[u-.2,18.3],[u,18.42],[u+.2,18.3],[u+.36,18.02]],.13,front,front+.26,trim)
  }
  box(s*5.79,18.42,2.98,.2,front,.32,trim);box(s*5.79,8.1,2.96,.16,front,.1,shade(stone,.8));box(s*5.79,12.9,2.96,.14,front,.08,shade(stone,.85));
  // Pier: a broad foot, a gabled pair of niches, then one tall domed niche.
  const c=s*5.14;
  block(c,-2.2,1.62,10.3,front,.9);box(c,-.2,1.8,.62,front,1.0,trim);box(c,.42,1.72,.14,front,.96,pale);
  box(c,8.1,1.74,.2,front,1.02,pale);box(c,8.3,1.5,2.75,front,.35,shade(smlOchre,.8));
  for(const t of [-.7,-.235,.235,.7]){box(c+t*.98,8.3,.13,2.75,front+.3,.5,pale);half(c+t*.98,front+.8,[[8.3,.12,trim],[8.5,.1,trim],[8.55,.07,pale],[10.7,.07,pale],[10.8,.12,trim],[11.0,.12,trim],[11.35,.01,trim]],5)}
  for(const t of [-.47,0,.47])half(c+t,front+.35,[[8.3,.05],[8.45,.17,dark],[8.75,.12,trim],[8.8,.1,trim],[9.35,.13,trim],[9.62,.07,pale],[9.7,.09,pale],[9.85,.02,pale]],5),half(c+t,front+.36,[[10.05,.22],[10.05,.28,dark],[10.4,.28,dark],[10.75,.18,trim],[11.0,.06,trim]],5);
  box(c,10.98,1.62,.2,front,.92,pale);
  poly([[c-.78,11.18],[c+.78,11.18],[c,12.95]],front+.8,id,shade(stone,1.05),size);
  for(const t of [-1,1])quad(f.pt(M+c+t*.86,11.12,front+.88),f.pt(M+c,13.08,front+.88),f.pt(M+c,13.08,front),f.pt(M+c+t*.86,11.12,front),13,shade(pale,t<0?.84:1));
  half(c,front+.8,[[13.0,.1,pale],[13.2,.14,pale],[13.45,.02,pale]],5);
  block(c,11,1.32,5.9,front,.5);
  half(c,front+.5,[[13.55,.05],[13.75,.3,trim],[14.0,.42,dark],[14.2,.36,trim],[14.3,.48,pale],[14.45,.48,pale]]);
  rect(c-.27,c+.27,14.45,16.1,front+.52,13,smlOchre);
  for(const t of [-1,1])half(c+t*.42,front+.5,[[14.45,.12,trim],[14.6,.08,pale],[16.0,.08,pale],[16.1,.13,trim],[16.2,.13,trim]],5);
  half(c,front+.55,[[14.5,.1],[14.6,.15,trim],[15.1,.12,trim],[15.35,.16,trim],[15.6,.07,trim],[15.68,.09,pale],[15.86,.02,pale]],6);
  half(c,front+.5,[[16.05,.42],[16.05,.56,dark],[16.4,.56,trim],[16.45,.5,trim],[16.8,.48,shade(trim,.9)],[17.15,.32,trim],[17.4,.12,pale],[17.65,.03,pale]],8)
 }
 // Smooth panel over the arch.
 const reach=btSteps;btSteps=11;
 const ring=off=>btArch(5.2+2*off,(3.725+off)/(5.2+2*off)).map(([x,y])=>[x,spring+y]),path=(off,foot=sill)=>{const e=ring(off);return [[e[0][0],foot],...e,[e.at(-1)[0],foot]]};
 const outer=ring(1.42);
 for(let i=1;i<outer.length;i++)poly([outer[i-1],outer[i],[outer[i][0],16.75],[outer[i-1][0],16.75]],panel,107,smlDressed[1],3.8);
 for(const s of [-1,1]){
  rect(s<0?-4.4:4.02,s<0?-4.02:4.4,spring-4,16.75,panel,107,smlDressed[1],3.8);
  for(const h of [spring-4,16.75])quad(f.pt(M+s*4.36,h,0),f.pt(M+s*4.36,h,panel),f.pt(M+s*4.36,19,panel),f.pt(M+s*4.36,19,0),13,shade(trim,.7));
  box(s*4.0,13.72,.78,.17,panel,.2,trim);
  // Carved leaves in the corner between the arch and the pier.
  for(let k=0;k<5;k++)half(s*(4.24-.1*(k%2)),panel,[[11.8+k*.36,.02],[11.92+k*.36,.11,trim],[12.06+k*.36,.02,pale]],5)
 }
 // The splayed arch: rolls and hollows from the glass out to the hood.
 const profile=[[0,.16],[0,.4],[.13,.42],[.17,.62],[.31,.66],[.33,.86],[.45,.9],[.53,1.06],[.67,1.1],[.69,1.28],[.82,1.32],[.93,1.5],[1.07,1.54],[1.09,1.7],[1.22,1.75],[1.42,1.75],[1.42,2.0],[1.62,1.94],[1.64,1.75]];
 const lines=profile.map(([off,z])=>[path(off),z]);
 for(let k=1;k<lines.length;k++){
  const [a,z0]=lines[k-1],[b,z1]=lines[k],face=Math.abs(b[1][0]-a[1][0])>.06,col=k>15?dark:shade(k%4<2?pale:trim,face?1.03:.8);
  for(let i=1;i<a.length;i++){const e=k>15&&(i===1||i===a.length-1);if(!e)quad(f.pt(M+a[i-1][0],a[i-1][1],z0),f.pt(M+a[i][0],a[i][1],z0),f.pt(M+b[i][0],b[i][1],z1),f.pt(M+b[i-1][0],b[i-1][1],z1),13,shade(col,.94+.07*((i*7+k*3)%3)))}
 }
 // Carved bosses in the hollow of the arch, and slim niches down each jamb.
 {const e=ring(.62);for(let i=1;i<e.length-1;i+=1)f.box(M+e[i][0],e[i][1]-.09,.17,.18,1.0,.16,i%2?dark:pale)}
 for(const s of [-1,1])for(const h of [7.2,8.7])half(s*3.08,.98,[[h,.03],[h+.12,.12,trim],[h+.2,.07,pale],[h+.8,.09,pale],[h+.95,.05,trim],[h+1.05,.14,trim],[h+1.25,.1,trim],[h+1.5,.01,trim]],5);
 // Two groups of three lights. The net of tracery starts above them.
 f.arch(M,sill,5.2,spring,3.725/5.2,.16,44,[6,1,1]);
 const top=x=>{const c=1.125,a=Math.abs(x)+c;return spring+Math.sqrt(Math.max(0,3.725**2-a*a))},pitch=.763,at=k=>.31+pitch*k,web=.3;
 for(const s of [-1,1])for(let k=0;k<3;k++){
  const a=s*at(k),b=s*at(k+1);K.sash(f,M+Math.min(a,b)+.04,M+Math.max(a,b)-.04,sill,10.2,.18,3,9,4);
  for(const h of [7.35,8.4,9.4])box((a+b)/2,h,pitch,.05,.18,.06,dark);
  strip([[a,10.0],[a+(b-a)*.12,10.22],[a+(b-a)*.34,10.35],[(a+b)/2,10.62],[b-(b-a)*.34,10.35],[b-(b-a)*.12,10.22],[b,10.0]],.075,.2,web+.12,pale)
 }
 for(const s of [-1,1])for(let k=0;k<3;k++)box(s*at(k),sill,k?.13:.16,10.15-sill,.18,.34,pale);
 const net=(u,h)=>Math.abs(u)<2.55&&h<top(u)-.04;
 for(let r=0;r<7;r++)for(const s of [-1,1])for(let k=0;k<4;k++){
  const u=s*(at(k)+(r%2?0:pitch/2)),h=10.1+r*.62;
  if(Math.abs(u)<.3&&h>11.4||Math.abs(u)>2.7)continue;
  for(const t of [-1,1]){
   const pts=[];for(let i=0;i<=6;i++){const v=i/6,q=[u+t*pitch/2*Math.sin(PI*v)**1.25,h+1.24*v];if(net(...q)&&(q[1]<11.8||Math.abs(q[0])>(q[1]-11.75)*.82))pts.push(q);else if(pts.length>1)break}
   if(pts.length>1)strip(pts,.07,.18,web+.06,k%2?pale:trim)
  }
  if((r===1||r===3)&&net(Math.abs(u)+.2,h+.95)&&Math.abs(u)>.4){f.hoop(M+u,h+.62,.15,.055,.18,web+.05,pale);f.disc(M+u,h+.62,.1,.2,13,shade(smlOchre,1.1))}
 }
 for(const s of [-1,1])strip([[s*.1,11.55],[s*.42,12.1],[s*.9,12.75],[s*1.36,13.3],[s*1.62,13.55]],.17,.18,web+.24,pale);
 f.hoop(M,13.35,.44,.1,.18,web+.2,pale);for(let j=0;j<6;j++){const a=j*PI/3+PI/6;f.hoop(M+.25*Math.cos(a),13.35+.25*Math.sin(a),.11,.04,.18,web+.1,trim)}
 strip([[0,11.7],[0,12.9]],.1,.18,web+.1,pale);strip([[-.42,12.15],[-.2,12.5],[0,12.85],[.2,12.5],[.42,12.15]],.07,.18,web+.08,trim);
 btSteps=reach;
 // Two carved figures stand one over the other on the middle shaft.
 box(0,sill,.56,5.3,.18,.42,trim);
 for(const h of [7.9,9.85])half(0,.6,[[h-.3,.04],[h-.1,.24,dark],[h,.24,pale],[h,.2,trim],[h+.5,.13,trim],[h+.85,.18,trim],[h+1.0,.07,trim],[h+1.05,.1,pale],[h+1.22,.09,pale],[h+1.3,.02,pale],[h+1.32,.24,dark],[h+1.5,.22,trim],[h+1.72,.03,pale]],6);
 // Crown of seven canopies over sunk panels.
 rect(-4.36,4.36,16.75,19.3,panel-.18,13,smlOchre);quad(f.pt(M-4.36,16.75,panel),f.pt(M+4.36,16.75,panel),f.pt(M+4.36,16.75,panel-.18),f.pt(M-4.36,16.75,panel-.18),13,pale);
 for(let j=-3;j<=3;j++){
  const u=j*1.234;
  for(const t of [-.617,-.3,.3])if(j<3||t<.5)box(u+t,t<-.5?16.2:16.6,t<-.5?.15:.09,t<-.5?2.3:1.75,panel-.18,t<-.5?.36:.28,pale);
  for(const t of [-.45,0,.45])strip([[u+t-.15,17.75],[u+t,18.02],[u+t+.15,17.75]],.06,panel-.18,panel+.06,trim);
  half(u,panel,[[18.0,.38],[18.0,.54,dark],[18.3,.56,shade(trim,.92)],[18.36,.6,pale],[18.46,.6,pale],[18.5,.54,shade(trim,.86)],[18.95,.47,shade(trim,.94)],[19.35,.31,trim],[19.65,.13,trim],[19.8,.08,pale],[19.95,.12,pale],[20.15,.02,pale]],8);
  for(const t of [-.3,0,.3])half(u+t,panel+.42-.4*Math.abs(t),[[17.72,.01],[17.86,.06,trim],[18.05,.07,pale]],4);
  for(const a of [.6,1.2,1.94,2.54])f.box(M+u-.52*Math.cos(a),18.5,.07,.72,panel+.52*Math.sin(a)-.08,.12,pale)
 }
 for(let j=-3;j<=4;j++)half((j-.5)*1.234,panel,[[18.4,.09,pale],[19.55,.08,pale],[19.65,.12,trim],[20.05,.01,trim]],5);
 rect(-4.36,4.36,19,19.55,panel-.4,id,stone,size);box(0,19.5,8.8,.14,-4.4,6,pale);
 // Slate pyramid with a stone figure at its point.
 {
  const a=5.7,h=19.3,z0=.7,z1=-10.3,m=(z0+z1)/2,tip=f.pt(M,24.9,m),Q=(s,z)=>f.pt(M+s*a,h,z),R=smlSlates;
  smlBlock(f,M,18.8,11.9,.55,-10.4,10.6);
  for(const [p,q,k] of [[Q(-1,z0),Q(1,z0),1],[Q(-1,z1),Q(1,z1),.9],[Q(-1,z1),Q(-1,z0),.94],[Q(1,z0),Q(1,z1),1.03]])for(let i=0;i<4;i++){
   // Rows of the slope, so the slates keep their size up to the point.
   const mix=(g,v)=>g.map((x,j)=>x+(tip[j]-x)*v),v0=i/4,v1=(i+1)/4,w=11.4*(1-v0)/3,U=11.4*(1-v1)/3,y=t=>-t*6.8/3,o=(w-U)/2;
   const A=mix(p,v0),B=mix(q,v0),C=mix(q,v1),D=mix(p,v1),col=shade(R[1],k);
   for(const [g,u,t] of [[A,0,v0],[B,w,v0],[C,w-o,v1],[A,0,v0],[C,w-o,v1],[D,o,v1]])vertex(g,u,y(t),R[0],col)
  }
  turned(0,m,8,[[24.4,.5,trim],[24.9,.42,trim],[25.0,.55,pale],[25.15,.5,pale],[25.15,.3,trim],[26.1,.2,trim],[26.6,.27,trim],[26.82,.1,trim],[26.88,.15,trim],[27.1,.14,trim],[27.3,.03,trim]])
 }
 // Porch. The door arches keep the clearances of the old front.
 box(0,-.61,.82,7.4,-.08,2.4,shade(trim,.96));box(0,-.2,1.0,.62,1.9,.72,trim);box(0,.42,.92,.12,1.9,.66,pale);box(0,3.29,.92,.24,2.24,.5,pale);
 for(const s of [-1,1]){
  const x=s*2.24;
  box(x,3.58,3.73,.94,.01,.07,[.24,.22,.17]);box(x,4.68,4.5,1.9,.04,2.01,shade(trim,1.02));
  const arc=(r,j)=>Array.from({length:17},(_,i)=>{const t=i/8-1;return [x+r*t,3.36+(.43+j*.19)*(1-t**2)]});
  for(let j=0;j<7;j++){
   const r=1.69+.092*j,z=.3+j*.29,a=arc(r,j*.86),b=arc(r+.092,(j+1)*.86),A=[[x-r,-.29],...a,[x+r,-.29]],B=[[x-r-.092,-.29],...b,[x+r+.092,-.29]],col=j%2?pale:trim;
   for(let i=1;i<A.length;i++){
    quad(f.pt(M+A[i-1][0],A[i-1][1],z-.3),f.pt(M+A[i][0],A[i][1],z-.3),f.pt(M+A[i][0],A[i][1],z),f.pt(M+A[i-1][0],A[i-1][1],z),13,shade(col,.74));
    quad(f.pt(M+A[i-1][0],A[i-1][1],z),f.pt(M+A[i][0],A[i][1],z),f.pt(M+B[i][0],B[i][1],z),f.pt(M+B[i-1][0],B[i-1][1],z),13,col)
   }
  }
  // Wall around the outer arch, and the label moulding that drops at its ends.
  const e=arc(2.33,6.05);
  for(let i=1;i<e.length;i++)poly([e[i-1],e[i],[e[i][0],4.95],[e[i-1][0],4.95]],2.04,107,smlDressed[1],3.8);
  rect(s<0?-4.75:4.5,s<0?-4.5:4.75,-.6,4.95,2.0,107,smlDressed[1],3.8);
  strip([[x-2.2,3.05],[x-2.2,3.42],...arc(2.2,6.6).slice(1,-1).map(([u,h])=>[u,h+.03]),[x+2.2,3.42],[x+2.2,3.05]],.13,2.04,2.24,dark);
  for(let i=1;i<8;i++){const [u,h]=arc(1.98,3.4)[i*2];box(u,h-.05,.15,.13,1.42,.14,i%2?dark:pale)}
  for(const t of [-1,1]){
   // Iron lanterns on the jambs.
   const u=x+t*1.78;box(u,1.55,.17,.07,2.0,.3,[.13,.12,.1]);box(u,1.62,.13,.52,2.1,.13,[1.65,1.3,.72]);for(const h of [1.6,1.86,2.12])box(u,h,.16,.03,2.09,.15,[.13,.12,.1]);turned(u,2.165,6,[[2.14,.12,[.13,.12,.1]],[2.3,.06,[.13,.12,.1]],[2.55,.01,[.13,.12,.1]]])
  }
  // Slim shaft that carries an eight-sided domed turret.
  const T=s*4.8,z=2.5;
  turned(T,z,8,[[-1.2,.62],[.3,.62,trim],[.42,.5,pale],[.95,.48,trim],[1.05,.36,pale],[1.2,.18,pale],[4.0,.18,trim],[4.1,.27,pale],[4.25,.24,trim],[4.7,.55,dark],[4.85,.6,trim],[5.0,.6,pale],[5.02,.52,trim],[6.75,.52,shade(trim,.94)],[6.8,.66,pale],[7.0,.66,pale],[7.04,.56,dark],[7.45,.49,dark],[7.8,.3,dark],[8.0,.1,trim],[8.25,.13,pale],[8.45,.01,pale]]);
  for(let j=0;j<8;j++){const a=(j+.5)*PI/4,g=(j+1)*PI/4;turned(T+.53*Math.cos(a),z+.53*Math.sin(a),4,[[5.0,.055,pale],[6.75,.055,pale],[7.1,.05,trim],[7.4,.01,trim]]);
   for(const h of [5.1,5.93])for(const t of [-.13,.13]){const q=(e,y)=>P(T+.485*Math.cos(g)-Math.sin(g)*(t+e)*1,-(z+.485*Math.sin(g)+Math.cos(g)*(t+e)),y);quad(q(-.075,h),q(.075,h),q(.075,h+.66),q(-.075,h+.66),13,shade(dark,.62))}}
 }
 scholarPortal(lf);
 // Stepped parapet that climbs toward the turrets and the middle canopy.
 for(const s of [-1,1])for(let j=0;j<9;j++){const u=s*(.62+j*.42),h=6.62+(j===0||j===8?.42:j===1||j===7?.2:0);box(u,6.1,.4,h-6.1,1.8,.28,j%2?trim:pale);if(j%2===0)box(u,h,.16,.22,1.86,.16,pale)}
 half(0,2.24,[[5.55,.3],[5.6,.4,dark],[5.85,.42,trim],[5.95,.46,pale],[6.05,.46,pale],[6.12,.36,trim],[6.7,.32,trim],[6.8,.4,pale],[6.92,.36,trim],[7.3,.17,trim],[7.5,.05,pale],[7.62,.1,pale],[7.8,.01,pale]],8)
}

// The book tower: two broad shoulders with pierced parapets, a lower middle, and
// two unequal turrets. https://onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/intro
function sterlingTower(o){
 const plan=sterlingPlan();if(!plan)return false;
 const K=hallKit(o,0,sterlingStyle(plan)),{P,frame,wall,band,Y}=K,[id,stone,size]=smlWallStone,T=smlTop,foot=8.5;
 const u0=-16.6,u1=16.9,d0=51.7,d1=70.75,hall=13.65,brick=shade(stone,.98),M=[id,brick,size];
 const strip=(x,w=.86)=>({x,h:18.2,w,v:22.4,k:.85,n:1,cols:2,rows:15,trim:smlPale,ring:.15,proud:.05,back:.32,sill:0});
 for(const [a,b,to,wide] of [[[u0,d0],[u1,d0],[0,0],1],[[u0,d1],[u1,d1],[0,99],1],[[u0,d0],[u0,d1],[-99,60],0],[[u1,d0],[u1,d1],[99,60],0]]){
  const f=frame(a,b,to),l=f.len,side=wide?9.7:0,end=a[0]===u0&&b[0]===u0;
  const xs=wide?[-3,-2,-1,0,1,2,3].map(k=>l/2+k*1.86):[-2.5,-1.5,-.5,.5,1.5,2.5].map(k=>l/2+k*2.05);
  // The west end of the tower stands over the main reading room, so it starts above that ceiling.
  wall(f,side,l-side,end?hall:foot,T.stack,xs.map(x=>strip(x)),M);
  for(const x of xs)f.box(x,41.1,.7,.5,0,.07,smlTrim);
  for(let j=0;j<=xs.length;j++){const x=(j?xs[j-1]+(xs[1]-xs[0])/2:xs[0]-(xs[1]-xs[0])/2);f.box(x,16,.34,T.stack-15.4,0,.24,smlTrim);f.box(x,T.stack+.5,.22,.4,.02,.16,smlPale)}
  f.box(l/2,17.2,l-2*side,.35,0,.3,smlTrim);f.box(l/2,41.9,l-2*side,.22,0,.18,smlTrim);
  for(let j=0;j<(l-2*side)/.62;j++)f.box(side+.31+j*.62,42.5,.3,.42,0,.1,shade(smlWeathered,.85));
  f.box(l/2,T.stack-.05,l-2*side,.3,-.4,.6,smlPale);
  if(!wide){band(f,T.stack-.05,.2,.1,smlPale);continue}
  for(const m of [side/2,l-side/2]){
   // Shoulder, standing forward of the middle, with three lights and four piers.
   const out=.9,g=K.sub(f,m,out,side),low=a[1]===d0&&plan.local(g.pt(side/2,0,0).filter((_,k)=>k!==1))[0]<0?hall:foot,hs=[-1,0,1].map(k=>strip(side/2+k*1.75));
   wall(g,0,side,low,T.stack,hs,M);
   for(const x of [0,side]){const q=(z,h)=>g.pt(x,h,z);K.tile(q(0,low),q(-out,low),q(-out,T.pavilion),q(0,T.pavilion),[id,shade(brick,x?.86:.78),size],out,T.pavilion-low)}
   for(const k of [-1.5,-.5,.5,1.5]){const x=side/2+k*1.75;g.box(x,16,.36,T.pavilion-15.6,0,.3,smlTrim);g.box(x,T.pavilion+.3,.2,.55,.02,.2,smlPale)}
   g.box(side/2,17.2,side,.35,0,.36,smlTrim);
   for(const x of [1.0,side-1.0]){smlBlock(g,x,low,1.7,T.pavilion-low-6,0,.22,brick);g.box(x,T.pavilion-6.1,1.74,.24,0,.3,smlPale);g.box(x,29,1.86,.24,0,.4,smlPale);smlBlock(g,x,low,1.84,foot+20.5-low,.2,.18,brick)}
   // Pierced parapet: the sky shows through.
   for(const x of [.95,side-.95])smlBlock(g,x,T.stack,1.9,T.pavilion-T.stack,-.5,.5,brick);
   for(let j=0;j<4;j++)g.box(side/2,T.stack+.1+j*.55,side-3.6,.16,-.3,.3,smlTrim);
   for(let j=0;j<=12;j++)g.box(1.8+j*(side-3.6)/12,T.stack,.13,1.9,-.28,.26,smlPale);
   g.box(side/2,T.pavilion-.25,side+.1,.28,-.5,.62,smlPale)
  }
 }
 frame([-14.65,d0-.9],[-6.9,d0-.9],[0,0]).rect(0,7.75,foot,hall+.1,0,id,brick,size);
 // Solid sides of the shoulders, then the roof.
 for(const u of [u0,u1])for(const [a,b] of [[d0-.9,d0+4.2],[d1-4.2,d1+.9]]){const f=frame([u,a],[u,b],[u*9,60]);f.rect(0,f.len,T.stack-.2,T.pavilion,0,id,brick,size);f.rect(0,f.len,T.stack-.2,T.pavilion,-.5,id,shade(brick,.8),size);f.box(f.len/2,T.pavilion-.02,f.len,.2,-.55,.65,smlPale)}
 roof2([[u0,d0-.9],[u1,d0-.9],[u1,d1+.9],[u0,d1+.9]].map(q=>plan.at(...q)),Y+T.stack);
 const turned=(u,d,n,rows)=>smlTurned(P,u,d,n,rows),iron=[.13,.14,.14];
 // Copper-capped stair turret, and the taller one that carries the weathervane.
 turned(-4.7,56.4,8,[[T.stack,1.45],[45.9,1.45,brick],[46,1.55,smlPale],[46.2,1.55,smlPale],[46.25,1.3,brick],[47.1,1.26,brick],[47.2,1.45,smlTrim],[47.35,1.45,smlVerdigris],[48.2,.7,smlVerdigris],[49.0,.12,smlVerdigris],[50.6,.03,iron]]);
 turned(5.4,56.4,8,[[T.stack,2.1],[46.2,2.05,brick],[46.3,2.2,smlPale],[46.5,2.2,smlPale],[46.6,1.85,brick],[48.4,1.78,brick],[48.5,1.9,smlPale],[48.65,1.9,smlPale],[48.7,1.55,brick],[50.3,1.45,brick],[50.4,1.6,smlPale],[50.6,1.6,smlPale],[50.6,.1,smlVerdigris],[51.6,.07,iron],[54.6,.03,iron]]);
 for(let j=0;j<8;j++){const a=(j+.5)*PI/4,c=Math.cos(a),s=Math.sin(a);turned(5.4+1.55*c,56.4+1.55*s,4,[[48.6,.16,smlPale],[50.9,.13,smlPale],[51.6,.02,smlPale]]);turned(5.4+1.95*c,56.4+1.95*s,4,[[45.6,.18,smlTrim],[48.5,.15,smlTrim],[49.1,.02,smlTrim]])}
 for(let j=0;j<8;j++){const a=j*PI/4,q=(e,y,r)=>P(5.4+r*Math.cos(a)-e*Math.sin(a),56.4+r*Math.sin(a)+e*Math.cos(a),y);quad(q(-.24,48.95,1.7),q(.24,48.95,1.7),q(.24,50.1,1.6),q(-.24,50.1,1.6),13,[.13,.13,.12])}
 K.B(5.4,56.4,52.5,1.7,.05,.06,iron);K.B(5.4,56.4,52.1,.05,1.5,.06,iron);K.B(5.9,56.4,53.2,1.1,.05,.42,smlVerdigris);turned(5.4,56.4,6,[[51.5,.05,iron],[51.75,.26,smlVerdigris],[52,.05,iron]]);
 // Copper cresting on the machine room behind the parapet.
 K.B(.3,57.5,T.stack,5.6,5,1.2,shade(brick,.9),id);
 for(let j=-5;j<=5;j++)turned(.3+j*.5,55,4,[[44.5,.24,smlVerdigris],[44.85,.2,smlVerdigris],[45.1,.02,smlVerdigris]]);
 for(const s of [-1,1])turned(.3+s*2.8,55,6,[[44.3,.24,smlVerdigris],[45.5,.2,smlVerdigris],[45.7,.3,smlVerdigris],[46.3,.03,smlVerdigris]]);
 return true
}
