// The celebration after a Bladderball goal, alone and with a friend.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();beginSession('ball');
const frame=(dt=1/30)=>{time+=dt;tick(dt);ballTick(dt)};
const score=(team,who)=>{bbServe();if(who!==null)bbTouched(who,team);Object.assign(bb.ball,{r:1,f:team*20.95,u:-1,v:team*12,h:.3,w:1})};
const paint=()=>{batch=[];ballDraw();assert(batch.length&&batch.every(Number.isFinite));return batch.length};
paint();score(1,'me');Object.assign(player,bbWorld(-2,6));frame();
let p=bbParty();assert(p&&p.who==='me'&&!p.own&&bb.blue===1&&!$('goalCry').hidden&&$('goalCry').innerHTML.includes('You scored'));
hud();assert($('useDoor').textContent.startsWith('Skip'));
// Held keys do nothing, the ball rests in the net, and the scorer flips, then cheers.
keys={KeyW:true};let flips=0,high=0,frames=0,serve=bb.serve;
while(bbParty()){
 frame();if(!bbParty())break;paint();frames++;const g=goalPose('me');if(g?.turn>1)flips++;high=Math.max(high,g?.h||0);
 assert(Math.abs(bb.ball.f)<21+goalNet&&bb.ball.h>=0);assert(cam.every(Number.isFinite)&&Number.isFinite(yaw+pitch));
 for(const k of [0,1])assert(!goalPose(k)||goalPose(k).pose.smile);
 if(bbParty().t>2.6){const q=bbLocal();assert(Math.hypot(q.r-p.spot.r,q.f-p.spot.f)<.2,'the scorer reaches the spot');assert(Math.hypot(cam[0]-player.x,cam[2]-player.z)<11);assert(!goalPose(2).pose.smile)}
}
keys={};assert(flips>5&&high>1&&frames>110&&frames<140,[flips,high,frames].join());
frame();assert.equal(bb.serve,serve+1);assert(!bb.wait&&$('goalCry').hidden&&!bb.party);hud();assert($('useDoor').textContent.startsWith('Kick'));
assert(Math.abs(bbLocal().f+5)<.3,'back for the kick-off');
// A miskick into one's own end is an own goal, and the other side celebrates.
score(-1,null);bbTouched('me',1);frame();p=bbParty();assert(p.own&&p.team===-1&&bb.bots[p.who].team===-1&&$('goalCry').innerHTML.includes('Own goal'));
assert(!p.acts.get('me').joy);frame();useThreshold();for(let i=0;i<4;i++)frame();assert(!bbParty()&&!bb.wait,'skipped');
// First person shows the show from outside, and the deciding goal is celebrated before the result.
first=true;bb.blue=2;score(1,0);frame();assert(bbParty().won&&!ballResult()&&$('goalCry').innerHTML.includes('Blue wins'));
for(let i=0;i<140;i++)frame();assert(ballResult().includes('Blue wins')&&$('goalCry').hidden);first=false;
// Reduced motion keeps the usual camera.
beginSession('ball');matchMedia=()=>({matches:true});score(1,1);frame();for(let i=0;i<20;i++)frame();assert(bbParty()&&!bb.party.cam);matchMedia=undefined;
beginSession('explore');assert($('goalCry').hidden&&!bbParty());tick(1/30);
// With a friend: the host names the scorer, and the guest sees the same goal once.
const room=host=>({sent:[],host,ball:true,campus:false,pc:{connectionState:'connected',close(){}}});
const link=d=>{d.channel={readyState:'open',bufferedAmount:0,send:v=>d.sent.push(JSON.parse(v)),close(){}};return d};
const h=link(room(true));friendMatch(h);bb.wait=0;bb.serve=2;score(-1,'friend');h.heard=performance.now();ballTick(1/60);
assert(bbParty()?.who==='friend');const told=h.sent.find(v=>v[0]==='goal');assert.deepEqual(JSON.stringify(told),JSON.stringify(['goal',-1,6,0,0,1]));
paint();assert.equal(friendNote(),'');
const g=link(room(false));friendMatch(g);bb.wait=0;friendReceive(g,told);assert(bbParty()?.who==='me'&&$('goalCry').innerHTML.includes('You scored'));
const show=bb.party;friendReceive(g,told);assert.equal(bb.party,show);for(let i=0;i<60;i++){g.heard=performance.now();frame(1/60);paint()}
const before=g.sent.length;for(const bad of [['goal',2,6,0,0,1],['goal',-1,0,0,0,1],['goal',-1,2,0,0,1],['goal',-1,6,0,0,9],['goal',-1,6,0]]){bb.partied=0;bb.party=null;friendReceive(g,bad);assert(!bb.party,String(bad))}
goalScored(-1,'me',false,0,1);useThreshold();assert(!bbParty()&&bb.peer===g,'only the camera is skipped with a friend');
console.log('PASS goal celebration alone and with a friend')
`,context)
