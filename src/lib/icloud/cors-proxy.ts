import { CORS_PROXY_URL_TEMPLATES } from './constants';

function buildProxyUrl(template: string, targetUrl: string): string {
  return template
    .replaceAll('{urlEncoded}', encodeURIComponent(targetUrl))
    .replaceAll('{url}', targetUrl);
}

function parseJsonFromProxyResponse(text: string): unknown {
  const parsed: unknown = JSON.parse(text);
  if (
    parsed &&
    typeof parsed === 'object' &&
    'contents' in parsed &&
    typeof (parsed as { contents: unknown }).contents === 'string'
  ) {
    const inner = (parsed as { contents: string }).contents;
    try {
      return JSON.parse(inner) as unknown;
    } catch {
      return parsed;
    }
  }
  return parsed;
}

export async function fetchJsonThroughCorsProxies(
  targetUrl: string,
  init: RequestInit,
  fetchImpl: typeof fetch = fetch,
): Promise<unknown> {
  let lastError: unknown;
  const wantsBody = Boolean(init.method === 'POST' || init.body);

  for (const proxy of CORS_PROXY_URL_TEMPLATES) {
    try {
      const template = wantsBody ? proxy.post : proxy.get;
      const proxyUrl = buildProxyUrl(template, targetUrl);
      const r = await fetchImpl(proxyUrl, {
        method: wantsBody ? (init.method ?? 'POST') : 'GET',
        headers: init.headers,
        body: wantsBody ? init.body : undefined,
        mode: 'cors',
      });
      if (!r.ok) {
        lastError = new Error(`proxy HTTP ${r.status}`);
        continue;
      }
      const text = await r.text();
      return parseJsonFromProxyResponse(text);
    } catch (e) {
      lastError = e;
    }
  }

  if (lastError != null) {
    throw lastError instanceof Error ? lastError : new Error(String(lastError));
  }
  throw new Error('No CORS proxy completed this request.');
}

/**
 * Fetch binary data via CORS proxies only (never `fetch(targetUrl)` directly).
 */
export async function fetchArrayBufferThroughCorsProxies(
  targetUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ArrayBuffer> {
  let lastError: unknown;
  for (const proxy of CORS_PROXY_URL_TEMPLATES) {
    const proxyUrl = buildProxyUrl(proxy.raw, targetUrl);
    try {
      const r = await fetchImpl(proxyUrl, { method: 'GET', mode: 'cors' });
      if (!r.ok) {
        lastError = new Error(`proxy HTTP ${r.status}`);
        continue;
      }
      return await r.arrayBuffer();
    } catch (e) {
      lastError = e;
    }
  }

  if (lastError != null) {
    throw lastError instanceof Error ? lastError : new Error(String(lastError));
  }
  throw new Error('No CORS proxy returned a successful response.');
}
