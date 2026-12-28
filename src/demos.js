const all=s=>[...document.querySelectorAll(s)]
const tabs=all('.switcher button')
function activate(tab){
  const target=document.getElementById(tab.getAttribute('aria-controls'))
  const image=target.querySelector('img')
  if(image.dataset.src){image.src=image.dataset.src;delete image.dataset.src}
  for(const t of tabs){
    t.tabIndex=t===tab?0:-1
    t.setAttribute('aria-selected',String(t===tab))
    document.getElementById(t.getAttribute('aria-controls')).hidden=t!==tab
  }
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>activate(tab)
 tab.onkeydown=e=>{
  const offset={ArrowLeft:-1,ArrowRight:1,Home:-i,End:tabs.length-1-i}[e.key]
  if(offset===undefined)return
  e.preventDefault()
  const t=tabs[(i+offset+tabs.length)%tabs.length]
  activate(t);t.focus()
 }
})
let copyTimer
if($('#copy'))$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('.email a').textContent);$('#copied').textContent='Copied';$('.letter').classList.add('sent')}
 catch{$('.letter').classList.remove('sent');const range=document.createRange();range.selectNodeContents($('.email a'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('#copied').textContent='Email selected'}
 clearTimeout(copyTimer);copyTimer=setTimeout(()=>{$('#copied').textContent='';$('.letter').classList.remove('sent')},1900)
}
if($('.find')){
 const buttons=all('.filters button'), search=$('.find input')
 const params=new URLSearchParams(location.search)
 let activeGroup=buttons.some(b=>b.dataset.category===params.get('group'))?params.get('group'):'all'
 search.value=params.get('q')||''
 function filter(group){
  activeGroup=group
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===group)))
  let found=0
  for(const c of all('.card')){
   const content=(c.querySelector('.cardcopy').textContent+' '+c.dataset.stack+' '+c.dataset.group).toLowerCase()
   c.hidden=(group!=='all'&&group!==c.dataset.group)||!search.value.trim().toLowerCase().split(/\s+/).every(w=>content.includes(w.replace(/^cpp$/,'c++')))
   if(!c.hidden)found++
  }
  $('#noResults').hidden=!!found
  if(group==='all')params.delete('group');else params.set('group',group)
  if(search.value)params.set('q',search.value);else params.delete('q')
  history.replaceState(null,'',location.pathname+(String(params)?'?'+params:''))
 }
 buttons.forEach(b=>b.onclick=()=>filter(b.dataset.category))
 search.oninput=()=>filter(activeGroup)
 $('#noResults button').onclick=()=>{search.value='';filter('all')}
 filter(activeGroup)
}
const dialog=$('#demo'),demo=$('#demoBody')
all('[data-demo]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.demo
 ;({'vault-heist':vaultDemo,urbanease:forecastDemo,hostel:hostelDemo})[id]()
 const a=b.closest('.scene')?.querySelector('a')
 if(a){let link=document.createElement('a');link.href=a.href;link.textContent='View project details';link.className='detailsLink';demo.append(link)}
 dialog.showModal()
})
$('#exit').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const box=dialog.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()}}

