'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../js/checkers-comparator.js'), 'utf8');
const corpus = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/witnesses.json'), 'utf8'));

function fixture(fetch) {
  const elements = new Map();
  function element(key) {
    if (!elements.has(key)) elements.set(key, {
      innerHTML: '', textContent: '', className: '', hidden: false, value: '',
      addEventListener() {}, focus() {}
    });
    return elements.get(key);
  }
  const scope = { querySelector: element, dataset: {}, addEventListener() {} };
  const context = { window: {}, document: { baseURI: 'https://fixture.invalid/', getElementById: () => scope }, URL, fetch };
  vm.createContext(context);
  vm.runInContext(source, context);
  context.window.TransComp.init(scope);
  return { api: context.window.TransComp, element };
}
const flush = () => new Promise(resolve => setImmediate(resolve));
async function show(f, verse) {
  f.element('#tc-search').value = verse;
  f.api.search();
  await flush();
}
function card(html, key) {
  const match = html.match(new RegExp('<article[^>]*data-layer="' + key + '"[\\s\\S]*?</article>'));
  assert.ok(match, 'card present: ' + key);
  return match[0];
}

(async () => {
  // Original example has three illustrative texts but not a verified manuscript.
  const f = fixture(async () => ({ ok: true, json: async () => corpus }));
  await show(f, 'Берешит 1:1');
  const hebrew = f.element('[data-tc-grid="hebrew"]').innerHTML;
  assert.match(card(hebrew, 'tm'), /data-evidence-state="illustrative"/);
  assert.match(card(hebrew, 'tm'), /демонстрационный корпус проекта/);
  for (const key of ['qumran', 'samaritan']) {
    const text = card(hebrew, key);
    assert.match(text, /data-evidence-state="unavailable"/);
    assert.match(text, /Нет проверенных данных/);
    assert.match(text, /проверенная транскрипция не представлены/);
    assert.doesNotMatch(text, /[\u0590-\u05ff]/, 'no fabricated Hebrew transcription');
    assert.doesNotMatch(text, /tc-text/);
  }
  assert.match(card(hebrew, 'qumran'), /DSS/);
  assert.match(card(hebrew, 'samaritan'), /SP/);
  assert.match(card(f.element('[data-tc-grid="ancient"]').innerHTML, 'lxx'), /illustrative/);
  assert.match(card(f.element('[data-tc-grid="modern"]').innerHTML, 'synodal'), /illustrative/);
  assert.match(f.element('#tc-analysis-note').textContent, /не доказывает совпадение/);
  assert.equal(f.element('#tc-analysis-badge').textContent, 'Нет данных для вывода');
  assert.equal(f.element('#tc-divergence-rows').hidden, true);
  assert.match(f.element('#tc-bars').innerHTML, /3\/8/);
  assert.match(f.element('#tc-bars').innerHTML, /5\/8/);
  assert.match(f.element('#tc-bars').innerHTML, /0\/8/);
  assert.equal(f.element('[data-tc-count="hebrew"]').textContent, '1/3');
  assert.equal(f.element('[data-tc-legend="hebrew"]').hidden, true);

  // Existing corpus note can be opened directly without pretending to be a
  // loaded textual witness. Raw witness fields are not promoted to transcripts.
  await show(f, 'Дварим 32:8');
  const noteHebrew = f.element('[data-tc-grid="hebrew"]').innerHTML;
  assert.match(card(noteHebrew, 'tm'), /data-evidence-state="unavailable"/);
  assert.match(card(noteHebrew, 'qumran'), /data-evidence-state="unavailable"/);
  assert.match(f.element('#tc-analysis-note').textContent, /вывод не верифицированы/);
  assert.equal(f.element('#tc-analysis-badge').textContent, 'Непроверенные заметки');
  assert.match(f.element('#tc-divergence-rows').innerHTML, /Непроверенные заметки/);
  assert.match(f.element('#tc-bars').innerHTML, /8\/8/);
  assert.match(f.element('#tc-status').textContent, /без проверенного текста/);
  assert.equal(f.element('#tc-results').hidden, false);

  await show(f, 'unknown verse');
  assert.equal(f.element('#tc-results').hidden, true);
  assert.equal(f.element('#tc-placeholder').hidden, false);

  // A failed note fetch does not invent agreement; subsequent search retries.
  let attempts = 0;
  const failure = fixture(async () => {
    if (++attempts === 1) throw Error('fixture unavailable');
    return { ok: true, json: async () => corpus };
  });
  await show(failure, 'Берешит 1:1');
  assert.match(failure.element('#tc-analysis-note').textContent, /Не удалось загрузить/);
  assert.equal(failure.element('#tc-results').hidden, false);
  await show(failure, 'Дварим 32:8');
  assert.equal(attempts, 2);
  assert.match(failure.element('#tc-analysis-note').textContent, /не верифицированы/);
  console.log('OK: comparator evidence states, note-only search, coverage and retry');
})().catch(error => { console.error(error); process.exitCode = 1; });
