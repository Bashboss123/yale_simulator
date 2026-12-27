// The time of year. It follows the calendar in New Haven, or the season chosen with the
// Season button. Trees, lawns, roofs and falling leaves all read it from here.
const seasonNames=['Spring','Summer','Autumn','Winter'];
let seasonPick=-1,season=1,snowCover=0,snowDepth=0,damp=0,groveSeason=-1;
try{const v=Number(localStorage.yaleSeason);if(localStorage.yaleSeason!==undefined&&[0,1,2,3].includes(v))seasonPick=v}catch{}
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
 seasonTick(0,true);seasonLabel()
}
// Snow lies where it is snowing or was measured, and all over when Winter is chosen.
function seasonTick(dt,now=false){
 season=seasonPick<0?seasonOn(Date.now()):seasonPick;
 const goal=season===3&&seasonPick===3?1:snowfall?.8:seasonPick<0?clamp(snowDepth/.05,0,1):0;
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
 // Branches fork from the middle of the card and thin out toward its edge.
 g.lineCap='round';
 function grow(x,y,a,l,w,depth){
  const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l;
  if(Math.hypot(u-cx,v-cy)>117)return;
  g.strokeStyle=tone(104+rand()*70);g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)/2+(rand()-.5)*l*.3,(y+v)/2+(rand()-.5)*l*.3,u,v);g.stroke();
  if(!depth)return;
  for(let i=0,n=depth>2?3:2;i<n;i++)grow(x+(u-x)*(.55+.45*i/(n-1)),y+(v-y)*(.55+.45*i/(n-1)),a+(i-(n-1)/2)*.62+(rand()-.5)*.55,l*(.66+.2*rand()),Math.max(1.9,w*.62),depth-1)
 }
 for(let i=0,n=sparse?4:6;i<n;i++)grow(cx+(rand()-.5)*20,cy+(rand()-.5)*20,i*6.283/n+rand()*.5,36+rand()*12,sparse?3.4:4.2,3)
}
