// Games offered in "Start a table", and colours for people's avatars.

export type GameChoice = {
  name: string
  description: string
  letter: string
  color: string
  url: string // where "Open game" takes you (the game runs on its own website)
}

// Links to be double-checked in #14 (game links spike).
export const gameChoices: GameChoice[] = [
  { name: 'Skribbl', description: 'Draw and guess', letter: 'S', color: '#B5532A', url: 'https://skribbl.io/' },
  { name: 'Codenames', description: 'Teams, word clues', letter: 'C', color: '#191919', url: 'https://codenames.game/' },
  { name: 'Gartic Phone', description: 'Drawing telephone', letter: 'G', color: '#2F7A4F', url: 'https://garticphone.com/' },
  { name: 'Trivia', description: 'Quick quiz (PopSauce)', letter: 'T', color: '#8A6D1F', url: 'https://jklm.fun/' },
]

// The game's website, or null if we don't know it (e.g. a pasted link, #14).
export function gameUrl(gameName: string): string | null {
  return gameChoices.find((g) => g.name === gameName)?.url ?? null
}

// Colours for avatars and seat dots, picked by position.
export const personColors = ['#2B59C3', '#B5532A', '#2F7A4F', '#6B4FA8', '#8A6D1F', '#A63D62']
