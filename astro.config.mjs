import {defineConfig} from 'astro/config'
import starlight from '@astrojs/starlight'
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
      Head: './src/components/Head.astro',
      SiteTitle: './src/components/SiteTitle.astro',
    },
    sidebar: [
      {label: 'Getting started', items: ['docs', 'docs/releases', 'docs/first-chat', 'docs/apps']},
      {label: 'Using Waddleby', items: ['docs/topics', 'docs/reminders', 'docs/artifacts', 'docs/memory', 'docs/voice', 'docs/meetings']},
      {label: 'Automation', items: ['docs/routines', 'docs/notifications', 'docs/usage', 'docs/approvals']},
      {label: 'Integrations', items: ['docs/connectors', 'docs/google', 'docs/meet-events', 'docs/slack', 'docs/discord', 'docs/github', 'docs/linear', 'docs/notion', 'docs/home', 'docs/mcp']},
      {label: 'Self-hosting', items: ['docs/server', 'docs/source', {label:'Setup generator', link:'/configure/'}, 'docs/codex', 'docs/settings-guide', 'docs/helm', 'docs/operations', 'docs/content', 'docs/readiness', 'docs/help']},
      {label: 'Reference', items: ['docs/architecture', 'docs/roles', 'docs/privacy', 'docs/metrics', 'docs/helm-values', 'docs/environment', 'docs/api']},
      {label: 'Developers', items: ['docs/project', 'docs/testing', 'docs/development']},
    ],
  })],
})
