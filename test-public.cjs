// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
Object.assign(context,{crypto:require("crypto").webcrypto,location:{search:'',protocol:'https:',origin:'https://example.org'},setInterval:()=>1,clearInterval:()=>{},WebSocket:class{constructor(){this.readyState=1;this.bufferedAmount=0}send(x){this.last=x}close(){this.closed=true}}});
vm.runInNewContext(s+`
start();assert(parts.length&&$('loading').hidden);$('multiPlay').onclick({type:'click'});assert.equal($('roomError').textContent,'');$('publicJoin').onclick();assert(duo.public);const room=duo;
publicPulse(room);const [key,msg]=JSON.parse(room.socket.last);assert(key.length===32&&msg.length===18);
const more=msg.slice();more[0]+=3;more[14]=1;
room.socket.onmessage({data:JSON.stringify(['aaaaaaaaaaaa',['bbbbbbbbbbbb',more],['cccccccccccc',msg]])});
assert.equal(room.roster.size,2);assert(publicStatus(room).includes('3 online'));assert(room.roster.get('bbbbbbbbbbbb').woman);
for(let m=0;m<4;m++){
 more[5]=m;more[0]+=.5;
 rosterUpdate(room,[room.id,['bbbbbbbbbbbb',more]]);assert.equal(room.roster.size,1);
 tick(.016);duoTick(.016);render();hud();batch=[];drawPartner();assert(batch.length&&batch.every(Number.isFinite))
}
$('modeStatus').onclick();assert($('content').innerHTML.includes('Eli BBBB'));$('publicLeave').onclick();assert(!duo&&!started&&room.socket.closed);
console.log('PASS public join, roster, animated guest geometry, map, menu and exit')
`,context)
