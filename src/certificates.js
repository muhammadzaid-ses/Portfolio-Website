// The ID is also the filename of the unmodified Coursera PDF and its preview.
const certificates=[
 {issuer:'Google',title:'Crash Course on Python',date:'2026-07-20',issued:'20 July 2026',id:'RCZOYI2YHZS3'},
 {issuer:'IBM',title:'Flutter and Dart: Developing iOS, Android, and Mobile Apps',date:'2026-07-05',issued:'5 July 2026',id:'L3GDWX0KYX2Z'}
].map(c=>({...c,verify:'https://coursera.org/verify/'+c.id,pdf:'/art/'+c.id+'.pdf'}))

function certificateList(){
 return certificates.map(c=>`<article class="credential">
 <a class="paper" href="${c.pdf}" target="_blank" rel="noopener" aria-label="Open ${esc(c.issuer)} certificate PDF">
 <img loading="lazy" decoding="async" width="840" height="649" src="/art/${c.id}.webp" alt="${esc(c.issuer)} course certificate"></a>
 <div><h3>${esc(c.title)}</h3>
 <p>${esc(c.issuer)} on Coursera · <time datetime="${c.date}">${c.issued}</time></p>
 <div class="credentialLinks"><a href="${c.pdf}" target="_blank" rel="noopener">View PDF ↗</a>
 <a href="${c.verify}" target="_blank" rel="noopener noreferrer">Verify on Coursera ↗</a></div></div>
 </article>`).join('')
}
