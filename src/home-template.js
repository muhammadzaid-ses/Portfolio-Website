// Keep the CV's long skill names searchable alongside the shorter stack tags.
function searchTags(p){
 const names=new Set(tags(p.stack).map(s=>s.toLowerCase()))
 for(const [short,long] of [['dsa','data structures and algorithms'],['oop','object-oriented programming'],['express','express.js']]){
  if(names.has(short))names.add(long)
  if(names.has(long))names.add(short)
 }
 if(p.slug==='hostel'&&names.has('react')&&names.has('node.js'))names.add('javascript')
 if(p.slug==='curtinova'&&/responsive/i.test(p.summary)){
  names.add('responsive design')
  names.add('ui/ux design')
 }
 return [...names]
}

function renderSkills(d,projects){
 const groups=[
  ['amber',['C++','Data structures and algorithms','SFML','Object-oriented programming','Discrete mathematics'],
   'M12 8V12M5 16V12H19V16M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6z'],
  ['sky',['JavaScript','HTML','CSS','React','Node.js','Express.js'],
   'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M2 12h20M12 2C6 7 6 17 12 22C18 17 18 7 12 2Z'],
  ['mint',['Python','SQLite','Git'],
   'M3 4H21V20H3ZM7 9L10 12L7 15M13 15H17'],
  ['iris',['Dart','Flutter','UI/UX design','Responsive design'],
   'M5 16L16 5L20 9L9 20L4 21ZM13 8L17 12M18 3L19 2L23 6L22 7']
 ]
 const styleByName=new Map(groups.flatMap(group=>group[1].map(name=>[name.toLowerCase(),group])))
 const stacks=new Set(projects.flatMap(p=>p.searchTags))
 const course=certificates.find(c=>c.issuer==='IBM'&&/Flutter and Dart/.test(c.title))
 const chips=tags(d.skills).map(name=>{
  const key=name.toLowerCase()
  const [tone,,path]=styleByName.get(key)||groups[2]
  const mark=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
  const label=mark+'<span>'+esc(name)+'</span>'
  const arrow='<span aria-hidden="true">↗</span>'
  if(stacks.has(key))return `<button class="${tone}" data-skill="${esc(name)}">${label}${arrow}</button>`
  const [url,description]=key==='git'?[d.github,'GitHub profile']:['dart','flutter'].includes(key)?[course?.pdf,'IBM certificate (PDF)']:[]
  if(url)return `<a class="${tone}" href="${esc(url)}" target="_blank" rel="noopener" title="${description}">${label}<span class="sr"> — ${description}</span>${arrow}</a>`
  return `<span class="${tone}">${label}</span>`
 })
 return `<template id="skillPanel"><h3 id="detailName">Skills &amp; tools</h3><p>Pick a skill to see where I’ve used it.</p><div class="choices">${chips.join('')}</div></template>`
}

// Server-rendered homepage. Only published fields required by the UI go to the browser.
function renderHome(d,preview){
 const roles=['Software Engineer','C++ developer','problem solver','web developer','Flutter developer']
 const first=d.name.trim().split(/\s+/).at(-1)||'Zaid'
 const projects=d.projects.filter(p=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)&&p.stack).map(p=>({
  slug:p.slug,title:p.title,summary:p.summary||'',body:p.body,stack:p.stack,searchTags:searchTags(p),
  screenCount:projectRun(p)?.shots.length||0,coverAlt:projectAlt(p),
  url:p.url,featured:p.featured,category:category(p),cover:projectImage(p)||'/art/cover-twin.webp'
 }))
 const payload=JSON.stringify({
  projects,roles,email:d.email,chatIcon:icon('chat'),scenes:scenes.filter(s=>projects.some(p=>p.slug===s.slug)),preview
 }).replaceAll('<','\\u003c')
 const featured=projects.filter(p=>p.featured)
 const cards=(featured.length?featured:projects.slice(0,3)).map(p=>
   '<article class="project"><div><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p><a class="underline" href="/projects/'+esc(p.slug)+'">View project ↗</a></div><img width="758" height="505" loading="lazy" alt="'+esc(p.coverAlt)+'" src="'+esc(p.cover)+'"></article>'
 ).join('')
 const education=(d.education.trim()||d.role||d.name).split('\n').filter(Boolean).map(row=>{
  const [when,study,school]=row.split(' | ')
  const year=when.match(/(?:19|20)\d{2}/)?.[0]||''
  return '<article data-year="'+year+'"><small>'+esc(when)+'</small><h3>'+esc(school||study||row)+'</h3><p>'+esc(school?study:'')+'</p></article>'
 }).join('')
 return `<!doctype html>
<html lang="en" class="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b1019"><title>${esc(d.name)} • Software Engineering</title><meta name="description" content="Explore ${esc(d.name)}’s C++ games, web apps and Python tools at FAST-NUCES Islamabad.">
<link rel="preload" as="font" type="font/woff" href="/art/inter-700.woff" crossorigin>
<link rel="stylesheet" href="/home.css">
<script>try{document.documentElement.classList.toggle('dark',localStorage.theme!=='light');document.documentElement.classList.toggle('still',localStorage.quiet==='1')}catch{}</script></head>
<body id="top">
<a class="skip" href="#projects">Skip to projects</a>
<header><div class="wrap bar">
<a href="#top" aria-label="${esc(d.name)} home" class="logo">MZ<span>.</span></a>
<nav id="nav" aria-label="Main"><a href="#top">Home</a><a href="#doors">Explore</a><a href="#projects">Projects</a><a href="#journey">My journey</a><a href="#certificates">Certificates</a><a href="#contact">Contact</a></nav>
<a class="cv" id="cv" href="/cv" download="Muhammad-Zaid-CV.pdf">${icon('download')}<span>Download </span>CV</a>
<button id="burger" aria-expanded="false" aria-controls="nav" aria-label="Open menu">${icon('menu')}</button>
<button class="cord" id="cord" aria-label="Switch to dark mode" title="Pull or tap to switch theme"><span><i></i><b></b></span></button>
</div></header>
<main>
${preview?'<a class="previewBack" href="/admin">Draft preview · Back to editor</a>':''}
<section class="hero wrap">
<div class="intro">
<h1>Hi, I’m <b id="signature">${esc(first)}<em>.</em></b><span>I’m a</span></h1>
<button id="pad" aria-label="Flip to my next role" aria-describedby="role" title="Tap to turn the page"><span id="rings" aria-hidden="true"></span><span id="role" aria-live="polite" aria-atomic="true" data-long="${roles[0].length>14}">${esc(roles[0])}</span><i aria-hidden="true">↻</i></button>
<div class="actions"><a class="btn" href="#doors">See my work <b>↓</b></a><button class="quiet" data-ask>${icon('chat')} Ask my Digital Twin</button></div>
</div>
<div class="portrait">
<button class="arch" id="arch" aria-label="Change avatar pose" aria-pressed="false" title="Change pose">
 <span class="archWell"><span class="dawn"></span></span>
 <span class="tracing"></span>
 <span class="window"><img id="face" src="/art/zaid-portrait.webp" alt="" width="1024" height="1536" fetchpriority="high"><img id="stance" alt="" width="1024" height="1536" fetchpriority="low" decoding="async" src="/art/zaid-stance.webp"></span>
 <span class="hatch" aria-hidden="true"><i></i><i></i></span>
 <span class="heroShine"></span><span class="poseLine"></span><span class="swap" aria-hidden="true">↻</span>
</button>
<button id="meet" aria-label="About ${esc(d.name)}"><span>About me</span> <b>↗</b></button>
</div>
<div class="heroFoot"><span>${icon('pin')} FAST-NUCES, Islamabad</span><a href="#doors">Scroll to explore ↓</a><span>Pakistan <time id="clock"></time></span></div>
</section>
<section id="doors" aria-labelledby="doorsTitle">
 <div class="starwall"></div><div class="wrap">
 <h2 id="doorsTitle">Explore<span aria-hidden="true">.</span></h2>
 <div class="doorRow" id="doorRow"></div>
 <a class="allLink" href="/projects" id="allLink">Browse all ${d.projects.length} projects <span>↗</span></a></div>
</section>
<section id="projects" class="wrap space">
<div class="sectionHead"><a class="return" href="#doors">↑ &nbsp;Back to doors</a></div><div class="wide"><h2 id="workTitle" tabindex="-1" aria-live="polite">Selected work<span>.</span></h2><button class="quiet underline" id="seeAll">All ${d.projects.length} projects ↗</button></div>
<div id="filters" hidden><div id="options"></div><input id="find" type="search" placeholder="Search projects" aria-label="Search projects"></div>
<div id="cards">${cards}</div><p id="empty" hidden>No matches. <button class="underline" id="clearFilters">Clear filters</button></p>
</section>
<section id="journey" class="shelf"><div class="wrap story"><div class="yearcol"><h2>From Hasilpur<br>to Islamabad<span>.</span></h2><div id="bigyear" aria-hidden="true">2025</div></div>
<div class="history">
${education}
<button class="underline" id="skills">Explore my skills ↗</button>
</div></div></section>
<section class="wrap space" id="certificates" aria-labelledby="certificateTitle">
<h2 id="certificateTitle">Certificates</h2>
<div class="certificates">${certificateList()}</div>
</section>
<section class="wrap space contact" id="contact">
<h2>Contact</h2>
<div class="actions"><a class="btn" href="mailto:${esc(d.email)}">Email me <b>↗</b></a><button class="quiet" id="copy">${icon('copy')} <span>${esc(d.email)}</span></button></div></section>
</main>
<footer class="wrap"><a href="#top" class="logo" aria-label="Back to top">MZ<span>.</span></a><a href="${esc(d.github)}" target="_blank" rel="noopener">GitHub ↗</a><a href="${esc(d.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>${d.leetcode?'<a href="'+esc(d.leetcode)+'" target="_blank" rel="noopener">LeetCode ↗</a>':''}${d.posts.length?'<a href="/blog">Blog</a>':''}<a href="/admin">Editor</a><button id="reduce" aria-pressed="false">Reduce motion</button><a href="#top">Back to top ↑</a></footer>
<dialog id="about" aria-labelledby="aboutTitle"><button class="x" aria-label="Close profile">${icon('close')}</button>
<div class="bio"><img loading="lazy" src="/art/zaid-headshot.webp" alt="${esc(d.name)} in a navy suit and blue tie" width="540" height="540"><div>
<h3 id="aboutTitle">${esc(d.name)}</h3><p class="bioRole">${esc(d.role)}<br>${esc(d.location)}</p><p>${esc(d.bio)}</p>
<div class="bioLinks"><a href="#journey" class="underline">My journey ↓</a><a href="#certificates" class="underline">Certificates ↓</a></div></div></div></dialog>
<div id="passage" role="dialog" aria-modal="true" aria-label="Opening projects" hidden><div id="flare" aria-hidden="true"></div><button id="skip">Skip animation →</button></div><div id="status" class="sr" role="status"></div>
${renderSkills(d,projects)}
<dialog id="details" aria-labelledby="detailName"><button class="x" aria-label="Close details">${icon('close')}</button><div id="detailBody"></div></dialog>
<dialog id="demo" aria-labelledby="demoTitle"><button class="x" aria-label="Close demo">${icon('close')}</button><div id="demoBody"></div></dialog>
<dialog id="chat" aria-labelledby="twinTitle"><button class="x" id="close" aria-label="Close conversation">${icon('close')}</button>
<h3 id="twinTitle">Zaid’s Digital Twin</h3><p>Ask about my work or education in English or Roman Urdu.</p>
<div class="chatActions"><button id="reset">Clear chat</button><a href="/ask">Full chat ↗</a></div><div id="thread" role="log" aria-live="polite"></div><form id="question"><input autocomplete="off" aria-label="Your question" maxlength="500" placeholder="Ask me anything about Zaid…" required><button aria-label="Send">${icon('send')}</button></form></dialog>
<script type="application/json" id="profile">${payload}</script>
<script src="/home.js"></script></body></html>`
}
