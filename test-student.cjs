// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();play();assert(parts.length);
let orig=0,optimized=0,oldCalls=0,newCalls=0;
for(const fly of [false,true])for(const id of [1,2,4,11,19]){
 mode=fly?2:0;jump(id);tick(.02);render();hud();
 let budget=0;
 for(const m of parts){
  let x=m.x-cam[0],z=m.z-cam[2],d=Math.hypot(x,z);
  if(d>((fly?1470:820)+Math.min(500,player.h))||(m.nearOnly&&d>335))continue;
  let depth=x*dir[0]+z*dir[2]+(42-cam[1])*dir[1];
  if(depth < -247 || Math.abs(x*side[0]+z*side[2])>Math.max(0,depth)*aspect*fov+310)continue;
  budget+=m.n;oldCalls++
 }
 assert(drawn>0&&drawn<=budget);
 orig+=budget;optimized+=drawn;newCalls+=frameMetrics.calls-frameMetrics.treeCalls
}
console.log('10 views',orig/3,optimized/3,'static triangles removed %',100-100*optimized/orig,'calls',oldCalls,newCalls);
assert(optimized<orig);
mode=0;
for(let i=0;i<4;i++){
 let loc=sites[seminars[i][2]];player.x=loc[4];player.z=loc[5];assert(atClass(i));
 transcript();$('course'+i).onclick();for(let j=0;j<4;j++){$(j<i?'answer2':'answer1').onclick();$('nextQuestion').onclick()}
}
assert.equal(averageGrade(),'2.50');marks.fill(null);readMarks();assert.equal(averageGrade(),'2.50');
courseRound(0,3,0);$('answer2').onclick();assert.equal(marks[0],4);
courseRound(3,3,3);$('answer1').onclick();assert.equal(averageGrade(),'3.25');
assert.equal(questBits,0);console.log('PASS GPA, saved grades and retakes')
`,context)
