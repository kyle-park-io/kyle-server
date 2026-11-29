import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// This package is CommonJS, so node will not load src/chat/failure.ts as a
// module; compile the one file to ESM and import that.
const source = readFileSync('src/chat/failure.ts', 'utf8');
const js = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const { failureText } = (await import(
  `data:text/javascript,${encodeURIComponent(js)}`
)) as { failureText: (error: unknown) => string };

test('a relay that did not answer says so and points at the button', () => {
  // 2 is what grpc-web 1.5 reports for the proxy's 502 when the relay is down
  for (const code of [2, 4, 14]) {
    const text = failureText({
      code,
      message: 'Http response at 400 or 500 level',
    });
    assert.match(text, /not sent: the chat relay did not answer/);
    assert.match(text, /press Send Message/);
  }
  assert.match(failureText(new Error('boom')), /did not answer/);
});

test('an error answer from the relay gives its code', () => {
  assert.match(failureText({ code: 13 }), /answered with an error \(code 13\)/);
});

test('the chat page shows the failure instead of only logging it', () => {
  const page = readFileSync('src/chat/Chat.tsx', 'utf8');
  assert.match(page, /setSendError\(failureText\(error\)\)/);
  assert.match(page, /class="chat-error" role="alert"/);
});
