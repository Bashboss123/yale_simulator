let resting=null,perched=false,petTimer=0;
const roamers=[];
function startRoaming(){
 roamers.length=0;spawnRoommates();if(pathNodes.length<3)return;
 const names=['Handsome Dan','President Maurie McInnis','Dean Pericles Lewis'];
 names.forEach((name,i)=>{
  const [a,b]=[sites[4],sites[3],sites[1]][i].slice(1,3);
  const candidates=pathNodes.filter(n=>Math.hypot(a-n.x,b-n.z)<85);
  const pool=candidates.length?candidates:pathNodes;
  const n=pool[Math.floor(Math.random()*pool.length)];
  const v={name,i,x:n.x,z:n.z,n,a:0,route:[],cycle:0,moving:false,pause:0,speed:i?1.29:1.84};
  if(i&&campusActive)settleLeader(v);roamers.push(v)
 });
 leaderClues()
}
// Pick a new destination on the connected walking network. A complete path
// prevents local random walks from getting stuck shuttling around one block.
function itinerary(n,target=pathNodes[Math.floor(Math.random()*pathNodes.length)]){
 const queue=[n],parent=new Map([[n,null]]);
 for(let i=0;i<queue.length&&!parent.has(target);i++){
  const a=queue[i];
  for(const b of a.adj)if(!parent.has(b)){parent.set(b,a);queue.push(b)}
 }
 const result=[];
 for(let q=target;q&&q!==n;q=parent.get(q))result.push(q);
 return result
}
// Places where the president and the dean like to be seen, each with its own list. They stay a
// few minutes, then walk on to the next. The clues of the challenge use the second name.
const leaderHaunts=[null,[
 ['Cross Campus','on the Cross Campus lawn, near the picnic blanket',105,45],
 ['Cross Campus','where the paths meet in the middle of Cross Campus',133.5,49.5],
 ['Cross Campus','under the trees on Cross Campus, toward College Street',161,75.5]
],[
 ['Cross Campus','on the lawn at Cross Campus',122.1,66.7],
 ['Connecticut Hall','outside Connecticut Hall, on Old Campus',19.5,316.8],
 ['Battell Chapel','outside Battell Chapel, on Elm Street',123.1,201.3],
 ['Sheffield-Sterling-Strathcona Hall','outside Sheffield-Sterling-Strathcona Hall, on Grove Street',284.8,-72.1]
]];
const leaderHaunt=v=>leaderHaunts[v.i][v.haunt];
function pathNodeBy(x,z){return pathNodes.reduce((a,b)=>Math.hypot(a.x-x,a.z-z)<Math.hypot(b.x-x,b.z-z)?a:b)}
// The shortest way along the paths, looking first where the straight distance is shortest.
function shortWalk(from,to){
 const rest=n=>Math.hypot(n.x-to.x,n.z-to.z)*.999,far=new Map([[from,0]]),back=new Map(),rows=[];rows[Math.floor(rest(from))]=[from];
 for(let m=0;m<rows.length&&!(far.get(to)<m);m++)for(const a of rows[m]||[])for(const b of a.adj){
  const d=far.get(a)+Math.hypot(a.x-b.x,a.z-b.z);
  if(d<(far.get(b)??Infinity)-.001){far.set(b,d);back.set(b,a);(rows[Math.floor(d+rest(b))]??=[]).push(b)}
 }
 const way=[];for(let q=to;q&&q!==from;q=back.get(q))way.push(q);return way
}
function settleLeader(v){
 v.haunt=Math.floor(Math.random()*leaderHaunts[v.i].length);v.stay=150+Math.random()*150;v.route=[];
 const [,,x,z]=leaderHaunt(v);v.n=pathNodeBy(x,z);[v.x,v.z]=clearPoint(x,z);v.posted=true
}
// True while a leader is on the way to the next place. Nobody sets off during a challenge, so
// the clues stay right, or in the middle of a chat.
function leaderOnTheMove(v,dt){
 if(v.route.length)return true;
 if(questActive||(v.stay-=dt)>0||nearVisitor(v)<9)return false;
 const L=leaderHaunts[v.i];v.haunt=(v.haunt+1+Math.floor(Math.random()*(L.length-1)))%L.length;v.stay=180+Math.random()*180;
 const [,,x,z]=leaderHaunt(v);v.n=pathNodeBy(v.x,v.z);v.route=[...shortWalk(v.n,pathNodeBy(x,z)),v.n];leaderClues();
 return true
}
// Handsome Dan waits by the Women's Table during a challenge, and paces a little.
const keepsPost=(v,dt)=>!v.profile&&(v.i?!leaderOnTheMove(v,dt):questActive&&!(v.home&&v.route.length));
function questPost(v){
 if(v.i)return clearPoint(...leaderHaunt(v).slice(2));
 const goal=danGoal();if(goal)return danBall?[v.x,v.z]:goal;
 // Two spots a few steps apart, with a rest at each.
 const [x,z]=roseCenter,r=-1.2,f=-5.4,pace=Math.floor(time/9)%2?1.1:-1.1;
 return clearPoint(x+r*bkC-(f+pace)*bkS,z+r*bkS+(f+pace)*bkC)
}
function waitAtPost(v,dt){
 const [x,z]=questPost(v),r=Math.hypot(x-v.x,z-v.z);
 if(!v.posted||r>30&&nearVisitor(v)>90){v.x=x;v.z=z;v.posted=true;v.route=[]}
 else if(r>30){v.n=pathNodeBy(v.x,v.z);v.route=[...shortWalk(v.n,pathNodeBy(x,z)),v.n];if(!v.i)v.posted=false;v.home=true}
 else if(r>(v.strolling?.06:.4)){
  v.strolling=true;
  const step=Math.min(r,dt*v.speed*(!v.i&&danGoal()?1.9:1));v.x+=step*(x-v.x)/r;v.z+=step*(z-v.z)/r;
  v.a=footTurn(v.a,Math.atan2(x-v.x||.001,v.z-z),dt);v.moving=true;v.cycle+=step*(v.i?3.4:7.6);return
 }
 v.strolling=false;
 const near=nearVisitor(v)<16,want=near?Math.atan2(player.x-v.x,v.z-player.z):v.i*2.1+.5*Math.sin(time*.23+v.i),turn=want-v.a;
 v.a+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-3*dt))
}
function nearVisitor(v){return Math.hypot(v.x-player.x,v.z-player.z)}
function walkVisitors(dt){
 petTimer=Math.max(0,petTimer-dt);caseTick(dt);
 for(const v of campusPeople()){
  v.pause-=dt;v.moving=false;
  if(v.hit){
   advancePerson(v,dt);v.a=v.face;
   if(v.hit?.rest&&v.hit.age-v.hit.rest>2.2){v.moving=true;v.cycle+=dt*10}
   continue
  }
  if(following()&&mirrorVisitor(v,dt))continue;
  if(v.flinch>time){
   v.a=Math.atan2(player.x-v.x,v.z-player.z);
   const f=Math.min(1,(v.flinch-time)*3),step=dt*3.1*f;
   const x=v.x+step*v.evadeX,z=v.z+step*v.evadeZ;
   if(!heightAt(x,z)&&!doorBlocks(x,z,.2)){v.x=x;v.z=z;v.cycle+=step*6;v.moving=true}
   continue
  }
  if(v.i===1&&strollStep(v,dt))continue;
  // They stop for the player for a while, then walk around.
  const met=nearVisitor(v)<3;v.met=met?(v.met||0)+dt:Math.max(0,(v.met||0)-dt*.5);
  if(!below&&!player.rooftop&&mode===0&&!driving&&!(v.met>9&&v.profile&&menu!=='talk')&&(nearVisitor(v)<(v.i?2.45:1.78)&&!(v.i===0&&danGoal()&&!danThere())||!v.i&&petTimer>0)){
   v.a=footTurn(v.a,Math.atan2(player.x-v.x,v.z-player.z),dt);continue
  }
  if(keepsPost(v,dt)){waitAtPost(v,dt);continue}
  if(v.posted&&!v.i){
   v.posted=false;v.n=pathNodeBy(v.x,v.z);v.route=[v.n]
  }
  if(v.pause>0)continue;
  if(!v.route.length){
   if(v.profile){
    // On to another of their places, after a while at this one.
    const list=v.profile.places,far=list.filter(k=>Math.hypot(sites[k][4]-v.x,sites[k][5]-v.z)>120),s=sites[far[Math.floor(Math.random()*far.length)]??list[0]];
    v.n=pathNodeBy(v.x,v.z);v.route=[...shortWalk(v.n,pathNodeBy(s[4],s[5])),v.n]
   }
   else{
    // Somewhere within a few minutes' walk.
    let to=v.n;for(let i=0;i<60&&(to===v.n||Math.hypot(to.x-v.x,to.z-v.z)>260);i++)to=pathNodes[Math.floor(Math.random()*pathNodes.length)];
    v.route=shortWalk(v.n,to)
   }
  }
  const q=v.route.at(-1);if(!q)continue;
  const x=q.x-v.x,z=q.z-v.z,r=Math.hypot(x,z),step=Math.min(r,dt*v.speed);
  if(r>.001){
   const a=Math.atan2(x,-z);if(nearVisitor(v)<220&&mustWait(v.x,v.z,a)){v.a=footTurn(v.a,a,dt);continue}
   const gone=footSteer(v,q.x,q.z,step);v.a=footTurn(v.a,v.want??a,dt);
   if(gone){v.moving=true;v.cycle+=gone*(v.i?3.4:7.6)}
  }
  // A point beside a post or a wall counts as reached from an arm's length.
  if(r<=step+.001||r<.75&&v.stuck>0){v.n=v.route.pop();if(!v.route.length){v.pause=v.profile?35+Math.random()*60:1.5+Math.random()*2;v.home=false}else if(!v.profile&&Math.random()<.036)v.pause=1.5+Math.random()*2}
 }
}
function drawVisitors(){
 for(const v of campusPeople()){
  if(inMatch()&&onPitch(v.x,v.z))continue;
  if(Math.hypot(v.x-cam[0],v.z-cam[2])>84)continue;
  if(v.profile)roommateModel(v);
  else if(v.i)drawLeader(v.x,v.z,v.a,v.cycle,v.moving,v.i===1);
  else drawDan(v.x,v.z,v.a,v.cycle,v.moving,petBlend())
 }
}
function petBlend(){return Math.min(1,petTimer*3,(2.6-petTimer)*4)}
function nearestSeat(){
 let best=null,r=Infinity;
 for(const b of seats){
  const d=Math.hypot(player.x-b.x,player.z-b.z);
  if(d<r){best=b;r=d}
 }
 return best
}
function visitSpot(p,t,title,tilt=0){
 if(noTeleport())return;
 if(duo?.racing)return toast('Finish the race before travelling');
 resetMotion();mode=0;player.h=0;route=-1;[player.x,player.z]=clearPoint(...p);
 heading=player.a=Math.atan2(t[0]-player.x,player.z-t[1]);look=tilt;
 closePanel();refresh();toast(title)
}
function visitRoamer(v){map(false,v.i)}
function hillRoom(x,z){
 if(sciInside(x,z)||sciAway&&x===player.x&&z===player.z)return sciPlace(x,z);
 if(battellPass(x,z)>0){const [,u]=battellLocal(x,z);if(u<9.4&&u> -12.1)return 'Battell Chapel'}
 if(tsPass(x,z)>0&&tsRing(...tsLocal(x,z))<1)return 'Tsai CITY';
 if(hillYsbPass(x,z)>0&&hillYsb.local(x,z)[1]>=0)return 'Yale Science Building';
 if(hillKroonPass(x,z)>0&&hillKroonLocal(x,z)[0]>=0)return 'Kroon Hall';
 if(hillChemPass(x,z)>0&&hillChem.local(x,z)[1]>=0)return 'Sterling Chemistry Laboratory';
 return ''
}
// Only label entrances from their approach side, close to the doorway.
function hillEntryPin(p,used){
 for(const h of [hillYsb,hillChem,hillKroon,...(sci?sci.entries:[])]){
  if(!h)continue;
  const dx=h.X-p.x,dz=h.Z-p.z,d=Math.hypot(dx,dz);
  if(d<3||d>25)continue;
  const depth=h===hillKroon?-dx*h.c-dz*h.s:h.local(p.x,p.z)[1];
  if(depth>-.68*d)continue;
  const v=[h.X-cam[0],h.Y+3.35-cam[1],h.Z-cam[2]],dep=dot3(v,dir);
  if(dep<1)continue;
  const x=innerWidth*.5*(1+dot3(v,side)/(dep*aspect*fov)),y=innerHeight*.5*(1-dot3(v,up)/(dep*fov))-18;
  if(x<110||x>innerWidth-110||y<105||y>innerHeight*.72)continue;
  const name=h===hillChem?'Sterling Chemistry':h===hillKroon?'Kroon Hall':h===hillYsb?'Yale Science Building':h.name;
  used.push([x,y]);
  return '<div class="pin" style="left:'+x+'px;top:'+y+'px">'+name+'<small>Entrance · '+Math.round(d)+' m</small></div>'
 }
 return ''
}
function extrasSearch(q,add){
 if(campusActive&&q){
  for(const [building,name,terms,go] of [
   [hillKline,'Kline Tower','kline biology tower kt',hillKlineVisit],
   [hillYsb,'Yale Science Building','ysb study gallery',hillYsbVisit],
   [hillKroon,'Kroon Hall','school of the environment',hillKroonVisit],
   [hillChem,'Sterling Chemistry Laboratory','scl sterling hall chemistry lab',hillChemVisit]
  ])if(building&&(name.toLowerCase()+' science hill entrance '+terms).includes(q))add(name+' · Walk in',go)
 }
 if(wright&&q&&'lanman-wright hall lw courtyard old campus'.includes(q))add('Lanman-Wright Hall · Courtyard',wrightVisit);
 if(york&&q&&['sterling back entrance','sterling library york street entrance','poorvu center entrance','301 york street','york street entrance'].some(t=>t.includes(q)))add('Sterling back entrance · York Street',yorkVisit);
 if(tsai&&q&&'tsai city center for innovative thinking entrepreneurship'.includes(q))add('Tsai CITY · Walk in',tsaiVisit);
 if(battell&&q&&'battell chapel old campus church organ entrance'.includes(q))add('Battell Chapel · Walk in',battellVisit);
 if(steep&&q&&'steep café steep cafe science hill ysb pavilion'.includes(q))
  add('Steep Café · Science Hill',steepVisit);
 if(sci&&q&&['o.c. marsh lecture hall','oc marsh lecture hall','o c marsh lecture hall','o. c. marsh lecture hall','marsh auditorium','ysb science building concourse','yale science hill lecture hall'].some(t=>t.includes(q)))add('O.C. Marsh Lecture Hall · Walk in',marshVisit);
 if(campusActive&&['wall street','hq path','beinecke wall'].includes(q))
  add('Wall Street · Path to HQ',()=>visitSpot(hewittXY(46,34),hewittXY(3,30),'Wall Street · Humanities Quadrangle',-.055));
 if(campusActive&&['plaza steps','commons steps','schwarzman steps'].includes(q))
  add('Schwarzman · Plaza steps',()=>visitSpot(hewittXY(54,-4),hewittXY(78,-31),'Hewitt Quadrangle · Commons',.035));
 if(!q||!campusActive)return;
 for(const v of mapPeople())if((v.name+' '+(['bulldog dog mascot','maurie mcinnis president','pericles lewis dean'][v.i])).toLowerCase().includes(q))
  add(v.name+(v.i?' · '+leaderHaunt(v)[0]:' · Live location'),()=>visitRoamer(v));
 if(["women's table","women’s table","womens table","maya lin","rose walk"].some(t=>t.includes(q)))
  add('Women’s Table · Rose Walk',()=>visitSpot([roseCenter[0]+4.2*bkC,roseCenter[1]+4.2*bkS],roseCenter,'Women’s Table · Maya Lin · 1993',-.39));
 if('bench seating sit'.includes(q)&&seats.length)add('Nearest bench',()=>{
  const b=nearestSeat();visitSpot([b.x+b.s*1.34,b.z-b.c*1.34],[b.x,b.z],'F · Sit on bench',-.12)
 });
 if(['beinecke plaza','noguchi','sunken garden','pit','hewitt','beineckle plaza'].some(n=>n.includes(q)))
  add('Beinecke Plaza · Sunken garden',()=>visitSpot(hewittXY(23,0),hewittXY(33,0),'Noguchi · Sunken garden',-.43));
 if(['flag','ledyard flagstaff'].some(t=>t.includes(q)))
  add('Ledyard Flagstaff',()=>visitSpot(hewittXY(flagAt[0]-3,flagAt[1]+13),hewittXY(...flagAt),'Hewitt Quadrangle',.4));
 if(['war memorial','cenotaph','hewitt'].some(n=>n.includes(q)))
  add('Hewitt Quadrangle · War memorial',()=>visitSpot(hewittXY(memorialAt[0],-21.5),hewittXY(...memorialAt),'War memorial',.06))
}
function nearbyAction(){
 if(dcLobby)return !sequence&&porterSpot()?.label||'';
 if(driving||mode!==0||player.rooftop||inBass||sequence)return '';
 if(secretAction())return secretAction();
 if(caseAction())return caseAction();
 if((!questActive||questReady(7))&&caseAtPlayer()>=0)return 'Browse shelf';
 if(smlLift())return 'Stack elevator';
 if(galleryAction())return questDone(6)?'Replay T. rex battle':'Challenge the T. rex';
 if(below||cryptRoom())return vaultAction();
 const food=diningAction();if(food)return food;
 if(!resting&&marshSeatNear())return 'Take a seat';
 if(sciAway&&!resting)return '';
 if(resting)return 'Stand up';
 if(petTimer>0||player.h>.08)return '';
 // Prefer the active clue in a crowd, then the closest available visitor.
 let closest=null,score=Infinity;
 for(const v of campusPeople()){
  const step=v.profile?-1:v.i?v.i+1:4;
  if(v.hit||step>=0&&questActive&&!questReady(step)&&!questDone(step))continue;
  const d=nearVisitor(v);
  if(d>=(v.i?3.15:2.12)||heightAt((v.x+player.x)/2,(v.z+player.z)/2))continue;
  const cost=d-(questReady(step)?5:0);
  if(cost<score||cost===score&&v.profile){closest=v;score=cost}
 }
 if(closest&&!closest.i&&questReady(4)&&archive.digs!=null)closest=null;
 if(closest)return closest.i?'Talk to '+closest.name:'Pet Handsome Dan';
 const b=nearestSeat();
 if(b&&nearVisitor(b)<1.91)return 'Sit on bench';
 return ''
}
function doAction(action){
 if(dcLobby)return porterUse();
 if(useDining(action)||action==='Take a seat'&&marshSit())return;
 if(action&&action===secretAction())return secretUse();
 if(action&&action===caseAction())return caseUse();
 if(action==='Stack elevator')return smlElevator();
 if(action==='Browse shelf')return browseCase(caseAtPlayer());
 if(galleryAction())return startDuel();
 const leader=roamers.find(v=>v.i&&action==='Talk to '+v.name);
 if(leader)return questReady(leader.i+1)?questTalk(leader.i):chatWith([{v:leader,kind:leader.i===1?'president':'dean',name:leader.name}],0);
 const mate=roommates.find(v=>action==='Talk to '+v.name);
 if(mate)return talkRoommate(mate);
 if(below||cryptRoom()){useVault();return}
 if(resting){standUp();return}
 if(action==='Pet Handsome Dan'){
  const dog=roamers[0];petTimer=2.6;dog.pause=3;
  player.a=heading=Math.atan2(dog.x-player.x,player.z-dog.z);
  const x=dog.x-Math.sin(heading)*1.02,z=dog.z+Math.cos(heading)*1.02;
  if(!heightAt(x,z)&&!vehicleAt(x,z)&&!Number.isFinite(supportAt(x,z))){player.x=x;player.z=z}
  dog.a=heading+PI;look=-.17;if(!questActive||questDone(4))toast('Handsome Dan · Good boy!',1800);else if(archive.digs==null)danStart();return
 }
 const b=nearestSeat();resting=b;player.h=player.v=player.s=0;
 player.x=b.x;player.z=b.z;player.a=heading=Math.atan2(b.s,b.c);look=-.05;stride=0
}
function standUp(){
 const b=resting;if(!b)return;
 resting=null;
 if(b.dining){player.x=b.returnX;player.z=b.returnZ;return}
 for(const r of [1.06,-1.06,1.48,-1.48]){
  const x=b.x+b.s*r,z=b.z-b.c*r;
  if(!heightAt(x,z)&&!Number.isFinite(supportAt(x,z))&&!vehicleAt(x,z)){
   player.x=x;player.z=z;return
  }
 }
 player.h=b.h;perched=true
}
function walkable(x,z,X,Z,feet){
 if(below)return !vaultPass(X,Z);
 if(smlHere()===6){
  const allow=gilWalk(x,z);
  if(allow!==null)return allow
 }
 if(smlTier){
  const p=smlXY(X,Z);
  return !!p&&smlIndex(...p)===8&&smlPass(...p)>0
 }
 if(mode===0&&player.h<1.6&&!inMatch()){
  for(const group of [roamers,roommates])for(const v of group){
   if(!v.i||Math.abs(x-v.x)>.63||Math.abs(z-v.z)>.63)continue;
   const gap=(x-v.x)**2+(z-v.z)**2;
   if(gap<.39&&gap<(player.x-v.x)**2+(player.z-v.z)**2)return false
  }
 }
 const top=footing(x,z),ahead=footing(X,Z);
 if(Number.isFinite(top)&&feet<top-.038)return false;
 if(heightAt(X,Z)&&(!Number.isFinite(ahead)||feet<ahead-.04||gardenBlock(X,Z)))return false;
 return !doorBlocks(x,z,.25)&&!postBlocks(x,z)&&!scooterBlocks(x,z)&&(!vehicleAt(x,z)||vehicleAt(player.x,player.z))
}
function visitorTags(){
 if(!labels||below||inBass||sciAway||cryptRoom())return '';
 let html='';
 for(const v of campusPeople()){
  if(v.profile||questActive&&v.i&&nearVisitor(v)>6)continue;
  const delta=[v.x-cam[0],ground(v.x,v.z)+(v.i?2.15:.91)-cam[1],v.z-cam[2]],d=dot3(delta,dir);
  if(d<.5||d>30)continue;
  const x=innerWidth*.5*(1+dot3(delta,side)/(d*aspect*fov)),y=innerHeight*.5*(1-dot3(delta,up)/(d*fov))-21;
  if(x>45&&x<innerWidth-45&&y>78&&y<innerHeight*.8)html+='<div class="pin" style="left:'+x+'px;top:'+y+'px">'+v.name+'</div>'
 }
 return html
}
