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
        // Text in :::codex is for v0.1.0-beta.11 and older, text in :::plan for later versions.
        // Text in :::env is for versions up to v0.1.0-beta.20, text in :::web for those with Settings → Server.
        name: 'backend-runtime',
        // :::split is for releases with the web app in its own container, :::joined for earlier ones.
        containerDirective(node, ctx) {
          if ([backend.codex ? 'plan' : 'codex', backend.split ? 'joined' : 'split', backend.settings ? 'env' : 'web'].includes(node.name)) ctx.removeNode(node)
        },
      }, {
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
    expressiveCode: {
      defaultProps: {wrap:true},
      styleOverrides: {
        borderRadius: '.625rem',
        borderColor: 'var(--sl-color-gray-5)',
        codeBackground: 'var(--code)',
        codeFontSize: '.9375rem',
        frames: {
          editorBackground: 'var(--code)',
          terminalBackground: 'var(--code)',
          terminalTitlebarBackground: 'var(--code-bar)',
          terminalTitlebarBorderBottomColor: 'var(--sl-color-gray-5)',
          frameBoxShadowCssValue: 'none',
        },
      },
    },
    components: {
      Header: './src/components/Header.astro',
      Head: './src/components/Head.astro',
      PageTitle: './src/components/PageTitle.astro',
      SiteTitle: './src/components/SiteTitle.astro',
    },
    sidebar: sections,
    routeMiddleware: './src/sections.ts',
  })],
})
