/**
 * Sends a form to Swypro.
 *  - endpoint '' (test mode): nothing leaves the browser. Resolves with { test: true }
 *    so the interface can say plainly that the message was NOT sent.
 *  - otherwise: POSTs to the configured endpoint (Swypro Worker or FormSubmit) and
 *    resolves only when the service confirms delivery. Any other outcome throws a
 *    human-readable error, so the UI never shows success it did not get.
 */
export type SendResult = { test: boolean; id?: string };

export async function sendToSwypro(endpoint: string, data: FormData, timeoutMs = 25000): Promise<SendResult> {
  if (!endpoint) {
    await new Promise((r) => setTimeout(r, 500));
    return { test: true };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: 'POST',
      body: data,
      headers: { Accept: 'application/json' },
      signal: ctrl.signal,
    });
  } catch (e) {
    throw new Error(
      (e as Error).name === 'AbortError'
        ? 'The request took too long. Please check your connection and try again.'
        : 'We could not reach our message service. Please check your connection and try again.',
    );
  } finally {
    clearTimeout(timer);
  }
  let body: { success?: string | boolean; message?: string; error?: string; id?: string } = {};
  try {
    body = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (res.status === 429) throw new Error('Too many messages were sent from this connection. Please wait a few minutes and try again.');
  const ok = res.ok && (body.success === true || body.success === 'true');
  if (!ok) {
    const reason = body.error || body.message;
    throw new Error(reason ? `Your message was not sent: ${reason}` : 'Your message was not sent. Please try again in a moment.');
  }
  return { test: false, id: body.id };
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
