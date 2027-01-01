// Two pages of the game in one room: what one player does is what the other one sees.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
function page(){
 const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
 vm.runInNewContext(s+`
heightAt=ground=()=>0;doorBlocks=()=>false;collideStreet=streetSolid=()=>null;menu=null;started=true;first=false;mode=0;player.x=player.z=20;
// A bare flat place: building the campus twice would only slow this down.
streetPeople=trafficStep=walkVisitors=hauntTick=deepLeaves=swingDoors=policeStep=scooterStep=venueStep=()=>{};route=-1;
globalThis.game={get player(){return player},leap,get roster(){return duo.roster},get remote(){return duo.remote},keys:k=>keys=k,
 room(o){duo=o},news:(a)=>rosterUpdate(duo,a),read:v=>readPeer(duo,v),packet:()=>campusPacket(),step(dt){time+=dt;tick(dt);duoTick(dt)},
 place(x,z,a){player.x=x;player.z=z;player.a=heading=a;player.h=player.v=0},perch(h){perched=true;player.h=h;player.v=0},send(){duoSend=(d,v)=>this.out.push(JSON.stringify(v))},out:[],
 see:seesGuest,feet:guestFeet,lower(h){inBass=true;bassReady=true;bassLower=true;bassHeight=()=>h;bassMove=()=>true;},upper(){inBass=bassReady=bassLower=false},room3(x,z){dorm={third:true,house:true,x,z,floor:()=>6,seat:null}},leave(){dorm=null},
 draw(r){const calls=[],p=person,f=rotateFall;let turns=0;person=(...a)=>{calls.push(a);return p(...a)};rotateFall=(...a)=>{turns=a[6];return f(...a)};batch=[];cam=[r.x+2,ground(r.x,r.z)+2,r.z+3];drawGuest(r);person=p;rotateFall=f;return {step:calls[0][3],go:calls[0][8],h:calls[0][9],turns,fine:batch.length>0&&batch.every(Number.isFinite)}}
};`,context);
 return context.game
}
const me=page(),you=page(),id='bbbbbbbbbbbb',own='aaaaaaaaaaaa';
// The server only takes a packet inside its limits.
const bounds=[1800,1800,1000,7,7,3,4,3,3,1,1,0,1,14,1,1,1,1];
function room(gap){
 you.room({public:true,live:true,roster:new Map(),poll:false,started:0,last:0});me.room(null);
 let wait=0;
 return (seconds,each)=>{for(let t=0;t<seconds;t+=1/60){
  me.step(1/60);wait-=1/60;
  if(wait<=0){wait=gap;const v=me.packet();assert(v.length===18&&v.every((n,i)=>Number.isFinite(n)&&Math.abs(n)<=bounds[i]),'packet '+v);you.news(JSON.parse(JSON.stringify([own,[id,v]])))}
  you.step(1/60);const r=you.roster.get(id);each?.(r,you.draw(r))
 }}
}
const spot=[me.player.x,me.player.z];
for(const gap of [.1,.15,1.1]){
 me.keys({});me.place(...spot,-.9);const go=room(gap);go(gap*3+.5);
 // Standing still: both feet down, from the first moment.
 go(.5,(r,d)=>assert(d.go===0&&d.h===0&&!r.leap.lift&&d.fine,'stands'));
 // Walking: legs move with the ground covered, without freezing or jumping between packets.
 me.keys({KeyW:true});go(gap*3+.6);
 let last=null,frozen=0,frames=0,far=0;
 go(3,(r,d)=>{if(last){frames++;const w=Math.hypot(r.x-last.x,r.z-last.z),c=d.step-last.step;if(c<1e-4)frozen++;far=Math.max(far,w);assert(c>=0&&c<.35)}last={x:r.x,z:r.z,step:d.step};if(gap<1)assert(d.go>.6,'strides '+d.go)});
 assert(frozen<frames*(gap<1?.02:.2)&&far<.12,gap+' frozen '+frozen+'/'+frames+' far '+far);
 // Stopping: the last step ends, and then nothing moves.
 me.keys({});go(gap*2.4+.6);go(.4,(r,d)=>assert(d.go===0,'stopped '+d.go));
 // A jump, then a jump with a flip.
 for(const flip of [false,true]){
  let top=0,turn=0,lift=0;const see=(r,d)=>{top=Math.max(top,d.h);turn=Math.max(turn,Math.abs(d.turns));lift=Math.max(lift,r.leap.lift);assert(d.fine)};
  me.keys({Space:true});go(.1,see);me.keys({});go(.3,see);if(flip){me.keys({Space:true});go(.1,see);me.keys({})}
  go(gap*2+2.4,see);
  assert(top>.9&&top<4.5&&lift===1,gap+' height '+top+' lift '+lift);
  assert(flip?turn>5:turn===0,gap+' turn '+turn);
  go(.3,(r,d)=>assert(d.h===0&&!d.turns&&!r.leap.lift&&d.go===0,'lands'))
 }
}
// On a wall or a bench a visitor stands. Height alone is not a jump.
{const go=room(.1);me.place(...spot,-.9);go(.5);const v=me.packet();v[2]=.46;for(let i=0;i<60;i++){you.news([own,[id,v]]);you.step(1/60)}
 const r=you.roster.get(id),d=you.draw(r);assert(Math.abs(d.h-.46)<.01&&r.leap.lift===0&&d.go===0)}
// On the lower floor of Bass, and in a dorm room: shown there with the feet on that floor, to
// whoever is there too. Pages from before only read that the friend is indoors.
{const go=room(.1);me.place(...spot,-.9);me.lower(-8.5);go(.6);const r=()=>you.roster.get(id);
 assert(r().hidden===1&&r().zone===1&&Math.abs(you.feet(r())+8.5)<.02,'Bass '+you.feet(r()));assert(you.see(r()));
 you.lower(-8.5);assert(you.see(r()));
 me.room3(-31.25,12.4);const news=()=>{const v=me.packet();assert(v.every((n,i)=>Math.abs(n)<=bounds[i]));you.news(JSON.parse(JSON.stringify([own,[id,v]])))};
 news();assert(r().zone===6&&r().X===-31.25&&Math.abs(r().Z-12.4)<1e-6&&Math.abs(r().h-6)<.001);assert(!you.see(r()));
 you.room3(-30,12);assert(you.see(r()));me.leave();me.upper();you.leave();you.upper();news();assert(!r().hidden&&!r().zone&&r().X===spot[0]);
 const v=me.packet();v[10]=1;v[2]=0;you.news([own,[id,v]]);assert(!you.see(r()),'an older page that is indoors stays hidden')}
// A private room, and a friend whose page is older and sends plain numbers.
me.out.length=0;me.send();me.room({live:true,channel:{},sendAt:0,progress:0});you.room({live:true,channel:{},sendAt:1e9,helloAt:1e9,progress:0});
const share=n=>{for(let i=0;i<n;i++){me.step(1/60);for(const m of me.out.splice(0))you.read(m);you.step(1/60)}};
me.place(...spot,-.9);share(30);assert(you.remote);me.keys({Space:true});share(6);me.keys({});let high=0;for(let i=0;i<70;i++){share(1);high=Math.max(high,you.draw(you.remote).h)}assert(high>.9);
you.room({live:true,channel:{},sendAt:1e9,helloAt:1e9,progress:0});let old=[...spot,0,0,3.14159265,0,0,0,0,0,0,0,0,0,0,0,0,0];
for(let i=0;i<60;i++){old[4]=i*1.2345678;you.read(JSON.stringify(old));you.step(1/60);const d=you.draw(you.remote);assert(d.h===0&&!d.turns&&d.go===0)}
console.log('PASS standing, walking, jumping and flipping reach the other player at 7, 10 and 1 updates a second')
