import assert from 'node:assert/strict'
import test from 'node:test'
import {latestRelease, needsBuild} from './release.mjs'

const stable = {tag_name:'v1.0.0', immutable:true, draft:false, prerelease:false, published_at:'2027-01-01T00:00:00Z'}
const beta = {...stable, tag_name:'v0.1.0-beta.2', prerelease:true}
const initial = {...beta, tag_name:'v0.1.0-beta.1', published_at:'2026-12-21T00:00:00Z'}
const previews = items => url => url.endsWith('/latest') ? new Response(null, {status:404}) : Response.json(items)

test('prefer the full release even when a newer preview exists', async () => {
  assert.equal(await latestRelease(url => {
    assert(url.endsWith('/latest'))
    return Response.json(stable)
  }), stable.tag_name)
})
test('follow published previews until stable and leave the old combined beta on the bootstrap path', async () => {
  assert.equal(await latestRelease(previews([initial])), null)
  assert.equal(await latestRelease(previews([initial, {...beta, draft:true, tag_name:'v2.0.0-rc.1'}, beta])), beta.tag_name)
})
test('fail closed on unavailable, mutable, unpublished or malformed release metadata', async () => {
  await assert.rejects(latestRelease(() => new Response(null, {status:403})))
  await assert.rejects(latestRelease(previews([])))
  for (const fields of [{draft:true}, {immutable:false}, {published_at:null}, {tag_name:'main'}, {tag_name:'v1.0.0\nskip=true'}, {prerelease:true}]) {
    await assert.rejects(latestRelease(() => Response.json({...stable, ...fields})))
  }
})
test('only skip scheduled builds when both published versions match', () => {
  const live = {website:'abc',tag:stable.tag_name}
  assert.equal(needsBuild('schedule','abc',stable.tag_name,live),false)
  assert(needsBuild('schedule','abc','v1.0.1',live))
  assert(needsBuild('schedule','def',stable.tag_name,live))
  assert(needsBuild('schedule','abc',stable.tag_name,undefined))
  assert(needsBuild('workflow_dispatch','abc',stable.tag_name,live))
})
