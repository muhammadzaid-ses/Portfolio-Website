const $=s=>document.querySelector(s)
function theme(){document.documentElement.dataset.theme=localStorage.theme||'dark';$('#theme svg').style.display=localStorage.theme==='light'?'none':'block';$('#theme svg+svg').style.display=localStorage.theme==='light'?'block':'none';window.repaint?.()}
theme();$('#theme').onclick=()=>{localStorage.theme=localStorage.theme==='light'?'dark':'light';theme()}
function menu(open){
 $('nav').classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',String(open))
}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
$('nav').onclick=()=>menu(false)
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function active(){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===(location.pathname==='/'?'/'+location.hash:'/'+location.pathname.split('/')[1])))}
active();onhashchange=active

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
 }
 syncPreference()
 system.addEventListener('change',syncPreference)
 // The browser handles the small, finite card animations. Only replay on intent.
 const all=s=>[...document.querySelectorAll(s)]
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
})()

// Plain links still open each original screen when scripting is disabled.
;(()=>{
 const gallery=document.querySelector('#screens')
 if(!gallery)return
 const options=[...gallery.querySelectorAll('.screenList a')]
 const image=gallery.querySelector('.screenFrame img')
 const caption=gallery.querySelector('[aria-live]')
 const zoom=gallery.querySelectorAll('.screenFrame,.fullSize')
 function select(link){
  for(const option of options)option.removeAttribute('aria-current')
  link.setAttribute('aria-current','true')
  image.src=link.href
  image.alt=caption.textContent=link.dataset.caption
  for(const target of zoom)target.href=link.href
 }
 options.forEach((link,i)=>{
  link.addEventListener('click',e=>{
   if(e.button||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return
   e.preventDefault()
   select(link)
  })
  link.addEventListener('keydown',e=>{
   const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
   if(!step||e.altKey||e.metaKey||e.ctrlKey)return
   e.preventDefault()
   const next=options[(i+step+options.length)%options.length]
   next.focus()
   select(next)
  })
 })
})()
