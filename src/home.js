const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
const initial=JSON.parse($('#profile').textContent)
const scenes=initial.scenes
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const tags=s=>s.split(',').map(t=>t.trim()).filter(Boolean)
const covers=Object.fromEntries(initial.projects.map(p=>[p.slug,p.cover]))
const root=document.documentElement, projects=initial.projects, demo=$('#demoBody'), sheet=$('#details')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const pref=k=>{try{return localStorage.getItem(k)}catch{}}
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}}
function motion(value){root.classList.toggle('still',value||reduced.matches);$('#reduce').disabled=reduced.matches;$('#reduce').setAttribute('aria-pressed',root.classList.contains('still'))}
function still(){return root.classList.contains('still')}
motion(pref('quiet')==='1');reduced.addEventListener('change',()=>motion(pref('quiet')==='1'))
$('#reduce').onclick=()=>{save('quiet',still()?'0':'1');motion(!still())}
function go(id){document.querySelector(id)?.scrollIntoView({block:'start'})}
const cord=$('#cord'),hang=cord.firstElementChild
function theme(dark){
 root.classList.toggle('dark',dark);$('meta[name="theme-color"]').content=dark?"#0c111a":"#faf6ee";cord.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode')
}
theme(pref('theme')!=='light')
let pull,clickedAt=-Infinity
function switchTheme(){
 const next=!root.classList.contains('dark');theme(next);save('theme',next?'dark':'light')
 if(!still())hang.animate([{transform:'translateY(26px)'},{transform:'rotate(8deg)'},{transform:'rotate(-4deg)'},{transform:'none'}],{duration:660,easing:'ease-out'})
}
cord.onpointerdown=e=>{pull=e.clientY;cord.setPointerCapture(e.pointerId);hang.style.transition='none'}
cord.onpointermove=e=>{if(pull!=null&&!still())hang.style.transform='translateY('+Math.max(0,Math.min(e.clientY-pull,60))+'px)'}
cord.onpointerup=cord.onpointercancel=e=>{
 hang.style.cssText=''
 if(pull!=null&&e.type==='pointerup'&&e.clientY-pull>8){clickedAt=performance.now();switchTheme()}
 pull=null
}
cord.onclick=e=>{if(e.detail===0||performance.now()-clickedAt>350)switchTheme()}
const pad=$('#pad'),page=$('#role'),roles=['C++ developer','problem solver','web developer','Flutter developer']
let index=0,turning=false
$('#rings').innerHTML='<b></b>'.repeat(11)
function flip(){
 if(turning)return
 const update=()=>{index=(index+1)%roles.length;page.textContent=roles[index];page.style.fontSize=index===3?'calc(var(--wid)*.094)':''}
 if(still()){update();return}
 const old=page.cloneNode(true);old.removeAttribute('id');old.setAttribute('aria-hidden','true')
 old.style.cssText='position:absolute;inset:21% 2px 5%;display:flex;align-items:center;padding-left:4%;background:#fffdf6;color:#172220;font-weight:700;letter-spacing:-.066em;font-size:'+getComputedStyle(page).fontSize+';transform-origin:top;white-space:nowrap;z-index:2'
 pad.append(old);turning=true;update()
 old.animate([{transform:'rotateX(0deg)',opacity:1},{opacity:.96,offset:.55},{transform:'rotateX(120deg)',opacity:0}],{duration:550,easing:'cubic-bezier(.42,.04,.21,1)'}).finished.finally(()=>{old.remove();turning=false})
}
pad.onclick=flip
let didFlip=false
function menu(open){$('nav').classList.toggle('open',open);$('#burger').setAttribute('aria-expanded',open);$('#burger').setAttribute('aria-label',open?'Close menu':'Open menu')}
$('#burger').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)})
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const watch=[$('.hero'),$('#doors'),$('#projects'),$('#journey'),$('#certificates'),$('#contact')],hist=$$('.history article')
let tick=0,previousEntry=null,oldyear='',oldactive=-1
function scan(){
 tick=0
 let active=0
 watch.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.38)active=i})
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-8)active=watch.length-1
 if(oldactive!==active){$$('nav a').forEach((a,i)=>a.classList.toggle('active',i===active));oldactive=active}
 $('header').classList.toggle('scrolled',scrollY>2)
 if(!didFlip&&scrollY>56&&active===0&&!still()&&pad.getBoundingClientRect().bottom>100){flip();didFlip=true}
 let entry=hist.findLast(a=>a.getBoundingClientRect().top<innerHeight*.53)||hist[0]
 if(previousEntry!==entry){previousEntry?.classList.remove('current');entry?.classList.add('current');previousEntry=entry}
 if(entry&&entry.dataset.year!==oldyear){const y=$('#bigyear');oldyear=entry.dataset.year;y.textContent=oldyear;if(!still())y.animate([{opacity:.25,transform:'translateY(12px)'},{}],300)}
}
function queue(){if(!tick)tick=requestAnimationFrame(scan)}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue)
const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit'})
const clock=()=>$('#clock').textContent=fmt.format(Date.now());clock();setInterval(clock,30000)
$('#meet').onclick=()=>$('#about').showModal()
$$('#about a').forEach(a=>a.onclick=()=>$('#about').close())
const roomsList=[['cpp','C++ & DSA'],['web','Web apps'],['python','Python']]
const group=p=>p.category==='dsa'?'cpp':p.category
const inGroup=g=>projects.filter(p=>group(p)===g)
const hasFeatured=projects.some(p=>p.featured)
let filter=hasFeatured?'featured':'all'
$('#seeAll').hidden=!hasFeatured
$('#options').innerHTML=[['all','All'],...roomsList].map(([k,t])=>`<button data-filter="${k}">${t}</button>`).join('')
$$('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;paint()})
const scenesMap={'vault-heist':vaultDemo,urbanease:forecastDemo,hostel:hostelDemo}
function cta(p){
 let s=scenes.find(v=>v.slug===p.slug)
 return s?`<button class="btn" data-game="${p.slug}">${s.cta} ↗</button>`:''
}
const projectCards=new Map()
function paint(){
 const q=$('#find').value.toLowerCase().trim().replace(/cpp/g,'c++')
 const few=filter==='featured',list=projects.filter(p=>(few?p.featured:filter==='all'||group(p)===filter)&&(p.title+' '+p.stack+' '+p.summary).toLowerCase().includes(q))
 $('#workTitle').innerHTML=(few?'Selected work':filter==='all'?'All projects':roomsList.find(m=>m[0]===filter)[1])+'<span>.</span>'
 $('#seeAll').textContent=few?'All '+projects.length+' projects ↗':'Show featured ↑'
 $('#empty').hidden=!!list.length;$('#filters').hidden=few
 $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter))
 $('#cards').classList.toggle('full',!few)
 const cards=list.map((p,i)=>{
  let card=projectCards.get(p.slug)
  if(!card){
   card=document.createElement('article')
   card.className='project'
   card.innerHTML=`<div><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><div class="actions">${cta(p)}<button class="quiet" data-info="${esc(p.slug)}">View project ↗</button></div></div><img width="758" height="505" loading="lazy" src="${esc(covers[p.slug])}" alt="${esc(p.title)} illustration">`
   projectCards.set(p.slug,card)
  }
  card.style.setProperty('--order',i)
  return card
 })
 $('#cards').replaceChildren(...cards)
 animateCards();queue()
}
function setFilter(id,q=''){filter=id;$('#find').value=q;paint()}
function browse(id,q=''){setFilter(id,q);go('#projects')}
$('#seeAll').onclick=()=>browse(filter==='featured'?'all':'featured')
$('#find').oninput=paint;$('#clearFilters').onclick=()=>browse('all')
function closeAll(){for(const el of $$('dialog[open]'))el.close()}
$$('dialog').forEach(d=>{d.querySelector('.x').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}})
function info(slug){
 const p=projects.find(k=>k.slug===slug)
 if(!p)return
 $('#detailBody').innerHTML=`<h3 id="detailName">${esc(p.title)}</h3><p class="stack">${esc(p.stack)}</p><p>${esc(p.body)}</p><div class="actions">${cta(p)}${p.url?'<a class="underline" rel="noopener" target="_blank" href="'+esc(p.url)+'">GitHub ↗</a>':''}<a class="underline" href="${initial.preview?'/preview?page=':''}/projects/${esc(p.slug)}">Project page ↗</a><button class="quiet" data-ask="${esc(p.slug)}">${initial.chatIcon} Ask about this project</button></div>`
 if(!sheet.open)sheet.showModal()
}
$('#skills').onclick=()=>{
 $('#detailBody').innerHTML='<h3 id="detailName">Skills & tools</h3><p>Select a skill to see matching projects.</p><div class="choices">'+tags(initial.skills).map(k=>projects.some(p=>tags(p.stack).includes(k))?`<button data-skill="${esc(k)}">${esc(k)} ↗</button>`:`<span>${esc(k)}</span>`).join('')+'</div>';sheet.showModal()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const d=b.dataset
 if(d.info)info(d.info)
 if(d.game){scenesMap[d.game]();$('#demo').showModal()}
 if(d.skill){closeAll();browse('all',d.skill)}

})
$('#copy').onclick=async()=>{
 const line=$('#copy span')
 try{await navigator.clipboard.writeText(initial.email);line.textContent='Copied';setTimeout(()=>line.textContent=initial.email,1400)}
 catch{const r=document.createRange();r.selectNodeContents(line);const sel=getSelection();sel.removeAllRanges();sel.addRange(r)}
}
