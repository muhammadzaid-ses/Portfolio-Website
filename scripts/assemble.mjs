import fs from 'node:fs'
const read=f=>fs.readFileSync('src/'+f,'utf8')
const assets=Object.fromEntries(fs.readdirSync('src/art').map(name=>['/art/'+name,fs.readFileSync('src/art/'+name).toString('base64')]))
fs.mkdirSync('worker',{recursive:true})
fs.writeFileSync('worker/index.js',[
 read('data.js'),read('certificates.js'),read('twin.js'),read('story.js'),read('render.js'),read('home-template.js'),read('server.js'),
 'const css='+JSON.stringify(read('style.css')+'\n'+read('motion.css')),
 'const homeCss='+JSON.stringify(read('home.css')),
 'const homeClient='+JSON.stringify(['home','games','doors','signature','chat','particles'].map(part=>read(part+'.js')).join('\n')),
 'const editor='+JSON.stringify(read('editor.js')),
 'const client='+JSON.stringify(read('client.js')+'\n'+read('chat.js')+'\n'+read('games.js')+'\n'+read('demos.js')+'\n'+read('trail.js')+'\n'+read('particles.js')),
 'const pdf64="'+fs.readFileSync('src/cv.pdf').toString('base64')+'"',
 'const files='+JSON.stringify(assets)
].join('\n'))
