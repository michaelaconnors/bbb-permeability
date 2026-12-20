// Native MathML. Keep the symbol and its dimensions together so layer changes
// update every occurrence, including transposes in the reverse pass.
;(() => {
 const root = document.getElementById('derivation')
 const row = s => `<mrow>${s}</mrow>`
 const id = s => `<mi>${s}</mi>`
 const op = s => `<mo stretchy="false">${s}</mo>`
 const num = n => `<mn>${n}</mn>`
 const fn = s => `<mi mathvariant="normal">${s}</mi>`
 const frac = (a,b) => `<mfrac>${row(a)}${row(b)}</mfrac>`
 const sub = (a,b) => `<msub>${row(a)}${row(b)}</msub>`
 const sup = (a,b) => `<msup>${row(a)}${row(b)}</msup>`
 const group = a => op('(')+a+op(')')
 const T = a => sup(group(a),fn('T'))
 const vec = a => `<munder accentunder="true"><mrow>${id(a)}<mspace depth=".16em"/></mrow><mo stretchy="true">―</mo></munder>`
 const index = s => [...s].map(c=>/[0-9]/.test(c)?num(c):/[+→,]/.test(c)?op(c):id(c)).join('')
 const sym = (a,b='',t='') => {
  if(!t)return b?sub(a,index(b)):a
  const exponent=group(index(t))
  return b?`<msubsup>${row(a)}${row(index(b))}${row(exponent)}</msubsup>`:sup(a,exponent)
 }
 const v = (a,b,t)=>sym(vec(a),b,t)
 const w = (b,t='t')=>sym(id('W'),b,t)
 const h = (i,t='t')=>v('h',i,t)
 const m = v('m','j→i','t'), a=v('a','i','t'), e=v('e','ji')
 const bm=v('b','m','t'),bu=v('b','u','t')
 const u=v('u','j→i','t'), q=(i)=>v('q',i,'t')
 const mean=sub(vec('h'),fn('mean')), max=sub(vec('h'),fn('max'))
 const r=vec('r'), g=vec('g'), z=vec('z'), c=vec('c')
 const W=w('c',''), b=v('b','c'), wo=v('w','o'), bo=sym(id('b'),'o')
 const p=id('p'), s=id('s'), y=id('y'), loss=id('ℓ')
 const plus=op('+'), eq=op('='), mul=op('⊙'), minus=op('−'), one=num(1)
 const sum = (i,top='') => top?`<munderover><mo>∑</mo>${row(i)}${row(top)}</munderover>`:`<munder><mo>∑</mo>${row(i)}</munder>`
 const nei = i => id('𝒩')+group(id(i))
 const neighbors = sum(id('j')+op('∈')+nei('i'))
 const atoms = sum(id('i')+eq+one,id('n'))
 const bonds = sum(index('j→i'))
 const relu = x=>fn('ReLU')+group(x)
 const grad = x=>sub(op('∇'),x)+loss
 const mask = x=>sup(fn('ReLU'),op('′'))+group(x)
 const math = x=>`<math>${x}</math>`
 const block = x=>`<math display="block">${x}</math>`
 const D = (x,size,kind='')=>`<munder class="labeled ${kind}" accentunder="false"><mrow><mspace depth="0.9em"/>${x}</mrow><mrow><mspace width="0.32em" height="1em"/><mtext class="dim" data-size="${size}">${size}</mtext><mspace width="0.32em"/></mrow></munder>`
 const result=(x,size='32×1')=>D(x,size,'answer')
 const param=(x,size='32×1')=>D(x,size,'weight')
 const atom=(i)=>D(h(i),'d×1')
 const mat=(k)=>param(w(k),{n:'32×d',e:'32×9',s:'32×d',a:'32×32'}[k])
 const col=x=>D(x,'32×1')
 const scalar=x=>D(x,'1×1')
 const pre = mat('n')+atom('j')+plus+mat('e')+D(e,'9×1')+plus+param(bm)
 const update = mat('s')+atom('i')+plus+mat('a')+col(a)+plus+param(bu)
 const check = (work,out)=>`<div class="shapeCheck">${work}　→　<strong>${out}</strong></div>`
 const d='<span data-width>38</span>'
 const inputProduct=`(32 × ${d})(${d} × 1)`
 const panel=(formula,work='')=>`<div class="eq">${[formula].flat().map(block).join('')}${work}</div>`
 // Long equations use an aligned continuation line at phone widths.
 const fit = (left,right,work='') => `<div class="eq"><div class="wideEq">${block(left+right)}</div><div class="splitEq">${block(left)}${block(right)}</div>${work}</div>`
 const pair=(first,second)=>`<div class="derivPair">${first}${second}</div>`
 const step=(number,title,body)=>`<article><h3><span>${number}</span><strong>${title}</strong></h3>${body}</article>`
 const table = (head,rows)=>`<div class="weightGrid"><table><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(t=>`<tr>${t.map((x,i)=>`<td>${i?x:math(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
 const list=(...xs)=>xs.join(op(','))
 const note = t=>`<p class="mathTip">${t}</p>`
 const control=`<div class="mathControls"><div role="group" aria-label="Dimensions for message passing"><button type="button" aria-pressed="true" data-depth="38">Layer 1</button><button type="button" aria-pressed="false" data-depth="32">Layers 2–6</button></div><output aria-live="polite">t = 0 · 38 input features</output><label><input type="checkbox" checked>Show dimensions</label></div>`

 const intro=`<h2>1. Inputs and notation</h2>
 <p>Let ${math(id('j'))} send a message to atom ${math(id('i'))}. Underlined lowercase letters are column vectors, uppercase letters are matrices and plain lowercase letters are scalars. Parenthesized superscripts label the layer. We start at ${math(id('t')+eq+num(0))}.</p>
 ${table(['Symbol','Meaning','Shape'],[
  [v('x','i'),'Atom features, including element and charge','38 × 1'],
  [e,'Bond features, including type and aromaticity','9 × 1'],
  [h('i'),'Atom state entering a layer (dₜ = 38 initially, then 32)','dₜ × 1'],
  [list(m,a),'One message and the sum of incoming messages','32 × 1 each'],
  [g,'Whole-molecule descriptors','11 × 1']
 ])}
 <details><summary>Weight matrices, biases and parameter counts</summary>
 <p>Each layer has its own weights. All atoms and bonds in that layer share them. The input width dₜ is 38 at t = 0 and 32 at t = 1 through 5.</p>
 ${table(['Parameter','Role','Shape'],[
  [w('n'),'Neighbor state','32 × dₜ'],[w('e'),'Bond features','32 × 9'],[bm,'Message bias','32 × 1'],
  [w('s'),'Self state','32 × dₜ'],[w('a'),'Aggregated messages','32 × 32'],[bu,'Update bias','32 × 1'],
  [W,'Hidden weights','16 × 75'],[b,'Hidden bias','16 × 1'],[wo,'Output weights','16 × 1'],[bo,'Output bias','Scalar']
 ])}
 <p>Layer 1 has 3,808 parameters. Layers 2–6 have 3,424 each. The classifier adds 1,216 in the hidden layer and 17 in the output layer.</p>
 <p><b>3,808 + 5 × 3,424 + 1,216 + 17 = 22,161 trainable parameters.</b></p></details>`

 const forward=`<h2 id="atomSteps" tabindex="-1">2. Forward propagation · one message-passing layer</h2>
 <div class="mathLegend"><span>Inputs</span><span>Learned parameters</span><span>Results</span></div>
 ${step('01','Initialize atoms and bonds',`
 <p>Start each atom with its feature vector. Each bond appears twice, once in each direction, with identical features.</p>
 ${pair(panel(result(h('i','0'),'38×1')+eq+D(v('x','i'),'38×1')),panel(result(e,'9×1')+eq+D(v('e','ij'),'9×1')))}
 ${note('Only the atom states change between layers. Messages can differ in opposite directions when the sending atoms have different states.')}`)}
 ${step('02','Message · affine transformation and ReLU',`
 <p>Multiply the sender’s state and the bond features by separate matrices. Both products have 32 entries, so we can add them and the message bias. ReLU replaces each negative entry with zero.</p>
 ${fit(result(m)+eq,relu(pre),check(inputProduct+' + (32 × 9)(9 × 1) + (32 × 1)','32 × 1'))}
 ${note(`Call the sum inside ReLU ${math(u)}. Each row of the neighbor matrix takes a dot product with the sender’s ${d} entries. The bond matrix does the same with 9 entries.`)}`)}
 ${step('03','Aggregate · sum over incoming bonds',`
 <p>${math(nei('i'))} is the set of atoms bonded to atom ${math(id('i'))}. Add their messages entry by entry. No weights are learned in this step.</p>
 ${panel(result(a)+eq+neighbors+col(m),check('Aspirin’s ester oxygen receives two messages　 (32 × 1) + (32 × 1)','32 × 1'))}
 ${note('Adding more neighbors changes the values, but the vector always has 32 entries. An atom with no neighbors receives a zero vector.')}`)}
 ${step('04','Update · affine transformation and ReLU',`
 <p>Combine the receiving atom’s own state with its aggregated messages. Both contributions are transformed before the update bias is added.</p>
 ${fit(result(h('i','t+1'))+eq,relu(update),check(inputProduct+' + (32 × 32)(32 × 1) + (32 × 1)','32 × 1'))}
 <p>Call the sum inside ReLU ${math(q('i'))}. All atoms update simultaneously from the previous layer. Repeating this step sequence six times gives ${math(h('i','6'))} for every atom.</p>`)}
 <details><summary>How the column vectors map to PyTorch tensors</summary>
 <p>The equations follow one atom at a time. PyTorch stacks transposed vectors as rows. For a graph with n atoms and b undirected bonds, each bond creates two directed edges.</p>
 ${table(['Tensor','Rows','Shape'],[
 [sym(id('H'),'','t'),'Current atom states','n × dₜ'],[id('E'),'Directed bond features','2b × 9'],[sym(id('M'),'','t'),'Messages','2b × 32'],[sym(id('A'),'','t'),'Incoming sums','n × 32'],[sym(id('H'),'','t+1'),'Updated atom states','n × 32']
 ])}
 <p>In the code, <code>node_transform</code> carries the message bias and <code>self_transform</code> carries the update bias. The other two transformations have no bias. <code>index_add</code> sums the messages by receiving atom.</p></details>`
 const readout=`<h2 id="readSteps" tabindex="-1">3. Forward propagation · one molecule</h2>
 ${step('05','Pooling · mean and maximum',`
 <p>For each of the 32 channels, take the average and the largest value across all n atoms. Different channels can reach their maxima at different atoms.</p>
 ${pair(panel(result(mean)+eq+frac(one,id('n'))+atoms+col(h('i','6'))),panel(result(max)+eq+sub(fn('max'),id('i'))+col(h('i','6'))))}
 ${note('Both operations reduce an n × 32 table to a single column of 32 numbers.')}`)}
 ${step('06','Concatenate · assemble the classifier input',`
 <p>Stack the two pooled vectors and the 11 molecular features end to end. The double bar denotes concatenation.</p>
 ${panel(result(r,'75×1')+eq+op('[')+col(mean)+op('‖')+col(max)+op('‖')+D(g,'11×1')+op(']'),check('32 + 32 + 11 entries','75 × 1'))}`)}
 ${step('07','Hidden layer · affine transformation and activation',`
 <p>Each row of the weight matrix combines all 75 inputs into one preactivation. ReLU acts independently on the 16 entries.</p>
 ${panel(result(z,'16×1')+eq+param(W,'16×75')+D(r,'75×1')+plus+param(b,'16×1'),check('(16 × 75)(75 × 1) + (16 × 1)','16 × 1'))}
 ${panel(result(c,'16×1')+eq+relu(D(z,'16×1')))}`)}
 ${step('08','Output layer · logit and sigmoid',`
 <p>Transpose the output weight vector to take a dot product. Adding a scalar bias gives the logit. The sigmoid converts it to a score between zero and one.</p>
 ${panel(result(s,'1×1')+eq+param(T(wo),'1×16')+D(c,'16×1')+plus+param(bo,'1×1'),check('(1 × 16)(16 × 1) + (1 × 1)','scalar'))}
 ${panel(result(p,'1×1')+eq+id('σ')+group(scalar(s))+eq+frac(one,one+plus+sup(id('e'),minus+s)))}
 ${note('A logit of 0 gives a score of 0.50, the BBB+ decision threshold. The score indicates model support for BBB+. It does not measure the fraction of drug entering the brain.')}`)}
 <h2>4. Training objective · binary cross-entropy</h2>
 ${step('09','Compare the score with the label',`
 <p>For one molecule, the label y is 1 for BBB+ and 0 for BBB−. Only one of the two terms contributes to the loss.</p>
 ${panel(result(loss,'1×1')+eq+minus+y+fn('log')+group(p)+minus+group(one+minus+y)+fn('log')+group(one+minus+p))}
 ${note('The training code uses BCEWithLogitsLoss, which evaluates this loss directly from the logit for numerical stability. The decision threshold is only used for classification.')}`)}`

 const derivative=(top,bottom)=>frac(op('∂')+top,op('∂')+bottom)
 const ds=derivative(loss,s), dz=grad(z)
 const dg=(x,size='32×1')=>D(grad(x),size)
 const du=grad(u), dq=i=>grad(q(i))
 const at=(x,i)=>sub(group(x),index(i))
 const invN=frac(one,id('n'))
 const back=`<div class="reverse"><h2 id="gradSteps" tabindex="-1">5. Backpropagation · classifier and pooling</h2>
 <p>Read the graph backward. A gradient tells us how the loss changes when we perturb each entry. The gradient of a matrix has the same dimensions as that matrix. Read ${math(grad(z))} as the gradient of the loss with respect to ${math(z)}. The symbol ${math(mul)} means elementwise multiplication.</p>
 ${step('10','Output error · apply the chain rule',`
 <p>Multiply the derivative of the loss with respect to the score by the derivative of the sigmoid. The two factors of p(1 − p) cancel.</p>
 ${panel([derivative(loss,p)+eq+frac(p+minus+y,p+group(one+minus+p)),derivative(p,s)+eq+p+group(one+minus+p),result(ds,'1×1')+eq+derivative(loss,p)+derivative(p,s)+eq+p+minus+y])}
 ${note('A positive example with a score of 0.8 has an output gradient of −0.2. Increasing the logit would reduce the loss.')}`)}
 ${step('11','Output weights and bias',`
 <p>The same scalar error scales each of the 16 hidden activations. The output bias passes the error through unchanged.</p>
 ${pair(panel(result(grad(wo),'16×1')+eq+scalar(ds)+D(c,'16×1')),panel(result(derivative(loss,bo),'1×1')+eq+scalar(ds)))}`)}
 ${step('12','Hidden layer · back through ReLU',`
 <p>Send the output error through the output weights, then apply the ReLU derivative. The mask is 1 for positive preactivations and 0 elsewhere, including zero in PyTorch.</p>
 ${panel(result(dz,'16×1')+eq+group(scalar(ds)+param(wo,'16×1'))+mul+D(mask(z),'16×1'),check('Scalar times (16 × 1), then entrywise multiplication','16 × 1'))}
 <p>The outer product supplies one derivative per hidden weight. The bias receives the preactivation gradient directly.</p>
 ${panel(result(grad(W),'16×75')+eq+dg(z,'16×1')+D(T(r),'1×75'),check('(16 × 1)(1 × 75)','16 × 75'))}
 ${pair(panel(result(grad(b),'16×1')+eq+dg(z,'16×1')),panel(result(grad(r),'75×1')+eq+param(T(W),'75×16')+dg(z,'16×1')))}`)}
 ${step('13','Split the gradient and reverse pooling',`
 <p>Split the gradient into the same three blocks used in step 06. The last 11 entries belong to the fixed molecular descriptors.</p>
 ${fit(result(grad(r),'75×1')+eq,op('[')+dg(mean)+op('‖')+dg(max)+op('‖')+dg(g,'11×1')+op(']'))}
 <p>Every atom receives 1/n of the mean gradient. In each channel k, the first atom attaining the maximum receives the entire max gradient. Call that atom ${math(sub(id('i'),id('k')))}.</p>
 ${fit(result(at(grad(h('i','6')),'k'),'1×1')+eq+invN+at(grad(mean),'k'),plus+sub(num(1),id('i')+eq+sub(id('i'),id('k')))+at(grad(max),'k'))}
 <p>In one example channel, ethanol’s three atoms have values 0, 3 and 6. A mean gradient of 3 gives each atom 1. A max gradient of 2 goes entirely to oxygen.</p>
 <div class="routeExample">${document.getElementById('poolRouting').innerHTML}</div>`)}
 <h2>6. Backpropagation · reverse one graph layer</h2>
 <p>Work from t = 5 back to t = 0. The 32 × 1 vectors ${math(u)} and ${math(q('i'))} are the sums immediately before ReLU in steps 02 and 04. Within a layer, add contributions wherever the same weight is used more than once.</p>
 ${step('14','Reverse the atom update',`
 <p>First mask each atom’s incoming gradient. Then form the outer products for the self and aggregate matrices, summing over atoms.</p>
 ${panel(result(dq('i'))+eq+dg(h('i','t+1'))+mul+col(mask(q('i'))))}
 ${panel(result(grad(w('s')),'32×d')+eq+atoms+col(dq('i'))+D(T(h('i')),'1×d'),check(`(32 × 1)(1 × ${d}) per atom`,`32 × ${d}`))}
 ${panel(result(grad(w('a')),'32×32')+eq+atoms+col(dq('i'))+D(T(a),'1×32'),check('(32 × 1)(1 × 32) per atom','32 × 32'))}
 ${pair(panel(result(grad(bu))+eq+atoms+col(dq('i'))),panel(result(grad(a))+eq+param(T(w('a')),'32×32')+col(dq('i'))))}`)}
 ${step('15','Reverse aggregation and message activation',`
 <p>Every incoming message gets the full gradient of the sum. Each message then applies its own ReLU mask.</p>
 ${panel([result(grad(m))+eq+dg(a),result(du)+eq+dg(m)+mul+col(mask(u))])}`)}
 ${step('16','Message weights and bias',`
 <p>Sum over directed edges. A bond contributes twice, once for each sender. Each outer product recovers the dimensions of its weight matrix.</p>
 ${panel(result(grad(w('n')),'32×d')+eq+bonds+col(du)+D(T(h('j')),'1×d'),check(`(32 × 1)(1 × ${d}) per direction`,`32 × ${d}`))}
 ${panel(result(grad(w('e')),'32×9')+eq+bonds+col(du)+D(T(e),'1×9'),check('(32 × 1)(1 × 9) per direction','32 × 9'))}
 ${panel(result(grad(bm))+eq+bonds+col(du))}`)}
 ${step('17','Combine the two paths back to each atom',`
 <p>Atom j influenced its own update and every message it sent. Add those contributions to recover its previous state gradient.</p>
 ${fit(result(grad(h('j')),'d×1')+eq+param(T(w('s')),'d×32')+col(dq('j')),plus+sum(id('i')+op('∈')+nei('j'))+param(T(w('n')),'d×32')+col(du),check(`(${d} × 32)(32 × 1) on each path`,`${d} × 1`))}
 <p>At t = 0, this gives 38 derivatives per atom. Earlier in the backward pass, the 32 entries feed the preceding layer.</p>
 <details><summary>What happens to a bond’s gradient?</summary><p>For one direction in one layer, multiply by the transposed bond matrix.</p>
 ${panel(result(sub(group(grad(e)),id('t')),'9×1')+eq+param(T(w('e')),'9×32')+col(du),check('(9 × 32)(32 × 1)','9 × 1'))}
 <p>Sum over all six uses of that directed feature vector. If both directions are treated as copies of a single input, add both directions as well. Training leaves the input features fixed.</p></details>`)}
 <h2 id="trainSteps" tabindex="-1">7. Optimization · mini-batch SGD</h2>
 ${step('18','Average gradients and update the parameters',`
 <p>Let θ stand for any learned weight or bias. For a batch of B molecules, average their gradients once, then subtract the result scaled by the learning rate η.</p>
 ${panel(id('θ')+op('←')+id('θ')+minus+frac(id('η'),id('B'))+sum(id('k')+eq+one,id('B'))+sub(op('∇'),id('θ'))+sub(loss,id('k')),check('For the hidden weights　 (16 × 75) − η · (16 × 75)','16 × 75'))}
 <p>Training used η = 0.1, batches of up to 32 molecules and no weight decay. The website runs only the forward pass with the saved weights.</p>`)}</div>`
 root.innerHTML=intro+control+'<div class="formulaBody">'+forward+readout+back+'</div>'
 const buttons=root.querySelectorAll('[data-depth]')
 const widths=root.querySelectorAll('[data-width]')
 const formulaBody=root.querySelector('.formulaBody')
 function setWidth(n){
  buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.depth===n)))
  root.querySelector('output').textContent=n==='38'?'t = 0 · 38 input features':'t = 1–5 · 32 input features'
  widths.forEach(x=>x.textContent=n)
  root.querySelectorAll('[data-size]').forEach(x=>x.textContent=x.dataset.size.replace('d',n))
 }
 buttons.forEach(button=>button.onclick=()=>setWidth(button.dataset.depth))
 setWidth('38')
 // Retain the expressions themselves when hiding dimension labels.
 const annotations=Array.from(root.querySelectorAll('munder.labeled'),el=>[el,el.firstElementChild.cloneNode(true)])
 root.querySelector('input').onchange=event=>{
  const show=event.target.checked
  formulaBody.classList.toggle('noShapes',!show)
  for(const [el,plain] of annotations){
   if(show)plain.replaceWith(el)
   else el.replaceWith(plain)
  }
  if(show)setWidth(root.querySelector('[aria-pressed=true]').dataset.depth)
 }
 document.querySelectorAll('#math [data-go]').forEach(b=>b.onclick=()=>{
  const dest=document.getElementById(b.dataset.go)
  dest.focus({preventScroll:true})
  dest.scrollIntoView({block:'start'})
 })
})()
