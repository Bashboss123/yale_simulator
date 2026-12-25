// The Shops at Yale: real tenants at real addresses, each one reachable on foot.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);
const stops=new Map(shopStops.map(o=>[o.name,o]));
assert.equal(stops.size,shopStops.length,'one storefront per tenant');assert(shopNames.length<=32,'both sign sheets hold every name');
for(const old of ['Yale Apparel','Yale Gear','Yale Books','Hello Boutique'])assert(!stops.has(old),old+' is not on the street');
// West along Broadway from number 1, then the side streets, as in the directory.
const west=['sweetgreen','lululemon','Good Nature Market','Phil’s Hairstyles','Lou Lou','J.Crew','Paper Source','Urban Outfitters','bluemercury','Blue Jay Cleaners','Bobbi’s Pizza','Campus Customs','Apple','The Yale Bookstore'];
for(let i=1;i<west.length;i++)assert(stops.get(west[i]).target[0]<stops.get(west[i-1]).target[0],west[i]+' is west of '+west[i-1]);
assert(stops.get('Ashley’s Ice Cream').target[1]>stops.get('Yorkside Pizza').target[1]&&stops.get('Yorkside Pizza').target[1]>stops.get('TOAD’S PLACE').target[1],'York Street runs north');
// Every map stop is clear, faces its shop, and leaves room to walk up to the glass.
for(const o of shopStops){
 assert(!heightAt(...o.eye),o.name+' stop');visitSpot(o.eye,o.target,o.name,.035);first=true;keys={};
 const from=dist(o.eye,o.target);yaw=heading=player.a=Math.atan2(o.target[0]-o.eye[0],o.eye[1]-o.target[1]);
 fleet.length=0;keys={KeyW:true};for(let i=0;i<90;i++)tick(1/30);keys={};player.s=0;
 const left=Math.hypot(player.x-o.target[0],player.z-o.target[1]);assert(left<2.1||left<from*.6,o.name+' approach '+left.toFixed(2));
 assert(Math.abs(player.h)<.6,o.name+' stays on the sidewalk')
}
const seen=[];shopSearch('broadway',(name)=>seen.push(name));assert(seen.length>=14&&seen.some(n=>n.startsWith('sweetgreen')));
// The rounded corner sits on its mapped wall.
const S=stops.get('sweetgreen');assert(dist(S.target,[-96.9,25.5])<1.4);
console.log('Shops at Yale:',shopStops.length,'storefronts in address order, all reachable')
`,context);
