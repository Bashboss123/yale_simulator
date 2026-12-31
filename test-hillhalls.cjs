// Osborn and the Peabody: solid numbers, a budget, the towers' heights, and the ways in.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();
const seen=[];
for(const [name,build,lo,hi,most] of [['Osborn Memorial Laboratories',osbornBuilding,30,34,100000],['Peabody Museum',peabodyBuilding,39,45,120000]]){
 const hall=buildings.find(b=>b.name===name),kept=batch;batch=[];const from=batch.length;assert(build(hall));
 const v=Array.from(rawBatch()).slice(from,batch.length);batch=kept;assert(v.length%9===0&&v.every(Number.isFinite));
 const y=buildingPad(hall.p).pad,count=v.length/27;let peak=-1e9;for(let i=1;i<v.length;i+=9)peak=Math.max(peak,v[i]-y);
 assert(peak>lo&&peak<hi,name+' '+peak);assert(count<most,name+' triangles '+count);seen.push(name+' '+peak.toFixed(1)+' m, '+Math.round(count)+' triangles')
}
assert.equal(hillRounds.length,4);
// The arch at Osborn still leads from the street corner into the court.
const under=lines.filter(l=>l.under).flatMap(l=>l.p.slice(1).map((b,i)=>[l.p[i],b])).filter(([a,b])=>inside([(a[0]+b[0])/2,(a[1]+b[1])/2],buildings.find(b=>b.name==='Osborn Memorial Laboratories').p));
assert(under.length);for(const [a,b] of under)for(let t=-.2;t<=1.2;t+=.05)assert(!heightAt(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t),'gate '+t);
for(const [x,z,,h] of hillRounds)assert.equal(heightAt(x,z),h);
// The fossil hall can still be entered from Sachem Street.
for(let d=-5;d<4;d+=.5)assert(!heightAt(...gallery.at(0,d)),'hall '+d);
console.log('PASS '+seen.join('; '));
`,context);
