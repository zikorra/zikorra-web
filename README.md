# Zikorra — Website

Public website for **Zikorra**, Nigeria's managed home and property service platform. Connects customers and property owners with verified artisans for repairs, maintenance, inspections, and property care — with clear quotes, documented progress, and payment released only after job confirmation.

Visitors can book a service on the site: they pick a service, describe the job, sign in with their phone and send the request to the Zikorra API. The apps are not out yet, so app download links still open a waitlist.

Built with [Next.js](https://nextjs.org) (App Router) and [Tailwind CSS](https://tailwindcss.com).

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Booking and the service lists talk to the Zikorra API. In development it defaults to `http://localhost:4000/api/v1`, so run the API locally or set `NEXT_PUBLIC_ZIKORRA_API_URL` in `.env.local` (see `.env.example`). Pointing it at production makes every sign-up and request you send real.

Other scripts:

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

## Stack

- **Next.js 16** (App Router) — see `AGENTS.md` before assuming any API works the way you remember; this version has breaking changes from older training data. Docs are vendored at `node_modules/next/dist/docs/`.
- **React 19**
- **Tailwind CSS v4** — theme tokens (brand color, fonts) are defined in `app/globals.css` via `@theme inline`, not a `tailwind.config.js`.
- **lucide-react** for icons that aren't custom brand assets.
- **next/font/local** — bundled variable Geist is the site-wide default; its SIL license is in `app/fonts/OFL.txt`.

## Project structure

```
app/
  layout.tsx             Root layout, fonts, metadata, analytics
  page.tsx               Homepage: assembles the sections in display order
  globals.css            Tailwind import and theme tokens
  components/
    Hero.tsx             Hero copy, floating tools, categories, photo strip
    HeroNav.tsx          Site header and navigation
    HowItHelps.tsx       Customer and artisan app cards
    TrustFeatures.tsx    Verification, booking, and payment highlights
    ServiceCategories.tsx  "Different jobs" section with the rotating service wheel
    ServiceWheel.tsx     The wheel; each service links to its booking page
    Testimonials.tsx     Customer review cards
    Faq.tsx              Animated FAQ accordion
    HowItWorks.tsx       Experience accordion and illustration
    FindHelp.tsx         Service pills linking to booking
    listedServices.ts    Live services for both lists, with a fallback if the API is down
    serviceLook.ts       Icon and colour for each service, matched by slug
    ContactSection.tsx   Patterned contact banner
    Footer.tsx           Footer navigation and waitlist dialog
    WaitlistForm.tsx     Email/phone capture form
  services/
    page.tsx             /services: every bookable service
    [slug]/page.tsx      /services/<slug>: the booking page for one service
    RequestForm.tsx      Job details, address and photos for a request
    AuthPanel.tsx        Phone sign-up, sign-in and OTP
  api/
    session/             Keeps the sign-in refresh token in an httpOnly cookie
    geocode/             Looks up typed addresses (Google key stays on the server)
  lib/
    config.ts            API URL and app store links
    api-client.ts        Browser calls to the Zikorra API and sign-in handling
    catalog.ts           Fetches the service catalog (refreshed every 60 seconds)
public/
  icons/                 Brand, category, and trust icons
  images/                Hero, app mockups, experience, and contact artwork
```

## Adding/replacing images

Image slots are wired to fixed paths under `public/images/` and `public/icons/` — drop a file in with the expected name and it appears automatically, no code changes needed. Ask before adding a new slot so the filename/aspect-ratio convention stays consistent.

A couple of format notes learned the hard way:

- **Prefer real vector SVGs for small icons, PNG/JPG for photos.** Figma will sometimes export an "SVG" that's actually a giant raster image (megabytes) wrapped in SVG tags when the layer has an image fill or unflattened effect — check the file size after exporting; a real vector icon should be a few KB at most.
- Card-style UI exports (e.g. `how-it-helps/*.png`) are rendered with `object-contain`, not `object-cover`, so they won't get cropped if the aspect ratio is slightly off — but matching the export's actual pixel dimensions in the component avoids letterboxing.

## Notes

- App download links open the waitlist dialog until store URLs are available.
- The waitlist form submits email or phone details to the configured service and handles success and failure states.
- The homepage is a single scrolling document (`app/page.tsx`); booking lives under `/services`. The header is `HeroNav.tsx`.
- Service names come from the API, but their icons don't yet: `serviceLook.ts` picks one by slug, with a wrench for anything it doesn't recognise. Add a rule there when a new kind of service goes live.
- Social profile URLs are configured in `app/lib/social.ts`; legal footer items remain placeholders until their destination URLs are supplied.

## SEO and deployment

See [the SEO implementation report](docs/seo-implementation.md) for route inventory, verification results, preview-indexing policy and Search Console setup. Public environment placeholders are in `.env.example`. Vercel production is indexable by default; other production hosts require `SEO_ALLOW_INDEXING=true` at build time. Keep previews and staging non-indexable.
