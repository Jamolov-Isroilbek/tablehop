// Fake data so we can build and see the layout. Replaced by live tables in #6.

export type Table = {
  id: string
  game: string
  vibe: string
  host: string
  people: string[] // names of people seated (fake for now)
  maxSeats: number
}

export type GameChoice = { name: string; description: string; letter: string; color: string }

export const fakeTables: Table[] = [
  { id: 't14', game: 'Skribbl', vibe: 'Chill, English', host: 'Mira', people: ['Mira', 'Leo', 'Sana'], maxSeats: 6 },
  { id: 't9', game: 'Codenames', vibe: 'Teams of 2', host: 'Rubi', people: ['Rubi', 'Tomas', 'Nina'], maxSeats: 6 },
  { id: 't3', game: 'Gartic Phone', vibe: 'Silly', host: 'Jo', people: ['Jo', 'Ali'], maxSeats: 5 },
  { id: 't21', game: 'Chess', vibe: '1 vs 1', host: 'Pavel', people: ['Pavel', 'Hanna'], maxSeats: 2 },
  { id: 't5', game: 'Skribbl', vibe: 'German', host: 'Max', people: ['Max', 'Ola'], maxSeats: 5 },
  { id: 't7', game: 'Trivia', vibe: 'Any language', host: 'Dana', people: ['Dana'], maxSeats: 6 },
]

export const gameChoices: GameChoice[] = [
  { name: 'Skribbl', description: 'Draw and guess', letter: 'S', color: '#B5532A' },
  { name: 'Codenames', description: 'Teams, word clues', letter: 'C', color: '#191919' },
  { name: 'Gartic Phone', description: 'Drawing telephone', letter: 'G', color: '#2F7A4F' },
  { name: 'Trivia', description: 'Quick quiz', letter: 'T', color: '#8A6D1F' },
]

// Colours for avatars and seat dots, picked by position.
export const personColors = ['#2B59C3', '#B5532A', '#2F7A4F', '#6B4FA8', '#8A6D1F', '#A63D62']
