// Old Campus. Corner counts of the surveyed outlines. A hall is drawn from its
// own plan in battell.js, wright.js or oldhalls.js only while the outline still
// matches; otherwise scene.js falls back to plain walls in these colors.
// Historical references https://nhba.yale.edu/building?id=233 and
// https://nhba.yale.edu/building?id=368
const oldCampusOutline={
 'Connecticut Hall':4,'McClellan Hall':4,'Battell Chapel':17,'Phelps Hall':9,
 'Durfee Building':4,'Farnam Hall':11,'Lawrence Hall':5,'Welch Hall':4,
 'Vanderbilt Hall':16,'Lanman-Wright Hall':10,'Bingham Hall':18,
 'Dwight Hall & Memorial Chapel':22,'Linsly-Chittenden Hall':17,'Street Hall':19
};
const oldCampusNames=new Set(Object.keys(oldCampusOutline));
// Yale Visitor Center, https://visitorcenter.yale.edu/tours/architecture-of-yale
// The supplied footprint says "Lawrence" for Lawrance. Keep the source key.
// Approximate palettes. The roof hue from the aerial survey takes precedence.
const oldCampusColors={
 'Connecticut Hall':[26,1.07,.94,.89],
 'McClellan Hall':[26,.93,.91,.94],
 'Battell Chapel':[31,.81,.69,.61],
 'Phelps Hall':[25,.88,.68,.60],
 'Durfee Building':[26,.98,.84,.83],
 'Farnam Hall':[26,1,.9,.89],
 'Lawrence Hall':[26,.92,.81,.82],
 'Welch Hall':[31,.87,.69,.61],
 'Vanderbilt Hall':[25,.89,.81,.76],
 'Lanman-Wright Hall':[25,.96,.94,.92],
 'Bingham Hall':[25,.84,.79,.73],
 'Dwight Hall & Memorial Chapel':[25,.74,.57,.49],
 'Linsly-Chittenden Hall':[31,.91,.82,.76],
 'Street Hall':[31,.8,.69,.64]
};
function oldCampusFinish(o,profile){
 if(o.campus&&oldCampusNames.has(o.name)){
  const [id,...tint]=oldCampusColors[o.name];
  profile.id=id;profile.tint=tint;
  if(!o.color)profile.roofTint=id===26?[.31,.32,.35]:[.34,.36,.38]
 }
 return profile
}
