// Sterling's uncatalogued room. Nothing here reads or writes the quest save.
const nightCases=[
 [-11,56,'The unsigned thesis','A note in the margin reads, “I have dedicated this work to the person I would have been if I had started it on time.”'],
 [-11,67,'The register of borrowed hours','A single name fills every line. Each time the borrower renews, the ink looks a little more like your handwriting.'],
 [6.8,66,'The last return slip','You find tomorrow’s date on the slip. Beneath it, someone has stamped the words “READER OVERDUE.”']
];
const nightProps=[];
let nightRead=0;
function stackObstacles(){return smlTier===nightTier?nightProps:smlStackProps}
function nightCaseAt(x,d){return nightCases.findIndex(([u,v])=>Math.hypot(u-x,v-d)<2)}
function secretAction(){
 if((smlTier!==nightTier&&smlTier!==14)||smlHere()!==8)return '';
 const [x,d]=smlXY(player.x,player.z);
 if(smlTier===14)return Math.hypot(x-2,d-69.6)<2?'Pull the gilt atlas':'';
 if(nightCaseAt(x,d)>=0)return 'Read manuscript';
 return Math.hypot(x-2,d-67.4)<2?'Inspect the orrery':''
}
function secretUse(){
 const action=secretAction();if(!action)return;
 if(smlTier===14){
  smlTier=nightTier;
  [player.x,player.z]=naveXY(2,56);
  player.h=player.v=player.s=0;
  heading=player.a=Math.atan2(naveFrame.uz,naveFrame.ux);look=.03;
  toast('Floor Ø · The Night Archive   •   L for the floor plan',5000);
  return
 }
 const index=nightCaseAt(...smlXY(player.x,player.z));
 if(index>=0){
  nightRead|=1<<index;
  const [,,title,note]=nightCases[index];
  panel('sml',title,'<p>'+note+'</p><p>'+nightCases.filter((_,i)=>nightRead&(1<<i)).length+' / 3 manuscripts read · '+(nightRead===7?'The orrery clicks.':'A brass cog turns.')+'</p>')
 }else{
  panel('sml','The orrery',nightRead===7?
   '<p>The planets line up. A tiny brass drawer slides open. Inside is a library card bearing your name, issued one hundred years from now.</p><p><b>Night Archive · Reader Ø01</b></p><p>“Please return yourself by sunrise.”</p>':
   '<p>Three gears, each engraved with an open book. The mechanism is waiting.</p>')
 }
}
function buildNightArchive(B,P,slab,book){
 const gold=[.94,.63,.22],lit=[2.3,1.7,.72],teal=[.052,.24,.22],oak=[.28,.115,.062],blue=[.058,.095,.17],paper=[1.22,1.09,.82];
 // A single atlas sticking out of a shallow bookcase at the end of 7M.
 const top=.04+14*2.78;
 book(2,69.69,top,2.44,.36,oak);
 B(2,69.43,top+1.09,.22,.21,.58,lit);
 for(const h of [1.12,1.23,1.55,1.61])B(2,69.311,top+h,.23,.03,.034,oak);
 B(2,69.4,top+2.16,1.14,.18,.073,lit);
 const y=.04+nightTier*2.78;
 nightProps.length=0;
 const block=(x,d,w,l)=>nightProps.push([x,d,w/2+.1,l/2+.1]);
 slab(-14.8,53,24.8,17,y,blue);slab(-14.8,53,24.8,17,y+5.6,blue);
 for(const x of [-14.74,9.94])B(x,61.5,y,.12,17,5.6,blue);
 for(const d of [53.06,69.94])B(-2.4,d,y,24.8,.12,5.6,blue);
 for(const s of [-1,1]){
  const x=2+s*2.68;
  B(x,56,y,.47,3,2.63,oak);block(x,56,.47,3);
  for(const k of [-1,1])B(x-s*.25,56+k*.58,y,.07,1.12,2.24,teal);
  B(x-s*.29,56,y+2.26,.08,2.43,.12,lit);
  smlSign(P,47,x-s*.305,56,y+1.67,true,s,2.29);
  slab(2+s*1.23,54,.05,14,y+.04,gold);
  slab(-13,61+s*1.23,15,.05,y+.04,gold)
 }
 slab(.8,54,2.4,14,y+.018,teal);slab(-13,59.8,13.8,2.4,y+.021,teal);
 for(const x of [-14,-7,-3,5,9.2])for(const d of [56.6,66.1]){
  const length=4.7;block(x,d,.7,length);
  for(let k=0;k<2;k++)book(x,d,y+k*2.17,.62,length,oak);
  for(const h of [0,2.12,4.31])B(x,d,y+h,.75,length+.09,.086,gold);
  for(const s of [-1,1])B(x,d+s*2.35,y,.76,.115,4.44,oak)
 }
 // Pendant lanterns between the high double ranges.
 for(const x of [-11,-5,2,7])for(const d of [56,61,66]){
  B(x,d,y+4.77,.042,.042,.83,gold);B(x,d,y+4.17,.28,.28,.6,lit);
  for(const h of [4.09,4.75])B(x,d,y+h,.43,.43,.08,gold)
 }
 for(const [x,d] of nightCases){
  block(x,d,1.26,.91);
  B(x,d,y,.8,.63,.98,oak);B(x,d,y+.98,1.26,.91,.09,gold);
  B(x,d,y+1.07,.94,.66,.055,teal);
  for(const s of [-1,1]){
   B(x+s*.215,d,y+1.125,.411,.59,.07,paper);
   for(let j=0;j<7;j++)B(x+s*.215,d+.2-j*.059,y+1.2,.3,.013,.005,oak);
   B(x+s*.562,d+.37,y+1.07,.058,.058,.24,paper);
   B(x+s*.562,d+.37,y+1.31,.043,.043,.1,lit)
  }
 }
 // Brass armillary on a carved plinth. Three tilted orbits circle its sun.
 block(2,67.4,1.54,1.54);
 for(const [h,w,v,c] of [[0,1.54,.23,gold],[.23,1.16,.56,oak],[.79,1.31,.09,gold],[.88,.09,1.27,gold],[2.03,.37,.37,lit]])B(2,67.4,y+h,w,w,v,c);
 for(let k=0;k<3;k++){
  const r=.71+.26*k,angle=k*.88-.73;
  const V=(a,b)=>P(2+Math.cos(a)*b,67.4+Math.cos(angle)*Math.sin(a)*b,y+2.21+Math.sin(angle)*Math.sin(a)*b);
  for(let j=0;j<48;j++){
   const a=j*PI/24,b=a+PI/24;
   quad(V(a,r),V(b,r),V(b,r+.052),V(a,r+.052),13,gold)
  }
  const a=1.2+2.1*k;
  B(2+Math.cos(a)*r,67.4+Math.cos(angle)*Math.sin(a)*r,y+2.11+Math.sin(angle)*Math.sin(a)*r,.2,.2,.2,k===1?paper:gold)
 }
}
