// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
const html=fs.readFileSync('Yale-Vista.html','utf8');
const cards=section=>Array.from(section.matchAll(/<button id="(.*?)"/g),m=>m[1]);
assert.deepStrictEqual(cards(html.split('id="homeGrid">')[1].split('</div>')[0]),['play','challengePlay','survivePlay','multiPlay','gamesOpen']);
assert.deepStrictEqual(cards(html.split('<section id="gamesPage"')[1].split('</section>')[0]),['gamesBack','circuitPlay','rivalryPlay','ballPlay','runPlay']);
vm.runInNewContext(s+`
initGL=()=>{};start();assert(parts.length);
$('gamesOpen').onclick();assert($('homeGrid').hidden&&!$('gamesPage').hidden&&!started);
onkeydown({code:'Escape'});assert(!$('homeGrid').hidden&&$('gamesPage').hidden);
$('gamesOpen').onclick();$('gamesBack').onclick();assert(!$('homeGrid').hidden);
$('gamesOpen').onclick();$('rivalryPlay').onclick();assert(started&&menu==='rivalry');titleScreen();
assert(!$('gamesPage').hidden);$('gamesBack').onclick();
questBits=3;questActive=true;$('play').onclick();assert(!questActive&&started&&questBits===3);
choose(2);assert.equal(mode,2);titleScreen();$('challengePlay').onclick();
assert(menu==='quests'&&questActive&&mode===0&&questReady(2));closePanel();choose(2);assert(!mode);titleScreen();
marks[0]=2;$('survivePlay').onclick();$('major0').onclick();assert(surviving()&&termSave.cash===100&&termGPA()==='4.00');closePanel();choose(2);assert.equal(mode,0);
for(let n=0;n<8;n++){
 const t=termSave;
 if(t.food<30){termPanel();$('snack').onclick()}
 if(t.energy<40){termPanel();$('nap').onclick();dormKey('KeyU');assert(dorm);termPanel();$('nap').onclick();assert(t.energy===100);dormKey('KeyU')}
 if(t.cash<23){jump(1);termPanel();$('job').onclick();assert(t.worked)}
 const i=syllabus[n];jump(seminars[i][2]);assert(atClass(i));termPanel();$('exam').onclick();
 for(let j=0;j<4;j++){$('answer1').onclick();$('nextQuestion').onclick()}
 assert.equal(t.results.length,n+1);closePanel()
}
assert.equal(termSave.end,'Graduated');assert.equal(marks[0],2);titleScreen();termSave=null;loadTerm();assert.equal(termSave.end,'Graduated');
beginSession('survive');$('redoTerm').onclick();$('newRun').onclick();closePanel();termStep(1200);assert.equal(termSave.end,'Medical leave');assert.equal(questBits,3);titleScreen();
$('multiPlay').onclick();assert.equal(menu,'duo');$('cancelRoom').onclick();assert(!started);beginSession('multi');
const sent=[];duo={host:true,live:true,sendAt:0,progress:0,ready:true,channel:{readyState:'open',bufferedAmount:0,send:x=>sent.push(JSON.parse(x)),close(){}}};
readPeer(duo,JSON.stringify(['ready',1]));assert(duo.racing);choose(2);assert(!mode);duoTick(.05);readPeer(duo,JSON.stringify(sent.at(-1)));assert(duo.remote);
batch=[];cam=[player.x,2,player.z];drawPartner();assert(batch.length&&batch.every(Number.isFinite));
duo.countdown=0;
for(const id of duoRoute){[player.x,player.z]=sites[id].slice(4,6);duoTick(.05)}
assert(!duo.racing&&duo.result==='You won!');titleScreen();assert(!duo);
console.log('PASS launch, switching, challenge resume, 8 semesters, graduation, budgets, leave, multiplayer race, disconnect')
`,context)
