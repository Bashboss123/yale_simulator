// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
const brick=new Function("walk","return "+wallWalkGLSL());
assert(fsh.includes(wallWalkGLSL()));
for(let i=-1438;i<=850;i++){
 const x=i/10,center=35.5+Math.min(0,x+28.9)*.7/114.9;
 for(let j=-30;j<=30;j++)assert(brick({x,y:center+j/10}));
 if(x>=-217/10&&x<=420/10)assert(brick({x,y:29.9}))
}
assert(brick({x:-158,y:34.7})&&!brick({x:-149,y:34.8})&&!brick({x:49,y:41}));
console.log('PASS continuous brick and road boundary');
initGL=()=>{};start();play();
for(const [name,n,pos] of [['HQ',560,i=>[55-i/4,35.5]],['Cross Campus',400,i=>[49.4,100-i/4]],['Commons',48,i=>[55,-8-i/4]]]){
 const blocked=[];
 for(let i=0;i<=n;i++)if(heightAt(...hewittXY(...pos(i))))blocked.push(pos(i));
 console.log(name,blocked.length,blocked[0],blocked.at(-1));assert.equal(blocked.length,0)
}
for(let u=-21;u<=41;u+=.25)assert(heightAt(...hewittXY(u,29.45)));
assert(heightAt(...hewittXY(41.64,26)));
console.log('PASS wall and routes')
`,context)
