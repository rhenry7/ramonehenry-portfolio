# ramonehenry.work

Portfolio site for Ramone Henry, styled as a 1995-era desktop: teal wallpaper, draggable icons, bevelled windows, a taskbar and a Start menu. Built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
```

If a build stops with a Next.js security notice, upgrade Next.js (`npm install next@<patched> eslint-config-next@<patched>`, versions pinned exactly in `package.json`) rather than skipping it.

## How the site works

- **Desktop** (`src/components/desktop/desktop.tsx`): icons, windows, taskbar, Start menu and the right-click "Arrange Icons" menu.
  - Each project gets a folder icon.
  - Digital Illustration (on the desktop) and Paintings (inside the Misc folder) are image galleries.
  - The **Recycle Bin** holds smaller games.
  - GitHub and LinkedIn open in a new tab.
- **Icon layout:** `DEFAULT_LAYOUT` in `desktop.tsx` sets where icons sit on first visit (768 px and wider). Positions are fractions of the screen, `[across, down]` from 0 to 1, so the layout keeps its shape on any screen size. Phones get a simple column.
  - Visitors can drag icons. Their layout is saved in their own browser (`src/components/desktop/use-icon-drag.ts`).
  - Right-click the desktop → Arrange Icons returns to the default layout.
- **Windows** (`window.tsx`): drag by the title bar; minimize, maximize and close; Escape closes the top one. On phones every window fills the screen.
- **Project windows** (`contents.tsx`): two columns, scrollable text on the left and an image viewer on the right (`carousel.tsx`: arrows, arrow keys, swipe).
  - A project with no images shows its text across a narrower window.
  - Opening a project sets the address to `/work/<slug>`, so each project has a shareable link.
- **Icons** (`icons.tsx`): pixel-art SVGs drawn for this site. The Recycle Bin uses an image, `public/icons/recycle-bin.png`.
- **Look:** colors, bevels, buttons, scrollbars and the system-font stack (Tahoma / Geneva) are in `src/app/globals.css`.

## Editing content

All text, links and images live in **`src/content/site.ts`**:

- **`profile`:** name, title, intro, links.
- **`projects`:** the desktop folders. Each has text sections, optional diagrams (`src/components/diagram.tsx`) and images.
  - Each project's address is `/work/<slug>`, so keep a slug unchanged once the link is shared.
  - The image viewer shows `gallery` if it's set, otherwise `cover` plus any section images. Images without a `src` are skipped.
- **`designWork`:** images in the Digital Illustration window, in order.
- **`recycleBin`:** the Recycle Bin games. Each has a description, a Play button link, an optional code link and one screenshot.
- **`experience`, `skills`:** kept for reference; not shown on the site right now.

### Adding images

1. Put the file in `public/images/`. Keep images around 1400–1800 px on the long side; most are 50–400 KB.
2. Reference it in `site.ts` with its shape as `ratio` (width ÷ height), for example:
   ```ts
   { src: "/images/music-01.jpg", alt: "Popular feed", label: "Popular feed", ratio: 812 / 1400 }
   ```
   `label` is the caption in the viewer and `alt` is the description for screen readers.

### Résumé

Replace `public/Ramone_Henry_Resume.pdf` with an updated PDF using the same filename. The site doesn’t link to it; share `/Ramone_Henry_Resume.pdf` directly.

## Deploy (Vercel) and connect the domain

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project**, import the repo, keep the default settings.
3. Under **Settings → Domains**, add `ramonehenry.work` and `www.ramonehenry.work`.
4. The domain's DNS is managed at Squarespace Domains (account.squarespace.com → Domains → ramonehenry.work → DNS):
   - Delete the Squarespace preset `A` records and the `www` `CNAME` to `ext-sq.squarespace.com`.
   - Add the records Vercel shows, usually `A @ → 76.76.21.21` and `CNAME www → cname.vercel-dns.com`.
   - Leave any `MX` / `TXT` email records alone.
5. Vercel issues HTTPS automatically once DNS updates.

## Notes

- Includes a sitemap, robots.txt, a generated social share image, a skip link and keyboard focus styles.
