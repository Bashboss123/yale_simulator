// Coordinates in the library frame. Both stair mouths share the same landing
// dimensions as the carved opening in the mezzanine.
const bkFloor=4.1,bkStart=2.6,bkEnd=12.2,bkSteps=24;
let bkUp=false,bkRide=null;
function bkLocal(x=player.x,z=player.z){
 const a=x-bkOrigin[0],b=z-bkOrigin[1];return [a*bkC+b*bkS,b*bkC-a*bkS]
}
function bkEye(u,v,h){
 const [x,z]=hewittXY(u,v);cam=[x,ground(...bkOrigin)+h+1.62,z];yaw=heading;pitch=look
}
// The camera may hang over the open lobby, but not enter the book tower.
function bkView(h,dt){
 const Y=ground(...bkOrigin),up=bkUp;
 indoorView(Y+h,(x,z)=>{
  if(!up&&!bkRide)return beineckePass(x,z)>0;
  const [u,v]=bkLocal(x,z);
  return Math.abs(u)<(up?12.6:20)&&Math.abs(v)<19.4&&!(Math.abs(u)<5.5&&Math.abs(v)<9.9)
 },(x,z)=>{
  if(!up)return Y+.05;
  const [u,v]=bkLocal(x,z),w=Math.abs(v),stair=u>6.12&&u<8.97;
  if(stair&&w<bkEnd)return Y+.05+bkFloor*clamp((w-bkStart)/(bkEnd-bkStart),0,1);
  return Y+.05+(Math.abs(u)<9.58&&w<bkEnd+.3?0:bkFloor)
 },up?3.6:2.9,dt,.3)
}
function bkStairs(u,v){return u>6.12&&u<8.97&&Math.abs(v)>=bkStart&&Math.abs(v)<bkEnd}
function bkAllowed(u,v){
 const w=Math.abs(v);
 if(bkStairs(u,v))return true;
 if(w<bkStart&&Math.abs(u)<9.58)return u>6.12&&u<8.97;
 if(w<bkEnd+.3&&u>6.12&&u<8.97)return true;
 if(Math.abs(u)>12.58||w>19.41)return false;
 if(w<bkEnd+.3&&Math.abs(u)<9.58)return false;
 if(Math.abs(u)<1.78&&Math.abs(v+16)<1.05)return false;
 for(const s of [-1,1])if(Math.abs(u-s*6)<2.37&&Math.abs(v-16)<.88)return false;
 return true
}
function bkWalk(dt){
 let [u,v]=bkLocal();
 const f=clamp(pressed('KeyW')-pressed('KeyS')-joystick[1],-1,1),r=clamp(pressed('KeyD')-pressed('KeyA')+joystick[0],-1,1);
 heading+=dt*1.96*(pressed('ArrowRight')-pressed('ArrowLeft'));
 look=clamp(look+dt*1.36*(pressed('ArrowUp')-pressed('ArrowDown')),-1.45,1.33);
 const onFlight=bkStairs(u,v);
 const a=heading-.5,k=dt*(keys.ShiftLeft||keys.ShiftRight?4:2.45)/Math.max(1,Math.hypot(f,r));
 const x=k*(f*Math.sin(a)+r*Math.cos(a)),z=k*(-f*Math.cos(a)+r*Math.sin(a));
 if(bkAllowed(u+x,v))u+=x;
 if(bkAllowed(u,v+z))v+=z;
 [player.x,player.z]=hewittXY(u,v);player.s=dt?Math.hypot(x,z)/dt:0;
 if(first)player.a=heading;
 else if(x||z){const turn=Math.atan2(x*bkC-z*bkS,-(x*bkS+z*bkC))-player.a;player.a+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-16*dt))}
 stride+=(clamp(player.s/2.45,0,1.2)-stride)*(1-Math.exp(-17*dt));phase+=Math.hypot(x,z)*2*PI/1.91;
 const h=.05+bkFloor*(u>6.12&&u<8.97?clamp((Math.abs(v)-bkStart)/(bkEnd-bkStart),0,1):1);
 bkEye(u,v,h);bkView(h,dt);
 if(!questActive&&onFlight&&Math.abs(v)>=bkEnd)toast(v<0?'Turn left for the Gutenberg Bible':'Follow the balcony around the book tower',3600);
 if(Math.abs(v)<bkStart&&u>6.12&&u<8.97){bkUp=false;player.h=0;armLength=0}
}
function bkExhibit(){return bkUp&&dist([player.x,player.z],hewittXY(0,-16))<3.55}
function startRotor(d){
 if(mode!==0)return toast('Walk through the revolving door on foot');
 const [u,v]=bkLocal();
 if(Math.abs(v)>1.94)return toast('Approach the middle of the revolving door');
 bkRide={d,u,v,side:u>=10.7?1:-1,t:0};player.h=player.v=0;look=0;
 heading=Math.atan2(-bkC,bkS)+(bkRide.side<0?PI:0);player.a=heading;
 keys={};joystick=[0,0];route=-1
}
function rideRotor(dt){
 const b=bkRide;swingRotor(b,dt);
 if(b.t>=1.98){
  bkRide=null;armLength=0;
  if(!questActive&&b.side>0)toast('Stairs on both sides · Turn right for the Gutenberg Bible',4200)
 }
}
function swingRotor(b,dt){
 b.t+=dt;
 const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 const t=ease(b.t/.42),a=PI*ease((b.t-.42)/1.08),exit=ease((b.t-1.5)/.48);
 b.d.angle=a;
 const u=b.u*(1-t)+(10.7+b.side*(1.03*Math.cos(a)-2.12*exit))*t,v=b.v*(1-t)+b.side*1.03*Math.sin(a);
 [player.x,player.z]=hewittXY(u,v);player.s=1.5;
 stride=.8;phase+=dt*5;bkEye(u,v,.05);bkView(.05,dt)
}
function drawRotor(d){
 // Somebody who has just walked in has the camera behind them, inside the door.
 if(!bkRide&&Math.hypot(cam[0]-d.x,cam[2]-d.z)<1.35)return;
 const y=ground(...bkOrigin)+.05,metal=[.25,.185,.11],brass=[.84,.61,.28];
 const P=(a,r,h)=>point(hewittXY(10.7+r*Math.cos(a),r*Math.sin(a)),y+h);
 cube(d.x,y,d.z,.12,.12,2.69,13,brass,.5);
 for(let i=0;i<40;i++){
  const a=i*PI/20,b=a+PI/20;
  for(const h of [0,2.57])quad(P(a,1.64,h),P(b,1.64,h),P(b,1.64,h+.09),P(a,1.64,h+.09),13,brass);
  if(Math.abs(Math.sin((a+b)/2))>.72)
   quad(P(a,1.62,.09),P(b,1.62,.09),P(b,1.62,2.57),P(a,1.62,2.57),11,white)
 }
 for(let i=0;i<4;i++){
  const a=PI/4+i*PI/2+d.angle;
  quad(P(a,.06,.1),P(a,1.56,.1),P(a,1.56,2.59),P(a,.06,2.59),11,white);
  const [x,,z]=P(a,.81,0);
  for(const h of [.08,1.03,2.51])cube(x,y+h,z,1.55,.056,.066,13,h===1.03?brass:metal,a+.5);
  const [u,,v]=P(a,1.56,0);cube(u,y,v,.05,.05,2.59,13,metal,a+.5)
 }
}
function buildMezzanine(P,B,F){
 const y=bkFloor+.05,cream=[.93,.895,.82],dark=[.133,.126,.117],oak=[.57,.325,.137],gold=[.894,.674,.332],light=[1.58,1.26,.82];
 // Recessed ceiling panels around the central stack tower.
 for(let i=-5;i<=5;i++)for(let j=-8;j<=8;j++){
  if(Math.abs(i)<3&&Math.abs(j)<5)continue;
  const u=i*2.32,v=j*2.29;
  B(u,v,2.24,2.21,17.27,.18,[.82,.776,.693]);
  F(u,v,1.92,1.89,17.264,[.95,.915,.858]);
  F(u,v,.39,.39,17.254,dark);
  F(u,v,.255,.255,17.245,light)
 }
 const floor=(u,v,w,d)=>{
  B(u,v,w,d,y-.33,.33,dark);F(u,v,w,d,y+.003,cream);
  for(let i=-Math.floor(w/3);i<=w/3;i++)F(u+i*1.5,v,.009,d,y+.006,[.68,.64,.58]);
  for(let i=-Math.floor(d/3);i<=d/3;i++)F(u,v+i*1.5,w,.009,y+.006,[.68,.64,.58])
 };
 function rail(a,b,c,d,h,H){
  const n=Math.ceil(Math.hypot(c-a,d-b)/1.42);
  const at=(t,k)=>P(a+(c-a)*t,h+(H-h)*t+k,b+(d-b)*t);
  for(let i=0;i<=n;i++){
   const t=i/n;
   B(a+t*(c-a),b+t*(d-b),.048,.048,h+(H-h)*t-.1,1.15,dark);
   if(i===n)break;
   const u=(i+1)/n;
   for(const [z,w,col,l] of [[.03,.93,white,11],[.08,.04,dark,13],[.97,.052,dark,13],[1.025,.065,oak,13]])
    quad(at(t,z),at(u,z),at(u,z+w),at(t,z+w),l,col)
  }
  if(h!==H){
   for(const dir of [-1,1]){
    const q=(t,side,k)=>{const p=at(t,k);p[0]+=side*.057*bkC;p[2]+=side*.057*bkS;return p};
    quad(q(0,dir,1.03),q(1,dir,1.03),q(1,dir,1.11),q(0,dir,1.11),13,oak);
    if(dir===1)quad(q(0,-1,1.11),q(1,-1,1.11),q(1,1,1.11),q(0,1,1.11),13,shade(oak,1.3))
   }
  }
  if(h===H)B((a+c)/2,(b+d)/2,Math.abs(c-a)+.09,Math.abs(d-b)+.09,h+1.05,.065,oak)
 }
 for(const s of [-1,1]){
  floor(s*11.1,0,3.8,24.4);floor(0,s*16.02,26,7.64);
  rail(s*9.2,-12.2,s*9.2,12.2,y,y);
  rail(-9.2,s*12.2,5.86,s*12.2,y,y);
  const run=(bkEnd-bkStart)/bkSteps,rise=bkFloor/bkSteps;
  for(let i=0;i<bkSteps;i++){
   const v=s*(bkStart+(i+.5)*run),h=.05+(i+1)*rise;
   B(7.55,v,3.31,run+.002,h-.25,.25,cream);
   B(7.55,v-s*(run/2-.028),3.31,.052,h,.006,[.49,.434,.373]);
   B(7.55,v-s*run/2,3.31,.018,h-rise,.115,[.66,.61,.56]);
   for(let u of [5.91,9.18])B(u,v,.104,run+.01,h-.46,.46,dark)
  }
  for(let u of [5.91,9.18])rail(u,s*bkStart,u,s*bkEnd,.05,y);
  // The gap at the stairhead opens directly onto the gallery.
  B(s*6,16,4.16,1.12,y,.76,dark);
  B(s*6,16,4.23,1.19,y+.76,.075,oak);
  for(let q of [-1,0,1]){
   B(s*6+q*1.13,16,.8,.55,y+.84,.08,[.46,.104,.075]);
   B(s*6+q*1.13,16,.77,.51,y+.92,.016,cream)
  }
  F(s*6,16,4.17,1.13,y+1.28,white,11);
  for(let k of [-1,1])for(let j of [-1,1])B(s*6+k*2.06,16+j*.56,.035,.035,y+.8,.5,gold)
 }
 // Walnut plinth, patinated brass trim and a glazed hood around an angled cradle.
 const V=-16;
 B(0,V,2.74,1.32,y,.13,dark);B(0,V,2.47,1.09,y+.13,.73,[.275,.136,.069]);
 B(0,V,2.92,1.49,y+.86,.09,gold);B(0,V,2.87,1.44,y+.95,.065,[.063,.111,.107]);
 for(let s of [-1,1]){
  for(let t of [-1,1])B(s*1.405,V+t*.697,.033,.033,y+1,.94,gold);
  B(0,V+s*.7,2.86,.046,y+1.92,.05,gold);
  B(s*1.4,V,.045,1.39,y+1.92,.05,gold);
  B(s*1.32,V,.04,1.24,y+1.87,.041,light);
  quad(P(1.4*s,y+1,V-.7),P(1.4*s,y+1,V+.7),P(1.4*s,y+1.92,V+.7),P(1.4*s,y+1.92,V-.7),11,white);
  quad(P(-1.4,y+1,V+.7*s),P(1.4,y+1,V+.7*s),P(1.4,y+1.92,V+.7*s),P(-1.4,y+1.92,V+.7*s),11,white);
  const leaf=(u,v,h)=>P(s*u,y+1.18+.121*u-.42*v+h,V+v);
  for(const [w,d,h,col] of [[.79,.52,-.104,[.345,.083,.058]],[.755,.49,-.078,gold],[.75,.48,-.048,cream]]){
   quad(leaf(0,d,h),leaf(w,d,h),leaf(w,-d,h),leaf(0,-d,h),13,col);
   quad(leaf(0,d,h),leaf(w,d,h),leaf(w,d,h+.044),leaf(0,d,h+.044),13,col);
   quad(leaf(w,-d,h),leaf(w,d,h),leaf(w,d,h+.044),leaf(w,-d,h+.044),13,col)
  }
  const a=s<0?.75:0,b=s<0?0:.75;
  for(const [u,v] of [[a,1],[b,1],[b,0],[b,0],[a,0],[a,1]])vertex(leaf(u,(v-.5)*.96,0),.5+s*u/1.5,v,54,white)
 }
 F(0,V,2.81,1.4,y+1.93,white,11);
 quad(P(-1.03,y+.24,V+.55),P(1.03,y+.24,V+.55),P(1.03,y+.8,V+.55),P(-1.03,y+.8,V+.55),55,white)
}
function bibleArt(label=false){
 const sheet=canvas(512),c=sheet.getContext('2d');
 if(label){
  c.fillStyle='#0c2430';c.fillRect(0,0,512,512);c.strokeStyle='#d4ad61';c.lineWidth=5;c.strokeRect(9,19,494,474);
  c.scale(1,3.68);c.fillStyle='#edcc86';c.textAlign='center';c.font='bold 17px Georgia';c.fillText('B E I N E C K E',256,34);
  c.font='38px Georgia';c.fillStyle='#ffeed1';c.fillText('The Gutenberg Bible',256,81);
  c.font='19px Georgia';c.fillText('Mainz   •   1450s',256,113);
 }else{
  c.fillStyle='#ebd6a4';c.fillRect(0,0,512,512);
  for(let j=0;j<2;j++){
   const x=j*256;
   c.fillStyle='#f5e7c3';c.fillRect(x+4,3,248,506);
   for(let k=0;k<2;k++)for(let i=0;i<42;i++){
    const initial=k===0&&i<5,offset=initial?31:0;
    c.fillStyle=i===19||i===36?'#a2311a':'#342216';
    for(let m=offset;m<(i%13===12?62:98);m+=3){
     const n=(m*17+i*31+j*7+k*5)%23;
     if(n<4)continue;
     c.fillRect(x+23+k*111+m,46+i*9.7+n%3,1.7,5+n%3);
     c.fillRect(x+22+k*111+m,48+i*9.7,3,1)
    }
   }
   c.fillStyle=j?'#963320':'#204672';c.fillRect(x+20,45,30,45);
   c.fillStyle='#ffdb80';c.font='bold 32px Georgia';c.fillText(j?'I':'P',x+24,79);
   for(let i=0;i<22;i++){c.fillStyle=i%2?'#963320':'#204672';c.fillRect(x+10+i%4,41+i*19,2,16)}
  }
 }
 return sheet
}
function inspectBible(){
 panel('bible','The Gutenberg Bible','<canvas width="512" height="512" id="folio" style="display:block;width:100%;height:min(48vh,310px);border-radius:4px"></canvas><p>Mainz · 1450s</p><p>Look for two columns on each page. The rows of dark type leave spaces for initials and ornament added by hand.</p><small>Illustrative spread · Beinecke Rare Book and Manuscript Library</small>');
 if(questReady(1)||questNext()>1){
  $('content').insertAdjacentHTML('beforeend','<button class="stamp" id="readClue"><b>Examine the blank margin</b></button>');
  $('readClue').onclick=()=>{
   if(menu!=='bible'||!bkExhibit()||(!questReady(1)&&questNext()<=1))return;
   if(questReady(1))return lampPuzzle();
   $('readClue').outerHTML=trailCard(1)+(questActive?journalGoal(questNext()):'')
  }
 }
 $('folio').getContext('2d').drawImage(bibleArt(),0,0)
}
