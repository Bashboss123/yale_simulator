// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();beginSession('explore');
for (const [kind,deck] of Object.entries(campusChats)){
 const scripted=alwaysTalk.includes(kind);
 assert(deck.every(row=>(scripted?row.length===5:row.length>1&&row.length<6)&&row.every(Boolean)),kind);
 const seen=new Set();for(let j=0;j<deck.length;j++)seen.add(drawTopic(kind));assert.equal(seen.size,deck.length);
 const last=talkDecks.get(kind).last;assert(drawTopic(kind)!==last);
 if(scripted){chatWith([{kind,name:'Speaker'}],0);$('replyTwo').onclick();$('anotherTopic').onclick();$(kind==='room'?'suiteReply':'replyOne').onclick();$(kind==='room'?'suiteBack':'chatDone').onclick();assert(!menu);continue}
 // Every row plays to its last line, with the player taking every second line.
 for(let j=0;j<deck.length;j++){
  chatWith([{kind,name:'Speaker'}],0);
  const row=talkDecks.get(kind).last,shown=q=>$('content').innerHTML.includes(q.replace(/^\\(.*?\\) /,'').replace(/&/g,'&amp;'));
  for(let k=0;k<6&&!$('content').innerHTML.includes('anotherTopic');k++)$('replyOne').onclick();
  assert(row.every(shown),row[0]);assert.equal($('content').innerHTML.split('youSaid').length-1,row.length>>1);$('chatDone').onclick();assert(!menu)
 }
}
console.log('Topics',Object.values(campusChats).flat().length);
assert(refectories.some(h=>h.guests.length));assert(shopStops.some(s=>s.shopper));
heightAt=ground=()=>0;doorBlocks=()=>false;
const w={x:player.x,z:player.z,trip:{wait:0}},mate={x:player.x+1,z:player.z,trip:{wait:0}};
lifePeople.length=0;nearPeople.splice(0,nearPeople.length,w);strangersTalk=false;showChatButton();assert($('chatBtn').hidden,'the switch silences strangers');onkeydown({code:'KeyC'});assert(!menu);
strangersTalk=true;showChatButton();assert(!$('chatBtn').hidden);onkeydown({code:'KeyC'});assert(menu==='talk');$('chatDone').onclick();assert(!menu);
nearPeople.push(mate);assert(conversationOptions().filter(q=>q.kind==='student').length===2,'each of a pair can be spoken to');
console.log('PASS conversations')
`,context)
