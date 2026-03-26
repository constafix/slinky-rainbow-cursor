# Slinky Rainbow Cursor

Interactive canvas app with a rainbow spring that follows the cursor.

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL shown by Wrangler.

## Deploy to Cloudflare Pages

1. Login to Cloudflare:

```bash
npx wrangler login
```

2. Deploy preview:

```bash
npm run deploy
```

3. Deploy production (fixed Pages project name):

```bash
npm run deploy:prod
```

If `slinky-rainbow-cursor` Pages project does not exist yet, create it in Cloudflare Pages dashboard first (or deploy once with `npm run deploy` and accept prompts).

## Alternative: Git integration in Pages dashboard

If you deploy through Git:
- Framework preset: `None`
- Build command: *(leave empty)*
- Build output directory: `.`
