// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();beginSession('explore');
for (const [kind,deck] of Object.entries(campusChats)){
 assert(deck.every(row=>row.length===5&&row.every(Boolean)),kind);
 const seen=new Set();for(let j=0;j<deck.length;j++)seen.add(drawTopic(kind));assert.equal(seen.size,deck.length);
 const last=talkDecks.get(kind).last;assert(drawTopic(kind)!==last);
 chatWith([{kind,name:'Speaker'}],0);$('replyTwo').onclick();$('anotherTopic').onclick();$(kind==='room'?'suiteReply':'replyOne').onclick();$(kind==='room'?'suiteBack':'chatDone').onclick();assert(!menu)
}
console.log('Topics',Object.values(campusChats).flat().length);
assert(refectories.some(h=>h.guests.length));assert(shopStops.some(s=>s.shopper));
heightAt=ground=()=>0;doorBlocks=()=>false;
const w={x:player.x,z:player.z,trip:{wait:0}};nearPeople.splice(0,nearPeople.length,w);showChatButton();assert($('chatBtn').hidden,'strangers are quiet');onkeydown({code:'KeyC'});assert(!menu);
assert(!conversationOptions().length&&talkersNearby().length);
strangersTalk=true;showChatButton();assert(!$('chatBtn').hidden);onkeydown({code:'KeyC'});assert(menu==='talk');$('replyTwo').onclick();$('chatDone').onclick();assert(!menu);
console.log('PASS conversations')
`,context)
