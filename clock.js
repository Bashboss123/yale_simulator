// Solar position for New Haven. UTC drives the geometry, Eastern time drives
// the clock. NOAA fractional-year approximation (gml.noaa.gov/grad/solcalc).
const eastern=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit',hour12:true});
let campusSky,clockMinute=-1,weatherSummary='Checking weather…';
function solarSky(ms){
 const date=new Date(ms),year=date.getUTCFullYear(),start=Date.UTC(year,0,1);
 const g=2*Math.PI*(ms-start-43200000)/(Date.UTC(year+1,0,1)-start);
 const {sin,cos}=Math,deg=Math.PI/180,lat=41.31*deg;
 const eq=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g));
 const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g);
 const hour=((ms%86400000/60000+eq)/4-72.93-180)*deg;
 const east=-cos(dec)*sin(hour),up=sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(hour);
 const south=sin(lat)*cos(dec)*cos(hour)-cos(lat)*sin(dec);
 const alt=Math.asin(clamp(up,-1,1))/deg;
 const stops=[
  [-12,[.45,.53,.70],[.027,.054,.124],[.115,.164,.253]],
  [-6,[.58,.65,.83],[.08,.136,.284],[.38,.412,.575]],
  [-1,[.87,.75,.79],[.21,.24,.48],[.95,.564,.432]],
  [5,[1.19,.895,.745],[.254,.414,.692],[1,.785,.61]],
  [11,[1.16,.985,.835],[.215,.455,.755],[.97,.865,.755]],
  [24,[1.13,1.065,.974],[.19,.51,.81],[.86,.914,.956]]
 ];
 let i=1;while(i<stops.length-1&&alt>stops[i][0])i++;
 const a=stops[i-1],b=stops[i],k=easeAt(alt,a[0],b[0]);
 const color=j=>a[j].map((v,n)=>blend(v,b[j][n],k));
 const divisor=Math.max(.295,up);
 return {alt,dir:[east,up,south],slope:[east/divisor,south/divisor],
  sun:color(1),zen:color(2),fog:color(3),strength:easeAt(alt,0,9),night:1-easeAt(alt,-9,2),
  phase:alt<-12?'Night':alt<-.83?(east>0?'Dawn':'Dusk'):alt<7?(east>0?'Morning':'Evening'):'Daylight',
  label:eastern.format(date)}
}
// The light to play in: New Haven's own right now, or a time of day that stays put.
// A chosen light also comes with fair weather. The clock always shows the real time.
const lightNames=['Morning','Afternoon','Golden hour','Night'];
let lightPick=0;
try{const v=Number(localStorage.yaleLight);if(localStorage.yaleLight!==undefined&&[-1,0,1,2,3].includes(v))lightPick=v}catch{}
function lightMoment(ms,pick){
 // Solar noon in New Haven is close to 16:52 UTC. Search outward from it for the height wanted.
 // A chosen season brings its own sun, higher in summer than in winter.
 if(seasonPick>=0){const day=[[3,28],[6,1],[9,14],[0,15]][seasonPick];ms=Date.UTC(new Date(ms).getUTCFullYear(),...day,12)}
 const noon=ms-ms%86400000+61200000,want=[37,30,7,-24][pick],way=pick?1:-1;
 let best=noon;for(let i=pick===1?10:0;i<130;i++){best=noon+way*i*300000;if(solarSky(best).alt<=want)break}
 return best
}
function lightLabel(){
 const text='Light · '+(lightPick<0?'Live':lightNames[lightPick]);
 for(const id of ['lightBtn','lightHome']){const b=$(id);if(b)b.textContent=text}
}
function changeLight(){
 lightPick=lightPick>2?-1:lightPick+1;
 try{localStorage.yaleLight=String(lightPick)}catch{}
 clockMinute=-1;applyWeather();syncClock();lightLabel();weatherLabel(weatherSummary)
}
function syncClock(ms=Date.now()){
 const minute=Math.floor(ms/60000);
 if(clockMinute===minute)return;
 clockMinute=minute;campusSky=solarSky(ms);
 if(lightPick>=0)campusSky={...solarSky(lightMoment(ms,lightPick)),label:campusSky.label};
 $('clockText').textContent=campusSky.label;
 $('light').title='New Haven · '+campusSky.label+' ET · '+(lightPick<0?'live light':lightNames[lightPick]+' light')+'. Click to change the light';
 $('light').setAttribute('aria-label',$('light').title);
 $('localSky').textContent=campusSky.label+' ET · '+weatherSummary
}
