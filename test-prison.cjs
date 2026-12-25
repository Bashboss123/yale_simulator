// Being caught sends the player into the Timothy Dwight courtyard under a banner.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();fleet.length=0;
const g=collegeGates.find(g=>g.name.startsWith('Timothy Dwight')),td=buildings.filter(b=>b.name==='Timothy Dwight College');
for(const ride of [false,true]){
 $('prison').hidden=true;player.x=sites[0][4];player.z=sites[0][5];ypd.level=2;
 if(ride){makeTraffic();const c=fleet.find(c=>c.parked);player.x=c.x;player.z=c.z;driving=c;mode=3;c.taken=true}
 policeEnd(true);
 assert.equal(ypd.level,0);assert(!driving&&mode===0);assert.equal($('prison').hidden,false);
 assert(dist([player.x,player.z],g.pos(g.hi+6))<3);assert(!heightAt(player.x,player.z));
 assert(g.project([player.x,player.z])[0]>g.hi+3&&Math.min(...td.flatMap(b=>b.p).map(p=>dist(p,[player.x,player.z])))<45,'inside the gate');
 fleet.length=0
}
// The gate opens from inside, so nobody is stuck.
heading=player.a=Math.atan2(-g.dx,g.dz);keys={KeyW:true};
for(let i=0;i<400&&g.project([player.x,player.z])[0]>g.lo-3;i++){const d=nearestThreshold();if(d&&!d.open)onkeydown({code:'KeyF'});tick(1/30)}
assert(g.project([player.x,player.z])[0]<g.lo-2,'walked out');
console.log('PASS arrest, courtyard, banner and the way out')
`,context);
assert(fs.readFileSync('layout.html','utf8').includes('>You have been sent to prison (Timothy Dwight)<'));
