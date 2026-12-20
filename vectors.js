function teachVectors(ethanol,trace){
 const atom=['Carbon','Nitrogen','Oxygen','Fluorine','Phosphorus','Sulfur','Chlorine','Bromine','Iodine','Other element','sp','sp²','sp³','sp³d','sp³d²','Other hybridization','Neighbors','Hydrogens','Formal charge','Aromatic','In a ring','Mass / 100','Electronegativity','Atomic number','Covalent radius','van der Waals radius','Periodic group','Period','Valence electrons','Ionization energy','Electron affinity','Polarizability','Partial charge','Total valence','H-bond acceptor','H-bond donor','logP contribution','Polar area contribution']
 const bond=['Single','Double','Triple','Aromatic','Other bond','Conjugated','In a ring','Electronegativity gap','Partial charge gap']
 const global=['Molecular weight','Heavy atoms','Formal charge','logP','Polar surface area','H-bond donors','H-bond acceptors','Molar refractivity','Rotatable bonds','Aromatic rings','Fraction sp³']
 const fmt=n=>Number.isInteger(n)?String(n):n.toFixed(3).replace('-','−')
 const names=['C₁','C₂','O','C–C','C–O','Global']
 function matrices(scaled){
  $('raw').setAttribute('aria-pressed',!scaled)
  $('scaled').setAttribute('aria-pressed',scaled)
  const x=scaled?ethanol[1]:ethanolRaw.X,e=scaled?ethanol[2]:ethanolRaw.E
  function table(headers,rows,cols,offset){
   return '<div class="features" style="--cols:'+cols.length+'"><div></div>'+headers.map(h=>'<div>'+h+'</div>').join('')+
    rows.map((r,i)=>'<strong>'+names[i+offset]+'</strong>'+cols.map(k=>'<span class="'+(r[k]===0?'zero':'')+'">'+fmt(r[k])+'</span>').join('')).join('')+'</div>'
  }
  $('atomMatrix').innerHTML=table(['Is C','Is O','Bonds¹','H','Donor'],x,[0,2,16,17,35],0)
  $('bondMatrix').innerHTML=table(['Single','Ring','Δ EN','Δ charge'],[e[0],e[2]],[0,6,7,8],3)
  $('scaleNote').textContent=(scaled?'Selected numerical inputs are standardized using the training mean and standard deviation. A negative value means below average. Binary indicators stay at 0 or 1.':'1 means yes and 0 means no for indicators. Donor means hydrogen bond donor. ')+ ' ¹ Counts directly bonded heavy neighbors. Δ EN and Δ charge are absolute differences in electronegativity and partial charge.'
 }
 $('raw').onclick=()=>matrices(false)
 $('scaled').onclick=()=>matrices(true)
 matrices(false)
 function all(){
  const i=$('featureSource').selectedIndex
  const [labels,raw,input]=i<3?[atom,ethanolRaw.X[i],ethanol[1][i]]:i<5?[bond,ethanolRaw.E[2*(i-3)],ethanol[2][2*(i-3)]]:[global,ethanolRaw.G,ethanol[4]]
  $('fullVector').innerHTML='<div class="slotList"><strong>Slot</strong><strong>Feature</strong><strong>Raw</strong><strong>Input</strong>'+labels.map((l,j)=>'<span>'+(j+1)+'</span><span>'+l+'</span><span>'+fmt(raw[j])+'</span><span>'+fmt(input[j])+'</span>').join('')+'</div>'
 }
 $('featureSource').onchange=all
 all()
 const layer=$('messageLayer'),slot=$('messageSlot')
 for(let n=1;n<=6;n++)layer.add(new Option(n))
 for(let n=1;n<=32;n++)slot.add(new Option(n))
 const strip=(a,k)=>'<div class="strip" aria-hidden="true">'+a.map((v,i)=>'<i class="'+(i===k?'picked':'')+'" style="--alpha:'+(.1+.9*v/Math.max(.001,...a))+'"></i>').join('')+'</div>'
 function message(){
  const l=layer.selectedIndex,k=slot.selectedIndex,r=trace.rounds[l],n=l?32:38
  const sender=(a,e,t,b)=>`<div class="sender">
    <strong>${t} → C₂</strong>
    <div class="pair"><div>${t} state<em>${n} values</em></div><div>${b} bond<em>9 values</em></div></div>
    <div class="pair projection"><div>${fmt(r.nodes[a][k])}</div><div>${fmt(r.edges[e][k])}</div></div>
    <div class="relu">↓　Add, then apply ReLU</div>
    <div class="msgOut">Message <b>${fmt(r.messages[e][k])}</b></div>
    ${strip(r.messages[e],k)}
   </div>`
  $('messageInfo').textContent='For each sender, the network turns '+n+' atom values and 9 bond values into two lists of 32. The first list includes a learned bias. Below, read the highlighted position '+(k+1)+' in both lists. ReLU sets negative sums to zero.'
  $('messageView').innerHTML='<div class="senders">'+sender(0,0,'C₁','C–C')+sender(2,3,'O','O–C')+'</div>'+
   `<div class="mergeArms"></div><div class="mergeSum">C₂ adds the incoming messages at position ${k+1}
   <strong>${fmt(r.messages[0][k])} + ${fmt(r.messages[3][k])} ≈ ${fmt(r.sums[1][k])}</strong>
   ${strip(r.sums[1],k)}</div>
   <p>Each strip shows 32 values. C₂ adds matching positions, then a learned matrix mixes <b>all 32 sums</b>. Its own state goes through a separate matrix. To get updated value ${k+1}, add the two transformed values and apply ReLU again.</p>
   <div class="updateSum"><span>Neighbors<b>${fmt(r.incoming[1][k])}</b></span> + <span>Self<b>${fmt(r.self[1][k])}</b></span> → <span>After ReLU<b>${fmt(trace.layers[l+1][1][k])}</b></span></div>`
  $('messageVectors').innerHTML='<div class="slotList"><strong>Slot</strong><strong>C₁ → C₂</strong><strong>O → C₂</strong><strong>Sum</strong>'+r.sums[1].map((v,j)=>[j+1,r.messages[0][j],r.messages[3][j],v].map(x=>'<span class="'+(k===j?'here':'')+'">'+fmt(x)+'</span>').join('')).join('')+'</div>'
 }
 slot.selectedIndex=11
 layer.onchange=slot.onchange=message
 message()
}
