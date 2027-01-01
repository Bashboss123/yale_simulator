// The Shops at Yale on Broadway and York Street, one real frontage at a time.
// Addresses: theshopsatyale.com/listings. Building descriptions: New Haven
// Building Archive (nhba.yale.edu) for 29-45, 43, 57, 65 and 77 Broadway.
// sweetgreen, bluemercury, the D.W. Flint building and Campus Customs follow
// photographs supplied with the project. Lettering is plain type, not logos.
const bwSignLayer=113,bwRoomLayer=114,bwClay=115;
// Text, metres wide and high on the wall, letter colour, optional edge colour and font.
const bwSigns=[
 ['sweetgreen',5.3,.95,'#13241d','#4fc08d','bold 58px "Avenir Next","Trebuchet MS",Verdana,sans-serif'],
 ['URBAN OUTFITTERS',8.6,.9,'#ffffff','','bold 52px Helvetica,Arial,sans-serif'],
 ['bluemercury',5.5,1.05,'#ffffff','#2f6fb5','58px Helvetica,Arial,sans-serif'],
 ['campus customs',4.6,.66,'#ffffff','','bold 52px Georgia,serif'],
 ['D. W. FLINT',3.7,.62,'#7d6646','','bold 52px "Times New Roman",serif'],
 ['Blue Jay Cleaners',5.2,.78,'#ffffff','','italic bold 54px Verdana,sans-serif'],
 ['Bobbi’s Pizza',4.3,.78,'#fff4e2','','bold 54px Georgia,serif'],
 ['THE YALE BOOKSTORE',8.2,.68,'#ffffff','','52px Georgia,serif']
];
const bwLabels=[
 ['PAPER SOURCE',3.7,.48,'#fff8ea','','bold 26px Georgia,serif'],
 ['J.CREW',3.1,.62,'#f6f1e4','','28px "Times New Roman",serif'],
 ['makeup · skincare · spa',4.6,.4,'#eef2f4','','25px Helvetica,sans-serif'],
 ['BROADWAY HAIR',1.15,.34,'#b3242c','','bold 26px Helvetica,sans-serif'],
 ['lululemon',3.9,.62,'#ffffff','','28px Helvetica,sans-serif'],
 ['Barnes & Noble',3.4,.44,'#ffffff','','bold 26px Georgia,serif'],
 ['campus customs',1.2,.32,'#ffffff','','bold 26px Georgia,serif'],
 ['Alterations & repairs',1.7,.26,'#fff3c4','','bold 24px Verdana,sans-serif']
];
function bwLetter(g,[text,w,h,fill,edge,font],x,y,W,H){
 // Undo the stretch between the sheet and the wall, so type keeps its shape.
 g.save();g.beginPath();g.rect(x,y,W,H);g.clip();g.translate(x+W/2,y+H*.52);
 g.font=font;g.textAlign='center';g.textBaseline='middle';
 const s=(W/w)/(H/h),room=W*.95/s;g.scale(s,1);
 if(edge){g.fillStyle=edge;for(let i=1;i<6;i++)g.fillText(text,i,i,room)}
 g.fillStyle=fill;g.fillText(text,0,0,room);g.restore()
}
function broadwaySigns(){
 const g=canvas(512).getContext('2d');bwSigns.forEach((s,i)=>bwLetter(g,s,0,i*64,512,64));
 return g.getImageData(0,0,512,512).data
}
// Pale running-bond brick, 1.6 m to a side. Walls and sidewalks add the clay color.
function bwBrickTile(){
 const g=canvas(512).getContext('2d'),rnd=(a,b)=>{const v=Math.sin(a*91.7+b*47.3)*43758.5;return v-Math.floor(v)};
 g.fillStyle='#a9a7a2';g.fillRect(0,0,512,512);
 const h=512/24;
 for(let j=0;j<24;j++)for(let i=0;i<9;i++){
  const v=148+rnd(i%8,j)*72-(rnd(i%8+9,j)>.93?46:0),x=i*64-(j%2)*32,y=j*h;
  g.fillStyle='rgb('+[v,v*.985,v*.965].map(Math.round)+')';g.fillRect(x+1.3,y+1.3,61.4,h-2.6);
  g.fillStyle='#ffffff2b';g.fillRect(x+1.3,y+1.3,61.4,2);g.fillStyle='#00000026';g.fillRect(x+1.3,y+h-3.3,61.4,2);
  for(let k=0;k<5;k++){g.fillStyle=k%2?'#0000001c':'#ffffff20';g.fillRect(x+3+rnd(k+i,j)*50,y+3+rnd(i,k+j)*12,4+rnd(k,j)*7,2)}
 }
 return g.getImageData(0,0,512,512).data
}
// Rooms seen through the glass: a technology store and a salad counter.
function broadwayRooms(){
 const g=canvas(512).getContext('2d');
 const poly=(col,...p)=>{g.fillStyle=col;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()},box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 box(0,0,512,256,'#8f9395');poly('#d9dbd9',[0,0],[512,0],[400,86],[112,86]);poly('#b9bbb8',[0,256],[512,256],[400,176],[112,176]);
 poly('#a4a8a9',[0,0],[112,86],[112,176],[0,256]);poly('#a4a8a9',[512,0],[400,86],[400,176],[512,256]);box(112,86,288,90,'#c3c5c2');
 for(let j=0;j<4;j++)for(const s of [-1,1])for(const k of [.32,.72]){const y=8+j*19,q=1-y/170,x=256+s*k*250*q;poly('#ffffff',[x-46*q,y],[x+46*q,y],[x+42*q,y+9],[x-42*q,y+9])}
 for(const s of [-1,1]){for(let i=0;i<3;i++){const x=256+s*(244-i*34),q=.95-i*.16,y=118;box(x-13*q,y-34*q,26*q,46*q,['#2d5fa8','#f1efe6','#9d3e5c'][i])}poly('#c89a62',[256+s*250,190],[256+s*146,150],[256+s*146,155],[256+s*250,199])}
 for(let i=0;i<5;i++)box(136+i*52,102,34,22,i%2?'#1c1f22':'#2b3034');
 for(const [y,q] of [[168,.55],[190,.78],[220,1.1]])for(const k of [-1,-.34,.34,1]){
  const x=256+k*168*q,w=74*q;box(x-w/2,y,w,7*q,'#d8b07a');for(const s of [-1,1])box(x+s*(w/2-4*q)-2*q,y+6*q,4*q,24*q,'#b98d57');
  for(let i=-1;i<2;i++)box(x+i*20*q-6*q,y-8*q,12*q,8*q,i?'#20252a':'#dfe6ea')
 }
 // Warm oak, green planting and a long serving line.
 box(0,256,256,256,'#cdb48c');box(0,256,256,64,'#efe6d2');for(let i=0;i<9;i++)box(i*30,262,3,46,'#b7996c');
 for(let i=0;i<4;i++){box(20+i*62,256,2,42,'#333');g.fillStyle='#fff3c8';g.beginPath();g.arc(21+i*62,304,11,0,7);g.fill()}
 box(0,330,256,40,'#f7f3e8');for(let i=0;i<6;i++){box(8+i*42,338,34,3,'#3c5a45');box(8+i*42,345,26,2,'#8fa394');box(8+i*42,351,30,2,'#8fa394')}
 box(0,384,256,34,'#5f8a5c');for(let i=0;i<26;i++){g.fillStyle=['#7fb05f','#d8593c','#f0c04a','#476f3e','#e9e2cf'][i*7%5];g.beginPath();g.arc(6+i*10,390+i%3*3,6,0,7);g.fill()}
 box(0,404,256,60,'#b98a55');for(let i=0;i<13;i++)box(i*20,404,2,60,'#9c7040');box(0,464,256,48,'#a59a88');
 for(let i=0;i<3;i++){box(24+i*84,440,48,6,'#d9b27c');box(46+i*84,446,4,40,'#59646a');for(const s of [0,62])box(12+i*84+s,456,14,30,'#6d8f63')}
 bwLabels.forEach((s,i)=>bwLetter(g,s,256,256+i*32,256,32));
 return g.getImageData(0,0,512,512).data
}
function bwFrame(o,e,l,r){
 let a=o.p[e],b=o.p[(e+1)%o.p.length];
 const probe=landmarkFace(a,b,0),[X,,Z]=probe.pt(probe.len/2,0,.15);if(inside([X,Z],o.p))[a,b]=[b,a];
 const L=dist(a,b),at=t=>[a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L];
 if(l<0)l+=L;if(r<=0)r+=L;
 const A=at(l),B=at(r),m=landmarkFace(A,B,0).pt((r-l)/2,0,.6),y=ground(m[0],m[2]);
 group(m[0],m[2]);return Object.assign(landmarkFace(A,B,y),{y,A,B})
}
// Everything a frontage is made of, in metres from its left end as seen from the street.
function bwKit(f){
 const L=f.len,face=(l,r,h,k,d,t,c=white,s=1.6)=>f.face((l+r)/2,h,r-l,k-h,d,t,c,t===13?1:(r-l)/s,t===13?1:(k-h)/s);
 const slab=(l,r,h,k,z,d,c,t=13)=>f.block((l+r)/2,h,r-l,k-h,z,d,c,t);
 const map=(l,r,h,k,d,id,u,v,w,q,c=white)=>{for(const [i,j] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(f.pt(l+(r-l)*i,h+(k-h)*j,d),u+w*i,v+q*(1-j),id,c)};
 const sign=(row,u,h,d,scale=1)=>{const [,w,k]=bwSigns[row];map(u-w*scale/2,u+w*scale/2,h,h+k*scale,d,bwSignLayer,.002,row/8+.002,.996,.121)};
 const label=(row,u,h,d,scale=1)=>{const [,w,k]=bwLabels[row];map(u-w*scale/2,u+w*scale/2,h,h+k*scale,d,bwRoomLayer,.502,.5+row/16+.001,.496,.0605)};
 // Clear glass over a room, or dark glass that lightens toward the sky.
 const glass=(l,r,h,k,d,lo=[.075,.095,.115],hi=[.36,.45,.53])=>{for(const [i,j] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(f.pt(l+(r-l)*i,h+(k-h)*j,d),0,0,13,j?hi:lo)};
 const frame=(l,r,h,k,z,w,d,c)=>{slab(l,l+w,h,k,z,d,c);slab(r-w,r,h,k,z,d,c);slab(l+w,r-w,h,h+w,z,d,c);slab(l+w,r-w,k-w,k,z,d,c)};
 const window=(u,h,w,v,d,trim,sash=[.09,.1,.11],arch=0)=>{
  slab(u-w/2-.12,u+w/2+.12,h-.17,h,d-.05,.2,trim);
  glass(u-w/2,u+w/2,h,h+v,d+.015);frame(u-w/2,u+w/2,h,h+v,d,.06,.07,sash);slab(u-w/2,u+w/2,h+v*.5-.03,h+v*.5+.03,d,.09,sash);
  if(!arch){slab(u-w/2-.14,u+w/2+.14,h+v,h+v+.24,d-.05,.17,trim);return}
  const n=8,p=(i,R,z)=>{const A=PI*i/n;return f.pt(u-(w/2+R)*Math.cos(A),h+v+(arch+R)*Math.sin(A),z)};
  for(let i=0;i<n;i++){quad(p(i,0,d+.02),p(i+1,0,d+.02),f.pt(u,h+v,d+.02),f.pt(u,h+v,d+.02),13,[.33,.42,.5]);quad(p(i,0,d+.12),p(i+1,0,d+.12),p(i+1,.24,d+.12),p(i,.24,d+.12),13,trim);quad(p(i,.24,d),p(i+1,.24,d),p(i+1,.24,d+.12),p(i,.24,d+.12),13,shade(trim,.85))}
 };
 const awning=(l,r,h,rise,out,c)=>{
  quad(f.pt(l,h,out),f.pt(r,h,out),f.pt(r,h+rise,.16),f.pt(l,h+rise,.16),13,c);face(l,r,h-.24,h,out,13,shade(c,.92));
  quad(f.pt(l,h-.01,out),f.pt(r,h-.01,out),f.pt(r,h+rise-.02,.16),f.pt(l,h+rise-.02,.16),13,shade(c,.5));
  for(const u of [l,r])quad(f.pt(u,h,out),f.pt(u,h,.16),f.pt(u,h+rise,.16),f.pt(u,h+rise,.16),13,shade(c,.75))
 };
 // Double doors with long pulls.
 const doors=(u,w,h,v,d,c,pull=[.75,.76,.74])=>{
  for(const s of [-1,1]){const l=s<0?u-w/2:u,r=l+w/2;frame(l,r,h,h+v,d,.085,.06,c);slab(u+s*.13-.02,u+s*.13+.02,h+v*.36,h+v*.62,d+.06,.06,pull)}
  slab(u-w/2-.1,u+w/2+.1,h-.1,h+.02,d-.3,.75,[.6,.58,.54])
 };
 const dentils=(l,r,h,z,c,step=.42)=>{const n=Math.round((r-l)/step);for(let i=0;i<n;i++)slab(l+(i+.25)*(r-l)/n,l+(i+.72)*(r-l)/n,h,h+.2,z,.16,c)};
 // A parapet that is seen from behind as well.
 const parapet=(pts,z,d,c,t,cap)=>{
  for(let i=1;i<pts.length;i++){
   const [l,h]=pts[i-1],[r,k]=pts[i],b=pts.base;
   for(const e of [z+d,z-.12])for(const [u,v] of [[l,b],[r,b],[r,k],[r,k],[l,h],[l,b]])vertex(f.pt(u,v,e),u/1.6,-v/1.6,t,shade(c,e>z?1:.7));
   const q=(u,v,e)=>f.pt(u,v,e);
   quad(q(l,h+.13,z+d+.09),q(r,k+.13,z+d+.09),q(r,k+.13,z-.2),q(l,h+.13,z-.2),13,cap);
   quad(q(l,h-.02,z+d+.09),q(r,k-.02,z+d+.09),q(r,k+.13,z+d+.09),q(l,h+.13,z+d+.09),13,shade(cap,.9));
   quad(q(l,h-.02,z-.2),q(r,k-.02,z-.2),q(r,k+.13,z-.2),q(l,h+.13,z-.2),13,shade(cap,.7))
  }
 };
 return {L,face,slab,map,sign,label,glass,frame,window,awning,doors,dentils,parapet}
}
function bwStop(f,u,name,street,kind){
 const at=d=>{const [x,,z]=f.pt(u,0,d);return [x,z]};
 const eye=[4.6,3.9,3.2,2.6].map(at).find(p=>!heightAt(...p)&&!vehicleAt(...p))||at(3);
 shopStops.push({name,street,eye,target:at(.45),kind})
}
const bwBrick=108,bwPink=[1.2,.8,.69],bwRed=[.76,.36,.28],bwOrange=[1,.56,.36],bwTan=[.9,.63,.45],bwRust=[.93,.45,.31],bwLime=[.83,.79,.7],bwAlu=[.6,.63,.65],bwInk=[.07,.075,.08];
// 1 Broadway: a rounded brick corner with a limestone lintel and a hedge on the roof.
function sweetgreen(o){
 const Y=ground(-97.9,26.6),top=6.05,cx=-97.9,cz=20.98,R=4.87,lim=.927;
 group(cx,cz+R);
 const P=(t,r,h)=>[cx+r*Math.sin(t),Y+h,cz+r*Math.cos(t)],n=16,T=i=>-lim+2*lim*i/n;
 const ring=(r,h,k,c,id=13)=>{for(let i=0;i<n;i++)for(const [q,v] of [[0,h],[1,h],[1,k],[1,k],[0,k],[0,h]])vertex(P(T(i+q),r,v),(i+q)*R*2*lim/n/1.6,-v/1.6,id,c)};
 const lid=(r,s,h,c)=>{for(let i=0;i<n;i++)quad(P(T(i),r,h),P(T(i+1),r,h),P(T(i+1),s,h),P(T(i),s,h),13,c)};
 ring(R,3.72,top,bwPink,bwBrick);
 ring(R+.16,2.98,3.72,bwLime);lid(R+.16,R-.2,3.72,shade(bwLime,1.1));lid(R+.16,R-.25,2.98,shade(bwLime,.6));ring(R+.24,3.6,3.76,shade(bwLime,1.1));
 ring(R+.2,top,top+.26,shade(bwLime,1.08));lid(R+.2,R-.5,top+.26,shade(bwLime,1.15));ring(R+.08,top-.16,top,bwLime);
 // The entrance sits back under the lintel: four glass bays, doors in the middle.
 const g=R-.2,cut=[-lim+.2,-.44,-.2,0,.2,.44,lim-.2];
 for(let i=0;i<6;i++){
  const a=cut[i],b=cut[i+1];
  for(const [q,v] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(P(a+(b-a)*q,g,.04+2.98*v),.004+.49*((i%3+q)/3),.998-.49*v,bwRoomLayer,[.46,.49,.5])
 }
 const post=(t,w,h,k,c,r=g)=>{const s=w/2/r;quad(P(t-s,r+.07,h),P(t+s,r+.07,h),P(t+s,r+.07,k),P(t-s,r+.07,k),13,c);for(const e of [-1,1])quad(P(t+e*s,r-.03,h),P(t+e*s,r+.07,h),P(t+e*s,r+.07,k),P(t+e*s,r-.03,k),13,shade(c,.75))};
 const bar=(a,b,h,k,c)=>{for(let i=0;i<4;i++){const l=a+(b-a)*i/4,r=a+(b-a)*(i+1)/4;quad(P(l,g+.08,h),P(r,g+.08,h),P(r,g+.08,k),P(l,g+.08,k),13,c)}};
 const steel=[.8,.82,.82];
 for(const t of cut)post(t,.1,.02,3.05,steel);
 for(const t of [-.2+.012,-.012,.012,.2-.012])post(t,.13,.04,2.5,[.93,.94,.93]);
 bar(cut[0],cut[6],2.5,2.6,steel);bar(cut[0],cut[6],.02,.2,shade(steel,.8));bar(-.2,.2,2.4,2.5,[.93,.94,.93]);
 for(const s of [-1,1]){post(s*.03,.045,.95,1.6,[.75,.5,.27],g+.1)}
 // Curved lettering stands off the brick.
 const span=.5;for(let i=0;i<14;i++)for(const [q,v] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(P(-span+2*span*(i+q)/14,R+.09,3.98+.87*v),.002+.996*(i+q)/14,.002+.121*(1-v),bwSignLayer,white);
 // Brick piers on granite feet where the curve meets the straight walls.
 for(const s of [-1,1]){
  const [x,,z]=P(s*lim,R,0),a=s*lim*.55;
  cube(x,Y-.5,z,1.32,1.1,1.25,13,[.66,.63,.6],a);cube(x,Y+.75,z,1.24,1,2.2,bwBrick,bwPink,a);cube(x,Y+2.95,z,1.38,1.14,.24,13,bwLime,a);
  cube(x,Y+3.19,z,.92,.92,top-3.19+.2,bwBrick,bwPink,a);cube(x,Y+top+.2,z,1.12,1.12,.34,13,shade(bwLime,1.1),a);
  for(const h of [3.9,5.2])cube(x,Y+h,z,.97,.97,.17,13,bwLime,a);
  cube(x+.1*s,Y+2.1,z+.52,.17,.12,.42,13,[1.3,1.25,1.1],a)
 }
 // The straight walls on Broadway and York carry windows, mint awnings and the hedge.
 for(const [e,l,r,name] of [[0,-8.4,-.35,1],[3,.35,8.2,1]]){
  const f=bwFrame(o,e,l,r),K=bwKit(f),L=K.L,H=Y+top-f.y,N=2,w=L/N;
  K.face(0,L,3.05,H,.13,bwBrick,bwPink);K.slab(0,L,3.02,3.24,.1,.12,bwLime);K.slab(0,L,H,H+.26,-.5,.75,shade(bwLime,1.08));K.face(0,L,-.9,.42,.14,13,[.7,.67,.62]);
  for(let i=0;i<=N;i++){const u=clamp(i*w,.3,L-.3);K.slab(u-.3,u+.3,-.6,H,.04,.2,bwPink,bwBrick);K.slab(u-.34,u+.34,-.6,.75,.04,.26,[.66,.63,.6])}
  for(let i=0;i<N;i++){
   const a=i*w+.32,b=(i+1)*w-.32;
   K.map(a,b,.42,3.02,.12,bwRoomLayer,.004,.504,.49,.49,[.56,.58,.58]);K.frame(a,b,.42,3.02,.12,.08,.08,[.8,.82,.82]);K.slab((a+b)/2-.04,(a+b)/2+.04,.42,3.02,.12,.08,[.8,.82,.82]);
   K.awning(a-.1,b+.1,2.72,.86,1.18,[.56,.83,.69])
  }
 }
 bwHedge(o,Y+top+.24,cx,cz,R,lim);
 // Green chairs, small tables and a white planter by the door.
 const [px,,pz]=P(-.4,R+.75,0),pot=(a,b,h)=>[px+a,ground(px,pz)+.08+h,pz+b];smlTurned(pot,0,0,12,[[0,.2],[.86,.31,[.86,.86,.84]],[.84,.27,[.7,.7,.68]],[.8,.02,[.2,.16,.12]]]);prop(px,pz,1,0,.6,.6,.86);
 {const [x,,z]=P(.42,R+3.1,0),y=ground(x,z)+.08;cube(x,y,z,.62,.2,2.1,13,bwInk,.1);cube(x,y+.62,z+.02,.5,.2,1.3,13,[.7,.78,.84],.1);cube(x,y+.9,z+.03,.4,.2,.72,13,[.33,.55,.62],.1);cube(x,y+2.1,z,.3,.14,.24,13,[.12,.26,.5],.1);prop(x,z,1,0,.62,.3,2.1)}
 for(const [x,z] of [[-103.6,24.7],[-106.2,21.5],[-91.9,22.5],[-90.2,19.4]])bwCafe(x,z,[.36,.5,.22]);
 const f=bwFrame(o,1,1,3.9);shopStops.push({name:'sweetgreen',street:'1 Broadway',eye:[cx+.4,cz+R+5.2],target:[cx,cz+R]})
}
function bwHedge(o,h,cx,cz,R,lim){
 const runs=[];for(let i=0;i<=8;i++){const t=-lim+2*lim*i/8;runs.push([cx+(R-.55)*Math.sin(t),cz+(R-.55)*Math.cos(t)])}
 const a=o.p[0],b=o.p[1],c=o.p[3],d=o.p[4],in_=(p,q,s,e)=>{const L=dist(p,q),x=(q[0]-p[0])/L,z=(q[1]-p[1])/L;return [p[0]+x*s+z*e,p[1]+z*s-x*e]};
 const line=[in_(b,a,8,-.6),in_(b,a,.6,-.6),...runs,in_(c,d,.6,.6),in_(c,d,8,.6)];
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[X,Z]=line[i],L=Math.hypot(X-x,Z-z);if(L<.05)continue;
  const nx=-(Z-z)/L*.36,nz=(X-x)/L*.36,H=h+.78,u=(X-x)/L*.09,w=(Z-z)/L*.09,q=(k,v,e)=>[(k?X+u:x-u)+nx*e,v,(k?Z+w:z-w)+nz*e];
  for(const e of [-1,1])quad(q(0,h-.1,e),q(1,h-.1,e),q(1,H,e),q(0,H,e),13,e>0?[.1,.24,.07]:[.07,.17,.05]);
  quad(q(0,H,1),q(1,H,1),q(1,H,-1),q(0,H,-1),13,[.15,.32,.1]);
  const side=unit3([nx,0,nz]);for(const e of [-1,1])leafyPatch(q(0,h,e),q(1,h,e),q(1,H,e),q(0,H,e),side.map(v=>v*e),[.3,.46,.24],{size:.2,rise:.2,way:[0,.5,0]});
  leafyPatch(q(0,H,1),q(1,H,1),q(1,H,-1),q(0,H,-1),[0,1,0],[.36,.54,.28],{size:.2,rise:.25})
 }
}
function bwCafe(x,z,c){
 if(heightAt(x,z))return;group(x,z);const y=ground(x,z)+.1,B=(u,v,h,w,l,H,C)=>cube(x+u,y+h,z+v,w,l,H,13,C);
 B(0,0,0,.34,.34,.03,bwInk);B(0,0,.03,.05,.05,.7,bwInk);B(0,0,.72,.66,.66,.035,shade(c,1.1));prop(x,z,1,0,.6,.6,.75);
 for(const s of [-1,1]){B(s*.62,0,.43,.42,.42,.035,c);B(s*.82,0,.46,.04,.4,.42,c);for(const u of [-.17,.17])for(const v of [-.17,.17])B(s*.62+u,v,0,.035,.035,.43,shade(c,.75));prop(x+s*.62,z,0,-s,.42,.42,.45,true)}
}
// 41 to 49 Broadway: bluemercury's white panels beside the D.W. Flint building.
function bwFlint(o){
 {
  const f=bwFrame(o,0,12.3,0),K=bwKit(f),L=K.L,H=7.1,panel=[.93,.94,.95],seam=[.62,.65,.67];
  K.slab(0,L,-.9,H,-.1,.42,panel);K.slab(0,L,H,H+.1,-.3,.68,[.8,.82,.83]);
  for(const h of [1.55,3.3,5.2])K.face(0,L,h,h+.025,.327,13,seam);for(const u of [1.25,L*.52,L-1.3])K.face(u,u+.025,3.3,H,.327,13,seam);
  K.map(1.35,L-1.35,.18,3.1,.33,48+5,0,0,1,1,[.8,.84,.88]);K.frame(1.35,L-1.35,.15,3.12,.3,.09,.1,[.3,.33,.35]);K.doors(L*.5,1.7,.15,2.5,.36,[.28,.31,.33]);
  for(const u of [L*.5-.95,L*.5+.95])K.slab(u-.04,u+.04,.15,3.12,.32,.09,[.3,.33,.35]);
  K.awning(.5,L-.5,3.05,.85,1.35,[.31,.39,.44]);K.label(2,L/2,2.83,1.36);K.sign(2,L/2,4.7,.42);
  bwStop(f,L/2,'bluemercury','45 Broadway')
 }
 const f=bwFrame(o,0,0,12.25),K=bwKit(f),L=K.L,white=[.84,.79,.68],eave=5.35;
 K.face(0,L,-.9,eave,.1,bwBrick,bwTan);
 for(const u of [.32,L/2,L-.32]){K.slab(u-.32,u+.32,-.9,eave,.05,.22,bwTan,bwBrick);K.slab(u-.36,u+.36,-.9,.3,.05,.28,white);K.slab(u-.36,u+.36,4.2,4.42,.05,.27,white)}
 [[.64,L/2-.32,6,'Bobbi’s Pizza','51 Broadway',[.43,.27,.55]],[L/2+.32,L-.64,5,'Blue Jay Cleaners','49 Broadway',[.08,.2,.44]]].forEach(([l,r,row,name,street,board],k)=>{
  const w=r-l,m=(l+r)/2,door=1.9,x=k?l+1.15:r-1.15;
  if(k)K.glass(l,r,.25,3.3,.16,[.16,.18,.2],[.42,.52,.6]);else K.map(l,r,.25,3.3,.16,bwRoomLayer,.004,.504,.49,.49,[.6,.61,.6]);
  K.frame(l,r,.22,3.32,.15,.09,.1,bwAlu);for(let i=1;i<4;i++)K.slab(l+w*i/4-.035,l+w*i/4+.035,.25,3.3,.15,.09,bwAlu);
  for(const h of [.95,2.55])K.slab(l,r,h,h+.07,.15,.09,bwAlu);K.doors(x,door,.22,2.35,.2,bwAlu);
  K.slab(l+.1,r-.1,3.42,4.18,.1,.16,board);K.sign(row,m,3.42,.275,Math.min(1,(w-.4)/bwSigns[row][1]));
  if(k)K.label(7,l+w*.76,1.5,.27);bwStop(f,x,name,street)
 });
 // Limestone cornice on dentils, then the brick parapet with its name stone.
 K.slab(0,L,4.55,4.75,.05,.2,white);K.dentils(0,L,4.86,.1,white);K.slab(0,L,5.08,eave,.05,.5,white);
 const pts=[[0,6.35],[L*.24,6.35],[L*.3,6.95],[L*.36,7.3],[L*.42,7.75],[L*.58,7.75],[L*.64,7.3],[L*.7,6.95],[L*.76,6.35],[L,6.35]];pts.base=eave;K.parapet(pts,0,.16,bwTan,bwBrick,white);
 K.slab(L/2-2.05,L/2+2.05,6.05,7.05,.1,.12,white);K.sign(4,L/2,6.24,.235);
 for(const s of [-1,1])K.slab(L/2+s*2.35-.16,L/2+s*2.35+.16,5.75,7.2,.1,.09,white)
}
// 57 Broadway: three red-brick storeys under a curved gable, black shopfront below.
function bwCustoms(o){
 const f=bwFrame(o,2,0,0),K=bwKit(f),L=K.L,H=o.h,stone=[.52,.4,.34],n=4;
 K.face(0,L,3.7,H,.1,bwBrick,bwRust);K.face(0,L,-.9,3.8,.08,13,bwInk);
 for(const u of [.3,L-.3])K.slab(u-.3,u+.3,3.7,H+.2,.06,.17,bwRust,bwBrick);
 for(let i=0;i<n;i++){const u=L*(i+.5)/n;K.window(u,4.75,1.05,1.95,.11,stone);K.window(u,7.85,1.05,1.9,.11,stone);if(i===1||i===2)K.window(u,10.6,1,1.1,.11,stone,bwInk,.5);else K.window(u,10.5,.95,1.25,.11,stone)}
 for(const h of [4.15,7.2,10.05])K.slab(0,L,h,h+.13,.08,.1,shade(stone,.9));
 const pts=[];for(let i=0;i<=16;i++){const x=i/16,b=Math.max(0,1-Math.abs(x-.5)/.32);pts.push([x*L,H+.35+1.75*b*b*(3-2*b)])}pts.base=H-.1;K.parapet(pts,0,.14,bwRust,bwBrick,[.45,.24,.19]);
 K.dentils(.6,L-.6,H-.28,.1,stone,.5);
 // Shopfront: black cast columns, clothing windows and a deep fascia.
 K.slab(0,L,3.05,3.95,.05,.62,bwInk);K.slab(-.05,L+.05,3.92,4.06,.05,.74,[.13,.14,.14]);K.sign(3,L/2,3.2,.69);
 const bays=4,w=L/bays;
 for(let i=0;i<=bays;i++){const u=clamp(i*w,.16,L-.16);K.slab(u-.15,u+.15,-.5,3.05,.1,.36,bwInk);K.slab(u-.2,u+.2,-.5,.4,.1,.42,[.12,.12,.12])}
 for(let i=0;i<bays;i++){
  const l=i*w+.15,r=(i+1)*w-.15;
  if(i===1){K.map(l,r,.1,3.02,.14,50,0,0,1,1,[.45,.46,.47]);K.doors((l+r)/2,1.7,.1,2.5,.18,bwInk,[.8,.62,.3]);continue}
  K.map(l,r,.55,3.02,.2,50,0,0,1,1);K.face(l,r,-.5,.55,.22,13,[.1,.1,.105]);K.frame(l,r,.5,3.05,.2,.07,.09,bwInk);windowDisplay((dx,h,W,V,d,D,c)=>f.block((l+r)/2+dx,h,W,V,d,D,c),f,(l+r)/2,0,r-l,'A',i)
 }
 // Two signs hang over the sidewalk.
 for(const [u,row,h,col] of [[L*.2,3,4.7,[.93,.92,.88]],[L*.45,6,2.5,[.08,.1,.14]]]){
  const [,w,k]=bwLabels[row],a=u;K.slab(a-.03,a+.03,h+k+.18,h+k+.23,.1,w+.5,bwInk);
  for(const s of [-1,1]){
   const q=(d,v)=>f.pt(a+s*.035,h-.08+(k+.16)*v,.45+(w+.1)*d),z=(d,v)=>f.pt(a+s*.045,h+k*v,.5+w*d);
   quad(q(0,0),q(1,0),q(1,1),q(0,1),13,col);
   for(const [i,j] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(z(s<0?1-i:i,j),.502+.496*(s<0?i:i),.501+row/16+.0605*(1-j),bwRoomLayer,white)
  }
 }
 bwStop(f,L*.375,'Campus Customs','57 Broadway')
}
// 65 Broadway: a flat limestone frame around one sheet of glass.
function bwApple(o){
 const f=bwFrame(o,0,0,0),K=bwKit(f),L=K.L,H=7,stone=[.76,.75,.71],steel=[.66,.68,.69],l=1.25,r=L-1.25,h=5;
 K.slab(0,l,-.9,H,-.1,.36,stone);K.slab(r,L,-.9,H,-.1,.36,stone);K.slab(l,r,h,H,-.1,.36,stone);K.slab(0,L,H,H+.06,-.4,.68,shade(stone,.9));
 for(const y of [1.4,3.2,5.1])for(const [a,b] of y>5?[[0,L]]:[[0,l],[r,L]])K.face(a,b,y,y+.02,.266,13,shade(stone,.7));for(let i=1;i<6;i++)K.face(L*i/6,L*i/6+.02,h,H,.266,13,shade(stone,.72));
 K.map(l,r,.06,h,.03,bwRoomLayer,.002,.002,.996,.496,[1.02,1.03,1.04]);K.face(l,r,-.9,.06,.05,13,[.5,.5,.49]);K.frame(l,r,.04,h,.04,.07,.2,steel);
 for(const t of [.2,.38,.62,.8])K.slab(l+(r-l)*t-.018,l+(r-l)*t+.018,.06,h,.04,.14,steel);K.slab(l+(r-l)*.38,l+(r-l)*.62,2.72,2.8,.04,.16,steel);
 for(const s of [-1,1])K.slab(L/2+s*.14-.02,L/2+s*.14+.02,.9,1.75,.1,.12,steel);
 // A plain fruit shape with a leaf, lit from behind.
 const glow=[1.7,1.75,1.8],q=(u,v)=>f.pt(L/2+u,3.85+v,.22),c=a=>[(.46+.05*Math.cos(2*a))*Math.sin(a),.44*Math.cos(a)-(Math.abs(Math.sin(a/1))<.35&&Math.cos(a)>0?.09*(1-Math.abs(Math.sin(a))/.35):0)];
 for(let i=0;i<20;i++){const a=c(i*PI/10),b=c((i+1)*PI/10);quad(q(...a),q(...b),q(0,0),q(0,0),13,glow)}
 quad(q(.02,.46),q(.2,.52),q(.24,.74),q(.06,.68),13,glow);
 bwStop(f,L/2,'Apple','65 Broadway')
}
// 43, 37 and 29 Broadway read as three fronts on one Yale building.
function bwTrio(o){
 {// Dark metal and glass, two storeys, with white block letters between them.
  const f=bwFrame(o,1,0,13.4),K=bwKit(f),L=K.L,H=o.h,dark=[.2,.215,.23],mull=[.34,.36,.38],m=5;
  K.slab(0,L,-.9,H,-.1,.24,dark);K.slab(0,L,H,H+.25,-.4,.75,shade(dark,1.3));
  const w=(L-.8)/m;
  for(let i=0;i<m;i++){
   const l=.4+i*w,r=l+w;
   K.glass(l,r,4.95,10.9,.16,[.14,.18,.21],[.45,.55,.63]);if(i===2)K.map(l,r,.1,3.55,.16,50,0,0,1,1,[.5,.53,.56]);else K.map(l,r,.3,3.55,.16,50,0,0,1,1,[.94,.95,.96]);
   for(const u of [l,r])K.slab(u-.05,u+.05,.1,10.95,.12,.16,mull);for(const u of [l+w/3,l+w*2/3])K.slab(u-.02,u+.02,4.95,10.9,.14,.08,mull);
   for(const h of [6.4,7.9,9.4,10.9])K.slab(l,r,h,h+.05,.14,.08,mull);if(i!==2){K.slab(l,r,.1,.32,.12,.14,dark);windowDisplay((dx,h,W,V,d,D,c)=>f.block((l+r)/2+dx,h,W,V,d-.06,D,c),f,(l+r)/2,0,w-.3,'A',i+2)}
  }
  K.slab(.2,L-.2,3.55,4.95,.1,.2,[.27,.285,.3]);for(let i=0;i<34;i++)K.slab(.4+i*(L-.8)/34,.44+i*(L-.8)/34,3.62,4.88,.3,.03,[.19,.2,.215]);
  K.sign(1,L/2,3.8,.42,1.15);K.doors(L/2,1.9,.1,2.7,.2,mull);bwStop(f,L/2,'Urban Outfitters','43 Broadway')
 }
 {// Red brick laid in patterns between Ionic pilasters.
  const f=bwFrame(o,1,13.4,26.6),K=bwKit(f),L=K.L,H=11.9,n=4,w=L/n,cream=[.86,.8,.68];
  K.face(0,L,3.6,H,.08,bwBrick,bwRed);K.face(0,L,-.9,3.7,.08,13,[.13,.2,.18]);
  for(let i=0;i<n;i++){const u=(i+.5)*w;K.window(u,5,1.5,2.05,.1,cream);K.window(u,8.35,1.5,1.65,.1,cream,bwInk,.42);for(let j=0;j<6;j++)K.face(u-1.05+j*.38,u-.86+j*.38,7.55,7.72,.105,13,j%2?cream:[.33,.16,.13])}
  for(let i=0;i<=n;i++){
   const u=clamp(i*w,.32,L-.32);K.slab(u-.3,u+.3,3.95,10.35,.06,.2,bwRed,bwBrick);K.slab(u-.37,u+.37,3.95,4.3,.06,.26,cream);
   K.slab(u-.36,u+.36,10.35,10.72,.06,.26,cream);for(const s of [-1,1]){const p=k=>f.pt(u+s*.33+.17*Math.cos(k*PI/4),10.47+.17*Math.sin(k*PI/4),.35);for(let k=0;k<8;k++)quad(p(k),p(k+1),f.pt(u+s*.33,10.47,.37),f.pt(u+s*.33,10.47,.37),13,shade(cream,k%2?1.1:.9))}
  }
  K.slab(0,L,10.75,11.1,.05,.24,cream);K.dentils(0,L,11.12,.08,cream);K.slab(0,L,11.34,11.7,.05,.55,cream);K.slab(0,L,11.7,12.15,-.3,.5,bwRed,bwBrick);K.slab(0,L,12.15,12.27,-.35,.62,cream);
  bwGlazed(K,f,0,L,3.55,[.13,.2,.18],'P',[.2,.33,.29]);K.label(0,L/2,3.28,.52);bwStop(f,L/2,'Paper Source','37 Broadway')
 }
 {// Orange brick with three tall arched bays.
  const f=bwFrame(o,1,26.6,0),K=bwKit(f),L=K.L,H=11.9,n=3,w=L/n,cream=[.88,.82,.7];
  K.face(0,L,-.9,H,.08,bwBrick,bwOrange);
  for(let i=0;i<n;i++){
   const u=(i+.5)*w,R=w*.36,N=12,p=(k,q,z,b=7.4)=>f.pt(u-(R+q)*Math.cos(PI*k/N),b+(R+q)*Math.sin(PI*k/N),z);
   K.glass(u-R,u+R,4.4,7.4,.1);for(let k=0;k<N;k++){quad(p(k,0,.1),p(k+1,0,.1),f.pt(u,7.4,.1),f.pt(u,7.4,.1),13,[.36,.45,.53]);quad(p(k,0,.24),p(k+1,0,.24),p(k+1,.34,.24),p(k,.34,.24),13,k%2?cream:shade(cream,.93));quad(p(k,0,.08),p(k+1,0,.08),p(k+1,0,.24),p(k,0,.24),13,shade(cream,.7))}
   for(const s of [-1,1]){K.slab(u+s*(R+.17)-.17,u+s*(R+.17)+.17,4.2,7.4,.05,.2,bwOrange,bwBrick);K.slab(u+s*(R+.17)-.23,u+s*(R+.17)+.23,7.2,7.45,.05,.26,cream)}
   for(const t of [-.34,.34])K.slab(u+t*R-.04,u+t*R+.04,4.4,7.4+R*.92,.1,.09,[.12,.16,.15]);for(const h of [5.9,7.36])K.slab(u-R,u+R,h,h+.09,.1,.09,[.12,.16,.15]);
   K.slab(u-R-.4,u+R+.4,4.12,4.3,.05,.28,cream);const g=[[-.2,9.05+R*0],[.2,9.05]];K.slab(u-.18,u+.18,7.42+R-.02,7.42+R+.42,.08,.24,cream)
  }
  K.slab(0,L,10.55,10.75,.05,.18,cream);K.dentils(0,L,11.05,.08,cream,.5);K.slab(0,L,11.27,11.6,.05,.5,cream);K.slab(0,L,11.6,12.1,-.3,.46,bwOrange,bwBrick);K.slab(0,L,12.1,12.22,-.35,.58,cream);
  bwGlazed(K,f,0,L,3.6,[.1,.11,.12],'A',null);K.label(1,L/2,3.22,.53,1.05);bwStop(f,L/2,'J.Crew','29 Broadway')
 }
}
// A timber shopfront with a centred doorway and a fascia for the name.
function bwGlazed(K,f,l,r,h,c,kind,canopy){
 const w=r-l,m=(l+r)/2,door=1.9,n=Math.max(1,Math.round((w/2-door/2)/2.9)),side=(w/2-door/2-.15)/n;
 K.slab(l,r,h-.5,h+.42,.05,.42,c);K.slab(l,r,h+.4,h+.52,.05,.54,shade(c,1.5));K.slab(l,r,-.9,.42,.05,.3,shade(c,1.15));
 for(const s of [-1,1])for(let i=0;i<n;i++){
  const a=m+s*(door/2+(i+.5)*side),b=side/2-.05;
  K.map(a-b,a+b,.42,h-.5,.2,48+'BCATJP'.indexOf(kind),0,0,1,1);K.frame(a-b-.05,a+b+.05,.4,h-.48,.2,.07,.12,c);
  windowDisplay((dx,y,W,V,d,D,col)=>f.block(a+dx,y,W,V,d-.04,D,col),f,a,0,b*2,kind,i+(s>0?3:0))
 }
 K.map(m-door/2,m+door/2,.05,h-.5,.18,48+'BCATJP'.indexOf(kind),0,0,1,1,[.5,.52,.54]);K.doors(m,door,.05,2.5,.24,c,[.85,.68,.35]);K.slab(m-door/2-.06,m+door/2+.06,2.55,2.66,.2,.12,c);
 if(canopy)K.awning(l+.2,r-.2,h-.62,.5,1.25,canopy)
}
// 77 Broadway: big glass walls edged in Yale blue on the Bookstore's long stepped side.
function bwBooks(o){
 const blue=[.03,.13,.31],panel=[.7,.665,.6];
 for(let e=3;e<12;e++){
  // Tan panels with bands of dark glass above the shop.
  const f=bwFrame(o,e,0,0),K=bwKit(f),L=K.L,H=o.h,tan=[.66,.6,.51];
  K.face(0,L,-.9,H,.1,13,tan);K.slab(0,L,H,H+.12,-.2,.4,shade(tan,1.15));
  for(const h of [5.95,8.6])K.face(0,L,h,h+.03,.105,13,shade(tan,.7));
  const n=Math.max(1,Math.round(L/3.2));if(L<3.4)continue;
  for(let i=0;i<n;i++)for(const h of [6.55,9.05]){const l=L*i/n+.3,r=L*(i+1)/n-.3;K.glass(l,r,h,h+1.55,.115,[.1,.13,.15],[.36,.45,.52]);K.frame(l,r,h,h+1.55,.11,.06,.07,[.2,.21,.22]);K.slab((l+r)/2-.03,(l+r)/2+.03,h,h+1.55,.11,.06,[.2,.21,.22])}
 }
 for(const [e,k] of [[3,1],[5,1],[7,3],[11,2]]){
  const f=bwFrame(o,e,0,0),K=bwKit(f),L=K.L,w=(L-.5)/k;
  K.slab(0,L,4.55,5.75,-.05,.34,panel);K.slab(0,L,5.7,5.85,-.05,.42,blue);K.face(0,L,-.9,.3,.12,13,[.45,.44,.42]);K.slab(0,L,4.45,4.62,-.05,.42,blue);
  for(let i=0;i<k;i++){
   const l=.25+i*w,r=l+w,open=e===7&&i===1;
   K.map(l,r,.25,4.5,.14,48,0,0,Math.max(1,Math.round(w/4)),1,open?[.6,.62,.64]:white);K.frame(l,r,.2,4.5,.12,.14,.16,blue);K.slab(l,r,2.95,3.05,.12,.14,blue);
   const n=Math.max(2,Math.round(w/1.9));for(let j=1;j<n;j++)K.slab(l+w*j/n-.035,l+w*j/n+.035,.25,4.5,.12,.12,blue);
   if(open)K.doors((l+r)/2,2,.15,2.75,.2,blue)
   else windowDisplay((dx,y,W,V,d,D,c)=>f.block((l+r)/2+dx,y,W,V,d-.12,D,c),f,(l+r)/2,0,Math.min(4,w-.3),'B',e+i)
  }
  if(e===7){K.slab(L/2-4.9,L/2+4.9,4.66,5.66,.2,.14,blue);K.sign(7,L/2,4.8,.36,1.1);bwStop(f,L/2,'The Yale Bookstore','77 Broadway')}
  if(e===11)K.label(5,L/2,4.85,.31,1.2)
 }
}
// 11 and 13 Broadway share the corner building's brick, under one long coping.
function bwLulu(o){
 const Y=ground(-97.9,26.6)+6.05,f=bwFrame(o,0,0,-8.4),K=bwKit(f),L=K.L,H=Y-f.y;
 K.face(0,L,3.3,H,.13,bwBrick,bwPink);K.slab(0,L,H,H+.26,-.5,.75,shade(bwLime,1.08));K.slab(0,L,4.35,4.55,.1,.1,bwLime);
 for(const u of [.3,L-.3])K.slab(u-.3,u+.3,-.6,H,.04,.2,bwPink,bwBrick);
 K.slab(.6,L-.6,3.1,4.2,.08,.3,[.16,.165,.17]);K.label(4,L/2,3.35,.39,1.15);
 bwGlazed(K,f,.6,L-.6,3.55,[.2,.205,.21],'A',null);K.slab(.62,L-.62,3.05,4.1,.4,.1,[.72,.1,.13]);K.label(4,L/2,3.22,.51,1.15);
 bwStop(f,L/2,'lululemon','11 Broadway')
}
// Brick walks run from the shop walls to the curb, as on the real street.
const bwWalk=[.63,.4,.36];
function bwStrip(rows){
 // Each row runs from the wall to the curb. Neighbors share an edge.
 const m=4,P=([a,b],j)=>{const x=a[0]+(b[0]-a[0])*j/m,z=a[1]+(b[1]-a[1])*j/m;return [x,ground(x,z)+.112,z]};
 let run=0;
 for(let i=1;i<rows.length;i++){
  const A=rows[i-1],B=rows[i],L=(dist(A[0],B[0])+dist(A[1],B[1]))/2,W=(dist(...A)+dist(...B))/2;if(L<.05)continue;
  const [x,,z]=P(A,2);group(x,z);
  for(let j=0;j<m;j++)for(const [k,l] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]])vertex(P(k?B:A,j+l),(run+k*L)/1.6,(j+l)*W/m/2.4,bwClay,bwWalk);
  const a=P(A,m),b=P(B,m),low=p=>[p[0],p[1]-.24,p[2]];quad(low(a),low(b),b,a,13,[.62,.61,.58]);run+=L
 }
}
function bwPaving(byID){
 const rows=[],york=[];
 for(const [id,e,near,far,out=rows] of [[289,11,7.7,8.4],[289,7,4,5.3],[289,5,4,5.1],[289,3,3.7,4.8],[2126,0,5.7,6],[2128,2,5.7,6.2],[2130,0,4.6,6],[2116,1,5.1,4.4],[2131,0,4.3,3.2],[2132,0,3.2,3.4],[2133,0,3.4,4],[2134,0,4.1,5.2],[2134,3,4.3,4.2,york],[2135,4,4.1,3.6,york]]){
  const o=byID.get(id);if(!o)continue;
  const f=bwFrame(o,e,0,0),n=Math.max(1,Math.round(f.len/2)),at=(u,d)=>{const [x,,z]=f.pt(u,0,d);return [x,z]};
  if(out===york&&!york.length){
   // Sweep around the rounded corner, out to where the roadway starts.
   const roads=lines.filter(r=>r.campus&&r.w>5&&r.p.some(p=>dist(p,[-97.9,27])<90)),open=p=>roads.every(r=>r.p.every((b,i)=>{if(!i)return true;const a=r.p[i-1],L=dist(a,b)||1,t=clamp(((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/L/L,0,1);return Math.hypot(p[0]-a[0]-t*(b[0]-a[0]),p[1]-a[1]-t*(b[1]-a[1]))>r.w/2+.2}));
   for(let i=0;i<=16;i++){
    const t=-.887+1.94*i/16,p=r=>[-97.9+r*Math.sin(t),20.98+r*Math.cos(t)];let r=8;while(r<13&&open(p(r+.2)))r+=.2;rows.push([p(4.55),p(r)])
   }
   york.push(rows.at(-1))
  }
  for(let i=0;i<=n;i++){const u=f.len*i/n;out.push([at(u,.02),at(u,near+(far-near)*i/n)])}
 }
 bwStrip(rows);bwStrip(york)
}
function bwLamps(byID){
 for(const [id,e,u,d] of [[2126,0,3,5.1],[2128,2,9,5.2],[2130,0,15.5,5],[2116,1,9,4.5],[2116,1,25,4.2],[2131,0,3,3.6],[2133,0,3,3.1],[2134,3,14,3.7],[289,7,8,4.1]]){
  const o=byID.get(id);if(!o)continue;const f=bwFrame(o,e,0,0),[x,,z]=f.pt(u,0,d);
  if(!heightAt(x,z))postLamp(x,z)
 }
}
function buildBroadway(byID){
 for(const [id,make] of [[2134,sweetgreen],[2134,bwLulu],[2130,bwFlint],[2128,bwCustoms],[2126,bwApple],[2116,bwTrio],[289,bwBooks]]){const o=byID.get(id);if(o)make(o)}
 bwPaving(byID);bwLamps(byID)
}
