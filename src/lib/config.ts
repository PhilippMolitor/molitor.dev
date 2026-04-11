import {
  PUBLIC_ICLOUD_ALBUM_ID,
  PUBLIC_PLAUSIBLE_SCRIPT_SRC,
  PUBLIC_SITE_HOST,
} from '$env/static/public';

export const IS_LIVE = import.meta.env.PROD === true;
export const SITE_HOST = PUBLIC_SITE_HOST || 'localhost:5173';

export const PLAUSIBLE_SCRIPT_SRC = PUBLIC_PLAUSIBLE_SCRIPT_SRC || undefined;

export const ICLOUD_ALBUM_ID = (PUBLIC_ICLOUD_ALBUM_ID ?? '').trim();
