export { cn } from 'cn'

export function capitalizeWord(word: string) {
  if (!word) return word
  return word.charAt(0).toLocaleUpperCase() + word.slice(1)
}

export function titleCaseLine(line: string) {
  return line.split(' ').map(capitalizeWord).join(' ')
}
