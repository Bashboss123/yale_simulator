// How people walk and run. Each foot lands on its heel, rolls flat, pushes off from the
// toes and swings through, and the knee follows from the length of the leg.
const thigh=.397,ballOfFoot=.15,heelBack=-.09,soleDrop=.123;
// Ankle height above the ground, distance ahead of the hips, and how far the toes point down.
function footRoll(contact,tip){
 // Tip about the toes when they point down and about the heel when they point up.
 const pivot=tip>0?ballOfFoot:heelBack,c=Math.cos(tip),s=Math.sin(tip);
 return [soleDrop*c+pivot*s,contact+pivot*(1-c)+soleDrop*s,tip]
}
function footAt(cycle,side,run,fore,aft){
 const turn=(cycle+(side<0?PI:0))/(2*PI)-.25,u=turn-Math.floor(turn),duty=blend(.6,.38,run);
 const land=blend(-.34,-.06,run),push=blend(.72,.85,run);
 if(u<duty){
  const s=u/duty,down=land*(1-clamp(s/.17,0,1)),up=push*Math.pow(clamp((s-.56)/.44,0,1),1.5);
  return footRoll(blend(fore,-aft,s),down+up)
 }
 // Swing: the heel trails up first, then the shin reaches forward.
 const w=(u-duty)/(1-duty),e=smoothGrade(w),a=footRoll(-aft,push),b=footRoll(fore,land),arc=Math.sin(PI*Math.pow(w,.8));
 return [blend(a[0],b[0],e)+arc*blend(.055,.24,run),blend(a[1],b[1],e)-arc*.03*run,blend(push+.35*Math.sin(PI*Math.min(1,w*2.2)),land,smoothGrade(clamp(w*1.25,0,1)))]
}
// The knee sits in front of the line from hip to ankle.
function kneeAt(hipH,hipF,h,f){
 const dy=h-hipH,df=f-hipF,d=Math.hypot(dy,df)||1,out=Math.sqrt(Math.max(.0004,thigh*thigh-d*d/4));
 return [(hipH+h)/2+out*df/d,(hipF+f)/2-out*dy/d]
}
// Hips ride lowest with both feet down in a walk, and lowest over one foot in a run.
function hipRise(cycle,run){
 return blend(-.03+.02*Math.cos(2*cycle),-.055-.04*Math.cos(2*(cycle-.88*PI)),run)
}
