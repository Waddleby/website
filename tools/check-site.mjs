import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync, readFileSync, readdirSync} from 'node:fs'
import {parse} from 'parse5'
import {sections} from '../src/navigation.mjs'
import moved from '../src/moved.json' with {type:'json'}
import legacy from '../src/legacy.json' with {type:'json'}
import lock from '../backend.lock.json' with {type:'json'}

const origin = 'https://waddleby.app'
const pages = new Map()
const links = []
const missing = new Set()

function inspect(node, page) {
  const attrs = Object.fromEntries((node.attrs ?? []).map(({name,value})=>[name,value]))
  if (node.tagName === 'a' && (attrs.rel === 'prev' || attrs.rel === 'next')) page[attrs.rel] = attrs.href
  if (attrs.id) page.ids.add(attrs.id)
  if (attrs.rel === 'canonical') return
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
  const html = readFileSync('dist/'+file,'utf8')
  assert.doesNotMatch(html, /WADDLEBY_(RELEASE_TAG|SOURCE_REV)/, 'Unresolved backend version in '+path)
  // Pull requests and previews must not count visits, and the published site must not miss a page.
  assert.equal(html.includes('analytics.infinytum.co/api/event'),process.env.WADDLEBY_ANALYTICS === 'true','Visit counter in '+path)
  inspect(parse(html),page)
  pages.set(path,page)
}
const guides = sections.map(section => section.items.flatMap(group => group.items)
  .filter(item => typeof item === 'string').map(slug => '/' + slug + '/'))
const docs = [...pages.keys()].filter(path => path.startsWith('/docs/'))
assert.deepEqual(guides.flat().sort(),docs.sort(),'Each guide must appear in exactly one tab')
for (const group of guides) {
  for (const [index,path] of group.entries()) {
    const page = pages.get(path)
    assert.equal(page.prev,group[index-1],'Previous guide on '+path)
    assert.equal(page.next,group[index+1],'Next guide on '+path)
  }
}
for (const [from,target] of Object.entries(moved)) {
  assert(pages.has(from.split('#')[0]),'Missing redirect page '+from)
  links.push([from,new URL(target,origin)])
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
const releaseGuide = readFileSync('dist/docs/releases/index.html','utf8')
assert(releaseGuide.includes('tag='+lock.download))
for (const page of ['configure','docs/source','docs/testing']) {
  const html = readFileSync('dist/'+page+'/index.html','utf8')
  assert(html.includes('git checkout --detach '+lock.commit),'Checkout revision in '+page)
}
for(const [file,hash] of Object.entries(lock.hashes)) {
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),hash,'Regenerate '+file+' via npm run sync')
}
console.log(`PASS ${pages.size} pages, ${sections.length} documentation tabs, links, search, ${Object.keys(legacy).length + Object.keys(moved).length} bookmarks and pinned backend exports`)
