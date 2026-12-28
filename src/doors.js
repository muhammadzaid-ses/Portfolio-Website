// All geometry and lighting are local. Reuse a set of vector textures on each hinged door.
const materials=[
 {light:'255 185 81',paint:['#a46532','#65321c','#2a160f'],bevel:'#f5bf75',title:'C++ & DSA'},
 {light:'100 200 255',paint:['#457eab','#19406b','#091832'],bevel:'#badcf6',title:'Web apps'},
 {light:'103 244 208',paint:['#36877a','#155247','#092722'],bevel:'#9fe1cc',title:'Python'}
]
const insignia=[
 '<circle cx="0" cy="-14" r="7"/><circle cx="-16" cy="14" r="6"/><circle cx="16" cy="14" r="6"/><path d="M0-7V1M-16 8V1H16V8"/>',
 '<circle r="20"/><ellipse rx="9" ry="20"/><path d="M-20 0H20M-17 -10Q0 -4 17 -10M-17 10Q0 4 17 10"/>',
 '<rect x="-22" y="-17" width="44" height="34" rx="5"/><path d="M-13 -6L-6 0L-13 6M0 6H11"/>',
 '<path d="M-22 14V-14L-11 4L0-14V14M6 -14H23L6 14H23"/>'
]
const archPath=(inset,bottom=418)=>`M${inset} ${bottom}V120A${120-inset} ${120-inset} 0 0 1 ${240-inset} 120V${bottom}Z`
function carving(j,uid){
 const m=materials[j]||materials[0], [lit,mid,shade]=m.paint
 const metal='url(#metal'+uid+')',recess='url(#inlay'+uid+')'
 function grad(name,cols,dir='x2="0.8" y2="1"'){
  return '<linearGradient id="'+name+uid+'" '+dir+'>'+cols.map((c,i)=>'<stop offset="'+(100*i/(cols.length-1))+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 }
 let flutes=''
 for(let i=-6;i<=6;i++){
  const x=120+i*12, y=124-Math.sqrt(82*82-(i*12)**2)
  flutes+=`<path d="M${x} ${y}V258M${x} 305V380" stroke="#000" opacity=".32" stroke-width="2.7"/><path d="M${x+2} ${y}V258M${x+2} 305V380" stroke="${lit}" opacity=".44" stroke-width="1.4"/>`
 }
 return `<svg class="wood" viewBox="0 0 240 418" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
 <defs>
 ${grad('metal',['#875332','#ffe5a5','#bb7e43','#fff3bf','#ab6b30','#75421b','#ffe39a'])}
 ${grad('coat',[lit,mid,shade,mid,shade])}
 ${grad('inlay',[shade,mid,mid,shade],'x1="0" x2=".25" y2="1"')}
 ${grad('rim',[shade,shade,lit,mid,shade])}
 <radialGradient id="medal${uid}"><stop stop-color="${mid}"/><stop offset=".92" stop-color="${shade}"/><stop offset="1" stop-color="${lit}"/></radialGradient>
 </defs>
 <path d="${archPath(1,417)}" fill="url(#coat${uid})" stroke="${shade}" stroke-width="2"/>
 <path d="${archPath(6,412)}" stroke="${metal}" stroke-width="1.3" fill="none"/>
 <path d="${archPath(16,402)}" stroke="${metal}" stroke-width="2" fill="none"/>
 <path d="${archPath(26,270)}" stroke="url(#rim${uid})" stroke-width="10" fill="${recess}"/>
 <rect x="26" y="294" width="188" height="98" rx="3" stroke="url(#rim${uid})" stroke-width="10" fill="${recess}"/>
 ${flutes}
 <g fill="none" stroke="${metal}" stroke-width="1.7">
 <path d="${archPath(34,262)}"/><rect x="34" y="302" width="172" height="82"/>
 <path d="M17 282H223M115 282l5-5 5 5-5 5Z"/>
 </g>
 <g transform="translate(120 154)">
 <circle r="51" cy="3" fill="#000" opacity=".45"/>
 <circle r="50" fill="${metal}"/><circle r="46" fill="url(#medal${uid})"/>
 <circle r="39" fill="none" stroke="${metal}" stroke-dasharray="1.2 3.9" stroke-width="4"/>
 <circle r="34" fill="none" stroke="${metal}" stroke-width="1"/>
 <g fill="none" stroke="#ffe2a3" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.2">${insignia[j]}</g></g>
 <g fill="${metal}"><path d="M120 55L125 73L120 91L115 73Z"/><path d="M120 217L124 228L120 239L116 228Z"/>
 <path d="M120 320L140 343L120 366L100 343ZM120 326L105 343L120 360L135 343Z" fill-rule="evenodd"/></g>
 </svg>`
}
function gate(j,uid){
 return `<span class="gate" style="--light:${materials[j].light};--paint:${materials[j].paint[1]};--edge:${materials[j].bevel}" aria-hidden="true">
 <span class="aura"></span><span class="throw"></span><span class="reflection"></span>
 <span class="lintel"></span><span class="beyond"></span>
 <span class="volume"></span><span class="sweep"></span>
 <span class="hinge">
 <span class="panel">
 <span class="rear"></span><span class="edge"></span><span class="doorface">${carving(j,uid)}<i class="glaze"></i></span>
 <span class="boss"></span><span class="latch"></span><span class="ball"></span>
 </span>
 </span>
 <span class="step"></span><span class="threshold"></span>
 </span>`
}
const row=$('#doorRow')
row.innerHTML=roomsList.map(([id,title],j)=>`<button class="portal" data-door="${id}" ${inGroup(id).length?'':'disabled'} style="--light:${materials[j].light}" aria-label="Open ${title} door, ${inGroup(id).length} projects" aria-controls="projects">
 ${gate(j,'room'+j)}
 <span class="doorName">${title}</span><small>${inGroup(id).length} projects <span>↗</span></small></button>`).join('')
const entries=$$('.portal')
const hatch=$$('.hatch i')
hatch.forEach((h,i)=>{h.innerHTML=carving(3,'hero'+i)})
const passage=$('#passage'),flare=$('#flare'),skip=$('#skip'),work=$('#projects'),statusLine=$('#status')
let running=null,activeDoor=null
function touchDoor(b){
 if(running||b?.disabled||b===activeDoor)return
 activeDoor?.classList.remove('peek')
 activeDoor=b
 b?.classList.add('peek')
}

// Warm at most one cover per category as Explore approaches the viewport.
// Fetching or decoding a slow image never delays the opening or skip action.
const coversReady=new Map()
function warm(button){
 const id=button.dataset.door
 if(button.disabled||coversReady.has(id)||navigator.connection?.saveData)return
 const project=inGroup(id)[0]
 if(!project)return
 const image=new Image()
 coversReady.set(id,image)
 image.decoding='async'
 image.fetchPriority='low'
 image.src=project.cover
 image.decode?.().catch(()=>coversReady.delete(id))
}
for(const b of entries){
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){warm(b);touchDoor(b)}})
 b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&activeDoor===b)touchDoor(null)})
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))touchDoor(b)})
 b.addEventListener('blur',()=>{if(b===activeDoor)touchDoor(null)})
 b.addEventListener('click',()=>enterDoor(b))
}
$('#allLink').onclick=e=>{e.preventDefault();browse('all')}
$('.return').onclick=()=>touchDoor(null)
const nearby=new IntersectionObserver(items=>{
 if(!items.some(item=>item.isIntersecting))return
 nearby.disconnect()
 entries.forEach(warm)
},{rootMargin:'240px 0px'})
nearby.observe(row)
const inView=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  target.classList.toggle('onstage',isIntersecting)
  if(!isIntersecting)touchDoor(null)
 }
})
inView.observe(row)
const ease='cubic-bezier(.22,.7,.2,1)'
const reveal=new IntersectionObserver(items=>{
 for(const {target,isIntersecting} of items){
  if(!isIntersecting)continue
  reveal.unobserve(target)
  if(!still()&&!running&&target.isConnected)target.animate([
   {opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}
  ],{duration:320,easing:ease})
 }
})
function animateCards(){
 reveal.disconnect()
 if(still()||running)return
 $$('.project').forEach(el=>reveal.observe(el))
}

// Queue at most one pointer-driven layout read per frame.
function installTilt(container,selector,image,rangeX,rangeY){
 let frame=0,x,y,current
 const clear=()=>{
  cancelAnimationFrame(frame);frame=0
  if(current){current.art.style.removeProperty('--rx');current.art.style.removeProperty('--ry')}
  current=null
 }
 function draw(){
  frame=0
  if(!current||running||still())return
  const {box,art}=current,r=box.getBoundingClientRect()
  art.style.setProperty('--rx',((.5-(y-r.top)/r.height)*rangeX).toFixed(2)+'deg')
  art.style.setProperty('--ry',(((x-r.left)/r.width-.5)*rangeY).toFixed(2)+'deg')
 }
 container.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||still()||running)return
  const box=e.target.closest(selector)
  if(box!==current?.box){clear();if(box)current={box,art:box.querySelector(image)}}
  x=e.clientX;y=e.clientY
  if(current&&!frame)frame=requestAnimationFrame(draw)
 },{passive:true})
 container.addEventListener('pointerleave',clear)
}
installTilt($('.portrait'),'.portrait','#arch',5,10)
installTilt($('#cards'),'.project','img',10,13)

function land(key){
 const inset=parseFloat(getComputedStyle(work).paddingTop)
 const y=work.getBoundingClientRect().top+scrollY-$('header').offsetHeight+inset-Math.min(32,innerHeight*.04)
 if(filter!==key||$('#find').value)setFilter(key)
 window.scrollTo({top:Math.round(y),behavior:'instant'})
}
function arrive(key){
 $('#workTitle').focus({preventScroll:true})
 statusLine.textContent=roomsList.find(room=>room[0]===key)[1]+' opened. '+inGroup(key).length+' projects.'
 queue()
}
function finishPass(ticket){
 if(!ticket||running!==ticket)return
 clearTimeout(ticket.safety)
 ticket.fade?.cancel()
 document.removeEventListener('keydown',skipKey)
 skip.onclick=null
 ticket.button.classList.remove('opening')
 if(!ticket.landed)land(ticket.key)
 passage.hidden=true
 root.classList.remove('crossing')
 running=null
 touchDoor(null)
 arrive(ticket.key)
}
function skipKey(e){
 if(e.key==='Tab'){e.preventDefault();skip.focus({preventScroll:true})}
 if(e.key==='Escape'){e.preventDefault();finishPass(running)}
}
function enterDoor(button){
 if(running||button.disabled)return
 const key=button.dataset.door,j=entries.indexOf(button)
 if(still()||!flare.animate){
  touchDoor(null);land(key);arrive(key);return
 }
 // Open the mounted panel from its current angle. A single viewport-sized
 // light layer covers the one content update. No duplicate scene or zoom.
 const started=performance.now()
 const box=button.querySelector('.gate').getBoundingClientRect()
 touchDoor(button)
 const t=running={key,button,startWidth:innerWidth,landed:false}
 const end=()=>finishPass(t)
 const compact=innerWidth<=780
 const openMs=compact?360:440,fadeMs=compact?180:220
 // Use an absolute budget so dropped frames cannot queue a second long fade.
 const deadline=started+openMs+fadeMs
 t.safety=setTimeout(end,openMs+fadeMs+34)
 try{
  button.classList.add('opening')
  root.classList.add('crossing')
  flare.style.setProperty('--light',materials[j].light)
  flare.style.setProperty('--origin',(box.left+box.width/2)+'px '+(box.top+box.height*.6)+'px')
  passage.hidden=false
  skip.onclick=end;skip.focus({preventScroll:true})
  document.addEventListener('keydown',skipKey)
  statusLine.textContent='Opening '+materials[j].title
  t.fade=flare.animate([{opacity:0},{offset:.34,opacity:0},{opacity:1}],{duration:openMs,easing:'ease-in',fill:'both'})
  t.fade.onfinish=()=>{
   if(running!==t)return
   try{
    land(key);t.landed=true
    const remaining=Math.min(fadeMs,deadline-performance.now())
    if(remaining<65){end();return}
    t.fade.cancel()
    t.fade=flare.animate([{opacity:1},{opacity:0}],{duration:remaining,easing:'ease-out',fill:'both'})
    t.fade.onfinish=end
   }catch(error){console.error(error);end()}
  }
 }catch(error){console.error(error);end()}
}
addEventListener('resize',()=>{if(running&&Math.abs(innerWidth-running.startWidth)>50)finishPass(running)})
document.addEventListener('visibilitychange',()=>{if(document.hidden)finishPass(running)})
reduced.addEventListener('change',()=>{if(reduced.matches)finishPass(running)})
function routeSection(){
 if(location.hash==='#about'&&!$('#about').open)$('#about').showModal()
 if(location.hash==='#skills'&&!sheet.open)$('#skills').click()
}
addEventListener('hashchange',routeSection)
paint();scan();routeSection()
