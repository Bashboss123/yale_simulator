// Phones and tablets have no keyboard, so labels drop their key names there.
const touchOnly=typeof matchMedia==='function'&&matchMedia('(hover:none) and (pointer:coarse)').matches;
const tapText=t=>t.replace(/^([A-Z]|Enter) · /,'').replace(/ · (?:[A-Z]|Enter|Space|Shift)$/,'').replace(/\bPress [A-Z] (?=to |and |again )/g,m=>'Tap the button '+m.slice(8));
function touchLabels(){
 if(!touchOnly)return;
 for(const b of $('hud').querySelectorAll('button')){
  const n=b.childNodes.length===1&&b.firstChild;
  if(n?.nodeType===3){const t=tapText(n.data);if(t!==n.data)n.data=t}
 }
}
