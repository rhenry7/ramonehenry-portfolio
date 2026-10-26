# ramonehenry.work

Portfolio site for Ramone Henry, built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS 4.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (all pages prerender statically)
```

## Editing content

All text, links, and images live in **`src/content/site.ts`**. You shouldn't need to touch components to update the site.

- **Profile and intro:** `profile`
- **Projects and case studies:** `projects`. The first project is the featured one on the homepage. Each project gets a page at `/work/<slug>`.
- **Experience, skills, design grid:** `experience`, `skills`, `designWork`

### Swapping placeholder images

Every image without a `src` renders as a labeled, hatched placeholder in the right shape. To replace one:

1. Put the file in `public/images/` (e.g. `public/images/jukebox-cover.jpg`).
2. Add `src` to the matching entry in `site.ts`:
   ```ts
   cover: { src: "/images/jukebox-cover.jpg", alt: "AI Music Recs app screens", label: "...", ratio: 16 / 10 },
   ```
3. Keep `ratio` the same as your image's shape (width ÷ height) to avoid cropping. `next/image` handles resizing and modern formats.

| Placeholder label | Where it appears | Suggested size |
| --- | --- | --- |
| POS rewrite — cover | Featured card + case study | 1600×1000 (no confidential screens) |
| AI Music Recs — app screens | Card + case study | 1600×1000 |
| Review + recommendation screens | Music case study | 1600×900 |
| AI D&D — gameplay terminal | Card + case study | 1600×1000 |
| Sample play session | D&D case study | 1600×900 |
| FatFowl — gameplay still | Card + case study | 1600×1000 |
| Animation frames / sprite sheet | FatFowl case study | 1600×900 |
| Typography, Illustration, Logos, Animation, Painting, Mobile UX/UI | Design background grid | 800×1000 |

### Résumé

Replace `public/Ramone_Henry_Resume.pdf` with an updated PDF using the same filename.

## Deploy to Vercel

1. Push this folder to a new GitHub repo.
2. In Vercel, choose **Add New → Project**, import the repo, and keep the default settings.
3. Under **Settings → Domains**, add `ramonehenry.work` and `www.ramonehenry.work`, then update the DNS records at your registrar as Vercel instructs. Remove the old Squarespace DNS records at the same time.

## Notes

- Fonts (Inter, Instrument Serif, JetBrains Mono) are self-hosted in `src/fonts`, so builds don't depend on Google Fonts.
- Light and dark mode follow the visitor's system setting. Colors are tokens in `src/app/globals.css`.
- Includes a sitemap, robots.txt, a generated social share image, a skip link, and focus styles.
