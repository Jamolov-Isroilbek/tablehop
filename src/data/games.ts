// Games offered in "Start a table", and colours for people's avatars.

export type GameChoice = { name: string; description: string; letter: string; color: string }

export const gameChoices: GameChoice[] = [
  { name: 'Skribbl', description: 'Draw and guess', letter: 'S', color: '#B5532A' },
  { name: 'Codenames', description: 'Teams, word clues', letter: 'C', color: '#191919' },
  { name: 'Gartic Phone', description: 'Drawing telephone', letter: 'G', color: '#2F7A4F' },
  { name: 'Trivia', description: 'Quick quiz', letter: 'T', color: '#8A6D1F' },
]

// Colours for avatars and seat dots, picked by position.
export const personColors = ['#2B59C3', '#B5532A', '#2F7A4F', '#6B4FA8', '#8A6D1F', '#A63D62']
