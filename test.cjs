const fs=require('fs'),vm=require('vm'),assert=require('assert')
const mock=new Proxy(()=>mock,{get:(t,k)=>k==='getImageData'?((x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})):k==='children'?[mock,mock,mock]:k==='querySelectorAll'?(()=>[]):mock,apply:()=>mock})
let el={};const context={location:{search:""},assert,console,TextDecoder,document:{getElementById:id=>el[id]??=(new Proxy({id,width:0,height:0,hidden:false},{get:(t,k)=>t[k]??mock[k]})),querySelectorAll:()=>[],createElement:()=>({getContext:()=>mock})},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},performance,innerWidth:1440,innerHeight:900,devicePixelRatio:1,localStorage:{},atob,btoa,URL,Blob}
let s=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
vm.runInNewContext(s+`
let boot=start;boot();if(!$('loading').hidden || !parts.length)throw Error($('loadtext').textContent);
console.log('static',buildings.length,trees.length,parts.length,parts.reduce((n,m)=>n+m.n,0),'camera',cam,yaw,pitch);
play();tick(.016);render();hud();console.log('spawn',player,cam,'drawn',drawn);assert(drawn<250000)
for(let n of [0,1,2]){
 choose(n);keys.KeyW=true;let initial=[player.x,player.z];for(let i=0;i<40;i++)tick(.016);render();hud();
 console.log(n,player,'moved',dist(initial,[player.x,player.z]));assert(dist(initial,[player.x,player.z])>0.3);assert(batch.every(Number.isFinite));keys={};
 if(n===2){keys.KeyE=true;let a=player.h;tick(.1);assert(player.h>a);keys={}}
}
choose(0);for(let i=0;i<sites.length;i++){jump(i);assert(!heightAt(player.x,player.z));tick(.016);render();assert(cam.every(Number.isFinite))}
map();closePanel();help();closePanel();custom();tick(.01);render();closePanel();dataInfo();closePanel()
jump(0);keys.KeyW=true;for(let i=0;i<5000;i++){tick(1/60);assert(!heightAt(player.x,player.z))}console.log('wall test',player.x,player.z)
let id=0;
for(let [k,u] of Object.entries(urls)){if(k.startsWith('map'))id++}assert.equal(id,6);
let varint=n=>n>127?[128+n%128,...varint(n>>>7)]:[n],item=(k,a)=>[k*8+2,...varint(a.length),...a];
let bytes=new Uint8Array(item(3,[...item(1,[...new TextEncoder().encode('building')]),...item(2,[24,3,...item(4,[9,...varint(4000),...varint(2000),26,64,0,0,60,63,0,15])]),40,128,32]));
let m=tiles(bytes,4872,6124);console.log(m.bs);assert(m.bs.length==1);
console.log('PASS');
`,{...context,TextEncoder})
