/** The server is a project of its own, so that the exam questions and the database stay out of this public code. */
const SERVER = import.meta.env.VITE_API ?? 'https://cloud-in-motion-api.vercel.app';

/** Why a request failed: what the server said, or 'offline' when it did not answer. */
export class ApiError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

export async function call<T>(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
  { keepalive = false, token }: { keepalive?: boolean; token?: string } = {},
): Promise<T> {
  let answer: Response;
  try {
    answer = await fetch(`${SERVER}/api/${path}`, {
      method,
      // The session token of a signed-in person. There are no cookies.
      headers: token ? { authorization: `Bearer ${token}` } : undefined,
      body: body === undefined ? undefined : JSON.stringify(body),
      // Lets the last answers go out while the page closes.
      keepalive,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(20_000),
    });
  } catch {
    throw new ApiError('offline');
  }
  const said = await answer.json().catch(() => null);
  if (!answer.ok || !said) throw new ApiError(said?.error ?? 'server');
  return said as T;
}

export const codeOf = (e: unknown) => (e instanceof ApiError ? e.code : 'server');
