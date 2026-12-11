// JSON fetch that retries passing failures, for the build. One dropped connection
// or HTTP 500 among the ~600 requests a build makes used to fail the whole deploy.
// No imports: tested with node --test.

type Options = {
  attempts?: number; // total tries, including the first
  delayMs?: number; // wait before the first retry; doubles each time
  fetchFn?: (url: string) => Promise<Response>;
  sleep?: (ms: number) => Promise<void>;
};

/** Worth another try: no answer, rate limited, or a server error. A 4xx will not change. */
function retryable(status: number): boolean {
  return status === 429 || status >= 500;
}

export async function fetchJsonWithRetry<T>(url: string, options: Options = {}): Promise<T> {
  const {
    attempts = 3,
    delayMs = 1000,
    fetchFn = (u) => fetch(u),
    sleep = (ms) => new Promise<void>((r) => setTimeout(r, ms)),
  } = options;
  let lastError: Error = new Error(`Could not load ${url}`);
  for (let i = 0; i < attempts; i++) {
    if (i > 0) await sleep(delayMs * 2 ** (i - 1));
    let res: Response;
    try {
      res = await fetchFn(url);
    } catch (err) {
      lastError = new Error(`Could not load ${url}: ${(err as Error).message}`);
      continue;
    }
    if (res.ok) return (await res.json()) as T;
    lastError = new Error(`Could not load ${url}: HTTP ${res.status}`);
    if (!retryable(res.status)) break;
  }
  throw lastError;
}
