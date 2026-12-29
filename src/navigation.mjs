// Each tab opens the first guide in its first sidebar group.
export const sections = [
  {label: 'Get started', items: [
    {label: 'Getting started', items: ['docs', 'docs/releases', 'docs/first-chat', 'docs/apps', 'docs/approvals']},
  ]},
  {label: 'Using Pip', items: [
    {label: 'Everyday tasks', items: ['docs/topics', 'docs/reminders', 'docs/commitments', 'docs/files', 'docs/artifacts']},
    {label: 'Voice and meetings', items: ['docs/voice', 'docs/meetings', 'docs/mac-notes']},
    {label: 'Personalization', items: ['docs/memory', 'docs/profile', 'docs/learning']},
  ]},
  {label: 'Projects', items: [
    {label: 'Planning', items: ['docs/projects', 'docs/research', 'docs/budget', 'docs/bookings']},
    {label: 'Getting work done', items: ['docs/goals', 'docs/workflows', 'docs/reviews']},
  ]},
  {label: 'Automation', items: [
    {label: 'Your day', items: ['docs/for-you', 'docs/focus', 'docs/routines', 'docs/monitors']},
    {label: 'Notifications', items: ['docs/notifications', 'docs/alerts', 'docs/push']},
    {label: 'Activity', items: ['docs/people', 'docs/activity', 'docs/settings-guide', 'docs/usage']},
  ]},
  {label: 'Integrations', items: [
    {label: 'Accounts', items: ['docs/connectors', 'docs/events']},
    {label: 'Google Workspace', items: ['docs/google', 'docs/google-accounts', 'docs/google-tools', 'docs/google-events', 'docs/meet-events']},
    {label: 'Other services', items: ['docs/slack', 'docs/discord', 'docs/github', 'docs/linear', 'docs/notion', 'docs/home', 'docs/places', 'docs/feeds', 'docs/mcp']},
  ]},
  {label: 'Self-hosting', items: [
    {label: 'Docker Compose', items: ['docs/server', 'docs/source', 'docs/codex', 'docs/readiness', {label: 'Setup generator', link: '/configure/'}]},
    {label: 'Kubernetes', items: ['docs/helm', 'docs/helm-network', 'docs/helm-integrations', 'docs/helm-maintenance']},
  ]},
  {label: 'Operations', items: [
    {label: 'Maintenance', items: ['docs/operations', 'docs/content', 'docs/restore', 'docs/web-container', 'docs/gateway-migration']},
    {label: 'Monitoring', items: ['docs/limits', 'docs/metrics', 'docs/metric-signals', 'docs/help']},
  ]},
  {label: 'Reference', items: [
    {label: 'How it works', items: ['docs/architecture', 'docs/roles', 'docs/privacy', 'docs/storage']},
    {label: 'Configuration and API', items: ['docs/helm-values', 'docs/environment', 'docs/api']},
    {label: 'Developers', items: ['docs/project', 'docs/testing', 'docs/development']},
  ]},
]
