import type { PhotographyItem } from '$lib/photography/types';

import { ICLOUD_SHARED_STREAMS_ORIGIN } from './constants';
import { fetchJson } from './cors-proxy';
import type { WebasseturlsResponse, WebstreamPhoto, WebstreamResponse } from './types';

function dateFromWebstreamField(value: string | number | undefined): Date | undefined {
  if (value == null) return undefined;
  if (typeof value === 'number' && Number.isFinite(value)) {
    const ms = value > 1e12 ? value : value * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  if (typeof value === 'string') {
    const t = value.trim();
    if (!t) return undefined;
    const d = new Date(t);
    return Number.isNaN(d.getTime()) ? undefined : d;
  }
  return undefined;
}

function numericDerivativeKeys(derivatives: WebstreamPhoto['derivatives']): number[] {
  return Object.keys(derivatives)
    .map((k) => Number.parseInt(k, 10))
    .filter((n) => Number.isFinite(n));
}

/** Prefer ~385px long edge for grid thumbnails; else smallest available derivative. */
export function pickThumbnailChecksum(photo: WebstreamPhoto): string | undefined {
  const { derivatives } = photo;
  const d385 = derivatives['385'];
  if (d385?.checksum) return d385.checksum;
  const keys = numericDerivativeKeys(derivatives);
  if (keys.length === 0) return undefined;
  const min = Math.min(...keys);
  return derivatives[String(min)]?.checksum;
}

/** Largest numeric key = full-size derivative for lightbox. */
export function pickFullChecksum(photo: WebstreamPhoto): string | undefined {
  const { derivatives } = photo;
  const keys = numericDerivativeKeys(derivatives);
  if (keys.length === 0) return undefined;
  const max = Math.max(...keys);
  return derivatives[String(max)]?.checksum;
}

export function buildCdnHref(
  locations: WebasseturlsResponse['locations'],
  item: WebasseturlsResponse['items'][string],
): string {
  const loc = locations[item.url_location];
  if (!loc?.hosts?.[0]) {
    throw new Error(`missing location ${item.url_location}`);
  }
  return `${loc.scheme}://${loc.hosts[0]}${item.url_path}`;
}

/** Filename from iCloud path like /S/…/DSCF1692.JPG?… */
export function titleFromAssetPath(urlPath: string): string | undefined {
  const m = urlPath.match(/\/([^/?]+\.[a-zA-Z0-9]+)(?:\?|$)/);
  return m?.[1]?.replace(/\.[^.]+$/, '');
}

export function mapPhotosToItems(
  photos: WebstreamPhoto[],
  asset: WebasseturlsResponse,
): PhotographyItem[] {
  const { locations, items } = asset;
  const result: PhotographyItem[] = [];

  for (const photo of photos) {
    const thumbCs = pickThumbnailChecksum(photo);
    const fullCs = pickFullChecksum(photo);
    if (!thumbCs || !fullCs) continue;

    const thumbItem = items[thumbCs];
    const fullItem = items[fullCs];
    if (!thumbItem || !fullItem) continue;

    const thumbnailUrl = buildCdnHref(locations, thumbItem);
    const originalUrl = buildCdnHref(locations, fullItem);

    const caption = (photo.caption ?? '').trim();
    let title = caption || 'Untitled';
    if (!caption) {
      const fromPath =
        titleFromAssetPath(fullItem.url_path) ?? titleFromAssetPath(thumbItem.url_path);
      if (fromPath) title = fromPath;
    }

    result.push({
      id: photo.photoGuid,
      title,
      image: { thumbnail: thumbnailUrl, original: originalUrl },
      metadata: { date: dateFromWebstreamField(photo.dateCreated) },
    });
  }

  return result;
}

export async function postSharedStreamsJson(
  fetchImpl: typeof fetch,
  albumId: string,
  pathSuffix: string,
  body: unknown,
): Promise<unknown> {
  const url = `${ICLOUD_SHARED_STREAMS_ORIGIN}/${albumId}/${pathSuffix}`;
  return fetchJson(
    url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    },
    fetchImpl,
  );
}

export async function fetchWebstream(
  fetchImpl: typeof fetch,
  albumId: string,
  streamCtag: string | null,
): Promise<WebstreamResponse> {
  const data = await postSharedStreamsJson(fetchImpl, albumId, 'sharedstreams/webstream', {
    streamCtag,
  });
  return data as WebstreamResponse;
}

export async function fetchWebasseturls(
  fetchImpl: typeof fetch,
  albumId: string,
  photoGuids: string[],
): Promise<WebasseturlsResponse> {
  const data = await postSharedStreamsJson(fetchImpl, albumId, 'sharedstreams/webasseturls', {
    photoGuids,
  });
  return data as WebasseturlsResponse;
}

export type IcloudAlbumResult = {
  streamName?: string;
  streamCtag?: string;
  items: PhotographyItem[];
};

export async function fetchIcloudAlbum(
  fetchImpl: typeof fetch,
  albumId: string,
  streamCtag: string | null = null,
): Promise<IcloudAlbumResult> {
  if (!albumId.trim()) {
    return { items: [] };
  }

  const web = await fetchWebstream(fetchImpl, albumId, streamCtag);
  const photos = web.photos ?? [];
  const guids = photos.map((p) => p.photoGuid);
  if (guids.length === 0) {
    return { streamName: web.streamName, streamCtag: web.streamCtag, items: [] };
  }

  const asset = await fetchWebasseturls(fetchImpl, albumId, guids);
  const items = mapPhotosToItems(photos, asset);

  return {
    streamName: web.streamName,
    streamCtag: web.streamCtag,
    items,
  };
}
