// Vercel function at /api/tables: the list of real tables.
//   GET                      → all tables (game, who started it, who is seated)
//   POST   { game, host, link? } → start a new table → { id, hostKey }
//   DELETE ?id=...&key=...   → delete a table (only whoever started it)
//
// A table is a LiveKit room. We keep no database: the game (or a pasted game
// link) and the creator's name are stored in the room's "metadata" (a small text note on the room),
// and LiveKit closes the room by itself shortly after the last person leaves.
// Docs: https://docs.livekit.io/reference/other/roomservice-api/
import { RoomServiceClient } from 'livekit-server-sdk'
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'

// Same rule as api/token.ts: letters, numbers, space, _ and -, 1 to 40 chars.
const SAFE = /^[\p{L}\p{N} _-]{1,40}$/u
const PREFIX = 'table-' // only rooms with this prefix are tables
const MAX_SEATS = 6
const MAX_TABLES = 30 // simple safety limit while we have no usage cap (#13)

const noStore = { headers: { 'Cache-Control': 'no-store' } }

type TableNote = { game: string; host: string; link?: string } // what we store in metadata

function connect() {
  const { LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL } = process.env
  if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_URL) return null
  return {
    livekit: new RoomServiceClient(LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET),
    secret: LIVEKIT_API_SECRET,
  }
}

const notConfigured = () => Response.json({ error: 'LiveKit keys are not set on the server' }, { status: 500 })

// The "host key" proves who started a table, without accounts or a database:
// it's a signature of the table id made with our secret. Only the server can
// make it, and only the creator receives it.
function hostKeyFor(tableId: string, secret: string) {
  return createHmac('sha256', secret).update(tableId).digest('hex').slice(0, 32)
}

// A pasted game link: must be https, at most 300 characters.
// Returns the clean link and its short domain ("skribbl.io"), or null.
function checkLink(input: unknown): { link: string; domain: string } | null {
  if (typeof input !== 'string' || input.length > 300) return null
  try {
    const url = new URL(input)
    if (url.protocol !== 'https:' || !url.hostname.includes('.')) return null
    return { link: url.href, domain: url.hostname.replace(/^www\./, '') }
  } catch {
    return null
  }
}

function readNote(metadata: string): TableNote | null {
  try {
    const note = JSON.parse(metadata)
    if (typeof note.game !== 'string' || typeof note.host !== 'string') return null
    return { game: note.game, host: note.host, link: typeof note.link === 'string' ? note.link : undefined }
  } catch {
    return null // rooms without our note are not shown
  }
}

export async function GET(): Promise<Response> {
  const lk = connect()
  if (!lk) return notConfigured()

  const rooms = (await lk.livekit.listRooms()).filter((r) => r.name.startsWith(PREFIX))
  const tables = await Promise.all(
    rooms.map(async (room) => {
      const note = readNote(room.metadata)
      if (!note) return null
      // The room list only has a head count, so ask for the names separately.
      const people = room.numParticipants > 0 ? await lk.livekit.listParticipants(room.name) : []
      return {
        id: room.name,
        game: note.game,
        host: note.host,
        link: note.link,
        people: people.map((p) => p.name || p.identity),
        maxSeats: room.maxParticipants || MAX_SEATS,
        createdAt: Number(room.creationTime),
      }
    }),
  )

  const list = tables.filter((t) => t !== null).sort((a, b) => b.createdAt - a.createdAt) // newest first
  return Response.json({ tables: list }, noStore)
}

export async function POST(request: Request): Promise<Response> {
  const lk = connect()
  if (!lk) return notConfigured()

  const body = (await request.json().catch(() => ({}))) as { game?: unknown; host?: unknown; link?: unknown }
  const host = typeof body.host === 'string' ? body.host.trim() : ''
  // With a pasted link, the game's name is the link's domain (we work it out
  // ourselves rather than trusting the browser).
  const pasted = body.link === undefined ? null : checkLink(body.link)
  const game = pasted ? pasted.domain : typeof body.game === 'string' ? body.game.trim() : ''
  if ((body.link !== undefined && !pasted) || (!pasted && !SAFE.test(game)) || !SAFE.test(host)) {
    return Response.json({ error: 'Invalid game, link or name' }, { status: 400 })
  }

  const existing = (await lk.livekit.listRooms()).filter((r) => r.name.startsWith(PREFIX))
  if (existing.length >= MAX_TABLES) {
    return Response.json({ error: 'Too many tables right now, please join one' }, { status: 429 })
  }

  const id = PREFIX + randomUUID().slice(0, 8)
  const note: TableNote = pasted ? { game, host, link: pasted.link } : { game, host }
  await lk.livekit.createRoom({
    name: id,
    metadata: JSON.stringify(note),
    maxParticipants: MAX_SEATS, // LiveKit refuses a 7th person
    emptyTimeout: 60, // closed after 60 s if nobody ever sits down
    departureTimeout: 20, // closed 20 s after the last person leaves
  })

  return Response.json({ id, hostKey: hostKeyFor(id, lk.secret) }, noStore)
}

export async function DELETE(request: Request): Promise<Response> {
  const lk = connect()
  if (!lk) return notConfigured()

  const params = new URL(request.url).searchParams
  const id = params.get('id') ?? ''
  const key = params.get('key') ?? ''
  const expected = hostKeyFor(id, lk.secret)
  const allowed =
    id.startsWith(PREFIX) && key.length === expected.length && timingSafeEqual(Buffer.from(key), Buffer.from(expected))
  if (!allowed) return Response.json({ error: 'Only whoever started the table can delete it' }, { status: 403 })

  await lk.livekit.deleteRoom(id) // everyone at the table is disconnected
  return Response.json({ ok: true }, noStore)
}
