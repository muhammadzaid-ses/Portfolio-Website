function validate(d,publish){
 if(!d||Object.keys(initial).some(k=>typeof initial[k]==='string'?typeof d[k]!=='string':!Array.isArray(d[k])))return false
 const url=s=>/^https:\/\/[a-z0-9.-]+(\/[^\s]*)?$/i.test(s)
 if((d.leetcode&&!/^https:\/\/(www\.)?leetcode\.com\/u\/[a-z0-9_-]+\/?$/i.test(d.leetcode))||!url(d.github)||!url(d.linkedin)||!/^\S+@\S+\.\S+$/.test(d.email)||!(/^(original|[a-f0-9-]{36}\.pdf)$/.test(d.cv)))return false
 for(let arr of [d.projects,d.posts,d.faq]){
 let seen=new Set()
 for(let x of arr){
 if(!x||typeof x.title!=='string'||typeof x.body!=='string'||(x.url&&!url(x.url))||(x.image&&!/^[a-f0-9-]{36}\.(png|jpeg|webp)$/.test(x.image)))return false
 if(publish&&!x.archived){
 if(!x.title.trim()||!x.body.trim())return false
 if(arr!==d.faq&&(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.slug)||seen.has(x.slug)))return false
 if(arr===d.projects&&!x.stack?.trim())return false
 seen.add(x.slug)
 }
 }
 }
 return true
}
function visible(data){return {...data,...Object.fromEntries(['projects','posts','faq'].map(k=>[k,data[k].filter(x=>!x.archived)]))}}
export default {async fetch(req,env){
 const u=new URL(req.url),path=u.pathname,owner=req.headers.get('oai-authenticated-user-email')===initial.email
 const out=(body,status=200,type='text/plain',extra={})=>new Response(body,{status,headers:{'content-type':type+'; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'",...extra}})
 const json=x=>out(JSON.stringify(x),200,'application/json')
 // Keep existing bookmarks useful without serving the retired homepage.
 if(path==='/story'||path==='/story/')return out('',308,'text/plain',{location:'/'})
 if(Object.hasOwn(files,path)){
  let type=path.endsWith('.pdf')?'application/pdf':path.endsWith('.woff')?'font/woff':path.endsWith('.txt')?'text/plain':'image/webp'
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(files[path]):Uint8Array.from(atob(files[path]),c=>c.charCodeAt(0))
  return new Response(bytes,{headers:{'content-type':type,'x-content-type-options':'nosniff','cache-control':'private, max-age=2592000, immutable'}})
 }
 if(path==='/favicon.ico')return out('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#08071a" rx="12"/><path d="M4 46 12 19 19 34 32 19 24 46m12-27h20L34 46h22" fill="none" stroke="#c3a0ff" stroke-width="5" stroke-linejoin="round"/></svg>',200,'image/svg+xml')
 if(path==='/home.css')return out(homeCss,200,'text/css')
 if(path==='/home.js')return out(homeClient,200,'text/javascript')
 if(path==='/style.css')return out(css,200,'text/css')
 if(path==='/client.js')return out(client,200,'text/javascript')
 if(path==='/editor.js')return out(editor,200,'text/javascript')
 const write=req.method==='POST'
 if(write&&(req.headers.get('sec-fetch-site')==='cross-site'||(req.headers.get('origin')&&new URL(req.headers.get('origin')).hostname!==u.hostname)))return out('Forbidden',403)
 if((path.startsWith('/api/')&&path!=='/api/ask'||path==='/preview')&&!owner)return out('Only the signed-in portfolio owner can edit this site.',403)
 if(!['GET','POST','HEAD'].includes(req.method))return out('Method unavailable',405)
 const db=env.DB,sql=(s,...a)=>db.prepare(s).bind(...a)
 const read=async id=>{let r=await sql('SELECT data FROM state WHERE id=?',id).first();return r?JSON.parse(r.data):null}
 let record=await read('site')||{revision:0,live:initial}
 record.live=upgrade(record.live);record.draft=upgrade(record.draft)
 if(path==='/api/edit')return json({state:record.draft||record.live,revision:record.revision})
 if(path==='/api/repos'){
 try{let r=await fetch('https://api.github.com/users/muhammadzaid-ses/repos?per_page=100',{headers:{'User-Agent':'ZaidPortfolio'}})
 return json((await r.json()).map(p=>({title:p.name,id:p.id,summary:p.description||'',stack:p.language||'',url:p.html_url})))}
 catch{return out('GitHub is temporarily unavailable. Retry or add the project manually.',502)}
 }
 if(path==='/api/upload'&&write){
 const t=req.headers.get('content-type')?.split('/')[1],limit=t==='pdf'?10485760:5242880
 if(+req.headers.get('content-length')>limit)return out('File too large',413)
 let bytes=new Uint8Array(await req.arrayBuffer()),h=String.fromCharCode(...bytes.slice(0,12))
 if(bytes.length>limit||!(t==='pdf'&&h.startsWith('%PDF-')||t==='png'&&h.startsWith('\x89PNG\r\n')||t==='jpeg'&&h.startsWith('\xff\xd8\xff')||t==='webp'&&h.startsWith('RIFF')&&h.endsWith('WEBP')))return out('Use a valid PDF under 10 MB or image under 5 MB.',400)
 let key=crypto.randomUUID()+'.'+t;await env.BUCKET.put(key,bytes);return json({key})
 }
 const preview=path==='/preview',d=visible(preview&&record.draft?record.draft:record.live)
 if(write){
 if(!req.headers.get('content-type')?.startsWith('application/json'))return out('Expected JSON',400)
 let raw=await req.text();if(raw.length>(path==='/api/ask'?4096:750000))return out('Too large',413)
 let data;try{data=JSON.parse(raw)}catch{return out('Invalid input',400)}
 if(path==='/api/ask'){
 if(typeof data?.q!=='string'||!data.q.trim()||data.q.length>600)return out('Invalid question',400)
 let key='count:'+Math.floor(Date.now()/60000)
 let row=await sql("INSERT INTO state(id,data) VALUES (?, '1') ON CONFLICT(id) DO UPDATE SET data=CAST(data AS INTEGER)+1 RETURNING data",key).first()
 if(Number(row.data)>90)return out('Please retry next minute',429)
 if(row.data==1)await sql("DELETE FROM state WHERE id LIKE 'count:%' AND id<>?",key).run()
 return json(ask(d,data.q,data.context))
 }
 if(path==='/api/draft'||path==='/api/publish'){
 let publish=path.endsWith('publish')
 if(!validate(data.state,publish))return out('Check your LeetCode profile URL, titles, descriptions, technology lists, HTTPS URLs and unique lowercase slugs.',400)
 if(data.revision!==record.revision)return out('A newer edit exists. Reload before editing.',409)
 if(publish&&data.state.cv!=='original'&&!await env.BUCKET.get(data.state.cv))return out('Upload the PDF again.',400)
 let next={revision:record.revision+1,live:publish?data.state:record.live,draft:publish?null:data.state}
 let result=await sql("INSERT INTO state(id,data) VALUES('site',?) ON CONFLICT(id) DO UPDATE SET data=excluded.data WHERE json_extract(state.data,'$.revision')=?",JSON.stringify(next),record.revision).run()
 return result.meta.changes?json({revision:next.revision}):out('Reload to see changes',409)
 }
 return out('Unknown operation',404)
 }
 if(path==='/cv'||path.startsWith('/media/')){
 let pdf=path==='/cv',key=pdf?d.cv:path.slice(7)
 if(!pdf&&(!key||!d.projects.some(p=>p.image===key)&&!(owner&&record.draft?.projects.some(p=>p.image===key))))return out('Missing file',404)
 let bytes=key==='original'?Uint8Array.from(atob(pdf64),c=>c.charCodeAt(0)):(await env.BUCKET.get(key))?.body
 if(!bytes)return out('Missing file',404)
 return new Response(bytes,{headers:{'content-type':pdf?'application/pdf':'image/'+key.split('.').pop(),'cache-control':'no-store','x-content-type-options':'nosniff',...(pdf?{'content-disposition':'attachment; filename="Muhammad_Zaid_CV.pdf"'}:{})}})
 }
 if(path==='/robots.txt')return out('User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /preview\nSitemap: '+u.origin+'/sitemap.xml')
 if(path==='/sitemap.xml')return out('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/','/projects','/ask',...d.projects.map(p=>'/projects/'+p.slug),...d.posts.map(p=>'/blog/'+p.slug)].map(p=>'<url><loc>'+esc(u.origin+p)+'</loc></url>').join('')+'</urlset>',200,'application/xml')
 let page=preview?u.searchParams.get('page')||'/':path
 if(preview&&(page==='/story'||page==='/story/'))page='/'
 let [html,status]=render(d,page,preview)
 html=html.replace('<head>','<head><meta name="revision" content="twin-'+record.revision+'">');if(preview)html=html.replaceAll('href="/projects','href="/preview?page=/projects').replaceAll('href="/blog','href="/preview?page=/blog').replace('<main class="wrap">','<main class="wrap"><a class="button" href="/admin">Draft preview · Back to editor</a>')
 return out(html,status,'text/html',preview||path==='/admin'?{'x-robots-tag':'noindex'}:{})
}}
