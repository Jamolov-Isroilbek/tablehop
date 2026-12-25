// How a person's avatar looks: initials + a colour. The same name always
// gets the same initials and colour, on the cards, the left column and the
// floating window.

const personColors = ['#2B59C3', '#B5532A', '#2F7A4F', '#6B4FA8', '#8A6D1F', '#A63D62']

// "Mira" → "MI", "Quiet Otter" → "QO", "Guest 619" → "G6"
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return (parts.length > 1 ? parts[0]![0]! + parts[1]![0]! : name.slice(0, 2)).toUpperCase()
}

// Pick a colour from the name (a simple checksum of its letters).
export function colorFor(name: string): string {
  let sum = 0
  for (const ch of name) sum = (sum + ch.codePointAt(0)!) % 1000
  return personColors[sum % personColors.length]!
}
