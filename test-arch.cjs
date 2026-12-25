// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
assert(campusActive);
const [ax,az]=highOrigin;
const bridge=buildings.find(o=>o.name==='Yale University Art Gallery'&&o.p.length===5);
assert.equal(bridge.fabric.detail,'Landmark');
assert(roofY(ax,az)>ground(ax,az)+15);
for(const u of [-6.15,6.15])assert(heightAt(ax+u*highC,az+u*highS)>0);
// Sample each lane along the mapped road, including the outer edges of a car.
for(let v=-14;v<=14;v+=.25)for(const lane of [-1.95,1.95])for(const side of [-.89,0,.89]){
 const u=-.73-.024*v+lane+side;
 const x=ax+u*highC-v*highS,z=az+u*highS+v*highC;
 assert(!heightAt(x,z)&&!doorBlocks(x,z,.23),'Blocked at '+[u,v])
}
console.log('PASS High Street two lanes clear under gallery, solid shoulders, walkable roof');
`,context);
