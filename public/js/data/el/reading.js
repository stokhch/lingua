// Чтение греческих слов русскими буквами для новичков: νερό → нэро́, ευχαριστώ → эфхаристо́.
// Правила — как в уроках «Старт»: ου → у, αι → э, ει/οι/υι → и, αυ/ευ → ав/эв (перед глухими — аф/эф),
// μπ/ντ/γκ → б/д/г в начале слова и мб/нд/нг в середине, τσ → ц, τζ → дз, γ перед е/и — «й».
// θ условно пишем «с», δ — «д» (как в уроках). Ударная гласная получает знак ударения.
const ACUTE = '́';
const NORM = { 'ά': 'α', 'έ': 'ε', 'ή': 'η', 'ί': 'ι', 'ό': 'ο', 'ύ': 'υ', 'ώ': 'ω', 'ΐ': 'ϊ', 'ΰ': 'ϋ' };
const ONE = { α: 'а', β: 'в', γ: 'г', δ: 'д', ε: 'э', ζ: 'з', η: 'и', θ: 'с', ι: 'и', κ: 'к', λ: 'л', μ: 'м', ν: 'н', ξ: 'кс', ο: 'о', π: 'п', ρ: 'р', σ: 'с', ς: 'с', τ: 'т', υ: 'и', φ: 'ф', χ: 'х', ψ: 'пс', ω: 'о', ϊ: 'и', ϋ: 'и' };
const VOICELESS = new Set([...'θκξπστφχψς']);
const FRONT = /^(ε|η|ι|υ|αι|ει|οι)/;
const IOTA_NEXT = { α: 'я', ο: 'йо', ω: 'йо', ε: 'е' }; // γιαγιά → яйя́ (после «й»)

function readWord(word) {
  // буквы и отметка ударения: [{ ch, st }]
  const cs = [];
  for (const ch of word.toLowerCase().normalize('NFC')) {
    if (NORM[ch]) cs.push({ ch: NORM[ch], st: !'ΐΰ'.includes(ch) }), (('ΐΰ'.includes(ch)) && (cs.at(-1).st = true));
    else if (ch === ACUTE && cs.length) cs.at(-1).st = true;
    else cs.push({ ch, st: false });
  }
  const s = cs.map(c => c.ch).join(''), st = i => !!cs[i]?.st;
  let out = '', i = 0;
  const v = (ru, stressed) => { out += stressed ? ru + ACUTE : ru; };
  while (i < s.length) {
    const two = s.slice(i, i + 2), nx = s[i + 2], start = i === 0;
    // гласные из двух букв (ϊ, ϋ с диерезисом сюда не попадают)
    const sep = st(i); // ά-ι, ό-ι: ударение на первой букве — читаются раздельно (τσάι → ца́и)
    if (two === 'ου' && !sep) { v('у', st(i) || st(i + 1)); i += 2; continue; }
    if (two === 'αι' && !sep) { v('э', st(i) || st(i + 1)); i += 2; continue; }
    if ((two === 'ει' || two === 'οι' || two === 'υι') && !sep) {
      const stressed = st(i) || st(i + 1);
      if (IOTA_NEXT[nx] && !stressed && out.endsWith('й')) { out = out.slice(0, -1); v(IOTA_NEXT[nx], st(i + 2)); i += 3; continue; }
      v('и', stressed); i += 2; continue;
    }
    if ((two === 'αυ' || two === 'ευ') && !sep) {
      v(two[0] === 'α' ? 'а' : 'э', st(i) || st(i + 1));
      out += !nx || VOICELESS.has(nx) ? 'ф' : 'в'; i += 2; continue;
    }
    // согласные из двух букв
    if (two === 'μπ') { out += start ? 'б' : 'мб'; i += 2; continue; }
    if (two === 'ντ') { out += start ? 'д' : 'нд'; i += 2; continue; }
    if (two === 'γκ') { out += start ? 'г' : 'нг'; i += 2; continue; }
    if (two === 'γγ') { out += 'нг'; i += 2; continue; }
    if (two === 'γχ') { out += 'нх'; i += 2; continue; }
    if (two === 'γξ') { out += 'нкс'; i += 2; continue; }
    if (two === 'τσ') { out += 'ц'; i += 2; continue; }
    if (two === 'τζ') { out += 'дз'; i += 2; continue; }
    const ch = s[i];
    if (ch === 'γ' && FRONT.test(s.slice(i + 1))) {
      // γι + гласная → я, йо: γιαγιά → яйя́, γεια → я
      const rest = s.slice(i + 1);
      const m = rest.match(/^(ι|ει)(α|ο|ω|ε)/);
      if (m && !st(i + 1) && !(m[1] === 'ει' && st(i + 2))) { v(IOTA_NEXT[m[2]], st(i + 1 + m[1].length)); i += 1 + m[0].length; continue; }
      if (s[i + 1] === 'ε') { v('е', st(i + 1)); i += 2; continue; } // γένος → е́нос
      out += 'й'; i++; continue;
    }
    if (ONE[ch]) { if ('αεηιουωϊϋ'.includes(ch)) v(ONE[ch], st(i)); else out += ONE[ch]; i++; continue; }
    out += ch; i++;
  }
  // безударное «иа» → «ия»: οικογένεια → икоэ́ния
  return out.replace(/иа(?!\u0301)/g, 'ия');
}
export function translitRu(text) {
  return String(text ?? '').split(/([^Α-Ωα-ωΆ-Ώά-ώϊϋΐΰ́]+)/).map(p => /[α-ωά-ώΑ-Ω]/.test(p) ? readWord(p) : p).join('');
}

// Названия букв — их произносит озвучка, когда в уроке нажимают на букву
const NAMES = 'άλφα βήτα γάμμα δέλτα έψιλον ζήτα ήτα θήτα γιώτα κάππα λάμδα μι νι ξι όμικρον πι ρο σίγμα ταυ ύψιλον φι χι ψι ωμέγα'.split(' ');
export const LETTER_NAMES = {};
[...'αβγδεζηθικλμνξοπρστυφχψω'].forEach((ch, i) => { LETTER_NAMES[ch] = NAMES[i]; LETTER_NAMES[ch.toUpperCase()] = NAMES[i]; });
LETTER_NAMES['ς'] = 'σίγμα';
