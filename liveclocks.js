// Local civil time matches the HUD even across DST changes. Only the hands
// move. All eight faces use one time sample and the existing dynamic batch.
let dialMinute=-1,dialHour=0;
function dialAngles(ms){
 const tick=Math.floor(ms/60000);
 if(tick!==dialMinute){
  const parts=eastern.formatToParts(ms);
  dialHour=+parts.find(p=>p.type==='hour').value%12;
  dialMinute=tick
 }
 const minute=(ms%3600000)/60000;
 return [(dialHour+minute/60)*PI/6,minute*PI/30]
}
function drawLiveClocks(ms=Date.now()){
 const [hour,minute]=dialAngles(ms);
 // The outward normal is (nx,nz). The viewer sees (nz,-nx) as right.
 function hands(x,y,z,nx,nz,depth,r,col){
  if((cam[0]-x)*nx+(cam[2]-z)*nz<=depth)return;
  const at=(u,v,d)=>[x+(depth+d)*nx+u*nz*r,y+v*r,z+(depth+d)*nz-u*nx*r];
  function pointer(a,length,width,d){
   const s=Math.sin(a),c=Math.cos(a);
   const p=(u,v)=>at(s*u+c*v,c*u-s*v,d);
   quad(p(-.13,-width*.54),p(-.13,width*.54),p(length*.75,width),p(length*.75,-width),13,col);
   const tip=p(length,0);
   quad(p(length*.75,-width),p(length*.75,width),tip,tip,13,col)
  }
  pointer(hour,.56,.047,.039);
  pointer(minute,.81,.032,.061);
  const rim=i=>at(.076*Math.cos(i*PI/6),.076*Math.sin(i*PI/6),.078);
  for(let i=0;i<12;i+=2)quad(at(0,0,.078),rim(i),rim(i+1),rim(i+2),13,col)
 }
 const x=H[1],z=H[2];
 if(Math.hypot(x-cam[0],z-cam[2])<480){
  const y=ground(x,z)+towerClock.h;
  for(let i=0;i<4;i++){
   const a=.495+PI/2*i;
   hands(x,y,z,Math.sin(a),-Math.cos(a),towerClock.out,towerClock.r,[.62,.98,.86])
  }
 }
 if(campusActive&&Math.hypot(highOrigin[0]-cam[0],highOrigin[1]-cam[2])<310){
  const [a,b]=highOrigin,h=ground(a,b)+13.65;
  for(const sign of [-1,1])
   hands(a+1.135*highC,h,b+1.135*highS,-sign*highS,sign*highC,4.92,1.3,[1.34,1.37,1.26])
 }
 // The two clocks on the balconies of Commons.
 const hall=typeof commonsClocks==='function'&&commonsClocks();
 if(hall)for(const {x,y,z,nx,nz} of hall)hands(x,y,z,nx,nz,0,.62,[.12,.10,.08])
}
