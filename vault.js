// The hidden archive is an instanced underground layer. Local lateral offset
// is measured from the concealed doorway, depth from the street entrance.

// Midnight Catalogue story state. The original 8-bit save and rewards remain valid.
let archive={},chamber=null,maze=null,echoPos=0;
try{archive=JSON.parse(localStorage.eliArchive2||'{}')||{}}catch{}
function saveStory(){try{localStorage.eliArchive2=JSON.stringify(archive)}catch{}}
function enterMaze(){
 maze={bars:[-4,3,-3,4,0].map((x,i)=>({x,target:x,d:[46,51,56,61,65][i]})),phase:0,path:[],age:0,next:0,u:0,d:41};
 toast('Follow the gold lights. Look back to freeze the Keeper.',3900)
}
function mazeTick(u,d,dt){
 if(!questReady(0)||d<40.9){maze=null;return}
 if(!maze)enterMaze();
 const m=maze;m.age+=dt;
 const phase=d>53?2:d>47?1:0;
 if(phase>m.phase){
  m.phase=phase;cryptSound(0);
  const path=phase===1?[-4,3,-5,0,5]:[-4,3,-5,3,-3];
  m.bars.forEach((b,i)=>{if(b.d>d+3)b.target=path[i]})
 }
 // Freeze each moving slab before the player reaches it.
 for(const b of m.bars)if(Math.abs(b.d-d)>1.65)b.x+=clamp(b.target-b.x,-dt*3,dt*3);
 // The Keeper traces the player's route. It never takes a shortcut through a wall.
 const path=m.path,last=path.at(-1);
 if(!last||Math.hypot(u-last.u,d-last.d)>.27)path.push({u,d});
 if(m.age<6)return;
 const dist=Math.hypot(u-m.u,d-m.d),angle=heading-Math.atan2(tomb.uz,tomb.ux);
 const watched=(m.u-u)*Math.sin(angle)+(m.d-d)*Math.cos(angle)>.72*dist;
 if(!watched&&path.length){
  const p=path[0],gap=Math.hypot(m.u-p.u,m.d-p.d),step=dt*(dist>9?2.68:1.42);
  if(gap<=step){m.u=p.u;m.d=p.d;if(path.length>1)path.shift()}
  else {m.u+=(p.u-m.u)*step/gap;m.d+=(p.d-m.d)*step/gap}
 }
 if(dist<4&&m.age>m.next){murmur('step',m.u+4.85,m.d);m.next=m.age+2.3}
 if(dist<.8&&!watched){
  [player.x,player.z]=tomb.at(4.85,41.6);player.h=player.v=player.s=0;
  heading=player.a=Math.atan2(tomb.uz,tomb.ux);look=-.09;cryptSound(3);enterMaze();
  toast('The Keeper found you. Look back to hold it still.',3200)
 }
}
function drawMaze(){
 if(!maze||!questReady(0))return;
 const a=Math.atan2(tomb.uz,tomb.ux),dark=[.18,.13,.13],trim=[.65,.41,.18],light=[2.4,1.28,.31];
 const B=(u,d,y,w,l,h,c)=>{const [x,z]=tomb.at(u+4.85,d);cube(x,tomb.y-8.4+y,z,w,l,h,13,c,a)};
 for(const b of maze.bars){
  for(const s of [-1,1]){
   const edge=b.x+s*1.64,mid=(edge+s*14)/2,len=14-s*edge;
   B(mid,b.d,0,len,.59,4.45,dark);
   for(const y of [.17,1,3.3,4.2])B(mid,b.d,y,len,.67,.075,trim);
   for(let i=0;i<len;i+=1.24)B(edge+s*i,b.d,.28,.11,.69,3.87,[.3,.21,.16]);
   B(edge,b.d,0,.17,.78,4.47,trim);
   for(const side of [-1,1])B(edge,b.d+side*.44,1.7,.18,.14,.42,light)
  }
  B(b.x,b.d,3.4,3.45,.72,1.05,dark);
  B(b.x,b.d,3.51,.49,.78,.09,light)
 }
 if(maze.age>6){
  const {u,d}=maze,h=.18+.09*Math.sin(time*3.1);
  for(let j=0;j<6;j++)B(u,d,h+j*.31,1.02-j*.094,.53,.32,[.018,.014,.029]);
  B(u,d,h+1.86,.5,.5,.49,[.044,.031,.045]);
  for(const s of [-1,1])for(const t of [-1,1])B(u+s*.09,d+t*.26,h+2.12,.046,.03,.048,light)
 }
}
function lampPuzzle(){
 panel('bible','The blank margin','<p>Someone has pencilled a warning on the stand. “Light must cross the paper, not fall on it.”</p><div id="ghostInk" style="background:#e4d6b6;color:#574629;padding:18px;border-radius:5px;font:italic 18px Georgia;min-height:80px">A faint indentation runs across the page.</div><p>Adjust the display lamp.</p><button id="dayLamp">Overhead</button> <button id="sideLamp">Raking light</button> <button id="darkLamp">Lights off</button><footer><button id="takeRubbing" disabled>Copy the writing</button></footer>');
 let lit=false;
 function light(n){
  lit=n===1;const leaf=$('ghostInk');
  leaf.style.background=['#fff2d6','#ebce97','#212332'][n];leaf.style.color=n===2?'#bac2d7':'#442d17';
  leaf.style.textShadow=lit?'1px 1px #fff5d7':'none';
  leaf.textContent=['The glare fills every groove.','“The president waits by the stone table in front of Sterling. At the tower, send the first four bells back in reverse.” · '+questScore,'Nothing glows. These marks were pressed into the paper.'][n];
  $('takeRubbing').disabled=!lit
 }
 ['dayLamp','sideLamp','darkLamp'].forEach((id,i)=>$(id).onclick=()=>light(i));
 $('takeRubbing').onclick=()=>{if(menu==='bible'&&lit&&bkExhibit()&&questReady(1)){closePanel();questWin(1)}}
}
function archiveTalk(i){
 const v=roamers[i],pres=i===1;
 if(!v||!questReady(i+1)||nearVisitor(v)>3.5)return;
 v.pause=5;
 const asked=pres?'“Every name in the Catalogue vanishes from the yearbook. Did anyone follow you?”':
 archive.president==='open'?'“She gave you the names? Then tell me which matters more, a witness or a record.”':'“You kept her secret. Can you keep one more? My name is the last one in that book.”';
 const paths=pres?[
 ['Show her the rubbing','open','“Then take this list. Those students volunteered to be forgotten. Promise you’ll ask before printing their names.”'],
 ['Hide the rubbing and offer cover','keep','“Thank you. The students asked me to keep their names private. The dean knows why.”']
 ]:[
 ['Ask him to testify','open','“All right. If you open the catalogue, I’ll put my own name first.”'],
 ['Protect his identity','keep','“Take the index. There’s a way to save the stories without the names.”']
 ];
 panel('talk',v.name,'<small>Fictional campus mystery · Not real quotes</small><p>'+asked+'</p>'+paths.map(([label],j)=>'<button class="stamp" id="path'+j+'">'+label+'</button>').join(''));
 paths.forEach(([,choice,answer],j)=>$('path'+j).onclick=()=>{
  if(menu!=='talk'||!questReady(i+1))return;
  archive[pres?'president':'dean']=choice;saveStory();questWin(i+1);
  panel('talk',v.name,'<p>'+answer+'</p>'+trailCard(i+1)+journalGoal(questNext())+'<footer><button class="primary" id="talkBack">Continue</button></footer>');
  $('talkBack').onclick=closePanel
 })
}
function startEcho(){
 archive.echo=true;echoPos=0;saveStory();chooseScore(null);
 toast('A second set of hammers turns. Answer the first four notes backwards.',3900)
}
function echoStrike(n){
 if(archive.tower)return;
 if(n===questTune[3-echoPos])echoPos++;
 else {echoPos=n===questTune[3]?1:0;toast('The echo broke. Begin with the fourth note.',1550)}
 if(echoPos===4){archive.tower=true;saveStory();echoPos=0;toast('The west panel slides open. Press F to enter.',3200)}
}
function bookLock(){
 let pulls=[];
 const marks=['Sun','Moon','Star'];
 panel('shelves','The false binding','<p>Three spines move under your fingers. An engraving reads “First the day falls. Then the first star. Last, the crescent.”</p><div id="pulls" class="trailCard">Pull three books in order.</div>'+[1,0,2].map(i=>'<button id="pull'+i+'" style="height:108px;min-width:26%;font:18px Georgia;color:#ffe9b7;background:'+['#883823','#122956','#20564d'][i]+'">'+['☀','☾','✦'][i]+' '+marks[i]+'</button>').join(' ')+'<footer><button id="throughShelf" disabled>Enter passage</button></footer>');
 marks.forEach((name,i)=>$('pull'+i).onclick=()=>{
  if(menu!=='shelves'||pulls.length===3)return;
  if(i!==[0,2,1][pulls.length]){
   pulls=[];for(let j=0;j<3;j++)$('pull'+j).style.transform='';
   $('pulls').textContent='The books spring back. Start with the sun.';return
  }
  pulls.push(i);$('pull'+i).style.transform='translateY(11px)';
  $('pulls').textContent=pulls.map(j=>marks[j]).join(' · ');
  if(pulls.length===3){$('throughShelf').disabled=false;$('pulls').textContent='A bookcase rolls aside. Cold air rushes out.';cryptSound(0)}
 });
 $('throughShelf').onclick=()=>{if(pulls.length===3&&questReady(7)&&caseAtPlayer()===2)enterChamber(false)}
}

function enterChamber(tower){
 if(chamber)return;
 chamber={tower,x:0,d:1.3,heading,look,cam:cam.slice(),yaw,pitch,y:ground(player.x,player.z)};
 closePanel();keys={};player.s=0;heading=yaw=0;look=pitch=-.12;
 chamberStep(0);chamberHUD()
}
function exitChamber(){
 const r=chamber;if(!r)return;
 chamber=null;keys={};joystick=[0,0];player.s=0;
 heading=r.heading;look=r.look;cam=r.cam;yaw=r.yaw;pitch=r.pitch;
 $('useDoor').hidden=true;refresh()
}
function chamberStep(dt){
 const r=chamber;if(!r||menu)return;
 const f=clamp(pressed('KeyW')-pressed('KeyS')-joystick[1],-1,1),s=clamp(pressed('KeyD')-pressed('KeyA')+joystick[0],-1,1);
 heading+=dt*1.7*(pressed('ArrowRight')-pressed('ArrowLeft'));
 const pace=dt*3.45/Math.max(1,Math.hypot(f,s)),sn=Math.sin(heading),cs=Math.cos(heading);
 const d=clamp(r.d+pace*(f*cs-s*sn),.55,14.45);
 if(!(d<8.4&&Math.abs(r.x)>1.55))r.d=d;
 const wide=r.d<8.4?1.55:3.52;
 r.x=clamp(r.x+pace*(s*cs+f*sn),-wide,wide);
 if(Math.abs(r.x)<1.1&&r.d>12.65)r.d=12.65;
 cam=[player.x+r.x,r.y+1.61,player.z-r.d];yaw=heading;pitch=look
}
function chamberHUD(){
 const r=chamber,near=Math.hypot(r.x,13.4-r.d)<2.5;
 $('goal').hidden=false;$('goal').textContent=near?'F · Inspect the lectern':'Follow the lamps · W to move · X to leave';
 $('place').textContent=r.tower?'The ninth bell':'The missing stacks';
 $('tags').innerHTML='';$('chimes').hidden=$('scoreBox').hidden=$('leaveTower').hidden=$('venueBtn').hidden=true;
 $('hud').classList.remove('atBells','inTower');$('useDoor').hidden=false;
 $('useDoor').textContent=near?'F · Read the record':'F · Leave passage'
}
function chamberUse(){
 if(Math.hypot(chamber.x,13.4-chamber.d)>=2.5)return exitChamber();
 if(chamber.tower){exitChamber();questWin(5);return}
 const allies=(archive.president==='open'?1:0)+(archive.dean==='open'?1:0);
 panel('trail','The Midnight Catalogue','<p>The missing register is open to your year. '+(allies===2?'The president has supplied the names. The dean has signed as witness.':allies?'Only one witness agreed to speak. The other asked for silence.':'Both witnesses trusted you with a secret.')+'</p><button id="expose" class="stamp">'+(allies===2?'Publish the signed register':'Carry the register to the trustees')+'</button><button id="seal" class="stamp">'+(allies?'Publish only the stories':'Seal the catalogue forever')+'</button>');
 function finish(key){
  if(!chamber||!questReady(7))return;
  archive.ending=key;saveStory();exitChamber();questWin(7);endingCard()
 }
 $('expose').onclick=()=>finish(allies===2?'public':'witness');
 $('seal').onclick=()=>finish(allies?'anonymous':'quiet')
}
function drawChamber(){
 const r=chamber,y=r.y,oak=[.34,.19,.1],gold=[.98,.63,.21],lamp=[1.92,1.45,.76],black=[.09,.095,.14],rock=r.tower?[.47,.42,.35]:oak;
 const B=(x,d,h,w,l,k,c)=>cube(player.x+x,y+h,player.z-d,w,l,k,13,c,0);
 B(0,7.5,-.17,8,16,.17,rock);B(0,7.5,5,8,16,.32,black);
 B(0,0,0,4,.22,5,rock);B(0,15,0,8,.22,5,rock);
 B(0,7,.012,2.23,14,.02,r.tower?[.14,.18,.28]:[.44,.08,.1]);
 for(const s of [-1,1]){
  B(1.04*s,7,.04,.04,14,.01,gold);B(2*s,4,0,.2,8,5,rock);B(3*s,8,0,2,.19,5,rock);
  B(4*s,11.5,0,.24,7,5,rock);
  for(let i=0;i<7;i++){
   const d=1+i*2,x=(d<8?1.81:3.78)*s;
   B(x,d,0,.17,.26,5,black);B(x-.16*s,d,1.8,.19,.28,.48,lamp);
   for(const h of [1.72,2.28])B(x-.16*s,d,h,.29,.37,.09,gold);
   if(!r.tower)for(let j=0;j<5;j++){
    B(x,d+.95,j*.66+.16,.23,1.78,.06,black);
    for(let k=0;k<6;k++)B(x,d+.25+k*.29,.22+j*.66,.1,.25,.42+k%3*.048,[[.31,.11,.09],[.13,.28,.19],[.16,.21,.32]][(j+k+i)%3])
   }
  }
 }
 for(let i=0;i<7;i++)B(0,1+i*2,4.5,i<4?4:8,.31,.5,oak);
 if(r.tower){
  B(0,13.5,3.8,.11,.11,1.2,black);
  for(let j=0;j<8;j++){const w=1.85-.68*Math.sin(j/5);B(0,13.5,2.56+j*.16,w,w,.16,j%3?gold:oak)}
  B(0,13.5,2.23,.23,.25,.34,gold)
 }else for(let j=0;j<20;j++){
  const a=2*PI*j/20;B(1.45*Math.cos(a),14.78,2.46+1.45*Math.sin(a),.23,.07,.23,lamp)
 }
 B(0,13.4,0,1.55,1,.97,black);B(0,13.4,.97,1.72,1.14,.1,gold);
 for(const s of [-1,1])B(s*.29,13.3,1.08,.54,.7,.09,lamp)
}
const endings={
 public:['The open record','At breakfast, every printer in Bass spits out the missing pages. The dean reads the names aloud. By noon, the blank portraits in Sterling have faces again.'],
 quiet:['The last custodian','You lock the book. The dean’s portrait fades, but a fresh brass key appears in your pocket. At midnight, someone knocks on your door.'],
 anonymous:['The nameless edition','You copy the stories and leave the names behind. A new shelf appears beside the nave. Every spine bears the same author, Anonymous.'],
 witness:['The ninth witness','You take the book to the trustees alone. They read your name from the last page. It was already there, dated tomorrow.']
};
function endingCard(){
 const [title,body]=endings[archive.ending];
 panel('trail',title,'<small>THE MIDNIGHT CATALOGUE · ENDING '+(Object.keys(endings).indexOf(archive.ending)+1)+' OF 4</small><p>'+body+'</p><footer><button id="endExit">Back to campus</button><button id="endJournal" class="primary">Journal & rewards</button></footer>');
 $('endExit').onclick=closePanel;$('endJournal').onclick=questBoard
}

let below=false;
const vaultState={unlocked:false,slide:0,stage:0,t:0,origin:null,mesh:null};
const vaultPoint=(u,d,y)=>point(tomb.at(u+4.85,d),tomb.y-8.4+y);
function vaultLocal(x,z){
 const a=x-tomb.x,b=z-tomb.z;
 return [a*tomb.ux+b*tomb.uz-4.85,a*tomb.uz-b*tomb.ux]
}
function vaultGround(x,z){
 const d=vaultLocal(x,z)[1];
 return tomb.y-.175*clamp(Math.floor((d-24)/.34),0,48)
}
function vaultPass(x,z){
 const [u,d]=vaultLocal(x,z),a=Math.abs(u);
 if(maze&&questReady(0)&&maze.bars.some(b=>Math.abs(d-b.d)<.65&&Math.abs(u-b.x)>1.23))return 8;
 if(d<22.17||d>77.45||a>13.49||d<40.72&&a>1.62)return 8;
 if(Math.abs(a-7)<1.06&&Math.abs(d-44-8*Math.round((d-44)/8))<1.02)return 8;
 if(d>68.2&&d<72.43&&a<2.89)return 8;
 if(d>75.49&&a<5.01)return 8;
 return 0
}
function vaultAction(){
 if(!tomb||player.rooftop||mode!==0||driving)return '';
 const [u,d]=vaultLocal(player.x,player.z);
 if(basementSkullNear())return 'Steal the ivory skull';
 if(below)return d<24.61?'Return to the Tomb':'';
 if(Math.abs(u)>1.67||d<18.05||d>21.08)return '';
 if(questActive&&!vaultState.unlocked)return Math.abs(u)<.94&&d>19.25?'Inspect':'';
 return vaultState.unlocked?'Descend into the archive':'Press the copper seal'
}
function useVault(){
 if(!vaultAction())return;
 if(basementSkullNear()){cryptSound(0);questWin(0);return}
 const v=vaultState;
 if(!below&&!v.unlocked){
  v.unlocked=true;cryptSound(0);toast(questActive?'You hear a click.':'Mechanism released · Press F again to descend',2400);return
 }
 resetVigil();cryptSound(0);below=!below;
 v.stage=0;v.t=0;maze=null;
 [player.x,player.z]=tomb.at(4.85,below?23.14:19.61);
 player.a=heading=Math.atan2(tomb.uz,tomb.ux)+(below?0:PI);
 player.s=player.v=player.h=0;look=below?-.31:0;keys={};armLength=Infinity;
 toast(below?'Lower Archive':'The Tomb · High Street upstairs hall',2100)
}
function vaultTick(dt){
 const v=vaultState;
 if(!tomb){below=false;return}
 if(v.unlocked)v.slide=Math.min(1,v.slide+dt*1.28);
 if(!below)return;
 const [u,d]=vaultLocal(player.x,player.z);
 
 mazeTick(u,d,dt);v.t+=dt;
 if(!v.stage&&d>41){v.stage=1;v.t=0;cryptSound(4);murmur('knock',-2,47)}
 if(v.stage===1&&d>55){v.stage=2;v.t=0;cryptSound(2);murmur('breath',u+4,d+.6)}
 if(v.stage===2&&v.t>2.45){v.stage=3;v.t=0;cryptSound(3)}
 if(v.stage===3&&v.t>1.06){v.stage=4;v.t=0}
 if(v.stage===4&&d<45){v.stage=5;v.t=0;murmur('step',u+4.85,d+2)}
}
function drawSecret(){
 if(!tomb||below||!cryptRoom())return;
 const v=vaultState,a=Math.atan2(tomb.uz,tomb.ux);
 const block=(x,d,y,w,l,h,c,t=13)=>{
  const [X,Z]=tomb.at(4.85+x,d);cube(X,tomb.y+y,Z,w,l,h,t,c,a)
 };
 const shift=2.24*smoothGrade(v.slide),gold=[.85,.51,.15];
 block(0,21.075,0,2.18,.022,3.18,[.004,.003,.006]);
 block(shift,20.996,0,2.17,.123,3.18,[.511,.461,.451],15);
 for(let s of [-1,1]){
  block(1.13*s,20.944,0,.106,.147,3.28,ash);
  for(let j=0;j<5;j++)block(.36*s,21.052,.43+j*.27,.074,.032,.116,[1.56,.74,.28])
 }
 block(0,20.926,3.18,2.41,.138,.14,ash);
 const p=(i,r)=>vaultPoint(shift+r*Math.cos(i*PI/12),20.908,9.88+r*Math.sin(i*PI/12));
 for(let i=0;i<24;i++)quad(p(i,.201),p(i+1,.201),p(i+1,.253),p(i,.253),13,gold);
 crossedBones((x,y,z)=>vaultPoint(shift+x*.21,20.891-z*.21,9.88+y*.21));
 block(shift,20.844,1.44,.086,.064,.086,v.unlocked?gold:[1.56,.6,.126])
}
function buildArchive(){
 const P=vaultPoint,a=Math.atan2(tomb.uz,tomb.ux);
 const stone=[.47,.442,.47],black=[.091,.071,.104],brass=[.756,.546,.26],ruby=[.39,.045,.067],flame=[2.7,1.27,.35];
 const B=(u,d,h,w,l,v,c,t=13)=>{
  const [x,y,z]=P(u,d,h);cube(x,y,z,w,l,v,t,c,a)
 };
 const floor=(x,z,w,l,h,c,t=13)=>quad(P(x,z,h),P(x+w,z,h),P(x+w,z+l,h),P(x,z+l,h),t,c,w/3,l/3);
 const wall=(x,z,X,Z,h,H,c)=>quad(P(x,z,h),P(X,Z,h),P(X,Z,H),P(x,z,H),15,c,Math.hypot(X-x,Z-z)/4,(H-h)/4);
 function light(x,d,h){
  B(x,d,h,.38,.38,.13,brass);B(x,d,h+.13,.21,.21,.51,flame);
  B(x,d,h+.64,.36,.36,.091,black)
 }
 // Two-metre landing, 48 treads descending into a nave.
 floor(-2,22,4,2,8.4,stone);wall(-2,22,2,22,8.4,13,stone);
 B(0,22.02,8.4,2.06,.1,3.2,[.29,.19,.136],19);
 for(let i=0;i<48;i++){
  const h=8.4-.175*i,d=24+.34*i;
  floor(-2,d,4,.34,h,i%2?stone:ash);
  floor(-1.25,d,2.5,.34,h+.006,ruby);
  wall(-2,d+.34,2,d+.34,h-.18,h,stone)
 }
 floor(-2,40.32,4,.18,0,stone);
 for(let s of [-1,1]){
  wall(2*s,22,2*s,40.5,-.3,13,stone);
  for(let k=0;k<6;k++)light(s*1.81,23.98+k*2.72,9.69-1.4*k);
  wall(s*14,40.5,s*14,78,-.32,13,stone);
  wall(s*2,40.5,s*14,40.5,-.32,13,stone);
  for(let j=0;j<9;j++){
   const d=42.94+j*4.05;
   B(s*13.84,d,.1,.21,3.77,7.05,[.69,.56,.49],9);
   for(let y of [.23,3.62,7.08])B(s*13.59,d,y,.62,3.94,.22,brass);
   B(s*13.54,d+1.91,0,.66,.21,8.32,black);
   light(s*13.42,d,3.84)
  }
 }
 floor(-2,22,4,18.5,13,black);floor(-14,40.5,28,37.5,13,black);
 wall(-2,40.5,2,40.5,5.6,13,stone);
 wall(-14,78,14,78,0,13,stone);
 for(let i=-7;i<7;i++)for(let j=0;j<19;j++)floor(i*2,40.49+2*j,2,2,0,(i+j)%2?black:[.227,.207,.242]);
 floor(-2,40.5,4,29,.015,ruby);
 for(let s of [-1,1])floor(s*1.91,40.5,.046,29,.023,brass);
 for(let d=44;d<=76;d+=8){
  for(let s of [-1,1]){
   B(s*7,d,0,1.28,1.28,8,stone,15);
   for(let y of [.1,.52,6.93,7.59])B(s*7,d,y,1.65,1.65,.33,y===.52?brass:black);
   light(s*6.21,d,1.69);
   B(s*7,d,7.94,1.42,1.42,5.06,black)
  }
  for(let j=0;j<28;j++){
   const p=(i,r,z)=>P(r*Math.cos(i*PI/28),d+z,7.55+.69*r*Math.sin(i*PI/28));
   quad(p(j,6.54,-.43),p(j+1,6.54,-.43),p(j+1,6.54,.43),p(j,6.54,.43),13,black);
   for(let s of [-.43,.43])quad(p(j,6.54,s),p(j+1,6.54,s),p(j+1,7.42,s),p(j,7.42,s),13,j%3?stone:ash)
  }
  if(d!==76){
   B(0,d,7.28,.076,.076,5.74,brass);
   for(let j=0;j<12;j++){
    const p=(i,y)=>P(1.55*Math.cos(i*PI/6),d+1.55*Math.sin(i*PI/6),y);
    quad(p(j,7.22),p(j+1,7.22),p(j+1,7.47),p(j,7.47),13,brass);
    if(j%2===0)light(1.55*Math.cos(j*PI/6),d+1.55*Math.sin(j*PI/6),7.47)
   }
  }
 }
 // Great circular astronomical dial behind a sealed stone sarcophagus.
 for(let j=0;j<72;j++){
  const p=(i,r,z)=>P(r*Math.cos(i*PI/36),z,6+r*Math.sin(i*PI/36));
  quad(p(j,5.52,77.28),p(j+1,5.52,77.28),p(0,0,77.28),p(0,0,77.28),13,black);
  for(let r of [3.83,4.91,5.32])quad(p(j,r,77.12),p(j+1,r,77.12),p(j+1,r+.114,77.12),p(j,r+.114,77.12),13,brass);
  const R=j%6?4.64:4.14;
  quad(p(j,R,77),p(j+.27,R,77),p(j+.27,4.92,77),p(j,4.92,77),13,j%6?brass:flame)
 }
 crossedBones((x,y,z)=>P(3.64*x,76.84-z,5.96+y*3.64));
 for(let i=0;i<3;i++)B(0,70.32,.23*i,5.21-i*.57,3.86-.57*i,.23,ash);
 B(0,70.32,.69,3.1,1.77,1.08,black);B(0,70.32,1.77,3.28,1.94,.18,brass);
 // Brass-rimmed plinth on the front step of the sarcophagus.
 B(0,68.99,.46,1.04,.73,.71,black);
 B(0,68.99,1.17,1.13,.79,.09,brass);
 for(let s of [-1,1]){light(s*2.19,69.11,.23);light(s*2.19,71.5,.23)}
}
function drawVault(){
 const v=vaultState;if(!below||!tomb)return;
 if(v.origin!==tomb){
  if(v.mesh)discard(v.mesh);
  const old=batch;batch=[];buildArchive();v.mesh=mesh(batch);batch=old;v.origin=tomb
 }
 draw(v.mesh);drawn+=v.mesh.n;drawMaze();
 if(!questDone(0))relic((u,h,z)=>vaultPoint(u*.82,68.99-z*.82,1.68+h*.82),.035,true);
 const [x,d]=vaultLocal(player.x,player.z),active=!menu;
 const t=active?v.t:0,rush=active&&v.stage===3;
 const toward=rush?smoothGrade(t/.65)*(1-smoothGrade((t-.72)/.33)):0;
 const rising=active&&v.stage===2?smoothGrade(t/2.45):0;
 const height=6.05+(1.71+8.4+vaultGround(player.x,player.z)-tomb.y-6.05)*toward;
 const depth=76.37-3*rising+(d+1.04-76.37)*toward;
 const size=4.27+.36*rising-3.36*toward;
 const angle=active?Math.atan2(x,Math.max(.8,76-d))*(1-toward):0;
 relic((u,h,z)=>vaultPoint(x*toward+size*(u*Math.cos(angle)+z*Math.sin(angle)),depth-size*(z*Math.cos(angle)-u*Math.sin(angle)),height+h*size),.08+.29*Math.max(toward,rising),active&&v.stage>=2);
 if(active&&v.stage===3)for(let j=0;j<9;j++){
  const k=(j+1)/10;
  crossedBones((u,h,z)=>vaultPoint(x*toward*k+u*1.39+Math.sin(j+t*9),76+(depth-76)*k-z,6+(height-6)*k+h*1.39))
 }
}
