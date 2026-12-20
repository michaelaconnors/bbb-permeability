// Native buttons support mouse, keyboard, and touch. One floating definition
// keeps long explanations clear of the scrollable model comparison table.
(()=>{
 const terms={
  embedding:'A learned list of numbers describing an atom and its surroundings. Each layer gives every atom 32 updated values.',
  'message passing':'Each atom uses information from its bonded neighbors to update its own vector. Each round extends the reach by one bond.',
  'vector':'An ordered list of numbers. A column vector stacks them vertically.',
  'edges':'Connections between atoms. Each bond carries one message in each direction.',
  'nodes':'The points in the graph. Here each represents a heavy atom, with its hydrogen count included as a feature.',
  'molecular features':'Whole-molecule measurements such as molecular weight and polar surface area. These join the pooled atom vectors before classification.',
  ROC:'Receiver operating characteristic. The ROC curve plots the fraction of positives detected against the fraction of negatives incorrectly flagged as the cutoff changes.',
  AUC:'Area under the curve. Here it measures how well scores rank BBB+ above BBB− across cutoffs. A value of 1 is perfect ranking and 0.5 is chance ranking.',
  accuracy:'The fraction of all predictions that match the recorded labels. Here 695 of 776 test molecules were classified correctly.',
  sensitivity:'Of all actual BBB+ molecules, the fraction the model called positive. Also known as recall.',
  specificity:'Of all actual BBB− molecules, the fraction correctly called negative.',
  precision:'Of the molecules predicted BBB+, the fraction actually labeled BBB+.',
  recall:'Of the molecules labeled BBB+, the fraction correctly predicted BBB+. Also called sensitivity.',
  scaffold:'A molecular core defined here by rings and the chains linking them. Molecules with different side groups can share a Murcko scaffold.',
  logit:'The final raw output before the sigmoid. A logit of zero gives a score of 0.50.',
  sigmoid:'A function that maps a raw number to a score between 0 and 1. Larger logits produce larger scores.',
  ReLU:'Rectified linear unit. It keeps positive values unchanged and replaces negative values with zero.',
  pooling:'Combining a variable number of atom vectors into one fixed-length description. This model takes both the mean and maximum of each channel.',
  channel:'One position in a learned vector. Unlike an input such as hydrogen count, a channel has no predefined chemical meaning.',
  'feature vector':'An ordered list of numbers describing one item. Every atom has the same 38 slots in the same order.',
  'directed edge':'A connection with a sender and a receiver. A C–O bond supplies two directed edges, C to O and O to C.',
  'hidden layer':'An intermediate layer of learned values between the input and output.',
  'cross-entropy':'The loss used to train this classifier. A confident wrong prediction receives a much larger penalty than an uncertain one.',
  'epoch':'One complete pass through the training molecules.',
  'SGD':'Stochastic gradient descent. The model updates its weights using the average gradient from each mini-batch.',
  'parameters':'The weights and biases adjusted during training. They remain fixed while you explore molecules.',
  'threshold':'The score used to separate the two classes. The evaluation uses 0.50. Raising the threshold usually reduces false alarms and misses more positives.',
  'logP':'A measure of how a neutral compound partitions between octanol and water. Larger values indicate a preference for the octanol phase.'
 }
 const names=Object.keys(terms),pattern=new RegExp('\\b('+names.join('|')+')\\b','gi')
 const tip=document.createElement('div')
 tip.id='definition';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip)
 let active=null,sticky=false
 function close(){if(active)active.removeAttribute('aria-describedby');active=null;sticky=false;tip.hidden=true}
 function position(){
  if(!active)return
  const r=active.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
  tip.style.left=Math.max(10,Math.min(innerWidth-w-10,r.left+r.width/2-w/2))+'px'
  tip.style.top=(r.top>h+14?r.top-h-9:Math.max(8,Math.min(innerHeight-h-8,r.bottom+9)))+'px'
 }
 function open(el){
  if(active!==el)close()
  active=el;tip.textContent=terms[el.dataset.word];tip.hidden=false
  el.setAttribute('aria-describedby',tip.id);position()
 }
 function annotate(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  const nodes=[]
  while(walker.nextNode())nodes.push(walker.currentNode)
  for(const n of nodes){
   if(n.parentElement.closest('svg,math,select,option,button,pre,code,summary,a,script,style,small,.eq'))continue
   const s=n.textContent,parts=s.split(pattern)
   if(parts.length===1)continue
   n.replaceWith(...parts.map((p,i)=>{
    if(i%2===0)return p
    const word=names.find(k=>k.toLowerCase()===p.toLowerCase())
    const b=document.createElement('button')
    b.type='button';b.className='term';b.dataset.word=word;b.textContent=p
    b.onmouseenter=()=>open(b)
    b.onmouseleave=()=>{if(!sticky&&active===b&&document.activeElement!==b)close()}
    b.onfocus=()=>open(b)
    b.onblur=()=>{if(active===b)close()}
    b.onclick=()=>{if(active===b&&sticky)close();else{open(b);sticky=true}}
    return b
   }))
  }
 }
 document.querySelectorAll('#results, #math article, #network p, #network .flowPanel figcaption, #overview .stats').forEach(annotate)
 document.addEventListener('pointerdown',e=>{if(active&&!active.contains(e.target))close()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
 window.addEventListener('scroll',close,true)
 window.addEventListener('resize',position)
 window.addEventListener('hashchange',close)
})()
