// One small shared layer for the whole page, including newly rendered project
// cards and chat messages. No wrapping, replacing or splitting DOM text nodes.
;(()=>{
 const html=document.documentElement
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const quiet=()=>html.classList.contains('crossing')||reduce.matches||html.matches('.still,[data-quiet]')||document.hidden
 const layer=document.createElement('canvas'),sample=document.createElement('canvas')
 const ctx=layer.getContext('2d'),ink=sample.getContext('2d',{willReadFrequently:true})
 if(!ctx||!ink||!(document.caretPositionFromPoint||document.caretRangeFromPoint))return
 const canHighlight=!!(window.CSS?.highlights&&window.Highlight)
 const name='zaid-dust'
 const style=document.createElement('style')
 style.textContent='::highlight(zaid-dust){color:transparent;text-shadow:none;background:transparent}'
 document.head.append(style)
 layer.id='grains'
 layer.setAttribute('aria-hidden','true')
 const half=178,side=half*2
 layer.style.cssText='position:fixed;inset:0 auto auto 0;pointer-events:none;z-index:2147483646;width:'+side+'px;height:'+side+'px;max-width:none;margin:0;transition:none;animation:none'
 layer.width=layer.height=side*Math.min(2,devicePixelRatio||1)
 const scale=layer.width/side
 ctx.scale(scale,scale)
 let pending,active,frame=0,timer,past=0,trail=[],lastMove=0
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 function reset(){
  clearTimeout(timer)
  if(frame)cancelAnimationFrame(frame)
  pending=active=null;frame=past=0;trail=[]
  if(canHighlight)CSS.highlights.delete(name)
  layer.remove()
 }
 function release(){
  if(!active)return
  if(canHighlight)CSS.highlights.delete(name)
  trail.push(active)
  if(trail.length>3)trail.shift()
  active=null
 }
 // Find just the glyphs under the pointer. The caret API also returns nearby
 // text when pointing at whitespace, so check each character's actual box.
 function hit({x,y,target}){
  const caret=document.caretPositionFromPoint?.(x,y)
  const fallback=caret?null:document.caretRangeFromPoint?.(x,y)
  const node=caret?.offsetNode||fallback?.startContainer
  const at=caret?.offset??fallback?.startOffset
  if(node?.nodeType!==Node.TEXT_NODE||!node.isConnected||!node.data.trim())return
  const el=node.parentElement
  if(!el||(!target.contains(el)&&!el.contains(target))||el.closest('input,textarea,select,[contenteditable],svg,[aria-hidden=true],.sr'))return
  const css=getComputedStyle(el),size=parseFloat(css.fontSize)
  const radius=clamp(size*.51,13,55)
  const range=document.createRange()
  let start,end
  for(let i=Math.max(0,at-5);i<Math.min(node.length,at+5);i++){
   if(/[\s\uD800-\uDFFF]/.test(node.data[i]))continue
   range.setStart(node,i);range.setEnd(node,i+1)
   const box=range.getBoundingClientRect()
   if(!box.width||y<box.top||y>box.bottom)continue
   const center=(box.left+box.right)/2
   if(Math.abs(center-x)>Math.max(radius,box.width*.55))continue
   if(start==null)start=i
   end=i+1
  }
  if(start==null)return
  range.setStart(node,start);range.setEnd(node,end)
  const rect=range.getBoundingClientRect()
  if(x<rect.left-3||x>rect.right+3||rect.width>side-70||rect.height>side-70)return
  return {node,start,end,css,size,range,rect,radius,x,y,host:el.closest('dialog[open]')||document.body}
 }
 // Rasterize only when the affected letters change. Sample at higher density
 // on small type to keep labels and paragraph text legible as they disperse.
 function grains(hit){
  const {css,size,rect,range}=hit
  const w=Math.ceil(rect.width)+8,h=Math.ceil(rect.height)+8
  sample.width=w;sample.height=h
  ink.font=css.fontStyle+' '+css.fontWeight+' '+css.fontSize+' '+css.fontFamily
  if('letterSpacing' in ink)ink.letterSpacing=css.letterSpacing==='normal'?'0px':css.letterSpacing
  const value=range.toString().replace(/\s+/g,' ')
  const label=css.textTransform==='uppercase'?value.toUpperCase():value
  ink.textBaseline='middle';ink.fillText(label,4,h/2,w-4)
  const pixels=ink.getImageData(0,0,w,h).data,points=[]
  const step=clamp(size/36,1,3.4)
  for(let j=0;j<h;j+=step)for(let i=0;i<w;i+=step){
   if(pixels[4*(Math.floor(j)*w+Math.floor(i))+3]<62)continue
   points.push({x:rect.left+i-4,y:rect.top+j-4,seed:Math.random()*6.283,
    gold:Math.random()<.48,r:Math.max(.55,step*(.23+Math.random()*.32))})
  }
  return points
 }
 function update(event){
  const hitText=hit(event)
  if(!hitText){release();return}
  const {x,y,node,start,end,host,rect,css,range}=hitText
  if(active&&active.node===node&&active.start===start&&active.end===end&&
    Math.abs(rect.top-active.rect.top)<1&&Math.abs(rect.left-active.rect.left)<1){
   active.x=x;active.y=y;return
  }
  release()
  const points=grains(hitText)
  if(!points.length)return
  if(layer.parentElement!==host){trail=[];host.append(layer)}
  active={...hitText,points,color:css.color,accent:css.getPropertyValue('--accent').trim()||'#edb964',power:0}
  if(canHighlight)CSS.highlights.set(name,new Highlight(range))
 }
 function draw(group,now,live,dt){
  const {x,y,radius,points,color,accent}=group
  group.power=clamp(group.power+dt*(live?.22:-.072),0,1)
  const power=group.power
  if(!power)return
  const t=now*.0025
  // Batch the grains by color instead of starting hundreds of separate paths.
  ctx.globalAlpha=(live?1:power*.76)*.92
  for(const gold of [false,true]){
   ctx.fillStyle=gold?accent:color
   ctx.beginPath()
   for(const p of points){
    if(p.gold!==gold)continue
    const dx=p.x-x,dy=p.y-y
    const dist=Math.hypot(dx,dy)
    const variance=.68+.26*Math.cos(p.seed)
    const angle=Math.atan2(dy,dx)+Math.sin(p.seed+t)*.76
    const force=power*radius*variance*Math.sqrt(Math.max(0,1-dist/(radius*1.45)))
    const xx=p.x+Math.cos(angle)*force+Math.sin(p.seed+t)*power*2
    const yy=p.y+Math.sin(angle)*force-power*(3+Math.cos(t+p.seed)*2)
    ctx.moveTo(xx+p.r,yy)
    ctx.arc(xx,yy,p.r,0,Math.PI*2)
   }
   ctx.fill()
  }
 }
 function tick(now){
  frame=0
  if(quiet())return reset()
  if(pending){lastMove=now;const event=pending;pending=null;update(event)}
  if(active&&(!active.node.isConnected||active.range.collapsed))release()
  const origin=active||trail.at(-1)
  if(!origin){if(layer.isConnected)reset();return}
  const dt=clamp((now-past)/16.67,.25,1.8);past=now
  const left=Math.floor(origin.x)-half,top=Math.floor(origin.y)-half
  layer.style.transform='translate3d('+left+'px,'+top+'px,0)'
  ctx.clearRect(0,0,side,side)
  ctx.save();ctx.translate(-left,-top)
  for(const group of trail)draw(group,now,false,dt)
  trail=trail.filter(group=>group.power>0)
  if(active)draw(active,now,true,dt)
  ctx.restore()
  if(trail.length||active&&now-lastMove<650)frame=requestAnimationFrame(tick)
  else if(!active)reset()
 }
 function move(e){
  if(quiet()||!e.isPrimary||e.pointerType==='mouse'&&e.buttons||
     e.target.closest('input,textarea,select,[contenteditable],#editor,svg,canvas,[aria-hidden=true]'))return reset()
  if(!e.target.firstChild||e.target.closest('.gate,.arch,.paper,#passage,.portal')&&!e.target.closest('.doorName,small')){if(active||pending||frame)reset();return}
  pending={x:e.clientX,y:e.clientY,target:e.target}
  if(!frame)frame=requestAnimationFrame(tick)
 }
 document.addEventListener('pointermove',move,{passive:true})
 document.addEventListener('pointerdown',e=>{
  reset()
  if(e.pointerType!=='mouse')move(e)
 },{passive:true})
 document.addEventListener('pointerup',e=>{
  if(e.pointerType!=='mouse')timer=setTimeout(()=>{release();if(!frame&&trail.length)frame=requestAnimationFrame(tick)},340)
 })
 document.addEventListener('pointercancel',reset)
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget&&e.pointerType==='mouse')reset()})
 document.addEventListener('scroll',reset,{capture:true,passive:true})
 document.addEventListener('close',reset,true)
 document.addEventListener('visibilitychange',reset)
 addEventListener('blur',reset)
 addEventListener('resize',reset,{passive:true})
 reduce.addEventListener('change',reset)
 new MutationObserver(reset).observe(html,{attributes:true,attributeFilter:['class','data-theme','data-quiet']})
})()
