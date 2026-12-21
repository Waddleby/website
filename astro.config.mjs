import {defineConfig} from 'astro/config'
import starlight from '@astrojs/starlight'

export default defineConfig({
  site: 'https://waddleby.app',
  trailingSlash: 'always',
  integrations: [starlight({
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
      {label: 'Getting started', items: ['docs', 'docs/architecture', 'docs/releases', {label:'Setup generator', link:'/configure/'}, 'docs/testing', 'docs/server', 'docs/helm', 'docs/apps', 'docs/codex']},
      {label: 'Using Waddleby', items: ['docs/topics', 'docs/reminders', 'docs/meetings', 'docs/voice', 'docs/artifacts', 'docs/memory', 'docs/notifications']},
      {label: 'Connections', items: ['docs/connectors', 'docs/home', 'docs/meet-events']},
      {label: 'Operations', items: ['docs/settings-guide', 'docs/readiness', 'docs/operations', 'docs/content', 'docs/metrics', 'docs/privacy', 'docs/help']},
      {label: 'Reference', items: ['docs/helm-values', 'docs/environment', 'docs/api', 'docs/project']},
    ],
  })],
})
