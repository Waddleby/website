const chapters = [...document.querySelectorAll('article')].map(page=>{
  const title=page.querySelector('h1').textContent
  const link=menu.querySelector('[href="#'+page.id+'"]')
  let heading=link.previousElementSibling
  while(heading.tagName!=='H2') heading=heading.previousElementSibling
  const sections=[...page.querySelectorAll('h2')].map(el=>{
    const key=el.dataset.key || el.textContent.toLowerCase().replace(/[^a-z0-9]+/g,'-')
    let body=''
    for(let next=el.nextElementSibling; next && next.tagName!=='H2'; next=next.nextElementSibling)body+=' '+next.textContent
    return {key,el,title:el.textContent,body,href:'#'+page.id+'/'+key}
  })
  return {title,link,page,sections,group:heading.textContent,href:'#'+page.id}
})
document.querySelectorAll('article pre').forEach(pre=>{
  const shell=document.createElement('div')
  shell.className='snippet'
  shell.innerHTML='<div class="code-head"><span>Shell</span><button class="copy">'+icon('copy')+' Copy</button></div>'
  if(pre.textContent.startsWith('COMPOSE_FILE='))shell.querySelector('span').textContent='.env'
  pre.before(shell)
  shell.append(pre)
  shell.querySelector('button').addEventListener('click',e=>copyText(e.currentTarget,pre.querySelector('code')))
})
const outline=document.getElementById('outline')
const reader=document.getElementById('reader')
const pagination=document.getElementById('pagination')
let current
function markSection(){
  if(!current || reader.hidden)return
  const section = current.sections.filter(s=>s.el.getBoundingClientRect().top<158).at(-1)
  outline.querySelectorAll('a').forEach(a=>{
    if(a.getAttribute('href')===section?.href) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
}
function showGuide(initial=false){
  const generator = ['#configure','#files'].includes(location.hash)
  const builder = document.getElementById('configure')
  const switcher = document.getElementById('switch-guide')
  toggleMenu(false)
  document.body.classList.toggle('configuring',generator)
  builder.hidden=!generator
  reader.hidden=outline.hidden=generator
  document.querySelector('.skip').href=generator?'#configure':'#reader'
  switcher.href=generator?'#quickstart':'#configure'
  switcher.innerHTML=generator ? icon('book')+'Guides' : icon('tune')+'Configure'
  if(generator) {
    document.title='Configuration generator · Waddleby Docs'
    if(location.hash==='#files'){
      const files=document.getElementById('files')
      if(files.hidden) document.getElementById('show-files').click()
      files.focus({preventScroll:true})
      files.scrollIntoView()
    } else {
      if(!initial)builder.focus({preventScroll:true})
      window.scrollTo({top:0,behavior:'instant'})
    }
    return
  }
  if(location.hash==='#reader'&&current)return
  if(current)document.title=current.title+' · Waddleby Docs'
  const [href,key]=location.hash.split('/')
  const chapter=chapters.find(c=>c.href===href) || chapters[0]
  if(chapter!==current){
    current=chapter
    chapters.forEach(c=>{
      c.page.hidden=c!==chapter
      if(c===chapter)c.link.setAttribute('aria-current','page')
      else c.link.removeAttribute('aria-current')
    })
    document.title=chapter.title+' · Waddleby Docs'
    document.getElementById('crumbs').innerHTML=chapter.group+icon('next')+'<span>'+chapter.title+'</span>'
    outline.innerHTML='<h2>On this page</h2>'+chapter.sections.map(s=>'<a href="'+s.href+'">'+s.title+'</a>').join('')
    const index=chapters.indexOf(chapter), before=chapters[index-1], after=chapters[index+1]
    pagination.innerHTML=(before?'<a class="back" href="'+before.href+'">'+icon('prev')+before.title+'</a>':'')+
      (after?'<a href="'+after.href+'">'+after.title+icon('next')+'</a>':'')
  }
  if(!initial)reader.focus({preventScroll:true})
  const target=current.sections.find(s=>s.key===key)
  if(target) target.el.scrollIntoView({behavior:initial?'instant':'auto'})
  else if(!initial||location.hash)window.scrollTo({top:0,behavior:'instant'})
  markSection()
}
showGuide(true)
window.addEventListener('hashchange',()=>showGuide())
window.addEventListener('scroll',markSection,{passive:true})
const searchDialog=document.getElementById('search')
const query=searchDialog.querySelector('input')
const results=document.getElementById('matches')
const searchButton=document.querySelector('.find')
if(!/Mac|iPhone|iPad/.test(navigator.platform)) searchButton.querySelector('kbd').textContent='Ctrl K'
function renderMatches(){
  const words=query.value.trim().toLowerCase().split(/\s+/)
  let links=[]
  if(words.every(w=>'configuration generator configure setup wizard docker compose port server time zone routine daily quiet hours models tools mcp connectors'.includes(w)))
    links.push({href:'#configure',title:'Configuration generator',parent:'Tools'})
  for(const c of chapters){
    if(words.every(w=>c.title.toLowerCase().includes(w)))links.push({...c,parent:c.group})
    else for(const s of c.sections){
      const value=(c.title+' '+s.title+' '+s.body).toLowerCase()
      if(words.every(w=>value.includes(w)))links.push({...s,parent:c.title})
    }
  }
  results.innerHTML=links.map(item=>'<a href="'+item.href+'"><span><small>'+item.parent+'</small>'+item.title+'</span>'+icon('next')+'</a>').join('')||'<p>No matches. Try “server”, “token” or “reminder”.</p>'
  searchDialog.scrollTop=0
}
function openSearch(){
  toggleMenu(false)
  query.value=''
  renderMatches()
  searchDialog.showModal()
  query.focus()
}
searchButton.addEventListener('click',openSearch)
query.addEventListener('input',renderMatches)
results.addEventListener('click',e=>{
  const link=e.target.closest('a')
  if(!link)return
  searchDialog.close()
  if(link.hash===location.hash) showGuide()
})
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault()
    if(searchDialog.open)searchDialog.close()
    else openSearch()
    return
  }
  if(!searchDialog.open)return
  if(e.key==='Enter'&&e.target===query){e.preventDefault();results.querySelector('a')?.click()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault()
    const items=[query,...results.querySelectorAll('a')]
    const next=items.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1)
    items[(next+items.length)%items.length].focus()
  }
})
