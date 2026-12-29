// Expressions. A face is a few numbers: how far each eye is open, where the eyes look,
// brow height and frown, how wide the mouth smiles and how far it opens.
const calmFace={lid:1,look:0,rise:0,brow:0,tilt:0,knit:0,smile:0,open:0,wide:0};
const faceKinds={
 calm:{},
 smile:{smile:1,brow:.25,lid:.88},
 grin:{smile:1.35,open:.42,wide:.7,brow:.4,lid:.8},
 curious:{brow:.75,tilt:.55,smile:.35,lid:1.12},
 think:{look:.75,rise:.7,brow:.25,tilt:.4,knit:.25,smile:-.35},
 focus:{knit:.6,rise:-.6,lid:.74,smile:-.25},
 squint:{knit:.8,lid:.48,smile:-.5,brow:-.3},
 effort:{knit:.55,lid:.82,open:.34,wide:.25,smile:.1},
 beam:{smile:1.4,open:.5,wide:.85,brow:.35,lid:.86},
 thrill:{brow:1.1,lid:1.28,open:.75,wide:.55,smile:1.1},
 shock:{brow:1.35,lid:1.42,open:.95,wide:-.35,smile:-.4,knit:-.35},
 sad:{brow:.35,knit:-.9,smile:-1.2,lid:.8,rise:-.4},
 yawn:{lid:.1,open:1.25,wide:-.2,brow:.7,knit:.2},
 sing:{open:.62,wide:-.45,brow:.55,knit:-.25},
 pant:{open:.4,wide:.1,brow:.2,knit:-.15,lid:.9}
};
const faceTraits=Object.keys(calmFace);
// What people drift between when nothing in particular is going on.
const idleFaces=['calm','smile','calm','curious','think','calm','smile','focus'];
function faceNumber(n){const v=Math.sin(n*127.1)*43758.55;return v-Math.floor(v)}
function mixFaces(a,b,t){
 const q={};for(const k of faceTraits)q[k]=blend(a[k]??calmFace[k],b[k]??calmFace[k],t);return q
}
// Each person changes expression every few seconds, at their own times.
function idleFace(seed,list=idleFaces){
 const t=(time+seed*31)/(4.6+2.4*faceNumber(seed+.3)),n=Math.floor(t),pick=i=>faceKinds[list[Math.floor(faceNumber(seed*9.7+i)*list.length)]];
 return mixFaces(pick(n-1),pick(n),smoothGrade(clamp((t-n)*9,0,1)))
}
// The main character reacts to what the player is doing.
let heroMood=null,heroMoodAt=-1;
function heroFace(){
 const p=player,running=mode===0&&stride>1.05,air=mode===0&&!p.supported&&p.h>.12;
 const want=sequence?.officer?'shock':air?p.v<-7?'shock':'thrill':petTimer>0?'smile':running?'effort':weather===2&&!snowfall&&!underRoof(cam)&&menu!=='custom'?'squint':null;
 const goal=want?faceKinds[want]:idleFace(.37,['calm','calm','smile','calm','curious']);
 const step=heroMoodAt<0?1:1-Math.exp(-9*Math.min(.1,Math.max(0,time-heroMoodAt)));heroMoodAt=time;
 return heroMood=mixFaces(heroMood||calmFace,goal,heroMood?step:1)
}
function faceOf(look,pose,runner,hero){
 const seed=look?.beat??.7;let q;
 if(pose?.face)q=mixFaces(calmFace,faceKinds[pose.face],1);
 else if(runner)q=mixFaces(faceKinds.thrill,faceKinds.effort,.5+.5*Math.sin(time*1.7));
 else if(hero)q=heroFace();
 else if(pose?.run)q=mixFaces(faceKinds.pant,faceKinds.effort,.5+.5*Math.sin(time*.9+seed));
 else if(pose?.talk)q=mixFaces(idleFace(seed,['smile','curious','calm','smile']),faceKinds.curious,.35+.35*Math.sin(time*2.3+seed));
 else if(look?.warm)q=pose?.smile?mixFaces(faceKinds.grin,faceKinds.beam,.5+.5*Math.sin(time*.7)):idleFace(seed,['smile','beam','smile','curious']);
 else if(pose?.smile)q=mixFaces(faceKinds.smile,faceKinds.grin,clamp(1.6*Math.sin(time*.8+seed*5)-.9,0,1));
 else if(weather===2&&!snowfall&&!pose?.sit&&!underRoof(cam))q=mixFaces(idleFace(seed),faceKinds.squint,.75);
 else if(campusSky?.night>.6&&(time+seed*17)%47<2.6)q=mixFaces(calmFace,faceKinds.yawn,Math.sin(PI*((time+seed*17)%47)/2.6));
 else q=idleFace(seed);
 // Eyes jump from one thing to the next, and lead a turn of the head.
 const n=Math.floor((time+seed*13)/1.3);
 q.look=clamp(q.look+(hero?.45:.7)*(faceNumber(seed+n)-.5)+.55*(pose?.gaze||0),-1,1);
 q.rise=clamp(q.rise+.35*(faceNumber(seed*3+n)-.5),-1,1);
 if(pose?.sleep)q.lid=.06;
 else{const b=(time+seed)%4.73-4.57;if(b>0)q.lid*=Math.abs(b-.08)/.08;q.lid=Math.max(.06,q.lid)}
 if(pose?.talk){const w=Math.abs(Math.sin(time*9+seed*7)*Math.sin(time*3.1));q.open=.12+.62*w;q.wide=.3*Math.sin(time*5.3+seed)}
 return q
}
// Draw it on a head whose neck is at height y and whose middle is at f.
function drawFace(q,y,f,{tube,ball,tone,hairColor,near,iris,lips,bright}){
 const lipShade=lips||shade(tone,.49),dark=[.035,.031,.03],white=[.92,.95,.96],lid=shade(tone,.8);
 for(const k of [-1,1]){
  const x=k*.056,o=q.lid,low=.151-.004*(1-Math.min(1,o)),ex=x+.0078*q.look,ey=y+low+.0052*q.rise*Math.min(1,o);
  ball(x,y+low,f+.132,.023,Math.max(.004,.018*o),.009,white);
  if(o>.12){
   ball(ex,ey,f+.14,.012,Math.min(.017,.0175*o),.007,iris||dark);
   if(iris&&near)ball(ex,ey,f+.1445,.0066,Math.min(.0085,.0088*o),.0045,dark,7);
   if(near)ball(ex-.004,ey+.008*Math.min(1,o),f+.146,.0036,.004,.003,white,5)
  }
  if(near){
   // The upper lid follows the eye, and the lower lid lifts with a smile.
   const h=y+low+Math.max(.005,.0185*o);
   tube([x-k*.021,h-.006,f+.137],[x,h,f+.1395],.0042,.0042,lid,5);tube([x,h,f+.1395],[x+k*.022,h-.007,f+.128],.0042,.0035,lid,5);
   if(q.smile>.5)tube([x-k*.016,y+low-.017*Math.min(1,o)-.002,f+.138],[x+k*.018,y+low-.015*Math.min(1,o)-.001,f+.13],.0036,.0036,lid,5)
  }
  const lift=.011*q.brow+(k>0?.009:-.005)*q.tilt,inner=-.012*q.knit;
  if(near){
   const mid=y+.195+lift+.35*inner;
   tube([k*(.033-.004*Math.max(0,q.knit)),y+.193+lift+inner,f+.137],[k*.058,mid+.002,f+.13],.0075,.0078,hairColor);
   tube([k*.058,mid+.002,f+.13],[k*.085,y+.188+lift*.7-.15*inner,f+.111],.0078,.005,hairColor)
  }else tube([k*.033,y+.193+lift+inner,f+.136],[k*.084,y+.19+lift*.7,f+.111],.008,.006,hairColor)
 }
 // The mouth is a curve between its corners, with teeth and a lower lip once it opens.
 const half=.03+.009*Math.max(0,q.smile)+.008*q.wide,open=.017*Math.max(0,q.open),corner=.0065+.0085*q.smile,base=.065-.0025*q.smile;
 const at=(t,up)=>[t*half,y+base+corner*t*t+up*(1-t*t),f+.1425-.0105*t*t*(half/.034)];
 if(near&&open>.0015){
  ball(0,y+base-open*.25+corner*.25,f+.1345,half*.86,open*.72+.002,.0085,[.24,.055,.05],10);
  if(bright&&open>.003)for(let j=-3;j<=3;j++){const p=at(j*.27,open*.12);ball(p[0],p[1],p[2]-.0015,half*.16,open*.4,.004,white,6)}
  else if(open>.0055)ball(0,y+base+open*.42+corner*.2,f+.1395,half*.6,Math.min(.0042,open*.32),.005,white,6);
  if(open>.009)ball(0,y+base-open*.62,f+.1375,half*.46,.0035,.0055,[.72,.3,.29],6)
 }
 const n=near?3:1,rim=bright?.45:.75;
 for(const k of [-1,1])for(let j=0;j<n;j++){
  tube(at(k*j/n,open*rim),at(k*(j+1)/n,open*rim),.004-.0008*j/n,.004-.0008*(j+1)/n,lipShade,5);
  if(near&&open>.0015)tube(at(k*j/n,-open*.95),at(k*(j+1)/n,-open*.95),.0048,.0042,lips?shade(lips,1.12):shade(tone,.68),5)
 }
 // Cheeks round out in a smile.
 if(near&&q.smile>.55)for(const k of [-1,1])ball(k*.083,y+.098+.004*q.smile,f+.101,.021,.014,.012*Math.min(1.2,q.smile),shade(tone,1.03),8)
}
