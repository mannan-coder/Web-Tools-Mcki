export function rot13(value: string): string {
  return value.replace(/[a-z]/gi, character => {
    const base = character <= 'Z' ? 65 : 97;
    return String.fromCharCode((character.charCodeAt(0) - base + 13) % 26 + base);
  });
}
