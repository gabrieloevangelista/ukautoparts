# Premium car parts store

Next.js store for premium makes. Customers find parts by chassis, engine or symptom and send one enquiry.

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Store at http://localhost:3210 |
| `npm test` | Catalogue, fitment, basket and forum tests, including the forum database migration on an in-memory Postgres |
| `npm run lint` / `npm run typecheck` / `npm run build` | Checks and production build |
| `npm run estudio` | 3D studio at http://localhost:3211. Opening the page re-renders every image in `public/pecas` |
| `npm run kits` | Rebuilds the three kit pictures (`kit-*.webp` in `public/pecas`) from the part renders. Run it after the studio re-renders the parts |

## Where to change things
- **Name, logo, WhatsApp, email, company details:** `src/data/shop.ts`. Empty values stay hidden. Search engines are blocked until `name` is set.
- **Parts and prices:** `src/data/products.ts`. `price` is in pence including VAT, and `null` shows "Price on request".
- **Makes, chassis and engines:** `src/data/vehicles.ts`. Entries with `source: "added"` were not in the client's research and need a technical review.
- **Colours and type:** variables at the top of `src/app/globals.css`.
- **Part images:** 3D models in `scripts/estudio/pecas.js`.
- **Kits:** the "Kits" category in `src/data/products.ts`. Each kit lists `includes` (what is in the box) and the engines it fits. They show a typical UK price from eBay UK listings (`src/data/prices.ts`) until the shop sets its own, and the contents need a check by someone who knows the parts before the shop quotes them. Kit pictures are made by `scripts/kits.mjs` from the shop's own renders.

## Registration lookup
Copy `.env.example` to `.env.local` and fill in the keys. Without them, customers are asked to choose their car by hand.

- **DVLA** returns make, year, engine size and fuel, so the customer still picks the model.
- **DVSA MOT history** adds the model, so most cars are matched in one step.
- The registration is sent by POST and is never logged. It stays in the customer's browser.
- Matching rules are in `src/lib/registration.ts`. Cars or engines we do not list are never guessed.

Make logos in `public/logos` come from Simple Icons (CC0). The trademarks belong to the makers.

## Prices, reviews and orders
- **Guide prices:** `src/data/prices.ts` holds the median of matching new-part listings on eBay UK, December 2026. Set `price` in `products.ts` and it replaces the guide.
- **Reviews:** `src/data/reviews.ts` starts empty. Add genuine customer reviews only. The review form appears once `email` is set in `shop.ts`.
- **Orders:** the checkout (`/checkout`) asks for details, delivery and payment method, then opens WhatsApp (`whatsapp` in `shop.ts`) with the order written. Nothing is stored on the site.
- **Legal pages:** `/terms`, `/privacy`, `/cookies`, `/returns` and `/community-rules` are drafts written from what the site really does. Fill in `legalName`, `address`, `email`, `companyNumber`, `vatNumber` and `warranty` in `shop.ts`, then have a solicitor check them. The draft notice disappears once name, email and address are set.
- **Payment methods:** edit `payments` in `shop.ts`. It records a preference only; the site never takes card or bank details.
- **Postcodes:** `POST /api/postcode` uses postcodes.io, which is free and needs no key. Road names come from Photon (OpenStreetMap), only for an exact postcode match; the credit on the checkout is required.

## Community forum
A forum at `/forum`, one section per car in `vehicles.ts`. The known problems of each car (its own faults plus its engines') are pinned from the research data, so there is nothing to type in. Sign-up asks for a username (public), full name, phone, email (all three private) and a password typed twice, with an eye button to show it. Everyone can read. Signed-in members start threads, comment, press **I have this too**, and report posts. The administrator replies (marked **Shop reply**), hides, deletes, and works through reports at `/forum/moderation`.

**Two backends, one code path** (`src/lib/forum`):
- **Supabase (live site).** Auth for accounts with email confirmation, Postgres for content. Row level security is on for every table and the browser can only read visible posts. Every write goes through a server action that applies the language, link and rate-limit rules, then uses the service role key on the server.
- **Local file (this computer).** With no Supabase keys, `npm run dev` keeps accounts and posts in `.data/forum.json` (git-ignored). No email confirmation. The **first account created is the administrator**. It is never used in production unless `FORUM_BACKEND=local` is set. With no keys in production the forum says it is not switched on yet.

**Go live on Supabase** (the owner does the account steps):
1. Create a Supabase project at supabase.com in the London or an EU region (this shop uses London, `eu-west-2`, and `src/app/privacy/page.tsx` says so; change it if you ever move).
2. Apply `supabase/migrations/20261220120000_forum.sql`: either paste it into the SQL editor, or log in with `npx supabase login`, run `npx supabase link --project-ref <ref>` and then `npx supabase db push`. The CLI is a dev dependency and its settings live in `supabase/config.jsonc`, which already holds the Site URL, the `/auth/callback` redirect URLs and email confirmation. `npx supabase config push` sends them to the project. If `login` says "Invalid access token format", an old `SUPABASE_ACCESS_TOKEN` is set in Windows: clear it in that terminal with `$env:SUPABASE_ACCESS_TOKEN = ''`.
3. Authentication: Email provider on, **Confirm email** on. URL configuration: set the Site URL to the live address and add `<address>/auth/callback` to the redirect URLs. Supabase's built-in email sender is heavily rate limited, so add an SMTP provider before launch.
4. Project settings, API: copy the URL, anon key and service role key into `.env.local` (see `.env.example`) and into the host's environment settings. The service role key is a secret: never commit it or paste it into chat.
5. Sign up on the site with the owner's email, confirm it, then make that account the administrator by running this once in the SQL editor:
   `update public.forum_profiles set is_admin = true where id = (select id from auth.users where email = 'owner@example.com');`
6. Check: log in, start a thread, hide it, and check that a second account cannot open `/forum/moderation`.

**Rules and limits** (`src/lib/forum/content.ts`, `rate.ts`): titles 8 to 120 characters, posts 20 to 4,000, comments 2 to 2,000. Strong swearing and slurs are blocked (extend the list in `content.ts`). Links, email addresses and phone numbers are blocked for members, and the administrator may post links. Members wait 15 seconds between posts and get 3 new threads an hour, 8 comments per 10 minutes and 60 a day. Login, sign-up and reports are limited per IP address. A hidden field catches simple bots.

**Private details.** Full name and phone are stored on the member's profile. The public key cannot read those two columns (column-level grant, tested), and nothing in the site shows them.

**Cookies and privacy.** One strictly necessary login cookie, set only on sign-up or log-in (30 days). No analytics. The cookie, privacy, terms (section 12) and `/community-rules` pages describe this. They are drafts for a solicitor, including the Online Safety Act 2023 duties for a user-to-user service.

**Known limits.** The language filter is a starting list, not a guarantee, so read the reports. The IP limits count per server instance. Members cannot edit their posts. The Supabase side is covered by a test that runs the migration on an in-memory Postgres, but it has not yet been run against a real Supabase project.
