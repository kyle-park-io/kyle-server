/*
  What the chat page says when a send fails. Kept apart from Chat.tsx, with
  no imports, so __tests__ can load it under node.
*/

/**
 * gRPC status codes grpc-web 1.5 gives when no answer came back from the
 * relay: UNKNOWN (2) for an HTTP 502 from the proxy, which is what a stopped
 * relay produces (script/server --disconnected, 2026-11-29), DEADLINE_EXCEEDED
 * (4) for a 504 and UNAVAILABLE (14) for a 503.
 */
const NO_ANSWER = new Set([2, 4, 14]);

/**
 * What the page says when a send fails. Before this the page showed nothing:
 * the button went back to Send Message and the text stayed, so a reader
 * could not tell a failed send from a slow one. The text is kept on failure,
 * so each message ends by pointing at the button again.
 */
export function failureText(error: unknown): string {
  const code = (error as { code?: unknown } | null)?.code;
  if (typeof code !== 'number' || NO_ANSWER.has(code)) {
    return 'Your message was not sent: the chat relay did not answer. Your text is still in the box; press Send Message again in a minute.';
  }
  return `Your message was not sent: the chat relay answered with an error (code ${code}). Your text is still in the box; press Send Message to try again.`;
}
