import {defineRouteMiddleware} from '@astrojs/starlight/route-data'

export const onRequest = defineRouteMiddleware(({locals}) => {
  const route = locals.starlightRoute
  for (const section of route.sidebar) {
    if (section.type !== 'group') continue
    const links = section.entries.flatMap(group => group.type === 'group' ? group.entries : [])
      .filter(item => item.type === 'link')
      .filter(link => link.href.startsWith('/docs/'))
    const index = links.findIndex(link => link.isCurrent)
    if (index < 0) continue

    route.sidebar = section.entries
    route.pagination = {prev: links[index - 1], next: links[index + 1]}
    break
  }
})
