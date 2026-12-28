function vaultDemo(){
 demo.innerHTML=`<h2 id="demoTitle">Vault Heist</h2>
 <p>Find room <strong class="target"></strong> in the binary search tree. Start at the top. Smaller numbers go left, larger ones go right.</p>
 <div class="playfield"><svg viewBox="0 0 360 192" preserveAspectRatio="none" aria-hidden="true"><path d="M180 27 94 96 51 165M94 96l43 69M180 27l86 69 43 69m-43-69-43 69" fill="none" stroke="currentColor" stroke-width="2"/></svg></div>
 <div class="feedback" role="status"></div><div class="controls"><button class="button" id="resetGame">New puzzle</button><button class="button" id="hint">Hint</button></div>`
 const coords=[[180,27],[94,96],[266,96],[51,165],[137,165],[223,165],[309,165]]
 let values,pos,goal,alarm,solved
 const field=$('.playfield'),msg=$('.feedback')
 const buttons=coords.map(([x,y],i)=>{
  const b=document.createElement('button')
  b.style.left=x/3.6+'%';b.style.top=y/1.92+'%';field.append(b)
  b.onclick=()=>visit(i);return b
 })
 function update(){
  buttons.forEach((b,i)=>{b.disabled=solved||(i!==pos*2+1&&i!==pos*2+2);b.classList.toggle('here',i===pos)})
  $('#hint').disabled=solved
 }
 function visit(i){
  const left=goal<values[pos],side=i===pos*2+1
  if(left!==side){
    alarm++
    msg.textContent='Alarm '+alarm+'/3. '+goal+' is '+(left?'smaller':'larger')+' than '+values[pos]+'. Try the '+(left?'left':'right')+' room.'
    if(alarm===3){solved=true;msg.textContent='Alarm triggered. Try a new puzzle.';update();$('#resetGame').focus()}
    return
  }
  pos=i;buttons[pos].classList.add('visited')
  solved=values[pos]===goal
  msg.textContent=solved?'Vault unlocked! You reached room '+goal+' in two moves with '+alarm+' alarms.':'You’re in room '+values[pos]+'. Choose the next branch.'
  update()
  if(solved){$('#resetGame').focus();field.classList.add('won')}else buttons[pos*2+1].focus()
 }
 function start(){
  field.classList.remove('won')
  const random=n=>Math.floor(Math.random()*n)
  values=[3,1,5,0,2,4,6].map(n=>10+n*11+random(10))
  goal=values[3+random(4)];pos=0;alarm=0;solved=false
  $('.target').textContent=goal
  buttons.forEach((b,i)=>{b.textContent=values[i];b.className=i?'':'visited';b.setAttribute('aria-label',(i?i%2?'Left room ':'Right room ':'Start room ')+values[i])})
  msg.textContent='Start at '+values[0]+'. Choose either connected room.';update()
 }
 start();$('#resetGame').onclick=start
 $('#hint').onclick=()=>{msg.textContent=goal+(goal<values[pos]?' < ':' > ')+values[pos]+'. Take the '+(goal<values[pos]?'left':'right')+' branch.'}
}
function forecastDemo(){
 demo.innerHTML=`<h2 id="demoTitle">UrbanEase</h2><p>Change the monthly averages to see how my C++ project forecasts sales. This example uses simulated data in thousands of rupees.</p>
 <div class="forecast"><small>Next month’s forecast</small><output id="total"></output><div class="meter"><i></i><i></i></div></div>
 <label>Last 3 months · 70% <output id="recentValue"></output><input aria-label="Recent sales" id="recent" type="range" min="50" max="200" step="5" value="140"></label>
 <label>Full 24 months · 30% <output id="longValue"></output><input aria-label="Long-term sales" id="longTerm" type="range" min="50" max="200" step="5" value="90"></label>
 <small class="equation"></small>`
 function calc(){
  const a=Number($('#recent').value),b=Number($('#longTerm').value)
  const amount=(7*a+3*b)*100
  $('#total').textContent='PKR '+amount.toLocaleString('en-US')
  $('#recentValue').textContent=a+'k';$('#longValue').textContent=b+'k'
  $('.meter i').style.width=(a*700/amount*100)+'%'
  $('.equation').textContent=a+'k × 0.7 + '+b+'k × 0.3 = '+amount/1000+'k'
 }
 calc();$('#recent').oninput=calc;$('#longTerm').oninput=calc
}
function hostelDemo(){
 demo.innerHTML=`<h2 id="demoTitle">Hostel Warden</h2><p>Try the room assignment workflow with sample data. Choose a room to assign or release a bed.</p>
 <div class="row"><strong id="summary"></strong><label>Floor <select id="floor"><option>1</option><option>2</option><option>3</option></select></label></div><div id="rooms"></div>
 <div id="selectedRoom" role="status"></div><div class="controls"><button id="assign" class="primary">Assign bed</button><button id="release" class="button">Release bed</button></div>`
 const floors=[[2,2,1,0,1,2,1,2],[2,1,1,0,0,2,2,1],[1,2,2,1,0,0,2,1]]
 let f=0,r=2
 function paint(){
 const rooms=floors[f],id=i=>100*(f+1)+i+1,used=rooms.reduce((a,b)=>a+b)
 $('#summary').textContent=used+' / 16 beds occupied'
 $('#rooms').replaceChildren()
 rooms.forEach((occupancy,i)=>{
 const b=document.createElement('button');b.textContent=id(i);b.setAttribute('aria-pressed',String(i===r));b.title=occupancy+' of 2 beds occupied'
 const small=document.createElement('small');small.textContent=occupancy===2?'Full':(2-occupancy)+' free';b.append(small)
 b.onclick=()=>{r=i;paint();$('#rooms').children[r].focus()};$('#rooms').append(b)
 })
 $('#selectedRoom').textContent='Room '+id(r)+' · '+rooms[r]+' of 2 beds occupied'
 $('#assign').disabled=rooms[r]===2;$('#release').disabled=!rooms[r]
 }
 $('#floor').onchange=e=>{f=e.target.selectedIndex;r=0;paint()}
 $('#assign').onclick=()=>{floors[f][r]++;paint()};$('#release').onclick=()=>{floors[f][r]--;paint()};paint()
}
