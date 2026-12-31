// Anonymous public presence. No direct player-to-player connections or chat.
// Same worker: WebSocket snapshots. Across workers: merge short-lived positions.
// A player may add one short text about the campus around them: who walks and drives where.
// It is passed on as it is, and the pages check every number before they use it.
const {createServer}=require('node:http');
const {createHash}=require('node:crypto');
const {WebSocketServer}=require('ws');
const people=new Map(),peers=new Set(),ttl=8000,cap=64,most=12000;
const visible=r=>Date.now()-r[1]<ttl&&r[2]!==null;
let syncing,clock,cache;
function unpack(raw){
 if(raw.length>most+512)return;
 let packet;try{packet=JSON.parse(raw.toString())}catch{return}
 if(!Array.isArray(packet))return;
 const [token,v,news]=packet;
 if(news!==undefined&&(typeof news!=='string'||news.length>most||!/^1\|[\x20-\x7e]*$/.test(news)))return;
 if(typeof token!=='string'||!/^[0-9a-f]{32}$/.test(token))return;
 if(v!==null){
  if(!Array.isArray(v)||v.length!==18||!v.every(Number.isFinite))return;
  const bounds=[1800,1800,1000,7,7,3,4,3,3,1,1,0,1,14,1,1,1,1];
  if(v.some((n,i)=>Math.abs(n)>bounds[i]||i>=5&&(!Number.isInteger(n)||n<0&&!(i===13&&n===-4))))return
 }
 return [createHash('sha256').update(token).digest('hex').slice(0,12),Date.now(),v,news]
}
function prune(){
 const now=Date.now();
 for(const [id,r] of people)if(now-r[1]>=ttl)people.delete(id)
}
function update(r){
 prune();
 if(!people.has(r[0])&&(r[2]===null||people.size>=cap))return false;
 const old=people.get(r[0]);if(!r[3]&&old?.[3]&&r[1]-old[4]<2500){r[3]=old[3];r[4]=old[4]}else if(r[3]){r[4]=r[1];pass(r)}
 people.set(r[0],r);return true
}
// Straight on to everybody with an open socket here.
function pass(r){
 if(!peers.size)return;const text=JSON.stringify(['~',r[0],r[3]]);
 for(const ws of peers)if(ws.uid&&ws.uid!==r[0]&&ws.readyState===1&&ws.bufferedAmount<65536)ws.send(text)
}
// Whoever asks by request gets the texts along with the positions.
function frame(id,full){
 return JSON.stringify([id,...Array.from(people.values()).filter(r=>r[0]!==id&&visible(r)).map(r=>full&&r[3]&&Date.now()-r[4]<4000?[r[0],r[2],r[3]]:[r[0],r[2]])])
}
async function sync(){
 if(syncing)return syncing;
 syncing=(async()=>{
  try{
   if(!process.env.VERCEL)return;
   cache??=(await import('@vercel/functions')).getCache({namespace:'yalepublic-v1'});
   const rows=await cache.get('presence');
   prune();
   if(Array.isArray(rows))for(const r of rows){
    const old=people.get(r[0]);
    if((old||people.size<cap)&&Date.now()-r[1]<ttl&&(!old||old[1]<r[1])){people.set(r[0],r);if(r[3]&&r[4]!==old?.[4])pass(r)}
   }
   await cache.set('presence',Array.from(people.values()),{ttl:10})
  }catch(e){console.warn('Presence sync unavailable',e.name)}
 })();
 try{await syncing}finally{syncing=null}
}
function allowed(req){
 const origin=req.headers.origin;
 return (!origin||origin==='https://'+req.headers.host||origin==='http://'+req.headers.host)&&req.headers['sec-fetch-site']!=='cross-site'
}
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(!allowed(req))return res.writeHead(403).end();
 if(req.method==='GET')return res.writeHead(200,{'content-type':'application/json'}).end('{"room":"Cross Campus","protocol":1}');
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return res.writeHead(405).end();
 let raw='';
 try{
  if(req.body!==undefined)raw=typeof req.body==='string'||Buffer.isBuffer(req.body)?req.body:JSON.stringify(req.body);
  else for await(const part of req){raw+=part;if(raw.length>most+512)return res.writeHead(413).end()}
 }catch{return res.writeHead(400).end()}
 const r=unpack(raw);if(!r)return res.writeHead(400).end();
 if(!r[2]){
  // A retry can arrive after expiry or hit a different worker.
  if(!people.has(r[0]))await sync();
  if(people.has(r[0])){people.set(r[0],r);await sync()}
  return res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify([r[0]]))
 }
 if(!update(r))return res.writeHead(429).end();
 await sync();
 res.writeHead(200,{'content-type':'application/json'}).end(frame(r[0],true))
});
const wss=new WebSocketServer({server,maxPayload:most+512,perMessageDeflate:false,verifyClient:info=>allowed(info.req)});
function broadcast(){
 const now=Date.now();prune();
 for(const ws of peers){
  if(now-ws.last>12500){ws.terminate();continue}
  if(ws.uid&&ws.readyState===1&&ws.bufferedAmount<16384)ws.send(frame(ws.uid))
 }
}
wss.on('connection',ws=>{
 ws.last=Date.now();ws.on('error',()=>ws.terminate());
 if(peers.size>=cap)return ws.close(1013,'Busy');
 peers.add(ws);
 if(!clock){
  let seq=0;clock=setInterval(()=>{broadcast();if(++seq%10===1)sync()},100);
  clock.unref?.()
 }
 ws.on('message',raw=>{
  const now=Date.now();if(ws.uid&&now-ws.last<45)return;
  const r=unpack(raw);if(!r||!r[2]||ws.uid&&ws.uid!==r[0])return ws.close(1008);
  if(!update(r))return ws.close(1013);
  ws.uid=r[0];ws.last=now
 });
 ws.on('close',()=>{
  peers.delete(ws);
  if(ws.uid&&people.get(ws.uid)?.[1]<=ws.last)people.set(ws.uid,[ws.uid,Date.now(),null]);
  if(!peers.size){clearInterval(clock);clock=null;sync()}
 })
});
module.exports=server;
