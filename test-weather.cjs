// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
Object.assign(context,{AbortSignal,fetch:async()=>({ok:true,json:async()=>({current:{time:new Date().toISOString().slice(0,16),weather_code:63,temperature_2m:58.5}})})});
vm.runInNewContext(s+`
(async()=>{
 // A chosen light brings fair weather. Live follows the forecast.
 await refreshSky();assert.equal(lightPick,0);assert.equal(weather,0);while(lightPick>=0)changeLight();assert.equal(weather,2);assert.equal($('weatherText').textContent,'Rain · 59°F');
 assert(newHavenConditions(75)[2]);assert.equal(newHavenConditions(45)[1],'Fog');
 fetch=async()=>{throw Error()};await refreshSky();assert.equal(weather,2);
 weatherStamp=0;await refreshSky();assert.equal(weather,0);
 console.log('PASS weather and offline fallback')
})()`,context).catch(e=>{console.error(e);process.exitCode=1})
