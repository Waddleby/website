import assert from 'node:assert/strict'
import {appendFileSync} from 'node:fs'

const releases = 'https://api.github.com/repos/Waddleby/backend/releases'
const version = /^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-(?:alpha|beta|rc)\.(?:0|[1-9]\d*))?$/

export async function latestRelease(request = fetch) {
  const get = url => request(url, {
    headers: process.env.GH_TOKEN ? {Authorization: 'Bearer ' + process.env.GH_TOKEN} : {},
    redirect: 'error', signal: AbortSignal.timeout(15000)
  })
  let response = await get(releases + '/latest')
  const preview = response.status === 404
  if (preview) response = await get(releases + '?per_page=100')
  if (!response.ok) throw new Error('Backend release lookup failed with HTTP ' + response.status)
  const data = await response.json()
  // GitHub leaves /latest empty until the first full release.
  const release = preview ? data.filter(item => !item.draft && item.published_at)
    .sort((a,b) => Date.parse(b.published_at) - Date.parse(a.published_at))[0] : data
  assert(release?.immutable && !release.draft && release.published_at, 'Expected a published immutable release')
  const tag = release.tag_name
  assert(typeof tag === 'string' && version.test(tag) && release.prerelease === preview && tag.includes('-') === preview,
    'Unexpected backend release tag or channel')
  // The first beta predates the separate gateway. Keep the tested source snapshot until its successor.
  return tag === 'v0.1.0-beta.1' ? null : tag
}

export function needsBuild(event, website, tag, live) {
  return event !== 'schedule' || live?.website !== website || live?.tag !== tag
}

if (import.meta.main) {
  const tag = await latestRelease()
  const {GITHUB_EVENT_NAME: event, GITHUB_SHA: website, GITHUB_OUTPUT: output} = process.env
  let live
  if (event === 'schedule') {
    const response = await fetch('https://waddleby.app/versions.json', {signal: AbortSignal.timeout(15000)})
    if (response.ok) live = await response.json()
    else if (response.status !== 404) throw new Error('Cannot check the published website')
  }
  console.log(tag ?? 'Using the checked-in gateway snapshot')
  appendFileSync(output, 'tag=' + (tag ?? '') + '\nskip=' + !needsBuild(event, website, tag, live) + '\n')
}
