// Keep real, selectable heading text. A local mask reveals only the part
// of the lettering being displaced, while the canvas draws its loose grains.
;(()=>{
 const word=$('#signature'),letters=$('#letters'),canvas=$('#grains')
 const ctx=canvas.getContext('2d')
 const pad=92
 let width,height,radius,points=[],pointer=null,last=null,raf=0,time=0,fade=0,touchTimer
 let color,accent
 const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))

 function reset(){
  cancelAnimationFrame(raf);raf=0;time=0
  pointer=last=null;points=[];fade=0
  letters.style.removeProperty('mask-image')
  letters.style.removeProperty('-webkit-mask-image')
  canvas.hidden=true
  clearTimeout(touchTimer)
 }

 // The baseline marker aligns rasterized points with the Inter glyphs at
 // every breakpoint. Read pixels once per layout, never on each frame.
 function sample(){
  const box=letters.getBoundingClientRect(),css=getComputedStyle(letters)
  const size=parseFloat(css.fontSize),ratio=Math.min(2,window.devicePixelRatio||1)
  width=Math.ceil(box.width);height=Math.ceil(box.height)
  if(!width||!height)return false
  const buffer=document.createElement('canvas')
  buffer.width=width;buffer.height=height
  const ink=buffer.getContext('2d',{willReadFrequently:true})
  if(!ink)return false
  const baseline=$('#baseline').getBoundingClientRect().top-box.top
  ink.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily
  ink.textBaseline='alphabetic'
  const tracking=parseFloat(css.letterSpacing)||0
  if('letterSpacing' in ink) {
   ink.letterSpacing=tracking+'px'
   ink.fillText(letters.textContent,0,baseline)
  }else{
   let x=0
   for(const c of letters.textContent){ink.fillText(c,x,baseline);x+=ink.measureText(c).width+tracking}
  }
  const mask=ink.getImageData(0,0,width,height).data
  const gap=limit(size/36,1.48,3.3)
  radius=limit(size*.46,21,54)
  for(let y=.5;y<height;y+=gap)for(let x=.5;x<width;x+=gap){
   if(mask[4*(Math.floor(y)*width+Math.floor(x))+3]<85)continue
   points.push({x,y,dx:0,dy:0,vx:0,vy:0,energy:0,
    r:gap*(.21+Math.random()*.3),seed:Math.random()*6.28,gold:Math.random()<.55})
  }
  const w=width+pad*2,h=height+pad*2
  canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio)
  canvas.style.width=w+'px';canvas.style.height=h+'px'
  ctx.setTransform(ratio,0,0,ratio,pad*ratio,pad*ratio)
  color=css.color;accent=getComputedStyle(letters.querySelector('em')).color
  return points.length>0
 }
 function tick(now){
  raf=0
  if(still()||document.hidden){reset();return}
  const dt=limit((now-time)/16.67,.3,1.65)
  time=now
  ctx.clearRect(-pad,-pad,width+pad*2,height+pad*2)
  const goal=pointer||last
  if(!goal)return
  fade=pointer?Math.min(1,fade+dt*.26):Math.max(0,fade-dt*.09)
  const hole=radius*fade
  const mask='radial-gradient(circle at '+goal.x+'px '+goal.y+'px, transparent '+hole*.59+'px, black '+hole+'px)'
  letters.style.webkitMaskImage=mask
  letters.style.maskImage=mask
  let moving=false
  const nowSeconds=now*.001
  const trailX=last?goal.x-last.x:0,trailY=last?goal.y-last.y:0
  const length=trailX*trailX+trailY*trailY
  for(const p of points){
   // Cover the entire segment on fast pointer sweeps, including narrow strokes.
   const u=length?limit(((p.x-last.x)*trailX+(p.y-last.y)*trailY)/length,0,1):1
   const dx=p.x-goal.x+(1-u)*trailX,dy=p.y-goal.y+(1-u)*trailY
   const dist=Math.hypot(dx,dy)
   const intensity=pointer?Math.max(0,1-dist/radius):0
   if(!intensity&&p.energy<.01)continue
   const angle=Math.atan2(dy,dx)+Math.sin(p.seed+nowSeconds*1.6)*.74
   const strength=radius*(.72+.27*Math.cos(p.seed)) * Math.sqrt(intensity)
   const bend=pointer?intensity*4.5:0
   const tx=Math.cos(angle)*strength+Math.sin(nowSeconds*2+p.seed)*bend
   const ty=Math.sin(angle)*strength-bend*2+Math.cos(nowSeconds*2+p.seed)*bend
   if(intensity>.1&&p.energy<.12){
    p.vx+=Math.cos(angle)*intensity*5+limit(trailX,-28,28)*.14
    p.vy+=Math.sin(angle)*intensity*5-2
   }
   p.energy=Math.max(intensity*2.5,p.energy*Math.pow(.86,dt))
   const drag=Math.pow(.71,dt)
   p.vx=(p.vx+(tx-p.dx)*.135*dt)*drag
   p.vy=(p.vy+(ty-p.dy)*.135*dt)*drag
   p.dx+=dt*p.vx;p.dy+=dt*p.vy
   if(p.energy<.01){p.dx=p.dy=p.vx=p.vy=p.energy=0;continue}
   moving=true
   ctx.globalAlpha=Math.min(1,p.energy)*(.83+.17*Math.sin(nowSeconds*5+p.seed))
   ctx.fillStyle=p.gold?accent:color
   ctx.beginPath()
   ctx.arc(p.x+p.dx,p.y+p.dy,p.r,0,Math.PI*2);ctx.fill()
  }
  ctx.globalAlpha=1
  if(pointer)last=pointer
  if(moving||fade>0)raf=requestAnimationFrame(tick)
  else reset()
 }
 function move(e){
  if(!ctx||still())return
  if(!points.length&&!sample())return
  const box=letters.getBoundingClientRect()
  pointer={x:e.clientX-box.left,y:e.clientY-box.top}
  canvas.hidden=false
  if(!raf){time=performance.now();raf=requestAnimationFrame(tick)}
 }
 function leave(){if(pointer)last=pointer;pointer=null}
 word.addEventListener('pointermove',move,{passive:true})
 word.addEventListener('pointerenter',move,{passive:true})
 word.addEventListener('pointerdown',e=>{clearTimeout(touchTimer);move(e)},{passive:true})
 word.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')leave()})
 word.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')touchTimer=setTimeout(leave,320)})
 word.addEventListener('pointercancel',leave)
 document.addEventListener('visibilitychange',reset)
 addEventListener('blur',reset)
 addEventListener('resize',reset,{passive:true})
 document.fonts?.ready.then(reset)
 new MutationObserver(reset).observe(root,{attributes:true,attributeFilter:['class']})
})()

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
