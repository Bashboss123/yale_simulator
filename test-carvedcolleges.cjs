// The residential colleges: solid numbers, a budget for each, clear gateways, and the tall towers.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();
const seen={},peak={},most={bkN:30000,bkS:40000,br:80000,sy:125000,je:65000,gh:52000,tc:55000,td:85000,pc:90000,sm:105000,bf:100000,pm:125000};
// Every gateway of a college stays open: nothing new stands in it at walking height.
const stoneIn=(draw,name)=>{const from=batch.length;draw();const v=rawBatch().subarray(from,batch.length);
 for(let i=0;i<v.length;i+=27){const x=(v[i]+v[i+9]+v[i+18])/3,y=(v[i+1]+v[i+10]+v[i+19])/3,z=(v[i+2]+v[i+11]+v[i+20])/3;
  for(const g of gatesHere(x,z)){const [t,d]=g.project([x,z]);if(t>g.lo-1&&t<g.hi+1&&Math.abs(d)<g.w-.15)assert(y>ground(...g.pos(clamp(t,g.lo,g.hi)))+2,name+' blocks '+g.name+' '+[t,d,y].map(q=>q.toFixed(2)))}}};
const plainStone=rescoStone,plainWood=rescoWood;
rescoStone=(...a)=>stoneIn(()=>plainStone(...a),a[3].key);rescoWood=(...a)=>stoneIn(()=>plainWood(...a),a[3].key);
for(const o of buildings){
 const key=o.campus&&rescoKeys[o.name];if(!key)continue;
 rescoBuild(o);const from=batch.length;rescoBuild(o);const v=rawBatch().subarray(from,batch.length),y=buildingPad(o.p).pad;
 assert(v.length%27===0&&v.every(Number.isFinite),o.name);seen[key]=(seen[key]||0)+v.length/27;
 for(let i=1;i<v.length;i+=9)peak[key]=Math.max(peak[key]??-1e9,v[i]-y)
}
for(const k in most)assert(seen[k]>5000&&seen[k]<most[k],k+' triangles '+seen[k]);
assert(peak.sy>38&&peak.sy<42,'Wrexham Tower '+peak.sy);assert(peak.pc>43&&peak.pc<47,'Pierson tower '+peak.pc);
console.log('PASS '+Object.entries(seen).map(([k,n])=>k+' '+Math.round(n)+' '+peak[k].toFixed(0)+' m').join('; '));
`,context);
