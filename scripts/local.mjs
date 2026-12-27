import {DatabaseSync} from 'node:sqlite'
import http from 'node:http'
import fs from 'node:fs'
import './assemble.mjs'
// Load the fresh bundle after assembly, including on the first run of a new checkout.
export const { default: app } = await import('../worker/index.js')
export function storage(path=':memory:'){
const db=new DatabaseSync(path)
db.exec(fs.readFileSync('drizzle/0000_init.sql','utf8').replace('CREATE TABLE','CREATE TABLE IF NOT EXISTS'))
db.exec('CREATE TABLE IF NOT EXISTS files(id TEXT PRIMARY KEY, body BLOB)')
return {DB:{prepare:s=>({bind:(...a)=>({first:()=>db.prepare(s).get(...a),run:()=>({meta:db.prepare(s).run(...a)})})})},BUCKET:{get:key=>db.prepare('SELECT body FROM files WHERE id=?').get(key),put:(k,v)=>db.prepare('INSERT INTO files VALUES(?,?)').run(k,v)}}
}
if(process.argv[1].endsWith('local.mjs')){
let env=storage('.local.db')
http.createServer(async(r,w)=>{try{
let headers=new Headers(r.headers);headers.delete('oai-authenticated-user-email')
if(process.env.LOCAL_EDITOR==='1'&&/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(r.headers.host))headers.set('oai-authenticated-user-email','i253088@isb.nu.edu.pk')
let res=await app.fetch(new Request('http://'+r.headers.host+r.url,{headers,method:r.method,body:r.method==='POST'?r:undefined,duplex:'half'}),env)
w.writeHead(res.status,Object.fromEntries(res.headers));w.end(Buffer.from(await res.arrayBuffer()))
}catch(e){console.error(e);w.writeHead(500);w.end()}}).listen(Number(process.env.PORT||3000),process.env.SITES_MANAGED_LINUX_CONTAINER?'0.0.0.0':'127.0.0.1')
}
