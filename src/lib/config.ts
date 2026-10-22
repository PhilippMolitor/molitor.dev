import { PUBLIC_PLAUSIBLE_SCRIPT_SRC, PUBLIC_SITE_HOST } from '$app/env/public';

export const IS_LIVE = import.meta.env.PROD === true;
export const SITE_HOST = PUBLIC_SITE_HOST;

export const PLAUSIBLE_SCRIPT_SRC = PUBLIC_PLAUSIBLE_SCRIPT_SRC;
