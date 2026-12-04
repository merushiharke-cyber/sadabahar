# सदाबहार

A browser radio for retro music with Sunny and Rain moods that adapts to the visitor's country.

## Run it

1. Copy your images and the rain sound into `public/` (see `public/PUT-YOUR-IMAGES-HERE.txt`).
2. `npm install`
3. `npm run dev` and open http://localhost:3000

## Test other countries locally

Your dev server has no geo header, so force a country in the URL:

- http://localhost:3000/?country=JP
- http://localhost:3000/?country=US
- http://localhost:3000/?country=BR

Use the country menu in the header to switch like a visitor would (it saves a cookie).

## How the country is picked

1. `?country=XX` in the URL (for testing)
2. The visitor's own choice from the header menu (cookie)
3. The host's geo header (`x-vercel-ip-country` on Vercel, `cf-ipcountry` on Cloudflare)
4. The region in the browser language (for example `en-IN`)
5. Rest of the world

## Add a country

Open `lib/country.js`, copy one block in `COUNTRIES`, and change the code and values. The picker, the page copy and the music search update by themselves.
Put country-specific backgrounds in the optional `images` field.

## Music

`app/api/songs/route.js` uses Apple's free iTunes Search API, which returns 30-second previews.
If you already have a working `/api/songs` that returns full songs, keep yours. It only needs to
return `{ songs: [{ title, artist, image, audio }] }` and accept `?q=` and `?country=`.
Always test that your songs play from the countries you target, since some are region-locked.

## Deploy

Vercel adds the country header automatically. Any other host needs to send one of the headers above.
