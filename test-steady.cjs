// Whoever waits on a bicycle or a scooter stands still, however uneven the frames are: on the
// page that runs the campus, and on a page that follows somebody else's.
const fs=require('fs'),assert=require('assert');
const helper=fs.readFileSync('test-shared.cjs','utf8').split('const page=exports.page')[0],share={};new Function('exports','require',helper)(share,require);
const A=share.page();A.ev(`globalThis.T={steps:[.0166,.0166,.033,.0166,.021,.0083,.05],where:null,kinds:['cycle','scoot','jog'],
 look(s){const t=lifeNow()-(s.delay||0),[x,z]=routeStep(s.route,t*s.speed+s.seed*(s.kind==='jog'?37:31),0);T.where=null;batch=[];cam=[x+5,2,z+5];player.x=x+5;player.z=z+5;lifeGroup=s;lifeDraw[s.kind](s,t);lifeGroup=null;return T.where},
 // Ride, wait from frame 60 to 260, and ride on. Returns the largest steps while waiting and while riding.
 run(s,frame){let last=null,still=0,go=0;for(let f=0;f<330;f++){time+=T.steps[f%7];frame(s,f);const p=T.look(s);if(!p)return null;
  if(last){const d=Math.hypot(p[0]-last[0],p[1]-last[1]);if(f>90&&f<260)still=Math.max(still,d);if(f<55||f>300)go=Math.max(go,d)}last=p}return [still,go]}};
graphicsMode=0;{const real=lifePerson;lifePerson=function(seed,x,z,...r){T.where=[x,z];return real(seed,x,z,...r)}}`);
const check=(name,code)=>{
 const rows=JSON.parse(A.ev(`JSON.stringify(T.kinds.map(k=>{const s=lifeScenes.find(q=>q.kind===k&&q.route);return s&&[k,(${code})(s)]}).filter(Boolean))`));assert(rows.length>1);
 const bad=[];for(const [kind,r] of rows){assert(r,kind+' is not drawn');console.log(name,kind,'moves up to',(r[0]*1000).toFixed(1),'mm a frame while waiting,',(r[1]*1000).toFixed(0),'mm while riding');if(!(r[0]<.001&&r[1]>.05&&r[1]<.8))bad.push(kind)}
 return bad};
let bad=check('alone',"s=>T.run(s,(s,f)=>{curbWait=()=>f>60&&f<260})");
// The other page sends its delays seven times a second, rounded and a little late.
bad=bad.concat(check('following',`s=>{s.delay=0;s.led=undefined;let theirs=0,heard=0;const w={role:'follow',leader:'L'},late=[];curbWait=()=>false;
 return T.run(s,(s,f)=>{if(f>60&&f<260)theirs+=T.steps[f%7];heard+=T.steps[f%7];
  if(heard>.14){heard=0;late.push([time+.05+.04*(f%3),Math.round(theirs*20)/20])}
  while(late.length&&late[0][0]<=time)hearDelay(s,late.shift()[1]);lifeShift+=f%9?0:f%2?.012:-.012})}`));
assert(!bad.length,'shaking: '+bad.join());console.log('PASS riders wait without shaking');
