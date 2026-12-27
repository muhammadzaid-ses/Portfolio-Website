import { cpSync, mkdirSync, rmSync } from 'node:fs'
import './assemble.mjs'

rmSync('dist', { recursive: true, force: true })
mkdirSync('dist/server', { recursive: true })
mkdirSync('dist/.openai', { recursive: true })
cpSync('worker/index.js', 'dist/server/index.js')
cpSync('.openai/hosting.json', 'dist/.openai/hosting.json')
cpSync('drizzle', 'dist/drizzle', { recursive: true })
console.log('Built dist/')
