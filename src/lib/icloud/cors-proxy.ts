import { CORS_PROXY_URL_TEMPLATES } from './constants';

function buildProxyUrl(template: string, targetUrl: string): string {
  return template
    .replaceAll('{urlEncoded}', encodeURIComponent(targetUrl))
    .replaceAll('{url}', targetUrl);
}

function parseJson(text: string): unknown {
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

type ProxyDef = (typeof CORS_PROXY_URL_TEMPLATES)[number];

async function withProxyFallback<T>(
  attempt: (proxy: ProxyDef) => Promise<T>,
  emptyFailureMessage: string,
): Promise<T> {
  let lastError: unknown;
  for (const proxy of CORS_PROXY_URL_TEMPLATES) {
    try {
      return await attempt(proxy);
    } catch (e) {
      lastError = e;
    }
  }

  if (lastError != null) {
    throw lastError instanceof Error ? lastError : new Error(String(lastError));
  }
  throw new Error(emptyFailureMessage);
}

export async function fetchJson(
  targetUrl: string,
  init: RequestInit,
  fetchImpl: typeof fetch = fetch,
): Promise<unknown> {
  const wantsBody = Boolean(init.method === 'POST' || init.body);

  return withProxyFallback(async (proxy) => {
    const template = wantsBody ? proxy.post : proxy.get;
    const proxyUrl = buildProxyUrl(template, targetUrl);
    const r = await fetchImpl(proxyUrl, {
      method: wantsBody ? (init.method ?? 'POST') : 'GET',
      headers: init.headers,
      body: wantsBody ? init.body : undefined,
      mode: 'cors',
    });
    if (!r.ok) {
      throw new Error(`proxy HTTP ${r.status}`);
    }
    const text = await r.text();
    return parseJson(text);
  }, 'No CORS proxy completed this request.');
}

export async function fetchArrayBuffer(
  targetUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<ArrayBuffer> {
  return withProxyFallback(async (proxy) => {
    const proxyUrl = buildProxyUrl(proxy.binary, targetUrl);
    const r = await fetchImpl(proxyUrl, { method: 'GET', mode: 'cors' });
    if (!r.ok) {
      throw new Error(`proxy HTTP ${r.status}`);
    }
    return await r.arrayBuffer();
  }, 'No CORS proxy returned a successful response.');
}
