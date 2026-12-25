// Export the stair model parameters with the raw source links and endpoints.
const fs=require('fs'),vm=require('vm');
const context={buildings:[{name:'Sterling Memorial Library',p:Array(27)}],campusActive:true,flatCampus:true,rawRelief:false,
 campusXY:(x,z)=>[x,z],dist:([x,z],[u,v])=>Math.hypot(x-u,z-v),clamp:(x,l,h)=>Math.max(l,Math.min(x,h)),bareGround:()=>0};
vm.runInNewContext(fs.readFileSync('stair-data.js','utf8')+'\n'+fs.readFileSync('steps.js','utf8')+'\nprepareSteps();this.rows=flights;this.data=stairSurvey;this.stops=stepTours',context);
const rows=[['Stairway','Segment','Map stop or area','Bottom latitude','Bottom longitude','Top latitude','Top longitude','Run (m)','Model width (m)','Model steps','Count basis','Model tread (m)','Model riser (m)','Source start DEM (m)','Source end DEM (m)','Source']];
const geo=([x,z])=>[(41.309406-z/110540).toFixed(7),(-72.929483+x/83620).toFixed(7)];
let prev,j;
for(const f of context.rows){
 const rec=context.data.find(r=>r[0]===f.id);
 j=prev===f.id?j+1:1;prev=f.id;
 const label=context.stops.find(r=>r[1]===f.id)?.[0]||(f.id>=1050642736&&f.id<=1050642738?'Schwarzman Center':f.id>=773712613&&f.id<=773712648?'Science Hill':'');
 rows.push([f.id,j,label,...geo(f.a),...geo(f.b),f.length.toFixed(2),f.w,f.n,rec?.[4].step_count?'OSM count':'Estimated',f.depth.toFixed(3),f.step.toFixed(3),rec?.[2]??'',rec?.[3]??'',rec?'https://www.openstreetmap.org/way/'+f.id:'https://schwarzman.yale.edu/exterior-spaces'])
}
fs.writeFileSync('Yale-Stairways.csv',rows.map(row=>row.join(',')).join('\n')+'\n')
