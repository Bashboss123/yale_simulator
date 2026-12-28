// The three games start from their places in the open campus and hand the player back.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
// Node 18 exposes a read-only performance.now. Give the simulated browser
// its own writable clock for the prompt timeout test.
context.performance={now:()=>performance.now()};
vm.runInNewContext(s+`
initGL=()=>{};start();$('play').onclick();
const [ball,run,race]=venues(),at=(v,d=0)=>{[player.x,player.z]=clearPoint(v.x+d,v.z);hud()};
for(const v of [ball,run])assert(!heightAt(v.x,v.z),v.name+' is inside a building');
// Nothing pops up elsewhere on campus, on the roofs or in the air.
player.x=sites[8][4];player.z=sites[8][5];hud();assert($('venueBtn').hidden);assert.equal(venueStart(),false);
for(const kind of ['explore','challenge'])for(const [v,go,mode] of [[ball,'startMatch','ball'],[run,'runGo','run']]){
 beginSession(kind);closePanel();at(v,1);assert(!$('venueBtn').hidden);const spot=[player.x,player.z];
 onkeydown({code:'Enter',preventDefault(){}});assert(menu);closePanel();assert.equal(sessionKind,kind);
 $('venueBtn').onclick();$(go).onclick();assert.equal(sessionKind,mode);hud();assert(!venueHere());tick(1/60);
 v===ball?matchPanel():runPanel();$(v===ball?'quitMatch':'runHome').onclick();
 assert.equal(sessionKind,kind);assert(started&&!menu);assert.equal(questActive,kind==='challenge');assert(dist([player.x,player.z],spot)<1.5,'back at the start');
 batch=[];drawVenues();assert(batch.length&&batch.every(Number.isFinite))
}
// The option goes away by itself after ten seconds, Enter still works, and it returns after a walk.
{
 const real=performance.now;let clock=real.call(performance);performance.now=()=>clock;
 const wait=s=>{for(let i=0;i<s*10;i++){clock+=100;hud()}};
 beginSession('explore');closePanel();player.x=sites[8][4];player.z=sites[8][5];wait(3);at(ball);
 wait(1);assert(!$('venueBtn').hidden);wait(8);assert(!$('venueBtn').hidden);wait(2);assert($('venueBtn').hidden,'gone after ten seconds');assert(venueHere(),'the game can still start');
 const [x,z]=[player.x,player.z];player.x=sites[8][4];player.z=sites[8][5];wait(3);assert($('venueBtn').hidden);player.x=x;player.z=z;wait(1);assert(!$('venueBtn').hidden,'back after a walk');
 player.x=sites[8][4];player.z=sites[8][5];wait(3);performance.now=real
}
beginSession('explore');at(ball);ypd.level=2;hud();assert($('venueBtn').hidden);ypd.level=0;player.rooftop=true;hud();assert($('venueBtn').hidden);player.rooftop=false;
// The race starts at the Elm Street flag, on foot too and with the police around, and puts you back there.
assert(streetGap(race.x,race.z)>race.ring*1.05,'race marker must clear the moving lanes');
at(race.line);assert.equal(venueHere(),race);
at(race);assert.equal(venueHere(),race);ypd.level=2;assert.equal(venueHere(),race);ypd.level=0;hud();assert(!$('venueBtn').hidden);
{const from=[player.x,player.z];$('venueBtn').onclick();$('soloLap').onclick();assert(circuit);for(let i=0;i<120;i++)tick(1/60);circuitPause();$('lapExit').onclick();assert(!circuit&&!driving&&mode===0&&dist([player.x,player.z],from)<1.5)}
// In a car it is offered on any street, and gives the same car back.
const c=fleet.find(c=>c.parked&&dist([c.x,c.z],[race.x,race.z])>150);[player.x,player.z]=stepOutSpot(c);c.taken=true;takeWheel(c);assert(driving===c);sequence=null;
venueStep(.1);hud();assert(!$('venueBtn').hidden);venueStep(20);player.s=9;hud();assert($('venueBtn').hidden);player.s=0;hud();assert(!$('venueBtn').hidden);
const spot=[c.x,c.z];$('venueBtn').onclick();$('soloLap').onclick();assert(circuit);for(let i=0;i<300;i++)tick(1/60);
circuitPause();$('lapExit').onclick();assert(!circuit&&driving===c&&mode===3&&dist([c.x,c.z],spot)<.01&&started&&!menu);tick(1/60);
// Leaving for the title screen forgets the way back.
titleScreen();assert(!venueBack&&!started);
console.log('PASS games start from Old Campus, Sterling and the road, and return there')
`,context);
