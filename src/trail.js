
// Follow the Dot. Decorative motion never controls the scroll position.
;(()=>{
 const system=matchMedia('(prefers-reduced-motion: reduce)')
 const html=document.documentElement, toggle=$('#quiet')
 const quiet=()=>system.matches||html.hasAttribute('data-quiet')
 function syncPreference(){
   toggle.disabled=system.matches
   toggle.setAttribute('aria-pressed',String(quiet()))
   toggle.title=system.matches?'Reduced motion is enabled on this device':'Use a static layout'
 }
 toggle.onclick=()=>{
   const enabled=html.toggleAttribute('data-quiet')
   try{localStorage.quiet=enabled?'1':'0'}catch{}
   syncPreference()
   if(svg)motion()
 }
 syncPreference()
 system.addEventListener('change',syncPreference)
 const svg=$('#threadLine'), spark=$('#spark'), tree=$('#roomTree')
 const clamp=n=>Math.max(0,Math.min(n,1))
 const mix=(a,b,t)=>a+(b-a)*t
 const smooth=x=>x*x*(3-2*x)
 const main=$('main')
 let frame=0,dirty=true,paths=[],stops=[],turn,sectionEnd,selected
 const rooms=all('.roomNode')
 const heading=$('.treeNote h2'), steps=$('#routeSteps')
 const wire=$('.wire'), hot=$('.hotWire')
 const letter=$('.letter')
 const proof=$('#proof')
 function schedule(measure=false){
   if(!svg||quiet()||document.hidden)return
   dirty=dirty||measure
   if(!frame)frame=requestAnimationFrame(draw)
 }

 // Skills come from the current, visible version of the portfolio.
 if(proof){
   const choose=btn=>{
     if(selected)selected.setAttribute('aria-pressed','false')
     selected=btn
     proof.hidden=!btn
     if(btn){
       btn.setAttribute('aria-pressed','true')
       const links=JSON.parse(btn.dataset.links)
       proof.querySelector('b').textContent=btn.textContent+' · '+links.length+(links.length===1?' project':' projects')
       proof.querySelector('.proofList').replaceChildren(...links.map(([slug,title])=>{
         const a=document.createElement('a')
         a.href='/projects/'+encodeURIComponent(slug);a.textContent=title
         return a
       }))
     }
     schedule(true)
   }
   all('[data-links]').forEach(b=>b.onclick=()=>choose(b===selected?null:b))
   proof.querySelector('button').onclick=()=>{selected?.focus({preventScroll:true});choose(null)}
 }

 // The browser handles the small, finite card animations. Only replay on intent.
 const cards=all('.card')
 const replay=target=>{
   if(!target||quiet())return
   const icon=target.querySelector('.gesture')||target
   if(icon.classList.contains('play')){
     icon.getAnimations?.({subtree:true}).forEach(a=>{
       if(a.animationName){a.currentTime=0;a.play()}
     })
   }else icon.classList.add('play')
 }
 if('IntersectionObserver' in window){
   const once=new WeakSet()
   const observer=new IntersectionObserver(entries=>{
     for(const {target,isIntersecting} of entries){
       const icon=target.querySelector('.gesture')||target
       icon.classList.toggle('paused',!isIntersecting)
       if(isIntersecting&&!once.has(target)){once.add(target);replay(target)}
     }
   },{rootMargin:'0px 0px -5% 0px',threshold:.1})
   for(const c of [...all('.gesture'),$('#context')].filter(Boolean))observer.observe(c)
 }
 for(const c of cards){
   c.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')replay(c)})
   c.addEventListener('focus',()=>replay(c))
 }
 if(!svg)return
 const ns='http://www.w3.org/2000/svg'
 function addPath(d,kind='trail'){
   const p=document.createElementNS(ns,'path')
   p.setAttribute('class',kind)
   p.setAttribute('d',d)
   svg.append(p)
   return p
 }
 function route(a,b,d){
   const p=addPath(d)
   const length=p.getTotalLength()
   p.setAttribute('stroke-dasharray',length+' '+length)
   paths.push({a,b,p,length,progress:-1})
 }
 // Round corners in the gutters so no curve passes through the page copy.
 function bends(points,r=15){
   let d='M'+points[0]
   for(let i=1;i<points.length-1;i++){
     const [x,y]=points[i]
     const offset=([u,v])=>{
       const k=Math.min(.48,r/(Math.hypot(u-x,v-y)||1))
       return [mix(x,u,k),mix(y,v,k)]
     }
     d+='L'+offset(points[i-1])+'Q'+points[i]+' '+offset(points[i+1])
   }
   return d+'L'+points.at(-1)
 }
 function measure(){
   const root=main.getBoundingClientRect()
   const top=root.top+scrollY,h=innerHeight,w=root.width
   const max=Math.max(0,document.documentElement.scrollHeight-h)
   const at=(y,f=.5)=>top+y-h*f
   const box=el=>{
     const r=el.getBoundingClientRect(),x=r.left-root.left,y=r.top-root.top
     return {x,y,w:r.width,h:r.height,cx:x+r.width/2,cy:y+r.height/2,bottom:y+r.height}
   }
   const origin=box($('#origin')),head=box($('.hero h1')),font=parseFloat(getComputedStyle($('#origin')).fontSize)
   const dot=[origin.x+font*.1275,origin.bottom-font*.2745]
   const gutter=-Math.min(26,Math.max(8,root.left-7)),cross=head.bottom+4
   const boxes=cards.map(box)
   const first=boxes[0]||box($('#projects'))
   const enter=at(first.y,.68)
   const roll=tree&&box(tree)
   const timeline=box($('.education'))
   const margin=timeline.x-(timeline.x>30?26:0)
   const skills=box($('#skills')),about=box($('#about')),contact=box(letter)
   const end=Math.min(max,at(contact.cy,.57))
   const nodes=all('.stop').map(el=>({el,rect:box(el)}))
   const arrival=Math.min(at(nodes[0]?.rect.cy??timeline.y),end-110)
   const done=Math.min(end-80,at(nodes.at(-1)?.rect.cy??timeline.bottom))
   const score=Math.max(done+25,Math.min(end-24,at(skills.y+80)))
   svg.replaceChildren()
   paths=[]
   let x=gutter,y=cross+22,start=0
   let lead='M'+dot+'c29 0 24 '+(cross-dot[1])+' 0 '+(cross-dot[1])+
    'H'+(gutter+22)+'Q'+gutter+' '+cross+' '+gutter+' '+y
   if(roll){
     const scale=roll.w/280
     const px=n=>roll.x+scale*n,py=n=>roll.y+scale*n
     const stop=Math.max(160,Math.min(enter-45,at(roll.cy,.26),Math.max(.70*h,at(roll.cy,.53))))
     const begin=Math.max(.20*stop,Math.min(stop*.46,at(roll.cy,.94)))
     const pivot=begin+(stop-begin)*.50
     turn={px,py,begin,pivot,stop,last:-1}
     // The inlet meets the diagram at its upper edge. The outlet follows room 10.
     lead+='V'+(roll.y-8)+'Q'+gutter+' '+roll.y+' '+(gutter+10)+' '+roll.y+
      ' H'+px(140)
     route(0,begin,lead)
     x=px(64);y=py(122);start=stop
     lead='M'+[x,y]+' H'+(gutter+16)+' Q'+gutter+' '+y+' '+gutter+' '+(y+16)
   }
   let time=Math.max(start+40,enter)
   let edge=gutter
   const rows=[]
   boxes.forEach(b=>{
     if(!rows.length||Math.abs(rows.at(-1)[0].y-b.y)>8)rows.push([])
     rows.at(-1).push(b)
   })
   if(rows.length){
     const y0=first.y+(rows[0].length===1?18:-2)
     route(start,time,lead+' V'+(y0-16)+' Q'+gutter+' '+y0+' 0 '+y0)
     let point=[0,y0]
     rows.forEach((row,i)=>{
       const last=row.at(-1),single=row.length===1
       const floor=last.bottom
       const next=Math.max(time+32,at(floor,.65))
       const points=[point]
       if(single){
         edge=gutter
         points.push([gutter,point[1]+10],[gutter,floor-28],[0,floor-18])
       }else{
         edge=i%2?gutter:w-gutter
         points.push([edge,point[1]],[edge,floor-10])
       }
       if(i+1<rows.length){
         const other=rows[i+1]
         const nextY=other[0].y-2
         if(other.length===1&&edge!==gutter){
           points.push([edge,floor+8],[gutter,floor+8],[gutter,nextY+18],[0,nextY+18])
         }else points.push([edge,nextY],[edge===gutter?0:w,nextY])
       }
       route(time,next,bends(points,12))
       time=next;point=points.at(-1)
     })
     lead='M'+point
     if(point[0]===0)lead+=' Q'+gutter+' '+point[1]+' '+gutter+' '+(point[1]+14)
   }else time=start
   const sy=nodes[0]?.rect.cy??timeline.y,ey=nodes.at(-1)?.rect.cy??timeline.bottom
   const sx=nodes[0]?.rect.cx??timeline.x
   const via=about.y+14
   const join=timeline.x>30?
    [[edge,via],[margin,via],[margin,sy],[sx,sy]]:[[edge,sy],[sx,sy]]
   const startJoin=[edge,rows.length?rows.at(-1)[0].bottom+6:y+24]
   route(time,arrival,lead+' L'+startJoin+bends([startJoin,...join]).slice(('M'+startJoin).length))
   stops=nodes.map(({el,rect})=>({el,when:Math.min(done,at(rect.cy))}))
   if(ey>sy)route(arrival,done,'M'+sx+' '+sy+'V'+ey)
   const exitX=timeline.x>30?margin:gutter
   route(done,score,bends([[sx,ey],[exitX,ey],[exitX,skills.y-18],[gutter,skills.y-18],[gutter,skills.y+52]]))
   const center=[contact.cx,contact.y+contact.h*38/68]
   route(score,end,bends([[gutter,skills.y+52],[gutter,center[1]],center]))
   sectionEnd=end
   if(selected){
     const b=box(selected),p=box(proof),container=box($('.skillBody'))
     const level=b.bottom+(innerWidth<=580?3:4)
     const left=container.x-6
     addPath(bends([[b.cx,b.bottom],[b.cx,level],[left,level],[left,p.y+20],[p.x,p.y+20]],4),'branch')
   }
 }
 function roomFrame(scroll){
   const {begin,pivot,stop,px,py}=turn
   const progress=clamp((scroll-begin)/(pivot-begin))
   const t=smooth(clamp((scroll-pivot)/(stop-pivot)))
   if(turn.last===t+progress)return
   turn.last=t+progress
   const a=[mix(204,216,t),mix(32,122,t)],b=[140,mix(86,38,t)],c=[mix(76,64,t),mix(140,122,t)]
   const positions=[a,b,c],active=progress<.32?0:progress<.80?1:t<.45?2:1
   rooms.forEach((el,i)=>{
     el.setAttribute('transform','translate('+positions[i]+')')
     el.classList.toggle('active',i===active)
   })
   wire.setAttribute('d','M'+a+'L'+b+'L'+c)
   // As the tree turns, reconnect the line to the new root and leave 30 as a side branch.
   const entry=[mix(a[0],b[0],t),mix(a[1],b[1],t)]
   const inlet=clamp(progress*5), travel=clamp((progress-.2)/.8)
   const near=travel<=.5?entry:b, far=travel<=.5?b:c
   const part=travel<=.5?travel*2:travel*2-1
   const current=inlet<1?[mix(140,entry[0],inlet),mix(0,entry[1],inlet)]:
      [mix(near[0],far[0],part),mix(near[1],far[1],part)]
   const toRoot='M140 0Q'+entry[0]+' 0 '+entry
   hot.setAttribute('d',inlet<1?'M140 0L'+current:toRoot+(travel>.5?'L'+b:'')+'L'+current)
   if(scroll>=begin&&scroll<stop)place({x:px(current[0]),y:py(current[1])})
   const result=t>.52
   if(turn.result!==result){
     heading.textContent=result?'One rotation. A shorter route to room 10.':'Three rooms. One long route.'
     steps.textContent=result?'20 → 10':'30 → 20 → 10'
     turn.result=result
   }
 }
 function place({x,y}){
   spark.style.transform='translate3d('+(x-4.5)+'px,'+(y-4.5)+'px,0)'
 }
 function draw(){
   frame=0
   if(quiet())return
   if(dirty){dirty=false;measure()}
   const y=Math.max(0,scrollY)
   for(const s of paths){
     const f=clamp((y-s.a)/Math.max(.01,s.b-s.a))
     if(s.progress===f)continue
     s.progress=f
     s.p.style.strokeDashoffset=s.length*(1-f)
     if(y>=s.a&&y<s.b)place(s.p.getPointAtLength(f*s.length))
   }
   if(tree)roomFrame(y)
   stops.forEach(({el,when})=>el.parentElement.classList.toggle('reached',y>=when))
   spark.hidden=y<=0||y>=sectionEnd
   letter.classList.toggle('draw',y>=sectionEnd-90)
 }
 function motion(){
   if(quiet()){
     if(frame)cancelAnimationFrame(frame)
     frame=0;svg.replaceChildren();spark.hidden=true
     if(tree&&turn){turn.last=-1;roomFrame(turn.stop)}
     letter.classList.remove('draw')
     return
   }
   tree?.classList.add('moving')
   schedule(true)
 }
 system.addEventListener('change',motion)
 addEventListener('scroll',()=>schedule(),{passive:true})
 addEventListener('resize',()=>schedule(true),{passive:true})
 addEventListener('pageshow',()=>{
   try{html.toggleAttribute('data-quiet',localStorage.quiet==='1')}catch{}
   syncPreference();motion()
 })
 document.addEventListener('visibilitychange',()=>schedule(true))
 if('ResizeObserver' in window){
   const observer=new ResizeObserver(()=>schedule(true))
   for(const el of [main,...main.querySelectorAll('section,.rotation,.copy')])observer.observe(el)
 }
 document.fonts?.ready.then(()=>schedule(true))
 motion()
})()

