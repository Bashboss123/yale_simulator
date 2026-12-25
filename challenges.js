// Preserve each original bit position, including credit earned before the trail was ordered.
const questTune=[1,3,5,8,7,5,2,1],questScore=questTune.join(' ');
const questStops=[
 ['Steal a skull from Skull and Bones','Ivory skull collected'],
 ['Read the Gutenberg Bible clue','Clue discovered'],
 ['Talk to President Penelope Harkwright','Met President Harkwright'],
 ['Talk to Dean Barnaby Quill','Met Dean Quill'],
 ['Get a gift from Handsome Dan','Dan’s blue bandana • Now wearing'],
 ['Play a song at Harkness','First Light • Performed on the carillon'],
 ['Defeat the T. rex','Tyrannosaurus rex • Defeated'],
 ['Find the special book in Sterling Memorial Library','The Midnight Catalogue • Found']
];
const questTotal=questStops.length,questFull=(1<<questTotal)-1;
let questBits=0,questNotes=0,questSaved=true,questActive=false;
try{questBits=Number(localStorage.yaleSixV1)&questFull;questActive=questBits!==questFull&&localStorage.eliRun==="on"}catch{questSaved=false}
function questDone(i){return !!(questBits&(1<<i))}
function questCount(){return questStops.filter((_,i)=>questDone(i)).length}
const trailClues=[
 ['Etched in the ivory','“I traded my bones for paper and ink. Find the Bible that made a thousand pages alike.”'],
 ['A folded note','“Save this tune for later. First, find the one who answers to the trustees.”'],
 ['Harkwright’s parting words','“The dean says he can save you money. Go and find him, but keep a hand on your wallet.”'],
 ['Quill’s parting words','“The handsomest fellow on campus gets his books for free. He mostly chews them.”'],
 ['Stitched into the bandana','“Eight bells, low to high. Play the tune you found between the pages.”'],
 ['An inscription on the bell frame','“Once I shook the earth. Now I guard a hall of ancient bones.”'],
 ['On the exhibit label','“My story ends in stone. Yours ends in a library where a moon is bound in leather.”']
];
function questNext(){
 const next=questStops.findIndex((_,i)=>!questDone(i));
 return next<0?questTotal:next
}
function questReady(i){return questActive&&i>=0&&i<questTotal&&questNext()===i}
function trailCard(i){
 const [source,line]=trailClues[i];
 return `<div class="trailCard"><b>${source} · Letter ${cipherLetters[i]}</b><p>${line}</p>${i===1?'<strong>First Light · '+questScore+'</strong>':''}</div>`
}
function rereadClue(i){
 if(!questDone(i)||i>=questNext()||!trailClues[i])return;
 panel('quests','Collected clue',trailCard(i)+'<footer><button id="clueReturn">Back to challenges</button></footer>');
 $('clueReturn').onclick=questBoard
}
function questBadge(){
 $('questBtn').textContent=questBits===questFull?'✓ Challenges 8/8':(questActive?'Challenge  ':'Challenges  ')+questCount()+'/8';
 modes[2].disabled=questActive||surviving(); modes[2].title=questActive?'Flying is disabled during challenges':'';
 $('questBtn').hidden=!campusActive
}
function questSave(){
 try{localStorage.yaleSixV1=String(questBits);localStorage.eliRun=questActive?'on':'off';questSaved=true}catch{questSaved=false}
 questBadge()
}
function questWin(i){
 if(!questReady(i))return false;
 questNotes=0;questBits|=1<<i;if(questBits===questFull)questActive=false;questSave();
 toast(questBits===questFull?'8/8 · Handsome Dan unlocked! Press P or open Challenges to play.':questCount()+'/8 · '+questStops[i][1],4100);
 if(!menu&&questNext()<questTotal){
  const next=questNext();
  panel('trail','Step '+(i+1)+' complete','<p>'+questStops[i][1]+'</p>'+trailCard(next-1)+journalGoal(next)+'<footer><button id="nextTrail">Challenges</button><button class="primary" id="continueTrail">Continue</button></footer>');
  $('nextTrail').onclick=questBoard;$('continueTrail').onclick=closePanel
 }
 return true
}
// Every way of jumping around the map asks here first. A challenge is won on
// foot, by bike, by car or by shuttle.
let questHold=null,hopped=false;
function noTeleport(stay=false){
 if(!questActive){hopped=true;return false}
 if(!stay)closePanel();
 toast('No teleporting during a challenge · Walk, ride or drive',3200);return true
}
function questTravel(i){
 if(!questReady(i))return;
 if(i>=2&&i<=4)return map(false,[1,2,0][i-2]);
 closePanel();toast('Follow the arrow and distance at the top of the screen',3600)
}
function toggleChallenge(){
 // Pausing to teleport doesn't help: you resume from where you paused.
 if(questActive){questHold={x:player.x,z:player.z,a:player.a};hopped=false}
 else if(questHold&&hopped){
  choose(0);resetMotion();[player.x,player.z]=clearPoint(questHold.x,questHold.z);heading=player.a=questHold.a;refresh()
 }
 questActive=!questActive;sessionKind=questActive?'challenge':'explore';questNotes=0;
 if(questActive&&mode===2)choose(0);
 questSave();closePanel();
 toast(questActive?'Challenge started · No flying or teleporting':'Free roam · Progress saved')
}
$('questBtn').onclick=questBoard;
function basementSkullNear(){
 if(!questReady(0)||!below||!tomb)return false;
 const [u,d]=vaultLocal(player.x,player.z);
 return d<68.3&&Math.hypot(u,68.99-d)<3.15
}
function questTalk(i){
 const v=roamers[i];v.pause=4;
 const president=i===1;
 panel('talk',v.name,'<small>Made-up character · Just for laughs</small><p>'+ (president?'“Quick, stand in front of me. The trustees want to have another meeting.”':'“I’ve found a way for students to save money on books.”')+'</p><button class="stamp" id="askQuest">'+(president?'Have you tried hiding in the library?':'Really? What is it?')+'</button>');
 $('askQuest').onclick=()=>{
  const earned=questWin(i+1);
  panel('talk',v.name,'<small>Made-up character · Conversation · '+questCount()+'/8</small><p>'+(president?'“I did. They held the meeting there and whispered. It took twice as long.”':'“Only buy the first half. If it’s a mystery, you’ll save even more by guessing.”')+'</p>'+(earned?trailCard(i+1)+journalGoal(questNext()):'')+'<footer><button id="talkBack">Continue</button></footer>');
  $('talkBack').onclick=closePanel
 }
}
function questNote(n){
 if(!questReady(5)||!peal.inside||!bellsAtTop())return;
 questNotes=n+1===questTune[questNotes]?questNotes+1:n===0?1:0;
 if(questNotes===questTune.length){questNotes=0;questWin(5)}
}
function questMusic(){
 if(!questActive)return 'Free play · 1–8 to ring · S down';
 if(questDone(5))return '✓ First Light · Free play · S down';
 return questReady(5)?'First Light · '+questNotes+'/8 correct · 1–8 to play':'Carillon · 1–8 to play · S down'
}
