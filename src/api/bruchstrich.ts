/* Brüche mit Buchstaben im Text: «2n/3», «(n+4)/2» oder «12/(4n)» bekommen einen richtigen Bruchstrich.
   Mindestens ein Buchstabe muss dabei sein, darum bleiben «1/2», «km/h» und «Kinder/Jugendliche», wie sie sind. */
const TEIL = String.raw`\([^()/]*\)|\d*[a-z][²³⁴⁵⁶]?|\d+`
const BRUCH = new RegExp(String.raw`(?<![\p{L}\d)/|{])(${TEIL})\/(${TEIL})(?![\p{L}\d/²³⁴⁵⁶])`, 'gu')
const ohneKlammer = (t: string) => t.replace(/^\((.*)\)$/, '$1')
/** Schreibt die Brüche so um, wie BruchText sie liest: {Zähler|Nenner} */
export const mitBruchstrich = (text: string) => text.replace(BRUCH, (ganz, z: string, n: string) => (/[a-z]/.test(z + n) ? `{${ohneKlammer(z)}|${ohneKlammer(n)}}` : ganz))
export const hatBruch = (text: string) => /\{[^|{}]+\|[^|{}]+\}/.test(mitBruchstrich(text))
