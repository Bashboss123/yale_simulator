// Small carillon arrangements. Prefixes move a pitch by an octave while
// keeping the same numbered key. Spaces mark the musical phrases.
const towerSongs=[
 ['Yale','Boola Boola','58 77 65 65 45 8 66 5 65 8 7676 5 5 65 45 8 65 3'],
 ['Yale','Bright College Years','-5135 5358 8+2+3+4+2 8765 +3+387 676 855 6765 3'],
 ['Yale','First Light',questTune.join('')],
 ['Classical','Ode to Joy','3345 5432 1123 322 3345 5432 1123 211'],
 ['Classical','Pachelbel’s Canon','32-7-6 -5-4-3-2 32-7-6 -5-4-3-2'],
 ['Classical','Mozart · Twinkle Variations','1155 665 4433 221 5544 332 5544 332 1155 665 4433 221'],
 ['Classical','Brahms’ Lullaby','335 335 3587 665 234 224 2465 433'],
 ['Pop','Seven Nation Army','3353 21-7 3353 2121-7'],
 ['Pop','Take On Me','66422 55577 8+2888 54666 5565'],
 ['Pop','Baby Shark','124 444444 124 444444 124 444444 443']
].map(([section,title,score])=>{
 const notes=score.match(/[+-]?[1-8]/g).map(token=>({key:Number(token.slice(-1)),shift:token[0]==='+'?12:token[0]==='-'?-12:0}));
 return {section,title,notes}
});
let bellLesson=null;
function chooseScore(song){
 bellLesson=song?{song,pos:0,miss:false}:null;
 questNotes=0;
 paintScore()
}
function openSongbook(){
 if(!peal.inside||!bellsAtTop())return;
 let list='<p>Pick a melody, then type the gold numbers or tap the bells. Play at your own pace. The bells change octave for you.</p>';
 towerSongs.forEach(({section,title,notes},i)=>{
  if(section!==towerSongs[i-1]?.section)list+='<h3>'+section+'</h3>';
  list+='<button id="tune'+i+'" class="tunePick">'+title+'<small>'+(i===2?'Challenge · ':'')+notes.length+' notes</small></button>'
 });
 panel('songbook','Harkness Songbook','<button id="freeBells" class="wide">Free play</button>'+list);
 $('freeBells').onclick=()=>{chooseScore(null);closePanel()};
 towerSongs.forEach((song,i)=>$('tune'+i).onclick=()=>{chooseScore(song);closePanel()})
}
function paintScore(){
 const p=bellLesson;
 $('bellGuide').hidden=$('retryTune').hidden=!p;
 const next=p?.song.notes[p.pos];
 [...$('chimes').children].forEach((el,i)=>el.classList.toggle('expected',next?.key===i+1));
 if(!p)return;
 const {song,pos,miss}=p;
 $('scoreName').textContent=song.title;
 $('scoreCount').textContent=next?(miss?'Try '+next.key+' again · ':'')+pos+' / '+song.notes.length:'Complete ✓';
 $('retryTune').textContent=next?'Restart · R':'Replay · R';
 $('scoreLine').innerHTML=song.notes.map(({key},i)=>'<span class="'+(i<pos?'played':i===pos?'current':'')+'">'+key+'</span>').join('')
}
function guidedStrike(key){
 const p=bellLesson,n=p?.song.notes[p.pos];
 if(!n)return 0;
 p.miss=n.key!==key;
 if(!p.miss)p.pos++;
 paintScore();
 return p.miss?0:n.shift
}
$('songsBtn').onclick=openSongbook;
$('retryTune').onclick=()=>{if(bellLesson)chooseScore(bellLesson.song)};
