// Follow the routes to a selected atom through the computation graph.
(()=>{
 const ethanol=graphs[examples.indexOf('Ethanol')]
 const trace={}
 const logit=predict(ethanol,trace)
 const atoms=['C₁','C₂','O']
 const [src,dst]=ethanol[3]
 const buttons=[...document.querySelectorAll('[data-depth]')]
 let depth=0,timer,paused=false
 const px=i=>140+137*i, py=i=>58+135*i
 const label=(x,y,t,c='#e6f0ff',size=19)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle">${t}</text>`
 function render(){
  const target=$('targetAtom').selectedIndex
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===depth))
  // Work back from the target. Include the previous state itself at every step.
  const active=Array.from({length:7},()=>new Set())
  active[depth].add(target)
  const start=Math.max(0,depth-2)
  for(let row=depth;row>0;row--){
   active[row].forEach(i=>active[row-1].add(i))
   dst.forEach((i,k)=>{if(active[row].has(i))active[row-1].add(src[k])})
  }
  let diagram=''
  for(let r=start+1;r<=start+2;r++){
   const link=(a,b)=>{
    const x=px(a),y=py(r-1-start),dx=px(b)-x,dy=135,len=Math.hypot(dx,dy)
    const on=active[r].has(b),self=a===b
    if(!on)return ''
    const color=on?(self?'#91bdff':'#52e4c9'):'#34475e'
    const path='M'+(x+dx*32/len)+' '+(y+dy*32/len)+'L'+(px(b)-dx*35/len)+' '+(py(r)-dy*35/len)
    const marker=on?(self?'url(#tip)':'url(#edgeArrow)'):'none'
    return `<path d="${path}" stroke="${color}" stroke-width="${on?2.7:1.6}" stroke-dasharray="${self?'5 5':'none'}" marker-end="${marker}"/>`+
      (on&&!self&&r===depth? `<circle class="packet" r="5" cx="0" fill="#b4ffef"><animateMotion begin="indefinite" dur="1.3s" path="${path}" repeatCount="2" fill="freeze"/></circle>`:'')
   }
   for(const on of [false,true]){
    atoms.forEach((_,i)=>{if(active[r].has(i)===on) diagram+=link(i,i)})
    src.forEach((a,k)=>{if(active[r].has(dst[k])===on) diagram+=link(a,dst[k])})
   }
  }
  for(let r=start;r<start+3;r++){
   let y=py(r-start)
   diagram+=label(47,y-2,r?'Layer '+r:'Input',r===depth?'#52e4c9':'#c3d3e6',17)+label(47,y+20,r?'32 each':'38 each','#95abc7',15)
   atoms.forEach((t,i)=>{
    const on=active[r].has(i),focus=i===target&&r===depth
    const color=on?(i===2?'#ffc185':'#82bdff'):'#637694'
    if(focus) diagram+=`<circle cx="${px(i)}" cy="${y}" r="34" fill="none" stroke="#52e4c9" stroke-width="2"/>`
    diagram+=`<circle cx="${px(i)}" cy="${y}" r="27" stroke="${color}" stroke-width="2.5" fill="${on?'#213f58':'#162338'}"/>`+label(px(i),y+7,t,color,21)
   })
  }
  $('hopMap').unpauseAnimations?.()
  $('hopMap').innerHTML=diagram
  $('hopMap').querySelectorAll('animateMotion').forEach(m=>m.beginElement?.())
  const name=atoms[target],other=atoms[2-target]
  const stories=[
   'Start with '+name+'’s own 38 features. No messages have arrived yet. The green ring marks the atom you’re following.',
   target===1?'C₂ receives separate messages from C₁ and O. Both are one bond away. It combines them with its own state.':name+' receives a message from C₂ through their bond. '+other+' is two bonds away, so its own vector cannot reach '+name+' in this round.',
   target===1?'Both neighbors send their updated states through another round of message passing. C₂ already had access to all three atoms after layer 1. Now it can combine richer descriptions.':'Follow '+other+' → C₂ → '+name+'. The first layer updated C₂ using '+other+'. The second layer uses that updated C₂ to send a message to '+name+'. No direct bond between the two ends is needed.'
  ]
  for(let k=3;k<=6;k++) stories[k]='All three atoms are already within reach. Layer '+k+' reuses the bond features with new weights and the previous layer’s atom states. Compare the 32 values below as you step forward.'
  const state=trace.layers[depth][target]
  const magnitude=Math.max(...state.map(Math.abs),0.001)
  const bars=state.map((v,i)=>`<i title="Slot ${i+1} · ${v.toFixed(3)}" style="background:${v<0?'#ffc185':'#52e4c9'};opacity:${.12+.88*Math.abs(v)/magnitude}"></i>`).join('')
  $('hopNarrative').innerHTML='<h3>'+(['Before any messages','One hop','Two hops'][depth]||'Layer '+depth)+'</h3><p>'+stories[depth]+'</p><p class="sources">Contributing input nodes <b>'+atoms.filter((_,i)=>active[0].has(i)).join(' · ')+'</b></p>'
  $('stateVector').innerHTML='<strong>'+name+' · '+state.length+' '+(depth?'learned values':'input features')+'</strong><div class="strip">'+bars+'</div><div class="note">First four slots ['+state.slice(0,4).map(v=>v.toFixed(3)).join(', ')+', …]</div>'
  $('hopMap').setAttribute('aria-label',stories[depth])
 }
 function stop(){
  clearTimeout(timer);timer=null;paused=false
  $('hopPlay').textContent='▶ Play six layers'
 }
 buttons.forEach((button,i)=>button.onclick=()=>{stop();depth=i;render()})
 $('targetAtom').onchange=render
 $('hopPlay').onclick=()=>{
  if(timer){stop();paused=true;$('hopPlay').textContent='▶ Resume';$('hopMap').pauseAnimations?.();return}
  if(!paused) depth=0
  paused=false;render()
  $('hopPlay').textContent='Ⅱ Pause'
  function advance(){
   depth++;render()
   if(depth===6)stop()
   else timer=setTimeout(advance,3200)
  }
  timer=setTimeout(advance,1800)
 }
 window.addEventListener('hashchange',stop)
 render()
 teachVectors(ethanol,trace)
 const rows=trace.layers[6],max=Math.max(...trace.max)
 const fmt=n=>n.toFixed(3)
 const channel=$('channel')
 trace.max.forEach((_,i)=>channel.add(new Option(String(i+1),String(i))))
 // Start on a channel with a clear difference between the two summaries.
 const contrast=trace.max.map((v,i)=>v-trace.mean[i])
 channel.selectedIndex=contrast.indexOf(Math.max(...contrast))
 $('heat').innerHTML=rows.map((row,i)=>'<div class="heatRow"><strong>'+atoms[i]+'</strong>'+row.map((v,k)=>`<span title="${atoms[i]} · Channel ${k+1} · ${fmt(v)}" style="--a:${0.07+0.93*Math.sqrt(v/max)}"></span>`).join('')+'</div>').join('')
 function inspect(){
  const k=channel.selectedIndex
  document.querySelectorAll('.heatRow').forEach(row=>[...row.querySelectorAll('span')].forEach((cell,j)=>cell.classList.toggle('selected',k===j)))
  const nums=rows.map(r=>fmt(r[k]))
  $('poolRead').innerHTML='<div class="atomValues">'+atoms.map((a,i)=>'<span>'+a+' <b>'+nums[i]+'</b></span>').join('')+'</div>'+
    '<div class="readouts"><div>Mean · add and divide by three<strong>'+fmt(trace.mean[k])+'</strong></div><div>Max · keep the largest value<strong>'+fmt(trace.max[k])+'</strong></div></div>'
 }
 channel.onchange=inspect
 $('heat').onclick=e=>{
  if(e.target.tagName==='SPAN'){
   channel.selectedIndex=[...e.target.parentElement.querySelectorAll('span')].indexOf(e.target)
   inspect()
  }
 }
 inspect()
 $('ethanolScore').textContent='Logit '+fmt(logit)+' → score '+fmt(1/(1+Math.exp(-logit)))+' → BBB+'
})()
