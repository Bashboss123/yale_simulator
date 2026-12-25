// Restored 2024 room, after Yale News (April 15) and CBB Lighting Design.
// The south/east row of leaded lights faces High Street. Six shallow
// vaulted bays face the court. Distances are estimates from the plan.
function linoniaArt(){
 const c=document.createElement('canvas');c.width=c.height=512;
 const g=c.getContext('2d');
 // One tile of relief plaster, reused in muted yarn colors for the rugs.
 g.fillStyle='#f3eee0';g.fillRect(0,0,512,512);
 for(const [offset,width,line] of [[4,12,'#a59c87'],[-3,10,'#fffef5'],[0,5,'#e6decc']]){
  g.lineWidth=width;g.strokeStyle=line;
  for(const x of [0,256,512])for(const y of [0,256,512]){
   if((x+y)%512)continue;
   g.save();g.translate(x+offset,y+offset);
   for(let j=0;j<4;j++){
    g.rotate(Math.PI/2);
    g.beginPath();g.moveTo(-128,128);g.bezierCurveTo(-119,77,-65,95,-64,121);
    g.bezierCurveTo(-92,221,92,221,64,121);g.bezierCurveTo(65,95,119,77,128,128);g.stroke();
    g.beginPath();g.moveTo(0,17);g.bezierCurveTo(-85,59,-25,124,0,67);g.bezierCurveTo(25,124,85,59,0,17);g.stroke()
   }
   g.beginPath();g.arc(0,0,21,0,2*Math.PI);g.stroke();g.restore()
  }
 }
 return g.getImageData(0,0,512,512)
}
function linoniaRoom(i,a,b,c,d,t,B,P,slab,stop,book){
 const walnut=[.266,.148,.078],oak=[.433,.245,.142],light=[.591,.371,.235],brass=[.73,.51,.231],iron=[.084,.079,.068];
 const cream=[1.06,1.021,.934],glow=[1.76,1.54,1.175],sage=[.169,.315,.215],leather=[.383,.188,.111];
 const e=a+4.2,F=c-e,pitch=F/6,A=1.54,center=(A+b)/2;
 function panel(x,z,w,l,y,color,u,v){
  quad(P(x,z,y),P(x+w,z,y),P(x+w,z+l,y),P(x,z+l,y),65,color,u,v)
 }
 function rug(x,z,w,l,color){
  slab(x-w/2,z-l/2,w,l,.08,walnut);
  slab(x-w/2+.065,z-l/2+.065,w-.13,l-.13,.089,[.74,.626,.418]);
  panel(x-w/2+.13,z-l/2+.13,w-.26,l-.26,.095,color,Math.round(w/2),Math.round(l/2))
 }
 // A horizontal ring of brass, rolled lamp shade, or cylinder.
 function drum(x,z,y,r,R,h,col,N=8){
  for(let j=0;j<N;j++){
   const q=(k,w,b)=>P(x+w*Math.cos(k*2*PI/N),z+w*Math.sin(k*2*PI/N),y+b);
   quad(q(j,r,0),q(j+1,r,0),q(j+1,R,h),q(j,R,h),13,shade(col,.89+.11*Math.cos(j*2*PI/N)));
   if(!R)continue;
   quad(q(j,r,0),q(j+1,r,0),P(x,z,y),P(x,z,y),13,col)
  }
 }
 function lamp(x,z,y){
  B(x,z,y,.042,.042,.55,brass);B(x,z,y,.24,.24,.044,iron);
  drum(x,z,y+.42,.253,.16,.308,glow,10)
 }
 function seat(x,z,side,len,col){
  B(x,z,.164,.921,len,.285,col);B(x-.405*side,z,.417,.202,len,.56,col);
  B(x+.06*side,z,.45,.741,len-.21,.112,shade(col,1.14));
  for(const s of [-1,1])B(x,z+s*(len/2-.076),.399,.94,.156,.295,col);
  if(col===sage){
   // Button tufting, loose cushions and turned feet.
   for(let j=-1;j<=1;j++){
    B(x+.06*side,z+j*.78,.507,.715,.755,.088,shade(col,1.32));
    for(let h=0;h<3;h++)for(let k=-1;k<=1;k++)
     B(x-.298*side,z+j*.78+k*.248+(h%2)*.088,.64+h*.122,.032,.04,.044,shade(col,.53))
   }
  }
  for(const u of [-1,1])for(const v of [-1,1])B(x+.33*u,z+v*(len/2-.114),.076,.088,.083,.12,walnut);
  stop(x,z,1,len)
 }
 function desk(x,z,w,l){
  B(x,z,.8,w,l,.102,oak);
  for(const s of [-1,1])B(x+s*(w/2-.18),z,.102,.156,l-.24,.698,walnut);
  stop(x,z,w,l);lamp(x,z,.91)
 }
 // Paired diagonal parquet strips. The broad border stands clear of the walls.
 slab(a,b,c-a,d-b,.051,light);
 for(let j=0;j<18;j++)for(let k=0;k<80;k++){
  const x=a+.2+k*.39,z=b+.35+j*.8,f=j%2?.28:0;
  const plank=(X,Z)=>P(x+X,z+Z,.066);
  quad(plank(f,0),plank(f+.38,0),plank(.66-f,.79),plank(.28-f,.79),13,shade(light,.79+.024*((j*43+k*17)%13)))
 }
 panel(e,b,F,A-b,9.43,cream,9,4);panel(a,b,e-a,d-b,4.42,cream,2,6);
 rug(a+2.12,center,3.27,8.14,[.246,.366,.412]);
 for(let j=0;j<3;j++)rug(e+F*(j+.5)/3,center,8.2,7.5,[.323,.398,.258]);
 // Paneled end walls, with the original door left clear.
 for(const [x,z1,z2,h] of [[a+.2,b,1.3,4.4],[a+.2,4.7,d,4.4],[c-.2,b,-6.5,9.42],[c-.2,-3.5,d,9.42]]){
  B(x,(z1+z2)/2,0,.12,z2-z1,h,oak);
  for(let z=z1+.32;z<z2;z+=1.12)B(x,(z1+z2)/2+(z-(z1+z2)/2),.09,.2,.064,h-.09,walnut)
 }
 B(a+.2,3,3.54,.12,3.42,.9,oak);
 book(a+.59,center,.09,.51,7.9,walnut);stop(a+.59,center,.51,7.9);
 for(const [z,len] of [[-7.93,2.08],[-1.2,3.88]]){
  book(c-.61,z,.09,.51,len,walnut);stop(c-.61,z,.51,len)
 }
 // Pale mantel at the far end with a framed portrait above.
 const mantel=-.67;
 B(c-.72,mantel,.092,.47,3.46,2.77,cream);
 B(c-.975,mantel,.13,.09,2.28,1.83,iron);
 B(c-.96,mantel,2.62,.68,3.91,.19,cream);
 for(const q of [-1,1]){
  B(c-1.03,mantel+q*1.38,.13,.21,.24,2.24,light);
  B(c-1.05,mantel+q*.69,.13,.44,.061,.61,brass)
 }
 for(const h of [.25,.39,.53])B(c-1.24,mantel,h,.044,1.49,.036,iron);
 B(c-.36,mantel,3.39,.18,2.33,3.07,brass);
 B(c-.48,mantel,3.51,.09,2.1,2.83,walnut);
 const portrait=(u,v)=>P(c-.54,mantel+u,v);
 quad(portrait(.96,3.61),portrait(-.96,3.61),portrait(-.96,6.22),portrait(.96,6.22),86,white);
 stop(c-.86,mantel,1.04,3.7);
 // Berg Family Foyer screen. Restore the old brass pneumatic tube cabinet.
 for(const z of [b+.49,-6.66,-1.58,.98,5.16]){
  for(const s of [-1,1])B(e+s*.192,z,0,.307,.366,4.52,walnut);
  B(e,z,4.08,.92,.62,.425,oak);stop(e,z,.77,.366)
 }
 B(e,center,4.42,.32,A-b,5.01,oak);
 for(let z=b+.7;z<A;z+=1.01)B(e+.21,z,4.56,.15,.085,4.78,walnut);
 B(a+1.96,b+.69,.09,1.22,.69,1.71,walnut);stop(a+1.96,b+.69,1.22,.69);
 for(const u of [-.23,.23])drum(a+1.96+u,b+1.04,.77,.101,.101,.81,brass);
 // Gallery wings with black metal balustrades.
 for(const [z,side] of [[b,1],[A,-1]]){
  B(e+F/2,z+side*.54,3.49,F,1.085,.27,walnut);
  B(e+F/2,z+side*1.016,4.68,F,.092,.087,iron);
  for(let k=0;k<120;k++)B(e+F*(k+.48)/120,z+side*1.016,3.73,.03,.036,.95,iron);
  B(e+F/2,z+side*.12,3.78,F,.11,5.65,oak);
  for(const h of [4.02,8.88,9.24])B(e+F/2,z+side*.22,h,F,.27,.114,walnut)
 }
 B((a+c)/2,b+.209,.04,c-a,.13,3.64,oak);
 B((a+c)/2,d-.21,.04,c-a,.13,4.65,oak);
 for(let j=0;j<6;j++){
  const x=e+pitch*(j+.5),left=x-pitch/2;
  // Tall, timber-framed leaded windows above the shelving.
  B(x,b+.24,4.27,2.86,.16,4.23,cream);
  B(x,b+.34,4.42,2.61,.09,3.95,[1.27,1.39,1.65],18);
  for(const q of [-1,0,1])B(x+q*.653,b+.415,4.41,.072,.13,3.98,cream);
  B(x,b+.46,6.77,2.72,.125,.101,cream);
  for(const z of [b+.39,A-.29])for(const q of [-1,1])B(x+q*1.93,z,3.78,.092,.101,5.52,walnut);
  book(x,b+.557,.21,pitch-.35,.48,walnut);stop(x,b+.557,pitch-.35,.48);
  book(x,d-.53,.206,pitch-.38,.49,walnut);stop(x,d-.53,pitch-.38,.49);
  book(x,A+.19,4.03,pitch-.33,.48,walnut);
  B(left,A,.07,.34,.54,4.13,walnut);stop(left,A,.34,.54);
  if(j>0){B(left,(A+d)/2,.09,.19,d-A,3.16,oak);stop(left,(A+d)/2,.19,d-A)}
  B(x,A,3.67,pitch,.42,.48,oak);
  // White barrel vaults above the six individual reading bays.
  for(let k=0;k<12;k++){
   const v=(index,z)=>P(x-pitch*.5*Math.cos(PI*index/12),z,2.77+.88*Math.sin(PI*index/12));
   quad(v(k,A),v(k+1,A),v(k+1,d),v(k,d),13,shade(cream,.75+.25*Math.sin(PI*k/12)));
   quad(v(k,A-.14),v(k+1,A-.14),P(vOffset(k+1),A-.14,3.75),P(vOffset(k),A-.14,3.75),13,oak)
  }
  function vOffset(k){return x-pitch*.5*Math.cos(PI*k/12)}
  rug(x,3.69,4,3.1,[.597,.621,.415]);
  drum(x,3.74,2.8,.39,.43,.084,glow,12);B(x,3.74,2.88,.044,.044,.8,iron);
  if(j>0){
   desk(x,3.74,1.34,.91);
   for(const side of [-1,1])seat(x+side*1.26,3.74,-side,.89,leather)
  }
  seat(x,b+1.66,j%2?1:-1,.96,leather);
  B(x+1.24,b+1.57,.12,.068,.068,1.15,iron);lamp(x+1.24,b+1.57,1.17)
 }
 // Four restored multi-light chandeliers, each with two concentric rings.
 for(let j=0;j<4;j++){
  const x=e+(j+.5)*F/4;
  for(const r of [.512,1.02]){
   const h=r<1?4.82:5.37,N=r<1?8:16;
   drum(x,center,h-.11,r+.08,r+.08,.109,iron,N*2);
   for(let k=0;k<N;k++){
    const X=x+r*Math.cos(k*2*PI/N),Z=center+r*Math.sin(k*2*PI/N);
    if(!(k%4))B(X,Z,h,.033,.033,9.44-h,iron);
    drum(X,Z,h,.111,.111,.43,glow,8);
    drum(X,Z,h+.43,.124,.124,.067,iron,8)
   }
  }
 }
 // Shared oak tables and paired green settees.
 for(let x of [e+2.45,c-2.94]){
  for(const s of [-1,1]){
   seat(x+s*1.35,center,-s,2.61,sage);
   castAt(P(x+s*1.4,center+s*.75,.06),P(x,center+s*.75,.06),s>0?'read':'phone',{sit:.54,table:.6,when:inRoom(i)})
  }
  desk(x,center,.92,1.62)
 }
 for(const x of [e+9.45,c-9.45]){
  desk(x,center,5.75,1.42);
  for(const u of [-2,2])lamp(x+u,center,.91);
  for(const s of [-1,1])for(const u of [-2,-.66,.66,2]){
   const X=x+u,Z=center+s*1.021;
   if(Math.abs(Math.round(u*3+s*2+x))%5<3)castAt(P(X,Z,.06),P(X,center,.06),deskJobs[Math.abs(Math.round(u*5+x+s))%8],{sit:.46,table:.85,when:inRoom(i)});
   smlChair((x,z,h,w,l,H,C)=>B(X+z,Z+s*x,h,l,w,H,C),.06,.44,walnut,[.13,.22,.17]);stop(X,Z,.56,.51)
  }
 }
 return true
}
