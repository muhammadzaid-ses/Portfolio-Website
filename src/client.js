const $=s=>document.querySelector(s)
function theme(){document.documentElement.dataset.theme=localStorage.theme||'dark';$('#theme svg').style.display=localStorage.theme==='light'?'none':'block';$('#theme svg+svg').style.display=localStorage.theme==='light'?'block':'none';window.repaint?.()}
theme();$('#theme').onclick=()=>{localStorage.theme=localStorage.theme==='light'?'dark':'light';theme()}
function menu(open){
 $('nav').classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',String(open))
}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
$('nav').onclick=()=>menu(false)
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function active(){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===(location.pathname==='/'?'/'+location.hash:'/'+location.pathname.split('/')[1])))}
active();onhashchange=active
