// Чтение немецких слов русскими буквами для новичков: Schule → шуле, Straße → штрасе, neu → ной.
// Правила — как в уроке «Алфавит и чтение»: sch → ш, tsch → ч, ch → х, ei → ай, ie → и, eu/äu → ой,
// st/sp в начале слова → шт/шп, z → ц, v → ф, w → в, j → й, s перед гласной → з, h после гласной не читается,
// звонкие b d g на конце оглушаются (Tag → так). Долготу гласных и ударение не показываем — оно обычно на первом слоге.
const VOW = 'aeiouäöüy';
const isV = c => !!c && VOW.includes(c);
const SOFT = { a: 'я', e: 'е', o: 'ё', u: 'ю' }; // ja → я, jung → юнг
const ONE = { a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'ф', w: 'в', x: 'кс', y: 'ю', z: 'ц', ä: 'э', ö: 'ё', ü: 'ю', ß: 'с' };
const DEVOICE = { б: 'п', д: 'т', г: 'к', з: 'с' };

function readWord(w) {
  const s = w.toLowerCase();
  let out = '', i = 0;
  const at = (k, str) => s.startsWith(str, k);
  while (i < s.length) {
    const ch = s[i], prev = s[i - 1], start = i === 0;
    if (at(i, 'tsch')) { out += 'ч'; i += 4; continue; }
    if (at(i, 'sch')) { out += 'ш'; i += 3; continue; }
    if (at(i, 'chs')) { out += 'кс'; i += 3; continue; }
    if (at(i, 'ch')) { out += 'х'; i += 2; continue; }
    if (start && (at(i, 'sp') || at(i, 'st'))) { out += s[i + 1] === 'p' ? 'шп' : 'шт'; i += 2; continue; }
    if (at(i, 'ei') || at(i, 'ai') || at(i, 'ey')) { out += 'ай'; i += 2; continue; }
    if (at(i, 'ie')) { out += 'и'; i += 2; continue; }
    if (at(i, 'eu') || at(i, 'äu')) { out += 'ой'; i += 2; continue; }
    if (at(i, 'au')) { out += 'ау'; i += 2; continue; }
    if (at(i, 'aa') || at(i, 'ee') || at(i, 'oo')) { out += ONE[ch] === 'е' && (start || isV(prev)) ? 'э' : ONE[ch]; i += 2; continue; }
    if (at(i, 'ck')) { out += 'к'; i += 2; continue; }
    if (at(i, 'qu')) { out += 'кв'; i += 2; continue; }
    if (at(i, 'ph')) { out += 'ф'; i += 2; continue; }
    if (at(i, 'th')) { out += 'т'; i += 2; continue; }
    if (at(i, 'tz')) { out += 'ц'; i += 2; continue; }
    if (at(i, 'dt')) { out += 'т'; i += 2; continue; }
    if (at(i, 'ss')) { out += 'сс'; i += 2; continue; }
    if (ch === 'h' && !start && isV(prev)) { i++; continue; } // Bahn → бан: h удлиняет гласную
    if (ch === 'j' && isV(s[i + 1]) && SOFT[s[i + 1]]) { out += SOFT[s[i + 1]]; i += 2; continue; }
    if (ch === 'j') { out += 'й'; i++; continue; }
    if (ch === 's' && isV(s[i + 1]) && (start || isV(prev) || 'lmnr'.includes(prev))) { out += 'з'; i++; continue; }
    if (ch === 'e' && (start || isV(prev))) { out += 'э'; i++; continue; }
    if (at(i, 'll')) { out += isV(s[i + 2]) ? 'лл' : 'ль'; i += 2; continue; } // hallo → халло, Ball → баль
    if (ch === 'l' && !isV(s[i + 1])) { out += 'ль'; i++; continue; }
    out += ONE[ch] ?? ch; i++;
  }
  // -ig на конце → «их» (richtig → рихтих), звонкие на конце оглушаются (Tag → так, Abend → абент)
  out = out.replace(/иг$/, 'их');
  const last = out.at(-1);
  if (DEVOICE[last] && !out.endsWith('нг')) out = out.slice(0, -1) + DEVOICE[last]; // -ung остаётся «унг»
  return out;
}
export function translitRu(text) {
  return String(text ?? '').split(/([^A-Za-zÄÖÜäöüß]+)/).map(p => /[A-Za-zÄÖÜäöüß]/.test(p) ? readWord(p) : p).join('');
}

// Названия букв — их произносит озвучка, когда в уроке нажимают на букву
const NAMES = 'A Be Ce De E Ef Ge Ha I Jot Ka El Em En O Pe Ku Er Es Te U Vau We Ix Ypsilon Zett'.split(' ');
export const LETTER_NAMES = { ä: 'Ä', ö: 'Ö', ü: 'Ü', ß: 'Eszett', Ä: 'Ä', Ö: 'Ö', Ü: 'Ü' };
[...'abcdefghijklmnopqrstuvwxyz'].forEach((ch, i) => { LETTER_NAMES[ch] = NAMES[i]; LETTER_NAMES[ch.toUpperCase()] = NAMES[i]; });
