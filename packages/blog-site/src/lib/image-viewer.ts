interface Size {
  width: number;
  height: number;
}

/** Opening a picture for less than this gain looks like nothing happened. */
const WORTH_OPENING = 1.2;

/**
 * The size a picture opens at, or null when it would not get larger.
 *
 * It is never drawn past its own pixels. When fitting it to the screen gives
 * no gain (a wide chart on a phone), it fills the height and scrolls sideways.
 */
export function openedSize(
  file: Size,
  shown: { width: number },
  room: Size,
): (Size & { scrolls: boolean }) | null {
  const at = (scale: number, scrolls: boolean) => ({
    width: Math.round(file.width * scale),
    height: Math.round(file.height * scale),
    scrolls,
  });
  const gains = (size: Size) => size.width >= shown.width * WORTH_OPENING;

  const fitted = at(
    Math.min(1, room.width / file.width, room.height / file.height),
    false,
  );
  if (gains(fitted)) return fitted;

  const tall = at(Math.min(1, room.height / file.height), true);
  if (gains(tall)) return tall;
  const own = at(1, true);
  return gains(own) ? own : null;
}
