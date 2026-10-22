import { defineEnvVars } from '@sveltejs/kit/env';

function optionalString(value: string | undefined): string | undefined {
  const trimmed = value?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : undefined;
}

export const variables = defineEnvVars({
  ICLOUD_ALBUM_ID: {
    description: 'iCloud shared album link or token. Server only.',
    schema: (value: string | undefined) => (value ?? '').trim(),
  },
  IMPRINT_CONTACT_EMAIL: {
    description: 'Contact email, drawn as an image on the imprint page. Server only.',
    schema: (value: string | undefined) => (value ?? '').trim(),
  },
  PUBLIC_PLAUSIBLE_SCRIPT_SRC: {
    public: true,
    description: 'Plausible analytics script URL.',
    schema: optionalString,
  },
  PUBLIC_SITE_HOST: {
    public: true,
    description: 'Public site host, without a scheme.',
    schema: (value: string | undefined) => optionalString(value) ?? 'localhost:5173',
  },
});
