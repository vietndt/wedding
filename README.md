# Wedding Invitation

A single-page, bilingual wedding invitation built with Next.js, React, and Tailwind CSS.

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Customize

Edit all names, dates, venue details, copy, timeline entries, FAQ items, and gallery names in `src/config/wedding.ts`.

Add photos to `public/images/` using these filenames. Images automatically fill their section responsively, so no width or height values are required:

- `cover.jpg`, `hero.jpg`, `venue.jpg`
- `couple.gif` for the animated couple portrait
- `story-1.jpg` through `story-4.jpg`
- `gallery-1.jpg` through `gallery-9.jpg`

Missing photos automatically display an editable dashed placeholder.

To use full image URLs, set a value in `wedding.photos` in `src/config/wedding.ts`, for example:

```ts
hero: "https://example.com/my-couple-photo.jpg",
```

`PhotoSlot` also accepts a direct `url` or `src` prop:

```tsx
<PhotoSlot name="hero" url="https://example.com/my-couple-photo.jpg" />
```


## Deploy

```bash
npm run build
```

The generated app can be deployed directly to Vercel or Netlify.
