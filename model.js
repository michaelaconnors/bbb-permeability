// The optional trace exposes the same values used for the prediction.
function predict([s,x,e,[src,dst],g],trace){
 const add=(a,b)=>a.map((v,i)=>v+b[i]),relu=a=>a.map(v=>Math.max(0,v))
 function linear(k,a){
  return weights[k+'.weight'].map((w,i)=>w.reduce((sum,v,j)=>sum+v*a[j],weights[k+'.bias']?.[i]||0))
 }
 if(trace) Object.assign(trace,{layers:[x],rounds:[]})
 for(let depth=0;depth<6;depth++){
  const l='layers.'+depth+'.'
  const t=(k,a)=>linear(l+k+'_transform',a)
  const nodes=x.map(a=>t('node',a))
  const edges=e.map(b=>t('edge',b))
  const messages=edges.map((b,i)=>relu(add(nodes[src[i]],b)))
  const sums=x.map(()=>Array(32).fill(0))
  messages.forEach((m,i)=>{const j=dst[i];sums[j]=add(sums[j],m)})
  const self=x.map(a=>t('self',a))
  const incoming=sums.map(a=>t('aggregate',a))
  x=self.map((a,i)=>relu(add(a,incoming[i])))
  if(trace){
   trace.layers.push(x)
   trace.rounds.push({nodes,edges,messages,sums,self,incoming})
  }
 }
 const mean=x.reduce(add).map(v=>v/x.length),max=mean.map((_,i)=>Math.max(...x.map(a=>a[i])))
 const hidden=relu(linear('classifier_hidden',[...mean,...max,...g]))
 if(trace) Object.assign(trace,{mean,max,hidden})
 return linear('classifier_output',hidden)[0]
}
