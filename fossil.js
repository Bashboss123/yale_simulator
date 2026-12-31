// Local coordinates are metres along the facade and inward from the doors.
let gallery=null;
function galleryLocal(x,z){
 if(!gallery||Math.abs(x-gallery.x)>26||Math.abs(z-gallery.z)>26)return null;
 const {x:a,z:b,c,s}=gallery;
 return [(x-a)*c+(z-b)*s,(x-a)*s-(z-b)*c]
}
function galleryPass(x,z){
 const q=galleryLocal(x,z);if(!q)return 0;
 const [u,d]=q,a=Math.abs(u);
 if(a>10||d<-.35||d>19)return 0;
 if(d<.55)return a<1.88?1:d<0?0:-1;
 return a>9.57||d>18.55||a<7.36&&Math.abs(d-11)<2?-1:1
}
function galleryAction(){
 if((!questReady(6)&&!questDone(6))||mode||player.rooftop||below||!gallery)return false;
 const q=galleryLocal(player.x,player.z);
 return q&&Math.abs(q[0])<8.65&&Math.abs(q[1]-11)<5.2
}
function galleryFront(base,y,top,foundation,col,front){
 const L=base.len,m=L/2;
 const [x,,z]=base.pt(m,0),[X,,Z]=base.pt(m+1,0),level=ground(x,z)+.24;
 const f=landmarkFace([base.pt(0,0)[0],base.pt(0,0)[2]],[base.pt(L,0)[0],base.pt(L,0)[2]],level);
 gallery={x,z,c:X-x,s:Z-z,level,at:(u,d)=>[x+(X-x)*u+(Z-z)*d,z+(Z-z)*u-(X-x)*d]};
 const bottom=Math.min(foundation,y)-level-2;
 if(front)front(f,m);else{
 f.face(m,bottom,L,-bottom,0,15,col,L/4,1);
 f.face(m,3.36,L,top-level-3.36,0,31,col,9,3);
 for(const side of [-1,1]){
  f.face(m+side*(m+2)/2,0,m-2,3.36,0,15,col,4,1);
  for(let i=0;i<3;i++)f.lancet(m+side*(5.5+i*3.93),.48,1.95,2.63,.1,18,.15);
  f.pier(m+side*2.52,0,4.19,.68,.58,0)
 }
 }
 f.block(m,3.46,5.93,.24,0,2.17,[.32,.21,.13]);
 const B=(u,d,b,w,l,v,col,t=13)=>f.block(m+u,b,w,v,-d-l/2,l,col,t);
 const oak=[.56,.34,.19],inkstone=[.085,.134,.161],warm=[2.1,1.93,1.47],gold=[.91,.63,.27];
 B(0,9.5,-.24,20,19,.24,[.58,.6,.57],15);
 B(0,9.5,7.9,20,19,.26,inkstone);
 B(0,19,0,20,.22,8,inkstone);
 for(let i=-9;i<=9;i++){
  B(i,18.84,0,.055,.11,7.91,oak);
 }
 for(const side of [-1,1]){
  B(side*10,9.5,0,.28,19,8,oak);
  B(side*5.99,.31,0,8,.13,8,inkstone);
  B(side*2.03,0,0,.13,.46,3.7,brass);
  for(let j=1;j<=6;j++){
   B(side*9.81,3*j-1.45,.41,.16,2.68,6.88,inkstone);
   B(side*9.68,3*j-1.45,6.9,.1,2.3,.055,warm)
  }
 }
 B(0,.31,3.36,4.1,.18,4.68,inkstone);
 B(0,0,3.36,4.18,.43,.32,brass);
 B(0,-2.04,3.63,4.15,.091,.073,warm);
 for(let i=1;i<7;i++)B(0,i*2.54,7.79,17,.19,.11,warm);
 B(0,11,0,14.4,3.55,.31,inkstone);
 B(0,11,.31,14.3,3.5,.04,gold);
 B(0,11,.35,14.14,3.4,.1,[.35,.31,.24]);

}
// A life-size model, viewed in profile from the entrance.
function rexModel(P,bones=false){
 const hide=[.42,.48,.26],back=[.26,.32,.17],belly=[.72,.62,.4],teeth=[1,.94,.74],dark=[.055,.038,.026];
 function oval(x,y,z,w,h,d,col,n=12){
  n=Math.max(8,Math.round(n*1.35));
  const rows=Array.from({length:9},(_,j)=>{const b=PI*(j/8-.5),c=Math.cos(b),s=Math.sin(b);return Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return P(x+w*c*Math.cos(a),y+h*s,z+d*c*Math.sin(a))})});
  smoothRows(rows,col)
 }
 function link(a,b,r,t,col){
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const pt=([x,y,z],R,i)=>P(x-R*Math.sin(angle)*Math.cos(i*PI/5),y+R*Math.cos(angle)*Math.cos(i*PI/5),z+R*Math.sin(i*PI/5));
  smoothRows([[a,r],[a.map((v,k)=>(v+b[k])/2),(r+t)/2],[b,t]].map(([p,R])=>Array.from({length:10},(_,i)=>pt(p,R,i))),col)
 }
 if(bones){
  const bone=[.9,.813,.62],shadow=[.23,.192,.16];
  const strut=(a,b,r=.067,t=r)=>link(a,b,r,t,bone);
  const joint=(x,h,z,r)=>oval(x,h,z,r,r*.93,r*.94,bone,7);
  const spine=[[-3.61,4.12,0],[-2.83,3.52,0],[-1.86,3.48,0],[.4,3.28,0],[2.51,2.73,.21],[4.89,2.32,.48],[6.82,2.41,.18]];
  for(let i=1;i<spine.length;i++){
   const a=spine[i-1],b=spine[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.26);
   for(let j=0;j<n;j++){
    const q=a.map((u,k)=>u+(b[k]-u)*j/n),r=.146-.012*Math.max(0,q[0]);
    strut(q,a.map((u,k)=>u+(b[k]-u)*(j+1)/n),r*.72);
    oval(...q,r,r*1.16,r*1.32,bone,6);
    strut(q,[q[0]+.09,q[1]+r*2.98,q[2]],r*.55,.016)
   }
  }
  for(const s of [-1,1]){
   for(let j=0;j<11;j++){
    const x=-2.37+j*.206,y=3.48-.052*(x+1.86),k=Math.sin(j*.27)*.35+.64;
    let a=[x,y,0];
    for(let t=1;t<=6;t++){
     const b=[x+.037*t,y-k*(1-Math.cos(t*.47))*.87,s*k*.87*Math.sin(t*.47)];
     strut(a,b,.051,.038);a=b
    }
   }
   const z=s*.62,k=s*.51;
   const leg=[[0,3.22,0],[0,2.82,z],[-.55+k,1.79,z],[.45+k,.72,z],[.15+k,.16,z]];
   for(let j=1;j<leg.length;j++){
    const r=[0,.23,.162,.098,.073][j];strut(leg[j-1],leg[j],r,r*.84);joint(...leg[j],r*1.43)
   }
   for(let j=-1;j<=1;j++)strut(leg[4],[-.8+k,.07,z+j*.29],.087,.017);
   strut([-2,3.21,0],[-2.1,2.84,z],.12);strut([-2.1,2.84,z],[-2.04,2.23,z]);strut([-2.04,2.23,z],[-2.59,2.4,z],.043);
   for(let j of [-1,1])strut([-2.59,2.4,z],[-2.79,2.26+j*.096,z],.035,.009);
   strut([-3.45,4.26,z*.59],[-5.39,4.07,z*.5],.37,.19);
   strut([-3.54,3.98,z*.52],[-5.26,3.28,z*.43],.18,.08);
   oval(-3.86,4.28,s*.67,.215,.21,.082,shadow,9);
   oval(-4.85,4.12,s*.536,.21,.12,.051,shadow,8);
   for(let j=0;j<10;j++){
    const x=-5.33+.13*j;
    strut([x,3.92,s*.32],[x+.043,3.69,s*.32],.061,.002);
    strut([x,3.36+j*.053,s*.27],[x,3.52+j*.053,s*.27],.047,.002)
   }
  }
  oval(-3.7,4.17,0,.62,.56,.56,bone);oval(-5.25,4.06,0,.28,.23,.41,bone);
  for(const x of [-1.49,2.51])link([x,0,0],[x,x<0?3.35:2.7,0],.043,.043,dark);
  return
 }
 oval(-.68,2.89,0,2.38,1.03,.92,hide,20);
 oval(-1.08,2.41,0,1.66,.61,.73,belly);
 const tail=[[.27,2.99,0,.88],[1.74,2.86,.05,.61],[3.52,2.53,.28,.36],[5.2,2.2,.47,.19],[6.86,2.38,.14,.012]];
 tail.slice(1).forEach((b,i)=>link(tail[i],b,tail[i][3],b[3],hide));
 link([-2,3,0],[-3.31,4.09,0],.83,.55,hide);
 oval(-3.75,4.2,0,.93,.78,.58,hide);
 oval(-4.59,4.07,0,1.09,.43,.51,hide);
 link([-3.84,3.84,0],[-5.37,3.21,0],.36,.17,belly);
 oval(-4.44,3.59,0,.65,.22,.31,[.36,.091,.07]);
 for(let side of [-1,1]){
  const z=side*.65,k=side*.51;
  oval(.03,2.61,z,.86,1.11,.52,hide);
  link([0,2.74,z],[-.55+k,1.79,z],.61,.39,hide);
  link([-.55+k,1.79,z],[.45+k,.72,z],.4,.19,back);
  link([.45+k,.72,z],[.15+k,.16,z],.2,.15,hide);
  for(let j=-1;j<=1;j++){
   link([.15+k,.15,z],[-.57+k,.095,z+j*.26],.15,.089,back);
   link([-.57+k,.095,z+j*.26],[-.79+k,.024,z+j*.31],.09,.006,dark)
  }
  link([-2.14,2.99,z],[-2.04,2.23,z],.19,.11,hide);
  link([-2.04,2.23,z],[-2.57,2.38,z],.115,.07,belly);
  for(let j of [-1,1])link([-2.57,2.38,z],[-2.73,2.25+j*.08,z],.048,.005,dark);
  oval(-4.05,4.39,side*.55,.139,.125,.063,[1.7,.86,.12],8);
  oval(-4.081,4.39,side*.607,.041,.093,.023,dark,8);
  oval(-4.04,4.57,side*.49,.31,.12,.136,back);
  oval(-5.25,4.19,side*.377,.108,.057,.031,dark,8);
  for(let j=0;j<9;j++){
   const x=-5.36+j*.131,b=3.77+.125*Math.pow((x+4.57)/.84,2);
   link([x,b,side*.24],[x+.04,b-.22,side*.24],.065,.004,teeth);
   link([x,3.32+j*.054,side*.16],[x,3.49+j*.048,side*.16],.048,.003,teeth)
  }
 }
 for(let j=-5;j<=5;j++)oval(-.68+.34*j,2.88+Math.sqrt(1-(j/7)**2),0,.16,.092,.29,back,8)
}
