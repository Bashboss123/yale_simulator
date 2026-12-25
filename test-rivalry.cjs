const fs=require('fs'),vm=require('vm'),assert=require('assert')
const mock=new Proxy(()=>mock,{get:(t,k)=>k==='getImageData'?((x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})):k==='children'?[mock,mock,mock]:k==='querySelectorAll'?(()=>[]):mock,apply:()=>mock})
let el={};const context={location:{search:""},fetch(){throw Error('Online request during offline test')},assert,console,TextDecoder,document:{getElementById:id=>el[id]??=(new Proxy({id,width:0,height:0,hidden:false},{get:(t,k)=>t[k]??mock[k]})),querySelectorAll:()=>[],createElement:()=>({getContext:()=>mock})},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},performance,innerWidth:1440,innerHeight:900,devicePixelRatio:1,localStorage:{},atob,btoa,URL,Blob}
let s=fs.readFileSync('Yale-Vista.html','utf8').split('<script>')[1].split('</script>')[0]
vm.runInNewContext(s+`
start();play();tick(.016);hud();assert.equal(gameSpots.length,12);
gameMask=0;
for(let i=0;i<12;i++){
 onkeydown({code:'KeyY'});assert.equal(menu,'rivalry');
 $('stamp'+i).onclick();tick(.016);basis();batch=[];drawTokens();assert(batch.length&&batch.every(Number.isFinite));
 const [x,z]=gameSpots[i];keys={KeyW:true};
 for(let n=0;n<150&&!(gameMask&(1<<i));n++){time+=1/30;tick(1/30);hud()}
 keys={};console.log(i,sites[gameStops[i][0]][0],Math.hypot(x-player.x,z-player.z),gameCount());
 if(menu)break;
}
assert.equal(gameCount(),12);assert.equal(menu,'rivalry');assert.equal(localStorage.eliGame,4095);
$('goldToggle').onclick();assert(!gameGold);assert.equal(localStorage.eliGold,'off');
console.log('PASS rivalry')
`,{...context,TextEncoder})
