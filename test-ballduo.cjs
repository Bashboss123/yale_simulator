// Bladderball for two: the host keeps the match, the guest follows it, and neither is left
// hanging when the other steps away or leaves.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
let clock=1000;performance.now=()=>clock;
const room=host=>{const sent=[];return {sent,host,ball:true,pc:{connectionState:'connected',close(){}},channel:{readyState:'open',bufferedAmount:0,label:'bladderball',send(v){sent.push(JSON.parse(v))},close(){this.readyState='closed'}}}};
const run=(n,each)=>{for(let i=0;i<n;i++){clock+=50;time+=.05;tick(.05);each?.(i);ballTick(.05)}};
const say=(d,v)=>readPeer(d,JSON.stringify(v));
// The host.
let d=duo=room(true);friendMatch(d);assert(inMatch()&&bb.peer===d&&duo===d&&d.live);assert.equal(bbSide(),1);
let kicks=0,place=[0,5];const me=(serve=bb.serve)=>say(d,['me',serve,...place,0,0,4,1,kicks,-Math.PI,1,1,1,1]);
run(5,()=>me());assert(bb.wait>0&&friendNote().includes('Kick-off'));
run(70,()=>me());assert.equal(bb.wait,0);assert(bb.bots[2].human);
// The guest stands behind the ball and shoots toward the blue end.
bbServe();Object.assign(bb.ball,{r:0,f:-8});place=[0,-6];run(6,()=>me());kicks++;me();run(1);assert(bb.ball.v<-9,'the friend kicks toward blue');
for(let i=0;i<200&&!bb.gold;i++){bb.bots.forEach(p=>{if(!p.human)Object.assign(p,{r:11,f:p.team*10})});run(1,()=>me())}assert.equal(bb.gold,1);
// A packet from before the kick-off does not move anybody.
run(40,()=>me());const old=bb.friend.R;say(d,['me',bb.serve-1,9,9,0,0,0,0,kicks,0,1,1,1,1]);assert.equal(bb.friend.R,old);
// Nonsense is ignored.
for(const v of [['me'],['me',1,99,0,0,0,0,0,0,0,0,0,0,0],['me',1,0,0,0,0,'x',0,0,0,0,0,0,0],['st',1],'x',{},['me',bb.serve,0,0,0,0,0,0,0,0,99,0,0,0]]){readPeer(d,JSON.stringify(v));assert(Number.isFinite(bb.friend.R))}
batch=[];ballDraw();assert(batch.length&&batch.every(Number.isFinite));hud();assert.equal(ballMarkers().filter(p=>p.color==='#44ffff').length,1);assert.equal(conversationOptions().length,0);
// The goal is celebrated first.
for(let i=0;i<600&&bb.wait;i++)run(1,()=>me());assert(!bb.wait);
// The match runs on behind an open menu, and waits when the friend steps away.
matchPanel();assert.equal(menu,'match');let left=bb.left;run(10,()=>me());assert(bb.left<left);closePanel();assert(inMatch());
say(d,['away',1]);left=bb.left;run(200);assert.equal(bb.left,left);assert(friendNote().includes('Paused'));say(d,['away',0]);run(4,()=>me());assert(bb.left<left);
const states=d.sent.filter(v=>v[0]==='st');assert(states.length>50&&states.every(v=>v.length===34&&JSON.stringify(v).length<500));
// Time runs out, both ask for another match.
Object.assign(bb.ball,{r:0,f:0,u:0,v:0});bb.left=.02;run(1,()=>me());assert(ballResult());assert.equal(d.sent.at(-1)[6],1);matchPanel();assert.equal($('title').textContent,'Your friend won');
$('friendGo').onclick();assert.equal(d.sent.at(-1)[0],'again');say(d,['again']);assert(!ballResult()&&bb.left===120&&!menu&&duo===d);
// Silence ends it. So does goodbye.
run(4,()=>me());run(130);assert(friendNote().includes('Weak'));run(220);assert.equal($('title').textContent,'Your friend left the match');assert(!duo&&!bb.peer);
$('friendSolo').onclick();assert(inMatch()&&!bb.peer&&!bb.bots[2].human);titleScreen();assert(!bb);
// The guest, following a recorded host.
d=duo=room(false);friendMatch(d);assert.equal(bbSide(),-1);assert(bbLocal().f>4.9);
const film=states.slice(20),goals=film.findIndex(v=>v[5]===1);film.forEach((v,i)=>{readPeer(d,JSON.stringify(v));run(1);if(i===goals-1)assert.equal(bb.gold,0);if(i===goals)assert.equal(bb.gold,1);assert(Math.abs(bb.ball.r)<13&&Math.abs(bb.ball.f)<24)});
{const v=film.at(-1);for(let i=0;i<20;i++){readPeer(d,JSON.stringify([...v.slice(0,7),2,3,0,0,0,0,...v.slice(13)]));run(1)}assert(Math.hypot(bb.ball.r-2,bb.ball.f-3)<.6,'the ball settles where the host has it')}
[player.x,player.z]=[bbWorld(2,4.8).x,bbWorld(2,4.8).z];heading=bbAngle+PI;ballKick();assert(bb.ball.v<-10,'a kick shows at once');run(1);assert.equal(d.sent.at(-1)[8],1);
friendReceive(d,['bye']);assert.equal($('title').textContent,'Your friend left the match');$('friendBack').onclick();
// Two friends exploring together can start a match and return to campus.
play();d=duo=room(true);d.ball=false;d.live=true;sessionKind='multi';duoPanel();$('duoBall').onclick();assert.equal(JSON.stringify(d.sent.at(-1)),'["ball",1]');say(d,['ball',1]);assert(inMatch()&&d.campus);
matchPanel();$('friendLeave').onclick();assert.equal(d.sent.at(-1)[0],'campus');assert(sessionKind==='multi'&&duo===d&&d.live&&!d.ball&&!bb);duoTick(.05);assert.equal(d.sent.at(-1).length,18);
`,{...context,TextEncoder});
console.log('Two-player Bladderball passes');
