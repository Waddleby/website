import {defineConfig} from 'astro/config'
import starlight from '@astrojs/starlight'
import {sections} from './src/navigation.mjs'
import backend from './backend.lock.json' with {type:'json'}

// Keep copyable snippets and their links in step with the published bundles.
const resolveVersion = value => value.replaceAll('WADDLEBY_RELEASE_TAG', backend.download)
  .replaceAll('WADDLEBY_SOURCE_REV', backend.commit)
const backendVersions = {
  name: 'backend-versions',
  hooks: {
    'astro:config:setup'({config}) {
      config.markdown.processor.options.mdastPlugins.push({
        name: 'backend-versions',
        code(node) { return {...node, value: resolveVersion(node.value)} },
        link(node) { return {...node, url: resolveVersion(node.url)} },
      })
    },
  },
}

export default defineConfig({
  site: 'https://waddleby.app',
  trailingSlash: 'always',
  integrations: [backendVersions, starlight({
    title: 'Waddleby',
    favicon: '/assets/pip-face.svg',
    social: [{icon:'github', label:'Backend on GitHub', href:'https://github.com/Waddleby/backend'}],
    customCss: ['./src/styles/docs.css'],
    expressiveCode: {defaultProps:{wrap:true}},
    components: {
      Header: './src/components/Header.astro',
      Head: './src/components/Head.astro',
      SiteTitle: './src/components/SiteTitle.astro',
    },
    sidebar: sections,
    routeMiddleware: './src/sections.ts',
  })],
})
