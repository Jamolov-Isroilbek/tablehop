// The live list of tables (a Vue "composable", like useVoiceRoom).
// Asks our server (api/tables.ts) every few seconds which tables exist,
// and lets you start or delete one.
import { ref, onMounted, onBeforeUnmount } from 'vue'

export type Table = {
  id: string // also the LiveKit room name, e.g. "table-3f9a1c2e"
  game: string
  host: string // name of whoever started it
  link?: string // pasted game link (then `game` is its short domain, e.g. "skribbl.io")
  people: string[] // names of people seated right now
  maxSeats: number
}

const REFRESH_EVERY_MS = 5000

export function useTables() {
  const tables = ref<Table[]>([])
  const loading = ref(true) // true until the first answer arrives
  const error = ref('')

  async function refresh() {
    try {
      const res = await fetch('/api/tables')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not load tables')
      tables.value = data.tables
      error.value = ''
    } catch (e) {
      error.value = `Could not load tables (${(e as Error).message})`
    } finally {
      loading.value = false
    }
  }

  // Start a table. Returns its id and the secret "host key" that lets only us delete it.
  async function create(game: string, host: string, link?: string): Promise<{ id: string; hostKey: string }> {
    const res = await fetch('/api/tables', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ game, host, link }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? 'Could not start the table')
    await refresh() // show the new table right away
    return data
  }

  async function remove(id: string, hostKey: string) {
    const query = new URLSearchParams({ id, key: hostKey })
    const res = await fetch(`/api/tables?${query}`, { method: 'DELETE' })
    if (!res.ok) throw new Error((await res.json()).error ?? 'Could not delete the table')
    await refresh()
  }

  // Refresh every few seconds, but not while the tab is hidden (saves requests).
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    refresh()
    timer = setInterval(() => {
      if (!document.hidden) refresh()
    }, REFRESH_EVERY_MS)
  })
  onBeforeUnmount(() => clearInterval(timer))

  return { tables, loading, error, refresh, create, remove }
}
