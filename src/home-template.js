// Server-rendered homepage. Only published fields required by the UI go to the browser.
function renderHome(d,preview){
 const first=d.name.trim().split(/\s+/).at(-1)||'Zaid'
 const projects=d.projects.filter(p=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)&&p.stack).map(p=>({
  slug:p.slug,title:p.title,summary:p.summary||'',body:p.body,stack:p.stack,
  url:p.url,featured:p.featured,category:category(p),cover:projectImage(p)||'/art/cover-twin.webp'
 }))
 const payload=JSON.stringify({
  projects,skills:d.skills,email:d.email,chatIcon:icon('chat'),scenes:scenes.filter(s=>projects.some(p=>p.slug===s.slug)),preview
 }).replaceAll('<','\\u003c')
 const featured=projects.filter(p=>p.featured)
 const cards=(featured.length?featured:projects.slice(0,3)).map(p=>
   '<article class="project"><div><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p><a class="underline" href="/projects/'+esc(p.slug)+'">View project ↗</a></div><img width="758" height="505" loading="lazy" alt="" src="'+esc(p.cover)+'"></article>'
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
<nav id="nav" aria-label="Main"><a href="#top">Home</a><a href="#doors">Explore</a><a href="#projects">Projects</a><a href="#journey">My journey</a><a href="#contact">Contact</a></nav>
<a class="cv" id="cv" href="/cv" download="Muhammad-Zaid-CV.pdf">${icon('download')}<span>Download </span>CV</a>
<button id="burger" aria-expanded="false" aria-controls="nav" aria-label="Open menu">${icon('menu')}</button>
<button class="cord" id="cord" aria-label="Switch to dark mode" title="Pull or tap to switch theme"><span><i></i><b></b></span></button>
</div></header>
<main>
${preview?'<a class="previewBack" href="/admin">Draft preview · Back to editor</a>':''}
<section class="hero wrap">
<div class="intro"><div class="eyebrow"><i class="dot"></i>${esc(d.role)}</div>
<h1>Hi, I’m <b id="signature"><b id="letters">${esc(first)}<em>.</em><i id="baseline"></i></b><canvas aria-hidden="true" id="grains"></canvas></b><span>I’m a</span></h1>
<button id="pad" aria-label="Flip to my next role" aria-describedby="role" title="Tap to turn the page"><span id="rings" aria-hidden="true"></span><span id="role" aria-live="polite" aria-atomic="true">C++ developer</span><span id="count">01 / 04</span><i aria-hidden="true">↻</i></button>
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
 <div class="kicker">01 &nbsp; / &nbsp; Projects</div><h2 id="doorsTitle">Explore<span aria-hidden="true">.</span></h2>
 <p>Open a door to see what I built.</p>
 <div class="doorRow" id="doorRow"></div>
 <a class="allLink" href="/projects" id="allLink">Browse all ${d.projects.length} projects <span>↗</span></a></div>
</section>
<section id="projects" class="wrap space">
<div class="sectionHead"><div class="kicker">02 &nbsp; / &nbsp; Collection</div><a class="return" href="#doors">↑ &nbsp;Back to doors</a></div><div class="wide"><h2 id="workTitle" tabindex="-1" aria-live="polite">Selected work<span>.</span></h2><button class="quiet underline" id="seeAll">All ${d.projects.length} projects ↗</button></div>
<div id="filters" hidden><div id="options"></div><input id="find" type="search" placeholder="Search projects" aria-label="Search projects"></div>
<div id="cards">${cards}</div><p id="empty" hidden>No matches. <button class="underline" id="clearFilters">Clear filters</button></p>
</section>
<section id="journey" class="shelf"><div class="wrap story"><div class="yearcol"><div class="kicker">03 &nbsp; / &nbsp; My journey</div><h2>From Hasilpur<br>to Islamabad<span>.</span></h2><div id="bigyear" aria-hidden="true">2025</div></div>
<div class="history">
${education}
<button class="underline" id="skills">Explore my skills ↗</button>
<a class="underline classic" href="/story">Follow the dot ↗</a>
</div></div></section>
<section class="wrap space contact" id="contact"><div class="kicker">04 &nbsp; / &nbsp; Contact ${esc(d.name)}</div>
<h2>Have an idea?<br><span>Let’s build it together.</span></h2>
<div class="actions"><a class="btn" href="mailto:${esc(d.email)}">Email me <b>↗</b></a><button class="quiet" id="copy">${icon('copy')} <span>${esc(d.email)}</span></button></div></section>
</main>
<footer class="wrap"><a href="#top" class="logo" aria-label="Back to top">MZ<span>.</span></a><a href="${esc(d.github)}" target="_blank" rel="noopener">GitHub ↗</a><a href="${esc(d.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>${d.leetcode?'<a href="'+esc(d.leetcode)+'" target="_blank" rel="noopener">LeetCode ↗</a>':''}${d.posts.length?'<a href="/blog">Blog</a>':''}<a href="/admin">Editor</a><button id="reduce" aria-pressed="false">Reduce motion</button><a href="#top">Back to top ↑</a></footer>
<dialog id="about" aria-labelledby="aboutTitle"><button class="x" aria-label="Close profile">${icon('close')}</button>
<div class="bio"><img src="/art/zaid-photo.webp" alt="${esc(d.name)} in a navy suit and blue tie" width="192" height="470"><div>
<small>${esc(d.location)}</small><h3 id="aboutTitle">${esc(d.name)}</h3><p>${esc(d.bio)}</p>
<a href="#journey" class="underline">My journey ↓</a></div></div></dialog>
<div id="passage" hidden><div id="backdrop"></div><div id="camera"></div><div id="flare"></div><img id="flight" alt=""><button id="skip">Skip animation →</button></div><div id="status" class="sr" role="status"></div>
<dialog id="details" aria-labelledby="detailName"><button class="x" aria-label="Close details">${icon('close')}</button><div id="detailBody"></div></dialog>
<dialog id="demo" aria-labelledby="demoTitle"><button class="x" aria-label="Close demo">${icon('close')}</button><div id="demoBody"></div></dialog>
<dialog id="chat" aria-labelledby="twinTitle"><button class="x" id="close" aria-label="Close conversation">${icon('close')}</button>
<h3 id="twinTitle">Zaid’s Digital Twin</h3><p>Ask about my work or education in English or Roman Urdu.</p>
<div class="chatActions"><button id="reset">Clear chat</button><a href="/ask">Full chat ↗</a></div><div id="thread" role="log" aria-live="polite"></div><form id="question"><input autocomplete="off" aria-label="Your question" maxlength="500" placeholder="Ask me anything about Zaid…" required><button aria-label="Send">${icon('send')}</button></form></dialog>
<script type="application/json" id="profile">${payload}</script>
<script src="/home.js"></script></body></html>`
}
