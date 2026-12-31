// Sterling Law Building: solid numbers, a budget, the library's height, and open streets and courts.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();
const law127=buildings.find(b=>b.name==='Sterling Law Building'),keep=batch;batch=[];const from=batch.length;assert(lawBuilding(law127));
const v=Array.from(rawBatch()).slice(from,batch.length);batch=keep;assert(v.length%9===0&&v.every(Number.isFinite));
const y=buildingPad(law127.p).pad,total=v.length/27;let top=-1e9;for(let i=1;i<v.length;i+=9)top=Math.max(top,v[i]-y);
assert(top>34&&top<39,'turrets '+top);assert(total<160000,'triangles '+total);
const {A,e}=lawPlan,at=(d,u)=>[A[0]+e[0]*d+e[1]*u,A[1]+e[1]*d-e[0]*u];
for(let d=2;d<66;d+=2)assert(!heightAt(...at(d,-4)),'street '+d);
for(const [d,u] of [[35,30],[30,45],[45,55],[8,18]])assert(!heightAt(...at(d,u)),'court '+d+','+u);
assert.equal(heightAt(...at(62,30)),24);assert(heightAt(...at(42,3))>16);assert(heightAt(...at(20,5))>10);
console.log('PASS Law School turrets '+top.toFixed(1)+' m, '+Math.round(total)+' triangles');
`,context);
