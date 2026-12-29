const fieldNotes=[
 ['The stolen skull','Enter Skull and Bones. Search for the ivory skull and take it.','Slow down near the carvings. Watch for an Inspect prompt.','A copper mark in the Tomb opens the way. Use F twice when it clicks.'],
 ['Movable type','Find the Gutenberg Bible at Beinecke. Read the note beside it.','Look for the exhibit above the lobby.','Either staircase leads to the display. Open it and select the folded note.'],
 ['The trustees','Find President McInnis and ask her a question.','She has favorite places around the old part of campus. Open her map pin.',''],
 ['Budget cuts','Find Dean Lewis and get his advice.','He likes to be seen around campus, and seldom where the president is. Open his map pin.',''],
 ['A very good witness','Find Handsome Dan and pet him to get his gift.','The little bulldog is waiting outside a big library.','He paces by the Women’s Table, in front of Sterling. Walk right up to Dan and use F while facing him.'],
 ['First Light','Climb Harkness and play the melody from the folded note.','Open the note from chapter 2 in your journal.','Select Movable type below, then copy the eight numbers onto the bells.'],
 ['The sleeping giant','Track down the T. rex and win the fight.','Look for a collection of fossils on Science Hill.','Look along Whitney Avenue for a natural history collection. Dodge its attacks and hit back until it falls.'],
 ['The missing volume','Browse Sterling’s shelves for The Midnight Catalogue.','Look in the nave for a book bound with a moon.','Try the shelving to your left as you walk toward the desk. Select the crescent.']
];
fieldNotes[0][2]='Inspect the copper mark twice. Downstairs, follow the paired lanterns. Look back to freeze the Keeper.';
fieldNotes[0][3]='Move through the gold openings and take the skull at the altar with F. The Keeper cannot climb the stairs.';
fieldNotes[0][1]='Enter Skull and Bones. Find the way down, get past the Keeper and take the ivory skull.';
fieldNotes[1][1]='Find the Gutenberg Bible, reveal the writing in its blank margin and print the missing word.';
fieldNotes[2][1]='Find President McInnis, win her trust and hear what she knows.';
fieldNotes[3][1]='Find Dean Lewis, get through his paperwork and spot the false loan.';
fieldNotes[4][1]='Find Handsome Dan and follow his nose to the gift he buried.';
fieldNotes[6][1]='Track down the T. rex, put its skeleton back together and win the fight.';
fieldNotes[7][1]='Find The Midnight Catalogue on Sterling’s shelves and prove whose book it is.';
fieldNotes[1][3]='Go upstairs. Examine the margin, shine the lamp across it and copy the writing.';
fieldNotes[5][1]='Play First Light, answer the echo and complete the register in the hidden chamber.';
fieldNotes[5][3]='At the top play '+questScore+'. Then answer with the first four in reverse. Press F and walk to the lectern.';
fieldNotes[7][3]='At the second left shelf pull the crescent, then Sun, Star, Moon. Enter the passage and follow the lamps.';
trailClues[1][0]='Indentations in the margin';
// The president and the dean move around, so the clues name the place each of them is at.
function leaderClues(){
 const [,a,b]=roamers;if(!a||!campusActive)return;
 const at=v=>leaderHaunt(v)[1];
 fieldNotes[2][3]='Look '+at(a)+'. Get within three meters and choose a reply.';
 fieldNotes[3][3]='Look '+at(b)+'. Get close on foot, then respond to his advice.';
 trailClues[1][1]='“The president waits '+at(a)+'. When the bells fall silent, send the first four back in reverse.”';
 trailClues[2][1]='“You will find the dean '+at(b)+'.”'
}
trailClues[5]=['Under the ninth bell','“Once I shook the earth. Now I guard a hall of ancient bones.”'];
trailClues[6][1]='“Seek the moon on the second left shelf in Sterling. Daylight falls, the first star appears, the crescent follows.”';
const cipherLetters='LGOUBDL';
let goldScarf=false;
try{goldScarf=questBits===questFull&&localStorage.eliGold==='1'}catch{}
function journalGoal(i){
 const n=fieldNotes[i];
 return '<div class="chapter"><small>CHAPTER 0'+(i+1)+' / 08</small><h3>'+n[0]+'</h3><p>'+n[1]+'</p>'+(i===questNext()?caseList(i):'')+'</div>'
}
function trailHUD(){
 if(!questActive)return;
 const i=questNext(),el=$('questBtn');if(i>=8)return;
 const v=i>=2&&i<=4?roamers[[1,2,0][i-2]]:null;
 const dest=v?[v.x,v.z]:i===0?tomb?.at(0,-3.72):i===1?hewittXY(13.85,0):i===5?bellDoor(9.3):i===7?naveXY(-2.24,-3):null;
 const inside=below||cryptRoom()||bkUp||peal.inside||smlHere()>=0||beineckePass(player.x,player.z)>0;
 let detail='J · Clues & hints';
 if(i===0&&below&&maze)detail=!archive.rings&&maze.age<6?'Count the lamps over each arch':maze.age>6&&Math.hypot(maze.u-vaultLocal(player.x,player.z)[0],maze.d-vaultLocal(player.x,player.z)[1])<5?'Look back to freeze the Keeper':'Follow the gold openings';
 else if(dest&&!inside){
  const d=dist(dest,[player.x,player.z]);
  detail=d<4?'On foot · F to interact':bearingLabel(...dest)+' '+Math.ceil(d)+' m · J for hints'
 }else if(i===0&&cryptRoom())detail=vaultAction()?'F · '+vaultAction():'Explore slowly · J for hints';
 else if(i===5&&peal.inside)detail=bellsAtTop()?questMusic():'Hold W to climb';
 else if(i===6)detail='Follow the fossil clue · J';
 el.innerHTML='<small>'+detail+'</small>'+caseTask()[0]
}
function bearingLabel(x,z){
 const k=Math.round((Math.atan2(x-player.x,player.z-z)-heading)*4/PI);
 return '↑↗→↘↓↙←↖'[(k%8+8)%8]
}
function cipherGame(){
 let order=[];
 function draw(){
  const word=order.map(i=>cipherLetters[i]).join('');
  if(word==='BULLDOG'){
   goldScarf=true;try{localStorage.eliGold='1'}catch{}
   questBoard();return
  }
  panel('quests','The last lock','<p>Seven clues, seven letters. Spell the breed of Yale’s mascot to earn a gold bandana.</p><div class="wordRow">'+(word+'_______'.slice(word.length)).split('').join(' ')+'</div><div class="tiles">'+Array.from(cipherLetters,(a,i)=>'<button id="tile'+i+'" '+(order.includes(i)?'disabled':'')+'>'+a+'</button>').join('')+'</div><p>'+(word.length===7?'Still locked. Undo a letter or try again.':'Tap letters in order.')+'</p><footer><button id="undoTile">Undo</button><button id="clearTiles">Clear</button><button id="returnBook">Journal</button></footer>');
  for(let i=0;i<7;i++)$('tile'+i).onclick=()=>{if(!order.includes(i))order.push(i);draw()};
  $('undoTile').onclick=()=>{order.pop();draw()};$('clearTiles').onclick=()=>{order=[];draw()};$('returnBook').onclick=questBoard
 }
 draw()
}
function questBoard(){
 if(surviving()||sessionKind==='multi')return modeMenu();
 const n=questCount(),i=questNext(),done=i===8;
 const go=['Find Skull and Bones','Find Beinecke','Show McInnis on map','Show Lewis on map','Show Dan on map','Find Harkness','Search campus','Find Sterling'];
 panel('quests',done?'Campus legend':'The Midnight Catalogue',`
 <div class="qtrack"><b style="width:${100*n/8}%"></b></div>
 <small>${n}/8 complete · ${questSaved?'Saved on this device':'Session only'}</small>
 ${done?'<p>You solved all eight chapters. Play as Handsome Dan or return to the catalogue for one last puzzle.</p><button class="primary wide" id="playDan">'+(danSelected?'Switch back to student':'Play as Handsome Dan')+' · P</button>'+(goldScarf?'<p>★ Gold bandana earned · Equipped on your student</p>':'<button class="stamp" id="cipher">Open the last lock · Gold bandana</button>'):
 (i===0?'<p>One book has vanished from Sterling. Follow eight clues to recover it and unlock Handsome Dan as a playable character.</p>':'')+journalGoal(i)+
 (questActive?'<button class="primary wide" id="quest'+i+'">'+go[i]+'</button>':'')+
 '<button class="wide '+(questActive?'':'primary')+'" id="toggleQuest">'+(questActive?'Pause challenge':n?'Resume challenge':'Start challenge')+'</button>'+
 '<p>Use F or tap the action prompt on foot. J opens this journal. Flying and teleporting are off during the hunt.</p>'+
 (i?trailCard(i-1):'')+'<details><summary>Need a hint?</summary><p>'+caseHints(i)[0]+'</p><details><summary>One more hint</summary><p>'+caseHints(i)[1]+'</p></details></details>'}
 ${n?'<button class="wide" id="caseFile">Evidence · '+Math.min(n,7)+' of 7</button><h3>Collected clues</h3>':''}
 ${questStops.map(([name],j)=>j<i&&j<7?'<button class="stamp earned" id="quest'+j+'"><b>'+ (j+1)+' · '+fieldNotes[j][0]+'</b><small>Read clue · '+cipherLetters[j]+'</small></button>':'').join('')}
 <footer><button id="questReset">Start over</button><button id="questBack">Back to campus</button></footer>`);
 if(!done){
  $('toggleQuest').onclick=toggleChallenge;
  if(questActive)$('quest'+i).onclick=()=>i===6?closePanel():questTravel(i)
 }else{
  if(endings[archive.ending]){
   $('content').insertAdjacentHTML('beforeend','<button class="stamp" id="rereadEnd">Revisit ending · '+endings[archive.ending][0]+'</button>');
   $('rereadEnd').onclick=endingCard
  }
  $('playDan').onclick=()=>{closePanel();danToggle()};
  if(!goldScarf)$('cipher').onclick=cipherGame
 }
 for(let j=0;j<Math.min(i,7);j++)$('quest'+j).onclick=()=>rereadClue(j);
 if(n)$('caseFile').onclick=()=>caseFile();
 $('questBack').onclick=closePanel;
 $('questReset').onclick=()=>{
  panel('quests','Reset challenges?','<p>Clear these eight chapters and their rewards? Your other modes stay saved.</p><footer><button id="cancelReset">Cancel</button><button id="doReset">Clear progress</button></footer>');
  $('cancelReset').onclick=questBoard;
  $('doReset').onclick=()=>{archive={};maze=stroll=strollRest=danBall=null;vaultState.unlocked=false;vaultState.slide=0;echoPos=0;saveStory();goldScarf=danSelected=questActive=false;try{localStorage.eliGold='0'}catch{}questBits=questNotes=0;questSave();questBoard()}
 }
}
