// Cobalt Trace is an opt-in design (docs/decisions/0003): the default design must not change unless the
// page asks for it. On 2026-12-02 the layer was first merged unscoped, so it replaced the whole site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ROOT = "html[data-design='cobalt-trace']";

test('every Cobalt Trace selector is scoped to the opt-in attribute', () => {
  const css = readFileSync('src/css/cobalt-trace.css', 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    '',
  );
  const loose: string[] = [];
  for (const m of css.matchAll(/([^{}]+)\{/g)) {
    const prelude = m[1].trim();
    if (prelude.startsWith('@')) continue;
    for (const selector of prelude.split(',').map((s) => s.trim())) {
      if (!selector.startsWith(ROOT)) loose.push(selector);
    }
  }
  assert.deepEqual(
    loose,
    [],
    'these selectors would restyle the default design',
  );
});

test('the design is chosen before the first render', () => {
  const source = readFileSync('src/index.tsx', 'utf8');
  const choose = source.indexOf('applyDesignChoice();');
  assert.ok(choose > 0, 'index.tsx must call applyDesignChoice()');
  assert.ok(
    choose < source.indexOf('render('),
    'applyDesignChoice() must run before render()',
  );
});

test('the address and the remembered choice pick the design', () => {
  const source = readFileSync('src/design-choice.ts', 'utf8');
  assert.match(
    source,
    /if \(asked === 'default'\) return null;/,
    '?design=default must turn the opt-in design off',
  );
  assert.match(
    source,
    /DESIGNS\.includes\(asked\)/,
    'an unknown ?design value must be ignored',
  );
});
