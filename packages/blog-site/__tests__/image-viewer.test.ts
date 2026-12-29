import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openedSize } from '../src/lib/image-viewer.ts';

const desktop = { width: 1440, height: 850 };
const phone = { width: 390, height: 700 };

test('a picture shown smaller than its file opens at its own size', () => {
  assert.deepEqual(
    openedSize({ width: 928, height: 528 }, { width: 464 }, desktop),
    { width: 928, height: 528, scrolls: false },
  );
});

test('a picture larger than the screen is fitted inside it', () => {
  const size = openedSize(
    { width: 3000, height: 1500 },
    { width: 720 },
    desktop,
  );
  assert.deepEqual(size, { width: 1440, height: 720, scrolls: false });
});

// Fitting a wide chart to a phone gives back the picture the reader pressed.
test('a wide picture on a phone fills the height and scrolls sideways', () => {
  const size = openedSize({ width: 1200, height: 630 }, { width: 358 }, phone);
  assert.deepEqual(size, { width: 1200, height: 630, scrolls: true });
});

test('a tall picture on a phone opens at a width that scrolls', () => {
  const size = openedSize({ width: 928, height: 1112 }, { width: 358 }, phone);
  assert.ok(size && size.width > 358 * 1.2 && size.scrolls);
});

test('a picture that cannot get larger does not open', () => {
  assert.equal(
    openedSize({ width: 596, height: 318 }, { width: 596 }, desktop),
    null,
  );
  assert.equal(
    openedSize({ width: 640, height: 400 }, { width: 600 }, desktop),
    null,
  );
});
