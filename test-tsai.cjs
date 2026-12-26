// Tsai CITY: both entrances, the rooms, the glass, the terrace and its grass bank.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
assert(tsai&&tsai.panes);
const go=(name,points)=>{
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[c,d]=points[i],n=Math.ceil(Math.hypot(c-a,d-b)/.1);let last=null;
  for(let k=0;k<=n;k++){
   const p=tsXZ(a+(c-a)*k/n,b+(d-b)*k/n),y=ground(...p);
   assert.equal(heightAt(...p),0,name+' '+[a+(c-a)*k/n,b+(d-b)*k/n]);
   if(last!==null)assert(Math.abs(y-last)<.3,name+' step '+(y-last)+' at '+[a+(c-a)*k/n,b+(d-b)*k/n]);last=y
  }
 }
 console.log('walked',name)
};
go('through both doors',[[1.7,-10.8],[1.7,10.8]]);
go('east steps',[[1.7,17],[1.7,10.8]]);
// Every tread is above the last on the way up, with no dip.
{let last=-99;for(let b=17;b>10;b-=.05){const y=ground(...tsXZ(1.7,b));assert(y>last-.02,'dip at '+b);last=Math.max(last,y)}assert(Math.abs(last-tsai.Y)<.01)}
go('studio',[[1.7,0],[-2.9,-1.7],[-5,-1.7],[-6.9,.3],[-10.4,.3],[-12,-.2]]);
go('terrace and bank',[[-25.9,0],[-32.6,0]]);
go('west side',[[1.7,-10.8],[-16,-11],[-24,-11.5]]);
for(let k=0;k<72;k++){
 const t=(k+.5)*PI/36,a=tsA*Math.cos(t),b=tsB*Math.sin(t);
 if(a> -4.2&&a<4)continue;
 assert([.98,.96,.94].some(q=>heightAt(...tsXZ(a*q,b*q))),'glass is solid at '+k)
}
for(let a=-21;a<0;a++)assert(heightAt(...tsXZ(a,11.1))>0);
player.x=tsXZ(1.7,0)[0];player.z=tsXZ(1.7,0)[1];
assert.equal(hillRoom(player.x,player.z),'Tsai CITY');
assert(underCeiling(player));
let found=0;extrasSearch('tsai',(name,open)=>{if(name.startsWith('Tsai CITY')){open();found++}});assert.equal(found,1);
const [a,b]=tsLocal(player.x,player.z);assert(Math.hypot(a-1.7,b-10.3)<1.5&&!heightAt(player.x,player.z));
const here=cast.filter(m=>tsRing(...tsLocal(m.x,m.z))<1);console.log('people inside',here.length);assert(here.length>12);
console.log('PASS Tsai CITY')
`,context);
