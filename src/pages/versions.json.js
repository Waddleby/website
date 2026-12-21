import backend from '../../backend.lock.json'

export function GET() {
  return Response.json({website: process.env.GITHUB_SHA ?? null, tag: backend.tag, commit: backend.commit})
}
