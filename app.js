const $=id=>document.getElementById(id)
function route(){
 let id=location.hash.slice(1)
 if(!$(id)||$(id).tagName!='SECTION')id='overview'
 document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id)
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id))
 scrollTo(0,0)
}
onhashchange=route;route()
function options(id,list){list.forEach(t=>$(id).add(new Option(t)))}
options('sample',[...examples,'Custom ring'])
options('core',['Benzene','Cyclohexane','Pyridine'])
for(let k of ['left','right'])options(k,['Methyl','Hydroxyl','Amino','Fluoro','Chloro','Bromo','Methoxy','Ethyl','Cyano','Carboxyl','Carboxamide','Dimethylamino'])
$('right').selectedIndex=1
let current
function draw(){
 const ix=k=>$(k).selectedIndex,i=ix('sample')
 current=graphs[i<examples.length?i:examples.length+144*ix('core')+12*ix('left')+ix('right')]
 const [s,x,e,[src,dst],g,xy,atoms,bonds]=current
 $('result').textContent=''
 $('title').textContent=$('sample').value
 $('smiles').textContent=s
 $('counts').textContent=x.length+' heavy atoms · '+bonds.length+' bonds'
 let [a,b]=[0,1].map(k=>xy.map(p=>p[k])),span=v=>Math.max(...v)-Math.min(...v),mid=v=>Math.min(...v)+span(v)/2
 let scale=Math.min(42,370/span(a),178/span(b)),points=xy.map(([x,y])=>[220+(x-mid(a))*scale,116-(y-mid(b))*scale])
 let svg=''
 bonds.forEach((order,i)=>{
 let [x,y]=points[src[2*i]],[u,v]=points[dst[2*i]],len=Math.hypot(u-x,v-y)
 for(let h of order===1?[0]:order===3?[-5,0,5]:[-2.5,2.5]){
 let dx=h*(v-y)/len,dy=h*(x-u)/len
 svg+='<line stroke="#cfe3f8" stroke-width="2" x1="'+(x+dx)+'" y1="'+(y+dy)+'" x2="'+(u+dx)+'" y2="'+(v+dy)+'" '+(order===1.5&&h>0?'stroke-dasharray="4 3"':'')+'/>'
 }
 })
 points.forEach(([x,y],i)=>{let el=atoms[i];if(el!=='C')svg+='<circle cx="'+x+'" cy="'+y+'" r="11" fill="#19273f"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-weight="bold" fill="'+(el==='O'?'#ff9292':el==='N'?'#83bdff':'#2dd4bf')+'">'+el+'</text>'})
 $('mol').innerHTML=svg
}
$('sample').onchange=draw
for(let k of ['left','right','core'])$(k).onchange=()=>{$('sample').selectedIndex=examples.length;draw()}
draw()
const threshold=0.5
function explainPrediction(z){
 const p=1/(1+Math.exp(-z))
 const positive=p>=threshold
 const label=positive?'BBB+ · Permeable':'BBB− · Non-permeable'
 const score=p.toFixed(4)
 const cutoff=threshold.toFixed(2)
 const comparison=p===threshold?'equal to':positive?'above':'below'
 return `<div class="prediction">
   <div class="verdict"><strong>${label}</strong><span>BBB+ score <b>${score}</b></span></div>
   <div class="scale" aria-hidden="true">
     <div class="track"><i style="left:${threshold*100}%"></i><span style="left:${p*100}%"></span></div>
     <div class="ticks"><span>0 · BBB−</span><span>${cutoff} cutoff</span><span>BBB+ · 1</span></div>
   </div>
   <p>The score is ${comparison} the ${cutoff} cutoff, so the model predicts <b>${positive?'BBB+':'BBB−'}</b>. Higher scores favor the permeable class. The score does not tell us how much of a dose enters the brain.</p>
   <details><summary>How do the logit and threshold work?</summary>
    <p><b>Logit (${z.toFixed(3)})</b> is the network’s raw output. Negative values favor BBB−, positive values favor BBB+, and zero gives a score of 0.50.</p>
    <p><b>Sigmoid</b> converts the logit to a score between 0 and 1. For this molecule,</p>
    <math display="block"><mi>p</mi><mo>=</mo><mfrac><mn>1</mn><mrow><mn>1</mn><mo>+</mo><msup><mi>e</mi><mrow><mo>−</mo><mo>(</mo><mn>${z.toFixed(3)}</mn><mo>)</mo></mrow></msup></mrow></mfrac><mo>≈</mo><mn>${score}</mn></math>
    <p><b>Threshold (${cutoff})</b> is the decision rule used in testing. Scores at or above it get BBB+. Lower scores get BBB−. A score of 0.49 and one of 0.51 give different labels even though the scores are close.</p>
    <p>We haven’t established that a score of 0.90 means 90% of molecules with that score are permeable. That would require checking calibration on held-out data.</p>
    <a href="#results">See how often the model was right →</a>
   </details>
 </div>`
}
$('run').onclick=()=>{$('result').innerHTML=explainPrediction(predict(current))}
const names=['Random · 6 layers (demo)','Random · 1 layer','Random · 2 layers','Scaffold · 2 layers','Scaffold · 2 layers, regularized']
$('rows').innerHTML=metrics.map((m,i)=>'<tr><td>'+names[i]+'</td>'+['accuracy','roc_auc','precision','sensitivity'].map(k=>'<td>'+(k==='roc_auc'?m[k].toFixed(3):(100*m[k]).toFixed(1)+'%')+'</td>').join('')+'</tr>').join('')
$('sample').addEventListener('change',()=>{if($('sample').selectedIndex===examples.length)document.querySelector('details').open=true})
let plot=''
for(let i=0;i<=5;i++)plot+='<path d="M40 '+(200-36*i)+'h370" stroke="#415270"/><text x="2" y="'+(205-36*i)+'" fill="white">'+(i/10).toFixed(1)+'</text>'
;['train_loss','val_loss'].forEach((k,j)=>plot+='<polyline fill="none" stroke="'+(j?'#ffbd76':'#2dd4bf')+'" stroke-width="2.5" points="'+curve.map((r,i)=>(40+370*i/(curve.length-1))+','+(200-360*r[k])).join(' ')+'"/>')
$('plot').innerHTML=plot+'<text x="40" y="225" fill="white">1</text><text x="375" y="225" fill="white">'+curve.at(-1).epoch+'</text>'
