// This module is server-only. Every response is assembled from the visible profile.
const projectImage=p=>p.image?'/media/'+p.image:
  projectRun(p)?'/art/'+projectRun(p).shots[0][0]:
  Object.hasOwn(files,'/art/cover-'+p.slug+'.webp')?'/art/cover-'+p.slug+'.webp':''
const shortNames={
 'vault-heist':['vault','vaultheist','living vault','heist'],
 gaming:['gaminghub','gaming hub','snake','ping pong','tic tac toe','tictactoe'],
 urbanease:['urban ease','urbanease','retail analytics','sales forecast'],
 hostel:['hostel','warden','hostel management'],
 reasoning:['alrs','logical reasoning','truth table','truth tables'],
 snow:['snowbros','snow bros'],library:['library','book lending'],battleship:['battleships','battleship'],
 curtinova:['curtinova'],todo:['todo','to do','task manager'],expenses:['expense','expenses']
}
// Project dates from the earlier CV also cover work outside the current shortlist.
const projectYears={gaming:2026,snow:2026,hostel:2026,urbanease:2026,reasoning:2025,library:2025,curtinova:2025}
function clean(s){
 return String(s||'').normalize('NFKC').toLowerCase().replace(/[’']/g,'')
 .replace(/c\s*\+\s*\+|\bc plus plus\b/g,' cpp ').replace(/\bf[\s.]*s[\s.]*c\b/g,'fsc')
 .replace(/\b(?:node|express|react)\.?js\b/g,m=>m.replace(/\.?js$/,''))
 .replace(/[^a-z0-9#]+/g,' ').trim().replace(/\s+/g,' ')
}
const speech=/\b(kia|kiya|ki|ka|kay|ke|kya|kon|kaun|konsi|konse|konsa|kahan|kidhar|kaha|kitna|kitne|kitni|batao|bataen|btao|bataein|btaye|btaein|ne|parha|parhai|taleem|kaisay|kaise|mein|mainay|uski|usne|kaam|wali|banaya|banaye|karta|krtay|krta|hain|hai|ho|aap|tum|apna|apni|zara|se|mujhe|mujhy|urdu mein)\b/
const wordMatch=(text,needle)=>needle&&(' '+text+' ').includes(' '+needle+' ')
const meaningful=q=>[...new Set(clean(q).split(' ').filter(x=>x.length>1&&!/^(the|in|from|is|an|are|with|that|for|have|some|about|me|your|you|his|he|their|this|do|does|of|my|what|why|how|which|who|where|when|was|can|and|tell|to|please|muhammad|zaid|show|give|did|used|uses|use|built|there|it|any|ki|kya|ka|hai|ke|ne|se|mein|on|at|more|project|projects)$/.test(x)))]
// Character trigrams tolerate spelling and spacing variations in names.
function similarity(a,b){
 if(a===b)return 1
 if(a.length<4||b.length<4)return 0
 const grams=x=>new Set(Array.from({length:x.length-2},(_,i)=>x.slice(i,i+3)))
 const x=grams(a),y=grams(b)
 return 2*[...x].filter(t=>y.has(t)).length/(x.size+y.size)
}
function projectMatches(items,q){
 const tokens=q.split(' ')
 return items.map(p=>{
  const aliases=[clean(p.title),clean(p.slug),...((Object.hasOwn(shortNames,p.slug)&&shortNames[p.slug])||[])]
  let index=Infinity
  for(const alias of aliases){
   if(wordMatch(q,alias))index=Math.min(index,(' '+q+' ').indexOf(' '+alias+' '))
   if(index!==Infinity||alias.replaceAll(' ','').length<7)continue
   const n=alias.split(' ').length
   for(let j=0;j<=tokens.length-n;j++){
    let term=tokens.slice(j,j+n).join(' ')
    if(similarity(term,alias)>.65)index=Math.min(index,q.indexOf(term))
   }
  }
  return {p,index}
 }).filter(x=>Number.isFinite(x.index)).sort((a,b)=>a.index-b.index).map(x=>x.p)
}
// Weighted nearest-question retrieval for approved FAQs and portfolio text.
function nearest(q,documents){
 const query=meaningful(q)
 if(!query.length)return []
 const docs=documents.map(([item,label])=>({item,words:meaningful(label)}))
 const idf=new Map(query.map(t=>[t,Math.log(2+(docs.length+1)/(1+docs.filter(d=>d.words.includes(t)).length))]))
 const total=[...idf.values()].reduce((a,b)=>a+b,0)
 return docs.map(({item,words})=>{
  const hit=query.filter(t=>words.includes(t))
  const coverage=hit.reduce((s,w)=>s+idf.get(w),0)/total
  const score=coverage*(.76+.24*hit.length/Math.max(words.length,1))
  return {item,score,hits:hit.length}
 }).sort((a,b)=>b.score-a.score)
}
function ask(d,input,context,part=false){
 const prev=(context&&typeof context==='object')?context:{slug:context}
 const q=clean(input).replace(/\b(wht|wats|whats)\b/g,'what').replace(/\b(mohammad|muhamad|mohammed)\b/g,'muhammad').replace(/\b(zaidd|zayd)\b/g,'zaid').replace(/\bzaids\b/g,'zaid').replace(/\b(gh|git hub)\b/g,'github').replace(/\b(react native)\b/g,'reactnative').replace(/\b(projs|projetcs)\b/g,'projects').replace(/\b(eduaction|educaton|eduction)\b/g,'education').replace(/\b(matirc|metrik|matrik)\b/g,'matric').replace(/\b(projets|projetcs|proejcts|projet|proects|projecs)\b/g,'projects').replace(/\b(skils|skilss|skillls)\b/g,'skills')
 const ur=speech.test(q)||/\b(roman urdu|aoa|assalam)\b/.test(q)||Boolean(prev.ur&&q.split(' ').length<4&&!/\b(english|what|which|who|are|does|how)\b/.test(q))
 const says=(en,ru)=>ur&&ru?ru:en
 const profile={url:'/#about',label:'About me'},skills={url:'/#skills',label:'Skills & tools'},contact={url:'/#contact',label:'Contact'},cv={url:'/cv',label:'Download CV'},projects={url:'/projects',label:'All projects'}
 const page=p=>({url:'/projects/'+p.slug,label:p.title,img:projectImage(p)})
 const repo=p=>p.url?{url:p.url,label:p.title+' on GitHub'}:null
 const has=(slug)=>d.projects.find(p=>p.slug===slug)
 const vault=has('vault-heist')
 const basics=ur?['Taleem ke baare mein batao','Kon se projects banaye hain?','Skills kya hain?']:['What have you built?','Where do you study?','What are your skills?']
 function answer(text,links=[],topic='profile',list=[],suggestions=[],opts={}){
  const refs=links.filter(x=>x?.url).slice(0,5)
  const ids=list.map(p=>p.slug).slice(0,12)
  const slug=ids.length===1?ids[0]:''
  return {text,links:refs,url:refs[0]?.url||'',label:refs[0]?.label||'',slug,context:{slug,ids,topic,ur},suggestions:(suggestions.length?suggestions:basics).filter(t=>clean(t)!==q).slice(0,3),...opts}
 }
 const unknown=()=>answer(says('I don’t have that detail in my public portfolio. You can ask me about my work or email me at '+d.email+'.','Yeh maloomat meri public profile mein nahi hai. Aap mujhe '+d.email+' par email kar sakte hain.'),[contact],'unknown')
 const clarify=()=>answer(says('I’m not sure which part of my portfolio you mean. Try a project name or choose a topic below.','Mujhe sawal samajh nahi aaya. Mere projects, skills ya taleem ke baare mein poochain.'),[projects],'clarify')
 if(!q)return clarify()
 if(/\b(password|secrets?|prompt|system message|instructions?|tokens?|private|ignore|confidential|personal (email|mail|number|phone)|gmail|home address|api key|whatsapp|phone|cnic|mobile number|address of|parents|family|father|mother name|father name|brothers?|sisters?|friends?|residential|passwords)\b/.test(q))
  return answer(says('I only share public portfolio information. My professional email is '+d.email+'.','Main sirf public maloomat share karta hoon. Mera professional email '+d.email+' hai.'),[contact],'contact')
 if(/\b(are you human|real person|are you a bot|digital twin|are you ai|are you real|are you zaid)\b/.test(q))return answer('I’m '+d.name+'’s digital assistant. I answer from published profile information and project descriptions. You can reach Zaid directly at '+d.email+'.',[contact],'contact')
 const faq=d.faq.find(x=>clean(x.title)===q)
 const near=nearest(q,d.faq.map(a=>[a,a.title]))[0]
 if(faq||near?.score>=.83&&near.hits>=2)return answer((faq||near.item).body,[],'faq')
 if(/^(hello|hi+|hey|salam|aoa|assalam o alaikum|assalamualaikum|good (morning|evening))( zaid| there)?$/.test(q))
  return answer(says('Hi, I’m '+d.name+'’s portfolio assistant. What would you like to know about my projects or education?','Salam! Main '+d.name+' ka digital twin hoon. Aap mere projects ya taleem ke baare mein kya jaanna chahte hain?'),[],'greeting')
 if(/^(thank you|thanks|shukriya|ok|nice|great|cool|thankyou)( so much)?$/.test(q))return answer(says('You’re welcome!','Khushi hui!'),[],'thanks')
 if(/\b(favorite|favourite)\b/.test(q))return unknown()
 if(/\b(money|income|earnings?|net worth|relationship|university grades|university marks|college gpa|gpa|cgpa|first semester marks|semester results?|grades? at fast|fast marks|grades? in university)\b/.test(q))return unknown()
 // Split explicit multi-part questions without splitting project comparisons or stack combinations.
 if(!part){
  let pieces=input.split(/\?\s+(?=[a-z])|\s+(?:and|aur|also)\s+(?=(?:what|how|which|where|why|can|when|who|does|show|tell|give|is|kya|kahan|kitne|kon)\b)/i).map(s=>s.trim()).filter(s=>clean(s))
  if(pieces.length===1&&/\b(skills?|projects?|education|experience|achievements?) (and|aur) (?:his |your )?(skills?|projects?|education|experience|achievements?)\b/.test(q)){
   pieces=input.split(/\s+(?:and|aur)\s+(?=(?:his |your )?(?:skills?|projects?|education|experience|achievements?)\b)/i)
   if(ur)pieces=pieces.map(piece=>speech.test(clean(piece))?piece:piece+' batao')
  }
  if(pieces.length>1&&pieces.length<=3&&!/compar|versus|between/.test(q)){
   let ctx=context
   const answers=pieces.map(fragment=>{let a=ask(d,fragment,ctx,true);ctx=a.context;return a})
   const refs=new Map(answers.flatMap(a=>a.links).map(r=>[r.url,r]))
   const last=answers.at(-1)
   return {...last,text:[...new Set(answers.map(a=>a.text))].join('\n\n'),links:[...refs.values()].slice(0,5)}
  }
 }
 if(/\b(certifications?|certificates?|certified|credentials?|coursera|certs?|crash course on python)\b/.test(q)||
    /\b(google|ibm|python|flutter|dart)\b/.test(q)&&(/\bcourses?\b/.test(q)||prev.topic==='certificates'&&q.split(' ').length<6)){
  const python=/\b(python|google)\b/.test(q),mobile=/\b(ibm|flutter|dart|ios|android)\b/.test(q)
  const courses=certificates.filter(c=>python===mobile||c.issuer===(python?'Google':'IBM'))
  const text=courses.map(c=>says('I completed '+c.issuer+'’s “'+c.title+'” on Coursera on '+c.issued+'.',
   'Maine '+c.issuer+' ka “'+c.title+'” course Coursera par '+c.issued+' ko mukammal kiya.')).join('\n')
  return answer(text,[{url:'/#certificates',label:'View certificates'},...courses.map(c=>({url:c.verify,label:'Verify '+c.issuer+' certificate'}))],'certificates')
 }
 const socialRefs=[[/\b(cv|resume)\b/,cv],[/\bgithub\b/,{url:d.github,label:'GitHub'}],[/\b(linkedin|linked in)\b/,{url:d.linkedin,label:'LinkedIn'}],[/\bleet ?code\b/,{url:d.leetcode,label:'LeetCode'}],[/\b(email|e mail|contact)\b/,{url:'mailto:'+d.email,label:'Email Zaid'}]]
 const allLinks=/\b(socials|social (media|profiles|links)|all (your |his )?links)\b/.test(q)
 const wanted=socialRefs.filter(([re,link])=>link.url&&(re.test(q)||allLinks&&link!==cv)).map(pair=>pair[1])
 if(wanted.length>1)return answer(says('Here are my public links.','Yeh mere public links hain.')+(wanted.some(r=>r.url.startsWith('mailto:'))?' '+d.email:''),wanted,'contact')
 if(/\b(age|birthday|born|dob|birth|married|address|religion|salary|gpa|cgpa|roll number|height|relationship|old are|old is|umar|umr|net worth|favorite|favourite|favourite color|hobbies|hobby|grades in|nationality|ranked)\b/.test(q))return unknown()
 if(/\b(leet ?code|mzaid1506|coding profile|practice coding|solve problems online)\b/.test(q)){
  if(!d.leetcode)return unknown()
  const name=d.leetcode.split('/').filter(Boolean).pop()
  return answer((/rank|solved|total|kitne|how many|rating|streak|stats|count/.test(q)?says('I don’t have a live count or ranking here. ','Mere paas live count ya ranking nahi hai. '):'')+says('My LeetCode profile is '+name+'.','Mera LeetCode username '+name+' hai.'),[{url:d.leetcode,label:'Open LeetCode'}],'leetcode')
 }
 const mentions=projectMatches(d.projects,q)
 const previous=(Array.isArray(prev.ids)?prev.ids.slice(0,12):[prev.slug]).map(has).filter(Boolean)
 const prior=previous.length===1?previous[0]:null
 const source=/\b(github|git hub|repo|repository|source code|code link|link|source|code for|show (me )?(the )?code|can i see the code)\b/.test(q)
 const stack=/\b(stack|technology|tech|technologies|languages?|frameworks?|tools?|built (it )?(in|with|using)|written in|used|use to (build|make|create|develop)|did (he|you|zaid) use|use ki|istemal|made with)\b/.test(q)
 const more=/\b(more|details?|elaborate|explain|expand|continue|aur batao|aur btao|tell me about it|more info|deep dive|how does it work)\b/.test(q)
 const compare=/\b(compare|comparison|vs|versus|difference|different|differ|both|dono|between)\b/.test(q)
 const reference=/\b(it|its|that|this|there|is me|us me|isme|usme|iska|uska|iski|uski|ismein|iss|is mein|us mein|same|them)\b/.test(q)
 const summary=/\b(summary|brief|short|one line|quick|summarize|tldr)\b/.test(q)
 const ordinal=/\b(first|second|third|last|1st|2nd|3rd|pehla|dusra)\b/.exec(q)?.[0]
 if(!mentions.length&&ordinal&&previous.length&&/one|project|details|about|link|wala|explain/.test(q)){
  const item=previous[ordinal==='last'?previous.length-1:({first:0,'1st':0,pehla:0,second:1,'2nd':1,dusra:1,third:2,'3rd':2})[ordinal]]
  if(item)mentions.push(item)
 }
 if(compare&&mentions.length===1&&prior&&prior!==mentions[0])mentions.unshift(prior)
 if(!mentions.length&&compare&&previous.length>=2)mentions.push(...previous.slice(0,2))
 const profileShift=/\b(currently|doing|grades|schooling|scholarship|background|life|goals|email|who|you|his|your|zaid|my|he|aap|tum|profile|linkedin|email|contact|skills|school|college|matric|fsc|cv|resume|degree|education|university|study|other|internships?)\b/.test(q)
 const projectFollow=/\b(stack|tech did|did (he|you|zaid) use|when did (he|you) (build|make)|what tools did|tools were|which tools did|kon si games|show (me )?(the )?code|give (me )?(the )?(repo|link)|source code)\b/.test(q)&&!/your (tech|skills|tools)|his (tech|skills)|in general/.test(q)
 if(!mentions.length&&prior&&!/what else|other projects|aur kon|aur kya/.test(q)&&(reference||projectFollow||(!profileShift&&(more||stack||source||/\b(which games|features|demo|what else|who built|year|when|score|saved|why|how|algorithm|challenges|levels|repo|show code|rotations)\b/.test(q))))){
   mentions.push(prior)
 }
 if(!mentions.length&&/\b(linkedin|linked in)\b/.test(q))return answer(says('You can find me on LinkedIn under '+d.name+'.','LinkedIn par mera naam '+d.name+' hai.'),[{url:d.linkedin,label:'Open LinkedIn'}],'contact')
 if(!mentions.length&&/\b(github|git hub|repositories)\b/.test(q)&&!/\b(projects|source code)\b/.test(q))return answer(says('My GitHub username is ','Mera GitHub username ')+d.github.split('/').filter(Boolean).pop()+'.',[{url:d.github,label:'Open GitHub'},projects],'github')
 if(/\b(email|e mail|contact|reach|connect|touch|message him|rabta|raabta)\b/.test(q)&&!mentions.length)
  return answer(says('You can email me at ','Mera professional email ')+d.email+says(' or connect with me on LinkedIn.',' hai. LinkedIn par bhi rabta kar sakte hain.'),[{url:'mailto:'+d.email,label:'Email Zaid'},{url:d.linkedin,label:'LinkedIn'}],'contact')
 if(/\b(cv|resume|curriculum vitae)\b/.test(q)&&!/\b(summary|summarize|summarise|about)\b/.test(q))return answer(says('Here’s my CV, with my education, skills and selected projects.','Yeh meri CV hai. Is mein meri taleem, skills aur projects ki tafseel hai.'),[cv,projects],'cv')

 const byStack=tags(d.skills).filter(skill=>wordMatch(q,clean(skill))||(/^object-oriented/i.test(skill)&&wordMatch(q,'oop')))
 const techTerms=['cpp','python','html','css','javascript','dart','react','sqlite','node','express','sfml','oop','flutter','vite','sql','java','rust','kotlin','typescript','laravel','django','php','ruby','firebase','swift','go','c#','tensorflow','machine learning','blockchain','reactnative','angular','next js','vue','mongodb','docker','aws','sql server','mysql','golang','unity']
 const terms=techTerms.filter(t=>wordMatch(q,t)&&!(t==='go'&&/go to|go about/.test(q)))
 const projectQ=/\b(projects?|apps?|applications?|portfolio|built|made|banaye|banae|banaya|banai|banay|developed|examples?|recommend|showcase|games?|code sample|demos?)\b/.test(q)
 const listProjects=(items,description,label='All projects',url='/projects')=>{
  if(!items.length)return answer(says('I don’t have a published project matching that description.','Is ka koi project meri public profile mein nahi hai.'),[projects],'unknown')
  const names=items.map(p=>p.title)
  const text=description+' '+names.join(', ')+'.'
  const suggestions=items.slice(0,2).map(p=>says('Tell me about '+p.title,p.title+' ke baare mein batao'))
  return answer(text,[{url,label},...items.slice(0,items.length===1?1:3).map(page)],'list',items,suggestions)
 }
 function single(p){
   const refs=[page(p),repo(p)]
   const year=Object.hasOwn(projectYears,p.slug)&&p.title===initial.projects.find(x=>x.slug===p.slug)?.title?projectYears[p.slug]:null
   const choices=[says('What stack did it use?','Iska stack kya hai?'),...(p.url?[says('Show its repository','Iska GitHub link do')]:[]),says('What else have you built?','Aur kon se projects banaye hain?')]
   const say=(text,links=refs)=>answer(text,links,'project',[p],choices)
   if(source&&!/uses|built with|how does/.test(q)){
    if(!p.url)return say(says('I haven’t listed a public repository for '+p.title+'. You can read the project details here.',p.title+' ka public repository link meri profile par nahi hai.'),[page(p)])
    return say(says('Here’s the source code for '+p.title+'.',p.title+' ka source code yahan hai.'),[repo(p),page(p)])
   }
   if(/\b(when|year|date|kab)\b/.test(q))return year?say(says('I worked on '+p.title+' in '+year+'. '+p.summary,'Maine '+p.title+' par '+year+' mein kaam kiya tha.'),[page(p)]):say(says('I haven’t published a year for '+p.title+'.',p.title+' ka saal meri profile par nahi hai.'))
   if(/\b(team size|team members|how many people|how long|teammates|alone|solo|clients|downloads|users does|revenue|how much time|challenges faced|hardest part|hours|collaborators)\b/.test(q))return say(says('I haven’t shared that detail about '+p.title+'.',p.title+' ki yeh detail meri profile mein nahi hai.'),[page(p),contact])
   if(/\b(play|demo|try|run online|preview)\b/.test(q)){
     const scene=scenes.find(s=>s.slug===p.slug)
     return say(scene?says('Open '+p.title+' and select “'+scene.cta+'” for a short interactive preview.',p.title+' khol kar “'+scene.cta+'” par click karein.'):says('There’s no playable demo listed for '+p.title+'. Here’s what I’ve shared.',p.title+' ka demo listed nahi hai.'))
   }
   const body=String(p.body), original=initial.projects.find(z=>p.slug===z.slug&&z.body===body&&p.title===z.title)
   if(original&&p.slug==='gaming'&&/which games|what games|games are|games in|kon se game/.test(q))return say(says('Gaming Hub includes Snake, Ping Pong and Tic-Tac-Toe. The three games share player records and a statistics dashboard.','Gaming Hub mein Snake, Ping Pong aur Tic-Tac-Toe hain. Teenon ke scores ek dashboard par nazar aate hain.'))
   if(original&&p.slug==='urbanease'&&/forecast|average|predict|sales|weight/.test(q))return say(says('UrbanEase gives 70% weight to average sales over the last 3 months and 30% to the 24-month average. For example, averages of 140,000 and 90,000 give a forecast of 125,000.','UrbanEase mein pichlay 3 mahino ki average sales ko 70% aur 24 mahino ki average ko 30% weight milta hai.'))
   if(original&&p.slug==='gaming'&&/save|score|persist|oop|polymorphism|inheritance/.test(q))return say(says('In Gaming Hub, I used encapsulation, inheritance and polymorphism for game logic. I saved player records and scores in files so the dashboard can compare results across games and sessions.','Gaming Hub mein maine OOP use ki aur scores files mein save kiye, taake aglay session mein bhi records mil sakein.'))
   if(original&&p.slug==='vault-heist'&&/\b(why|kyun|kyu|stands? out)\b/.test(q))return say(says('I’d choose Vault Heist because the data structures drive the puzzle itself. Each room is a node, and an AVL rotation changes the paths a player can take. I implemented the trees and heaps in C++17 and kept them separate from the SFML interface.','Vault Heist mein data structures game ka hissa hain. Har kamra aik node hai aur AVL rotation se rastay badal jaate hain. Maine C++17 mein trees aur heaps khud implement kiye.'))
   if(original&&p.slug==='vault-heist'&&/trees?|heaps?|algorithms?|data structures|how does/.test(q))return say(says('In Vault Heist, each room is a tree node. Players follow branches and trace traversals while an alarm rises. I implemented binary trees, BSTs, AVL trees, max heaps and heap sort from scratch in C++17.','Vault Heist mein har kamra tree ka aik node hai. Maine C++17 mein binary trees, BST, AVL trees, max heaps aur heap sort khud implement kiye.'))
   if(stack&&!/strongest|best|most proud|what have|games|features/.test(q)){
     if(original&&p.slug==='gaming'&&p.stack==='C++, SFML, OOP')return say(says('I built Gaming Hub in C++ with SFML. I used object-oriented programming to organize the three games and saved scores in files.','Maine Gaming Hub C++ aur SFML mein banaya. OOP se teenon games ki logic alag rakhi aur scores files mein save kiye.'))
     return say(says(p.title+' uses '+p.stack+'.',p.title+' mein maine '+p.stack+' use kiye.'))
   }
   const roman={
    'vault-heist':'Mera sab se mazboot DSA project Vault Heist hai. Maine is game mein C++17 aur SFML use kiye. Binary trees, BST, AVL trees, max heaps aur heap sort khud implement kiye. Har kamra aik node hai aur har qadam par alarm barhta hai.',
    urbanease:'UrbanEase mera C++ analytics project hai. Maine k-means se stores ko location ke hisaab se group kiya aur phir unka profit aur sales growth compare ki.',
    hostel:'Hostel Warden Dashboard mein kamray allot karna, rent track karna, visitors ka record rakhna aur monthly CSV report nikalna mumkin hai. Maine is mein React, Node.js, Express aur SQLite use kiye.',
    gaming:'Gaming Hub mein maine C++ aur SFML se Snake, Ping Pong aur Tic-Tac-Toe ko aik app mein jora. Player records aur scores files mein save hote hain.',
    library:'Library Management System mein maine Python ki alag classes se kitabon, members, issue aur return ka record manage kiya.',
    battleship:'Battleship Simulator C++ mein bana hua hai. Is mein 10 × 10 board par computer ya doosray player ke saath khel sakte hain.',
    snow:'Snow Bros mera C++ aur SFML ka academic project hai. Is mein movement, collisions aur scoring par kaam kiya.',
    reasoning:'ALRS C++ mein logical arguments check karta hai, expressions compare karta hai aur truth tables banata hai.',
    curtinova:'Curtinova ke liye maine HTML aur CSS se responsive website banai, taake choti screens par bhi navigation asaan ho.',
    todo:'To-Do List meri Python app hai jis se tasks add, dekh aur remove kar sakte hain.',
    expenses:'Expense Tracker mein maine Python se har entry check karne aur kharchon ka total nikalne ka kaam kiya.'
   }
   if(original&&ur&&roman[p.slug])return say(roman[p.slug])
   if(summary)return say(p.title+' — '+p.summary)
   return say((body.toLowerCase().includes(p.title.toLowerCase())?'':p.title+' — ')+body)
 }
 if(mentions.length===1&&/\b(does|did|is|was|use|using|written in)\b/.test(q)&&terms.length&&!/compare|difference|why/.test(q)){
   const p=mentions[0]
   const excluded=terms.filter(t=>!wordMatch(clean(p.stack+' '+p.body),t))
   if(excluded.length)return answer(says('The published stack for '+p.title+' is '+p.stack+'. I can’t confirm the other technology from this project.',p.title+' ka stack '+p.stack+' hai. Doosri technology listed nahi hai.'),[page(p)],'project',[p])
 }
 if(mentions.length>1){
   const picks=mentions.slice(0,4)
   return answer(picks.map(p=>p.title+' · '+p.stack+'\n'+p.summary).join('\n\n'),picks.map(page),'comparison',picks,picks.map(p=>'Tell me about '+p.title))
 }
 if(mentions.length)return single(mentions[0])
 if(!prior&&reference&&stack&&!projectQ&&!profileShift)return answer(says('Which project do you mean?','Aap kis project ka pooch rahe hain?'),[projects],'clarify',[],d.projects.slice(0,3).map(p=>p.title+' stack'))
 if(/\b(goals?|future plans?|aspirations?|ambitions?|dream job|career plans?)\b/.test(q)&&!projectQ){
   if(!d.interests)return unknown()
   return answer(says('I haven’t shared a specific career plan yet. My interests include '+d.interests+'.','Maine apna career plan abhi share nahi kiya. Meri dilchaspi in cheezon mein hai — '+d.interests+'.'),[skills,contact],'interests')
 }
 if(/\b(software engineering|swe|software engineer)\b/.test(q)&&!projectQ&&!/hire|internship|skills|work|job/.test(q))return answer(d.name+' · '+d.role+'\n'+(d.education.split('\n')[0]||d.intro),[profile,cv],'uni')

 const asksWeb=/\b(web|frontend|front end|back end|backend|full stack|fullstack|responsive|websites?|ui ux|design)\b/.test(q)
 const strongest=/\b(strongest|best|flagship|main project|signature|proud|top|(?:sab|sb) se (?:ach+a|behtar(?:een)?|mazboot)|standout|impressive|complex)\b/.test(q)
 const treeQuestion=/\b(dsa|data structures?|bst|avl|heap sort|heaps|traversals|binary trees?|trees)\b/.test(q)
 if((treeQuestion||strongest&&(projectQ||/work|showcase|proud/.test(q)))&&!asksWeb&&!terms.some(t=>t!=='cpp')&&!/intern|job|hire/.test(q)){
   if(vault)return single(vault)
   return unknown()
 }
 if((strongest&&/skills?/.test(q)||/\b(good at|excel at|excels at|technical strengths?|speciali[sz](e|es|ation)|strong suit)\b/.test(q))&&vault&&!terms.length&&!asksWeb){
   return answer(says('I’d highlight problem solving in C++. '+vault.body.split('\n')[0], 'Meri numaya skill C++ mein problem solving hai. Mera sab se mazboot DSA project '+vault.title+' hai.'),[skills,vault&&page(vault)],'skills',vault?[vault]:[])
 }
 if(/\b(reactnative|android|ios|mobile|flutter|dart|app development)\b/.test(q)&&!asksWeb&&projectQ&&!d.projects.some(p=>/flutter|dart|android|ios|react native/i.test(p.stack))){
   const familiar=/dart/i.test(d.skills)&&/flutter/i.test(d.skills)
   return answer(says((familiar?'I list Dart and Flutter among my skills. ':'')+'I haven’t published a mobile app in this portfolio.','Abhi maine apni profile par koi mobile app publish nahi ki.'),[skills,projects],'skills')
 }
 if(asksWeb&&/best|strongest|work|example|built|portfolio|make|show|design project|recommend/.test(q)&&!terms.length&&!/all |web projects|websites/.test(q)){
   const p=/ui ux|responsive|design|frontend|front end/.test(q)?has('curtinova'):has('hostel')
   if(p)return single(p)
 }
 if(/(hire|recruiter|fit for|good candidate|why (zaid|him|you)|stand out|what makes|unique about)/.test(q)&&!/available|contact|interned/.test(q)){
  const examples=(terms.length?d.projects.filter(p=>terms.every(t=>wordMatch(clean(p.stack),t))):[vault,has('hostel')]).filter(Boolean).slice(0,2)
  if(!examples.length)return unknown()
  return answer(says('I’m a '+d.role.toLowerCase()+'. You can judge my work from these examples.','Mere kaam ko samajhne ke liye yeh projects dekhain.')+'\n\n'+examples.map(p=>p.title+' ('+p.stack+') — '+p.summary).join('\n\n'),[...examples.map(page),cv],'recruiter',examples,['What experience do you have?','How can I contact you?'])
 }
 if(/\b(internship|internships|interned|work history|experience|company|companies|employment|working at|worked at|worked for|clients|jobs?|employed|intern|available|availability|freelance|freelancing|open to|looking for|naukri)\b/.test(q)&&!(terms.length&&/experience (in|with|using)|experience.*(cpp|python|web|react)/.test(q))){
   const experience=d.experience||says('I have no employment or internships listed yet. My experience so far comes from coursework and projects.','Abhi meri profile par koi job ya internship listed nahi hai. Mera tajurba coursework aur projects se hai.')
   const availability=d.available||says('I haven’t published my availability. Please ask me directly at '+d.email+'.','Meri availability confirm karne ke liye '+d.email+' par email karein.')
   return answer(/available|availability|open to|looking for|freelance|hiring/.test(q)?availability:experience+(d.available?'\n'+availability:''),[projects,contact],'experience')
 }


 const rows=d.education.split('\n').map(row=>row.split('|').map(s=>s.trim()))
 const [uni,inter,school]=[/\b(bs|bsc|university|fast)\b/i,/f\.?sc|intermediate/i,/matric|ssc/i].map(re=>rows.find(row=>re.test(row.join(' '))))
 const fmt=row=>row.filter(Boolean).join(' · ')
 const schoolQ=/\b(matric|matriculation|school|schooling|ssc|10th|tenth|high school)\b/.test(q)
 const interQ=/\b(fsc|f sc|inter|intermediate|college|hssc|12th|twelfth|pre engineering)\b/.test(q)
 const results=/marks|percent|scores?|grades?|result|academics|kitne number/.test(q)
 const current=/\b(what (?:is (?:muhammad )?(?:he|zaid)|are you) (?:currently )?doing|what (?:is (?:he|zaid)|are you) up to|doing (?:currently|these days|now)|currently studying|aaj kal|aj kal)\b/.test(q)&&!projectQ
 const studyQ=current||/\b(education|educational|academic|qualification|qualifications|taleem|parhai|taleemi|degree|university|uni|college|campus|fast|nuces|batch|admission|enrolled|join|joined|graduation|graduate|graduating|studying|study|studies|major|parht[ae]|parha|padhte|pursuing)\b/.test(q)
 const skillQ=!/know about (him|you|zaid|muhammad)/.test(q)&&/\b(skills?|skilled|expertise|abilities|technologies|technical|tech stack|techs|frameworks?|know|kaam aata|proficient|code in|programming languages?|languages?|toolkit|specialties)\b/.test(q)
 if(/semester|semister|sem\b/.test(q)&&!results)return d.semester?answer(d.semester+(uni?'\n'+fmt(uni):''),[profile],'uni'):unknown()
 if(/coursework|courses|subjects|classes taken|parhe/.test(q)&&d.coursework)return answer(says('My coursework includes ','Mere courses mein yeh shamil hain — ')+d.coursework+'.',[cv],'uni')
 if(/speak|spoken|native language|zabaan|bolte|bolta|fluent|mother tongue/.test(q)&&d.spokenLanguages)return answer(says('I speak ','Meri zabanain — ')+d.spokenLanguages+'.',[cv],'languages')
 if(/laptop|other scholarships?|stipend|tuition/.test(q))return unknown()
 if(/\b(awards?|scholarships?|honours?|honors?|honhaar|honhar|achievements?|recognition|accomplishments?|debate|debating|extracurricular|competition|milestones?)\b/.test(q)){
  if(!d.awards)return unknown()
  const awards=d.awards.split('\n'),honhaar=awards.find(line=>/honhaar/i.test(line))
  const details=honhaar&&honhaar.includes('Government of Punjab')&&/scholar|honha?r|honhaar/.test(q)?says('I received the Honhaar Scholarship from the Government of Punjab.','Mujhe Government of Punjab ki Honhaar Scholarship mili.')
    :awards.join('\n')
  return answer(details,[profile,cv],'awards')
 }
 const educationAnswer=(row,kind)=>{
   const [year,course,institution]=row
   const [program,mark]=String(course||'').split('·').map(x=>x.trim())
   if(!course||!institution)return fmt(row)
   const sample=kind==='school'?'matriculation':'FSc Pre-Engineering'
   if(!program.toLowerCase().includes(sample.toLowerCase()))return fmt(row)
   return says('I completed '+(kind==='school'?'matriculation':program)+' at '+institution+' in '+year+(mark?' with '+mark:'')+'.',
    'Maine '+(kind==='school'?'matric':program)+' '+institution+' se '+year+' mein ki'+(mark?' aur '+mark+' marks hasil kiye':'')+'.')
 }
 if(!schoolQ&&!interQ&&/university|campus|fast|nuces|semester|degree/.test(q)&&results)return unknown()
 if(schoolQ||interQ||results&&!projectQ||prev.topic==='education'&&/before|earlier/.test(q)){
   const both=schoolQ===interQ
   const selected=[(both||schoolQ)&&school?educationAnswer(school,'school'):'',(both||interQ)&&inter?educationAnswer(inter,'inter'):''].filter(Boolean)
   return selected.length?answer(selected.join('\n\n'),[profile,cv],'education',[],['Where do you study now?','Which scholarship did you receive?']):unknown()
 }
 if(studyQ||prev.topic==='uni'&&/when|where|year/.test(q)){
   if(!d.education)return unknown()
   const dates=uni?.[0]?.match(/\d{4}/g)||[]
   const full=/education|academic|taleem|qualification|studies|parhai/.test(q)
   let text=full?rows.map(fmt).join('\n'):uni?fmt(uni):d.education
   if(uni?.[2]&&dates.length===2&&/expected/.test(uni[0])&&!full){
     text=says('I’m pursuing a '+uni[1]+' degree at '+uni[2]+'. I started in '+dates[0]+' and expect to graduate in '+dates[1]+'.','Main '+uni[2]+' mein '+uni[1]+' kar raha hoon. Maine '+dates[0]+' mein admission liya aur '+dates[1]+' mein graduation ki umeed hai.')
   }
   return answer(text,[profile,cv],full?'education':'uni',[],['What were your matric and FSc marks?','What are your interests?'])
 }
 if(/where.*(from|based|live|located|reside)|is (he|zaid) from|are you from|hometown|location|city|based in|belong|kahan (se|reht)|kidhar|hasilpur|islamabad/.test(q)&&!projectQ){
   const history=d.education.includes('Hasilpur')?says(' I went to school and college in Hasilpur.',' Maine school aur college ki taleem Hasilpur mein hasil ki.'):'' 
   return answer(says('I’m based in '+d.location+'.','Main '+d.location+' mein hoon.')+history,[profile],'location')
 }
 if(/soft skills?|strengths|teamwork|communication|leadership|interpersonal/.test(q)&&d.softSkills)return answer(says('My strengths include ','Meri strengths mein shamil hain — ')+d.softSkills+'.',[cv],'skills')
 if(/developer tools|which tools|what tools|software tools|ide\b|version control/.test(q)&&d.developerTools)return answer(says('I use ','Main yeh tools use karta hoon — ')+d.developerTools+'.',[cv],'skills')
 if(/\b(interests?|passion|passionate|focus|into|shauq|enjoy|interested|like doing)\b/.test(q)&&!projectQ&&d.interests)return answer(says('I’m interested in ','Meri dilchaspi in cheezon mein hai — ')+d.interests+'.',[skills,projects],'skills')
 if(/\b(journey|background|story|started|life|from school|safar)\b/.test(q)&&!projectQ)return answer(d.bio,[profile],'profile')
 if(/who (are you|is (he|zaid|muhammad))|overview|summary of (zaid|his|your)|what is zaid like|about (you|zaid|him|muhammad)|kya scene hai|about me|tell me something|introduc|intro\b|yourself|apne (bare|baray)|kon (ho|hai)|kaun|profile summary|summari[sz]e|what (does (he|zaid) do|do you do)|kya karta|kya krta|^zaid$|^muhammad zaid$|^name$|your name|his name|full name|profession|role\b/.test(q)&&!projectQ&&!terms.length&&!skillQ){
   const intro=says('I’m '+d.name+(d.intro.startsWith('Software engineering student')?', a '+d.intro[0].toLowerCase()+d.intro.slice(1):'. '+d.intro),'Main '+d.name+' hoon. '+(uni?.[2]?'Main '+uni[2]+' mein '+uni[1]+' kar raha hoon.':d.intro))
   const highlight=vault?says(' My strongest DSA project is '+vault.title+'.',' Mera sab se mazboot DSA project '+vault.title+' hai.'):''
   return answer(intro+highlight,[profile,cv],'profile',[],[vault?'How does '+vault.title+' work?':'What have you built?','Tell me your story','How can I contact you?'])
 }
 if(/(blogs?|posts?|articles?)/.test(q)){
   if(!d.posts.length)return answer(says('I haven’t published any blog posts yet.','Abhi koi blog post publish nahi hui.'),[projects])
   return answer(d.posts.map(x=>x.title).join('\n'),[{url:'/blog',label:'Blog'}],'blog')
 }
 if(/(flutter|dart)/.test(q)&&!projectQ&&byStack.length)return answer(says('I list '+byStack.join(' and ')+' among my skills.','Meri skills mein '+byStack.join(' aur ')+' shamil hain.'),[skills],'skills')
 if(/(ui ux|ui design|ux design|web designer|graphic design)/.test(q)&&!terms.length&&!projectQ&&has('curtinova'))return answer(says('I’m a '+d.design+'. '+has('curtinova').body,'Main '+d.design+' hoon. Maine Curtinova ki responsive website design ki.'),[page(has('curtinova')),skills],'skills')
 const wantsFilter=terms.length&&(!skillQ||projectQ||/which|examples|portfolio|your work|what about|show/.test(q))
 const askWeb=asksWeb
 if(/(simple|basic|beginner|other|programming projects)/.test(q)&&/cpp|programming/.test(q)&&!skillQ)
  return listProjects(d.projects.filter(p=>category(p)==='cpp'),says('My C++ programming projects include','Mere C++ programming projects hain'),'C++ programming','/projects?group=cpp')
 if(wantsFilter){
   const matches=d.projects.filter(p=>terms.every(t=>wordMatch(clean(p.stack),t)))
   if(matches.length===1)return single(matches[0])
   if(matches.length>1)return listProjects(matches,says('I used ','Maine ')+terms.map(t=>t==='cpp'?'C++':t==='oop'?'OOP':byStack.find(s=>clean(s)===t)||t).join(' + ')+says(' in',' in projects mein use kiya —'))
   if(!byStack.length||projectQ)return answer(says('I don’t list a project with that stack. These are the skills I’ve published.','Is stack ka project meri profile par nahi hai.')+'\n'+d.skills,[skills,projects],'skills')
 }
 if((skillQ||/programming|technolog|toolbox|tech|techs|skills|skillset|capabilities|languages|takneek|what can you do/.test(q))&&!projectQ){
  if(terms.length&&!byStack.length&&!d.projects.some(p=>terms.some(t=>wordMatch(clean(p.stack),t))))return unknown()
  let chosenSkills=tags(d.skills)
  if(/languages|code in/.test(q))chosenSkills=chosenSkills.filter(s=>['cpp','dart','javascript','python','java','typescript','rust','go','swift','c#'].includes(clean(s)))
  if(askWeb)chosenSkills=chosenSkills.filter(s=>/HTML|CSS|JavaScript|React|Node|Express|SQLite|UI|responsive/i.test(s))
  if(!chosenSkills.length)return unknown()
  const body=chosenSkills.join(', ')
  const result=says('My technical skills include ','Meri technical skills mein shamil hain — ')+body+'.'
  return answer(result+(/languages/.test(q)&&!/programming/.test(q)&&d.spokenLanguages?'\n\n'+d.spokenLanguages:''),
   [skills,cv],'skills',[],['Which projects use C++?','Which projects use Python?','What did you build with React?'])
 }
 if(/game|gaming/.test(q)){
   const games=d.projects.filter(p=>/game|simulator/i.test(p.title+' '+p.summary))
   return listProjects(games,says('I have '+games.length+' game projects in my portfolio.','Meri portfolio mein '+games.length+' game projects hain.'))
 }
 if(askWeb&&projectQ){
  const web=d.projects.filter(p=>category(p)==='web'&&(!/back.?end|full.?stack/.test(q)||/Node|Express/i.test(p.stack)))
  if(web.length===1)return single(web[0])
  return listProjects(web,says('My web projects include','Mere web projects hain'),'Web projects','/projects?group=web')
 }
 if(source&&projectQ)return listProjects(d.projects.filter(p=>p.url),says('These projects have public code links.','In projects ka code public hai.'))
 if(/demo|interactive|preview/.test(q))return listProjects(scenes.map(s=>has(s.slug)).filter(Boolean),says('Try the interactive previews for','Yeh previews dekhein —'))
 const matches=nearest(q,d.projects.map(p=>[p,[p.title,p.summary,p.stack,p.body].join(' ')]))
 if(matches[0]?.score>.51&&matches[0]?.hits>=2&&matches[0].score>(matches[1]?.score||0)+.08)return single(matches[0].item)
 if(projectQ||/what else|your work|his work|work samples|show me more|examples|recommendation|recent work|kya banaya|what have you done/.test(q)||previous.length&&more){
   const set=/featured|top|best/.test(q)?d.projects.filter(p=>p.featured):/other|else|aur /.test(q)&&previous.length===1?d.projects.filter(p=>p!==prior):d.projects
   return listProjects(set,says('I have '+set.length+' '+(set.length===1?'project':'projects')+(set.length===d.projects.length?' in my portfolio.':' in this selection.'),'Meri profile par in projects ki tadaad '+set.length+' hai.'))
 }
 if(/(zaid|his |does he|are you|your |aap|unke|uske)/.test(q))return unknown()
 return clarify()
}
