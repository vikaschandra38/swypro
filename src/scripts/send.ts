/**
 * Sends a form to Swypro's inbox through FormSubmit's AJAX endpoint.
 * Resolves only when FormSubmit confirms delivery; otherwise throws with a
 * human-readable message so the UI never claims success it did not get.
 */
export async function sendToSwypro(endpoint: string, data: FormData, timeoutMs = 25000): Promise<void> {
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
  let body: { success?: string | boolean; message?: string } = {};
  try {
    body = await res.json();
  } catch {
    /* non-JSON response */
  }
  const ok = res.ok && (body.success === true || body.success === 'true');
  if (!ok) {
    throw new Error(body.message ? `Your message was not sent: ${body.message}` : 'Your message was not sent. Please try again in a moment.');
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
