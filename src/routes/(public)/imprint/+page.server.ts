import { IMPRINT_CONTACT_EMAIL } from '$app/env/private';

import { rasterizeText } from '#lib/text-image/raster.js';

import type { PageServerLoad } from './$types';

/** Drawn once per process. The address is read when the server starts. */
const contactEmailImage: Promise<string | null> = IMPRINT_CONTACT_EMAIL
  ? rasterizeText(IMPRINT_CONTACT_EMAIL).then(
      (png) => `data:image/png;base64,${png.toString('base64')}`,
    )
  : Promise.resolve(null);

export const load: PageServerLoad = async () => {
  return { contactEmailImage: await contactEmailImage };
};
