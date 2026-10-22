import { ICLOUD_ALBUM_ID } from '$app/env/private';

import { json } from '@sveltejs/kit';

import { enrichPhotographyItemsWithThumbnailExif } from '#lib/components/photography/exif.js';

import { fetchIcloudAlbum } from '#lib/icloud/pipeline.js';

import type { RequestHandler } from './$types';

/** Live album. iCloud and thumbnail EXIF are fetched here so the browser never calls iCloud. */
export const GET: RequestHandler = async ({ fetch }) => {
  if (!ICLOUD_ALBUM_ID) {
    return json({ streamName: null, streamCtag: null, items: [] });
  }

  const album = await fetchIcloudAlbum(fetch, ICLOUD_ALBUM_ID, null);
  const items = await enrichPhotographyItemsWithThumbnailExif(album.items, fetch);

  return json({ ...album, items }, { headers: { 'cache-control': 'private, no-store' } });
};
