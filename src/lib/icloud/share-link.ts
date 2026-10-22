/** Base62 charset used by Apple’s V3 shared-album tokens. */
const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

export type ParsedIcloudShareLink = {
  /** Host for the first sharedstreams request, e.g. `p120-sharedstreams.icloud.com`. */
  host: string;
  /** Origin including scheme, e.g. `https://p120-sharedstreams.icloud.com`. */
  origin: string;
  /** Path segment after the host (hash without optional `;photoGuid`). */
  token: string;
  /** Decoded partition number from the token. */
  serverPartition: number;
  /** Optional photo deep-link guid. */
  photoGuid: string | null;
};

function base62ToInt(chars: string): number {
  let n = 0;
  for (const c of chars) {
    const i = BASE62.indexOf(c);
    if (i < 0) {
      throw new Error(`invalid base62 character in share token: ${c}`);
    }
    n = n * 62 + i;
  }
  return n;
}

function partitionHost(partition: number, rootDomain = 'icloud.com'): string {
  const padded = partition < 10 ? `0${partition}` : String(partition);
  return `p${padded}-sharedstreams.${rootDomain}`;
}

/** Strip URL / hash wrappers down to the raw token Apple puts after `#`. */
export function extractShareToken(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  try {
    if (trimmed.includes('://') || trimmed.startsWith('//')) {
      const url = new URL(trimmed.startsWith('//') ? `https:${trimmed}` : trimmed);
      if (url.hash.length > 1) return url.hash.slice(1);
    }
  } catch {
    // not a URL — treat as raw token below
  }

  if (trimmed.startsWith('#')) return trimmed.slice(1);
  const hashIdx = trimmed.indexOf('#');
  if (hashIdx >= 0) return trimmed.slice(hashIdx + 1);
  return trimmed;
}

function parseV3(tokenWithGuid: string): ParsedIcloudShareLink {
  const version = tokenWithGuid[0];
  if (!version || !'ABCD'.includes(version)) {
    throw new Error(`unsupported V3 share token version: ${version ?? '(empty)'}`);
  }

  const partitionChars = version === 'A' ? tokenWithGuid.slice(1, 2) : tokenWithGuid.slice(1, 3);
  if (!partitionChars) {
    throw new Error('share token missing partition');
  }

  const serverPartition = base62ToInt(partitionChars);
  let token = tokenWithGuid;
  let photoGuid: string | null = null;
  const semi = tokenWithGuid.indexOf(';');
  if (semi >= 0) {
    photoGuid = tokenWithGuid.slice(semi + 1) || null;
    token = tokenWithGuid.slice(0, semi);
  }

  const host = partitionHost(serverPartition);
  return {
    host,
    origin: `https://${host}`,
    token,
    serverPartition,
    photoGuid,
  };
}

function parseV2(tokenWithGuid: string): ParsedIcloudShareLink {
  // `#v2;partition;streamGuid;dsid;photoGuid`
  const parts = tokenWithGuid.split(';');
  const partitionRaw = parts[1];
  const dsid = parts[3];
  if (!partitionRaw || !dsid) {
    throw new Error('invalid v2 share token');
  }
  const serverPartition = Number.parseInt(partitionRaw, 10);
  if (!Number.isFinite(serverPartition)) {
    throw new Error(`invalid v2 partition: ${partitionRaw}`);
  }
  const photoGuid = parts[4] || null;
  const host = partitionHost(serverPartition);
  return {
    host,
    origin: `https://${host}`,
    token: dsid,
    serverPartition,
    photoGuid,
  };
}

/**
 * Parse an iCloud shared-album share URL or raw hash token into the API host + path token.
 * Matches Apple’s `Photos.V3EnvironmentHandler` / `V2EnvironmentHandler`.
 */
export function parseIcloudShareLink(input: string): ParsedIcloudShareLink {
  const raw = extractShareToken(input);
  if (!raw) {
    throw new Error('empty iCloud share token');
  }

  if (raw.startsWith('v2;') || raw.match(/^v2;/i)) {
    return parseV2(raw);
  }

  if (/^[ABCD]/.test(raw)) {
    return parseV3(raw);
  }

  throw new Error(`unrecognized iCloud share token format: ${raw.slice(0, 12)}…`);
}
