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

const icons={
 arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
moon:'<path d="M21 13A9 9 0 1111 3a8 8 0 0010 10Z"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
chat:'<path d="M21 11.5a9 9 0 01-13 8L3 21l1.4-5A9 9 0 1121 11.5Z"/><path d="M8 11.5h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.7"/>',
mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
github:'<path d="M9 22v-4c-4 1-4-2-6-2m12 6v-4a3 3 0 00-1-2.4c3-.3 6-1.5 6-6a5 5 0 00-1.4-3.5 5 5 0 00-.1-4S17 2 14.7 3a13 13 0 00-5.5 0Q7 2 5.5 2a5 5 0 00-.1 4A5 5 0 004 9.6c0 4.5 3 5.7 6 6A3 3 0 009 18"/>',
linkedin:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7.5 10v7m0-10h.01M11 17v-7m0 3a3 3 0 016 0v4"/>',
sound:'<path d="M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4" stroke-width="2.1"/>',
send:'<path d="m3 3 18 9-18 9 3-9zM6 12h14"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1116 0Z"/><circle cx="12" cy="10" r="2.7"/>',
grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'}
const icon=k=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'
Object.assign(icons,{
 leetcode:'<path d="m15.8 2-11 11a3.3 3.3 0 0 0 0 4.7l3 3a3.7 3.7 0 0 0 5.2 0l2.7-2.6M9 8.8a4.1 4.1 0 0 1 5.7-.3l2.9 2.7M10.8 14h10" stroke-width="2.35"/>',
 tree:'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="M12 8v4M5 16v-4h14v4"/>',
 vault:'<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="11" cy="12" r="5"/><path d="M11 10v4m-2-2h4M19 8v8"/>',
 city:'<path d="M2 21h20M4 20V9h5m0 11V3h7v17m0-8h4v8m-8-13h1m-1 4h1m-1 4h1"/>',
 hostel:'<path d="M2 21h20M5 21V3h14v18M9 7h1m4 0h1m-6 4h1m4 0h1M10 21v-5h4v5"/>',
 play:'<path d="M6 4v16l14-8z" fill="currentColor"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 terminal:'<path d="m5 6 6 6-6 6m8 0h7"/>',
 code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M15 3 9 21"/>',
 game:'<rect x="2" y="6" width="20" height="13" rx="5"/><path d="M6 12h5m-2.5-2.5v5M15 14h.1M18 11h.1"/>',
 book:'<path d="M3 4h5q4 0 4 4 0-4 4-4h5v15h-5q-4 0-4 2 0-2-4-2H3zm9 4v13"/>',
 chart:'<path d="M3 3v18h18M7 16l5-6 3 3 6-8"/>',
 check:'<path d="M4 12l5 5L20 5"/>',
 web:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20m-17-2.5h.1M8 6.5h.1"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16H3V3h13v1"/>'
})
const scenes=[
 {slug:'vault-heist',name:'Vault Heist',icon:'vault',cta:'Play puzzle',alt:'Illustration of a vault with a branching network of rooms'},
 {slug:'urbanease',name:'UrbanEase',icon:'city',cta:'Try forecast',alt:'Illustration of a retail district and a sales trend'},
 {slug:'hostel',name:'Hostel Warden',icon:'hostel',cta:'View rooms',alt:'Cutaway illustration of a student residence'}
]
function category(p){
 if(p.slug==='vault-heist'||tags(p.stack).includes('DSA'))return 'dsa'
 if(tags(p.stack).includes('C++'))return 'cpp'
 return tags(p.stack).includes('Python')?'python':'web'
}
const categories={dsa:'Data structures & algorithms',cpp:'C++ programming',web:'Web development',python:'Python'}
function render(d,path,preview=false){
if(path==='/')return [renderHome(d,preview),200]
const e=esc,blog=d.posts.length,items=path.startsWith('/blog')?d.posts:d.projects
const links='<a href="/">Home</a><a href="/#doors">Explore</a><a href="/projects">Projects</a><a href="/#about">About</a><a href="/#skills">Skills</a>'+(blog?'<a href="/blog">Blog</a>':'')+'<a href="/#contact">Contact</a>'
const cv='<a class="button" href="/cv">'+icon('download')+' Download CV</a>'
const chips=s=>tags(s).map(t=>'<span>'+e(t)+'</span>').join('')
const gallery=scenes.filter(s=>d.projects.some(p=>p.slug===s.slug))
const glyph=p=>({'vault-heist':'tree',urbanease:'chart',gaming:'game',battleship:'game',snow:'game',hostel:'hostel',curtinova:'web',library:'book',reasoning:'code',expenses:'chart',todo:'check'})[p.slug]||'terminal'
const cover=(p,detailPage=false)=>{
 const image=projectImage(p)
 if(!image)return `<div class="cover projectSymbol c-${category(p)}" aria-hidden="true">${icon(glyph(p))}</div>`
 const alt=projectAlt(p)
 return `<img class="cover" ${detailPage?'fetchpriority="high"':'loading="lazy"'} decoding="async" width="758" height="502" alt="${e(alt)}" src="${e(image)}">`
}
const card=p=>`<a class="card" data-project="${e(p.slug)}" data-group="${category(p)}" data-stack="${e(p.stack)}" href="/projects/${e(p.slug)}">${cover(p)}<div class="cardcopy"><div class="category">${gesture(p.slug)}${projectRun(p)?'<small>'+projectRun(p).shots.length+' screens</small>':''}</div><h3>${e(p.title)}</h3><p>${e(p.summary)}</p>${p.slug==='urbanease'?'<div class="forecastNote"><b>Simulated forecast · PKR 125,000</b><br>70% × 140,000 + 30% × 90,000</div>':''}<div class="chips">${chips(tags(p.stack).slice(0,3).join(','))}</div></div></a>`
const detail=items.find(p=>path===(items===d.posts?'/blog/':'/projects/')+p.slug)
const chosen=items===d.projects&&gallery.find(s=>s.slug===detail?.slug)
let body=path==='/projects'?`<section class="catalog"><div class="row"><h1>Projects</h1><label class="find">${icon('search')}<input type="search" placeholder="Search projects or tools" aria-label="Search projects"></label></div><div class="filters" aria-label="Project categories"><button data-category="all" aria-pressed="true">All</button>${Object.entries(categories).filter(([g])=>items.some(p=>category(p)===g)).map(([g,label])=>`<button aria-pressed="false" data-category="${g}">${g==='dsa'?'DSA':label}</button>`).join('')}</div><div class="cards">${items.map(card).join('')}</div><div id="noResults" hidden><p>No matching projects.</p><button class="button">Show all projects</button></div></section>`:
path==='/blog'?'<section><h1>Blog</h1>'+items.map(p=>'<a href="/blog/'+e(p.slug)+'"><h3>'+e(p.title)+'</h3>'+e(p.summary)+'</a>').join('')+'</section>':
detail?`<section class="detail" data-project="${e(detail.slug)}"><a href="${items===d.posts?'/blog':'/projects'}">All ${items===d.posts?'posts':'projects'}</a><h1>${e(detail.title)}</h1>${detail.stack?'<div class="chips">'+chips(detail.stack)+'</div>':''}<p>${e(detail.summary)}</p>${chosen?`<button class="primary" data-demo="${chosen.slug}">${icon('play')} ${chosen.cta}</button>`:''} ${detail.url?'<a class="button" href="'+e(detail.url)+'">'+icon('github')+' GitHub repository</a>':''}
${detail.stack?(projectRun(detail)?renderRun(detail):cover(detail,true)):''}<p>${e(detail.body)}</p>${detail.stack?'<button class="button" id="context" data-project="'+e(detail.slug)+'"><i class="askDot" aria-hidden="true"></i> Ask about this project</button>':''}</section>`:
path==='/ask'?'':path==='/admin'?'<section id="editor"></section>':'<section><h1>Page unavailable</h1><a href="/">Return home</a></section>'

const title=detail?.title||({'/':'Portfolio','/ask':'Digital Twin','/admin':'Editor','/projects':'Projects','/blog':'Blog'}[path]||'Page unavailable')
return [`<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="preload" as="font" type="font/woff" href="/art/inter-700.woff" crossorigin><title>${e(d.name)} · ${e(title)}</title><meta name="description" content="${e(detail?.summary||d.intro)}"><link rel="stylesheet" href="/style.css"><script>try{document.documentElement.dataset.theme=localStorage.theme||'dark';if(localStorage.quiet==='1')document.documentElement.setAttribute('data-quiet','')}catch{}</script>${path==='/projects'||detail?'<script>'+coverTransitions+'</script>':''}</head><body>
<header><div class="wrap"><a class="logo" href="/" aria-label="Home"><svg width="60" height="36" viewBox="0 0 60 36"><path d="M2 31L11 5 18 22 32 5 24 31M36 5H56L33 31H52" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg><i></i></a><nav id="nav">${links}</nav><div class="tools"><button id="theme" aria-label="Switch theme">${icon('sun')}${icon('moon')}</button>${cv}<button aria-label="Menu" aria-controls="nav" aria-expanded="false" id="menu">${icon('menu')}</button></div></div></header>
<dialog id="demo" aria-labelledby="demoTitle"><div class="row"><button id="exit" aria-label="Close preview">${icon("close")}</button></div><div id="demoBody"></div></dialog><main class="wrap">${body}
${path==='/admin'?'':`<aside id="chat" aria-label="Zaid’s Digital Twin" class="${path==='/ask'?'full':''}" ${path==='/ask'?'':'hidden'}>
<div class="twinHead"><img src="/art/cover-twin.webp" alt="" width="40" height="40"><div><b>Zaid’s Digital Twin</b></div>
<button id="reset" title="Clear chat">Clear</button>
${path==='/ask'?'':'<a href="/ask" aria-label="Expand chat" title="Expand chat"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/></svg></a><button id="close" aria-label="Close">'+icon('close')+'</button>'}</div>
<div id="thread" role="log" aria-live="polite"></div>
<form id="question"><input required maxlength="600" placeholder="Ask about Zaid..." aria-label="Question" autocomplete="off"><button aria-label="Send">${icon('send')}</button></form></aside>${path==='/ask'?'':'<button id="launch" aria-label="Open Digital Twin">'+icon('chat')+'</button>'}`}</main>
<footer class="wrap"><span>© 2026 ${e(d.name)}</span><div class="preferences"><button id="quiet" aria-pressed="false" type="button">Reduce motion</button><a href="/admin">Editor</a></div></footer><script src="/client.js"></script>${path==='/admin'?'<script src="/editor.js"></script>':''}</body></html>`,title==='Page unavailable'?404:200]
}
