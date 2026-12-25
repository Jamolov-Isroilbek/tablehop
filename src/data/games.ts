// Games offered in "Start a table", and how to find a table's game link.

export type GameChoice = {
  name: string
  description: string
  letter: string
  color: string
  url: string // where "Open game" takes you (the game runs on its own website)
  // The site allows being shown inside our page (an <iframe>). Tested 2026-12-25:
  // Gartic Phone refuses (X-Frame-Options), the others load.
  embeddable: boolean
}

// Links to be double-checked in #14 (game links spike).
export const gameChoices: GameChoice[] = [
  { name: 'Skribbl', description: 'Draw and guess', letter: 'S', color: '#B5532A', url: 'https://skribbl.io/', embeddable: true },
  { name: 'Codenames', description: 'Teams, word clues', letter: 'C', color: '#191919', url: 'https://codenames.game/', embeddable: true },
  { name: 'Gartic Phone', description: 'Drawing telephone', letter: 'G', color: '#2F7A4F', url: 'https://garticphone.com/', embeddable: false },
  { name: 'Trivia', description: 'Quick quiz (PopSauce)', letter: 'T', color: '#8A6D1F', url: 'https://jklm.fun/', embeddable: true },
]

// Where a table's "Open game" goes: the pasted link, or the listed game's website.
export function gameUrl(table: { game: string; link?: string }): string | null {
  return table.link ?? gameChoices.find((g) => g.name === table.game)?.url ?? null
}

// Can this table's game be shown inside our page? Pasted links: unknown, so no.
export function canEmbed(table: { game: string; link?: string }): boolean {
  return !table.link && (gameChoices.find((g) => g.name === table.game)?.embeddable ?? false)
}

// "https://www.skribbl.io/?room=x" → "skribbl.io" (what we show for a pasted link).
export function shortDomain(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '')
}

// What the user typed → a full https link, or null if it isn't one.
// "skribbl.io" is accepted and becomes "https://skribbl.io".
export function cleanLink(input: string): string | null {
  const text = input.trim()
  try {
    const url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`)
    return url.protocol === 'https:' && url.hostname.includes('.') && text.length <= 300 ? url.href : null
  } catch {
    return null
  }
}
