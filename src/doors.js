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
function motes(count){
 return Array.from({length:count},(_,i)=>`<i style="left:${(i*47+15)%99}%;top:${(i*53+21)%97}%;--delay:-${(i*13%37)/10}s;--tempo:${2.5+(i*27%34)/10}s;--size:${1+((i*7)%3)}px"></i>`).join('')
}
function gate(j,uid){
 return `<span class="gate" style="--light:${materials[j].light};--paint:${materials[j].paint[1]};--edge:${materials[j].bevel}" aria-hidden="true">
 <span class="aura"></span><span class="throw"></span><span class="reflection"></span>
 <span class="lintel"></span><span class="beyond"><span></span></span>
 <span class="volume"></span><span class="sweep"></span>
 <span class="hinge">
 <span class="panel">
 <span class="rear"></span><span class="edge"></span><span class="doorface">${carving(j,uid)}<i class="glaze"></i></span>
 <span class="boss"></span><span class="latch"></span><span class="ball"></span>
 </span>
 </span>
 <span class="step"></span><span class="threshold"></span>
 <span class="specks">${motes(16)}</span></span>`
}
const row=$('#doorRow')
row.innerHTML=roomsList.map(([id,title],j)=>`<button class="portal" data-door="${id}" ${inGroup(id).length?'':'disabled'} style="--light:${materials[j].light}" aria-label="Open ${title} door, ${inGroup(id).length} projects" aria-controls="projects">
 ${gate(j,'room'+j)}
 <span class="doorName">${title}</span><small>${inGroup(id).length} projects <span>↗</span></small></button>`).join('')
const entries=$$('.portal')
const hatch=$$('.hatch i')
hatch.forEach((h,i)=>{h.innerHTML=carving(3,'hero'+i)})
$('.archWell').insertAdjacentHTML('beforeend','<span class="specks">'+motes(22)+'</span>')
const passage=$('#passage'),camera=$('#camera'),flight=$('#flight'),work=$('#projects'),statusLine=$('#status')
let running=null, activeDoor=null, autoPreview=false
function touchDoor(b){
 if(running||b?.disabled)return
 activeDoor=b
 entries.forEach(d=>d.classList.toggle('peek',b===d))
}
for(const b of entries){
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')touchDoor(b)})
 b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&activeDoor===b)touchDoor(null)})
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))touchDoor(b)})
 b.addEventListener('blur',()=>{if(b===activeDoor)touchDoor(null)})
 b.addEventListener('click',()=>enterDoor(b))
}
$('#allLink').onclick=e=>{e.preventDefault();browse('all')}
$('#allLink').firstChild.textContent='Browse all '+projects.length+' projects '
$('.return').onclick=()=>{autoPreview=false;touchDoor(null)}
const inView=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 target.classList.toggle('onstage',isIntersecting)
 if(target===row&&isIntersecting&&!autoPreview&&!activeDoor&&!running&&!still()){
  autoPreview=true
  touchDoor(entries.find(d=>!d.disabled)||null)
 }else if(target===row&&!isIntersecting&&!running){
  touchDoor(null);autoPreview=false
 }
}),{threshold:.37})
inView.observe(row);inView.observe($('#arch'))
const ease='cubic-bezier(.22,.7,.2,1)'
const reveal=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 reveal.unobserve(target)
 if(!still()&&!running&&target.isConnected)target.animate([
 {opacity:0,transform:'perspective(1150px) translate3d(0,40px,-90px) rotateX(8deg)'},{opacity:1,transform:'none'}
 ],{duration:660,easing:ease})
}),{rootMargin:'0px 0px 6% 0px'})
function animateCards(){
 reveal.disconnect()
 if(still())return
 $$('.project').forEach(el=>reveal.observe(el))
}
function tilt(el,rx,ry){
 if(still())return
 el.style.setProperty('--rx',rx+'deg');el.style.setProperty('--ry',ry+'deg')
}
$('#arch').parentElement.onpointermove=e=>{
 if(e.pointerType!=='mouse'||still())return
 const r=e.currentTarget.getBoundingClientRect()
 tilt($('#arch'),(0.5-(e.clientY-r.top)/r.height)*5,((e.clientX-r.left)/r.width-.5)*10)
}
$('.portrait').onpointerleave=()=>tilt($('#arch'),0,0)
$('#cards').onpointermove=e=>{
 const card=e.target.closest('.project')
 if(running||!card||e.pointerType!=='mouse'||still())return
 const r=card.getBoundingClientRect()
 tilt(card.querySelector('img'),(0.5-(e.clientY-r.top)/r.height)*10,((e.clientX-r.left)/r.width-.5)*13)
}
$('#cards').onpointerout=e=>{
 const card=e.target.closest('.project')
 if(card&&!card.contains(e.relatedTarget))tilt(card.querySelector('img'),0,0)
}


function land(id){
 if(filter!==id || $('#find').value)setFilter(id)
 const offset=$('header').offsetHeight
 const inset=parseFloat(getComputedStyle(work).paddingTop)
 const y=work.getBoundingClientRect().top+scrollY-offset+inset-Math.min(32,innerHeight*.04)
 window.scrollTo({top:Math.round(y),behavior:'instant'})
}
function finishPass(ticket){
 if(!ticket||ticket!==running)return
 running=null
 ticket.fx.forEach(a=>a.cancel())
 clearTimeout(ticket.safety)
 document.removeEventListener('keydown',skipKey)
 $('#skip').onclick=null
 passage.hidden=true
 root.classList.remove('crossing')
 ticket.inert.forEach(el=>el.inert=false)
 camera.replaceChildren()
 if(ticket.destination)ticket.destination.style.removeProperty('visibility')
 if(!ticket.landed)land(ticket.key)
 flight.removeAttribute('src')
 touchDoor(null);autoPreview=false
 $('#workTitle').focus({preventScroll:true})
 statusLine.textContent=materials[ticket.j].title+' opened. '+inGroup(ticket.key).length+' projects.'
 queue()
}
function skipKey(e){
 if(e.key==='Escape'){e.preventDefault();finishPass(running)}
}
function enterDoor(button){
 if(running)return
 const key=button.dataset.door,j=entries.indexOf(button)
 if(still()||!button.animate){
  land(key);$('#workTitle').focus({preventScroll:true});return
 }
 const t=running={key,j,startWidth:innerWidth,fx:[],inert:[],landed:false}
 t.safety=setTimeout(()=>finishPass(t),3200)
 const end=()=>finishPass(t)
 const fx=(element,frames,duration,delay=0,easing=ease,fill='both')=>{
  const a=element.animate(frames,{duration,delay,easing,fill})
  t.fx.push(a);return a
 }
 try{
  const source=button.querySelector('.gate')
  const start=source.getBoundingClientRect(),panel=source.querySelector('.panel')
  const pose=getComputedStyle(panel).transform
  const isOpen=button.classList.contains('peek')
  const first=inGroup(key)[0]
  flight.src=covers[first.slug]
  passage.style.setProperty('--light',materials[j].light)
  passage.hidden=false;root.classList.add('crossing')
  camera.innerHTML=gate(j,'transition')
  const gateEl=camera.firstElementChild
  const vw=passage.clientWidth,vh=passage.clientHeight
  const w=Math.min(vw*.60,vh*.405,470),h=w*450/272
  const x=vw/2-w/2,y=vh*.475-h/2
  Object.assign(camera.style,{width:w+'px',height:h+'px',left:x+'px',top:y+'px'})
  const dx=start.left+start.width/2-vw/2, dy=start.top+start.height/2-vh*.475
  const startTransform='translate3d('+dx+'px,'+dy+'px,0) scale('+(start.width/w)+')'
  t.inert=[$('header'),$('main'),$('footer')]
  t.inert.forEach(el=>el.inert=true)
  $('#skip').onclick=end;$('#skip').focus({preventScroll:true})
  document.addEventListener('keydown',skipKey)
  statusLine.textContent='Opening '+materials[j].title
  // Match the source door in screen space, then move it into a full cinematic view.
  fx($('#backdrop'),[{opacity:0},{opacity:1}],345)
  fx(camera,[{transform:startTransform},{transform:'translate3d(0,0,0) scale(1)'}],590)
  fx(gateEl.querySelector('.panel'),[{transform:pose==='none'?'rotateY(0deg)':pose},{transform:'rotateY(-111deg)'}],960,60,'cubic-bezier(.44,.035,.145,1)')
  gateEl.classList.add('burst')
  for(const n of ['.aura','.throw','.volume','.specks','.threshold','.sweep']){
   const value=getComputedStyle(source.querySelector(n)).opacity
   fx(gateEl.querySelector(n),[{opacity:value},{opacity:1}],650,n==='.volume'?160:40)
  }
  fx(gateEl.querySelector('.beyond'),[{filter:'brightness('+(isOpen?1.16:.9)+')'},{filter:'brightness(1.23)'}],590)
  fx(gateEl,[{transform:'perspective(1050px) translateZ(0)'},{transform:'perspective(1050px) translateZ(645px)'}],710,775,'cubic-bezier(.68,0,.36,1)')
  fx($('#flare'),[{opacity:0,transform:'scale(.55)'},{opacity:.57,offset:.65,transform:'scale(1.1)'},{opacity:.93,transform:'scale(1.6)'}],775,475,'ease-in')
  const flipTime=fx(flight,[
   {opacity:0,transform:'perspective(900px) translate3d(0,15px,-350px) rotateY(-32deg) scale(.26)'},
   {opacity:1,offset:.58,transform:'perspective(900px) translate3d(0,0,-110px) rotateY(-12deg) scale(.75)'},
   {opacity:1,transform:'perspective(900px) translate3d(0,0,0) rotateY(0deg) scale(1)'}
  ],535,710,'cubic-bezier(.24,.50,.33,1)')
  // Change the page underneath only once it is covered in light.
  flipTime.onfinish=()=>{
   if(running!==t)return
   try{
    setFilter(key);land(key);t.landed=true
    const art=t.destination=$('.project img')
    art.loading='eager'
    const to=art.getBoundingClientRect(),from=flight.getBoundingClientRect()
    art.style.visibility='hidden'
    const tx=to.left+to.width/2-from.left-from.width/2,ty=to.top+to.height/2-from.top-from.height/2
    const target='translate3d('+tx+'px,'+ty+'px,0) scale('+(to.width/from.width)+','+(to.height/from.height)+')'
    fx($('#backdrop'),[{opacity:1},{opacity:0}],390);fx(camera,[{opacity:1},{opacity:0}],335)
    fx($('#flare'),[{opacity:.93},{opacity:0}],515)
    fx($('body .project>div'),[{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],430,120)
    const last=fx(flight,[{transform:'translate3d(0,0,0) scale(1)',boxShadow:'0 0 85px rgb(var(--light) / .78)'},{transform:target,boxShadow:'none'}],600)
    last.onfinish=end
   }catch(err){console.error(err);end()}
  }
 }catch(err){console.error(err);end()}
}
addEventListener('resize',()=>{if(running&&Math.abs(innerWidth-running.startWidth)>50)finishPass(running)})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)finishPass(running)})
reduced.addEventListener('change',()=>{if(running&&reduced.matches)finishPass(running)})
function routeSection(){
 if(location.hash==='#about'&&!$('#about').open)$('#about').showModal()
 if(location.hash==='#skills'&&!sheet.open)$('#skills').click()
}
addEventListener('hashchange',routeSection)
paint();scan();routeSection()
