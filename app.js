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
 current=graphs[i<6?i:6+144*ix('core')+12*ix('left')+ix('right')]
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
for(let k of ['left','right','core'])$(k).onchange=()=>{$('sample').selectedIndex=6;draw()}
draw()
$('run').onclick=()=>{
 let z=predict(current),p=1/(1+Math.exp(-z))
 $('result').innerHTML=(p>=.5?'Permeable':'Non-permeable')+' · '+p.toFixed(4)+'<meter aria-label="Model score" value="'+p+'"></meter>Logit '+z.toFixed(3)+' · threshold 0.50'
}
$('rows').innerHTML=metrics.map(m=>'<tr><td>'+m.model.replaceAll('_',' ')+(m.model==='scaffold_depth2'?' <b>demo</b>':'')+'</td><td>'+m.parameters+'</td>'+['accuracy','roc_auc','precision','sensitivity','f1'].map(k=>'<td>'+m[k].toFixed(3)+'</td>').join('')+'</tr>').join('')
let labels=['Atoms · 38','Round 1 · 32','Round 2 · 32','Mean + max · 64','Hidden · 16','Sigmoid · 1']
let net='',prev=[]
labels.forEach((l,i)=>{
 let y=34+77*i,p=Array.from({length:[5,5,5,4,3,1][i]},(_,j)=>[126+(j-([5,5,5,4,3,1][i]-1)/2)*43,y])
 p.forEach(([x,y],j)=>prev.forEach(([u,v],k)=>{if(i>2||Math.abs(k-j)<=1)net+='<path d="M'+u+' '+v+'L'+x+' '+y+'" stroke="#6384b0" opacity=".55"/>'}))
 prev=p; net+='<text x="245" y="'+(y+5)+'" fill="white">'+l+'</text>'
 if(i===3)net+='<text x="245" y="303" fill="#ffbd76">+ 11 global</text>'
})
for(let i=0;i<6;i++){let n=[5,5,5,4,3,1][i];for(let j=0;j<n;j++)net+='<circle cx="'+(126+(j-(n-1)/2)*43)+'" cy="'+(34+77*i)+'" r="10" fill="'+(i===5?'#ffbd76':i%2?'#2dd4bf':'#77b7ff')+'"/>'}
$('net').innerHTML=net
let plot=''
for(let i=0;i<=5;i++)plot+='<path d="M40 '+(200-36*i)+'h370" stroke="#415270"/><text x="2" y="'+(205-36*i)+'" fill="white">'+(i/10).toFixed(1)+'</text>'
;['train_loss','val_loss'].forEach((k,j)=>plot+='<polyline fill="none" stroke="'+(j?'#ffbd76':'#2dd4bf')+'" stroke-width="2.5" points="'+curve.map((r,i)=>(40+370*i/(curve.length-1))+','+(200-360*r[k])).join(' ')+'"/>')
$('plot').innerHTML=plot+'<text x="40" y="225" fill="white">1</text><text x="375" y="225" fill="white">'+curve.at(-1).epoch+'</text>'
