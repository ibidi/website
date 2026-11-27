# ibidi.dev

Personal portfolio and blog of **İhsan Baki Doğan**, built with Next.js 16, TypeScript, Tailwind CSS, MDX, and deployed on Cloudflare Workers.

## Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4, Magic UI
- **Content:** Content Collections (MDX)
- **Deployment:** Cloudflare Workers (`@opennextjs/cloudflare`)

## Getting Started

```bash
git clone https://github.com/ibidi/website.git
cd website
npm install
npm run dev
```

No environment variables are required for local development.

## Now Playing (Last.fm)

The homepage shows the tracks currently scrobbled to your Last.fm account (Spotify, YouTube Music, Apple Music, etc. all feed into Last.fm). To enable it:

1. Create an API app at [last.fm/api/account/create](https://www.last.fm/api/account/create).
2. Copy `.env.example` to `.env.local` and fill in your API key and username.
3. For Cloudflare Workers, set the same values as secrets:
   ```bash
   npx wrangler secret put LASTFM_API_KEY
   npx wrangler secret put LASTFM_USERNAME
   ```
4. Connect your music sources to Last.fm (Spotify has a native integration; YouTube Music and others work via the *Web Scrobbler* browser extension).

The widget stays hidden until both values are set. Responses are cached for 30 seconds to respect Last.fm rate limits, and the browser refreshes every 30 seconds while the tab is visible.

There is also a dedicated `/music` page with the live widget, scrobble count, and top artists. On the homepage, a 🟢/🔴 indicator next to the name shows whether something is playing, with the current track title when active.

## Deployment

```bash
npm run deploy
```

## Versions

- **v3.1 (Current):** Minimal portfolio & MDX blog on Cloudflare Workers, with a Last.fm-powered Now Playing widget
- **v2 / v2.1:** Previous Next.js 16 portfolio & API-driven build (`git checkout v2.1`)
- **v1:** Legacy Nuxt.js & Vue version (`git checkout v1`)

## Links

- **Website:** [ibidi.dev](https://ibidi.dev)
- **GitHub:** [github.com/ibidi](https://github.com/ibidi)
- **LinkedIn:** [linkedin.com/in/ibidi](https://linkedin.com/in/ibidi)
- **X:** [x.com/ihsanbakidogan](https://x.com/ihsanbakidogan)
- **Email:** [ihsanbakidogann@gmail.com](mailto:ihsanbakidogann@gmail.com)
