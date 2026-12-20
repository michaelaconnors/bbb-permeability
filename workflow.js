// A single example supplies the graph, each displayed message and the score.
(()=>{
 const mol=graphs[examples.indexOf('Aspirin')]
 const trace={},score=1/(1+Math.exp(-predict(mol,trace)))
 const [src,dst]=mol[3], points=mol[5].map(([x,y])=>[110+25*(x-.4),94-25*y])
 const target=3, incoming=dst.flatMap((d,i)=>d===target?[i]:[]).sort((a,b)=>points[src[a]][0]-points[src[b]][0])
 const sky='#82bdff',gold='#ffb876',teal='#52e4c9',ink='#e5f0ff',slate='#a8c0df',dark='#102138',purple='#c6abff'
 const txt=(x,y,t,c=ink,n=15,w=500)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${n}" font-weight="${w}">${t}</text>`
 const line=(a,b,c=slate,width=2,arrow=false)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${width}" stroke-linecap="round" ${arrow?'marker-end="url(#edgeArrow)"':''}/>`
 const arrow=(x,y,u,v)=>line([x,y],[u,v],teal,1.9,true)
 const circle=(x,y,r,fill,stroke='none',width=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
 const wrap=(id,w,h,desc,art)=>$(id).innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${desc}">${art}</svg>`
 const bead=(x,y,r,text,color)=>circle(x,y,r,dark,color)+txt(x,y+5,text,color,15,650)
 const short=(x,y,a,color,w=12,h=52,n=6)=>{
  const top=Math.max(.0001,...a.map(Math.abs))
  return Array.from({length:n},(_,i)=>{
   const part=a.slice(Math.floor(i*a.length/n),Math.floor((i+1)*a.length/n))
   const intensity=Math.max(...part.map(Math.abs))/top
   return `<rect x="${x-w/2}" y="${y-h/2+i*h/n}" width="${w}" height="${h/n-1}" rx="1" fill="${color}" opacity="${.21+.79*intensity}"/>`
  }).join('')
 }
 function structure(graph){
  let result=''
  mol[7].forEach((order,i)=>{
   const [x,y]=points[src[2*i]],[u,v]=points[dst[2*i]]
   if(!graph&&order===2){
    const a=(v-y)*.065,b=(x-u)*.065
    for(const s of [-1,1])result+=line([x+s*a,y+s*b],[u+s*a,v+s*b],ink,2.2)
   }else result+=line([x,y],[u,v],graph?'#8fa8cb':ink,graph?2.6:2.5)
  })
  if(!graph){
   const a=points[4],b=points[7]
   result+=circle((a[0]+b[0])/2,(a[1]+b[1])/2,24,'none',ink,1.9)
  }
  points.forEach(([x,y],i)=>{
   const oxygen=mol[6][i]==='O',c=oxygen?gold:sky
   if(i===target)result+=circle(x,y,14,'none',teal,2.2)
   if(graph)result+=circle(x,y,8.5,c,dark,1.5)
   else if(oxygen)result+=circle(x,y,10.3,'#15243a')+txt(x,y+6,'O',gold,18,650)+(i===12?txt(x-14,y+6,'H',gold,17,650):'')
  })
  return result
 }
 wrap('skeletal',220,190,'Aspirin line-angle structure with the bridging oxygen highlighted.',structure(false))
 wrap('aspGraph',220,190,'The same atomic positions rendered as 13 colored nodes connected by 13 edges.',structure(true)+incoming.map((e,j)=>{
  const [x,y]=points[src[e]]
  return bead(x,y,12,j?'C₂':'C₁',sky)
 }).join(''))
 function readout(){
  let art=short(16,71,trace.mean,teal,13,66)+short(37,71,trace.max,sky,13,66)+short(58,71,mol[4],purple,13,66)
  art+=txt(37,23,'75 inputs',slate,15)+arrow(71,71,92,71)
  const dots=[32,58,84,110]
  for(const y of dots)for(const v of [42,71,100])art+=line([105,y],[145,v],'#476682',1.1)
  for(const y of dots)art+=circle(105,y,6,sky)
  for(const y of [42,71,100])art+=line([145,y],[195,71],'#7899bc',1.5)+circle(145,y,6,sky)
  art+=circle(195,71,10,teal)+txt(145,23,'Classifier',slate,15)+txt(110,150,score.toFixed(3)+'  ·  '+(score>=.5?'BBB+':'BBB−'),teal,24,700)+txt(110,175,'Score after layer 6',slate,15)
  wrap('aspOut',220,190,'Aspirin. 75 inputs feed the classifier. Model score '+score.toFixed(3),art)
 }
 readout()
 const level=$('aspLevel')
 for(let i=1;i<=6;i++)level.add(new Option(i))
 function column(x,a,color){
  const y=79
  let s=`<path d="M${x-22} ${y-45}h-6v90h6 M${x+22} ${y-45}h6v90h-6" fill="none" stroke="${color}" stroke-width="1.7"/>`
  a.slice(0,3).forEach((v,i)=>s+=txt(x,y-24+i*20,v.toFixed(2),color,15,600))
  return s+txt(x,117,'⋮',color,17)
 }
 function draw(){
  const k=level.selectedIndex,layer=k+1,r=trace.rounds[k]
  const msg=incoming.map(i=>r.messages[i])
  let field=structure(true)
  // Color strips summarize a group of channels per cell. Positions match the graph.
  for(const i of [0,1,3,4,6,8,10,12]){
   const [x,y]=points[i]
   const offsets={0:[13,0],1:[-12,-13],3:[0,31],4:[-5,28],6:[19,0],8:[-15,-4],10:[-11,-23],12:[-12,-2]}
   const [dx,dy]=offsets[i]
   field+=short(x+dx,y+dy,trace.layers[layer][i],i===target?teal:mol[6][i]==='O'?gold:sky,9,28,5)
  }
  wrap('aspStates',220,190,'Selected atom embeddings at layer '+layer,field)
  let send=''
  ;[0,1].forEach(j=>{
   const x=j?254:46,x2=j?209:91
   send+=bead(x,36,19,j?'C₂':'C₁',sky)
   send+=line([x,56],[x,73])+short(x,105,trace.layers[k][src[incoming[j]]],sky,18,58)
   send+=short(x2,65,mol[2][incoming[j]],purple,14,40,5)
   send+=txt(x2,34,'Bond',purple,13)
   send+=arrow(x+(j?-12:12),104,x2+(j?10:-10),104)+arrow(x2,87,x2,97)
   send+=circle(x2,105,6,teal)
   send+=arrow(x2+(j?-4:4),112,j?174:126,141)
   send+=txt(j?222:78,142,j?'m₂':'m₁',teal,17,600)
  })
  send+=bead(150,151,20,'O',gold)
  wrap('aspSend',300,185,'Two carbons each send a message from their atom state and bond vector to oxygen.',send)
  const sum=txt(46,20,'m₁',teal,17)+txt(150,20,'m₂',teal,17)+txt(254,20,'Sum',ink,16)+
   column(46,msg[0],teal)+txt(98,85,'+',slate,20)+column(150,msg[1],teal)+txt(202,85,'=',slate,20)+column(254,r.sums[target],ink)+txt(150,157,'32 values per column',slate,14)
  wrap('aspSum',300,185,'Two incoming 32-value messages added entry by entry. The first three entries are shown.',sum)
  const update=txt(33,19,'Sum',ink,14)+txt(112,19,'O state',gold,14)+
    short(33,61,r.sums[target],ink,17,64)+short(112,61,trace.layers[k][target],gold,17,64)+
    arrow(33,97,51,115)+arrow(112,97,94,115)+
    '<rect x="9" y="119" width="132" height="47" rx="9" stroke="#6284a8" fill="#1e344e"/>'+
    txt(75,138,'Transform + add',ink,14)+txt(75,156,'ReLU',teal,14)+
    arrow(143,142,170,142)+line([170,142],[170,79],teal)+arrow(170,79,199,79)+
    txt(243,19,'New O',gold,15)+column(243,trace.layers[layer][target],gold)+txt(243,157,'32 values',slate,14)
  wrap('aspUpdate',300,185,'The sum and oxygen’s current state are transformed and combined to form the updated oxygen embedding.',update)
  $('aspNote').textContent='Layer '+layer+' of 6 · First three entries shown, rounded.'
  for(const el of document.querySelectorAll('.zoomFlow svg,#aspStates svg'))el.classList.add('flowPulse')
 }
 let playTimer
 function stop(){clearInterval(playTimer);playTimer=null;$('aspPlay').textContent='▶ Play layers'}
 level.onchange=()=>{stop();draw()}
 $('aspPlay').onclick=()=>{
  if(playTimer){stop();return}
  level.selectedIndex=0;draw()
  $('aspPlay').textContent='Ⅱ Pause'
  playTimer=setInterval(()=>{
   level.selectedIndex++;draw()
   if(level.selectedIndex===5)stop()
  },2100)
 }
 window.addEventListener('hashchange',stop)
 draw()
})()
