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

function inspect(node, page, nav) {
  const attrs = Object.fromEntries((node.attrs ?? []).map(({name,value})=>[name,value]))
  if (attrs['aria-label'] === 'Documentation sections') nav = page.tabs
  if (attrs.id === 'starlight__sidebar') nav = page.sidebar
  if (node.tagName === 'a' && attrs.href) {
    if (nav && attrs.href.startsWith('/docs/')) nav.push(attrs.href)
    if (nav === page.tabs && attrs['aria-current'] === 'location') page.activeTabs.push(attrs.href)
    if (attrs['aria-current'] === 'page' && nav === page.sidebar) page.current.push(attrs.href)
    if (attrs.rel === 'prev' || attrs.rel === 'next') page[attrs.rel] = attrs.href
  }
  if (attrs.id) page.ids.add(attrs.id)
  if (attrs.rel === 'canonical') { page.canonical = attrs.href; return }
  for (const value of [attrs.href, attrs.src]) {
    if (!value) continue
    const url = new URL(value, origin + page.path)
    if (url.origin === origin) links.push([page.path,url])
  }
  for (const child of node.childNodes ?? []) inspect(child,page,nav)
}

for (const file of readdirSync('dist',{recursive:true})) {
  if (!file.endsWith('.html')) continue
  const path = '/' + file.replaceAll('\\','/').replace(/index\.html$/, '')
  const page = {path, ids:new Set(), tabs:[], sidebar:[], activeTabs:[], current:[]}
  const html = readFileSync('dist/'+file,'utf8')
  assert.doesNotMatch(html, /WADDLEBY_(RELEASE_TAG|SOURCE_REV)/, 'Unresolved backend version in '+path)
  inspect(parse(html),page)
  if (path !== '/404.html') assert.equal(page.canonical,origin+path,'canonical for '+path)
  pages.set(path,page)
}
const guides = sections.map(section => section.items.flatMap(group => group.items)
  .filter(item => typeof item === 'string').map(slug => '/' + slug + '/'))
const docs = [...pages.keys()].filter(path => path.startsWith('/docs/'))
assert.deepEqual(guides.flat().sort(),docs.sort(),'Each guide must appear in exactly one tab')
for (const group of guides) {
  for (const [index,path] of group.entries()) {
    const page = pages.get(path)
    assert.deepEqual(page.tabs,guides.map(items => items[0]),'Tabs on '+path)
    assert.deepEqual(page.activeTabs,[group[0]],'Active tab on '+path)
    assert.deepEqual(page.sidebar,group,'Sidebar on '+path)
    assert.deepEqual(page.current,[path],'Selected guide on '+path)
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
assert(existsSync('dist/sitemap-index.xml'))
const versions = JSON.parse(readFileSync('dist/versions.json','utf8'))
assert.equal(versions.commit,lock.commit)
assert.equal(versions.tag,lock.tag)
assert(readFileSync('dist/index.html','utf8').includes('https://github.com/Waddleby/backend/releases/tag/'+lock.download+'"'))
const generator = readFileSync('dist/configure/index.html','utf8')
assert(generator.includes('/backend/tree/'+lock.commit+'"'))
assert(generator.includes('backend '+(lock.tag ?? lock.commit.slice(0,7))))
if (lock.tag) assert.equal(lock.download,lock.tag)
const releaseGuide = readFileSync('dist/docs/releases/index.html','utf8')
assert(releaseGuide.includes('https://github.com/Waddleby/backend/releases/tag/'+lock.download+'"'))
assert(releaseGuide.includes('tag='+lock.download))
for (const page of ['configure','docs/source','docs/testing']) {
  const html = readFileSync('dist/'+page+'/index.html','utf8')
  assert(html.includes('git checkout --detach '+lock.commit),'Checkout revision in '+page)
}
assert.match(lock.commit,/^[a-f0-9]{40}$/)
for(const [file,hash] of Object.entries(lock.hashes)) {
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),hash,'Regenerate '+file+' via npm run sync')
}
console.log(`PASS ${pages.size} pages, ${sections.length} documentation tabs, canonical URLs, search, ${Object.keys(legacy).length + Object.keys(moved).length} bookmarks and pinned backend exports`)
