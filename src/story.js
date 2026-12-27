// Server-rendered artwork. Each project stays a single accessible link.
function gesture(slug){
 const glyphs={
 'vault-heist':`<path d="M16 10L5 28M16 10l12 18" class="ink"/>
   <circle cx="16" cy="10" r="8"/><circle cx="5" cy="28" r="6"/><text x="5" y="30.5">10</text><circle cx="28" cy="28" r="5"/>
   <text x="16" y="13">20</text><path d="M16 10L5 28H39" class="trace"/>
   <g class="shackle"><path d="M45 17V12a7 7 0 0 1 14 0v3"/></g>
   <rect x="41" y="17" width="22" height="15" rx="4"/><circle cx="52" cy="24" r="2" class="lit"/>`,
 urbanease:`<text x="13" y="12">70%</text><text x="13" y="31">30%</text>
   <path pathLength="1" class="trace" d="M28 9C44 9 42 19 58 19M28 28C44 28 42 19 58 19"/>
   <circle class="lit pop" cx="58" cy="19" r="4"/>`,
 hostel:`<path class="ink" d="M9 4h48v30H9zM9 19h25V4m0 15h23M22 19v15"/>
  <rect class="roomFill" x="34" y="4" width="23" height="15" rx="1"/>
  <path pathLength="1" d="m40 11 4 4 7-7" class="trace delay"/>`,
 gaming:`<path d="M2 21v6h6v-8h7" class="snake"/><path class="ink" d="M23 10v10m13-1v10M50 6v24M59 6v24M42 14h25M42 23h25"/>
   <path pathLength="1" class="trace" d="m43 7 5 5m0-5-5 5"/><circle class="lit ball" cx="54.5" cy="18.5" r="3"/>`,
 library:`<path d="M14 29V9q0-5 5-5h33v23H18a3 3 0 0 0 0 6h34M21 4v22M49 28v4"/>
   <path class="bookmark" d="M34 4h9v15l-4.5-4-4.5 4z"/>`,
 reasoning:`<path d="M2 12h16M2 26h16M18 6h12a13 13 0 0 1 0 26H18zM43 19h21"/>
   <path pathLength="1" d="M2 12h16l8 7h36" class="trace"/><circle cx="62" cy="19" r="3" class="lit pop"/>`,
 curtinova:`<path d="M8 5h52M12 5v27h44V5M19 26l15-13 15 13"/>
   <path class="curtain leftPane" d="M11 5h10v25H11z"/><path class="curtain rightPane" d="M47 5h10v25H47z"/>`,
 snow:`<path class="ink" d="M3 32h61M8 9h6m-3-3v6m12 6h6m-3-3v6"/>
   <g class="snowball"><circle cx="49" cy="22" r="10"/><path d="M43 21q1-5 6-5"/></g>`,
 battleship:`<path class="ink" d="M13 4h40v30H13zM13 14h40M13 24h40M23 4v30M33 4v30M43 4v30"/>
   <circle cx="38" cy="19" r="15" class="sonar"/><circle cx="38" cy="19" r="3" class="lit pop"/>`,
 todo:`<path d="M8 7h23v23H8zM39 13h19M39 23h12"/><path pathLength="1" class="trace" d="m13 18 5 5 8-10"/>`,
 expenses:`<path d="M19 4h28v20l-10 10H19zM25 11h15M25 17h12M25 24h6"/>
   <path class="fold" d="M37 34V24h10z"/>`
 }
 const symbol=Object.hasOwn(glyphs,slug)?glyphs[slug]:'<path pathLength="1" class="trace" d="M4 26H24L38 12H63"/><circle class="lit" cx="63" cy="12" r="3"/>'
 return `<svg class="gesture g-${esc(slug)}" aria-hidden="true" viewBox="0 0 68 38">${symbol}</svg>`
}

function vaultStory(){
 return `<div id="rotation" class="rotation">
 <div class="treeArt">
 <svg aria-hidden="true" id="roomTree" viewBox="0 0 280 172">
 <path class="wire" d="M140 38 64 122M140 38 216 122"/>
 <path class="hotWire" d="M140 38 64 122"/>
 ${[[30,216,122],[20,140,38],[10,64,122]].map(([n,x,y])=>`<g class="roomNode" transform="translate(${x} ${y})"><circle r="25"/><circle r="20"/><text y="5">${n}</text></g>`).join('')}
 </svg></div>
 <div class="treeNote"><small>Vault Heist <i></i> AVL tree</small>
 <h2>One rotation. A shorter route to room 10.</h2>
 <p id="routeSteps">20 → 10</p>
 <span class="reader">A right rotation moves 20 above 30. Reaching room 10 now takes one step instead of two.</span></div>
 <div class="treeActions"><button class="button primary" data-demo="vault-heist">${icon('play')} Play puzzle</button>
 <a href="/projects/vault-heist">View Vault Heist <span aria-hidden="true">↗</span></a></div></div>`
}

function educationTrail(entries){
 const rows=entries.split('\n').filter(Boolean)
 // For a shared start year, place completed studies before ongoing degrees.
 const year=row=>Number(row.split('|')[0].match(/\b(?:19|20)\d\d\b/g)?.at(-1)||9999)
 return `<div class="education">${rows.sort((a,b)=>year(a)-year(b)).map(row=>`<article><i class="stop" aria-hidden="true"></i>${row.split(' | ').map(t=>`<span>${esc(t)}</span>`).join('')}</article>`).join('')}</div>`
}

function skillLinks(d){
 const norm=t=>t.toLowerCase().replace(/[. -]/g,'')
 const alias={datastructuresandalgorithms:'dsa',objectorientedprogramming:'oop',nodejs:'node',expressjs:'express',reactjs:'react'}
 const key=t=>Object.hasOwn(alias,norm(t))?alias[norm(t)]:norm(t)
 const links=tags(d.skills).map(skill=>{
   const list=d.projects.filter(p=>tags(p.stack).some(t=>key(t)===key(skill)))
   const label=key(skill)==='dsa'?'DSA':esc(skill)
   if(!list.length)return `<span>${label}</span>`
   return `<button type="button" aria-pressed="false" aria-controls="proof" data-links="${esc(JSON.stringify(list.map(p=>[p.slug,p.title])))}">${label}${icon('arrow')}</button>`
 }).join('')
 return `<div class="skillBody"><h2>Skills &amp; tools</h2>
 <p>Choose a skill to see where I used it.</p><div class="chips">${links}</div>
 <div id="proof" hidden><div class="row"><b aria-live="polite"></b><button type="button">Reset</button></div><div class="proofList"></div></div></div>`
}

function letter(){
 return `<svg class="letter" viewBox="0 0 86 68" aria-hidden="true">
 <rect x="6" y="10" width="74" height="50" rx="9"/>
 <path pathLength="1" class="flap" d="M9 13 43 38 77 13M9 57 33 31M77 57 53 31"/>
 <circle class="seal" cx="43" cy="38" r="6"/><path class="sealCheck" d="m37 38 4 4 8-8"/></svg>`
}

// Only the outgoing/incoming cover is captured. Names are removed before bfcache reuse.
const coverTransitions = '('+function(){
  function pair(event,other){
    const vt=event.viewTransition
    if(!vt||!other)return
    const reduced=document.documentElement.hasAttribute('data-quiet')||matchMedia('(prefers-reduced-motion: reduce)').matches
    const path=new URL(other).pathname, detail=document.querySelector('.detail[data-project]')
    const slug=detail?.dataset.project||path.match(/^\/projects\/([a-z0-9-]+)$/)?.[1]
    if(reduced||!slug||(detail&&path!=='/'&&path!=='/projects'))return vt.skipTransition()
    const card=detail||[...document.querySelectorAll('.card:not([hidden])')].find(c=>c.dataset.project===slug)
    const cover=card?.querySelector('.cover')
    if(!cover)return vt.skipTransition()
    cover.style.viewTransitionName='cover-'+slug
    vt.finished.finally(()=>cover.style.removeProperty('view-transition-name'))
  }
  addEventListener('pageswap',e=>pair(e,e.activation?.entry?.url))
  addEventListener('pagereveal',e=>pair(e,window.navigation?.activation?.from?.url))
}.toString()+')()'

