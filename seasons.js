// The time of year. It follows the calendar in New Haven, or the season chosen with the
// Season button. Trees, lawns, roofs and falling leaves all read it from here.
const seasonNames=['Spring','Summer','Autumn','Winter'];
let seasonPick=1,season=1,snowCover=0,snowDepth=0,damp=0,groveSeason=-1;
try{const v=Number(localStorage.yaleSeason);if(localStorage.yaleSeason!==undefined&&[-1,0,1,2,3].includes(v))seasonPick=v}catch{}
function seasonOn(ms){
 const [m,d]=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',month:'numeric',day:'numeric'}).format(ms).split('/').map(Number),n=m*100+d;
 return n<320||n>1205?3:n<606?0:n<922?1:2
}
function seasonLabel(){
 const text='Season · '+(seasonPick<0?'Live ('+seasonNames[seasonOn(Date.now())]+')':seasonNames[season]);
 for(const id of ['seasonBtn','seasonHome']){const b=$(id);if(b)b.textContent=text}
}
function changeSeason(){
 seasonPick=seasonPick>2?-1:seasonPick+1;
 try{localStorage.yaleSeason=String(seasonPick)}catch{}
 seasonTick(0,true);seasonLabel();clockMinute=-1;syncClock()
}
// Snow lies where it is snowing or was measured, and all over when Winter is chosen.
function seasonTick(dt,now=false){
 season=seasonPick<0?seasonOn(Date.now()):seasonPick;
 const goal=season===3&&seasonPick===3?1:snowfall&&(seasonPick<0||season===3)?.8:seasonPick<0?clamp(snowDepth/.05,0,1):0;
 snowCover=now||!dt?goal:snowCover+clamp(goal-snowCover,-dt/40,dt/40);
 // Streets take a while to get wet and much longer to dry. Puddles go last.
 const raining=weather>1.5&&!snowfall;
 damp=raining?Math.min(1,damp+dt/14):Math.max(0,damp-dt/600);
 if(groveSeason!==(season===3?1:0))leafSheets()
}
// In winter the leaf sprays are swapped for bare twigs. Conifers keep their needles.
function leafSheets(){
 if(!scenery)return;
 groveSeason=season===3?1:0;
 gl.activeTexture(gl.TEXTURE0);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,leafCard-4,512,512,1,gl.RGBA,gl.UNSIGNED_BYTE,sprayPixels(groveSeason===1));
 gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
 if(sunMap)sunMap.first=null
}
let scenery=false;
function twigSpray(g,cx,cy,rand,tone,sparse){
 // A bare twig rises from the bottom of the card and forks as it goes.
 g.lineCap='round';
 function grow(x,y,a,l,w,depth){
  const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l,bend=(rand()-.5)*l*.22;
  g.strokeStyle=tone(96+rand()*70);g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2+bend,(y+v)/2,u,v);g.stroke();
  if(!depth)return;
  grow(u,v,a+(rand()-.5)*.35,l*.84,Math.max(1.8,w*.74),depth-1);
  for(const side of [-1,1])if(rand()<(sparse?.62:.9))grow(x+(u-x)*(.35+.5*rand()),y+(v-y)*(.35+.5*rand()),a+side*(.55+.35*rand()),l*(.62+.2*rand()),Math.max(1.8,w*.55),depth-1)
 }
 grow(cx,cy,-Math.PI/2,sparse?50:56,sparse?3.6:4.4,4)
}
