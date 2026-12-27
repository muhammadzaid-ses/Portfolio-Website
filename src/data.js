const gh='https://github.com/muhammadzaid-ses'
const cvFacts={
 spokenLanguages:'Urdu (native), English (proficient)',
 coursework:'Programming Fundamentals, Object-Oriented Programming, Discrete Mathematics, Web Technologies',
 semester:'Third semester, as of December 2026',
 interests:'Problem solving, mobile app development, web development and user interface design',
 softSkills:'Analytical thinking, problem solving, attention to detail, communication, teamwork, leadership and time management',
 developerTools:'Git, GitHub, Visual Studio Code, npm and Vite'
}
const initial={...cvFacts,
 name:'Muhammad Zaid',role:'Software Engineering Student',design:'UI/UX Designer',location:'Islamabad, Pakistan',email:'i253088@isb.nu.edu.pk',github:gh,leetcode:'https://leetcode.com/u/MZaId1506/',linkedin:'https://www.linkedin.com/in/muhammad-zaid-8396353a8',intro:'Software engineering student at FAST-NUCES. I build games in C++ and design web interfaces.',bio:'I studied in Hasilpur, first at Tameer-e-Nau Public School and then at Punjab College. In 2025 I joined FAST-NUCES Islamabad. I like working on both sides of a screen, from designing the interface a person sees to building the logic underneath it.',
skills:'C++, Data structures and algorithms, Python, JavaScript, Dart, HTML, CSS, React, Node.js, Express.js, Flutter, SQLite, SFML, Git, UI/UX design, Responsive design, Object-oriented programming, Discrete mathematics',
education:'2025 – 2029 (expected) | BS Software Engineering | FAST-NUCES, Islamabad\n2025 | FSc Pre-Engineering · 91% | Punjab College, Hasilpur\n2023 | Matriculation · 94% | Tameer-e-Nau Public School, Hasilpur',
awards:'Honhaar Scholarship · Government of Punjab\nCollege-level debate competition · Participant, 2023',experience:'',available:'',cv:'original',posts:[],faq:[],
projects:[
['vault-heist','Vault Heist','C++, DSA, SFML, Trees, Heaps','A puzzle game where every room is a node and every extra step raises the alarm.','My strongest DSA project is Vault Heist. I built the game in C++17 with SFML, implementing binary trees, binary search trees, AVL trees, max heaps and heap sort from scratch.\n\nThe challenge is to navigate a vault before the alarm goes off. Players trace traversals, choose branches and watch how rotations change the tree. I separated the data structures from the graphics so the logic can run without the interface.','Vault_Heist_Game-using-Trees-'],
['urbanease','UrbanEase Analytics System','C++, Data analysis','A retail analytics tool that groups stores and forecasts sales.','I grouped simulated stores geographically with k-means clustering, then divided each group into three profitability tiers. Reports compare profit and growth. The forecast gives 70% weight to the last three months’ average sales and 30% to the full 24-month average, so recent changes have more influence.','UrbanEase-Analytics-System'],
['hostel','Hostel Warden Dashboard','React, Node.js, Express, SQLite, Vite','A single workspace for room assignments, rent and resident records.','A warden needs to see which rooms are free and which payments are due without switching between registers. I built a local dashboard with floor-by-floor occupancy, visitor check-ins and maintenance history. Resident timelines connect rent payments to individual records. The warden can export a monthly collection report as a CSV. This academic demo uses a single account and a local SQLite database.'],
['gaming','Gaming Hub','C++, SFML, OOP','Three games with shared player profiles and a statistics dashboard.','I brought Snake, Ping Pong and Tic-Tac-Toe into one desktop app. I used encapsulation, inheritance and polymorphism to organize game logic. File storage keeps scores across sessions so players can compare performance across games.'],
['library','Library Management System','Python, OOP','A command-line catalog for managing books, members and loans.','I modeled books, borrowers and loan records as separate classes. The menu supports searches, checkout and returns. Staff can inspect unavailable titles and see who has active loans.','Library-Management-System'],
['reasoning','Automated Logical Reasoning System','C++, Discrete mathematics','A tool for checking logical arguments and equivalence.','I built ALRS to generate truth tables, validate arguments and compare logical expressions. The tables make it possible to inspect the outcomes for each combination of truth values.'],
['curtinova','Curtinova Website','HTML, CSS','A responsive web design project with accessible navigation.','I designed a structured navigation system and mobile-friendly layouts. The focus was on keeping information readable and easy to reach across screen sizes.'],
['snow','Snow Bros Game','C++, SFML','An academic arcade game recreation in C++.','I worked on movement, collision detection, enemy interactions and scoring, coordinating updates in the game loop.'],
['battleship','Battleship Simulator','C++','A turn-based game with local multiplayer and a computer opponent.','Players place ships manually or randomly on a 10 × 10 board. The program tracks hits and sunk ships, saves scores to a file and sorts the leaderboard across games.','Battleship-Simulator-Game'],
['todo','To-Do List','Python','A small terminal-based task manager.','I wrote a menu for adding, listing and removing tasks. Each operation has its own function to keep the program easy to extend.','python-project-1'],
['expenses','Expense Tracker','Python','A command-line tool that keeps a running total.','I validate each entry before adding it to the total. The input loop handles invalid amounts and lets the user quit when finished.','python-project-2']
].map(([slug,title,stack,summary,body,repo],i)=>({slug,title,stack,summary,body,url:repo?gh+'/'+repo:'',featured:i<3,image:''}))}
// Upgrade earlier profiles on read. Respect changes made in the dashboard after the first upgrade.
function upgrade(data){
 if(!data)return data
 data={...cvFacts,...data}
 if(typeof data.leetcode==='string')return data
 const projects=data.projects.map(p=>({...p}))
 const vault=initial.projects[0],existing=projects.find(p=>p.slug===vault.slug||p.url===vault.url)
 if(!existing)projects.unshift(vault)
 if(projects.find(p=>p.slug==='gaming')?.featured&&['urbanease','hostel'].every(id=>projects.find(p=>p.slug===id)?.featured)){
   projects.find(p=>p.slug==='gaming').featured=false
 }
 return {...data,projects,leetcode:initial.leetcode,intro:data.intro==='I study software engineering at FAST-NUCES and build apps that make everyday tasks simpler.'?initial.intro:data.intro}
}
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const tags=s=>s.split(',').map(t=>t.trim()).filter(Boolean)
