// Each entry maps a repository to its captured screens, with the cover first.
const captures={
 "vault-heist":{
  repo:"Vault_Heist_Game-using-Trees-",
  note:"I ran the original C++ drawing code and artwork with a headless graphics adapter. Native SFML rendering may differ slightly.",
  shots:[
   ["vault-heist-play.webp","Guard Patrol","Four correct moves in preorder. The next room is 69."],
   ["vault-heist-menu.webp","Main menu","The opening menu offers a campaign, daily puzzles and a free-play sandbox."],
   ["vault-heist-map.webp","Campaign map","The first of 20 levels is open. Each act introduces a different tree structure."],
   ["vault-heist-sandbox.webp","Sandbox","A randomly generated binary search tree with 12 nodes."],
  ]
 },
 "battleship":{
  repo:"Battleship-Simulator-Game",
  note:"I used a Linux adapter for the Windows console. The board, turns and scores come from the original game.",
  shots:[
   ["battleship-scores.webp","First turn","Both players have five points. The computer hit the ship at row 8, column 0."],
   ["battleship-menu.webp","Main menu","Start a game, read the instructions or check the leaderboard."],
   ["battleship-ships.webp","Ship placement","Five ships are in position on the 10 × 10 board."],
  ]
 },
 "urbanease":{
  repo:"UrbanEase-Analytics-System",
  note:"I generated 100 stores for this run. All sales and profits are simulated.",
  shots:[
   ["urbanease-profit.webp","Profit comparison","Store 5 has the highest profit of the five shown, at PKR 25,957,452."],
   ["urbanease-clusters.webp","Store clusters","The first two geographic clusters contain 13 and 21 stores."],
   ["urbanease-forecast.webp","Forecast","The forecast for Store 1 starts at PKR 672,347 for month 25."],
   ["urbanease-sales.webp","Sales report","The report plots 24 months of sales for one store and compares profits across five stores."],
  ]
 },
 "library":{
  repo:"Library-Management-System",
  note:"I used a sample book and a test member to check the loan records.",
  shots:[
   ["library-menu.webp","Main menu","The catalog menu includes checkout, returns and active loans."],
   ["library-book.webp","Book details","After one checkout, two of the three copies of Grokking Algorithms are available."],
   ["library-loans.webp","Loan record","Member 42 has borrowed book 101."],
  ]
 },
 "todo":{
  repo:"python-project-1",
  note:"I added three test tasks, listed them and removed the first one.",
  shots:[
   ["todo-list.webp","Task list","Option 2 lists all three tasks in the order they were added."],
   ["todo-menu.webp","Main menu","The opening menu lets you add, display or remove tasks."],
  ]
 },
 "expenses":{
  repo:"python-project-2",
  note:"I entered three sample expenses and typed quit to see the total.",
  shots:[
   ["expenses-total.webp","Summary","The running total reaches $45.25 after three entries."],
   ["expenses-menu.webp","First entry","The tracker asks for an amount or the word quit."],
  ]
 },
}

// An uploaded cover or a different repository takes precedence over the built-in gallery.
function projectRun(p){
 if(p.image||!Object.hasOwn(captures,p.slug))return null
 const run=captures[p.slug]
 return p.url===gh+'/'+run.repo?run:null
}
function projectAlt(p){
 const run=projectRun(p)
 return run?p.title+' — '+run.shots[0][2]:p.image?p.title+' project image':'Illustration for '+p.title
}
function renderRun(p){
 const {shots,note}=projectRun(p)
 const [first,,caption]=shots[0]
 const links=shots.map(([file,label,description],i)=>
  `<a href="/art/${esc(file)}" data-caption="${esc(description)}" ${i===0?'aria-current="true"':''}>${esc(label)}</a>`
 ).join('')
 return `<figure id="screens" aria-label="${esc(p.title)} screens">
  <div class="screenList" aria-label="Choose a screen" role="group">${links}</div>
  <a class="screenFrame" href="/art/${esc(first)}" target="_blank" rel="noopener" title="Open full size">
   <img class="cover" fetchpriority="high" decoding="async" src="/art/${esc(first)}" alt="${esc(caption)}">
  </a>
  <figcaption>
   <div class="screenCaption"><span aria-live="polite">${esc(caption)}</span><a class="fullSize" href="/art/${esc(first)}" target="_blank" rel="noopener">Full size</a></div>
   <small>${esc(note)}</small>
  </figcaption>
 </figure>`
}
