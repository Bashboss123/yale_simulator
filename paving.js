// Plaza and Cross Campus, in metres. Lawn corners and paths follow OSM ways
// 802073107–109, 802073127, 45207704–08 and the supplied Yale plan.
// The western lawn is uninterrupted. Only the College Street lawn has a diagonal.
const hewitt=[[147.6,-226.9],[174,-276.5],[208,-257.8],[215,-268],[269.1,-237.8],[271.3,-229.8],[251.4,-195.6],[233.7,-210.6],[220.3,-187.0],[203.2,-196.3]];
// The two lawns in front of Woodbridge Hall, the same as wbLawns in woodbridge.js.
const woodbridgeGreens=[[[213.06,-192.2],[217.18,-199.29],[224.96,-194.77],[220.84,-187.68]],[[222.46,-208.37],[226.58,-215.46],[234.36,-210.94],[230.24,-203.85]]];
const crossLawns=[
 [[-35.8,12],[-35.7,-10.2],[-34.7,-11.5],[3.7,-11.7],[5,-10.3],[5.1,12.1],[4,13.6],[-34.8,13.3]],
 [[8.6,12.3],[8.7,-7.8],[11,-10.4],[66.3,-9.9],[13.4,13.1],[11.4,13.7],[9.9,13.7]],
 [[17.4,13.8],[72.8,-10],[79,-10.1],[79.7,-9.4],[79,13.7]]
];
// Painted aprons overlap at each junction to keep paving continuous. Coordinates
// use the path beside Bass as north-south, with the two entry pads facing east.
const crossAprons=[
 [[-37,-14.1],[2.7,-14.3],[8.8,-13.35],[81.8,-13.2],[83,-10.2],[82.6,16.6],[33.6,16.1],[10,16.1],[6.7,17.5],[3.4,15.7],[-37,15.5]],
 // Bass north entrance, the center walk and the east fork at WLH.
 [[4.75,-63.4],[9.3,-63.4],[8.9,-16.1],[11.25,-13.3],[12.5,-11.3],[5.2,-11.6],[3.3,-13.3],[5.05,-15.9]],
 [[5,-55.65],[17.8,-55.65],[17.75,-64],[20.35,-64],[20.45,-53.15],[5,-53.15]],
 [[-5.5,-31.1],[6.4,-31.1],[6.4,-27.4],[-5.5,-27.4]],
 [[3.55,-25.2],[6.25,-25.2],[6.25,-20.85],[3.55,-20.85]],
 [[3.6,15],[11,14.6],[8.5,17.1],[8.6,32],[5.1,32],[4.2,30.3],[-6,30.5],[-6,28.6],[4,28.8],[5.2,27.7],[4.1,26.4],[1.4,26.5],[1.4,24.3],[3.9,24.3],[5,23.7],[5,17]],
 [[32.1,15],[35.7,15],[35,16.5],[35.1,21.9],[32.2,21.9]],
 // Wall Street and High Street pedestrian connections to Hewitt.
 [[-101,-68.45],[88,-68.45],[88,-62.2],[-101,-62.2]],
 [[-64.3,-71.6],[17.9,-71.6],[17.9,-68.2],[-64.3,-68.2]],
 [[-1.1,-71.8],[17.9,-71.8],[17.9,-61.6],[-1.1,-61.6]],
 [[-74.5,-137.7],[-69.1,-137.7],[-68.4,-15],[-74,-15]],
 [[-71,-137.7],[-69.1,-137.7],[-63.8,-128.5],[-63.8,-66.8],[-71,-66.8]]
];
function isPlaza(x,z){
 const p=[x-campusOrigin[0],z-campusOrigin[1]];
 if(p[0]>140&&p[0]<270&&p[1]<-176&&inside(p,hewitt))return true;
 if(p[0]<80||p[0]>292||p[1]<-290||p[1]>-68)return false;
 const a=p[0]-169.4,b=p[1]+133.4,q=[.87758256*a+.47942554*b,-.47942554*a+.87758256*b];
 // Keep the open west lawn free of generated props. Retain the mapped trees
 // on either side of the diagonal and along the north-south walk.
 return crossAprons.some(r=>inside(q,r))&&!inside(q,crossLawns[1])&&!inside(q,crossLawns[2])
}
function quadSurfaces(c,mask){
 const stone=mask?'#00ff00':'#aca798',grass=mask?'#0000ff':'#819956',marble=mask?'#ff0000':'#d2d1ca';
 function paint(pts,col){
  c.beginPath();path(c,pts);c.closePath();c.fillStyle=col;c.fill()
 }
 c.save();c.translate(169.4,-133.4);c.rotate(.5);
 for(const p of crossAprons)paint(p,stone);
 for(const p of crossLawns)paint(p,grass);
 c.restore();
 const data=typeof campusPack==='undefined'?null:campusPack.yale;
 for(const o of data?.areas||[])if(o.k==='paved'&&[115.9,141.2].includes(o.p[0])){
  let pts=[];for(let i=0;i<o.p.length;i+=2)pts.push(o.p.slice(i,i+2));
  paint(pts,stone)
 }
 paint(hewitt,marble);
 for(const p of woodbridgeGreens)paint(p,grass);
 // Use the same survey frame as the stone parapet. Wall Street has smaller
 // running-bond pavers. The paving turns the corner toward High Street.
 c.save();c.translate(180.5,-242.225);c.rotate(.5);
 c.fillStyle=stone;
 c.fillRect(-32.1,-30,6.1,72);
 c.fillRect(-26.2,-24,4.85,56.55);
 c.fillRect(41.95,27.85,19.15,2.23);
 // Paint the full path last so the crossing walks never interrupt the brick.
 if(!mask)for(const [lo,hi,top,bottom,slope] of wallStreetBrickRuns()){
  const offset=(hi-lo)*slope;
  paint([[lo,top],[hi,top+offset],[hi,bottom+offset],[lo,bottom]],'#c39379')
 }
 c.restore()
}
function plazaMask(){
 const c=canvas(512).getContext('2d');
 c.fillStyle='black';c.fillRect(0,0,512,512);c.scale(512/240,512/240);c.translate(-60,310);
 quadSurfaces(c,true);
 return c.getImageData(0,0,512,512).data
}

// Survey coordinates from the Beinecke. Continue across both pedestrian
// junctions, leaving the York Street carriageway between the two curb ends.
function wallStreetBrickRuns(){
 return [[-163.4,-152.7,31.75,37.85,0],[-143.8,-28.9,31.75,37.95,.7/114.9],
         [-28.9,85,32.45,38.65,0],[-32.1,61.1,29.45,32.6,0]]
}
// The HQ end extends beyond the plaza texture. Use the same bounds at all
// distances, independent of texture filtering and intersecting stone paths.
function wallWalkGLSL(){
 return wallStreetBrickRuns().map(([lo,hi,top,bottom,slope])=>{
  const y=slope?'(walk.y - (walk.x - '+lo.toFixed(2)+') * '+slope.toFixed(9)+')':'walk.y';
  return '(walk.x >= '+lo.toFixed(2)+' && walk.x <= '+hi.toFixed(2)+' && '+y+' >= '+top.toFixed(2)+' && '+y+' <= '+bottom.toFixed(2)+')'
 }).join(' || ')
}
