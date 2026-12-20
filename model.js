// Optional trace records the same intermediate values used for inference.
function predict([s,x,e,[src,dst],g],trace){
 const add=(a,b)=>a.map((v,i)=>v+b[i]),relu=a=>a.map(v=>Math.max(0,v))
 function linear(k,a){
  return weights[k+'.weight'].map((w,i)=>w.reduce((sum,v,j)=>sum+v*a[j],weights[k+'.bias']?.[i]||0))
 }
 if(trace) trace.layers=[x]
 for(let l of ['layer1.','layer2.']){
  const t=(k,a)=>linear(l+k+'_transform',a)
  let m=x.map(()=>Array(32).fill(0)),nodes=x.map(a=>t('node',a))
  e.forEach((b,i)=>{let j=dst[i];m[j]=add(m[j],relu(add(nodes[src[i]],t('edge',b))))})
  x=x.map((a,i)=>relu(add(t('self',a),t('aggregate',m[i]))))
  if(trace) trace.layers.push(x)
 }
 const mean=x.reduce(add).map(v=>v/x.length),max=mean.map((_,i)=>Math.max(...x.map(a=>a[i])))
 if(trace) Object.assign(trace,{mean,max})
 return linear('classifier_output',relu(linear('classifier_hidden',[...mean,...max,...g])))[0]
}
