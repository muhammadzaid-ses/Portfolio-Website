import assert from 'node:assert/strict'
import fs from 'node:fs'
import {storage, app} from './local.mjs'
const env=storage()
const call=(path,data,admin=false)=>app.fetch(new Request('https://portfolio.test'+path,{method:data?'POST':'GET',headers:{'content-type':'application/json',...(admin?{'oai-authenticated-user-email':'i253088@isb.nu.edu.pk'}:{})},body:data?JSON.stringify(data):undefined}),env)
const ask=async q=>(await call('/api/ask',{q})).json()
assert.equal((await call('/api/edit')).status,403)
assert.equal((await call('/api/publish',{})).status,403)
assert.deepEqual(Buffer.from(await (await call('/cv')).arrayBuffer()),fs.readFileSync('src/cv.pdf'))
let {state,revision}=await (await call('/api/edit',null,true)).json()
assert.equal(state.projects.length,11)
const publishedProjects=structuredClone(state.projects)
for(let p of state.projects)assert.equal((await call('/projects/'+p.slug)).status,200)
for(let [q,t] of [['Show me your CV','CV'],['Which project uses React and SQLite?','Warden'],['Zaid ne FSc kahan se ki?','91%'],['How does UrbanEase forecast sales?','70%'],['What projects have you built?','Gaming Hub'],['Where did Zaid intern?','no employment'],['Which project demonstrates OOP in Python?','Library'],['Where do you study?','FAST'],['what are your skills','Dart'],['matric marks','94%']]){
let r=await ask(q);console.log(q,r.text.slice(0,40));assert.ok(r.text.includes(t))}
state.projects.push({slug:'sample',title:'ExampleKit',stack:'Python',summary:'New',body:'ExampleKit sample only'})
assert.equal((await call('/api/draft',{state,revision},true)).status,200)
assert.equal((await call('/projects/sample')).status,404)
assert.equal((await call('/preview?page=/projects/sample',null,true)).status,200)
assert.equal((await call('/api/publish',{state,revision},true)).status,409)
assert.equal((await call('/api/publish',{state,revision:1},true)).status,200)
assert.equal((await ask('ExampleKit')).slug,'sample')
state.projects.at(-1).archived=true
let upload=async body=>app.fetch(new Request('https://portfolio.test/api/upload',{method:'POST',headers:{'content-type':'application/pdf','oai-authenticated-user-email':'i253088@isb.nu.edu.pk'},body}),env)
assert.equal((await upload('bad')).status,400)
state.cv=(await (await upload(fs.readFileSync('src/cv.pdf'))).json()).key
assert.equal((await call('/api/publish',{state,revision:2},true)).status,200)
assert.equal((await call('/projects/sample')).status,404)
assert.notEqual((await ask('ExampleKit')).slug,'sample')
assert.equal((await call('/cv')).status,200)
console.log('Publication checks passed')
const leetcode='https://leetcode.com/u/MZaId1506/'
assert.equal((await ask('Show me your LeetCode')).url,leetcode)
assert.equal((await ask('What’s your strongest DSA project?')).slug,'vault-heist')
assert.equal((await ask('What about simple C++ projects?')).url,'/projects?group=cpp')
assert.equal((await ask('Tell me about Urban Ease')).slug,'urbanease')
for(const oldPath of ['/story','/story/','/story?from=bookmark']){
 const redirect=await call(oldPath)
 assert.equal(redirect.status,308)
 assert.equal(redirect.headers.get('location'),'/')
}
assert.doesNotMatch(await (await call('/sitemap.xml')).text(),/\/story/)
assert.match(await (await call('/preview?page=/story',null,true)).text(),/id="doorRow"/)
const home=await (await call('/')).text()
const homeCode=await (await call('/home.js')).text()
assert.doesNotThrow(()=>new Function(homeCode))
assert.match(home, /id="doorsTitle">Explore/)
assert.match(home, /id="signature">.*Zaid/)
assert.doesNotMatch(home+homeCode,/class="kicker"|&nbsp; \/ &nbsp;|id="count"|zaid-photo\.webp/)
assert.match(home,/id="certificates"/)
assert.ok(home.includes('/art/zaid-headshot.webp'))
assert.equal((await call('/art/zaid-photo.webp')).status,404)
const certReply=await ask('Show me your certificates')
assert.equal(certReply.url,'/#certificates')
for(const [id,issuer,title] of [
 ['RCZOYI2YHZS3','Google','Crash Course on Python'],
 ['L3GDWX0KYX2Z','IBM','Flutter and Dart: Developing iOS, Android, and Mobile Apps']
]){
 const verify='https://coursera.org/verify/'+id
 assert.ok(home.includes(title)&&home.includes(verify)&&home.includes('/art/'+id+'.pdf'))
 assert.ok(certReply.text.includes(title)&&certReply.links.some(l=>l.url===verify))
 const own=await ask('What certificate did you earn from '+issuer+'?')
 assert.ok(own.text.includes(title)&&own.links.length===2&&own.links[1].url===verify)
 for(const [ext,mime] of [['pdf','application/pdf'],['webp','image/webp']]){
  const file=id+'.'+ext
  const response=await call('/art/'+file)
  assert.equal(response.headers.get('content-type'),mime)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),fs.readFileSync('src/art/'+file))
 }
}
console.log('Certificate links, original PDFs, preview images and course questions passed')
assert.match(home, /aria-label="Change avatar pose"/)
assert.ok(home.includes(leetcode)&&home.includes('href="/cv"'))
assert.doesNotMatch(home,/Follow the dot|href="\/story"|id="threadLine"|id="flight"|id="camera"/i)
assert.ok(!home.includes('ExampleKit'))
const profile=html=>JSON.parse(html.match(/id="profile">([^<]*)<\/script>/)[1])
assert.equal(profile(home).projects.length,11)
const {roles,projects:cards}=profile(home)
assert.deepEqual(roles,['Software Engineer','C++ developer','problem solver','web developer','Flutter developer'])
assert.match(home,/id="role"[^>]*data-long="true">Software Engineer<\/span>/)
const panel=home.match(/<template id="skillPanel">([\s\S]*?)<\/template>/)[1]
const matches=label=>cards.filter(p=>p.searchTags.includes(label.toLowerCase())).map(p=>p.slug)
for(const [,label] of panel.matchAll(/data-skill="([^"]+)"/g))assert.ok(matches(label).length,label)
for(const [label,slugs] of [
 ['Data structures and algorithms',['vault-heist']],['Object-oriented programming',['gaming','library']],
 ['Express.js',['hostel']],['JavaScript',['hostel']],['UI/UX design',['curtinova']],
 ['Python',['library','todo','expenses']]
]){
 assert.ok(panel.includes('data-skill="'+label+'"'))
 assert.deepEqual(matches(label),slugs)
}
assert.equal(panel.match(/href="\/art\/L3GDWX0KYX2Z.pdf"/g).length,2)
for(const tone of ['amber','sky','mint','iris'])assert.ok(panel.includes('class="'+tone+'"'))
const gamingDate=await ask('When did you build Gaming Hub?')
assert.match(gamingDate.text,/2026/)
assert.doesNotMatch(gamingDate.text,/CV lists/)
console.log('Homepage roles, skill filters, certificate shortcuts and project dates passed')
assert.deepEqual(profile(home).projects.filter(p=>p.category==='python').map(p=>p.slug),['library','todo','expenses'])
assert.equal(profile(home).projects.find(p=>p.slug==='vault-heist').cover,'/art/vault-heist-play.webp')
assert.equal((await call('/home.css')).headers.get('content-type'),'text/css; charset=utf-8')
for(const pose of ['zaid-portrait','zaid-stance','zaid-headshot']){
 const image=await call('/art/'+pose+'.webp')
 assert.equal(image.headers.get('content-type'),'image/webp')
 assert.ok((await image.arrayBuffer()).byteLength<200000)
}
assert.ok((await (await call('/projects/vault-heist')).text()).includes('https://github.com/muhammadzaid-ses/Vault_Heist_Game-using-Trees-'))
const runs={'vault-heist':4,battleship:3,urbanease:4,library:3,todo:2,expenses:2}
const images=new Set()
for(const project of profile(home).projects){
 const count=runs[project.slug]||0
 assert.equal(project.screenCount,count)
 const page=await (await call('/projects/'+project.slug)).text()
 assert.equal(page.includes('id="screens"'),!!count)
 if(!count){assert.equal(project.cover,'/art/cover-'+project.slug+'.webp');continue}
 assert.ok(page.includes('href="'+project.url+'"'))
 const shots=Array.from(page.matchAll(/href="(\/art\/[^"]+\.webp)" data-caption=/g),m=>m[1])
 assert.equal(shots.length,count)
 assert.equal(shots[0],project.cover)
 assert.ok(!project.coverAlt.includes('Illustration'))
 for(const file of shots){
  const r=await call(file)
  assert.equal(r.status,200)
  assert.equal(r.headers.get('content-type'),'image/webp')
  const bytes=Buffer.from(await r.arrayBuffer())
  assert.ok(bytes.toString('ascii',8,12)==='WEBP')
  assert.deepEqual(bytes,fs.readFileSync('src'+file))
  images.add(file)
 }
}
assert.equal(images.size,18)
console.log('All 18 project screens, source links and five remaining illustrations passed')

const old=structuredClone(state)
delete old.leetcode
old.projects=old.projects.filter(p=>p.slug!=='vault-heist')
old.bio='Edited biography'
await env.DB.prepare("UPDATE state SET data=? WHERE id='site'").bind(JSON.stringify({live:old,draft:old,revision:3})).run()
const migrated=(await (await call('/api/edit',null,true)).json()).state
assert.equal(migrated.bio,old.bio)
assert.equal(migrated.projects[0].slug,'vault-heist')
assert.equal(migrated.leetcode,leetcode)
assert.equal((await call('/api/publish',{state:migrated,revision:3},true)).status,200)
assert.equal((await (await call('/api/edit',null,true)).json()).state.projects.filter(p=>p.slug==='vault-heist').length,1)
console.log('Showcase, Digital Twin, profiles and editor migration passed')

const query=async(q,context)=>{const r=await call('/api/ask',{q,context});assert.equal(r.status,200,q);return r.json()}
const questions=[
 ['What is he good at?', 'Vault Heist'], ['What is Zaid doing currently?', 'FAST-NUCES'],
 ['What is his main project?', 'Vault Heist'],['Where did he do his schooling?', '94%'],
 ['Tell me about his projects and skills','Dart'], ['What should I know about him?', 'Muhammad Zaid'],
 ['Why is Vault Heist his best project?', 'rotation'], ['Can he do app development?', 'Flutter'],
 ['Zaid ka sb se acha project konsa hai?', 'Vault Heist'],['What are his life goals?', 'career plan'],
 ['What are his technical strengths?', 'Vault Heist'],['How many games did he make?', '4 game projects'],
 ['Who are you?','Muhammad Zaid'],['Zaid kaun hai?','Main Muhammad Zaid'],['Where are you from?','Hasilpur'],
 ['What is your degree?','Software Engineering'],['When will Zaid graduate?','2029'],['Which semester?','December 2026'],
 ['Zaid ne matric kahan se ki?','94%'],['Matric and FSc results','91%'],['What percentage at university?','don’t have'],
 ['Tell me about his scholarship','Honhaar'],['What coursework have you taken?','Discrete Mathematics'],
 ['What languages do you speak?','Urdu'],['What programming languages do you know?','C++'],
 ['Are you available for freelance work?','availability'],['Does he have experience with C++?','Vault Heist'],
 ['Why should I hire Zaid?','Hostel Warden'],['What is your strongest DSA project?','Vault Heist'],
 ['Who is your best friend?','public'],['What is your CGPA?','don’t have'],['How many LeetCode problems have you solved?','live count'],
 ['How can I contact you?','i253088@isb.nu.edu.pk'],['How many projects have you built?','11 projects'],
 ['What did Zaid build with React?','Hostel Warden'],['Compare Gaming Hub and Vault Heist','Gaming Hub'],
 ['What games are in Gaming Hub?','Tic-Tac-Toe'],['What does ALRS do?','truth tables'],
 ['What does a sales forecast look like in UrbanEase?','125,000'],['What did you build in Python?','Expense Tracker'],
 ['Who is the president of France?','not sure'],['Tell me about your internships','no employment'],
 ['What projects did he make with React Native?','haven’t published'],['Tell me about Vault Heist and when will you graduate?','2029'],
 ['What are your skils?','Dart'],['Where did you study and what is your strongest DSA project?','Vault Heist']
]
for(const [q,want] of questions){
 const r=await query(q)
 assert.ok(r.text.includes(want),q+' got '+r.text)
}
let turn=await query('Tell me about Gaming Hub')
turn=await query('Which games does it include?',turn.context)
assert.match(turn.text,/Ping Pong/)
turn=await query('What did you use to build it?',turn.context)
assert.match(turn.text,/SFML/)
turn=await query('Give me its repo',turn.context)
assert.match(turn.text,/haven’t listed/)
turn=await query('What about Vault Heist?',turn.context)
turn=await query('Show its repository',turn.context)
assert.ok(turn.url.includes('Vault_Heist_Game-using-Trees-'))
turn=await query('Compare it with Gaming Hub',turn.context)
assert.ok(turn.links.length===2)
assert.equal((await query('CV and LinkedIn')).links.length,2)
for(const p of migrated.projects.filter(p=>!p.archived)){
 const cover=profile(home).projects.find(item=>item.slug===p.slug).cover
 assert.ok((await (await call('/projects')).text()).includes(cover))
 assert.ok((await (await call('/projects/'+p.slug)).text()).includes(cover))
 assert.equal((await call(cover)).headers.get('content-type'),'image/webp')
}
const catalog=await (await call('/projects')).text()
const script=await (await call('/client.js')).text()
const style=await (await call('/style.css')).text()
assert.doesNotThrow(()=>new Function(script))
for(const code of [homeCode,script]){
 assert.ok(code.includes('caretPositionFromPoint')&&code.includes('pointermove')&&code.includes('CSS.highlights'))
}
for(const path of ['/','/projects','/ask','/projects/vault-heist']){
 const html=await (await call(path)).text()
 assert.doesNotMatch(html,/class="kicker"|&nbsp; \/ &nbsp;/)
 assert.ok(html.includes(path==='/'?'/home.js':'/client.js'))
}
assert.ok(style.includes('prefers-reduced-motion:reduce')&&style.includes('@view-transition'))
assert.ok(script.includes("matchMedia('(prefers-reduced-motion: reduce)')"))
assert.doesNotMatch(script+style,/threadLine|roomTree|Follow the Dot/i)
assert.ok(home.includes('Matriculation · 94%')&&home.includes('FSc Pre-Engineering · 91%'))
assert.equal(catalog.match(/class="gesture /g).length,11)
for(const p of publishedProjects){
 assert.ok(catalog.includes('class="gesture g-'+p.slug+'"'))
 const page=await (await call('/projects/'+p.slug)).text()
 assert.ok(page.includes('id="context" data-project="'+p.slug+'"'))
}

migrated.faq.push({title:'Which editor do you like?',body:'My editor is VS Code.'})
migrated.projects.find(p=>p.slug==='gaming').archived=true
assert.equal((await call('/api/draft',{state:migrated,revision:4},true)).status,200)
assert.notEqual((await query('Which editor do you like?')).text,'My editor is VS Code.')
assert.equal((await call('/api/publish',{state:migrated,revision:5},true)).status,200)
assert.equal((await query('Which editor do you like?')).text,'My editor is VS Code.')
assert.ok(!profile(await (await call('/')).text()).projects.some(p=>p.slug==='gaming'))
assert.ok(!(await query('How does it work?',{ids:['gaming']})).text.includes('Snake'))
console.log('Passed '+questions.length+' profile prompts, context, source links, FAQ, privacy and all 11 covers')


const revised=structuredClone(migrated)
revised.projects.find(p=>p.slug==='vault-heist').archived=true
revised.skills+=', Rust, A < B'
revised.projects.push({title:'New tool',slug:'new-tool',stack:'Python, Rust',body:'Another tool.',summary:'Example',featured:true})
assert.equal((await call('/api/publish',{state:revised,revision:6},true)).status,200)
const newPage=await (await call('/')).text()
assert.ok(newPage.includes('data-skill="Rust"')&&newPage.includes('A &lt; B'))
assert.ok(!newPage.includes('data-skill="Data structures and algorithms"'))
assert.ok(!newPage.includes('/projects/vault-heist')&&newPage.includes('/projects/new-tool'))
assert.deepEqual(profile(newPage).projects.filter(p=>p.category==='python').map(p=>p.slug),['library','todo','expenses','new-tool'])
const updated=await (await call('/projects')).text()
assert.ok(!updated.includes('href="/projects/vault-heist"')&&updated.includes('class="gesture g-new-tool"'))
console.log('Single portfolio, bookmarks, project gallery and publishing updates passed')
