// One stamp per location. Bit positions are stable across visits.
const gameStops=[
 [1,'Old Campus','A Harvard tour group got lost here. Three of them applied to transfer.'],
 [2,'Sterling','Harvard’s playbook was returned to Sterling. Both pages are intact.'],
 [4,'Cross Campus','Harvard calls this a quad. We call it a shortcut.'],
 [5,'Woolsey Hall','Encore cancelled. Harvard is still tuning.'],
 [7,'Art Gallery','On loan from Cambridge — a portrait of a lead, painted just before halftime.'],
 [8,'Payne Whitney','Harvard sent us a treadmill. It talks about where it went to school every mile.'],
 [11,'Peabody','Careful with that fossil. It’s Harvard’s last original cheer.'],
 [12,'Kline Tower','From up here you can almost see the point of going to Harvard.'],
 [16,'Sterling Law','Harvard appealed the score. Motion denied.'],
 [17,'Ingalls Rink','Harvard brought a résumé to a face-off.'],
 [19,'Science Hill','We finally isolated the Harvard humility gene. Sample size pending.'],
 [21,'Humanities Quad','The shortest Harvard autobiography starts with “I went to school near Boston.”']
];
let gameMask=0,gameSpots=[],gameGold=true;
const gameAll=(1<<gameStops.length)-1;
try{gameMask=(Number(localStorage.eliGame)||0)&gameAll;gameGold=localStorage.eliGold!=='off'}catch{}
function gameCount(){return gameStops.reduce((n,_,i)=>n+((gameMask>>i)&1),0)}
function placeTokens(){
 gameSpots=[];
 if(!campusActive)return;
 for(const [idx] of gameStops){
  const s=sites[idx],x=s[4],z=s[5],a=Math.atan2(s[2]-z,s[1]-x);
  let found=null;
  for(const r of [6,8,4,11,15,19,25,32]){
   for(let j=0;j<24;j++){
    const t=a+Math.ceil(j/2)*(j%2?-1:1)*PI/12;
    const u=x+r*Math.cos(t),v=z+r*Math.sin(t);
    let clear=true;
    for(let k=.25;k<r;k+=.25){
     const X=x+k*Math.cos(t),Z=z+k*Math.sin(t);
     if(heightAt(X,Z)||doorBlocks(X,Z,.4)||Number.isFinite(supportAt(X,Z))||vehicleAt(X,Z)){clear=false;break}
    }
    if(clear&&[[0,0],[1,0],[-1,0],[0,1],[0,-1]].every(([i,k])=>!heightAt(u+i,v+k)&&!doorBlocks(u+i,v+k)&&!Number.isFinite(supportAt(u+i,v+k))&&!onSteps(u+i,v+k))){
     found=[u,v];break
    }
   }
   if(found)break
  }
  gameSpots.push(found||clearPoint(x,z))
 }
}
function gameActive(){return started&&!menu&&!below&&!cryptRoom()&&!inBass&&!sciAway&&!player.rooftop&&mode!==2&&!driving&&!sequence}
function checkTokens(){
 if(gameMask===gameAll||!gameActive())return;
 for(let i=0;i<gameSpots.length;i++){
  const [x,z]=gameSpots[i],r=Math.hypot(player.x-x,player.z-z);
  if(gameMask&(1<<i)||r>1.95)continue;
  gameMask|=1<<i;try{localStorage.eliGame=gameMask}catch{}
  if(gameMask===gameAll)gameCard(i);
  else toast('Yale '+gameCount()+'  ·  Harvard 0  —  '+gameStops[i][2],5900);
  break
 }
}
// Double-sided spinning tokens with a varsity Y and a crossed-out crimson H.
function drawTokens(){
 if(gameMask===gameAll||!gameActive())return;
 gameSpots.forEach(([x,z],i)=>{
  if(gameMask&(1<<i)||Math.hypot(x-cam[0],z-cam[2])>49)return;
  const t=time*1.6+i,y=ground(x,z)+1.24+.105*Math.sin(t*1.6),c=Math.cos(t),s=Math.sin(t);
  const P=(a,b,d)=>[x+a*c-d*s,y+b,z+a*s+d*c],gold=[1.49,1.1,.35],ivory=[1.49,1.49,1.38];
  const R=(k,r,d)=>P(r*Math.cos(k*PI/10),r*Math.sin(k*PI/10),d);
  for(let j=0;j<20;j++){
   quad(R(j,.39,.056),R(j+1,.39,.056),R(j+1,.39,-.056),R(j,.39,-.056),13,gold);
   for(const f of [-1,1]){
    const A=(k,r)=>R(k,r,f*.056);
    quad(A(j,.39),A(j+1,.39),A(j+1,.34),A(j,.34),13,gold);
    quad(A(j,.34),A(j+1,.34),P(0,0,f*.056),A(j,.34),13,[.04,.15,.37])
   }
  }
  function line(a,b,u,v,d,col,w=.034){
   const l=Math.hypot(v-b,u-a),dx=w*(v-b)/l,dy=w*(a-u)/l;
   quad(P(a+dx,b+dy,d),P(u+dx,v+dy,d),P(u-dx,v-dy,d),P(a-dx,b-dy,d),13,col)
  }
  for(const f of [-1,1]){
   line(.16*f,.2,0,0,.063,ivory);
   line(.13*f,.2,.13*f,-.2,-.063,[1.39,.09,.17],.043)
  }
  line(0,.02,0,-.21,.063,ivory);line(-.085,-.21,.085,-.21,.063,ivory,.02);
  line(-.13,0,.13,0,-.063,[1.39,.09,.17]);line(.225,-.212,-.225,.212,-.075,ivory,.021)
 })
}
function gameCard(last=-1){
 const won=gameMask===gameAll;
 panel('rivalry','The Game','<div class="scoreBoard"><b>YALE '+gameCount()+'</b><span>HARVARD 0</span></div>'+
 (won?'<p>Final whistle. Harvard has requested a recount of zero.</p><button id="goldToggle">Gold sweatshirt · '+(gameGold?'On':'Off')+'</button>':'<p>Walk or bike through the spinning gold tokens. Pick a hint to start nearby. Progress saves in this browser.</p>')+
 gameStops.map(([idx,name,joke],i)=>'<button class="stamp" id="stamp'+i+'"><b>'+(gameMask&(1<<i)?'✓ ':'◇ ')+name+'</b><small>'+(gameMask&(1<<i)?joke:'Look near '+sites[idx][6])+'</small></button>').join(''));
 if(won)$('goldToggle').onclick=()=>{gameGold=!gameGold;try{localStorage.eliGold=gameGold?'on':'off'}catch{}gameCard()};
 gameStops.forEach(([idx],i)=>$('stamp'+i).onclick=()=>{
  const t=gameSpots[i];if(!t)return;
  let a=clearPoint(...sites[idx].slice(4,6));
  // Check the approach as well as the token. A clear endpoint can sit across a wall.
  const bearing=Math.atan2(a[1]-t[1],a[0]-t[0]);
  approach:for(const radius of [6,4,3]){
   for(let j=0;j<24;j++){
    const angle=bearing+j*PI/12,c=Math.cos(angle),s=Math.sin(angle);
    let ok=true;
    for(let d=0;d<=radius;d+=.25){
     const x=t[0]+c*d,z=t[1]+s*d;
     if(!walkable(x,z,x-.32*c,z-.32*s,0)||onSteps(x,z)){ok=false;break}
    }
    if(ok){a=[t[0]+radius*c,t[1]+radius*s];break approach}
   }
  }
  visitSpot(a,t,gameStops[i][1]+' · The Game',-.08)
 });
 if(last>=0)$('stamp'+last).scrollIntoView({block:'nearest'})
}
