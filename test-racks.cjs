// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();assert(naveFrame);assert.equal(rackRows.length,28);
for(let stage=0;stage<15;stage++){
 smlTier=stage;[player.x,player.z]=naveXY(2,56);
 assert(smlLift());for(const row of rackRows)assert(smlPass(row.x,(row.lo+row.hi)/2)<0);
 for(let d=53.6;d<69;d+=.15)assert(smlPass(2,d)>0);
 for(let x=-13;x<9;x+=.12)assert(smlPass(x,61.48)>0);
 if([0,5,14].includes(stage)){
  batch=[];stackGeometry(stage);assert(batch.length&&batch.every(Number.isFinite));console.log(stage,batch.length/27);
  batch=[];drawStackRoom();const prev=stackMesh;drawStackRoom();assert(prev===stackMesh&&prev.level===stage)
 }
}
console.log('PASS steel shelving, all elevator floors, aisles and mesh caching')
`,context)
