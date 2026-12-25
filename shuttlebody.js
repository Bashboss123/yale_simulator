// Yale Shuttle cutaway bus: van cab, moulded cap over the windscreen and a
// white passenger body with a blue skirt. All lettering shares one art layer.
const shuttleAtlas={word:[0,0,512,92],led:[0,96,256,56],hybrid:[260,96,150,44],notice:[416,96,92,180],ad:[0,160,200,250],dan:[204,160,200,250],num:[0,416,72,40]};
function shuttleArt(){
 const g=canvas(512).getContext('2d'),blue='#0f3f94';
 const box=(k,col)=>{const [x,y,w,h]=shuttleAtlas[k];g.fillStyle=col;g.fillRect(x,y,w,h);return [x,y,w,h]};
 g.fillStyle='#f3f4f3';g.fillRect(0,0,512,512);g.textAlign='center';
 g.fillStyle=blue;g.font='82px Garamond, "Times New Roman", serif';g.fillText('Yale Shuttle',256,70,480);
 // Amber dot-matrix destination sign.
 let [x,y,w,h]=box('led','#15110e');
 g.fillStyle='#ffa51f';g.font='bold 33px "Courier New", monospace';g.fillText('YALE SHUTTLE',x+w/2,y+39,w-16);
 g.fillStyle='#15110e';for(let i=0;i<w;i+=4)g.fillRect(x+i,y,1,h);for(let i=0;i<h;i+=4)g.fillRect(x,y+i,w,1);
 g.fillStyle='#2f9a52';g.font='bold 27px Arial';g.fillText('HYBRID',345,129,112);
 g.beginPath();g.ellipse(275,118,6,15,.45,0,2*PI);g.fill();
 [x,y,w,h]=box('notice','#27323a');
 g.fillStyle='#e8edf0';g.font='bold 15px Arial';['NOTICE','NO','STANDEES','PERMITTED'].forEach((s,i)=>g.fillText(s,x+w/2,y+20+i*19,w-10));
 g.beginPath();g.arc(x+w/2,y+122,25,0,2*PI);g.fill();g.fillStyle=blue;g.beginPath();g.arc(x+w/2,y+122,21,0,2*PI);g.fill();
 g.fillStyle='#fff';g.fillRect(x+w/2-11,y+109,22,24);g.fillStyle=blue;g.fillRect(x+w/2-8,y+113,16,9);
 g.fillStyle='#e8edf0';g.fillText('Welcome',x+w/2,y+168,w-10);
 // Window poster, lettering only.
 [x,y,w,h]=box('ad','#e9eef3');
 g.fillStyle='#1c3f7c';g.fillRect(x,y+h-66,w,66);g.textAlign='left';
 g.font='27px Georgia';['Medical','research','changes','lives.'].forEach((s,i)=>g.fillText(s,x+16,y+42+i*32,w-30));
 g.fillStyle='#fff';g.font='bold 19px Georgia';g.fillText('HELP US DISCOVER',x+14,y+h-36,w-28);g.font='15px Georgia';g.fillText('Yale',x+w-46,y+h-13);
 g.textAlign='center';
 // Handsome Dan looks out of the fourth window.
 [x,y,w,h]=box('dan','#20282d');
 const dot=(a,b,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x+a,y+b,rx,ry,0,0,2*PI);g.fill()};
 dot(112,242,66,72,'#f1e8dc');dot(158,214,32,56,'#b9713e');dot(100,134,56,50,'#f3ebe0');
 dot(62,108,24,30,'#b9713e');dot(140,108,24,30,'#b9713e');dot(48,88,15,20,'#96562c');dot(153,88,15,20,'#96562c');
 dot(100,160,42,30,'#fbf5ec');dot(77,122,8,8,'#1b1512');dot(124,122,8,8,'#1b1512');dot(100,143,15,10,'#241b18');
 dot(83,167,22,17,'#efe4d6');dot(118,167,22,17,'#efe4d6');dot(100,186,17,10,'#c4706f');
 g.fillStyle=blue;g.font='bold 34px Arial';
 for(let i=0;i<9;i++)g.fillText(String(301+i),36+(i%7)*73,448+42*(i/7|0),66);
 return g.getImageData(0,0,512,512).data
}
function shuttleDecal(a,b,c,d,key,tint=1,index=0){
 let [x,y,w,h]=shuttleAtlas[key];
 if(key==='num'){x+=(index%7)*73;y+=42*(index/7|0)}
 const start=batch.length;quad(a,b,c,d,97,tint);
 // Inset half a texel, then map the face onto its part of the shared sheet.
 for(let i=start;i<batch.length;i+=9){batch[i+3]=(x+1+batch[i+3]*(w-2))/512;batch[i+4]=(y+1+batch[i+4]*(h-2))/512}
}
function drawShuttleBody(b,d,index){
 const paintWhite=[.95,.955,.95],blue=[.055,.2,.55],black=[.05,.055,.065],glass=[.085,.115,.135],chrome=[.72,.75,.77],amber=[1.7,.85,.15],grey=[.33,.35,.37];
 const sn=Math.sin(b.a),cs=Math.cos(b.a),y=ground(b.x,b.z);
 const rise=(ground(b.x+sn*4,b.z-cs*4)-ground(b.x-sn*4,b.z+cs*4))/8;
 const pt=(r,h,f)=>[b.x+r*cs+f*sn,y+h+rise*f,b.z+r*sn-f*cs];
 const face=(a,b,c,d,col)=>quad(a,b,c,d,13,col);
 const near=d<70,close=d<38;
 // Join two cross-sections, each given as width, front, rear, height.
 function loft(A,B,col,cut=.12){
  const ring=([w,f,k,h])=>[[w-cut,f],[w,f-cut],[w,k+cut],[w-cut,k],[-w+cut,k],[-w,k+cut],[-w,f-cut],[-w+cut,f]].map(([r,u])=>pt(r,h,u));
  const a=ring(A),z=ring(B);
  for(let i=0;i<8;i++){const j=(i+1)%8;face(a[i],a[j],z[j],z[i],shade(col,[1,.95,.86,.8,.8,.84,.95,1.02][i]))}
  return z
 }
 function lid(z,col){face(z[0],z[3],z[4],z[7],col);for(const i of [0,4])face(z[i],z[i+1],z[i+2],z[i+3],col)}
 const side=(k,h,f,w,v,col,out=1.225)=>face(pt(k*out,h,f-w/2),pt(k*out,h,f+w/2),pt(k*out,h+v,f+w/2),pt(k*out,h+v,f-w/2),col);
 const end=(f,h,r,w,v,col)=>face(pt(r-w/2,h,f),pt(r+w/2,h,f),pt(r+w/2,h+v,f),pt(r-w/2,h+v,f),col);
 // Left to right as seen from outside on either flank.
 const mark=(k,h,f,w,v,key,tint,out=1.24)=>shuttleDecal(pt(k*out,h,f-k*w/2),pt(k*out,h,f+k*w/2),pt(k*out,h+v,f+k*w/2),pt(k*out,h+v,f-k*w/2),key,tint,index);
 // Passenger body, with softly rounded roof edges.
 loft([1.19,2.02,-4.3,.36],[1.22,2.02,-4.34,.45],shade(paintWhite,.72));
 loft([1.22,2.02,-4.34,.45],[1.22,2.02,-4.34,2.72],paintWhite);
 const roof=loft([1.22,2.02,-4.34,2.72],[1.02,2.02,-4.2,3.0],paintWhite);lid(roof,paintWhite);
 lid(loft([.66,-1.2,-3.55,2.99],[.52,-1.4,-3.35,3.15],paintWhite),paintWhite);
 // Moulded cap that bulges over the cab.
 loft([1.05,3.0,1.9,2.02],[1.2,3.28,1.9,2.16],paintWhite,.24);
 loft([1.2,3.28,1.9,2.16],[1.2,3.2,1.9,2.66],paintWhite,.24);
 lid(loft([1.2,3.2,1.9,2.66],[1.0,2.72,1.9,3.03],paintWhite,.24),paintWhite);
 // Van cab and bonnet.
 loft([1.0,4.18,1.9,.42],[1.0,4.18,1.9,1.12],paintWhite);
 lid(loft([1.0,4.18,1.9,1.12],[.9,4.02,1.9,1.24],paintWhite),paintWhite);
 loft([.96,3.32,1.9,1.23],[.93,3.22,1.9,1.36],paintWhite);
 face(pt(-.9,1.24,4.0),pt(.9,1.24,4.0),pt(.93,1.37,3.23),pt(-.93,1.37,3.23),paintWhite);
 loft([.93,3.2,1.9,1.36],[.88,2.62,1.9,2.1],paintWhite);
 face(pt(-.85,1.39,3.225),pt(.85,1.39,3.225),pt(.8,2.05,2.69),pt(-.8,2.05,2.69),glass);
 for(const k of [-1,1]){
  // Skirt stripe breaks around the rear wheel, as on the real bus.
  side(k,.5,-.66,k>0?3.14:5.2,.34,blue);if(k>0)side(k,.5,1.95,.1,.34,blue);side(k,.5,-3.93,.78,.34,blue);
  face(pt(k*.985,1.42,2.12),pt(k*.975,1.42,2.98),pt(k*.92,2.02,2.56),pt(k*.92,2.02,2.12),glass);
  for(let i=0;i<(k<0?5:3);i++){
   const f=(k<0?1.3:-.36)-i*1.08;
   side(k,1.5,f,1.0,1.08,black);
   if(near){side(k,1.55,f,.9,.98,glass,1.23);side(k,2.27,f,.9,.028,grey,1.234)}
   if(close&&i===0)mark(k,1.56,f,.88,.69,'ad',1);
   if(close&&k<0&&i===3)mark(k,1.56,f,.88,.69,'dan',1)
  }
 }
 if(near){
  for(const k of [-1,1]){
   mark(k,.98,k<0?-1.35:-1.45,2.5,.46,'word',k<0?.842:.952);
   mark(k,1.1,k<0?1.42:.36,.38,.21,'num',k<0?.842:.952);
   mark(k,2.36,2.6,.38,.21,'num',k<0?.842:.952,1.215);
   if(close)mark(k,.98,-3.88,.62,.19,'hybrid',k<0?.842:.952);
   // Lamps, mirrors and wheel arches.
   end(4.19,.8,k*.77,.36,.3,[1.35,1.3,1.16]);end(4.2,.89,k*.86,.17,.085,[1.35,.42,.08]);
   end(-4.35,.62,k*1.05,.16,.34,b.stop||b.hold?[1.9,.16,.05]:[.82,.08,.04]);end(-4.35,2.55,k*.9,.16,.07,[.9,.1,.05]);
   side(k,.6,-1.15,.13,.1,amber,1.235);
   for(const [lo,hi,w] of [[1.3,1.86,.24]]){
    const f=3.12;
    face(pt(k*1.1,lo,f),pt(k*(1.1+w),lo,f),pt(k*(1.1+w),hi,f),pt(k*1.1,hi,f),black);
    face(pt(k*1.1,lo,f-.1),pt(k*(1.1+w),lo,f-.1),pt(k*(1.1+w),hi,f-.1),pt(k*1.1,hi,f-.1),[.45,.55,.6]);
    for(const r of [1.1,1.1+w])face(pt(k*r,lo,f-.1),pt(k*r,lo,f),pt(k*r,hi,f),pt(k*r,hi,f-.1),black);
    face(pt(k*.93,1.32,f),pt(k*1.12,1.36,f),pt(k*1.12,1.41,f),pt(k*.93,1.37,f),black)
   }
   const ring=rimAngles(16),arch=(i,r,w)=>pt(k*w,.5+ring[i][1]*r,-2.78+ring[i][0]*r);
   for(let i=0;i<8;i++){
    face(arch(i,.74,1.24),arch(i+1,.74,1.24),arch(i+1,.54,1.29),arch(i,.54,1.29),paintWhite);
    face(arch(i,.54,1.285),arch(i+1,.54,1.285),arch(i+1,.1,1.23),arch(i,.1,1.23),black)
   }
  }
  // Destination sign, clearance lamps, wipers, grille, chrome bumper and bike rack.
  face(pt(-.72,2.27,3.292),pt(.72,2.27,3.292),pt(.72,2.62,3.232),pt(-.72,2.62,3.232),black);
  shuttleDecal(pt(.62,2.3,3.305),pt(-.62,2.3,3.305),pt(-.62,2.58,3.257),pt(.62,2.58,3.257),'led',1.75);
  for(const r of [-.82,-.2,0,.2,.82])face(pt(r-.055,2.79,3.03),pt(r+.055,2.79,3.03),pt(r+.055,2.835,2.98),pt(r-.055,2.835,2.98),amber);
  end(4.19,.66,0,1.1,.46,chrome);for(let i=0;i<4;i++)end(4.2,.69+i*.107,0,.98,.07,black);
  lid(loft([1.03,4.3,4.05,.42],[1.03,4.3,4.05,.6],chrome,.08),chrome);end(4.306,.45,0,.3,.13,[.62,.77,.83]);
  for(const k of [-1,1])face(pt(k*.42-.25,1.42,3.21),pt(k*.42+.28,1.5,3.15),pt(k*.42+.28,1.52,3.135),pt(k*.42-.25,1.44,3.195),black);
  if(close){
   const bar=(r,h,w,v)=>{end(4.33,h,r,w,v,black);end(4.29,h,r,w,v,black);face(pt(r-w/2,h+v,4.29),pt(r+w/2,h+v,4.29),pt(r+w/2,h+v,4.33),pt(r-w/2,h+v,4.33),black)};
   bar(0,1.16,1.34,.045);bar(0,.63,1.34,.045);for(const r of [-.65,-.24,.24,.65])bar(r,.42,.045,.78)
  }
  // Rear window, plate and bumper.
  end(-4.35,1.62,0,1.3,.76,black);end(-4.355,1.68,0,1.18,.64,glass);end(-4.35,.72,0,.42,.16,chrome);end(-4.36,.4,0,2.2,.16,black);
  // Wheelchair-lift doors at the back of the kerb side.
  for(const f of [-3.98,-3.58])side(1,1.42,f,.24,1.06,black);
  for(const f of [-4.2,-3.78,-3.36])side(1,.92,f,.016,1.74,grey,1.228);
  // Bifold passenger door. The leaves fold outward at a stop.
  side(1,.4,1.42,.98,2.28,grey,1.232);
  const open=b.stop?1:0;
  if(open)side(1,.46,1.42,.86,2.16,[.12,.13,.14],1.236);
  for(const k of [-1,1]){
   const hinge=1.42+k*.43,out=1.245+open*.38,tip=1.42+k*(open?.36:.02);
   const leaf=(u,v,h,t,col,push=0)=>{
    const q=(m,hh)=>pt(1.245+(out-1.245)*m+push,hh,hinge+(tip-hinge)*m);
    face(q(u,h),q(v,h),q(v,h+t),q(u,h+t),col)
   };
   leaf(0,1,.46,2.16,[.78,.8,.81]);leaf(.14,.86,.6,1.92,glass,.006);
   if(close&&k<0){
    const q=(m,hh)=>pt(1.258+(out-1.245)*m,hh,hinge+(tip-hinge)*m);
    shuttleDecal(q(.2,1.15),q(.8,1.15),q(.8,1.85),q(.2,1.85),'notice',1.1)
   }
  }
  // Tall narrow quarter window ahead of the door.
  side(1,.82,2.16,.24,1.1,black,1.01);
  // Driver's door seam and handle.
  side(-1,.5,2.98,.014,.86,grey,1.005);side(-1,.5,2.06,.014,.86,grey,1.005);side(-1,1.1,2.2,.16,.045,black,1.008);
 }
 for(const k of [-1,1])for(const [f,out] of [[-2.78,1.23],[3.3,1.05]]){
  const n=close?16:8,ring=rimAngles(n),p=(i,w,t)=>pt(k*w,.43+ring[i][1]*t,f+ring[i][0]*t);
  for(let i=0;i<n;i++){
   face(p(i,out+.03,.43),p(i+1,out+.03,.43),p(i+1,out+.03,.27),p(i,out+.03,.27),black);
   face(p(i,out+.03,.27),p(i+1,out+.03,.27),p(i+1,out-.02,.12),p(i,out-.02,.12),[.88,.88,.85]);
   face(p(i,out+.02,.13),p(i+1,out+.02,.13),pt(k*(out+.05),.43,f),pt(k*(out+.05),.43,f),grey);
   face(p(i,out+.03,.43),p(i+1,out+.03,.43),p(i+1,out-.28,.43),p(i,out-.28,.43),black)
  }
 }
}
