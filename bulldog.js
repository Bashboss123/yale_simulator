// Handsome Dan. Original procedural mesh with a white and brindle coat
// and blue neckerchief inspired by the Yale Visitor Center portrait.
// Coordinates are metres along Dan's right, up and forward axes.
function drawDan(x,z,a,cycle,moving,pet=0,height=0){
 const c=Math.cos(a),s=Math.sin(a),floorY=ground(x,z)+height;
 const distance=Math.hypot(cam[0]-x,cam[2]-z);
 if(distance>96)return;
 const near=distance<16,detail=near?10:6,fur=[.989,.952,.883],cream=[.856,.799,.704],
  dark=[.077,.063,.064],brindle=[.407,.247,.167],navy=[.026,.148,.338],gold=[.969,.697,.31],pink=[.901,.336,.366];
 const walk=Number(moving)*(1-pet),bounce=.021*walk*Math.sin(2*cycle)+.006*Math.sin(time*3.1);
 const pose=(r,h,f)=>[x+c*r+s*f,floorY+h,z+s*r-c*f];
 const roll=pet*.19*Math.sin(time*6.2)+.045*walk*Math.cos(cycle);
 const tilt=.038*Math.sin(time*2.34)+pet*.18;
 const H=(r,h,f)=>{
  const u=h-.482,v=f-.391;
  const y=.478+bounce-.034*pet+u*Math.cos(tilt)+v*Math.sin(tilt),b=y-.478;
  return pose(r*Math.cos(roll)-b*Math.sin(roll),.478+b*Math.cos(roll)+r*Math.sin(roll),.391+v*Math.cos(tilt)-u*Math.sin(tilt))
 };
 // Skin cross-sections share vertices, with markings selected in local coordinates.
 function oval(P,r,h,f,w,t,d,col,N=detail,K=near?5:3){
  let old;
  for(let j=0;j<=K;j++){
   const lat=Math.PI*(j/K-.5),co=Math.cos(lat),si=Math.sin(lat),ring=[];
   for(let i=0;i<N;i++){
    const q=i*2*Math.PI/N;
    ring.push(P(r+co*w*Math.sin(q),h+t*si,f+co*d*Math.cos(q)))
   }
   if(old)for(let i=0;i<N;i++){
    const k=(i+1)%N,q=(i+.5)*Math.PI*2/N;
    const color=typeof col==='function'?col(Math.sin(q)*co,si,Math.cos(q)*co,i,j):col;
    quad(old[i],old[k],ring[k],ring[i],13,shade(color,.785+.2*(j/K)+.078*Math.cos(q-.45)))
   }
   old=ring
  }
 }
 function link(P,A,B,w,v,color){
  const dx=B[0]-A[0],dy=B[1]-A[1],dz=B[2]-A[2],l=Math.hypot(dx,dy,dz)||1,k=Math.hypot(dx,dz);
  const u=k?[dz/k,0,-dx/k]:[1,0,0],m=[dy*u[2]/l,(dz*u[0]-dx*u[2])/l,-dy*u[0]/l];
  const ring=(p,r)=>Array.from({length:7},(_,j)=>P(...p.map((b,i)=>b+r*(u[i]*Math.cos(j*2*Math.PI/7)+m[i]*Math.sin(j*2*Math.PI/7)))));
  const L=ring(A,w),R=ring(B,v);
  for(let i=0;i<7;i++)quad(L[i],L[(i+1)%7],R[(i+1)%7],R[i],13,shade(color,.89+.115*Math.cos(i)))
 }
 // Barrel chest and irregular brindle saddle with a white blaze at the shoulder.
 const saddle=(r,h,f,i,j)=>f<.48&&h>-.26&&!(r<-.3&&f<-.44)&&!(r>.53&&f>.23)?shade(brindle,.78+.41*(.5+.5*Math.sin(i*6.7+j*5.2))):fur;
 oval(pose,0,.335+bounce-.061*pet,-.036,.179,.179,.39,saddle,near?18:8,near?8:4);
 oval(pose,0,.338+bounce,.195,.211,.216,.202,fur);
 const wag=(.058+pet*.109)*Math.sin(time*(7+pet*9));
 link(pose,[0,.367-.067*pet,-.351],[wag,.414-.09*pet,-.536],.041,.024,brindle);
 oval(pose,wag,.414-.09*pet,-.536,.028,.028,.036,fur,6,3);
 for(const i of [-1,1])for(const j of [-1,1]){
  const front=j===1,theta=cycle+(i*j===1?0:Math.PI)+(front?0:.34);
  const stride=.11*Math.sin(theta)*walk,lift=.067*Math.max(0,Math.cos(theta))*walk;
  const hip=front?.203:-.246,foot=hip+stride+(front?.024:-.014)+pet*.054;
  const knee=hip+stride*.54+(front?-.047:.066);
  const x=i*(front?.145:.121),z=front?.312:.313-pet*.075;
  const [X,,Z]=pose(x,0,foot);
  const base=(height>.01?0:clamp(ground(X,Z)-floorY,-.09,.09))+lift;
  oval(pose,x,z+bounce,hip,.082,.126,.101,front?fur:brindle);
  link(pose,[x,z+bounce,hip],[x,.174+base*.47,knee],.075,.055,front?fur:brindle);
  link(pose,[x,.192+base*.47,knee],[x,.057+base,foot],.054,.042,cream);
  oval(pose,x,.044+base,foot+.014,.063,.045,.083,fur,7,4);
  if(near)for(let n=-1;n<=1;n++)oval(pose,x+n*.031,.034+base,foot+.071,.021,.023,.029,cream,5,3)
 }
 // Collar and folded triangular kerchief, with stitched white Y.
 oval(pose,0,.435+bounce,.281,.207,.148,.132,navy);
 const bib=(u,v,o=0)=>pose(u,.431+bounce-v,.406-v*.134+o);
 quad(bib(-.177,0),bib(.177,0),bib(0,.261),bib(0,.261),13,navy);
 for(const i of [-1,1]){
  link(pose,[i*.177,.431+bounce,.408],[0,.17+bounce,.372],.005,.006,fur);
  oval(pose,i*.198,.44+bounce,.274,.014,.021,.021,gold,6,3);
  quad(bib(i*.063,.071,.008),bib(i*.037,.071,.008),bib(0,.122,.008),bib(0,.15,.008),13,fur)
 }
 quad(bib(-.011,.123,.009),bib(.011,.123,.009),bib(.011,.194,.009),bib(-.011,.194,.009),13,fur);
 // Broad brow, folded ears, dark muzzle, lower jaw and panting tongue.
 oval(H,0,.485,.397,.186,.169,.153,(r,h,f)=>r<-.36&&h>-.26||r>.75&&h>.3?brindle:fur,near?16:8,near?8:4);
 const blink=pet>.62||Math.sin(time*1.67)>.998;
 const pant=.011*Math.sin(time*12)+.022*pet;
 oval(H,0,.406-pant,.513,.118,.06,.074,dark);
 oval(H,0,.376-pant,.516,.109,.039,.075,cream);
 oval(H,.005,.382-pant,.582,.057,.021,.051,pink,8,4);
 oval(H,.006,.363-pant,.614,.05,.036,.021,pink,8,4);
 for(const i of [-1,1]){
  const flap=.013*Math.sin(cycle)*walk*i+.018*pet;
  link(H,[i*.107,.584,.35],[i*.191,.628+flap,.327],.052,.039,brindle);
  link(H,[i*.19,.629+flap,.327],[i*.19,.555+flap,.408],.044,.016,shade(brindle,.68));
  oval(H,i*.189,.56+flap,.404,.024,.025,.024,brindle,6,3);
  oval(H,i*.082,.516,.533,.039,blink?.006:.036,.019,dark,8,4);
  if(!blink&&near){
   oval(H,i*.081,.518,.549,.021,.021,.007,[.188,.104,.046],7,4);
   oval(H,i*.081,.518,.554,.015,.016,.006,dark,6,4);
   oval(H,i*.081-.007,.528,.56,.006,.006,.004,fur,5,3)
  }
  link(H,[i*.025,.562,.532],[i*.12,.558,.491],.018,.021,i<0?brindle:cream);
  oval(H,i*.059,.446,.537,.078,.062,.061,fur);
  if(near){
   link(H,[i*.035,.413,.585],[i*.031,.433,.587],.007,.002,fur);
   for(let j=0;j<3;j++)oval(H,i*(.054+j*.016),.444+.007*Math.sin(j*3.8),.598-j*.0019,.0035,.004,.003,dark,5,2)
  }
 }
 oval(H,0,.483,.57,.058,.033,.039,dark);
 if(near)for(const i of [-1,1])oval(H,i*.025,.486,.605,.012,.008,.006,[.012,.01,.01],6,3)
}
