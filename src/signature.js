// The alternate stance is a separately rendered full-length portrait.
// Reveal it from the feet upward, with no distortion of either pose.
;(()=>{
 const arch=$('#arch'),second=$('#stance')
 let pinned=false,hover=false,ignoreHover=false,ready=second.complete&&second.naturalWidth>0
 function update(){
  const show=pinned||hover
  arch.classList.toggle('fullPose',ready&&show)
  arch.setAttribute('aria-pressed',String(pinned))
  arch.title=pinned?'Show original pose':'Change pose'
 }
 second.addEventListener('load',()=>{ready=true;update()})
 second.addEventListener('error',()=>{arch.disabled=true;arch.title='';arch.querySelector('.swap').hidden=true})
 arch.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||still()||ignoreHover||pinned)return
  const r=arch.getBoundingClientRect()
  const fraction=(e.clientY-r.top)/r.height
  const next=fraction>(hover?.45:.58)
  if(next!==hover){hover=next;update()}
 })
 arch.addEventListener('pointerleave',()=>{hover=false;ignoreHover=false;update()})
 arch.addEventListener('click',()=>{
  pinned=!pinned;hover=false;ignoreHover=true;update()
 })
 reduced.addEventListener('change',()=>{hover=false;update()})
})()
