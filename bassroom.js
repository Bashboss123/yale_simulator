// The rooms of Bass Library, drawn from Yale's own pictures of the library and the
// architects' project photographs. No published plan was found, so room sizes are
// estimates. u runs east from Sterling, w runs south from the axis of the tunnel.
// Finishes that the shader draws in metres: slate, limestone, carpet, oak with the
// grain standing or lying, brick, ceiling tile and plain paint, leather or steel.
const bsSlate=121,bsLime=122,bsRug=123,bsOak=124,bsBeam=125,bsBrick=126,bsTile=127,bsPlain=128;
const bassArt=78,bassShadeLayer=79;
// Glass tile frieze over the lobby and the woven hangings along the tunnel.
function bassSheet(){
 const c=document.createElement('canvas');c.width=c.height=512;
 const k=c.getContext('2d');let seed=41;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let i=0;i<32;i++)for(let j=0;j<16;j++){
  const sky=Math.max(0,1-j/5),v=rnd()*22-11;
  k.fillStyle='rgb('+[136-95*sky+v,164-70*sky+v,122+20*sky+v].map(Math.round)+')';k.fillRect(i*16,j*16,16,16)
 }
 for(let b=0;b<2;b++){
  const x=b*256;
  // Pale ogee arch, then an iron tree and railing in front of it.
  k.strokeStyle='#d8dcb4';k.lineWidth=9;k.beginPath();k.moveTo(x+12,250);k.lineTo(x+12,96);k.bezierCurveTo(x+18,44,x+104,58,x+128,14);k.bezierCurveTo(x+152,58,x+238,44,x+244,96);k.lineTo(x+244,250);k.stroke();
  k.strokeStyle='#1c2a27';k.lineCap='round';
  const line=(w,...p)=>{k.lineWidth=w;k.beginPath();k.moveTo(x+p[0],p[1]);for(let i=2;i<p.length;i+=2)k.lineTo(x+p[i],p[i+1]);k.stroke()};
  line(7,128,250,128,84);for(const s of [-1,1]){
   line(5,128,150,128+s*34,120,128+s*34,96);line(5,128,122,128+s*20,104,128+s*20,72);line(4,128+s*34,120,128+s*52,104);
   line(6,128+s*96,250,128+s*96,150);line(4,128+s*70,250,128+s*70,176);line(4,128+s*44,250,128+s*44,176);
   k.lineWidth=4;k.beginPath();k.arc(x+128+s*70,168,15,0,7);k.stroke();k.beginPath();k.arc(x+128+s*24,186,13,0,7);k.stroke()
  }
  line(6,8,204,248,204);line(4,8,176,248,176);line(5,8,240,248,240)
 }
 k.strokeStyle='rgba(236,240,214,.75)';k.lineWidth=1.4;
 for(let i=0;i<=32;i++){k.beginPath();k.moveTo(i*16,0);k.lineTo(i*16,256);k.stroke()}
 for(let j=0;j<=16;j++){k.beginPath();k.moveTo(0,j*16);k.lineTo(512,j*16);k.stroke()}
 // The motto tile.
 k.fillStyle='#e6dcae';k.fillRect(384,256,128,256);k.fillStyle='#7f8a68';k.textAlign='center';k.font='bold 40px Georgia';
 k.fillText('LUX',448,330);k.font='bold 24px Georgia';k.fillText('ET',448,382);k.font='bold 27px Georgia';k.fillText('VERITAS',448,436);
 k.strokeStyle='rgba(120,120,80,.5)';for(let i=0;i<=8;i++){k.beginPath();k.moveTo(384+i*16,256);k.lineTo(384+i*16,512);k.moveTo(384,256+i*32);k.lineTo(512,256+i*32);k.stroke()}
 // A hanging: night sky down to red earth, behind a row of slender arches.
 const bands=[[40,48,98],[62,78,122],[124,134,140],[186,172,128],[222,160,74],[206,122,66],[186,84,54],[160,58,44]];
 for(let y=0;y<240;y+=2){
  const t=y/240*(bands.length-1),i=Math.floor(t),f=t-i;
  for(let x=0;x<376;x+=4){const v=rnd()*20-10;k.fillStyle='rgb('+bands[i].map((a,q)=>Math.round(a+(bands[i+1][q]-a)*f+v))+')';k.fillRect(x,264+y,4,2)}
 }
 k.strokeStyle='#a5705a';k.lineWidth=4;
 for(let i=0;i<4;i++){
  const x=i*94;k.beginPath();k.moveTo(x+4,504);k.lineTo(x+4,312);k.quadraticCurveTo(x+10,282,x+47,268);k.quadraticCurveTo(x+84,282,x+90,312);k.lineTo(x+90,504);k.stroke();
  k.lineWidth=2.5;k.beginPath();k.moveTo(x+47,504);k.lineTo(x+47,306);k.stroke();k.lineWidth=4;k.fillStyle='#d7a878';k.beginPath();k.arc(x+47,300,6,0,7);k.fill()
 }
 return k.getImageData(0,0,512,512)
}
// Soft shade on the floors under and beside everything that stands on them, drawn into
// one picture. Rows below `split` belong to another floor and are blurred separately.
const bassShades=[];
function bakeShade(layer,rects,split=512){
 const W=512,out=new Uint8Array(W*W*4).fill(255);
 for(let from=0,H=split;from<W;from+=H){
  let a=new Float32Array(W*H),b=new Float32Array(W*H);
  for(const [x0,top,x1,bottom,k] of rects){
   const y0=top-from,y1=bottom-from;
   for(let y=Math.max(0,Math.floor(y0));y<Math.min(H,Math.ceil(y1));y++)for(let x=Math.max(0,Math.floor(x0));x<Math.min(W,Math.ceil(x1));x++){
    const c=k*Math.max(0,Math.min(1,x+1-x0,x1-x))*Math.max(0,Math.min(1,y+1-y0,y1-y));if(c>a[y*W+x])a[y*W+x]=c
   }
  }
  for(let pass=0;pass<2;pass++)for(const [step,n,row,r] of [[1,W,W,3],[W,H,1,2]]){
   const lanes=n===W&&row===W?H:W;
   for(let l=0;l<lanes;l++){
    const o=l*row;let s=0;
    for(let i=-r;i<n;i++){if(i+r<n)s+=a[o+(i+r)*step];if(i-r-1>=0)s-=a[o+(i-r-1)*step];if(i>=0)b[o+i*step]=s/(2*r+1)}
   }
   [a,b]=[b,a]
  }
  for(let i=0;i<W*H;i++){const v=Math.round(255*(1-.62*Math.min(1,a[i])));const o=(from*W+i)*4;out[o]=out[o+1]=out[o+2]=v}
 }
 gl.activeTexture(gl.TEXTURE0);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,layer,W,W,1,gl.RGBA,gl.UNSIGNED_BYTE,out)
}
const fitout={oak:[.74,.50,.285],dark:[.55,.325,.185],black:[.075,.08,.085],steel:[.62,.64,.65],leather:[.27,.15,.10],blue:[.10,.19,.36],tan:[.74,.46,.20],cream:[.93,.89,.79],coping:[.80,.90,.87],pale:[1.04,1.01,.94],board:[.09,.115,.11],glowing:[1.75,1.62,1.36],soft:[1.5,1.42,1.26]};
// Walls, furniture and lamps for the libraries and the science buildings. `at` turns
// room coordinates into world positions, `mark` records what blocks the way and
// `shadow` takes the soft shade under it.
function roomKit(at,{mark,shadow=null,when=null}){
 const {oak,dark,black,steel,leather,blue,tan,cream,coping,pale,board,glowing,soft}=fitout;
 const corner=(p,id,c)=>batch.push(p[0],p[1],p[2],0,0,id,c[0],c[1],c[2]);
 const between=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 // Large faces are cut so that none of them spans the whole near plane.
 function face(a,b,c,d,id,col){
  const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/7);
  for(let i=0;i<n;i++){
   const p=between(a,b,i/n),q=between(a,b,(i+1)/n),r=between(d,c,(i+1)/n),s=between(d,c,i/n);
   corner(p,id,col);corner(q,id,col);corner(r,id,col);corner(r,id,col);corner(s,id,col);corner(p,id,col)
  }
 }
 function sheet(u0,w0,u1,w1,h,id,col=white){
  const n=Math.max(1,Math.ceil(Math.abs(w1-w0)/6));
  for(let i=0;i<n;i++){const a=w0+(w1-w0)*i/n,b=w0+(w1-w0)*(i+1)/n;face(at(u0,a,h),at(u1,a,h),at(u1,b,h),at(u0,b,h),id,col)}
 }
 // Something with its own center and turn. x is to the right and z toward the back.
 function kit(u,w,a=0){
  const C=Math.cos(a),S=Math.sin(a),P=(x,h,z)=>at(u+x*C-z*S,w+x*S+z*C,h);
  function box(x,z,h,L,D,H,col=oak,id=bsPlain){
   const a=x-L/2,b=x+L/2,e=z-D/2,f=z+D/2,t=h+H,A=P(a,h,e),B=P(b,h,e),Q=P(b,h,f),R=P(a,h,f),I=P(a,t,e),J=P(b,t,e),K=P(b,t,f),M=P(a,t,f);
   face(A,B,J,I,id,col);face(B,Q,K,J,id,col);face(Q,R,M,K,id,col);face(R,A,I,M,id,col);face(I,J,K,M,id,col);if(h>.9)face(A,B,Q,R,id,col)
  }
  return {P,box,rows:(list,col,id=matte,closed=true)=>smoothRows(list.map(r=>r.map(p=>P(...p))),col,id,closed)}
 }
 const world=kit(0,0),box=world.box;
 const stop=(u,w,L,D,tall=false,k=.8)=>{mark(u,w,L,D,tall);shadow?.(u,w,L,D,k)},under=(u,w,L,D,k=.6)=>shadow?.(u,w,L,D,k);
 const along=(u0,w0,u1,w1)=>{const L=Math.hypot(u1-u0,w1-w0);return {L,a:Math.atan2(w1-w0,u1-u0),K:kit((u0+u1)/2,(w0+w1)/2,Math.atan2(w1-w0,u1-u0)),flat:Math.abs(w1-w0)<.01}};
 function line(u0,w0,u1,w1,D,tall=true){const {L,flat}=along(u0,w0,u1,w1);stop((u0+u1)/2,(w0+w1)/2,flat?L:D,flat?D:L,tall)}
 function brickWall(u0,w0,u1,w1,H=3.25,D=.2){
  const {L,K}=along(u0,w0,u1,w1);line(u0,w0,u1,w1,D);K.box(0,0,0,L,D,H,white,bsBrick);K.box(0,0,0,L,D+.04,.13,black)
 }
 function whiteWall(u0,w0,u1,w1,H=3.25,D=.16){const {L,K}=along(u0,w0,u1,w1);line(u0,w0,u1,w1,D);K.box(0,0,0,L,D,H,cream);K.box(0,0,0,L,D+.04,.13,black)}
 // Raised oak panelling, with doors at the given distances along it.
 function panelled(u0,w0,u1,w1,H=3.25,doors=[],D=.14,col=oak){
  const {L,K}=along(u0,w0,u1,w1),n=Math.max(1,Math.round(L/.92)),e=D/2+.02;
  line(u0,w0,u1,w1,D+.06);K.box(0,0,0,L,D,H,shade(col,.93),bsOak);K.box(0,0,0,L,D+.05,.11,black);
  K.box(0,0,H-.24,L,D+.13,.24,col,bsBeam);
  for(const s of [-1,1]){
   for(const h of [.11,.98,2.16])K.box(0,s*e,h,L,.034,h===.11?.17:.12,col,bsBeam);
   for(let i=0;i<=n;i++)K.box(-L/2+i*L/n,s*e,.11,.13,.036,H-.34,col,bsOak);
   for(const q of doors){
    const x=q-L/2,z=s*(e+.022);
    K.box(x,z,.02,.96,.03,2.14,col,bsOak);K.box(x-.53,z,0,.09,.06,2.22,shade(col,.9),bsOak);K.box(x+.53,z,0,.09,.06,2.22,shade(col,.9),bsOak);K.box(x,z,2.14,1.15,.06,.1,shade(col,.9),bsBeam);
    for(const t of [-1,1]){K.box(x+t*.19,z+s*.012,1.04,.27,.02,.94,[1.02,.90,.66]);K.box(x+t*.19,z+s*.014,.24,.27,.02,.56,shade(col,1.08),bsOak)}
    K.box(x+.38,z+s*.05,.98,.13,.05,.03,black);K.box(x+.78,z+s*.01,1.42,.17,.02,.15,[.11,.12,.15]);K.box(x+.78,z+s*.013,1.42,.17,.02,.045,[.8,.82,.84])
   }
  }
 }
 // Black steel mullions on a low stone sill, as around the two sunken courtyards.
 function glazing(u0,w0,u1,w1,{sill=.5,H=3.2,deep=.42}={}){
  const {L,K}=along(u0,w0,u1,w1),n=Math.max(1,Math.round(L/.62));
  line(u0,w0,u1,w1,sill?deep:.14,false);
  if(sill){K.box(0,0,0,L,deep,sill-.05,[.70,.68,.60],bsLime);K.box(0,0,sill-.05,L,deep+.06,.05,[1,1,.98],bsLime)}
  K.box(0,0,H-.2,L,.2,.2,black);K.box(0,0,sill,L,.13,.07,black);
  for(let i=0;i<=n;i++){
   const x=-L/2+i*L/n,big=i%5===0;K.box(x,0,sill,big?.15:.055,big?.19:.085,H-sill,black);
   if(!big)for(const h of [sill+.12,H-.42])K.box(x,0,h,.085,.115,.06,black)
  }
  if(!sill){K.box(0,0,1.02,L,.05,.05,black);K.box(0,0,2.2,L,.06,.06,black)}
 }
 function pier(u,w,H=3.2){
  stop(u,w,.8,.8,true);box(u,w,0,.8,.8,.12,black);box(u,w,.12,.76,.76,H-.68,white,bsBrick);
  const K=kit(u,w),ring=(r,h)=>[[-r,h,-r],[r,h,-r],[r,h,r],[-r,h,r]];
  for(const [a,b] of [[[.40,H-.56],[.40,H-.36]],[[.40,H-.36],[.50,H-.2]],[[.50,H-.2],[.50,H-.02]]]){
   const A=ring(...a).map(p=>K.P(...p)),B=ring(...b).map(p=>K.P(...p));for(let i=0;i<4;i++)face(A[i],A[(i+1)%4],B[(i+1)%4],B[i],bsLime,[1.03,.99,.9])
  }
 }
 function beam(u0,w0,u1,w1,H=3.2,W=.42){
  const {L,K}=along(u0,w0,u1,w1);K.box(0,0,H-.28,L,W,.28,oak,bsBeam);K.box(0,0,H-.09,L,W+.16,.09,shade(oak,1.05),bsBeam);
  for(const s of [-1,1])K.box(0,s*(W/2+.002),H-.17,L-.4,.01,.025,black)
 }
 // Furniture.
 const turnRing=(r,h,n=14)=>Array.from({length:n},(_,i)=>[r*Math.sin(i*2*PI/n),h,r*Math.cos(i*2*PI/n)]);
 function tub(u,w,a,col=blue,{high=.80,arm=.60,metal=false,tall=false}={}){
  const K=kit(u,w,a),T=Array.from({length:13},(_,i)=>-1.92+i*.32),rim=t=>arm+(high-arm)*Math.max(0,Math.cos(t*.86))**(tall?2.6:1.3);
  const ring=(r,h)=>T.map(t=>[r*Math.sin(t)*1.05,h(t),r*Math.cos(t)*(tall&&Math.abs(t)<1.1?1.06:1)]);
  K.rows([ring(.27,()=>.33),ring(.345,()=>.43),ring(.39,t=>.43+(rim(t)-.43)*.55),ring(.415,t=>rim(t)-.02),ring(.40,t=>rim(t)+.012),ring(.365,t=>rim(t)-.015),ring(.335,t=>.46+(rim(t)-.46)*.4),ring(.31,()=>.45)],col,matte,false);
  K.rows([turnRing(.22,.34),turnRing(.325,.375),turnRing(.335,.43),turnRing(.29,.475),turnRing(.01,.485)],shade(col,1.06));
  if(metal){K.box(0,0,.05,.06,.06,.3,steel);K.box(0,0,.03,.62,.05,.035,steel);K.box(0,0,.03,.05,.62,.035,steel)}
  else for(const x of [-1,1])for(const z of [-1,1])K.box(x*.25,z*.23,0,.04,.04,.37,oak,bsOak);
  stop(u,w,.62,.62,false,.7)
 }
 function pillow(K,x,z,h,L,D,H,r,col,id=matte){
  const ring=(i,y)=>{const o=[];for(let c=0;c<4;c++)for(let j=0;j<3;j++){const t=(c*2+j)*PI/4,X=(c===0||c===3?1:-1)*(L/2-r),Z=(c<2?1:-1)*(D/2-r);o.push([x+X+(r-i)*Math.cos(t),y,z+Z+(r-i)*Math.sin(t)])}return o};
  K.rows([ring(r*.5,h),ring(0,h+r*.6),ring(0,h+H-r),ring(r*.35,h+H-r*.25),ring(r*.95,h+H),Array(12).fill([x,h+H+.004,z])],col,id)
 }
 function club(u,w,a,col=leather){
  const K=kit(u,w,a);for(const s of [-1,1])pillow(K,s*.35,-.02,.1,.15,.72,.5,.05,col);
  pillow(K,0,.31,.1,.84,.17,.66,.05,col);pillow(K,0,-.06,.16,.56,.6,.29,.06,shade(col,1.16));
  for(const x of [-.36,.36])for(const z of [-.32,.32])K.box(x,z,0,.05,.05,.12,dark,bsOak);stop(u,w,.8,.8,false,.9)
 }
 function drum(u,w,r=.5,h=.42,top=cream){
  const K=kit(u,w);K.rows([turnRing(r*.94,.06,20),turnRing(r,.09,20),turnRing(r,h,20),turnRing(r*.95,h+.03,20)],oak);
  const c=K.P(0,h+.032,0),R=turnRing(r*.95,h+.032,20).map(p=>K.P(...p));for(let i=0;i<20;i++){const b=R[(i+1)%20];corner(c,bsPlain,top);corner(R[i],bsPlain,top);corner(b,bsPlain,top)}
  stop(u,w,r*1.8,r*1.8,false,.8)
 }
 const pouf=(u,w,col=tan,r=.24)=>{kit(u,w).rows([turnRing(r*.9,.02),turnRing(r,.06),turnRing(r,.38),turnRing(r*.9,.43),turnRing(.01,.44)],col);stop(u,w,r*1.7,r*1.7,false,.7)};
 function pedestal(u,w,r=.3,h=.62,top=[.22,.225,.23],wide=false){
  const K=kit(u,w,.4),R=turnRing(r,h,18).map(p=>K.P(...p)),Q=turnRing(r,h-.025,18).map(p=>K.P(...p)),c=K.P(0,h,0);
  for(let i=0;i<18;i++){const j=(i+1)%18;corner(c,wide?bsLime:bsPlain,top);corner(R[i],wide?bsLime:bsPlain,top);corner(R[j],wide?bsLime:bsPlain,top);face(Q[i],Q[j],R[j],R[i],bsPlain,shade(top,.7))}
  if(wide)K.rows([turnRing(.27,.01),turnRing(.22,.03),turnRing(.05,.12),turnRing(.04,h*.6),turnRing(.1,h-.03)],black);
  else{K.box(0,0,.02,.035,.035,h-.04,steel);K.box(0,0,.01,.42,.05,.02,steel);K.box(0,0,.01,.05,.42,.02,steel)}
  stop(u,w,r*1.5,r*1.5,false,.5)
 }
 function slatChair(u,w,a,col=oak){
  const K=kit(u,w,a);K.box(0,0,.42,.44,.43,.045,col,bsBeam);
  for(const x of [-.2,.2]){K.box(x,-.19,0,.04,.04,.42,col,bsOak);K.box(x,.2,0,.042,.045,.98,col,bsOak);K.box(x,0,.17,.025,.36,.04,col,bsBeam)}
  K.box(0,.2,.9,.44,.03,.09,col,bsBeam);K.box(0,.2,.52,.4,.026,.05,col,bsBeam);for(let i=-2;i<=2;i++)K.box(i*.07,.2,.56,.036,.02,.35,col,bsOak);under(u,w,.42,.42,.5)
 }
 function deskChair(u,w,a){
  const K=kit(u,w,a);K.box(0,-.02,.44,.46,.44,.05,black);K.box(0,.21,.54,.44,.04,.42,[.11,.115,.12]);for(const s of [-1,1]){K.box(s*.25,.02,.64,.03,.34,.025,steel);K.box(s*.25,.16,.46,.025,.03,.18,steel)}
  K.box(0,0,.08,.05,.05,.36,steel);K.box(0,0,.05,.56,.045,.035,steel);K.box(0,0,.05,.045,.56,.035,steel);under(u,w,.46,.46,.45)
 }
 const here={near:2.6,when},coats=[[.13,.22,.4],[.5,.16,.14],[.24,.36,.27],[.62,.58,.5],[.17,.17,.2],[.45,.3,.42]];let turnOf=0;
 const person=(u,w,q,z,job,sit,table=.83,o={})=>castAt(at(u,w,0),at(q,z,0),job,{...here,sit,table,coat:coats[turnOf++%coats.length],...o});
 // Reading table along u, with n chairs a side.
 function longTable(u,w,n=3,{top=[.24,.19,.15],chairs=slatChair,pick=2,wood=oak,hub=true}={}){
  const L=.88*n+.2;box(u,w,.70,L,1.2,.055,wood,bsBeam);sheet(u-L/2+.09,w-.51,u+L/2-.09,w+.51,.757,bsPlain,top);box(u,w,.58,L-.2,1,.12,shade(wood,.86),bsBeam);
  for(const x of [-1,1]){for(const z of [-1,1])box(u+x*(L/2-.13),w+z*.47,0,.1,.1,.6,wood,bsOak);box(u+x*(L/2-.13),w,.14,.06,.86,.08,wood,bsBeam)}
  if(hub)for(let x=-L/2+.7;x<L/2;x+=1.4){box(u+x,w,.757,.22,.11,.09,black);box(u+x,w,.84,.08,.08,.06,black)}
  stop(u,w,L,1.24,false,.55);
  for(const s of [-1,1])for(let j=0;j<n;j++){
   const x=u+(j-(n-1)/2)*.88,a=s>0?0:PI;chairs(x,w+s*.8,a,wood);
   if((j*2+(s>0?1:0)+Math.abs(Math.round(u*3+w)))%5<pick)person(x,w+s*.78,x,w,deskJobs[Math.abs(Math.round(u+j*3+s*2+w))%8],.44,.76)
  }
 }
 function carrel(K0,x,z,a){
  // One place: desk, shelf with a light under it and screens on three sides.
  const C=Math.cos(a),S=Math.sin(a),K=kit(K0.u+x*K0.C-z*K0.S,K0.w+x*K0.S+z*K0.C,K0.a+a);
  K.box(0,-.36,0,1.22,.06,1.3,dark,bsOak);for(const s of [-1,1]){K.box(s*.6,0,.12,.05,.74,s>0?1.12:1.18,dark,bsOak);K.box(s*.6,.36,0,.075,.075,1.22,shade(dark,1.1),bsOak)}
  K.box(0,-.05,.7,1.16,.6,.04,shade(dark,1.25),bsBeam);K.box(0,-.24,1.1,1.16,.2,.03,dark,bsBeam);K.box(0,-.3,1.06,1.0,.05,.025,glowing);K.box(0,-.36,1.3,1.26,.09,.03,shade(dark,1.15),bsBeam)
 }
 const spin=(u,w,a=0)=>({u,w,a,C:Math.cos(a),S:Math.sin(a)});
 function pinwheel(u,w,a=.35,who=1){
  const K=spin(u,w,a);
  for(let i=0;i<4;i++){
   const t=i*PI/2,ox=Math.cos(t)*.62-Math.sin(t)*.40,oz=Math.sin(t)*.62+Math.cos(t)*.40;
   carrel(K,ox,oz,t);
   const cx=Math.cos(t)*.62-Math.sin(t)*.98,cz=Math.sin(t)*.62+Math.cos(t)*.98,U=u+cx*K.C-cz*K.S,W=w+cx*K.S+cz*K.C,Q=u+ox*K.C-oz*K.S,Z=w+ox*K.S+oz*K.C;
   deskChair(U,W,a+t);if(i%2===who%2)person(U,W,Q,Z,deskJobs[(i*3+who)%8],.45,.74)
  }
  stop(u,w,2.1,2.1,false,.7)
 }
 function wallCarrel(u,w,a,who){
  const K=spin(u,w,a);carrel(K,0,0,0);const [U,W]=[u-.62*Math.sin(a)*1,w+.62*Math.cos(a)];slatChair(U,W,a,dark);if(who)person(U,W,u,w,who,.44,.74);
  const side=Math.abs(Math.sin(a))>.5;stop(u,w,side?.8:1.25,side?1.25:.8,false,.8)
 }
 const books=(a,b,c,d,n)=>quad(a,b,c,d,56,[1.02,1,.96],n,1);
 function lowCase(u0,w0,u1,w1){
  const {L,K}=along(u0,w0,u1,w1);line(u0,w0,u1,w1,.5,false);K.box(0,0,0,L,.42,.98,oak,bsOak);K.box(0,0,0,L,.44,.1,black);K.box(0,0,.98,L+.1,.54,.055,coping,bsSlate);
  const n=Math.max(1,Math.round(L/1.35));
  for(const s of [-1,1])for(let i=0;i<n;i++){
   const x=-L/2+(i+.5)*L/n,h=L/n/2-.05;K.box(x,s*.212,.13,2*h,.01,.8,[.2,.12,.07]);
   for(const y of [.15,.55]){const f=.72+.2*speckOf(x+y+u0);books(K.P(x-h,y,s*.222),K.P(x-h+2*h*f,y,s*.222),K.P(x-h+2*h*f,y+.33,s*.222),K.P(x-h,y+.33,s*.222),1)}
   K.box(x,s*.214,.5,2*h,.03,.035,oak,bsBeam);K.box(x-h-.05,s*.214,.1,.09,.03,.86,oak,bsOak)
  }
 }
 const speckOf=v=>{const s=Math.sin(v*127.1)*43758.5;return s-Math.floor(s)};
 // A range of open stacks, black steel shelving between panelled oak ends.
 function range(u,w,D,H=2.2){
  stop(u,w,.62,D+.1,true,.9);box(u,w,0,.5,D,H,[.10,.085,.075]);
  for(const s of [-1,1]){
   books(at(u+s*.262,w-D/2+.06,.12),at(u+s*.262,w+D/2-.06,.12),at(u+s*.262,w+D/2-.06,H-.06),at(u+s*.262,w-D/2+.06,H-.06),Math.max(1,Math.round(D/2.7)));
   for(let i=0;i<=Math.round(D/.92);i++)box(u+s*.27,w-D/2+i*D/Math.round(D/.92),.06,.03,.045,H-.05,black);
   box(u,w+s*(D/2+.02),0,.62,.07,H+.08,oak,bsOak);
   for(const h of [.12,1,H-.12])box(u,w+s*(D/2+.06),h,.6,.03,.1,shade(oak,1.05),bsBeam);
   box(u,w+s*(D/2+.13),H+.02,.12,.2,.05,[.42,.33,.2])
  }
  box(u,w,H,.6,D+.12,.07,oak,bsBeam)
 }
 // Lamps: broad bronze rings, tiered white pendants and slim linear lights.
 function ringLamp(u,w,H=3.2,r=.62){
  const K=kit(u,w),h=H-.3;K.rows([turnRing(r-.06,h+.01,24),turnRing(r,h,24),turnRing(r+.02,h+.07,24),turnRing(r,h+.14,24),turnRing(r-.1,h+.15,24)],[.46,.34,.17]);
  const c=K.P(0,h+.02,0),R=turnRing(r-.05,h+.015,24).map(p=>K.P(...p));for(let i=0;i<24;i++){corner(c,bsPlain,glowing);corner(R[i],bsPlain,glowing);corner(R[(i+1)%24],bsPlain,glowing)}
  for(const s of [-1,1])K.box(s*(r-.2),0,h+.14,.02,.02,H-h-.14,black)
 }
 function tiered(u,w,H=3.2){
  const K=kit(u,w),h=H-.62;K.box(0,0,h+.3,.03,.03,H-h-.3,steel);
  for(const [r,y,t] of [[.34,h+.16,.10],[.22,h+.06,.08],[.13,h-.03,.07]])K.rows([turnRing(r,y,18),turnRing(r*.93,y+t*.35,18),turnRing(r*.6,y+t*.8,18),turnRing(r*.26,y+t,18)],[1.46,1.41,1.28]);
  K.rows([turnRing(.05,h-.09,10),turnRing(.09,h-.05,10),turnRing(.06,h+.02,10)],glowing)
 }
 const strip=(u,w,L,H,turn=false)=>{box(u,w,H,turn?.12:L,turn?L:.12,.05,steel);box(u,w,H-.012,turn?.09:L-.05,turn?L-.05:.09,.012,glowing)};
 return {here,coats,face,sheet,kit,under,line,brickWall,whiteWall,panelled,glazing,pier,beam,tub,pillow,club,drum,pedestal,slatChair,deskChair,longTable,carrel,pinwheel,wallCarrel,lowCase,range,ringLamp,tiered,corner,between,stop,along,turnRing,pouf,person,spin,books,speckOf,strip,box}
}
function bassRooms(){
 const mid=bassXZ(-38,1),part={x:mid[0],z:mid[1],a:new Strip(),reach:140,bass:true},saved=batch;
 batches.set('bass',part);batch=part.a;bassShades.length=0;
 let floor=bassFloor,low=false;
 const {oak,dark,black,steel,blue,cream,coping,pale,board,glowing,soft}=fitout;
 const at=(u,w,h)=>{const [x,z]=bassXZ(u,w+1);return [x,floor+h,z]};
 const {here,coats,face,sheet,kit,under,line,brickWall,whiteWall,panelled,glazing,pier,beam,tub,club,drum,pedestal,deskChair,longTable,pinwheel,wallCarrel,lowCase,range,ringLamp,tiered,between,stop,along,turnRing,pouf,person,books,speckOf,strip,box}=roomKit(at,{mark:(u,w,L,D,tall)=>bassFurniture.push([u,w+1,L,D,low,tall]),shadow:(u,w,L,D,k)=>bassShades.push([u,w,L,D,low,k]),when:()=>inBass});
 // ---- Wright Reading Room, below the end of Sterling's nave.
 floor=bassFloor+wrightRise;
 sheet(-118,-15,-90,-2.6,0,bsRug);sheet(-118,2.6,-90,15,0,bsRug);sheet(-118,-2.6,-90,2.6,0,bsSlate);for(const s of [-1,1])sheet(-118,s*2.6,-90,s*2.95,.004,bsLime);
 for(const [a,b,c,d] of [[-118,-15,-101.2,15],[-96.8,-15,-90,15],[-101.2,-15,-96.8,8.9],[-101.2,13.46,-96.8,15]])sheet(a,b,c,d,3.55,bsTile);
 brickWall(-118,-15,-118,15,3.55);
 // The round well of the spiral stair, cut through to the nave above.
 for(let i=0;i<32;i++){
  const U=wrightCenter[0],W=wrightCenter[1]-1,p=t=>[U+2.16*Math.cos(t*PI/16),W+2.16*Math.sin(t*PI/16)],e=t=>{const c=Math.cos(t*PI/16),s=Math.sin(t*PI/16),k=1/Math.max(Math.abs(c)/2.2,Math.abs(s)/2.31);return [U+k*c,W+k*s]},[a,b]=[p(i),p(i+1)],[c,d]=[e(i+1),e(i)],H=naveFrame.Y-floor;
  face(at(...a,3.55),at(...b,3.55),at(...c,3.55),at(...d,3.55),bsPlain,pale);face(at(...a,3.55),at(...b,3.55),at(...b,H),at(...a,H),bsLime,white)
 }
 for(const s of [-1,1]){
  brickWall(-118,s*15,-90,s*15,3.55);brickWall(-90,s*2.8,-90,s*15,3.55);beam(-118,s*2.9,-90,s*2.9,3.55);
  for(const u of [-114.4,-107.2,-94.2])pier(u,s*2.9,3.55);for(const u of [-114.4,-107.2,-101.6,-94.2])beam(u,s*3.1,u,s*(s>0&&u===-101.6?8.6:14.9),3.55);
  for(const u of [-110.8,-104.6])for(const w of [5.7,10.6]){longTable(u,s*w,4,{pick:w>6?2:1});ringLamp(u,s*w,3.55)}
  if(s<0){longTable(-97.8,-6,3);longTable(-97.8,-10.8,3);ringLamp(-97.8,-6,3.55);ringLamp(-97.8,-10.8,3.55)}
  for(let i=0;i<3;i++)lowCase(-117+i*4.6,s*14.6,-113+i*4.6,s*14.6);
  club(-93,s*5.4,PI/2);club(-93,s*7,PI/2);drum(-91.6,s*6.2,.42)
 }
 for(const u of [-115,-109,-103,-97,-92])tiered(u,0,3.55);
 // ---- Tunnel from Sterling: brick, a shallow vault and three woven hangings a side.
 const rise=wrightRise;floor=bassFloor+rise;
 sheet(-90,-2.8,-74,2.8,.002,bsSlate);for(const s of [-1,1])sheet(-90,s*2.8,-74,s*2.45,.006,bsLime);
 for(const s of [-1,1]){
  box(-80,s*2.9,-1.6,20,.2,4.75,white,bsBrick);box(-82,s*2.79,0,16,.05,.14,black);box(-82,s*2.78,2.86,16,.14,.16,oak,bsBeam);box(-72,s*2.78,2.86,4,.14,.16,oak,bsBeam);
  for(const u of [-86.6,-82,-77.4]){
   const A=at(u-1.7,s*2.765,.55),B=at(u+1.7,s*2.765,.55),C=at(u+1.7,s*2.765,2.7),D=at(u-1.7,s*2.765,2.7),p=(q,x,y)=>vertex(q,x,y,bassArt,[1.05,1.02,.98]);
   p(A,.005,.985);p(B,.73,.985);p(C,.73,.52);p(C,.73,.52);p(D,.005,.52);p(A,.005,.985);box(u,s*2.76,2.68,3.55,.05,.05,black)
  }
 }
 function barrel(u0,u1,half,spring,crown,ribs,mid=0,n=10){
  const arc=(i,k=0)=>{const t=i/n*2-1;return [mid+t*half,spring+(crown-spring)*(1-t*t)-k]};
  for(let i=0;i<n;i++){const [a,h]=arc(i),[b,g]=arc(i+1);face(at(u0,a,h),at(u1,a,h),at(u1,b,g),at(u0,b,g),bsPlain,pale);
   for(const u of ribs){const w=.16,[,p]=arc(i,.13),[,q]=arc(i+1,.13);face(at(u-w,a,p),at(u+w,a,p),at(u+w,b,q),at(u-w,b,q),bsBeam,oak);for(const s of [-1,1])face(at(u+s*w,a,p),at(u+s*w,b,q),at(u+s*w,b,g),at(u+s*w,a,h),bsBeam,oak)}}
 }
 barrel(-90,-70,2.8,3.0,3.55,[-89.8,-84.3,-79.7,-75,-70.2]);for(const u of [-87,-82,-77,-72.5])tiered(u,0,3.62);
 for(let i=0;i<10;i++)box(-73.8+i*.4,0,-(i+1)*.16-.19,.4,5.6,.19,white,bsLime);
 box(-70,0,4.3+0-rise,.2,5.8,1.1,cream);
 // Iron gates and handrails stand open where the steps meet the lobby.
 for(const s of [-1,1]){
  for(let i=0;i<=16;i++){const u=-74+i*.25,h=u>-74?-.4*(u+74):0;box(u,s*1.75,h,.035,.035,1.25+(i%2?.1:0),black)}
  const a=at(-74,s*1.75,.98),b=at(-70,s*1.75,-.62),c=at(-70,s*1.75,-.55),d=at(-74,s*1.75,1.05);face(a,b,c,d,bsPlain,black);
  bassFurniture.push([-72,1+s*1.75,4,.1,false,false])
 }
 floor=bassFloor;
 // ---- Courtyard level. A tiled lobby opens east to the lounge between two courts.
 sheet(-70,-8,-65,8,0,bsSlate);sheet(-65,-22,-61.4,22,0,bsSlate);sheet(-61.4,-8.6,-60.8,8.6,.002,bsLime);sheet(-70,-5.3,-61.4,-4.9,.004,bsLime);sheet(-70,4.9,-61.4,5.3,.004,bsLime);
 for(const s of [-1,1]){
  sheet(-60.8,s*1.5,-16,s*5,0,bsRug);sheet(-60.8,s*5,-16,s*5.5,.002,bsLime);sheet(-60.8,s*5.5,-16,s*8.6,0,bsSlate);sheet(-51,s*8.6,-16,s*9,.002,bsLime);sheet(-51,s*9,-16,s*22,0,bsRug);sheet(-61.4,s*18.6,-51,s*22,0,bsRug)
 }
 for(const [a,b] of [[-60.8,-41],[-33,-30],[-22,-16]])sheet(a,-1.5,b,1.5,0,bsRug);
 for(const s of [-1,1]){brickWall(-70,s*2.9,-70,s*8);brickWall(-70,s*8,-65,s*8);brickWall(-65,s*8,-65,s*22);brickWall(-65,s*22,-16,s*22)}
 // Ceilings: tile at 3.2, higher over the lobby, open over courts and stairs.
 sheet(-70,-5.3,-61.4,5.3,4.32,bsPlain,pale);for(const s of [-1,1])sheet(-70,s*5.3,-65,s*8,3.2,bsTile);
 for(const s of [-1,1]){sheet(-65,s*5.3,-61.4,s*22,3.2,bsTile);sheet(-61.4,s*0,-51,s*8.4,3.2,bsTile);sheet(-61.4,s*18.6,-51,s*22,3.2,bsTile);sheet(-51,0,-16,s*22,3.2,bsTile)}
 const frieze=(u0,w0,u1,w1,n,inward)=>{
  const {L,K}=along(u0,w0,u1,w1);K.box(0,0,2.84,L,.5,.34,oak,bsBeam);K.box(0,0,3.16,L,.62,.07,shade(oak,1.08),bsBeam);K.box(0,0,3.22,L,.3,1.1,oak,bsBeam);K.box(0,0,4.18,L,.5,.14,shade(oak,1.08),bsBeam);
  const z=inward*.162,m=Math.floor(n/2),v=(x,h,p,q)=>vertex(K.P(x,h,z),p,q,bassArt,[1.1,1.08,1]);
  for(let i=0;i<n;i++){
   const a=-L/2+i*L/n+.02,b=-L/2+(i+1)*L/n-.02;v(a,3.25,.002,.498);v(b,3.25,.498,.498);v(b,4.17,.498,.004);v(b,4.17,.498,.004);v(a,4.17,.002,.004);v(a,3.25,.002,.498)
  }
  if(n%2){const c=-L/2+(m+.5)*L/n,y=inward*.17,p=(x,h,s,t)=>vertex(K.P(x,h,y),inward*s>0?.995:.755,t,bassArt,[1.1,1.08,1]);p(c-.3,3.25,-1,.98);p(c+.3,3.25,1,.98);p(c+.3,4.17,1,.52);p(c+.3,4.17,1,.52);p(c-.3,4.17,-1,.52);p(c-.3,3.25,-1,.98)}
 };
 frieze(-61.5,-5.3,-61.5,5.3,11,1);frieze(-69.8,-5.3,-69.8,5.3,11,-1);frieze(-70,-5.3,-61.4,-5.3,9,1);frieze(-70,5.3,-61.4,5.3,9,-1);
 for(const s of [-1,1]){pier(-69.4,s*3.35);pier(-61.5,s*5.3);pier(-69.5,s*5.3)}
 {const K=kit(-65.7,0);K.box(0,0,3.5,.02,.02,.82,black);K.box(0,0,2.78,.26,.26,.05,black);K.box(0,0,2.83,.2,.2,.62,soft);for(const x of [-.12,.12])for(const z of [-.12,.12])K.box(x,z,2.8,.035,.035,.7,black);K.box(0,0,3.44,.3,.3,.08,black)}
 // Two sunken courts, glazed on three sides, with a stair against the brick.
 for(const s of [-1,1]){
  const m=s*13.5;sheet(-61,m-5,-51,m+5,.014,bsSlate,[1.12,1.14,1.12]);
  glazing(-61,m-5,-61,m+5);glazing(-51,m-5,-51,m+5);
  glazing(-61,s*8.5,-57.1,s*8.5);glazing(-54.9,s*8.5,-51,s*8.5);box(-56,s*8.5,3,2.2,.2,.2,black);
  for(const t of [-1,1])kit(-56+t*1.1,s*8.5+s*.45,PI/2).box(0,0,.05,.9,.05,2.9,black);
  brickWall(-61,s*18.5,-51,s*18.5,3.2,.24);
  const top=(u,w)=>ground(...bassXZ(u,w+1))-floor;
  for(const [a,b,c,d] of [[-61,m-5,-61,m+5],[-51,m-5,-51,m+5],[-61,m-5,-51,m-5],[-61,m+5,-51,m+5]]){
   const {L,K}=along(a,b,c,d),h=Math.max(top(a,b),top(c,d),top((a+c)/2,(b+d)/2));
   K.box(0,0,3.2,L+.3,.3,.34,[1.02,.98,.9],bsLime);K.box(0,0,3.54,L+.3,.28,h-3.1,white,bsBrick);K.box(0,0,h+.42,L+.46,.44,.2,[1.02,.98,.9],bsLime);
   for(let i=0;i<=Math.round(L/.5);i++)K.box(-L/2+i*L/Math.round(L/.5),0,h+.6,.035,.035,.5,black);K.box(0,0,h+1.08,L,.05,.05,black)
  }
  for(let i=0;i<8;i++)box(-59.6+i*.34,s*17.7,0,.34,1.2,(i+1)*.18,[.82,.82,.78],bsLime);
  box(-55.9,s*17.7,0,1.7,1.2,1.44,white,bsBrick);box(-55.9,s*17.7,1.44,1.7,1.2,.08,[.9,.9,.84],bsLime);box(-55.9,s*18.33,1.52,1.3,.1,2.2,[1.02,.98,.9],bsLime);box(-55.9,s*18.27,1.52,.92,.06,1.98,[.2,.25,.22]);
  for(let i=0;i<=11;i++){const u=-59.7+i*.42,h=Math.min(1.5,Math.max(0,(u+59.77)*.53));box(u,s*17.1,h,.03,.03,1,black)}
  bassFurniture.push([-57.4,1+s*17.7,4.8,1.3,false,false]);
  box(-52.6,s*17.6,0,2.6,1.3,.42,[.8,.8,.74],bsLime);for(let i=0;i<7;i++)kit(-53.6+i*.34,s*(17.4+.2*(i%2))).rows([turnRing(.12,.4,8),turnRing(.27,.55,8),turnRing(.2,.78,8),turnRing(.02,.9,8)],i%3?[.2,.36,.13]:[.3,.44,.16]);bassFurniture.push([-52.6,1+s*17.6,2.6,1.3,false,false]);
  for(const [u,w] of [[-58.2,11.4],[-53.8,12.6],[-57.2,15.1]]){
   pedestal(u,s*w,.36,.7,steel);for(const a of [.5,2.6,4.7]){const x=u+.72*Math.sin(a),z=s*w+.72*Math.cos(a),K=kit(x,z,-a);K.box(0,0,.43,.42,.4,.02,black);for(let i=-3;i<=3;i++)K.box(i*.06,.2,.44,.012,.012,.36,black);K.box(0,.2,.79,.42,.02,.02,black);K.box(0,.2,.62,.42,.015,.015,black);for(const p of [-.18,.18])for(const q of [-.17,.17])K.box(p,q,0,.015,.015,.44,black)}
  }
  // Swivel chairs at the glass, study carrels across the aisle from it.
  for(const [u,a] of [[-59.6,.4],[-58,-.3],[-53.6,.3],[-52.1,-.4]]){tub(u,s*7.35,s>0?PI+a:a,blue,{metal:true});pedestal(u+.72,s*7.6,.26,.6)}
  for(const w of [10.4,12.2,14,15.8])tub(-62.1,s*w,PI/2+.2*Math.sin(w),blue,{metal:true});
  for(const w of [11.3,14.9])pedestal(-61.7,s*w,.26,.6);
  person(-62.1,s*12.2,-61,s*12.2,'type',.44,.66);person(-58,s*7.35,-58,s*8.5,s>0?'read':'phone',.44,.66);person(-53.6,s*7.35,-53.6,s*8.5,'type',.44,.66);
  for(const w of [10.2,11.6,13,14.4,15.8])wallCarrel(-64.5,s*w,-PI/2,w===11.6||w===15.8?deskJobs[(w|0)%8]:null);
  // Individual study rooms line the carpeted corridor east of each court.
  panelled(-48.5,s*9.3,-48.5,s*21.9,3.2,s>0?[1.5,3.8,6.1,8.4,10.7]:[1.9,4.2,6.5,8.8,11.1]);panelled(-48.5,s*9.3,-45.9,s*9.3,3.2,[1.3]);panelled(-45.9,s*9.3,-45.9,s*21.9);
  box(-49.8,s*21.86,0,1,.06,2.16,[.42,.27,.16],bsOak);for(const t of [-1,1])box(-49.8+t*.2,s*21.82,1.05,.26,.03,.9,[.85,.75,.55]);
  // Lounge: blue shell chairs, ottomans and drum tables on either side of the axis.
  drum(-56.6,s*3,.62);pouf(-55.75,s*3.7);pouf(-57.5,s*2.1);pouf(-55.6,s*2.3);
  tub(-58.5,s*3.4,PI/2-s*.1);tub(-58.4,s*4.5,PI/2-s*.6);tub(-56.7,s*4.55,s>0?0:PI);tub(-54.4,s*3,-PI/2);pedestal(-54.1,s*3.9,.34);pedestal(-58.9,s*2.5,.34);
  tub(-51.6,s*2.6,PI/2+s*.3);tub(-51.6,s*4.1,PI/2-s*.3);pedestal(-50.9,s*3.35,.36);drum(-52.9,s*3.4,.42,.4);
  person(-58.5,s*3.4,-56.6,s*3,s>0?'type':'phone',.44,.66);person(-54.4,s*3,-56.6,s*3,s>0?'read':'type',.44,.66);person(-51.6,s*2.6,-50,s*2.9,s>0?'sip':'read',.44,.66);
  longTable(-47.1,s*2.95,3);longTable(-43.9,s*2.95,3,{pick:3});
  ringLamp(-54.6,s*3.4);ringLamp(-45.5,s*2.95);ringLamp(-58.4,s*7,3.2,.5);
  for(const u of [-50.2,-42,-35.4,-28.6,-21.8])pier(u,s*5.25);for(const u of [-37.4,-29.6,-21.8])if(s>0||u>-26)pier(u,s*17.9);
  beam(-61.2,s*5.25,-16.2,s*5.25);beam(-51,s*8.75,-16.2,s*8.75,3.2,.3);
  for(const u of [-50.2,-42,-35.4,-28.6,-21.8]){beam(u,s*5.4,u,s*8.6);if(u>-48)beam(u,s*8.9,u,s*21.9)}
  beam(-42,s*1.8,-42,s*5.1);beam(-21.8,s*1.8,-21.8,s*5.1);beam(-50.2,0,-50.2,s*5.1)
 }
 ringLamp(-57.6,0,3.2,.78);
 // Stair wells: panelled parapets under a slate coping, low bookcases outside them.
 for(const [a,b] of bassFlights){
  const m=(a+b)/2,dir=Math.sign(b-a);
  for(const s of [-1,1]){
   // The panelling runs from the coping to the floor below.
   const K=kit(m,s*1.6);K.box(0,0,-4.05,8.1,.16,5.05,dark,bsOak);for(const z of [-1,1]){for(const h of [-.62,.1,.86])K.box(0,z*.095,h,8.1,.03,.11,shade(dark,1.12),bsBeam);for(let i=0;i<=9;i++)K.box(-4+i*8/9,z*.095,-4.05,.11,.032,5,shade(dark,1.12),bsOak)}
   K.box(0,0,1,8.4,.46,.075,coping,bsSlate);
   // Handrail on brackets, following the steps.
   const y=t=>-4.05*t+.9,p=(t,h,w)=>at(blend(a,b,t),s*(1.44+w),y(t)+h);
   for(const [q,r] of [[0,.055],[-.05,0]]){face(p(0,q,-.05),p(1,q,-.05),p(1,r,-.05),p(0,r,-.05),bsPlain,black)}face(p(0,.055,-.05),p(1,.055,-.05),p(1,.055,.02),p(0,.055,.02),bsPlain,black);
   for(let i=0;i<=6;i++)box(blend(a,b,i/6),s*1.42,y(i/6)-.1,.04,.1,.12,black);
   lowCase(m-3.6,s*2.12,m+3.6,s*2.12);club(m+1.2*dir,s*3.1,-dir*PI/2,[.33,.17,.11]);club(m-1.4*dir,s*3.1,dir*PI/2,[.33,.17,.11]);person(m+1.2*dir,s*3.1,m,s*3.1,s*dir>0?'read':'phone',.45,.66)
  }
  // The far end closes above the steps with panelling and the same coping.
  const e=b+.08*dir;box(e,0,-.45,.16,3.2,1.45,dark,bsOak);for(let i=0;i<=4;i++)box(e-.09*dir,-1.4+i*.7,-.45,.03,.1,1.45,shade(dark,1.12),bsOak);box(e,0,1,.46,3.6,.075,coping,bsSlate);bassFurniture.push([e,1,.3,3.3,false,false]);
  for(let i=0;i<24;i++){const u=blend(a,b,(i+.5)/24),h=-(i+1)*4.05/24;box(u,0,h-.18,8/24+.003,3.04,.18,[1.02,1,.94],bsLime);box(u-dir*.155,0,h-.012,.025,3.04,.014,[.55,.5,.42])}
  tiered(m,0);tiered(m-3*dir,0)
 }
 tiered(-31.5,0);tiered(-18.6,0);
 // Library Services along the north side: counter, screens and lit shelves behind.
 for(let i=0;i<5;i++){const u=-42.2+i*2.9;box(u,-10,0,2.86,.8,1,oak,bsOak);for(const x of [-1.38,-.46,.46,1.38])box(u+x,-9.585,.12,.1,.03,.84,shade(oak,1.08),bsOak);for(const h of [.1,.86])box(u,-9.585,h,2.86,.03,.12,shade(oak,1.08),bsBeam)}
 box(-36.4,-10,1,14.8,1,.06,coping,bsSlate);stop(-36.4,-10,14.6,.95,false,.9);
 for(const u of [-41.6,-38.2,-34.2,-31]){box(u,-10.1,1.06,.3,.2,.03,black);box(u,-10.1,1.09,.05,.05,.16,black);box(u,-10.12,1.2,.56,.04,.36,black);box(u,-10.145,1.22,.52,.01,.32,[.55,.75,1.05])}
 panelled(-45.8,-13.2,-26,-13.2,3.2,[1.3,18.5]);panelled(-26,-13.2,-26,-21.9,3.2,[4.4]);stop(-36,-17.6,20,8.7,true,0);
 for(let i=0;i<4;i++){const u=-41+i*3.4;box(u,-13.02,.95,2.7,.32,1.75,[.22,.13,.07],bsOak);box(u,-12.9,2.62,2.8,.3,.1,oak,bsBeam);box(u,-12.93,2.56,2.5,.05,.05,glowing);for(let j=0;j<3;j++){const y=1+j*.54;box(u,-12.93,y-.05,2.7,.3,.04,oak,bsBeam);books(at(u-1.25,-12.77,y),at(u+.4+.7*speckOf(u+j),-12.77,y),at(u+.4+.7*speckOf(u+j),-12.77,y+.38),at(u-1.25,-12.77,y+.38),1)}}
 for(const [u,job] of [[-41.4,'type'],[-34,'type'],[-30.8,'shelve']])person(u,-11.05,u,-10,job,0,1,{coat:[.1,.2,.34]});person(-34.1,-8.7,-34.1,-10,'wait',0);
 // The 2019 study area on the south side: carrels in pinwheels and more soft seats.
 for(const [u,w,a,q] of [[-41.4,14.4,.3,1],[-33.4,14.6,-.2,0],[-25.6,14.2,.45,1],[-21.4,-14.6,.2,0]]){pinwheel(u,w,a,q);ringLamp(u,w)}
 for(const u of [-43.4,-40.2,-34.8,-32,-26.6,-24])wallCarrel(u,21.3,PI,u===-40.2||u===-26.6?'type':u===-32?'write':null);
 for(const [a,b] of [[-44.6,-38.4],[-36.6,-30.2],[-27.8,-22.6]]){lowCase(a,10,b,10);tub((a+b)/2-.8,11.5,.3,blue,{tall:true,high:1.14});tub((a+b)/2+.9,11.5,-.3,blue,{tall:true,high:1.14});pedestal((a+b)/2+.05,11.3,.28)}
 for(const u of [-37.4,-29.5]){drum(u,15.4,.46);tub(u-1.05,15.2,PI/2,[.52,.13,.09],{tall:true,high:1.1});tub(u+1.05,15.6,-PI/2,[.52,.13,.09],{tall:true,high:1.1})}person(-38.45,15.2,-37.4,15.4,'read',.44,.66);
 longTable(-21.6,-18.8,3,{pick:3});box(-25.6,-10.7,0,.7,1.6,.95,cream);box(-25.6,-10.7,.95,.62,.7,.32,black);box(-25.6,-11.4,.95,.4,.4,.5,[.4,.55,.8]);stop(-25.6,-10.7,.8,1.7);tub(-19.4,-10.8,.5);tub(-17.8,-11,-.5);pedestal(-18.6,-10.6,.32);
 // ---- Thain Family Café, a vaulted slate hall between the two Cross Campus doors.
 sheet(-16,-26.95,-4.5,26,0,bsSlate);for(let w=-21;w<=21;w+=4.2)sheet(-15.6,w-.22,-4.5,w+.22,.003,bsLime);for(const u of [-15.7,-5])sheet(u-.25,-26.9,u+.25,26,.004,bsLime);
 {const n=12,arc=(i,k=0)=>{const t=i/n*2-1;return [-10.25+t*5.75,2.98+.95*(1-t*t)-k]};
  for(let i=0;i<n;i++){
   const [a,h]=arc(i),[b,g]=arc(i+1),[,p]=arc(i,.13),[,q]=arc(i+1,.13);face(at(a,-26.95,h),at(a,26,h),at(b,26,g),at(b,-26.95,g),bsPlain,pale);
   for(let w=-25.2;w<=25.3;w+=4.2){face(at(a,w-.17,p),at(a,w+.17,p),at(b,w+.17,q),at(b,w-.17,q),bsBeam,oak);for(const s of [-1,1])face(at(a,w+s*.17,p),at(b,w+s*.17,q),at(b,w+s*.17,g),at(a,w+s*.17,h),bsBeam,oak)}
  }
  for(const u of [-15.85,-4.72])beam(u,-26.9,u,26,3.02,.4);
  for(let w=-23.1;w<=23.2;w+=4.2)for(const u of [-12.9,-7.7])tiered(u,w,3.78)}
 brickWall(-4.5,-26.95,-4.5,-25.75,3.02);brickWall(-16,-26.95,-4.5,-26.95,3.3);brickWall(-16,26,-4.5,26,3.3);
 for(const s of [-1,1]){
  // Steel and glass toward the reading rooms, with openings on axis and at the promenades.
  glazing(-16,s*2,-16,s*4.9,{sill:0,H:2.98});glazing(-16,s*8.7,-16,s*21.9,{sill:0,H:2.98});for(const w of [5.25,13.6,21.6])pier(-15.75,s*w,2.98);brickWall(-16,s*22,-16,s*(s<0?26.95:26));
  panelled(-4.5,s*3.7,-4.5,s<0?-22.3:22.8,3.02,[14.6]);box(-4.62,s<0?-24:24.5,3,.34,3.6,.5,oak,bsBeam);
  for(const [u,w] of [[-12.6,7.6],[-13.4,11.2],[-12.2,14.8],[-13.5,18.2],[-10.4,17],[-10.2,9.6]]){
   pedestal(u,s*w,.5,.73,[.46,.40,.33],true);
   for(const a of [.3,2.3,4.4]){const x=u+.86*Math.sin(a),z=s*w+.86*Math.cos(a),K=kit(x,z,-a);K.box(0,0,.43,.44,.42,.035,black);const T=[-.21,-.14,-.07,0,.07,.14,.21];for(const i of T){face(K.P(i,.45,.2),K.P(i+.012,.45,.2),K.P(i+.012,.82,.27),K.P(i,.82,.27),bsPlain,steel)}for(const h of [.5,.6,.7,.82])face(K.P(-.22,h,.2+.19*(h-.45)),K.P(.22,h,.2+.19*(h-.45)),K.P(.22,h+.014,.2+.19*(h-.45)),K.P(-.22,h+.014,.2+.19*(h-.45)),bsPlain,steel);for(const p of [-.19,.19])for(const q of [-.18,.2])K.box(p,q,0,.02,.02,.44,steel);under(x,z,.4,.4,.4);
    if((Math.round(w*10+a*10)+(s>0?1:0))%3===0)person(x,z,u,s*w,['sip','talk','type','read','talk','eat'][Math.round(w+a)%6],.45,.74)}
  }
  box(-5.05,s*8.6,0,.7,2.2,.92,oak,bsOak);box(-5.05,s*8.6,.92,.8,2.3,.05,coping,bsSlate);for(let i=0;i<4;i++)box(-5.05,s*8.6-.7+i*.4,.97,.16,.16,.26,i%2?steel:[.3,.2,.12]);stop(-5.05,s*8.6,.8,2.3)
 }
 // The counter sits in a lit recess in the panelling, so the hall stays clear.
 box(-1.6,0,0,.14,7.4,3.02,oak,bsOak);for(const s of [-1,1])box(-3.05,s*3.7,0,3,.14,3.02,oak,bsOak);sheet(-4.6,-3.7,-1.6,3.7,.004,bsLime);sheet(-4.6,-3.7,-1.6,3.7,3.0,bsPlain,cream);box(-4.55,0,2.62,.3,7.3,.4,oak,bsBeam);
 box(-4.72,0,0,.72,6.6,1.02,oak,bsOak);box(-4.72,0,1.02,.86,6.8,.06,coping,bsSlate);for(let i=0;i<=7;i++)box(-5.09,-3.2+i*6.4/7,.1,.03,.1,.9,shade(oak,1.08),bsOak);bassFurniture.push([-4.72,1,.9,6.8,false,false]);under(-4.9,0,1.1,6.8,.8);
 box(-4.72,2.1,1.08,.6,1.6,.42,[.52,.6,.62]);box(-4.72,2.1,1.1,.56,1.5,.06,[1.4,1.25,.9]);for(let i=0;i<5;i++)for(let j=0;j<2;j++)box(-4.86+j*.24,1.5+i*.3,1.16,.13,.17,.08,[[.78,.5,.24],[.45,.26,.14],[.86,.66,.36]][(i+j)%3]);
 box(-4.62,-.2,1.08,.44,.9,.5,steel);box(-4.86,-.2,1.2,.06,.8,.08,black);box(-4.62,-.2,1.58,.4,.8,.06,[.85,.86,.88]);box(-4.62,.72,1.08,.26,.26,.52,black);box(-4.75,-2.1,1.08,.36,.36,.3,black);box(-4.9,-2.1,1.18,.02,.3,.22,[.6,.8,1.1]);
 for(const h of [1.3,1.75])box(-1.85,0,h,.36,5.6,.05,oak,bsBeam);for(let i=0;i<22;i++)box(-1.85,-2.6+i*.25,i%2?1.35:1.8,.12,.12,.16+.06*(i%3),[[.93,.9,.84],[.2,.3,.45],[.5,.3,.16]][i%3]);for(let i=0;i<3;i++){box(-1.72,-1.9+i*1.9,2.18,.05,1.6,.62,board);for(let j=0;j<4;j++)box(-1.76,-1.9+i*1.9-.2+.1*(j%2),2.3+j*.11,.02,.9-.2*(j%3),.025,[.8,.8,.74])}
 for(const w of [-2.4,-.8,.8,2.4])tiered(-4.0,w,3);
 person(-3.75,-2.1,-4.7,-2.1,'serve',0,1,{coat:[.12,.14,.16]});person(-3.75,-.1,-4.7,-.1,'brew',0,1,{coat:[.12,.14,.16]});person(-6.1,-2.1,-4.7,-2.1,'wait',0);

 // ---- Lower level. The stairs meet on a limestone landing between brick piers.
 low=true;floor=bassFloor-4.05;
 sheet(-66,-22,-8,22,0,bsRug);sheet(-33.2,-5.6,-29.8,5.6,.004,bsLime);sheet(-42.6,-5.6,-41.1,5.6,.004,bsLime);
 for(const s of [-1,1]){sheet(-66,s*0,-41,s*5.5,3.5,bsTile);sheet(-41,s*1.5,-22,s*5.5,3.5,bsTile);sheet(-22,0,-8,s*5.5,3.5,bsTile);sheet(-66,s*17.3,-8,s*22,3.5,bsTile);sheet(-66,s*5.5,-50,s*17.3,3.5,bsTile);sheet(-18,s*5.5,-8,s*17.3,3.5,bsTile);barrel(-50,-18,5.9,3.0,3.62,[-49.8,-43,-36.2,-29.4,-22.6,-18.2],s*11.4)}
 sheet(-33,-1.5,-30,1.5,3.5,bsTile);
 brickWall(-66,-22,-66,22,3.5);brickWall(-8,-22,-8,22,3.5);for(const s of [-1,1])brickWall(-66,s*22,-8,s*22,3.5);
 for(const [a,b] of bassFlights){const m=(a+b)/2,dir=Math.sign(b-a);
  // Shut the space under each flight behind a panelled back and sides.
  box(a-.08*dir,0,0,.16,3.36,3.5,dark,bsOak);for(let i=0;i<=4;i++)box(a-.18*dir,-1.5+i*.75,.1,.04,.1,3.3,shade(dark,1.12),bsOak);for(const h of [.1,1,2.2,3.3])box(a-.18*dir,0,h,.04,3.3,.12,shade(dark,1.12),bsBeam);
  bassFurniture.push([a-.1*dir,1,.3,3.4,true,true]);for(const s of [-1,1])bassFurniture.push([m,1+s*1.6,8.1,.2,true,true]);under(m,0,8.2,3.3,.8)}
 for(const s of [-1,1]){
  for(const u of [-50.2,-42,-35.4,-28.6,-21.8]){pier(u,s*5.5,3.3);pier(u,s*17.2,3.3)}
  beam(-59.6,s*5.5,-18,s*5.5,3.32);beam(-57.5,s*17.2,-18,s*17.2,3.32);
  for(const u of [-50.2,-42,-21.8])beam(u,0,u,s*5.3,3.5);
  // Leather chairs around drum tables, then long tables, west of the stairs.
  for(const u of [-44.2,-46.2,-48.4]){club(u,s*1.75,s>0?PI:0);if(u!==-46.2)club(u,s*4.6,s>0?0:PI)}
  drum(-45.2,s*3.2,.52);drum(-48.3,s*3.2,.42,.5);pouf(-46.5,s*4.4);pouf(-46.4,s*3);
  person(-44.2,s*1.75,-44.2,s*3.4,'phone',.42,.6);person(-48.4,s*4.6,-48.4,s*3,s>0?'read':'type',.42,.6);
  longTable(-52.7,s*2.8,3,{top:[.86,.82,.72]});longTable(-56.2,s*2.8,3,{top:[.86,.82,.72],pick:1});
  for(const u of [-46.4,-54.4])ringLamp(u,s*3,3.5);
  // A row of oak study rooms, with the high counter along their white back wall.
  panelled(-59.8,s*7.7,-50.6,s*7.7,3.3,[1.4,3.4,5.4,7.4]);panelled(-50.6,s*7.7,-50.6,s*10.3,3.3);whiteWall(-57.5,s*10.3,-50.6,s*10.3,3.3);stop(-54.6,s*9,8,2.4,true,0);
  strip(-54,s*10.6,5.6,2.06);box(-54,s*10.78,1.02,6,.7,.07,cream,bsLime);for(const u of [-56.9,-54,-51.1])box(u,s*11,0,.12,.12,1.02,oak,bsOak);stop(-54,s*10.8,6,.75,false,.6);
  for(let i=0;i<6;i++){const u=-56.4+i*.96,K=kit(u,s*11.55,s>0?0:PI);K.box(0,0,.7,.42,.38,.05,black);K.box(0,.19,.74,.42,.04,.3,black);for(const x of [-.18,.18])for(const z of [-.16,.18])K.box(x,z,0,.018,.018,.71,steel);K.box(0,-.17,.28,.36,.016,.016,steel);under(u,s*11.55,.4,.4,.4);if(i===1||i===4)person(u,s*11.5,u,s*10.6,i===1?'type':'read',.72,1.06)}
  // Seminar rooms at the west end and classrooms at the east end.
  const room=(u0,u1,w0,w1,door,n)=>{const e=door,m=(u0+u1)/2,c=(w0+w1)/2;
   sheet(u0,s*w0,u1,s*w1,.004,bsRug,[.86,.88,.92]);
   for(let r=0;r<n;r++){const z=s*(w0+(w1-w0)*(r+.5)/n);longTable(m,z,4,{top:black,chairs:deskChair,pick:1,hub:false})}
   box(m,s*(w1-.14),.95,Math.min(5.6,u1-u0-2),.05,1.35,board);box(m,s*(w1-.16),.9,Math.min(5.7,u1-u0-1.9),.09,.06,oak,bsBeam);
   strip(m-2,s*c,w1-w0-2,3.38,true);strip(m+2,s*c,w1-w0-2,3.38,true)};
  whiteWall(-57.5,s*10.3,-57.5,s*12,3.5);panelled(-57.5,s*13.6,-57.5,s*21.9,3.5);brickWall(-66,s*7.7,-59.8,s*7.7,3.5);room(-66,-57.5,8,22,1,3);box(-65.8,s*14,1,.05,4.2,1.3,[.96,.97,.97]);
  brickWall(-18,s*5.6,-8,s*5.6,3.5);panelled(-18,s*5.6,-18,s*12,3.5);panelled(-18,s*14,-18,s*21.9,3.5);room(-18,-8,5.8,22,1,4);box(-8.25,s*13,1.05,.05,4.6,1.3,[.96,.97,.97]);
  // Group study rooms behind steel and glass along the edge.
  for(let i=0;i<=4;i++)brickWall(-51+i*7.2,s*17.6,-51+i*7.2,s*21.9,3.5,.24);
  for(let i=0;i<4;i++){
   const u=-51+i*7.2,m=u+3.6;glazing(u+.1,s*17.55,u+4.6,s*17.55,{sill:0,H:3.5});glazing(u+6,s*17.55,u+7.1,s*17.55,{sill:0,H:3.5});box(u+5.3,s*17.55,2.2,1.4,.1,.06,black);kit(u+4.66,s*18.1,PI/2).box(0,0,.02,1.1,.05,2.1,oak,bsOak);
   longTable(m,s*19.7,3,{top:black,wood:i%2?oak:dark,pick:i%2?3:1,hub:false});box(u+.2,s*19.8,1.15,.06,1.5,.86,black);box(u+.24,s*19.8,1.19,.01,1.42,.78,i%2?[.22,.42,.85]:[.07,.08,.1]);box(m,s*21.84,1,2.6,.04,1.2,[.96,.97,.97]);ringLamp(m,s*19.7,3.5,.45)
  }
  // Stacks between them, with staff and browsers moving along the ranges.
  for(let j=0;j<12;j++){
   const u=-49+j*2.23;if(s<0&&j>=4&&j<9||s>0&&j>10)continue;
   range(u,s*11,8.1);
   if(j===2||j===10){const spot=d=>{const p=at(u+.94,s*11+d,0),q=at(u,s*11+d,0);return {x:p[0],z:p[2],a:Math.atan2(q[0]-p[0],p[2]-q[2]),job:s>0||j===2?'shelve':'browse'}},first=spot(-2.6);
    castMember(first.x,first.z,first.a,first.job,{...here,y:floor,route:[first,spot(.4),spot(2.9)],stay:14,coat:s>0||j===2?[.1,.2,.34]:coats[j%6]})}
  }
  for(let u=-46.6;u<-19;u+=6.8){strip(u,s*9,4.6,2.78);strip(u,s*13.8,4.6,2.78)}
  for(const [u,w,a] of [[-20.6,8.1,2.9],[-19.2,9.4,-1.5],[-20.8,10.3,.3]])tub(u,s*w,s>0?a:PI-a,s>0?blue:[.52,.13,.09],{tall:true,high:1.12});drum(-20.3,s*9.2,.42);person(-20.8,s*10.2,-20.3,s*9.2,'read',.44,.66)
 }
 // The north side trades five ranges for carrels.
 for(const [u,w,a,q] of [[-37.9,-9.4,.3,0],[-33.6,-9.2,-.25,1],[-37.6,-13.7,-.2,1],[-33.2,-13.8,.4,0]])pinwheel(u,w,a,q);
 // The oak wall with a screen that ends the main axis.
 panelled(-59.8,-7.7,-59.8,7.7,3.5,[1.5,13.9]);box(-59.66,0,1.1,.06,1.6,.95,black);box(-59.62,0,1.14,.01,1.52,.87,[.2,.34,.7]);
 // Media equipment and computers between the classrooms.
 for(let i=-1;i<=1;i++){const w=i*2.9;box(-10,w,.7,1.5,2.3,.055,oak,bsBeam);for(const x of [-.65,.65])for(const z of [-1,1])box(-10+x,w+z,0,.08,.08,.7,oak,bsOak);for(const z of [-.55,.55]){box(-9.75,w+z,.76,.2,.24,.03,black);box(-9.75,w+z,.78,.04,.05,.2,black);box(-9.72,w+z,.95,.04,.62,.38,black);box(-9.745,w+z,.98,.01,.57,.32,[.5,.72,1.05]);box(-10.2,w+z,.757,.16,.44,.02,black);deskChair(-11.05,w+z,PI/2)}stop(-10,w,1.5,2.3,false,.6);if(i)person(-11,w+.55*i,-10,w+.55*i,'type',.45,.74)}
 for(const [w,h] of [[-3.9,1.05],[3.9,1.05]]){box(-17.4,w,0,.8,1.5,h-.1,cream);box(-17.4,w,h-.1,.72,.9,.42,[.13,.135,.14]);box(-17.75,w,h+.12,.03,.4,.22,[.5,.72,1.05]);stop(-17.4,w,.9,1.6)}
 drum(-14.6,0,.55);for(const [x,z,a] of [[-1.5,-.4,1.4],[-1.2,1.2,.6],[1.5,.3,-1.5],[.9,-1.4,-2.6]])tub(-14.6+x,z,a,blue,{tall:true,high:1.12});person(-16.1,-.4,-14.6,0,'type',.44,.66);
 ringLamp(-14.5,0,3.5);ringLamp(-19.6,0,3.5);ringLamp(-31.5,-3.6,3.5);ringLamp(-31.5,3.6,3.5);
 low=false;floor=bassFloor;batch=saved;
 // The top half of the picture is the courtyard level and the bottom half the lower one.
 bakeShade(bassShadeLayer,bassShades.map(([u,w,L,D,lower,k])=>{const y=v=>clamp((v+27)/54,0,1)*256+(lower?256:0);return [(u-L/2+72)/71*512,y(w-D/2),(u+L/2+72)/71*512,y(w+D/2),k]}),256)
}
