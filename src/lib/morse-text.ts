export const morse: Record<string, string> = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
const reverse = new Map(Object.entries(morse).map(([character,code])=>[code,character]));
export function encodeMorse(value: string) {
  if (/[^a-z0-9\s]/i.test(value)) throw new Error('Use letters A–Z, digits 0–9 and whitespace only.');
  return value.trim().toUpperCase().split(/\s+/).filter(Boolean).map(word=>Array.from(word,c=>morse[c]).join(' ')).join(' / ');
}
export function decodeMorse(value: string) {
  return value.trim().replace(/\//g,' / ').split(/\s+/).filter(Boolean).map(code=>{
    if(code==='/') return ' ';
    const character=reverse.get(code);
    if(!character) throw new Error('Invalid Morse code token: '+code);
    return character;
  }).join('');
}
export function convertMorse(value: string) {
  return /^[.\-\s/]+$/.test(value.trim()) ? decodeMorse(value) : encodeMorse(value);
}
