// Vercel function: GET /api/token?room=...&name=...
// Answers with { token, url }: a signed "ticket" that lets one person join one
// LiveKit voice room, plus the LiveKit address. Runs only on the server
// (Vercel, or the local dev server). The API secret never reaches the browser.
// Docs: https://vercel.com/docs/functions/functions-api-reference
//       https://docs.livekit.io/home/server/generating-tokens/
import { AccessToken } from 'livekit-server-sdk'

// Allowed characters keep room and person names simple and safe:
// letters, numbers, space, _ and -, 1 to 40 characters.
const SAFE = /^[\p{L}\p{N} _-]{1,40}$/u

export async function GET(request: Request): Promise<Response> {
  const { LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL } = process.env
  if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_URL) {
    return Response.json({ error: 'LiveKit keys are not set on the server' }, { status: 500 })
  }

  const params = new URL(request.url).searchParams
  const room = params.get('room') ?? ''
  const name = params.get('name') ?? ''
  if (!SAFE.test(room) || !SAFE.test(name)) {
    return Response.json({ error: 'Invalid room or name' }, { status: 400 })
  }

  const ticket = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    // identity must be unique per person in a room, so add a random part
    identity: `${name}-${crypto.randomUUID().slice(0, 8)}`,
    name,
    ttl: '2h', // the ticket expires after 2 hours
  })
  ticket.addGrant({
    room,
    roomJoin: true,
    canPublish: true, // may send their microphone
    canSubscribe: true, // may hear others
    canPublishData: false, // no chat/data messages yet
  })

  return Response.json(
    { token: await ticket.toJwt(), url: LIVEKIT_URL },
    { headers: { 'Cache-Control': 'no-store' } }, // never cache tickets
  )
}
