export type CorsProxyDefinition = {
  get: string;
  post: string;
  binary: string;
};

export const ICLOUD_SHARED_STREAMS_ORIGIN = 'https://p120-sharedstreams.icloud.com';

export const CORS_PROXY_URL_TEMPLATES = [
  // in-house deployment of cors-anywhere
  {
    get: 'https://passthrough.molitor.dev/{url}',
    post: 'https://passthrough.molitor.dev/{url}',
    binary: 'https://passthrough.molitor.dev/{url}',
  },
  // only as a last resort fallback
  {
    get: 'https://api.allorigins.win/get?url={urlEncoded}',
    post: 'https://api.allorigins.win/get?url={urlEncoded}',
    binary: 'https://api.allorigins.win/raw?url={urlEncoded}',
  },
] as const satisfies readonly CorsProxyDefinition[];
