// Keep small facade pieces out of the distant skyline batches. The maps use
// source record numbers, never an index in the filtered collision array.
function districtFinish(o,y,top){
 const f=o.fabric,home=[26,30].includes(f.id);
 const [x,z]=center(o.p),i=Math.floor(x/160),j=Math.floor(z/160);
 const key='detail/'+i+'/'+j;
 if(!batches.has(key))batches.set(key,{x:i*160+80,z:j*160+80,a:new Strip(),nearOnly:true});
 const prev=batch,cell=batches.get(key);batch=cell.a;
 const start=batch.length;
 try{
  f.pass=o.name?'Named facade':home?'House':'Commercial';
  if(broadwayRecords.has(o.mapRecord)){if(o.name)f.namedFinish='Broadway front'}
  else if(o.name)namedFinish(o,y,top);
  else if(home)homeFinish(o,y,top);
  else commercialFinish(o,y,top);
  if(batch.length===start){
   // For narrow extensions, raised connectors and sheds, use the measured
   // perimeter itself. The flashing and drip edge stay above passage height.
   f.pass=broadwayRecords.has(o.mapRecord)?'Broadway front':'Edge flashing';
   const height=Math.min(.18,(top-y-(o.min||0))*.31);
   for(const face of scienceEdges(o.p,y)){
    if(face.len<.05)continue;
    face.face(face.len/2,top-y-height,face.len,height,.033,13,shade(f.roofTint,.66));
    face.face(face.len/2,top-y-height*.3,face.len,height*.35,.047,13,[.63,.64,.62])
   }
  }
  f.addedTriangles=(cell.a.length-start)/27
 }finally{batch=prev}
}
