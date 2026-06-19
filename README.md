# PetOps · Bitch Code 🐾🔴🔵

> _Pet-led product management. Yes / No is the entire spec. A dog votes, an agent deploys, the roadmap is now snacks._

**Bitch Code** is a (lovingly unhinged) satirical product site for a studio run entirely by dogs. A very good dog taps a big red **No** button or a big blue **Yes** button, an AI agent reads the vote, and the landing page mutates live. It's part scroll-video landing page, part fake-but-fully-built company: a store with a working cart, a directory of dog employees with real professional histories, partner companies, open roles, and a hands-on guide for building the physical buttons.

It's a React + TypeScript + Vite single-page app with clean-URL routing, a persistent cart, scroll-driven frame animation, and full mobile responsiveness. No framework bloat, no tracking, no nonsense — just good boys shipping software.

![PetOps home — the scroll-video hero](docs/media/home.png)

---

## ✨ What's inside

- **Scroll-video hero** — an 85-frame scrub animation with kinetic captions (`DOG VOTES.` → `Yes or no.` → `Ship live.`) that respects `prefers-reduced-motion`.
- **A real store** 🛒 — Red button, Blue button, the pair, an ESP32 control unit, and a full bundle. Add to cart, adjust quantities, and it all persists to `localStorage` between visits.
- **The bench** 🦮 — six dog employees (Mochi the Party Boy Growth Lead, Bean the Corporate Guy, Nori the Quiet Guy…) each with a clickable profile, breed, skills, and a suspiciously detailed career history.
- **Companies & jobs** — fictional pet-tech partners (Fetchworks, Pawstack, Snoutly, Kennelcloud…) and open roles, LinkedIn-for-dogs style.
- **A build guide** 🔧 — a genuine four-step tutorial for making the cardboard-and-foil push buttons that drive the whole bit.
- **Clean-URL routing** — `/store`, `/team/mochi`, `/company/pawstack`, `/guide` and friends, with a proper SPA fallback so every deep link resolves.
- **Mobile-first & accessible** — responsive down to 320px, labelled landmarks, reduced-motion fallbacks, and keyboard-reachable navigation.

---

## 📸 A tour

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

## 🚀 Quick start (zero assumptions)

You'll need **[Bun](https://bun.sh)** (the project's package manager + runner) or plain **Node 18+** with npm. Bun is the happy path.

**1. Install Bun** (skip if you already have it):

```bash
curl -fsSL https://bun.sh/install | bash
```

**2. Grab the code and its dependencies:**

```bash
git clone https://github.com/waleedsworld/petops-bitch-code.git
cd petops-bitch-code
bun install
```

**3. Run it in dev mode** (hot-reloading, opens on port 5173):

```bash
bun run dev
```

Now visit **http://localhost:5173** and start clicking buttons. 🎉

> Prefer npm? `npm install` then `npm run dev` works too — the scripts fall back to your local Vite.

---

## 🏗️ Building for production

```bash
bun run build      # type-checks with tsc, then bundles to dist/
bun run preview    # serve the built site locally to sanity-check it
```

The build lands in `dist/`. It's a fully static bundle — drop it on any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages, an S3 bucket, your fridge). A `public/_redirects` file ships an SPA fallback (`/* /index.html 200`) so clean-URL routes like `/team/nori` don't 404 on refresh or deep-link.

---

## 🧭 Project layout

```
petops-bitch-code/
├── index.html            # entry document + social/OG meta
├── src/
│   ├── main.tsx          # React root
│   ├── App.tsx           # every page, the router, cart logic, scroll hero
│   ├── ab.ts             # dependency-free A/B assignment + event hook
│   ├── petworkData.ts    # the "company" data model: dogs, jobs, posts, products
│   └── styles.css        # the whole design system, in one hand-tuned file
├── public/               # images, logos, the 85-frame scroll sequences, brand
│   └── _redirects        # SPA fallback for static hosting
└── docs/media/           # the screenshots in this README
```

Routing is deliberately dependency-free: `App.tsx` reads `window.location.pathname`, so there's no router library to learn — just anchors and a `useMemo`.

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
