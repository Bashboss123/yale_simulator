// Expressions. A face is a few numbers: how far each eye is open, where the eyes look,
// brow height and frown, how wide the mouth smiles and how far it opens.
const eyeColors=[[.17,.095,.05],[.1,.055,.035],[.24,.34,.42],[.25,.3,.17]];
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
// Draw it on a head whose neck is at height y and whose middle is at f (see headShape).
function drawFace(q,y,f,{tube,ball,loft,tone,hairColor,st,near,far,female,iris,lips,bright}){
 const dim=.5+.5*clamp((tone[0]+tone[1]+tone[2])/2,0,1),lipShade=lips||[tone[0]*.8,tone[1]*.6,tone[2]*.6],dark=[.03,.026,.025],white=[.8*dim,.79*dim,.77*dim],lid=shade(tone,.87),lash=[.045,.035,.032],color=iris||eyeColors[Math.floor(Math.abs(hairColor[0]*31+tone[1]*17)*7)%(hairColor[0]>.3?4:2)];
 const browShade=hairColor[0]+hairColor[1]+hairColor[2]>1.4?shade(hairColor,.62):shade(hairColor,.9);
 for(const k of [-1,1]){
  const x=k*.058,o=q.lid,open=Math.min(1.25,o),up=.0175*open,ey=y+.163,ex=x+.0085*q.look,eh=ey+.004*q.rise*Math.min(1,o)-.0012;
  if(far){st.plain=true;tube([x-.017,ey,f+.133],[x+.017,ey,f+.133],.009,.009,dark);st.plain=false;continue}
  // The eyeball lies between two lids. The iris is mostly covered at the top, as at rest.
  st.plain=true;
  if(near)ball(x,ey,f+.1175,.0275,Math.max(.003,up),.0125,white,12);
  else tube([x-.022,ey,f+.124],[x+.022,ey,f+.124],.0115,.0115,white);
  if(o>.15){
   const r=Math.min(.0128,up*1.02);
   if(near)ball(ex,eh,f+.1262,.0128,r,.0052,color,12);else tube([ex,eh-r,f+.131],[ex,eh+r,f+.131],.011,.011,dark);
   if(near){ball(ex,eh,f+.1293,.0066,Math.min(.0066,r*.7),.0028,dark,9);ball(ex-.0042,eh+.0048*Math.min(1,o),f+.1312,.0024,.0026,.0012,[1.2,1.2,1.2],5)}
  }
  st.plain=false;
  if(near){
   const arc=(t,h,z)=>[x+k*t*.0285,ey+h*(1-t*t)-.0035*(t<0?1:0)*t*t+.002*(t>0?1:0)*t*t,f+z-.006*t*t-.004*Math.max(0,t)],n=4;
   for(let j=0;j<n;j++){
    const a=-1+2*j/n,b=-1+2*(j+1)/n;
    // Upper lid with its lashes, the crease above it and the lower lid.
    tube(arc(a,up+.004,.1275),arc(b,up+.004,.1275),.0052,.0052,lid,6);
    st.plain=true;tube(arc(a,up,.1318),arc(b,up,.1318),female?.0026:.0018,female?.0026:.0018,lash,5);st.plain=false;
    tube(arc(a,-up-.0025+.003*clamp(q.smile,0,1),.1262),arc(b,-up-.0025+.003*clamp(q.smile,0,1),.1262),.0036,.0036,shade(tone,.93),6)
   }
   if(female){st.plain=true;tube(arc(.85,up*.6,.131),[x+k*.035,ey+.0085,f+.1195],.0022,.0006,lash,5);st.plain=false}
  }
  const lift=.011*q.brow+(k>0?.009:-.005)*q.tilt,inner=-.012*q.knit,h=y+(female?.2045:.2)+lift,B=female?.0046:.0062;
  if(near){
   const p=[[k*(.027-.004*Math.max(0,q.knit)),h-.003+inner,f+.129],[k*.046,h+.004+.4*inner,f+.1285],[k*.066,h+.0065,f+.1215],[k*.088,h-.003-.15*inner,f+.105]];
   for(let j=0;j<3;j++)tube(p[j],p[j+1],B*[.8,1.1,.95][j],B*[1.1,.95,.4][j],browShade,6)
  }else tube([k*.03,h+inner,f+.127],[k*.084,h,f+.107],.0065,.005,browShade)
 }
 if(far)return;
 // The mouth is a curve between its corners, with teeth and a lower lip once it opens.
 const half=.031+.008*Math.max(0,q.smile)+.007*q.wide,open=.017*Math.max(0,q.open),corner=.0035+.0085*q.smile,base=.0655-.0025*q.smile,Z=f+(female?.1455:.1475);
 const at=(t,up)=>[t*half,y+base+corner*t*t+up*(1-t*t),Z-.0125*t*t*(half/.034)];
 if(near&&open>.0015){
  st.plain=true;ball(0,y+base-open*.25+corner*.25,Z-.006,half*.86,open*.72+.002,.0085,[.16,.045,.04],10);
  if(open>.003){const r=Math.min(.005,open*.42),t=j=>{const p=at(j,open*.2);return [p[0],p[1]+open*.2,p[2]-.0012]};for(const [a,b] of [[-.72,-.3],[-.3,.3],[.3,.72]])tube(t(a),t(b),r*(a<-.5?.6:1),r*(b>.5?.6:1),[.86*dim,.85*dim,.81*dim],6)}
  if(open>.009)ball(0,y+base-open*.62,Z-.003,half*.46,.0035,.0055,[.6,.25,.24],6);
  st.plain=false
 }
 if(!near){tube(at(-1,0),at(0,0),.0035,.0042,lipShade,5);tube(at(0,0),at(1,0),.0042,.0035,lipShade,5);return}
 // Upper lip with its bow, fuller lower lip, and the shadow line between them.
 const n=3,full=female?1.18:.9,soft=lips?lips:lipShade;
 st.plain=true;
 for(const k of [-1,1])for(let j=0;j<n;j++){
  const a=k*j/n,b=k*(j+1)/n,U=t=>open*.55+.0042*full*(1-.25*(Math.abs(t)<.1?1:0)),D=-open*.95-.0052*full,R=t=>Math.sqrt(Math.max(.02,1-t*t));
  tube(at(a,U(a)),at(b,U(b)),.0046*full*R(a),.0046*full*R(b),shade(soft,.92),6);
  tube(at(a,D),at(b,D),.0058*full*R(a),.0058*full*R(b),soft,6);
  if(open<=.0015)tube([at(a,0)[0],at(a,0)[1],at(a,0)[2]+.0032],[at(b,0)[0],at(b,0)[1],at(b,0)[2]+.0026],.0014,.0012,shade(soft,.45),4)
 }
 st.plain=false;
}
