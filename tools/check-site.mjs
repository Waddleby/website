import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync, readFileSync, readdirSync} from 'node:fs'
import {parse} from 'parse5'
import legacy from '../src/legacy.json' with {type:'json'}
import lock from '../backend.lock.json' with {type:'json'}

const origin = 'https://waddleby.app'
const pages = new Map()
const links = []
const missing = new Set()

function inspect(node, page) {
  const attrs = Object.fromEntries((node.attrs ?? []).map(({name,value})=>[name,value]))
  if (attrs.id) page.ids.add(attrs.id)
  if (attrs.rel === 'canonical') { page.canonical = attrs.href; return }
  for (const value of [attrs.href, attrs.src]) {
    if (!value) continue
    const url = new URL(value, origin + page.path)
    if (url.origin === origin) links.push([page.path,url])
  }
  for (const child of node.childNodes ?? []) inspect(child,page)
}

for (const file of readdirSync('dist',{recursive:true})) {
  if (!file.endsWith('.html')) continue
  const path = '/' + file.replaceAll('\\','/').replace(/index\.html$/, '')
  const page = {path, ids:new Set()}
  inspect(parse(readFileSync('dist/'+file,'utf8')),page)
  if (path !== '/404.html') assert.equal(page.canonical,origin+path,'canonical for '+path)
  pages.set(path,page)
}
for (const [key,target] of Object.entries(legacy)) links.push(['old #'+key,new URL(target,origin)])
for (const [from,url] of links) {
  const path = decodeURIComponent(url.pathname).replace(/index\.html$/,'')
  const target = pages.get(path)
  if (!target && !path.endsWith('/') && existsSync('dist'+path)) continue
  if (!target || (url.hash && !target.ids.has(decodeURIComponent(url.hash.slice(1))))) {
    missing.add(from+' → '+path+url.hash)
  }
}
if (missing.size) throw new Error('Broken links or bookmarks\n'+[...missing].join('\n'))
assert(existsSync('dist/pagefind/pagefind.js'))
assert(existsSync('dist/sitemap-index.xml'))
const versions = JSON.parse(readFileSync('dist/versions.json','utf8'))
assert.equal(versions.commit,lock.commit)
assert.equal(versions.tag,lock.tag)
assert(readFileSync('dist/index.html','utf8').includes('https://github.com/Waddleby/backend/releases/tag/'+lock.download+'"'))
const generator = readFileSync('dist/configure/index.html','utf8')
assert(generator.includes('/backend/tree/'+lock.commit+'"'))
assert(generator.includes('backend '+(lock.tag ?? lock.commit.slice(0,7))))
assert.match(lock.commit,/^[a-f0-9]{40}$/)
for(const [file,hash] of Object.entries(lock.hashes)) {
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),hash,'Regenerate '+file+' via npm run sync')
}
console.log(`PASS ${pages.size} pages, canonical URLs, search, ${Object.keys(legacy).length} bookmarks and pinned backend exports`)
