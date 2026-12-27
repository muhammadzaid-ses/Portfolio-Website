const ed=$('#editor')
let state,revision
async function api(path,body){
 const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':body instanceof File?body.type:'application/json'},body:body instanceof File?body:JSON.stringify(body)}:{})
 if(!r.ok)throw Error(await r.text());return r.json()
}
function el(parent,tag,text){let n=document.createElement(tag);n.textContent=text||'';parent.append(n);return n}
function btn(p,t,f){let b=el(p,'button',t);b.onclick=async()=>{b.disabled=true;try{await f()}catch(e){alert(e.message)}finally{b.disabled=false}};return b}
function field(p,x,k){
 let label=el(p,'label',(x===state?(k[0].toUpperCase()+k.slice(1)).replace(/[A-Z]/g,(c,i)=>i?' '+c.toLowerCase():c):state.faq.includes(x)?(k==='title'?'Question':'Approved answer'):k[0].toUpperCase()+k.slice(1))+' '),a=el(label,['body','bio','intro','education','awards','skills','experience','summary'].includes(k)?'textarea':'input')
 if(k==='featured'){a.type='checkbox';a.checked=x[k]}else{a.value=x[k]||'';a.rows=4}
 a.oninput=()=>{x[k]=k==='featured'?a.checked:a.value;$('#status').textContent='Unsaved edits'}
}
function upload(p,x,k){let label=el(p,'label',k==='cv'?'Replace CV (PDF)':'Screenshot (PNG, JPEG or WebP)'),a=el(label,'input');a.type='file';a.accept=k==='cv'?'application/pdf':'image/png,image/jpeg,image/webp'
 a.onchange=async()=>{if(!a.files[0])return;try{let file=a.files[0];$('#status').textContent='Uploading…';x[k]=(await api('upload',file)).key;$('#status').textContent='Uploaded · publish to apply'}catch(e){alert(e.message);$('#status').textContent='Upload failed'}}
}
function draw(){
 ed.replaceChildren();el(ed,'h2','Portfolio editor')
 let bar=el(ed,'div');bar.className='bar'
 async function save(mode){let r=await api(mode,{state,revision});revision=r.revision;$('#status').textContent=mode==='publish'?'Published':'Draft saved'}
 btn(bar,'Save draft',()=>save('draft'));btn(bar,'Preview',async()=>{await save('draft');location.href='/preview'})
 btn(bar,'Publish all',async()=>{if(confirm('Publish this version of your portfolio?'))await save('publish')}).className='primary'
 el(bar,'small','').id='status'
 let info=el(ed,'details');el(info,'summary','Profile, education, skills & CV')
 for(let k of Object.keys(state))if(typeof state[k]==='string'&&k!=='cv')field(info,state,k)
 upload(info,state,'cv')
 el(ed,'p','Use one line per education entry, separated into year | qualification | institution. Separate skills and technologies with commas. Save a draft to keep edits private. Publishing replaces the entire public version.')
 let list=el(ed,'div')
 btn(list,'Browse GitHub repositories',async()=>{
 let repos=await api('repos');list.replaceChildren()
 for(let r of repos){let match=state.projects.find(p=>p.url===r.url||p.repoId===r.id)
 btn(list,(match?'Compare ':'Import ')+r.title,()=>{if(match){if(confirm('Current summary: '+match.summary+'\nGitHub: '+r.summary+'\nReplace summary only?')){match.summary=r.summary;draw()}return}
 state.projects.unshift({...r,repoId:r.id,slug:r.title.toLowerCase().replace(/[^a-z0-9]+/g,'-'),body:'',image:'',featured:false});draw()})}
 })
 for(let k of ['projects','posts','faq']){
 let group=el(ed,'div');el(group,'h3',k==='faq'?'Assistant FAQs':k==='posts'?'Blog posts':'Projects').style.marginTop='34px'
 if(k==='faq')el(group,'p','Add a public question and answer to teach the Digital Twin. Publish to make it available. Keep private details out of these answers.')
 let arr=state[k],keys=k==='projects'?['title','slug','summary','stack','body','url','featured']:k==='posts'?['title','slug','summary','body']:['title','body']
 btn(group,'Add '+(k==='faq'?'question':k.slice(0,-1)),()=>{arr.unshift({title:'',body:'',summary:'',stack:'',slug:'',url:'',image:'',featured:false});draw();let target=document.getElementById(k+'0');target.open=true;target.scrollIntoView()})
 arr.forEach((x,i)=>{let a=el(group,'details');a.id=k+i;el(a,'summary',(x.archived?'[Hidden] ':'')+(x.title||'New entry'))
 for(let key of keys)field(a,x,key)
 if(k==='projects'){upload(a,x,'image');if(x.image)btn(a,'Remove image',()=>{x.image='';draw()})}
 if(i)btn(a,'Move up',()=>{arr.splice(i-1,0,...arr.splice(i,1));draw()})
 btn(a,x.archived?'Restore':'Hide',()=>{x.archived=!x.archived;draw()})
 btn(a,'Delete',()=>{if(confirm('Delete this entry?')){arr.splice(i,1);draw()}})
 })
 }
}
api('edit').then(r=>{state=r.state;revision=r.revision;draw()}).catch(e=>{el(ed,'h2','Owner access');el(ed,'p',e.message);el(ed,'a','Sign in with ChatGPT').href='/signin-with-chatgpt?return_to=/admin'})
