// Integrate the split-sum GGX reflection weights once, off the render thread.
// WebGPU is optional. Three.js's analytic DFGApprox can shade the first frame
// and is used throughout on browsers without an available compute adapter.
const ggxKernel=`
@group(0) @binding(0) var<storage,read_write> weights:array<vec2f>;
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) gid:vec3u) {
 let nv=(f32(gid.x)+0.5)/128.0;
 let rough=(f32(gid.y)+0.5)/128.0;
 let a2=rough*rough*rough*rough;
 let v=vec3f(sqrt(1.0-nv*nv),0.0,nv);
 var sum=vec2f(0.0);
 for(var i=0u;i<256u;i++){
  let phi=6.28318530718*f32(i)/256.0;
  let t=f32(reverseBits(i))*2.3283064365386963e-10;
  let nh=sqrt((1.0-t)/(1.0+(a2-1.0)*t));
  let h=vec3f(vec2f(cos(phi),sin(phi))*sqrt(max(0.0,1.0-nh*nh)),nh);
  let vh=max(0.0,dot(v,h));
  let nl=2.0*vh*nh-nv;
  if(nl>0.0){
   let gv=nl*sqrt(a2+(1.0-a2)*nv*nv);
   let gl=nv*sqrt(a2+(1.0-a2)*nl*nl);
   let visibility=2.0*nl*vh/max(0.000001,(gv+gl)*nh);
   let fc=pow(max(0.0,1.0-vh),5.0);
   sum+=vec2f(1.0-fc,fc)*visibility;
  }
 }
 weights[gid.y*128u+gid.x]=sum/256.0;
}`;
let ggxStarted=false,ggxData=null,ggxTexture=null;
async function integrateGloss(){
 if(ggxStarted||typeof navigator==='undefined'||!navigator.gpu)return;
 ggxStarted=true;
 let device;
 try{
  const adapter=await navigator.gpu.requestAdapter({powerPreference:'low-power'});
  if(!adapter)return;
  device=await adapter.requestDevice();
  const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module:device.createShaderModule({code:ggxKernel}),entryPoint:'main'}});
  const size=128*128*8,buffer=device.createBuffer({size,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC});
  const copy=device.createBuffer({size,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});
  const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer}}]});
  const cmd=device.createCommandEncoder(),pass=cmd.beginComputePass();
  pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(16,16);pass.end();
  cmd.copyBufferToBuffer(buffer,0,copy,0,size);device.queue.submit([cmd.finish()]);
  await copy.mapAsync(GPUMapMode.READ);
  const data=new Float32Array(copy.getMappedRange());
  if(data[254]>.95&&data.every(Number.isFinite))ggxData=Uint8Array.from(data,x=>Math.round(clamp(x,0,1)*255));
  copy.unmap()
 }catch{/* An unavailable GPU or device loss leaves the analytic path active. */}
 finally{device?.destroy()}
}
function bindGloss(u){
 if(graphicsMode>0&&!ggxStarted&&typeof navigator!=='undefined'&&navigator.gpu)integrateGloss();
 if(ggxData&&!ggxTexture){
  ggxTexture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,ggxTexture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,128,128,0,gl.RG,gl.UNSIGNED_BYTE,ggxData);
  gl.activeTexture(gl.TEXTURE1)
 }
 gl.uniform1i(u('ggxTable'),ggxTexture?12:1);
 gl.uniform1f(u('integratedGGX'),ggxTexture?1:0)
}
// The legacy lighting buffers store display-like RGB. Perform the material
// calculations in linear light, and convert back before fog and post effects.
const surfaceLighting=`
${threeLight}
uniform highp sampler2D ggxTable;
uniform float integratedGGX;
vec3 fromDisplay(vec3 c){return sRGBTransferEOTF(vec4(max(c,vec3(0.)),1.)).rgb;}
vec3 toDisplay(vec3 c){return sRGBTransferOETF(vec4(max(c,vec3(0.)),1.)).rgb;}
vec2 glossWeights(vec3 n,vec3 v,float rough){
 if(integratedGGX>.5)return textureLod(ggxTable,vec2(max(0.,dot(n,v)),rough),0.).rg;
 return DFGApprox(n,v,rough);
}
// Parameters are perceptual roughness, metallic fraction, dielectric F0
// from the index of refraction, and the optional clear-coat roughness.
vec3 physicalFinish(vec3 base,vec3 paint,vec3 n,vec3 v,vec4 params,vec3 environment,float light){
 float nl=max(0.,dot(n,solar));
 vec3 f0=mix(vec3(params.z),fromDisplay(clamp(paint,0.,1.)),params.y);
 PhysicalMaterial mat=PhysicalMaterial(f0,1.,params.x);
 vec2 weights=glossWeights(n,v,params.x);
 vec3 response=clamp(f0*weights.x+weights.y,0.,1.);
 vec3 diffuse=fromDisplay(base)*(1.-params.y)*(1.-response);
 vec3 radiance=fromDisplay(environment);
 vec3 sunlight=vec3(1.,.94,.84)*nl*light*(1.-night)*(1.-.88*min(weather,1.));
 vec3 result=diffuse+radiance*response+sunlight*BRDF_GGX(solar,v,n,mat);
 if(params.w>0.){
  vec2 coat=glossWeights(n,v,params.w);
  float cover=clamp(.04*coat.x+coat.y,0.,1.);
  result=mix(result,radiance,cover)+sunlight*BRDF_GGX(solar,v,n,PhysicalMaterial(vec3(.04),1.,params.w));
 }
 return toDisplay(min(vec3(12.),result));
}
`;
