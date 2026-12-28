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
const e=esc,home=path==='/story',blog=d.posts.length,items=path.startsWith('/blog')?d.posts:d.projects
const links='<a href="/">Home</a><a href="/#doors">Explore</a><a href="/projects">Projects</a><a href="/#about">About</a><a href="/#skills">Skills</a>'+(blog?'<a href="/blog">Blog</a>':'')+'<a href="/#contact">Contact</a>'
const cv='<a class="button" href="/cv">'+icon('download')+' Download CV</a>'
const profiles=[['GitHub',d.github],['LinkedIn',d.linkedin],['LeetCode',d.leetcode],['Email','mailto:'+d.email]]
const social='<div class="social">'+profiles.filter(([,href])=>href).map(([label,href])=>`<a title="${label}" aria-label="${label}" href="${e(href)}" ${label==='Email'?'':'target="_blank" rel="noopener noreferrer"'}>${icon(label==='Email'?'mail':label.toLowerCase())}<span>${label}</span></a>`).join('')+'</div>'
const chips=s=>tags(s).map(t=>'<span>'+e(t)+'</span>').join('')
const gallery=scenes.filter(s=>d.projects.some(p=>p.slug===s.slug))
const showcase=gallery.length?`<div class="showcase">
<div class="gallery">${gallery.map((s,i)=>`<div id="view-${s.slug}" class="scene" ${i?'hidden':''} role="tabpanel" aria-labelledby="tab-${s.slug}">
<a class="model" href="/projects/${s.slug}" aria-label="Open ${s.name} project"><img width="1212" height="808" ${i?'data-src':'fetchpriority="high" src'}="/art/${s.slug}.webp" alt="${s.alt}"></a>
<button class="callout" data-demo="${s.slug}">${icon('play')}${s.cta}</button></div>`).join('')}</div>
<div role="tablist" aria-label="Featured projects" class="switcher">${gallery.map((s,i)=>`<button id="tab-${s.slug}" role="tab" aria-controls="view-${s.slug}" aria-selected="${i===0}" tabindex="${i?-1:0}">${icon(s.icon)}${s.name}</button>`).join('')}</div></div>`:''
const glyph=p=>({'vault-heist':'tree',urbanease:'chart',gaming:'game',battleship:'game',snow:'game',hostel:'hostel',curtinova:'web',library:'book',reasoning:'code',expenses:'chart',todo:'check'})[p.slug]||'terminal'
const cover=(p,detailPage=false)=>{
 const image=projectImage(p)
 if(!image)return `<div class="cover projectSymbol c-${category(p)}" aria-hidden="true">${icon(glyph(p))}</div>`
 const alt=p.image?p.title+' project image':'Illustration for '+p.title
 return `<img class="cover" ${detailPage?'fetchpriority="high"':'loading="lazy"'} decoding="async" width="758" height="502" alt="${e(alt)}" src="${e(image)}">`
}
const hasVault=gallery.some(s=>s.slug==='vault-heist')
const card=p=>`<a class="card" data-project="${e(p.slug)}" data-group="${category(p)}" data-stack="${e(p.stack)}" href="/projects/${e(p.slug)}">${cover(p)}<div class="cardcopy"><div class="category"><small>${categories[category(p)]}</small>${gesture(p.slug)}</div><h3>${e(p.title)}</h3><p>${e(p.summary)}</p>${p.slug==='urbanease'?'<div class="forecastNote"><b>Simulated forecast · PKR 125,000</b><br>70% × 140,000 + 30% × 90,000</div>':''}<div class="chips">${chips(tags(p.stack).slice(0,3).join(','))}</div></div></a>`
const detail=items.find(p=>path===(items===d.posts?'/blog/':'/projects/')+p.slug)
const chosen=items===d.projects&&gallery.find(s=>s.slug===detail?.slug)
const line=x=>'<article>'+e(x).split(' | ').map(t=>'<span>'+t+'</span>').join('')+'</article>'
let body=home?`<svg id="threadLine" aria-hidden="true"></svg><i id="spark" hidden aria-hidden="true"></i><section class="hero">
<div class="copy"><div class="location">${icon('pin')}${e(d.location)}</div><h1>${e(d.name.split(' ')[0])}<br><span>${e(d.name.split(' ').slice(1).join(' '))}<i id="origin">.</i></span></h1>
<p>${e(d.intro).replace('FAST-NUCES. ','FAST-NUCES. <br>')}</p>
<div class="actions"><a class="button primary" href="/projects">Explore work</a>${social}</div>
<form id="heroAsk">${icon('sound')}<input aria-label="Ask Zaid’s Digital Twin" placeholder="Ask my digital twin..." maxlength="600" required><button aria-label="Send question">${icon('send')}</button></form>
<a class="follow" href="${hasVault?'#rotation':'#projects'}"><i aria-hidden="true"></i>Follow the dot ${icon('arrow')}</a></div>${showcase}</section>
${hasVault?vaultStory():''}
<section id="projects"><div class="row"><h2>Selected work</h2><a href="/projects">All ${d.projects.length} projects ${icon('grid')}</a></div><div class="cards">${d.projects.filter(p=>p.featured).map(card).join('')}</div></section>
<section id="about" class="split"><div><h2>About me</h2><strong>${e(d.role)} · ${e(d.design)}</strong><p>${e(d.bio)}</p><p>${e(d.available)}</p>${cv}</div><div class="journey"><h3>Education</h3>${educationTrail(d.education)}<h3>Recognition & activities</h3>${d.awards.split('\n').map(line).join('')}${d.experience?'<h3>Experience</h3>'+d.experience.split('\n').map(line).join(''):''}</div></section>
<section id="skills">${skillLinks(d)}${d.leetcode?`<a class="practice" href="${e(d.leetcode)}" target="_blank" rel="noopener noreferrer">${icon('leetcode')}<span>Problem solving</span><b>LeetCode</b><strong>${e(d.leetcode.split('/').filter(Boolean).pop())}</strong></a>`:''}</section>
<section id="contact"><div class="invite">${letter()}<h2>Get in touch</h2></div><div class="email"><a href="mailto:${e(d.email)}">${e(d.email)}</a><button id="copy" aria-label="Copy email" title="Copy email">${icon('copy')}</button><span id="copied" role="status"></span></div>${social}</section>`:
path==='/projects'?`<section class="catalog"><div class="row"><h1>Projects</h1><label class="find">${icon('search')}<input type="search" placeholder="Search projects or tools" aria-label="Search projects"></label></div><div class="filters" aria-label="Project categories"><button data-category="all" aria-pressed="true">All</button>${Object.entries(categories).filter(([g])=>items.some(p=>category(p)===g)).map(([g,label])=>`<button aria-pressed="false" data-category="${g}">${g==='dsa'?'DSA':label}</button>`).join('')}</div><div class="cards">${items.map(card).join('')}</div><div id="noResults" hidden><p>No matching projects.</p><button class="button">Show all projects</button></div></section>`:
path==='/blog'?'<section><h1>Blog</h1>'+items.map(p=>'<a href="/blog/'+e(p.slug)+'"><h3>'+e(p.title)+'</h3>'+e(p.summary)+'</a>').join('')+'</section>':
detail?`<section class="detail" data-project="${e(detail.slug)}"><a href="${items===d.posts?'/blog':'/projects'}">All ${items===d.posts?'posts':'projects'}</a><h1>${e(detail.title)}</h1>${detail.stack?'<div class="chips">'+chips(detail.stack)+'</div>':''}<p>${e(detail.summary)}</p>${chosen?`<button class="primary" data-demo="${chosen.slug}">${icon('play')} ${chosen.cta}</button>`:''} ${detail.url?'<a class="button" href="'+e(detail.url)+'">'+icon('github')+' GitHub repository</a>':''}
${detail.stack?cover(detail,true):''}<p>${e(detail.body)}</p>${detail.stack?'<button class="button" id="context" data-project="'+e(detail.slug)+'"><i class="askDot" aria-hidden="true"></i> Ask about this project</button>':''}</section>`:
path==='/ask'?'':path==='/admin'?'<section id="editor"></section>':'<section><h1>Page unavailable</h1><a href="/">Return home</a></section>'

const title=detail?.title||({'/':'Portfolio','/ask':'Digital Twin','/admin':'Editor','/projects':'Projects','/blog':'Blog'}[path]||'Page unavailable')
return [`<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="preload" as="font" type="font/woff" href="/art/inter-700.woff" crossorigin><title>${e(d.name)} · ${e(title)}</title><meta name="description" content="${e(detail?.summary||d.intro)}"><link rel="stylesheet" href="/style.css"><script>try{document.documentElement.dataset.theme=localStorage.theme||'dark';if(localStorage.quiet==='1')document.documentElement.setAttribute('data-quiet','')}catch{}</script>${home||path==='/projects'||detail?'<script>'+coverTransitions+'</script>':''}</head><body>
<header><div class="wrap"><a class="logo" href="/" aria-label="Home"><svg width="60" height="36" viewBox="0 0 60 36"><path d="M2 31L11 5 18 22 32 5 24 31M36 5H56L33 31H52" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/></svg><i></i></a><nav id="nav">${links}</nav><div class="tools"><button id="theme" aria-label="Switch theme">${icon('sun')}${icon('moon')}</button>${cv}<button aria-label="Menu" aria-controls="nav" aria-expanded="false" id="menu">${icon('menu')}</button></div></div></header>
<dialog id="demo" aria-labelledby="demoTitle"><div class="row"><small>Interactive preview</small><button id="exit" aria-label="Close preview">${icon("close")}</button></div><div id="demoBody"></div></dialog><main class="wrap">${body}
${path==='/admin'?'':`<aside id="chat" aria-label="Zaid’s Digital Twin" class="${path==='/ask'?'full':''}" ${path==='/ask'?'':'hidden'}>
<div class="twinHead"><img src="/art/cover-twin.webp" alt="" width="40" height="40"><div><b>Zaid’s Digital Twin</b><small>Portfolio search · CV & projects</small></div>
<button id="reset" title="Clear chat">Clear</button>
${path==='/ask'?'':'<a href="/ask" aria-label="Expand chat" title="Expand chat"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6"/></svg></a><button id="close" aria-label="Close">'+icon('close')+'</button>'}</div>
<div id="thread" role="log" aria-live="polite"></div>
<form id="question"><input required maxlength="600" placeholder="Ask about Zaid..." aria-label="Question" autocomplete="off"><button aria-label="Send">${icon('send')}</button></form></aside>${path==='/ask'?'':'<button id="launch" aria-label="Open Digital Twin">'+icon('chat')+'</button>'}`}</main>
<footer class="wrap"><span>© 2026 ${e(d.name)}</span><div class="preferences"><button id="quiet" aria-pressed="false" type="button">Reduce motion</button><a href="/admin">Editor</a></div></footer><script src="/client.js"></script>${path==='/admin'?'<script src="/editor.js"></script>':''}</body></html>`,title==='Page unavailable'?404:200]
}
