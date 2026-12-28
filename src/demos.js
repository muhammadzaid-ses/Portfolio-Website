const all=s=>[...document.querySelectorAll(s)]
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
 dialog.showModal()
})
$('#exit').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const box=dialog.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()}}
