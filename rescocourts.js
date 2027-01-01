// Courtyards of the residential colleges, laid out from the 2023 state aerial photograph and
// the college plans and photographs listed in resco.js. Places are in each college's own
// directions (see rescoFrame). In a court, later surfaces lie over earlier ones, and
// whatever a building covers is left out. Planting under trees and in deep shade on the
// photograph is estimated.
// A shape is a rectangle [u0,v0,u1,v1], a polygon {p}, an ellipse {e:[u,v,ru,rv]} or a
// walk {w,l} of a given width along a line.
const courtStone={flag:[107,[1.16,1.17,1.14],3.1],blue:[107,[.86,.93,1.0],3.1],brick:[108,[.72,.46,.38],2.6],cobble:[106,[.58,.56,.55],1.5],gravel:[106,[1.12,1.04,.90],.55]};
const rescoCourts=[
 {k:'br',box:[-43.9,-36.8,44.4,5.8],base:'lawn',on:[['flag',[-29.6,-33.9,-17.6,-32.3]],['flag',[-25.4,-35.4,-23.2,-31]],
  ['flag',[-31,-31.3,37.4,-28.7]],['flag',[-41.5,-26,-36.2,-4]],['flag',{p:[[-36.2,-28],[-31,-31.3],[-30,-28.7],[-33.4,-19],[-34,-9],[-36.2,-9]]}],
  ['flag',{w:2.2,l:[[-34,-1],[-33.8,-9],[-31.6,-16],[-27.6,-21.4],[-21,-26],[-14,-28.7],[-8,-30]]}],['flag',{w:2.2,l:[[8,-30],[14,-28.7],[21,-26],[27,-21.4],[31.4,-15],[33.6,-8],[34,-1]]}],
  ['flag',[-12.2,-36.8,-9,-28]],['flag',[10.1,-36.8,13.3,-28]],['flag',[32.7,-29,35.4,-1]],['blue',[35.4,-21.5,39.8,-17]],['flag',[-44,-2.5,44.5,-.5]],['flag',{e:[33.8,-1.8,3.1,3.1]}]],
  beds:[[-33,.6,-6,2.1],[5,.6,31,2.1],[36,-27.6,39.8,-23],[36,-15,39.6,-3]],
  benches:[[-6,-30.9,1],[0,-30.9,1],[6,-30.9,1],[37.6,-21,1],[37.6,-17.5,-1]],tables:[[-38.8,-23],[-38.8,-16],[-38.8,-8]],
  trees:[[-27,-7,17],[23,-8,15],[-14,-23,11],[15.5,-22,11],[-8,-5,11],[8,-5,11],[-5,-34,5.5],[5,-34,5.5]]},
 {k:'br',box:[-40.2,12.2,-20.3,27.2],base:'blue',on:[['flag',{w:2.3,l:[[-33,14.5],[-37.4,24.5]]}],['flag',{w:2.3,l:[[-33,14.5],[-24.6,24.5]]}],['flag',{e:[-33,14.7,2.4,2.4]}]],
  beds:[[-22.4,15.5,-20.9,25],[-39,25.4,-24,26.8]],rings:[[-31.7,21,1.25,.5]],trees:[[-31.7,21,6]]},
 {k:'br',box:[-9.6,11.4,9.4,27.4],base:'lawn',on:[['flag',[-9.6,11.4,9.4,17.3]],['flag',{e:[-.3,17.2,2.8,2.8]}],['flag',{w:1.7,l:[[0,17],[0,27.4]]}]],beds:[[-9,25.8,-1.4,27],[1.4,25.8,8.6,27]],trees:[[-6,22,7]]},
 {k:'br',box:[20.4,12,39.8,27.2],base:'cobble',on:[['flag',{w:1.9,l:[[32,14.4],[24.6,25]]}],['flag',{w:1.9,l:[[32,14.4],[39.4,25]]}]],beds:[[20.9,14.8,23.4,20.6]],rings:[[31.4,20.6,1.6,.46]],trees:[[31.4,20.6,13]]},

 {k:'sy',box:[-41.8,-14,-5.6,14.2],base:'flag',on:[['lawn',{p:[[-28.4,-4.6],[-17.6,-4.6],[-14.4,-3],[-14.4,12.6],[-31,12.6],[-31,-2.6]]}],
  ['flag',{w:1.7,l:[[-31,-6],[-22.8,2],[-14,10.6]]}],['flag',{w:1.7,l:[[-14.4,-5],[-22.8,2],[-31,10.4]]}],['flag',{e:[-22.8,2,2.4,2.4]}],['blue',[-10.2,-6.6,-5.6,9.2]]],
  beds:[[-40,-11.6,-34.6,-5.6],[-40.4,1,-35,12],[-28.8,-9.4,-16.6,-7]],walls:[[.7,'mixed',[[-10.3,-5],[-10.3,-1.4]]],[.7,'mixed',[[-10.3,1.4],[-10.3,9]]]],
  tables:[[-8,-4.6],[-8,0],[-8,6]],benches:[[-33.2,-3,0],[-33.2,4,0]],trees:[[-28,7,14],[-18,8.6,11],[-37.5,-8.6,9]]},
 {k:'sy',box:[5.4,-13,42.6,17],base:'flag',on:[['lawn',[13.2,-4,28.4,6]],['lawn',[13.2,7.8,28.4,12.4]]],
  beds:[[35.6,-11.4,39.8,-3.6],[14.4,-8.6,27.6,-6.6],[6.4,2.6,11.4,10],[29.4,-4.6,30.8,5.6]],
  chairs:[[36.4,.4,2],[37.4,2.6,3.6],[36,4,1]],benches:[[20,-5.3,1],[25,-5.3,1]],trees:[[18,9.6,10],[25.5,10,10],[8.6,-9.4,8]]},

 {k:'je',box:[-34.8,-21.4,47,5.6],base:'blue',on:[['gravel',[-33.4,-14.6,-13.6,2.4]],['lawn',[-10.4,-12.6,13.4,-3]],['lawn',{e:[17.6,-8,4.4,5.8]}]],
  beds:[...[-9,-4.6,-.2,4.2,8.6,13].flatMap(u=>[[u-.9,-15.3,u+.9,-13.7],[u-.9,-1.9,u+.9,-.3]]),[29,-6.6,42,-5],[29,-2.6,42,-1],[30,-12.6,33.6,-9.4],[38,-13.6,41,-9.6]],
  benches:[-6.8,2,10.8].flatMap(u=>[[u,-14.6,1],[u,-1.1,-1]]),tables:[[36.4,-11.4]],
  trees:[[17.6,-8,17],[-28,-3,14],[-19,-4,13],...[-9,-4.6,-.2,4.2,8.6].flatMap(u=>[[u,-14.5,7],[u,-1.1,7]]),[36,-16,6]]},
 {k:'je',box:[-31,18.2,14.4,49],base:'brick',on:[],beds:[[-30,24,-26.4,47],[-10,18.8,-.4,19.8]],chairs:[[-18,34,.6],[-8,33,2.6],[1,37,4.2]],benches:[[-12,41.5,-1],[4,41.5,-1]],trees:[[-12,45,17],[4,45,16],[7,28,6]]},

 {k:'gh',box:[-18.4,-26,19,20.4],base:'lawn',on:[
  ['flag',{w:2.3,l:[[8,-15.3],[0,-15],[-5,-13],[-9.4,-9],[-11.8,-3.6],[-11.4,2],[-8.6,6.8],[-4,10],[8.2,11.4]]}],
  ['flag',{w:1.9,l:[[-16,-21.6],[-14.4,-13],[-9.6,-9]]}],['flag',{w:1.9,l:[[-14.4,-17],[-10,-15.4],[-4,-14]]}],['flag',{w:1.9,l:[[-6.6,-21.6],[-5.6,-14]]}],['flag',{w:1.9,l:[[4.6,-21.6],[3.8,-15]]}],['flag',{w:1.9,l:[[-18.2,5],[-11,2.4]]}],
  ['blue',[8.4,-26,19,20.4]],['flag',[-7,10.8,8.6,13.2]],['flag',{e:[-12.7,10.4,2.5,2.5]}],['blue',[-18.4,14.6,8.6,20.4]]],
  beds:[[9.3,-14.4,11,-3],[13.4,-14.2,16.4,-2],[11,1,15,4.8],[-17.8,-9,-15,3],[-17,14,-14.6,14.4]],walls:[[.75,'rough',[[8.2,-13],[8.2,8.4]]]],
  tables:[[-12.7,10.4]],benches:[[-15,16,1],[-10.5,16,1],[10.4,13,1]],chairs:[[-3,-9.6,1],[-2,-8,2.4],[6.6,-12,4]],trees:[[-14.4,-4,8],[12,-9.4,8],[15,-6,8],[13,3,8]]},

 {k:'tc',box:[-19.6,-34.8,28.7,10.6],base:'lawn',on:[['flag',[-19.6,-30,-16.4,10.6]],['flag',{w:1.9,l:[[28.8,-16.9],[18,-17],[14.4,-16.8],[11.6,-13.6],[10.8,-9],[12,-4.6],[14.6,-2],[19,-1.4]]}],['flag',[18.2,-2.6,23,3.4]]],
  beds:[[-15.6,.9,-1.6,2.4],[1.6,.9,17,2.6]],chairs:[[-6,-18,1],[-5,-17,2.8],[-13,-12,4.8],[5.6,-18,.4]],benches:[[-15.8,-12,2],[-15.8,-5,2]],trees:[[1,-22,12],[6,-20,10],[-9,-12,10]]},
 {k:'tc',box:[-39.6,-24,-29.2,12.4],base:'flag',on:[],beds:[[-39,-16,-36.2,-6.4],[-32.6,-16,-29.8,-6.4],[-39,-3.6,-36.2,7.6],[-32.6,-3.6,-29.8,7.6]],benches:[[-37.6,-19,1],[-31.2,-19,1]]},
 {k:'tc',box:[31,-15.4,52.4,-10],base:'flag',on:[],beds:[]},
 {k:'tc',box:[32.6,-.8,43.6,11],base:'flag',on:[],beds:[[33,1,34.4,6]],benches:[[41.8,3,0]]},

 {k:'bkN',box:[-19.4,-4.2,15.8,17.6],base:'blue',on:[['lawn',[-5.6,-2.4,12.4,12.8]],['lawn',[-19.2,-1,-16.2,13]]],beds:[[-15.4,.6,-10.2,13.6],[-4.4,14,8,15.6]],benches:[[-7,3,0],[-7,9,0],[12,15.4,-1]],chairs:[[-.6,8.6,4]],trees:[[8,2,23]]},
 {k:'bkS',box:[-18.6,-35.4,15.7,7.4],base:'blue',on:[['lawn',{p:[[-11.6,-24.4],[-5.4,-24.8],[-2.4,-27.4],[9,-27.6],[12.2,-23],[12.2,-2.5],[-11.8,-2.5]]}]],
  beds:[[-12.4,-34.6,9,-31],[-13,2.6,-3,6],[1,2.6,11,6]],walls:[[.7,'pale',[[8.9,-27.9],[12.5,-23.2]]]],benches:[[1.5,-30.1,1],[5,-30.1,1],[-13.4,-8,2],[-13.4,-16,2]],chairs:[[-8,-20,.8],[-9,-12,2],[-9.5,-6,5]],trees:[[-6,-31.8,17],[3,-19,16],[-7,-6,13],[4,-4.4,13]]},

 {k:'td',box:[-19.8,-37.4,25.4,4.4],base:'blue',on:[['lawn',{p:[[-16,-33.2],[21.8,-33.2],[21.8,-10.8],[-1.2,-10.8],[-1.2,-3.2],[-16,-3.2]]}],['flag',{e:[-15,-32,1.9,1.9]}],['flag',{e:[20.6,-32,1.9,1.9]}],['flag',{e:[20.6,-11.6,1.9,1.9]}],['lawn',[-16.4,.8,-2.2,4.4]]],
  beds:[[-16,-37,-3,-35.4],[4,-37,21,-35.4]],tables:[[-15,-32],[20.6,-32],[20.6,-11.6]],benches:[[0,-34.4,1],[8,-34.4,1],[-17.4,-22,0]],chairs:[[-10.4,-17,1],[-10,-15.8,2.6]],trees:[[-6.5,-27,17],[9,-31,9]]},
 {k:'td',box:[-20.2,4.4,2,38.6],base:'blue',on:[['lawn',[-16.4,4.3,-2.2,7]],['lawn',[-18.8,10,-5,25.6]],['flag',{p:[[-4.6,11.6],[2,11.6],[2,23],[-3.4,23],[-4.6,21.6]]}],['lawn',[-19,30.6,1,38]]],
  beds:[[-18.8,27,-8.6,30],[-6,27,1,30]],tables:[[-3.2,13.8],[-3.2,17.4],[-3.2,21],[0,15.6],[0,19.2]],benches:[[-14.5,13,1],[-13,25.2,-1]],trees:[[-16,33,8],[-3,34,8]]},

 {k:'pc',box:[-28.4,-41.4,8,37.8],base:'blue',on:[['lawn',{e:[-10.6,-12.6,14.2,24.4]}],['lawn',{p:[[-27.8,-39],[-19,-39],[-23,-31],[-26,-22],[-27.8,-18]]}],['lawn',{p:[[-1,-36],[6.6,-34],[6.6,-18],[5.4,-18],[3,-29]]}],
  ['lawn',{p:[[-12.4,17.4],[-9.8,19.4],[-8.8,24],[-8.8,33.4],[-24.8,33.4],[-24.8,26.4]]}],['lawn',{p:[[-25.6,3.4],[-22,10],[-15.6,14.6],[-24.8,23.4]]}]],
  beds:[[-27.4,-14,-26.4,2]],benches:[[-26,8,2],[4.8,4,0],[-9.6,14.6,-1]],chairs:[[-14,4,1],[-13,5.4,2.4]],trees:[[-17,-24,18],[-20,0,10],[-21.4,16,9],[-11.4,30,9],[4.8,-28,7]]},
 {k:'pc',box:[-8.6,37.8,0,62],base:'blue',on:[],benches:[[-5.4,50,2]],beds:[]},
 {k:'pc',box:[-26,46,-11,63],base:'lawn',on:[],beds:[[-24.6,47,-22,58]],trees:[[-17,56,9]]},
 // Library Walk, from York Street to the arch under the tower.
 {k:'pc',box:[18.3,-37.5,104,-32.1],base:'flag',on:[['lawn',[20.9,-33.1,104,-32.1]],['lawn',[18.3,-37.5,104,-37]]]},
 {k:'pc',box:[18.3,-32.1,30.6,2],base:'blue',on:[['lawn',[20.9,-32.1,30.6,-31]],['lawn',[22,-21.6,29.6,-1.4]]],tables:[[25,-25]],trees:[[24,-16,8],[27.4,-7,8]]},

 {k:'sm',box:[-57.5,-36,46,36.5],base:'lawn',cut:sillSteps.map(([a,b,w])=>[a,b,w]),on:[
  ['flag',{p:[[-57.5,-2.1],[-54.6,-3.6],[-52.6,-9],[-52.4,-16.8],[-50.2,-16.8],[-49.8,-8],[-47.6,-2.3],[-33,-2.1],[-33,2.3],[-48,2.6],[-45.8,10],[-43.6,17],[-39.6,23.4],[-33.4,28.9],[-29.4,30],[17,29.6],[17,31.8],[-28,32.2],[-35,31],[-41.6,25.4],[-46,17.8],[-48.4,10.2],[-51,5],[-57.5,3.4]]}],
  ['blue',[-50,-11.2,-35.4,-4.9]],['blue',[-48.6,-5.2,-46.6,-2]],['flag',{p:[[-29,22.3],[-26.6,22.3],[-26.6,31],[-29,31]]}],
  ['cobble',{w:2.9,l:[[-31.2,.1],[46,.1]]}],['flag',{w:2.2,l:[[-31.2,.1],[46,.1]]}],['flag',{w:2.2,l:[[7.5,-30],[7.5,21.5]]}],['flag',{w:2.2,l:[[7.5,21],[7.5,26.8]]}],['flag',{w:2.1,l:[[-26,-1.6],[6,-27]]}],['flag',{w:2.1,l:[[9.6,-27],[40.6,-1.6]]}],['flag',{w:2.1,l:[[-26,2.2],[6,21]]}],['flag',{w:2.1,l:[[9.6,21],[18,15.6],[27,8.6],[34,5.4],[40.6,2]]}],
  ['flag',{w:2,l:[[-27.8,-34.2],[-27.8,22.4]]}],['flag',{w:2,l:[[-27.8,21.5],[42,21.5]]}],['flag',{w:2.2,l:[[-28.8,-27.4],[42,-27.4]]}],['flag',{w:2,l:[[41,-28.5],[41,22.5]]}],['flag',{w:2,l:[[-32,-34.2],[-26.8,-34.2]]}],['flag',{w:1.8,l:[[0,-33.4],[0,-27.4]]}],['flag',{w:1.8,l:[[28.7,-34.8],[28.7,-27.4]]}],['flag',{w:1.8,l:[[41,-27.4],[42,-30.8],[45.4,-32.8]]}],['flag',[16.9,29.7,30.4,31.2]],['flag',{e:[7.8,-27.6,4,3.2]}],['flag',{w:2.2,l:[[-12.8,21.5],[-12.8,26.8]]}],['flag',{w:1.8,l:[[29.5,21],[29.5,22.1]]}],['flag',{w:1.8,l:[[29.5,23],[29.5,29]]}]],
  beds:[[-23.4,-33,-13,-30.6],[24,-32.6,27.4,-30.6],[30,-32.6,40,-30.6],[-46.4,-4.4,-35,-2.9],[-46.6,3,-35,4.5],[-34.8,5.2,-33.4,21.4],[-34.8,-11.6,-33.4,-5],[-41,33.4,-34,35.6],[-28,33.4,-20.6,35.6],[-5,33.4,6,35.6],[-24.6,29.2,-15.8,30],[-9.6,29.2,5,30],[21.4,24.4,27.6,26.4],[31.4,24.4,37,26.4]],
  benches:[[-20,-29.6,1],[-14,-29.6,1],[28,-29.6,1],[34,-29.6,1],[-31.7,-7.6,2],[-31.7,8.6,2],[-31.7,15.4,2],[-20,27.2,-1],[-4,27.2,-1],[13,27.2,-1]],chairs:[[-18,8,1],[-16.8,9,2.6],[22,-9,4]],tables:[[-46.6,-8],[-42.6,-8],[-38.6,-8]],lamps:[[-29.6,3.4],[-29.4,19.6],[6,-25],[39,2.4],[-46.4,-1.9]],
  trees:[[-40,10,18,0,[1.02,.42,.86]],[34,-17,15,1,[1.02,.42,.86]],[-29.4,-5.4,8,1],[33,13.6,12],[-31,26.4,9,2],[-37,-2.2,0],[23,25.4,8],[36,25.6,8],[-8,25,9]].filter(t=>t[2])},

 {k:'bf',box:[-18.4,-53.4,38,-20.2],base:'blue',on:[['lawn',{p:[[-15.6,-46.2],[26,-46.2],[26,-41],[23.6,-36.6],[18,-32.8],[11,-30.9],[5,-30.4],[-3,-31.2],[-9.4,-33.6],[-14,-38],[-15.6,-42]]}],['lawn',{p:[[-18.2,-35],[-14.4,-33],[-8,-29.6],[2,-27.6],[8,-27.6],[17,-29.6],[25,-33.6],[29,-37],[29,-23],[-18.2,-23]]}]],
  beds:[[-15,-52.6,8,-50.6],[30,-47.6,31.3,-31.6]],benches:[[-10,-48.8,1],[-2,-48.8,1],[15,-48.8,1],[27.6,-44,0]],chairs:[[2,-40,1],[3.6,-39,3]],tables:[[34.6,-46],[34.6,-41]],trees:[[-13.4,-36,8],[23,-44.6,8],[24.6,-30.6,8],[-14,-27,8]]},
 ...[[-56,-41.4,-46,-27.5],[-46,-41.4,-36,-17.5],[-36,-41.4,-29.4,-13.6]].map((box,i)=>({k:'bf',box,base:'flag',on:[['lawn',{p:[[-45.6,-33],[-41,-32],[-37.6,-34],[-31,-34],[-31,-18]]}],['cobble',{e:[-41,-36.6,2.9,2.9]}]],beds:[[[-52,-40.6,-46.6,-38.8]],[],[]][i],rings:i===1?[[-41,-36.6,1.7,.46]]:[],trees:[[],[[-41,-36.6,8]],[[-33.4,-27,8]]][i]})),
 ...[[-24.6,-8.8,-17,3],[-17,-8.8,-8,10.9],[-8,-8.8,1.6,18.2]].map((box,i)=>({k:'bf',box,base:'lawn',on:[['flag',{w:2.2,l:[[-2.4,-4.6],[-11,4.1],[-14.4,7.3]]}],['flag',{w:1.8,l:[[-11,4.1],[-2.4,12.8]]}],['flag',[-4,-8.8,-1.6,14]]],beds:i===2?[[-1.2,-7,.6,12]]:[],trees:[[],[[-15,-4.6,9],[-8,4,8]],[[-7,-5.6,8]]][i]})),
 {k:'bf',box:[13.4,-9.6,34.8,24.6],base:'blue',on:[['lawn',[16,-7.4,30.6,12]],['blue',{w:1.9,l:[[19.6,-8],[31,10]]}]],beds:[[16.4,15.4,31,17.6],[16.4,20.4,31,22]],benches:[[20,13.4,-1],[27,13.4,-1]],chairs:[[20,4,1],[21,5.6,2.4],[27.4,-2,4]],trees:[[17.6,16.5,8],[29.6,16.5,8]]},

 {k:'pm',box:[-76,-12,-66,18],base:'blue',on:[['lawn',{p:[[-75,-4],[-66,-8],[-55.6,-6],[-53.6,8],[-53.2,30],[-58,33]]}]]},
 {k:'pm',box:[-66,-17.4,-24.2,35],base:'blue',on:[['lawn',{p:[[-49,-8.6],[-33.6,-8.6],[-32.6,14],[-32.6,24],[-50.6,27.4],[-51.4,8]]}],['lawn',{p:[[-75,-4],[-66,-8],[-55.6,-6],[-53.6,8],[-53.2,30],[-58,33]]}]],
  beds:[[-27.6,-11,-25.2,6],[-27.6,9,-25.2,20]],benches:[[-31.4,-4,2],[-31.4,18,2]],chairs:[[-35,2,4.7],[-35,4,4.7],[-35,6,4.7],[-35,8,4.7],[-63,-3,1]],tables:[[-29.6,-1],[-29.6,3],[-29.6,12]],trees:[[-34.6,-5.6,8],[-65,4.6,9],[-60,14,9],[-46,20,9]]},
 {k:'pm',box:[-11.6,-12.6,26.2,11],base:'blue',on:[['lawn',[-6.2,-9.6,16.6,3.6]]],beds:[[-11,-10,-9,5],[19.6,-9.6,23.4,-1.6],[19.6,1,23.4,3.6]],benches:[[0,5,-1],[9,5,-1]],chairs:[[2,-4,1],[3.4,-3,2.6]],tables:[[18,-6]],trees:[[21.6,-5.6,7],[-9.8,3,7]]},
 {k:'pm',box:[38.8,-16.4,72.8,11],base:'blue',on:[['lawn',[44,-14.2,62.2,4]]],beds:[[65,-12,70,-7.4],[65,-3.6,70,1],[40,-12,41.6,1]],benches:[[50,5.4,-1],[56,5.4,-1]],chairs:[[52,-6,1],[53.2,-5,2.6]],trees:[[67.6,-9.6,7],[67.6,-1.2,7]]},

 {k:'mc',box:[-27,-21,38,26],base:'lawn',on:[['blue',{w:2.5,l:[[-20,-11.6],[-15,-9.6],[-6,-6.4],[6,-3],[14,-7.6],[21,-13]]}],['blue',{w:2.4,l:[[6,-3],[4.4,7],[-1,11],[-6.4,14.6],[-4,20],[-2,25]]}],['blue',{w:2.4,l:[[-5.2,14],[-13.2,18.5],[-14.9,22.9],[-14.6,26.2]]}],['blue',{w:2,l:[[-17,5],[-16.4,12.4],[-13.4,18.4]]}],['blue',{w:2.4,l:[[3,9],[10.9,17.8],[17.3,18.6],[24,25.1]]}],['blue',{w:2,l:[[18.6,19.8],[23.2,16.9]]}],['blue',[20,-20.4,37,-8.6]],['blue',{p:[[-27,-14],[-19.4,-12],[-15.6,-4],[-16.6,4],[-19,8],[-27,8]]}],['gravel',{p:[[-10,-17],[2.6,-17],[2.6,-11.6],[-3,-10.6],[-9,-12]]}]],
  walls:[[.45,'pale',[[-9,-7.6],[0,-5.2],[3.6,-3.4]]],[.45,'pale',[[-9.6,-12],[-3,-10.4],[2.8,-11.4]]]],tables:[[-19.4,-1],[-21.4,-6],[-22,3]],chairs:[[-4,3,1],[-2,4.6,2.6],[-6,6,4.4]],benches:[[9,-3,0]],trees:[[12,6,9,2],[10,-14.4,9],[27,-16,8],[-8.6,21,11],[15.4,14.6,10]]},
 {k:'es',box:[-20.6,-19,21,37],base:'lawn',on:[['blue',{w:2.4,l:[[-4.9,-19.4],[-6.6,-16.4],[-5,-12],[2.4,-5.6],[10,1],[15,6],[19.6,9.2],[20.3,14.6]]}],['blue',{w:2.3,l:[[10,1],[2,9],[-2.3,20],[-3.4,37.2]]}],['blue',{w:2.3,l:[[-5,-12],[-12.6,-4],[-12.4,6],[-12.6,13],[-8.4,23],[-2.8,25]]}],['blue',{w:2.4,l:[[-20.8,-17.4],[-6.4,-15.8]]}],['blue',{p:[[4.6,-16],[8.6,-15],[15.4,-4.4],[20.6,-1.4],[20.6,3.6],[14,2],[10.4,-3],[10,-7],[6,-14.6]]}],['gravel',{p:[[10.2,-6.4],[13,-5.4],[18,-.6],[17.4,1],[14,1.6],[10.6,-2.6]]}],['blue',{p:[[12.6,14],[20.6,14],[18,25],[12.4,25]]}],['blue',{w:2,l:[[14.8,24.6],[12.6,28.8],[8.2,33],[2.6,29.6],[-2.8,25]]}],['blue',{w:2,l:[[7.4,32.8],[16.8,34.5]]}]],
  walls:[[.9,'rough',[[5.6,-14.4],[9.6,-7.2]]],[.5,'rough',[[2.6,-7.2],[8.6,-2]]],[1.1,'rough',[[2,24.6],[7.4,29.6]]]],tables:[[15.4,18],[17,21]],chairs:[[-6,1,1],[-4.4,2.4,2.6]],benches:[[-10.6,2,0]],trees:[[-14.6,9,9,2],[-8.4,-14,9],[1,-17,9],[-7,28,13],[7,12,7],[-4,5,8]]}
];
const courtLawn='#7d9d55',courtInk={flag:'#cfc6b2',blue:'#a2a7a8',brick:'#9a6655',cobble:'#8d8984',gravel:'#a69d89'};
// The outline of a shape as [u,v] points.
function courtShape(s){
 if(Array.isArray(s))return [[s[0],s[1]],[s[2],s[1]],[s[2],s[3]],[s[0],s[3]]];
 if(s.p)return s.p;
 if(s.e){const [u,v,a,b]=s.e,n=Math.max(12,Math.round(6*Math.sqrt(Math.max(a,b))));return Array.from({length:n},(_,i)=>[u+a*Math.cos(2*PI*(i+.5)/n),v+b*Math.sin(2*PI*(i+.5)/n)])}
 const L=s.l,left=[],right=[],way=(a,b)=>{const l=dist(a,b);return [(b[0]-a[0])/l,(b[1]-a[1])/l]};
 L.forEach((p,i)=>{
  const a=i?way(L[i-1],p):way(p,L[1]),b=i<L.length-1?way(p,L[i+1]):a,m=[a[0]+b[0],a[1]+b[1]],l=Math.hypot(...m),k=s.w/2/Math.max(.5,(m[0]*a[0]+m[1]*a[1])/l),n=[-m[1]/l*k,m[0]/l*k];
  left.push([p[0]+n[0],p[1]+n[1]]);right.unshift([p[0]-n[0],p[1]-n[1]])
 });
 return [...left,...right]
}
let courtTurf=[],courtSolids=new Map();
const courtCell=(x,z)=>Math.floor(x/8)*65536+Math.floor(z/8);
// Low walls, beds and planters that stop a walker and can be jumped.
function courtSolid(F,u,v,a,b,h,turn=0){
 const [x,z]=F.at(u,v),t=F.th+turn,q={x,z,c:Math.cos(t),s:Math.sin(t),a,b,h},r=a+b;
 for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){const k=i*65536+j;if(!courtSolids.has(k))courtSolids.set(k,[]);courtSolids.get(k).push(q)}
}
function courtHeight(x,z){
 for(const q of courtSolids.get(courtCell(x,z))||[]){const i=x-q.x,j=z-q.z;if(Math.abs(i*q.c+j*q.s)<q.a+.12&&Math.abs(j*q.c-i*q.s)<q.b+.12)return q.h}
 return 0
}
// Trees from the city's list give way to the ones each court really has.
function courtOwns(x,z){
 return courtTurf.some(({F,box:[a,b,c,d]})=>{const [u,v]=F.local([x,z]);return u>a&&u<c&&v>b&&v<d})
}
const courtGate=(x,z,m=2.6)=>collegeTunnels.some(g=>{const [t,s]=g.project([x,z]);return t>g.lo-5&&t<g.hi+5&&Math.abs(s)<g.w+m-1.6})||passage(x,z);
// Where a covered walk opens on a lawn, lead a path from it to the nearest paving.
function courtLinks(){
 const ends=[];
 for(const road of lines)if(road.under&&!replacedPassages.has(road))for(let i=1;i<road.p.length;i++){
  const [a,b]=coveredPart(road.p[i-1],road.p[i]),d=dist(a,b);if(d<2||!rescoOwnerAt(...center([a,b])))continue;
  for(const [p,q] of [[a,b],[b,a]])ends.push([p,[(p[0]-q[0])/d,(p[1]-q[1])/d],Math.max(1.75,road.w*.55)*2-.3])
 }
 for(const g of collegeTunnels)if(!g.free)for(const [t,s] of [[g.lo,-1],[g.hi,1]])ends.push([g.pos(t),[g.dx*s,g.dz*s],g.w*2]);
 for(const c of rescoCourts){
  c.on=c.on.filter(q=>!q.link);
  const F=rescoFrame(c.k),[a,b,p,q]=c.box,shapes=[[c.base,courtShape(c.box)],...c.on.map(([k,s])=>[k,courtShape(s)])];
  const kind=l=>{if(l[0]<a||l[0]>p||l[1]<b||l[1]>q)return null;let k=null;for(const [n,s] of shapes)if(inside(l,s))k=n;return k};
  for(const [e,n,w] of ends){
   const at=t=>F.local([e[0]+n[0]*t,e[1]+n[1]*t]);if(kind(at(.9))!=='lawn')continue;
   for(let t=1;t<9;t+=.25){const k=kind(at(t));if(!k||rescoOwnerAt(e[0]+n[0]*t,e[1]+n[1]*t))break;if(k!=='lawn'){c.on.unshift(Object.assign([k==='gravel'?'flag':k,{w,l:[at(-.6),at(t+.3)]}],{link:true}));break}}
  }
 }
}
function planCourts(){
 courtTurf=[];courtSolids.clear();if(!campusActive)return;
 courtLinks();
 for(const c of rescoCourts){
  const F=rescoFrame(c.k);courtTurf.push({F,box:c.box});
  // Beds give way to the paths that come out of a gate.
  c.live=(c.beds||[]).flatMap(([a,b,p,q])=>{
   const long=p-a>q-b,n=Math.max(1,Math.round((long?p-a:q-b)/1.5)),out=[];let run=null;
   for(let i=0;i<n;i++){
    const at=t=>long?a+(p-a)*t/n:b+(q-b)*t/n,m=(at(i)+at(i+1))/2,X=F.at(long?m:(a+p)/2,long?(b+q)/2:m),clear=!courtGate(...X)&&!heightAt(...X);
    if(!clear)run=null;else if(run)run[long?2:3]=at(i+1);else out.push(run=long?[at(i),b,at(i+1),q]:[a,at(i),p,at(i+1)])
   }
   return out
  });
  for(const [a,b,p,q] of c.live)courtSolid(F,(a+p)/2,(b+q)/2,(p-a)/2,(q-b)/2,.62);
  for(const [h,,l] of c.walls||[])for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]];courtSolid(F,(a[0]+b[0])/2,(a[1]+b[1])/2,dist(a,b)/2,.2,h,Math.atan2(b[1]-a[1],b[0]-a[0]))}
  for(const [u,v,r,h] of c.rings||[])for(let i=0;i<4;i++)courtSolid(F,u,v,r,r*.42,h,i*PI/4)
 }
 planLevelWalls();planGalleryWalls();planBectonWalls();planOverpassWalls();planWoodbridgeWalls()
}
// The courts on the painted ground and the paper map.
function paintCourts(c){
 for(const q of rescoCourts){
  const F=rescoFrame(q.k),draw=(s,kind)=>{c.beginPath();path(c,courtShape(s).map(p=>F.at(...p)));c.closePath();c.fillStyle=kind==='lawn'?courtLawn:courtInk[kind];c.fill();if(kind==='lawn'){c.strokeStyle=courtLawn;c.lineWidth=.5;c.stroke()}};
  c.save();c.beginPath();path(c,courtShape(q.box).map(p=>F.at(...p)));c.closePath();c.clip();
  draw(q.box,q.base);for(const [kind,s] of q.on)draw(s,kind);c.restore()
 }
}
// Cut the court into strips between every corner and crossing, so each edge stays straight.
function courtFloor(c,F,drop=0){
 const shapes=[[c.base,courtShape(c.box)],...c.on.map(([k,s])=>[k,courtShape(s)])],[u0,v0,u1,v1]=c.box,near=[];
 for(const o of buildings){if(o.min)continue;const p=o.p.map(F.local);if(Math.max(...p.map(q=>q[0]))<u0||Math.min(...p.map(q=>q[0]))>u1||Math.max(...p.map(q=>q[1]))<v0||Math.min(...p.map(q=>q[1]))>v1)continue;near.push({p,holes:(o.holes||[]).map(h=>h.map(F.local))})}
 // Science Hill's terraces and flights of steps bring their own paving.
 for(const [a,b,w] of [...c.cut||[],...courtFlights.filter(q=>q.k===c.k).map(q=>[q.a,q.b,q.w+.1])])near.push({p:courtShape({w,l:[a,b]}),holes:[]});
 if(c.yard)for(const p of [yardSouth,yardNorth,...hillFlights.map(([,a,b,w])=>{const k=hillApron/dist(a,b),out=(p,q)=>p.map((x,i)=>x+(x-q[i])*k);return courtShape({w,l:[out(a,b),out(b,a)]})})])near.push({p,holes:[]});
 const cell=(c.cell||2.4)*(drop?1.4:1),built=q=>near.some(o=>inside(q,o.p)&&!o.holes.some(h=>inside(q,h)));
 const kind=q=>{if(q[0]<u0||q[0]>u1||q[1]<v0||q[1]>v1)return 'lawn';let k='lawn';for(const [n,p] of shapes)if(inside(q,p))k=n;return courtStone[k]?k:'lawn'};
 const E=[],add=(r,hard)=>r.forEach((a,i)=>{const b=r[(i+1)%r.length];if(Math.abs(a[1]-b[1])>1e-6&&Math.max(a[1],b[1])>v0&&Math.min(a[1],b[1])<v1&&Math.max(a[0],b[0])>u0-.1&&Math.min(a[0],b[0])<u1+.1)E.push(Object.assign(a[1]<b[1]?[a,b]:[b,a],{hard}))});
 for(const [,p] of shapes)add(p);
 // Paving breaks where the ground steps up or down.
 for(const {k,box:[a,b,p,q],soft:s} of courtLevels)if(k===c.k){add(courtShape([a,b,p,q]),true);add(courtShape([a-s[0],b-s[1],p+s[2],q+s[3]]),true)}
 for(const o of near){add(o.p);o.holes.forEach(h=>add(h))}
 const at=(e,v)=>e[0][0]+(e[1][0]-e[0][0])*(v-e[0][1])/(e[1][1]-e[0][1]),cuts=[v0,v1];
 for(const p of [...shapes.map(s=>s[1]),...courtLevels.filter(q=>q.k===c.k).flatMap(({box:[a,b,p,q],soft:s})=>[courtShape([a,b,p,q]),courtShape([a-s[0],b-s[1],p+s[2],q+s[3]])]),...near.flatMap(o=>[o.p,...o.holes])])for(const q of p)cuts.push(q[1]);
 for(let i=0;i<E.length;i++)for(let j=0;j<i;j++){const a=Math.max(E[i][0][1],E[j][0][1]),b=Math.min(E[i][1][1],E[j][1][1]);if(b<=a)continue;const p=at(E[i],a)-at(E[j],a),q=at(E[i],b)-at(E[j],b);if(p*q<0)cuts.push(a+(b-a)*p/(p-q))}
 const V=cuts.filter(v=>v>=v0&&v<=v1).sort((a,b)=>a-b).filter((v,i,l)=>!i||v-l[i-1]>.03);
 for(let i=1;i<V.length;i++){
  const rows=Math.ceil((V[i]-V[i-1])/cell),A=V[i-1],B=V[i],m=(A+B)/2,on=E.filter(e=>e[0][1]<m&&e[1][1]>m).sort((p,q)=>at(p,m)-at(q,m));
  let run=null;const runs=[];
  for(let j=1;j<on.length;j++){
   const l=at(on[j-1],m),r=at(on[j],m);if(r-l<.02)continue;
   const q=[(l+r)/2,m],k=built(q)?'lawn':kind(q);
   if(k==='lawn')run=null;else if(run&&run.k===k&&!on[j-1].hard)run.r=on[j];else runs.push(run={k,l:on[j-1],r:on[j]})
  }
  for(const {k,l,r} of runs){
   const [id,col,size]=courtStone[k],n=Math.max(1,Math.ceil((at(r,m)-at(l,m))/cell));
   for(let y=0;y<rows;y++)for(let x=0;x<n;x++){
    const q=(s,t)=>{const v=A+(B-A)*t/rows,a=at(l,v),u=a+(at(r,v)-a)*s/n,[X,Z]=F.at(u,v);return [[X,ground(X,Z)+.04-drop,Z],u/size,v/size]},c4=[q(x,y),q(x,y+1),q(x+1,y+1),q(x+1,y)];
    for(const w of [0,1,2,0,2,3])vertex(...c4[w],id,col)
   }
  }
 }
}
function buildCourts(){
 if(!campusActive)return;drawLevels();
 const wood=[.50,.36,.23],iron=[.10,.13,.12],cap=[.80,.75,.66];
 for(const c of rescoCourts){
  const teak=c.k==='sm'?[.80,.78,.72]:wood,F=rescoFrame(c.k),[u0,v0,u1,v1]=c.box;group(...F.at((u0+u1)/2,(v0+v1)/2));
  const P=(u,v,h)=>{const [x,z]=F.at(u,v);return [x,ground(x,z)+h,z]},free=(u,v)=>{const p=F.at(u,v);return !heightAt(...p)&&!courtGate(...p,2)};
  courtFloor(c,F);if(c.yard)courtFloor(c,F,.025); // On a slope a second layer shows through the hairline gaps between slabs.
  if(c.k==='mc'||c.k==='es')saarinenCourt(c.k);if(c.k==='sm')drawSilliman();
  // A box turned with its court. Its foot follows the ground at its middle.
  const box=(u,v,h,l,w,t,col,turn=0,id=13,size=1,base)=>{
   const y=base??P(u,v,0)[1],k=Math.cos(turn),s=Math.sin(turn),q=(a,b,e)=>{const [x,z]=F.at(u+a*k-b*s,v+a*s+b*k);return [x,y+e,z]},X=l/2,Z=w/2,top=h+t;
   for(const [a,b,d,e,g,m] of [[-X,-Z,X,-Z,.9,l],[X,Z,-X,Z,.8,l],[X,-Z,X,Z,1,w],[-X,Z,-X,-Z,.72,w]])quad(q(a,b,h),q(d,e,h),q(d,e,top),q(a,b,top),id,shade(col,g),m/size,t/size);
   quad(q(-X,-Z,top),q(X,-Z,top),q(X,Z,top),q(-X,Z,top),id,shade(col,1.1),l/size,w/size)
  };
  for(const [a,b,p,q] of c.live||[]){
   // A stone curb, dark soil, ground cover and a few round shrubs.
   const w=p-a,d=q-b,n=Math.max(1,Math.round(w/1.6)),m=Math.max(1,Math.round(d/1.6)),rnd=(i,j)=>{const s=Math.sin(i*12.9+j*78.2+a*3.1+b)*43758.5;return s-Math.floor(s)};
   for(const [x,z,l,t] of [[(a+p)/2,b,w+.16,.16],[(a+p)/2,q,w+.16,.16]])for(let i=0;i<n;i++)box(a+(i+.5)*w/n,z,-.2,w/n+.02+(i===n-1||!i?.06:0),t,.42,cap);
   for(const x of [a,p])for(let j=0;j<m;j++)box(x,b+(j+.5)*d/m,-.2,.16,d/m+.02,.42,cap);
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(const [h,id,k] of [[.12,13,.34]]){
    const g=(x,y)=>[a+.07+(w-.14)*x/n,b+.07+(d-.14)*y/m,h+(id===35?.12*rnd(x,y):0)],s=[g(i,j),g(i,j+1),g(i+1,j+1),g(i+1,j)],col=shade([.31,.43,.2],k*(.82+.3*rnd(i+3,j+7)));
    for(const x of [0,1,2,0,2,3])vertex(P(...s[x]),s[x][0]*.8+h*3,s[x][1]*.8+h*5,id,col);
    leafyPatch(...s.map(q=>P(...q)),[0,1,0],shade([.31,.43,.2],.82+.3*rnd(i+3,j+7)),{size:.36,gap:.62,rise:.7})
   }
   const long=Math.max(w,d);for(let i=0,k=Math.max(1,Math.round(long/2.6));i<k;i++){const t=(i+.5)/k,r=Math.min(.78,Math.min(w,d)*.42)*(.8+.3*rnd(i,3));smlShrub((x,y,h)=>P(x,y,h),w>d?a+w*t:(a+p)/2,w>d?(b+q)/2:b+d*t,.12,r,r*1.35,i*3.1+a,[[.33,.45,.21],[.40,.42,.2],[.29,.42,.23],[.44,.36,.24]][Math.floor(rnd(i,9)*4)])}
  }
  for(const [h,mat,l] of c.walls||[])for(let i=1;i<l.length;i++){
   const [a,b]=[l[i-1],l[i]],L=dist(a,b),n=Math.max(1,Math.round(L/2.6)),t=Math.atan2(b[1]-a[1],b[0]-a[0]),[id,col,size]=rescoWalls[mat];
   for(let j=0;j<n;j++){const k=(j+.5)/n,u=a[0]+(b[0]-a[0])*k,v=a[1]+(b[1]-a[1])*k;box(u,v,-.4,L/n+.01,.36,h+.4,col,t,id,size);box(u,v,h,L/n+.02,.5,.1,cap,t)}
  }
  for(const [u,v,r,h] of c.rings||[]){
   // A round stone seat about a tree.
   const n=20,q=(k,i,e)=>P(u+k*Math.cos(2*PI*i/n),v+k*Math.sin(2*PI*i/n),e),dark=[.50,.48,.45];
   for(let i=0;i<n;i++){const s=.86+.14*Math.sin(2*PI*i/n);quad(q(r,i,-.1),q(r,i+1,-.1),q(r,i+1,h),q(r,i,h),13,shade(dark,s));quad(q(r-.44,i+1,-.1),q(r-.44,i,-.1),q(r-.44,i,h),q(r-.44,i+1,h),13,shade(dark,.7));quad(q(r,i,h),q(r,i+1,h),q(r-.44,i+1,h),q(r-.44,i,h),13,shade(dark,1.25));quad(q(r-.44,i,.08),q(r-.44,i+1,.08),q(0,i,.08),q(0,i,.08),13,[.27,.21,.16])}
  }
  for(const [u,v,way,skew=0] of c.benches||[]){
   // Teak benches. way is 1 with the back to smaller v, -1 to larger v, 0 and 2 along v.
   if(!free(u,v))continue;const turn=(way===1?0:way===-1?PI:way===0?PI/2:-PI/2)+skew,k=Math.cos(turn),s=Math.sin(turn),T=(a,b)=>[u+a*k-b*s,v+a*s+b*k],B=(a,b,...r)=>box(...T(a,b),...r.slice(0,4),r[4]||teak,turn,13,1,y),y=P(u,v,0)[1];
   const start=batch.length;for(const a of [-.8,.8]){B(a,.2,0,.07,.07,.62);B(a,-.24,0,.07,.07,.92);B(a,0,.58,.08,.56,.05)}
   for(let i=0;i<4;i++)B(0,-.12+i*.11,.4,1.7,.09,.04,shade(teak,1+.04*(i%2)));for(const h of [.54,.68,.82])B(0,-.24,h,1.6,.04,.1);
   const [x,z]=F.at(u,v),d=F.th+turn;prop(x,z,-Math.cos(d),-Math.sin(d),1.75,.5,.44,true);registerBench(start)
  }
  for(const [u,v] of c.lamps||[])if(free(u,v)){postLamp(...F.at(u,v));group(...F.at((u0+u1)/2,(v0+v1)/2))}
  for(const [u,v,turn] of c.chairs||[]){
   // Low lawn chairs with a sloping back.
   if(!free(u,v))continue;const red=['br','tc','bkN','bkS','sy'].includes(c.k)?[.66,.16,.12]:c.k==='sh'?[.17,.18,.19]:c.k==='pc'||c.k==='sm'?[.90,.88,.82]:[.55,.40,.26],k=Math.cos(turn),s=Math.sin(turn),y=P(u,v,0)[1],q=(a,b,h)=>{const [x,z]=F.at(u+a*k-b*s,v+a*s+b*k);return [x,y+h,z]};
   const slab=(a0,a1,b0,h0,b1,h1,col)=>{quad(q(a0,b0,h0),q(a1,b0,h0),q(a1,b1,h1),q(a0,b1,h1),13,col);quad(q(a0,b0,h0-.03),q(a1,b0,h0-.03),q(a1,b1,h1-.03),q(a0,b1,h1-.03),13,shade(col,.6))};
   for(let i=0;i<5;i++){const a=-.27+i*.115;slab(a,a+.1,.42,.36,-.12,.24,red);slab(a,a+.1,-.12,.24,-.42,.92-.05*Math.abs(i-2),shade(red,.92))}
   for(const a of [-.36,.36]){slab(a-.06,a+.06,.42,.54,-.3,.5,shade(red,1.06));for(const b of [.36,-.26])box(u+a*k-b*s,v+a*s+b*k,0,.06,.08,.5,shade(red,.8),turn,13,1,y)}
   const [x,z]=F.at(u,v),d=F.th+turn;prop(x,z,-Math.cos(d),-Math.sin(d),.7,.7,.32,true)
  }
  for(const [u,v] of c.tables||[]){
   // A round metal table with four stools.
   if(!free(u,v))continue;const y=P(u,v,0)[1],n=12,q=(a,b,r,h,i)=>{const [x,z]=F.at(a+r*Math.cos(2*PI*i/n),b+r*Math.sin(2*PI*i/n));return [x,y+h,z]},disk=(a,b,r,h)=>{for(let i=0;i<n;i++){quad(q(a,b,r,h,i),q(a,b,r,h,i+1),q(a,b,0,h,0),q(a,b,0,h,0),13,shade(iron,2.1));quad(q(a,b,r,h-.05,i),q(a,b,r,h-.05,i+1),q(a,b,r,h,i+1),q(a,b,r,h,i),13,iron)}};
   disk(u,v,.56,.74);box(u,v,0,.09,.09,.7,iron,0,13,1,y);
   for(let i=0;i<4;i++){const a=u+.86*Math.cos(i*PI/2+.6),b=v+.86*Math.sin(i*PI/2+.6);disk(a,b,.2,.46);box(a,b,0,.07,.07,.42,iron,0,13,1,y)}
   prop(...F.at(u,v),1,0,1.1,1.1,.74)
  }
 }
}
