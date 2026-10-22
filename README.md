# molitor.dev

## Development

1. Install mise-en-place:

```bash
curl https://mise.run | sh
```

2. Install tools via mise:

```bash
mise activate
mise install
```

3. Install dependencies and run the development server:

```bash
pnpm install
pnpm dev
```

`compose.yaml` is for local dependency containers. None are required yet.

## Deployment

Coolify builds `compose.prod.yaml`. In the Coolify compose settings, set that file path, then attach the public domain to the `web` service on container port `3000`. Coolify's proxy terminates TLS.

The image trusts `x-forwarded-proto` and `x-forwarded-host`, which Coolify's proxy sends.

Set these in Coolify:

- `PUBLIC_SITE_HOST` — host only, such as `molitor.dev`
- `PUBLIC_PLAUSIBLE_SCRIPT_SRC` — optional analytics script URL
- `ICLOUD_ALBUM_ID` — iCloud shared album link or token
- `IMPRINT_CONTACT_EMAIL` — contact email, drawn as an image on the imprint page
