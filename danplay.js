// The original quest mask is the entitlement, including saves from before
// Dan was playable. A new session starts as the student's chosen avatar.
let danSelected=false;
function danActive(){
 return danSelected&&questBits===questFull&&started&&mode===0&&!driving&&!sequence&&!duel&&menu!=='custom'
}
function visibleRoamers(){
 return danActive()?roamers.filter(v=>v.i!==0):roamers
}
function danToggle(){
 if(questBits!==questFull)return toast('Complete all eight challenges to play as Handsome Dan.');
 if(!started||sequence||duel||bkRide)return;
 if(!danSelected&&(mode!==0||driving))return toast('Switch to walking to play as Handsome Dan.');
 petTimer=0;danSelected=!danSelected;
 if(danSelected){
  first=false;
  if(mapTarget===0)mapTarget=-1;
  look=Math.min(look,-.095)
 }
 armLength=Infinity;
 toast(danSelected?'Handsome Dan · Shift to run · Space to jump · P to switch back':'Student · P to play as Dan',3700)
}
function drawPlayableDan(p){
 // Double the student's gait frequency. In the air paws tuck in and
 // follow the actual elevation, including rooftops and bench seats.
 const air=p.h>.01&&!perched&&!(p.rooftop&&p.supported);
 drawDan(p.x,p.z,p.a,phase*2.25,air?.28:stride,resting?1:0,resting?resting.h:p.h)
}
