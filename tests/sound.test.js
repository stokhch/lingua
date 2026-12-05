// Кнопка звука в шапке: выключает фанфары, музыку, возгласы Кирпи и автоматическую озвучку,
// а кнопки «Прослушать» продолжают звучать.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const js = f => readFileSync(new URL(`../public/js/${f}`, import.meta.url), 'utf8');

test('в шапке есть кнопка звука, она переключает store.state.mute', () => {
  const app = js('app.js');
  assert.match(app, /id="hud-sound"/);
  assert.match(app, /\$\('#hud-sound'\)\.onclick = toggleSound/);
  assert.match(app, /function toggleSound\(\)[\s\S]*?s\.mute = true; hush\(\); stopTune\(\);/);
});

test('автоматическая озвучка молчит при выключенном звуке, кнопки «Прослушать» — нет', () => {
  assert.match(js('speech.js'), /export const autoSpeak = \(text, rate\) => \(muted\(\) \? false : speak\(text, rate\)\)/);
  for (const f of readdirSync(new URL('../public/js/views/', import.meta.url))) {
    const src = js(`views/${f}`);
    // speak( сразу после рендера или ответа — только через autoSpeak; прямой speak( — в обработчиках нажатий
    for (const line of src.split('\n')) {
      if (!/(^|[^a-zA-Z])speak\(/.test(line)) continue;
      if (/import/.test(line) || /^\s*speak\(stage/.test(line)) continue; // метод-упражнение «speak»
      assert.match(line, /onclick|closest\(|=> speak\(|return speak\(/, `${f}: «${line.trim().slice(0, 90)}» — автоматическая озвучка должна идти через autoSpeak`);
    }
  }
});

test('праздничная музыка не играет при выключенном звуке', () => {
  assert.match(js('holiday-card.js'), /if \(store\.state\?\.mute\) return toast\(/);
});
