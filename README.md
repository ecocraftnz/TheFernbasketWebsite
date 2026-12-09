# TheFernbasketWebsite

The public website for **The Fern Basket** — and the home of its privacy policy.

Static HTML/CSS, no build step. Serve it locally with:

```bash
cd public && python3 -m http.server 8000
```

## Files

Everything that gets published lives in `public/`. Nothing else does.

| Path | What it is |
| --- | --- |
| `public/chrome.css` | The chrome every page shares: tokens, fonts, top bar, logo mark, watermarks, footer, headings. Change these here, never in a page |
| `public/index.html` | The marketing page: links `chrome.css`, then its own `<style>` for the hero animation and content sections |
| `public/PrivacyPolicy/index.html` | The published privacy policy (version `2026-10-04`; the app records consents against that exact string, `POLICY_VERSION` in its `src/data/policy.ts`) |
| `public/TermsOfUse/index.html` | The published Terms of Use, at `/TermsOfUse/`, which the app's Premium screen links to (`TERMS_OF_USE_URL`). Published from the app repo's `TERMS_OF_USE.md`, naming the operator as fourB Collective Ltd, with no address |
| `public/delete-account/index.html` | How to delete an account, at `/delete-account/`, which the app's policy and Google Play point to |
| `public/consent.js` | The cookie notice and opt-in Google Analytics for the website. See "Website analytics (opt-in)" |
| `public/styles.css` | What long-form text needs (the policy layout, tables). Only the text pages link it, after `chrome.css` |
| `concepts/cards/template.html` | The source of the six "What the app does" card animations. `tools/build-cards.py` copies the hero's produce drawings and basket into it and writes both the prototype and the homepage's copy |
| `tools/build-cards.py` | Rebuilds the card animations after a change to the template: `python3 tools/build-cards.py`, then commit both outputs. Never edit the generated blocks in `index.html` by hand |
| `tools/check-chrome.mjs` | Fails if any page's top bar, watermarks, logo mark, footer or stylesheet links differ from the others. Run before every PR |
| `public/robots.txt` | Allows everything. Pure ASCII on purpose - see below |
| `public/sitemap.xml` | All four pages, with `lastmod` taken from git |
| `public/assets/walkthrough/*.png` | The eight walkthrough screenshots on the homepage, 600x1298, red outlines marking the tap |
| `public/assets/logo-mark.png` | The app's logo mark, copied from the app repo |
| `public/assets/favicon.png` | The app's favicon, copied from the app repo |
| `wrangler.jsonc` | Cloudflare Workers deployment config (not published) |

## Deployment

Deployed to Cloudflare **Workers** (not Pages) as a static-assets Worker named
`thefernbasketwebsite` — it must keep that name, or a deploy creates a second
Worker instead of updating the site. There is no `main` in `wrangler.jsonc`, so
no Worker script runs: Cloudflare serves `public/` directly and returns a plain
404 for anything that doesn't match a file.

**Keep non-site files out of `public/`.** Workers uploads the entire assets
directory and, unlike Pages, does not skip `.git` — so the directory is the
security boundary. That is the whole reason the site sits in `public/` rather
than at the repo root: a directory holding only the site cannot publish the git
history, this config, or a stray notes file by accident.

Builds run from `main`. Validate a config change without deploying:

```bash
npx wrangler@latest deploy --dry-run
```

It reports the assets directory it read and errors on an invalid config. The
file count it prints counts directories too, so it reads higher than the number
of site files - that is expected, not a sign that something stray got included.

## Edge configuration lives in the Cloudflare dashboard

Some of what visitors and crawlers actually receive is set at the edge, not in
this repo, so it will never show up in a diff. Check the dashboard before
concluding the site is misbehaving.

**Bot Preference Sync** (AI Crawl Control -> Settings) is **on**. It prepends
`public/robots.txt` with the crawler preferences configured in **AI Crawl
Control -> Crawlers**, so the served file can carry `Disallow` rules that are
not in this repo. If Google is on that block list, `Google-Extended` is
disallowed and tools that check AI-use permissions report
`URL_FETCH_STATUS_GOOGLE_EXTENDED_OPT_OUT`.

That status is **not** a Search problem. `Google-Extended` governs whether
content may be used for Gemini training and grounding; `Googlebot` governs
Search crawling and indexing, and the two are independent. Leaving the sync on
costs nothing in ranking.

The Crawlers tab is the source of truth; `robots.txt` as served is its output.
To read the real file, bypass the caches:

```bash
curl -sS 'https://thefernbasket.com/robots.txt?v=1'
```

Also set at the edge: the `www` -> apex 301 (Rules -> Redirect Rules). Nothing
in `wrangler.jsonc` does that redirect.

**Keep `public/robots.txt` pure ASCII.** The file is served without
`charset=utf-8`, so non-ASCII bytes render as mojibake - an em dash in the
first comment line showed up live as `a€"`. Use `-`, not `—`.

## Colours come from the app, not from here

Every hex value in `styles.css` is copied verbatim from
`src/theme/tokens.ts` in the app repo (`ecocraftnz/basket-trans-tasman`),
which is itself generated from `design-tokens.json`. Both the light and dark
palettes are mirrored, and the site follows the OS theme because the app's
`userInterfaceStyle` is `automatic`.

**Never invent a colour here.** If the site needs one the app doesn't define,
add it to the app's tokens first, then copy it across. Spacing follows the same
8pt grid, and the type scale mirrors the app's `type` map.

The one typeface is Plus Jakarta Sans, in the four weights the app loads
(500, 600, 700 and 800), from Google Fonts. Headings are 800 with the app's
negative tracking. There is no display face.

## One chrome for every page

Every page must look like the same site: the same top bar and theme toggle,
the logo mark with its rings above the title, the same watermarks behind the
page, the same footer, the same fonts, colours and heading sizes. That chrome
lives in `public/chrome.css`, and the markup for it is copied verbatim into
each page (`index.html`, `PrivacyPolicy/`, `TermsOfUse/`, `delete-account/`).

Rules:

1. A change to any of those things is made in `chrome.css`, once. If it needs
   markup, change it in every page in the same commit.
2. A new page starts by copying `public/delete-account/index.html` and
   replacing the content between `<div class="page-head">…</div>` and
   `</section>`. Nothing else in the skeleton changes.
3. Run `node tools/check-chrome.mjs` before opening a PR. It compares the top
   bar, watermarks, logo mark, footer and stylesheet links across all pages
   and fails on the first difference.

## Placeholders still to fill

Everything below is deliberately inert and marked in the source with a
`PLACEHOLDER` comment.

**The Get-the-app buttons:** the app is live on Google Play (7 Dec 2026):
the hero's "Get it on Google Play" badge, the footer note on every page and
the FAQ "Where can I get The Fern Basket?" all link to
`https://play.google.com/store/apps/details?id=nz.co.ecocraft.baskettranstasman`,
and the JSON-LD gives it as `downloadUrl` with `operatingSystem` "Android".
The App Store badge is still a placeholder ("Coming to the App Store",
linking to `#faq`), because there is no iPhone build. When there is a
listing:

1. Point the App Store badge's `href` at the listing URL and drop
   `is-placeholder`.
2. Change its kicker from "Coming to" to "Get it on".
3. Update the FAQ answer (in both the markup and the JSON-LD, which mirror
   each other), the footer note on every page, the hero note and
   `operatingSystem` in the JSON-LD.

The identifiers for building those URLs, from the app's `app.json`:

| Platform | Identifier |
| --- | --- |
| iOS bundle id | `nz.co.ecocraft.baskettranstasman` |
| Android package | `nz.co.ecocraft.baskettranstasman` |

**Footer links:** all real: Home, How it works, Privacy, Cookie settings,
Terms, Delete account and Support (the contact email), then the social links:
Instagram (`https://www.instagram.com/thefernbasket/`, since 9 Dec 2026), its
glyph in the text colour as Instagram's brand rules ask. Facebook and TikTok
are to follow: copy the Instagram `.social` link, swap the glyph and the name,
and add the profile URL to the Organization's `sameAs` in the homepage
JSON-LD. The homepage also offers Instagram to people not ready to install,
in two places quieter than the Google Play badge (chosen by the owner, 9 Dec
2026): a small line under the store badges, and a slim "Follow along on
Instagram" band at the end of the page. The footer is part of the chrome, so a new link goes into every page
in the same commit.

**Legal entity and contact email** — the published policy deliberately does
NOT carry the operator's personal name or street address. Since 1 Dec 2026
the policy and the Terms name the operator as fourB Collective Ltd, based in
New Zealand (the owner's wording), give `support@thefernbasket.com`, and say
the postal address is available on request. Never add a street address: the
owner does not want one published. If a PO Box or business address is ever
set up, it can go in the Contact section.

**The privacy policy page itself** — done. `public/PrivacyPolicy/index.html`
publishes the app's `PRIVACY_POLICY.md` (from `ecocraftnz/basket-trans-tasman`)
with its placeholders filled in. The version string in the page's meta line
must equal the app's `POLICY_VERSION` character for character: when the app
bumps it, republish the page the same day, and keep the identity wording
above. The published page also says the app asks for notifications only for a
cooking timer or the weekly reminder, which the app does but the source doc
did not yet say when `2026-10-04` was published; mirror that sentence back
into the source. Two things from that source doc were resolved as part of
publishing it, and should stay in sync if the app repo's copy is ever updated
to match:
- Children's minimum age: stated as **16**. The draft offered "16 / the age of
  digital consent where you are"; the app repo's `PRIVACY_POLICY.md` now says 16
  too, so the two are in sync.
- Dormant/never-verified account retention: stated as not yet enforced,
  since that deletion job is switched off in the code.

The EU representative paragraph was dropped (the draft said to delete it if
not applicable — the app isn't offered to EU/EEA users specifically).

**The Terms of Use page** — done. `public/TermsOfUse/index.html` publishes the
app's `TERMS_OF_USE.md` word for word, with the operator named as fourB
Collective Ltd and no address, for the same reason as the policy.
Its date line is the source's "Last updated". The app's Premium screen opens
this exact address, so the path never changes.

## The walkthrough

The homepage section "From a recipe link to a ticked-off shopping list"
(`#how-it-works`) steps through the app in eight screenshots, in
`public/assets/walkthrough/`, all 600x1298 PNG with a red outline marking
where to tap. It auto-plays one step every four seconds while on screen and
stops for good at the first click, tap or arrow key; it never auto-plays under
`prefers-reduced-motion`. The eight filenames are listed as `screenshot` on
the `MobileApplication` node in the page's JSON-LD. The step titles,
descriptions and alt text were supplied verbatim; keep them in step with the
app if a screen changes.

**Check what an export actually is before committing it.** An earlier upload
arrived named `.png` but was WebP underneath (`RIFF....WEBPVP8L`), which
would have been served as `image/png` with WebP bytes. `file *.png` or the
first eight bytes will tell you.

**The screens show an example recipe**, and the section says so under the
walkthrough. Keep that line if the images are ever replaced.

**The eight walkthrough screens are from a 1.3.0 build (19 October 2026)** and
are current: they show Home's "What's for tea?", the redesigned Add a recipe
and the Done screen's "What did the shop cost?" (checked 26 Oct 2026).

**The three on `/delete-account/` are still from 27 September** and are due a
re-shoot from a current build: Settings gained a Reminders section and a
"Share shop totals" switch, its "Privacy & data" section is now "Privacy",
and Data & privacy gained new cards. The step text is still right; the first
image's alt text describes the old screen on purpose, because alt text must
describe the image shown. When it is re-shot, change that alt to "The
Settings screen. Under Privacy, the Data & privacy row is highlighted, above
Export my data."

## Website analytics (opt-in)

The website, not the app, can use Google Analytics (`G-5GZH965YJ4`), and only
after a visitor taps Accept on the cookie notice. The app stays analytics-free,
and the privacy policy says so in "The short version", "What we deliberately
don't collect" and its own "Our website" section.

- Every page's footer has `<a href="#" data-fb-cookie-settings>Cookie
  settings</a>`, next to Privacy. It is part of the shared footer, so
  `tools/check-chrome.mjs` holds it identical on every page.
- `public/consent.js` builds the notice and is the only thing that may load
  `googletagmanager.com`. Each page links it once, just before `</body>`, and
  `tools/check-chrome.mjs` fails if a page lacks it. The notice's styles are
  in `chrome.css` ("Cookie notice"). Never add Google's own gtag snippet to a
  page.
- How it behaves: nothing from Google loads until Accept. The choice is kept
  in `localStorage` as `fb-consent` (`granted` or `denied`), so the notice
  shows once. "Cookie settings" opens it again. No thanks after Accept stops
  collection on that page and removes the `_ga` cookies. Google signals and
  ad personalisation are off in the `config` call, and consent mode denies
  all ad storage.
- Its privacy link is `/PrivacyPolicy/`. The owner's brief named a file,
  `fern-basket-analytics-consent.html`, that never reached the session that
  built this; the owner then asked for the notice to be written to the brief
  instead (28 Nov 2026).
- There is no Content Security Policy on the site (no `_headers`, no meta
  tag). If one is added, it must allow `https://www.googletagmanager.com` for
  scripts and `https://*.google-analytics.com` and
  `https://*.analytics.google.com` for connections.
- The policy's version string must still equal the app's `POLICY_VERSION`
  (`src/data/policy.ts` in the app repo). Bumping it here for the website
  section means bumping it there too.

## Who makes it

The homepage carries one note from the maker (`#who`, between the walkthrough
and the FAQ), in the owner's own words, first name only, added 23 Oct 2026 at
the owner's request. It is the one place on the site a person is named: the
privacy policy and Terms name the operator as fourB Collective Ltd, and no
surname or address appears anywhere. It gives
`support@thefernbasket.com`, the one address the whole site uses.

## Keeping copy in step with the app

Some text on the page is quoted from the app rather than written for the web,
so that the two never drift apart:

- The tagline **"Every recipe, one shopping list."** is the app's welcome-screen
  subtitle (`src/app/onboarding.tsx`).
- The store-comparison card and the prices FAQ carry the caveat the app's
  Compare screen shows above every estimate (`src/app/compare.tsx`, the
  `estimate-disclaimer` banner): AI estimates, not live store prices, and
  what you pay can differ.
- The free allowance in the "Is The Fern Basket free?" FAQ (20 recipe imports
  and 2 video imports a month) is the server's default
  (`DEFAULT_FREE_LIMITS` in `server/src/services/quotas.ts`). Render's
  `FREE_RECIPE_IMPORTS` / `FREE_VIDEO_IMPORTS` can override it without a new
  build (the app's Open decision #60), so change the FAQ, in both the markup
  and the JSON-LD, the day those change.

If either changes in the app, change it here too.

The six cards under "What the app does" are written for the web, not quoted:
they describe the same features as the app's `HERO_PERKS` (onboarding) and the
paywall's `BENEFITS`, but in longer, search-friendly headings. An earlier
version of the page used those two lists word for word; this one does not, so
there is nothing to keep verbatim. Keep the *claims* in step instead: if a
feature changes or moves behind Premium, the card describing it must change.

The sixth card, "Make it your own", is the recipe screen's own controls drawn
small: the serves pill with its −/+ stepper, the "Grams & ml / Cups & spoons"
switch, and the six version chips (Healthier, Lower calorie, Vegetarian,
Vegan, Gluten-free, Dairy-free) under a Premium chip. Its numbers follow the
app's `src/data/units.ts`: serves 4 → 6 scales 300 ml of cream to 450 ml, and
450 ml in a 250 ml NZ cup rounds to 1 ¾ cups (within 3%, so no ≈). If a chip
is added or renamed in the app, change the scene in
`concepts/cards/template.html` and rebuild.

Store names: the app spells it both `PAK'nSAVE` and `Pak'nSave`; this site
uses `Pak'nSave` throughout. Pick one if that ever matters, and change every
occurrence, including the FAQ, whose answers also feed the FAQPage JSON-LD.

House style, settled in the 26 Oct 2026 copy review: the app's shopping
screen is titled "Shopping", and in prose the site calls it **Shopping mode**
(never "shop mode"). Apostrophes are straight (`'`), lists have no serial
comma unless one is needed to avoid misreading, numbers are figures ("12
sites"), and page titles separate with ` · `.

One rule the app holds and the site inherits: **prices are estimates.** No NZ
supermarket offers a public price feed, so the site never quotes a grocery
price, and it never quotes a subscription price either — those come from the
App Store or Google Play at runtime, and the app deliberately has no hardcoded
fallback price to copy.
