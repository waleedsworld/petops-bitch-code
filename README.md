# PetOps · Bitch Code 🐾🔴🔵

> **A dog taps Yes or No — an agent reads the vote and ships the site live.** Pet-led product management, where the whole spec fits on two buttons.

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" />
  <img alt="TypeScript 5.8" src="https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
  <img alt="Bun" src="https://img.shields.io/badge/Bun-runtime-000000?logo=bun&logoColor=white" />
  <img alt="Zero runtime deps" src="https://img.shields.io/badge/router-dependency--free-2ea043" />
  <img alt="Static hosting" src="https://img.shields.io/badge/deploy-any%20static%20host-0b1220" />
  <img alt="Accessible" src="https://img.shields.io/badge/a11y-reduced--motion%20%2F%20keyboard-8250df" />
</p>

**Bitch Code** is a (lovingly unhinged) satirical product site for a studio run entirely by dogs. A very good dog taps a big red **No** button or a big blue **Yes** button, an AI agent reads the vote, and the landing page mutates live. It's part scroll-video landing page, part fake-but-fully-built company: a store with a working cart, a directory of dog employees with real professional histories, partner companies, open roles, and a hands-on guide for building the physical buttons.

Under the hood it's a React 19 + TypeScript + Vite single-page app with dependency-free clean-URL routing, a persistent cart, scroll-driven frame animation, and full mobile responsiveness. No framework bloat, no tracking, no nonsense — just good boys shipping software.

<p align="center">
  <img src="assets/demo-hero.gif" width="80%" alt="PetOps demo — scroll-video hero, a vote, and the store cart in action" />
  <br />
  <sub><em>Demo capture of the scroll-video hero. More stills live in <code>assets/</code> and <code>docs/media/</code>.</em></sub>
</p>

![PetOps home — the scroll-video hero](docs/media/home.png)

---

## ✨ Features

- **Scroll-video hero** — an 85-frame scrub animation with kinetic captions (`DOG VOTES.` → `Yes or no.` → `Ship live.`) that respects `prefers-reduced-motion`.
- **A real store** 🛒 — Red button, Blue button, the pair, an ESP32 control unit, and a full bundle. Add to cart, adjust quantities, and it all persists to `localStorage` between visits.
- **The bench** 🦮 — six dog employees (Mochi the Party Boy Growth Lead, Bean the Corporate Guy, Nori the Quiet Guy…) each with a clickable profile, breed, skills, and a suspiciously detailed career history.
- **Companies & jobs** — fictional pet-tech partners (Fetchworks, Pawstack, Snoutly, Kennelcloud…) and open roles, LinkedIn-for-dogs style.
- **A build guide** 🔧 — a genuine four-step tutorial for making the cardboard-and-foil push buttons that drive the whole bit.
- **Dependency-free routing** — `/store`, `/team/mochi`, `/company/pawstack`, `/guide` and friends, with a proper SPA fallback so every deep link resolves.
- **Mobile-first & accessible** — responsive down to 320px, labelled landmarks, reduced-motion fallbacks, and keyboard-reachable navigation.

---

## 📸 Screenshots

| The store (with a working cart) | The team directory |
| --- | --- |
| ![Store](docs/media/store.png) | ![Team](docs/media/team.png) |

| A dog's profile page | The build guide |
| --- | --- |
| ![Mochi's profile](docs/media/dog-mochi.png) | ![Guide](docs/media/guide.png) |

**Looks just as good on your phone** (because a dog might be browsing on the kitchen floor):

<p align="center">
  <img src="docs/media/home-mobile.png" width="30%" alt="Home on mobile" />
  <img src="docs/media/store-mobile.png" width="30%" alt="Store on mobile" />
  <img src="docs/media/team-mobile.png" width="30%" alt="Team on mobile" />
</p>

---

## 🚀 Quick start

You'll need **[Bun](https://bun.sh)** (the project's package manager + runner) or plain **Node 18+** with npm. Bun is the happy path.

**1. Install Bun** (skip if you already have it):

```bash
curl -fsSL https://bun.sh/install | bash
```

**2. Clone and install:**

```bash
git clone https://github.com/waleedsworld/petops-bitch-code.git
cd petops-bitch-code
bun install
```

**3. Run it in dev mode** (hot-reloading on port 5173):

```bash
bun run dev
```

Now visit **http://localhost:5173** and start clicking buttons. 🎉

> Prefer npm? `npm install` then `npm run dev` works too — the scripts fall back to your local Vite.

---

## 🛠️ Usage

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the dev server with HMR on `http://localhost:5173`. |
| `bun run build` | Type-check with `tsc`, then bundle a static site to `dist/`. |
| `bun run preview` | Serve the built `dist/` locally to sanity-check the production bundle. |

The build in `dist/` is a fully static bundle — drop it on any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages, an S3 bucket, your fridge). A `public/_redirects` file ships an SPA fallback (`/* /index.html 200`) so clean-URL routes like `/team/nori` don't 404 on refresh or deep-link.

---

## 🏗️ Architecture

A deliberately small, dependency-light SPA. There is **no router library and no state-management library** — routing reads `window.location.pathname` and the cart lives in `localStorage`, so the entire mental model is "anchors, `useMemo`, and one design-system stylesheet."

```
petops-bitch-code/
├── index.html            # entry document + social/OG meta
├── src/
│   ├── main.tsx          # React root
│   ├── App.tsx           # every page, the router, cart logic, scroll hero
│   ├── ab.ts             # dependency-free A/B assignment + event hook
│   ├── lib/format.ts     # pure price / slug / clamp helpers (unit-tested)
│   ├── petworkData.ts    # the "company" data model: dogs, jobs, posts, products
│   └── styles.css        # the whole design system, in one hand-tuned file
├── public/               # images, logos, the 85-frame scroll sequences, brand
│   └── _redirects        # SPA fallback for static hosting
├── docs/media/           # the screenshots in this README
└── assets/               # demo-hero.gif and other README media
```

**How the pieces fit:**

- **Routing** — `App.tsx` derives the active page from `window.location.pathname` inside a `useMemo`; navigation is plain anchors intercepted for client-side transitions. Deep links resolve because the static host falls back to `index.html`.
- **Content** — everything the "company" knows (dogs, roles, partner companies, feed posts, store products) is data in `src/petworkData.ts`. Pages are pure functions of that data, so adding an employee or a product is a data edit, not a component rewrite.
- **Cart** — add/remove/quantity state is mirrored to `localStorage`, so a basket survives reloads and deep-links.
- **Scroll hero** — an 85-frame image sequence is scrubbed against scroll position, with a static fallback for `prefers-reduced-motion`.
- **Styling** — a single `src/styles.css` design system (tokens, layout, components) instead of a CSS framework or CSS-in-JS runtime.

---

## 🧫 Experiments (`src/ab.ts`)

A tiny, dependency-free A/B harness ships in `src/ab.ts` — no SDK, no network calls, nothing to configure to run locally.

- **Sticky assignment.** `getVariant(id, { variants })` buckets a visitor deterministically (FNV-1a hash of a stored anonymous id) and remembers the choice in `localStorage`, so nobody flips variants mid-visit. Weighted splits are supported.
- **One-line React usage.** `useExperiment("home_hero_cta", { variants: ["build", "start"] })` returns the variant plus a scoped `track()` and fires a single `exposure` event automatically. The home hero's primary CTA copy is wired to it as a live example.
- **A decoupled event hook.** `track(name, props)` fans out to `onAbEvent(...)` subscribers, keeps a capped local buffer (`getBufferedEvents()`), and dispatches a `ab:event` DOM `CustomEvent` — so a real analytics sink can be attached later without the app depending on one.

```ts
import { useExperiment } from "./ab";

const cta = useExperiment("home_hero_cta", { variants: ["build", "start"] });
// cta.variant → "build" | "start"
// cta.track("cta_click", { cta: "hero_primary" })
```

---

## 🐕 Live demo

**Live demo — deploying soon.** (The kit is built and static-host-ready; a public link is on the way.)

---

## 🧪 A note on the "team"

Every dog, company, job, testimonial, and career history here is affectionate fiction. The pups are AI-generated portraits, not real animals or people. It's a bit — a very committed bit — about what happens when you let your dog run product.

---

## 📄 License

Personal project by **Waleed Ajmal**. Use the code for learning and inspiration; the brand, copy, and the dogs' hard-won reputations are their own.

_Built → Tap → Ship → Repeat. Approved by one (1) frenchie._ 🐶
