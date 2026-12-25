// Original stone relief patterns, exhibition leaves and plan studies.
function portalArt(){
 const c=canvas(512).getContext('2d');
 c.fillStyle='#aa9c84';c.fillRect(0,0,512,512);
 // Stylized cuts in two rows of four, from the High Street relief panorama.
 for(let j=0;j<8;j++){
  c.save();c.translate(j%4*128,Math.floor(j/4)*170);
  for(const [dy,col] of [[2,'#efe0c4'],[-1,'#5d5342'],[0,'#92836e']]){
   c.save();c.translate(0,dy);c.strokeStyle=c.fillStyle=col;c.lineWidth=1.7;
   c.strokeRect(6,5,116,160);
   const path=(...pts)=>{c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.stroke()};
   const oval=(x,y,a,b)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.stroke()};
   if(j===0){
    path([16,56],[44,38],[72,39],[89,28],[112,46],[94,55],[84,75],[83,58],[49,63],[38,78],[33,58],[16,56]);
    path([90,29],[82,15],[99,27],[109,17])
   }else if(j===1){
    oval(64,24,10,10);path([12,28],[43,29],[64,42],[85,29],[116,28]);
    for(let k=0;k<5;k++){oval(24+k*20,56,6,8);path([24+k*20,64],[24+k*20,76])}
   }else if(j===2){
    for(let k=0;k<6;k++)for(let n=0;n<6;n++){
     const x=14+n*16,y=17+k*11;
     path([x,y],[x+10,y+4],[x,y+7],[x,y],[x+13,y+4])
    }
   }else if(j===7){
    for(let k=0;k<3;k++)for(let n=0;n<4;n++){
     const x=25+n*26,y=23+k*23;
     oval(x,y,11,9);oval(x-4,y,2,3);oval(x+4,y,2,3);path([x-5,y+5],[x+5,y+5])
    }
   }else{
    c.textAlign='center';c.font='bold 18px Georgia';
    for(let n=0;n<3;n++)c.fillText(['','','','בראשית','العلم','ΛΟΓΟΣ','天地玄黃'][j],64,29+22*n,95)
   }
   path([7,84],[121,84]);
   // Profile figures with tablets in the lower register.
   c.translate(64,89);c.scale(j%2?1:-1,1);
   path([-29,65],[-25,38],[-18,28],[-20,12],[-14,5],[0,5],[5,11],[9,19],[3,19],[3,24],[-5,26],[-4,34],[7,47],[26,33]);
   path([-24,12],[5,12]);path([-18,29],[-3,45],[9,55],[30,38]);
   path([-24,38],[-12,51],[-16,68]);c.strokeRect(22,21,18,24);
   c.restore()
  }
  c.restore()
 }
 for(let j=0;j<4;j++){
  const x=j*128;
  c.fillStyle=j===1?'#182c56':'#f2deb5';c.fillRect(x,341,128,171);
  c.strokeStyle=j===1?'#d4ae56':'#a15838';c.lineWidth=2;c.strokeRect(x+7,349,114,154);
  c.fillStyle=c.strokeStyle;c.font='bold 34px Georgia';c.fillText('LYRA'[j],x+13,389);
  for(let k=0;k<22;k++){
   const a=k<6?46:14;c.fillStyle=k%7===1?'#b86543':j===1?'#d3bd76':'#463225';
   for(let n=a;n<107;n+=13)c.fillRect(x+n,360+6*k,7+(k+n)%6,2)
  }
 }
 return c.getImageData(0,0,512,512)
}
// Material 69.2 is the same sheet outdoors, where the room lights don't reach it.
function exhibitPatch(A,B,C,D,u,v,w,h,id=69){
 const V=(p,x,y)=>vertex(p,(u+w*x)/512,(v+h*y)/512,id,white);
 V(A,0,1);V(B,1,1);V(C,1,0);V(C,1,0);V(D,0,0);V(A,0,1)
}
function scholarPortal(f){
 const {block:B,pt:P,len}=f,x=len/2;
 for(let j=0;j<8;j++){
  const X=x+(j<4?-2.24:2.24)+(j%4-1.5)*.965;
  const H=6.28+.28*(j%4===1||j%4===2);
  B(X,4.89,.974,H-4.89,2.07,.215,sand);
  const p=(s,h)=>P(X+.45*s,h,2.296);
  exhibitPatch(p(-1,4.93),p(1,4.93),p(1,H-.084),p(-1,H-.084),j%4*128+1,Math.floor(j/4)*170+1,126,168,69.2);
  B(X,H-.088,1.009,.097,2.18,.25,chalk);
  for(const side of [-1,1])B(X+side*.462,4.9,.043,H-4.9,2.27,.126,ash)
 }
 // Carved scholar and open volume on the pier between the two doors.
 const profile=[[3.45,.43],[3.57,.41],[3.66,.316],[4.45,.218],[4.83,.325],[4.97,.25],[5.01,.14],[5.25,.212],[5.44,.18],[5.51,.04]];
 for(let k=0;k<profile.length-1;k++)for(let j=0;j<20;j++){
  const q=(i,r)=>{const [h,w]=profile[r],a=i*PI/10;return P(x+Math.cos(a)*w,h,2.88+Math.sin(a)*w*(r<5&&i%2?.73:1))};
  quad(q(j,k),q(j+1,k),q(j+1,k+1),q(j,k+1),13,shade(chalk,.74+.2*Math.sin(j*.31)))
 }
 B(x,5.42,.49,.082,2.64,.5,ash);
 for(const s of [-1,1]){
  B(x+s*.063,5.262,.061,.023,3.07,.046,ash);
  B(x+s*.167,5.06,.069,.265,2.98,.089,sand);
  B(x+s*.296,3.49,.041,1.02,2.91,.083,chalk)
 }
 B(x,5.195,.044,.102,3.07,.073,sand);
 B(x,5.11,.084,.02,3.045,.045,ash);
 B(x,1.04,.54,.83,2.51,.112,[.13,.11,.091]);
 B(x,1.103,.424,.69,2.622,.018,[.86,.826,.74]);
 for(let n=0;n<8;n++)B(x,1.67-.062*n,n===0?.315:.247,.014,2.64,.013,ash);
 for(const s of [-1,1]){
  B(x+s*.27,4.47,.134,.35,2.91,.26,sand);
  B(x+s*.198,4.58,.18,.15,3.05,.23,chalk);
  for(const y of [4.54,4.9])B(x+s*.17,y,.342,.03,3.19,.14,ash);
  const q=(r,y)=>P(x+s*.35*r,y,3.33-r*.129);
  quad(q(0,4.56),q(1,4.56),q(1,4.89),q(0,4.89),13,s<0?sand:chalk);
  for(let i=0;i<7;i++){
   const y=4.6+i*.038;
   quad(q(.14,y),q(.82,y),q(.82,y+.012),q(.14,y+.012),13,ash)
  }
 }
}
function hankeInterior(i,a,b,c,d,t,B,P,slab,stop){
 const oak=[.34,.185,.104],edge=[.534,.322,.19],blue=[.054,.117,.153],brass=[.8,.58,.31],light=[1.8,1.61,1.23];
 const m=(a+c)/2,n=(b+d)/2;
 slab(a,b,c-a,d-b,.063,[.58,.49,.365]);slab(a,b,c-a,d-b,5.62,oak);
 for(let k=0;k<=4;k++)B(a+k*(c-a)/4,n,5.36,.16,d-b,.28,edge);
 for(let k=0;k<=8;k++)B(m,b+k*(d-b)/8,5.28,c-a,.16,.24,oak);
 for(const {i:j,line,l,r,vertical:v,sign:s} of smlWalls){
  if(j!==i)continue;
  for(let k=0,N=Math.ceil((r-l)/.89);k<N;k++){
   const q=l+(k+.5)*(r-l)/N,w=(r-l)/N;
   B(v?line+s*.18:q,v?q:line+s*.18,.08,v?.16:w-.038,v?w-.038:.16,4.92,oak)
  }
 }
 for(const X of [-13.54,-9.62])for(const Z of [36.28,41.73,45.57]){
  const S=X<m?1:-1;
  B(X,Z,.09,.76,1.97,.79,blue);B(X,Z,.88,.93,2.18,.09,brass);
  B(X,Z,.97,.87,2.13,.075,oak);stop(X,Z,.96,2.2);
  for(const side of [-1,1]){
   B(X+side*.43,Z,1.05,.041,2.1,.48,blue);
   for(const end of [-1,1])B(X+side*.43,Z+end*1.04,1.52,.046,.043,.42,brass);
   B(X+side*.43,Z,1.92,.048,2.15,.051,blue)
  }
  for(let k=0;k<4;k++){
   const z=Z+(k-1.5)*.49;
   const q=(u,v)=>P(X+S*(.31-.62*v),z+S*.42*(u-.5),1.062+v*.146);
   exhibitPatch(q(0,0),q(1,0),q(1,1),q(0,1),k*128+2,343,124,167)
  }
  B(X,Z,5.04,.21,2.08,.22,blue);B(X,Z,5,.136,2.01,.058,light)
 }
}
