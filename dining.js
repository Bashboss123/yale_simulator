// Both refectories use their existing tables. Seat normals face the table,
// and the exact arrival point is retained for standing up in narrow aisles.
let refectories=[],heldMeal=null,mealUntil=0;
const mealColours=[[.96,.59,.16],[.29,.61,.23],[.84,.22,.12]];
function mealTray(x,y,z,a,choice,food=true){
 const c=Math.cos(a),s=Math.sin(a);
 const B=(r,h,f,w,l,v,col)=>cube(x+c*r+s*f,y+h,z+s*r-c*f,w,l,v,13,col,a);
 B(0,0,0,.55,.35,.023,[.075,.25,.31]);
 for(const j of [-1,1])B(0,.022,j*.168,.55,.012,.012,[.17,.44,.49]);
 B(-.045,.024,0,.26,.253,.016,[1,.98,.89]);
 B(.192,.025,.073,.092,.092,.143,[.92,.86,.72]);
 B(.192,.168,.073,.081,.081,.005,[.32,.14,.085]);
 B(.134,.026,-.043,.016,.171,.01,[.73,.78,.8]);
 if(food){
  B(-.09,.042,.009,.136,.17,.059,mealColours[choice]);
  for(let j=0;j<3;j++)B(.026,.042,.066*(j-1),.064,.063,.042+j*.009,mealColours[(choice+1+j%2)%3])
 }
}
function furnishDining(){
 refectories=[];
 const commons=halls.find(h=>!h.music);
 function setup(name,at,local,Y,dc){
  const seats=[],counters=[],hall={name,seats,counters,local,dc,guests:[]};
  refectories.push(hall);
  function counter(u,v,across){
   const [x,z]=at(u,v),[X,Z]=at(u+(across?0:1),v+(across?1:0));
   const a=Math.atan2(Z-z,X-x),c=Math.cos(a),s=Math.sin(a);
   counters.push({x,z,a});
   group(x,z);
   const B=(r,h,f,w,l,t,col)=>cube(x+c*r+s*f,Y+h,z+s*r-c*f,w,l,t,13,col,a);
   const bronze=[.67,.47,.24],oak=[.32,.15,.072],stone=[.9,.86,.78],tin=[.46,.52,.53];
   B(0,0,0,4.66,1.2,.91,oak);B(0,.91,0,4.76,1.31,.094,stone);
   for(const k of [-1,1]){
    B(k*2.17,1,0,.045,.045,.86,bronze);
    B(0,.74,k*.605,4.66,.022,.031,bronze);
    B(0,1.737,k*.33,4.27,.061,.066,[2,1.7,1.15])
   }
   B(0,1.804,0,4.58,.79,.079,bronze);
   for(let n=0;n<3;n++){
    const r=(n-1)*.91;
    B(r,1.005,0,.82,.78,.084,tin);
    for(let j=0;j<5;j++)B(r,1.089,(j-2)*.134,.69,.13,.042+.018*(j%2),shade(mealColours[n],1-.068*(j%3)))
   }
   for(const k of [-1,1])for(let i=0;i<8;i++)B(k*1.745,1.005+.033*i,0,.59,.43,.029,i%2?stone:[.13,.31,.3]);
  }
  // Davenport's tables stand across the hall, with three chairs on each long side.
  function crossTable(u,v,index){
   for(const side of [-1,1])for(let j=-1;j<=1;j++)place(at(u+side*.83,v+j*1.08),at(u,v+j*1.08),index*13+j+side+100)
  }
  function place([x,z],[X,Z],seed){
   const a=Math.atan2(X-x,z-Z);
   if(seed%7<2){
    hall.guests.push({x,z});
    group(x,z);
    castMember(x,z,a,['eat','talk','eat','sip','eat'][seed%5],{sit:.52,table:.9,tray:false,woman:seed%3===0?1:0,coat:colors[seed%colors.length],tone:skins[seed%skins.length],hair:hairs[(seed+1)%hairs.length],when:()=>diningHere()===hall});
    mealTray(x+.63*Math.sin(a),Y+.91,z-.63*Math.cos(a),a,seed%3)
   }else seats.push({x,z,a,h:.52,dining:name})
  }
  function table(u,v,n,index){
   for(const side of [-1,1])for(let j=-n;j<=n;j++){
    const U=u+j*.94;place(at(U,v+side*1.1),at(U,v),index*13+j+side+100)
   }
  }
  let n=0;
  if(dc){
   counter(44.9,7.5,false);
   dcHall.obstacles.push([44.9,7.5,2.56,.89]);
   for(const [u,v] of dcTables)crossTable(u,v,n++)
  }else{
   for(const d of annexStations){
    const [x,z]=at(d,-19.52);
    counters.push({x,z,a:Math.atan2(commons.dz,commons.dx)})
   }
   for(const d of [24,34,44,54,64,74])for(const off of [-8.4,-4.1,4.1,8.4])table(d,commons.mid+off,3,n++)
  }
 }
 if(commons)setup('Commons',commons.pos,commons.local,commons.floor(18),false);
 if(dcHall)setup('Davenport',dcHall.at,dcRoomLocal,dcHall.level,true)
}
function diningHere(){
 if(mode||driving||player.rooftop||inBass||below||sequence||!started)return null;
 const {x,z}=player;
 if(!sciAway&&steepPass(x,z)>0)return steep;
 for(const hall of refectories){
  if(hall.dc){
   const p=hall.local(x,z);
   if(p&&p[0]>dcSplit&&p[1]>.3)return hall
  }else if(hallAt(x,z)?.name===hall.name&&hall.local(x,z)[0]>16)return hall
 }
 return null
}
function carryingTray(){return !!heldMeal&&heldMeal.eaten===undefined&&!resting&&heldMeal.hall===diningHere()?.name}
function diningBoost(){return !mode&&!driving&&time<mealUntil?1.12:1}
function diningStatus(){
 if(carryingTray())return heldMeal.name+' · Find a seat';
 return time<mealUntil?'Energized · '+Math.ceil(mealUntil-time)+'s':''
}
function drawTray(){
 if(!started||menu||!heldMeal)return;
 const p=player,a=resting?.dining?p.a:first?heading:p.a;
 const sat=resting?.tray===heldMeal;
 if(!sat&&!carryingTray())return;
 const f=sat?.63:.475;
 mealTray(p.x+Math.sin(a)*f,ground(p.x,p.z)+p.h+(sat?.914:1.063),p.z-Math.cos(a)*f,a,heldMeal.choice,!sat||time<heldMeal.eaten+1.6)
}
function diningSeat(hall){
 let best=1.83,seat;
 for(const b of hall.seats){
  const dx=b.x-player.x,dz=b.z-player.z,len=Math.hypot(dx,dz);
  if(len<best&&dx*Math.sin(b.a)-dz*Math.cos(b.a)>.15){best=len;seat=b}
 }
 return seat
}
function diningAction(){
 if(resting||player.h>.08)return '';
 const hall=diningHere();if(!hall)return '';
 for(const {x,z,a} of hall.counters){
  const dx=player.x-x,dz=player.z-z;
  if(hall.name==='Commons'&&hall.local(player.x,player.z)[1]>-17.45)continue;
  if(Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<3.3&&Math.abs(dx*Math.sin(a)-dz*Math.cos(a))<2.37)return 'Choose a meal'
 }
 if(diningSeat(hall))return carryingTray()?'Sit and eat':'Sit at table';
 return ''
}
function diningMenu(hall){
 const hr=Number(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
 const [period,...items]=hall===steep?['Café','Latte & croissant','Matcha & fruit bowl','Chai & caprese sandwich']:hr>=5&&hr<11?['Breakfast','Brioche French toast','Avocado toast','Yogurt & berries']:
 hr>=11&&hr<16?['Lunch','Chicken shawarma','Falafel bowl','Tomato basil soup']:
 hr>=16&&hr<21?['Dinner','Roast salmon','Pesto pasta','Braised short ribs']:
 ['Late night','Grilled cheese','Veggie wrap','Pepperoni pizza'];
 panel('dining',hall.name+' · '+period,'<p>Choose a tray, then take it to an open seat. Eating gives you 12% faster movement on foot for two minutes.</p>'+items.map((name,i)=>'<button style="display:block;width:100%;margin:10px 0;padding:15px;text-align:left" id="meal'+i+'">'+name+'</button>').join('')+'<footer><button id="leaveCafe">Back</button></footer>');
 $('leaveCafe').onclick=closePanel;
 items.forEach((name,choice)=>$('meal'+choice).onclick=()=>{
  heldMeal={hall:hall.name,name,choice};closePanel();toast(name+' · Walk to a table and press F to eat',4200)
 })
}
function useDining(action){
 if(!['Choose a meal','Sit and eat','Sit at table'].includes(action))return false;
 const hall=diningHere();if(!hall)return false;
 if(action==='Choose a meal'){diningMenu(hall);return true}
 const b=diningSeat(hall);if(!b)return false;
 const eat=carryingTray();
 resting={...b,returnX:player.x,returnZ:player.z};
 Object.assign(player,{x:b.x,z:b.z,a:b.a,h:0,s:0,v:0});stride=0;heading=b.a;look=-.42;
 if(eat){
  if(surviving()&&!termSave.end){termSave.food=100;saveTerm()}
  resting.tray=heldMeal;mealUntil=time+120;heldMeal.eaten=time;
  toast(heldMeal.name+' · Energized for 2 minutes',3600)
 }
 return true
}
