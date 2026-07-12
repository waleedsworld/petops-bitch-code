import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { clamp, formatPrice, getFrameSrc, mix, slugify } from "./lib/format";
import { track, useExperiment } from "./ab";
import {
  getCompanyBySlug,
  getCompanyEmployees,
  getFeedPosts,
  getProfileBySlug,
  petworkCompanies,
  type CompanySlug,
  type PetworkCompany,
  type PetworkPost,
  type TeamSlug,
} from "./petworkData";

function useRevealOnScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const targets = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    if (targets.length === 0) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      targets.forEach((node) => node.classList.add("is-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "-6% 0px -8% 0px", threshold: 0.06 },
    );

    targets.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, []);
}

function Section({
  eyebrow,
  title,
  display = false,
  lede,
  action,
  className = "",
  children,
}: {
  eyebrow?: string;
  title?: string;
  display?: boolean;
  lede?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`section reveal ${className}`}>
      {(eyebrow || title || action || lede) && (
        <header className="section__head">
          <div>
            {eyebrow && <span className="overline">{eyebrow}</span>}
            {title && (
              <h2 className={`section__title ${display ? "section__title--display" : ""}`}>
                {title}
              </h2>
            )}
            {lede && <p className="section__lede">{lede}</p>}
          </div>
          {action && <div>{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

const tickerLines = [
  "Pet-led product management",
  "Yes / No is the entire spec",
  "Dogs press buttons, agents deploy",
  "The roadmap is now snacks",
  "Approved by one (1) frenchie",
  "Build → Tap → Ship → Repeat",
  "Brought to you by the kitchen floor",
  "Bitch Code · est. 2026",
];

function Ticker() {
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker__track">
        {[...tickerLines, ...tickerLines].map((line, index) => (
          <span key={`${line}-${index}`}>{line}</span>
        ))}
      </div>
    </div>
  );
}

const frameCount = 85;

const captions = [
  {
    className: "caption--treat is-active",
    start: 0,
    end: 0.18,
    xStart: 3,
    xEnd: -2,
    yStart: -2,
    yEnd: 4,
    rotateStart: -2,
    rotateEnd: 1,
    scaleStart: 0.92,
    scaleEnd: 1,
    lines: ["Dog", "votes."],
    opacity: 0.65,
  },
  {
    className: "caption--arc",
    start: 0.16,
    end: 0.34,
    xStart: -3,
    xEnd: 4,
    yStart: 6,
    yEnd: -4,
    rotateStart: -4,
    rotateEnd: 2,
    scaleStart: 0.94,
    scaleEnd: 1.04,
    lines: ["Yes", "or no."],
  },
  {
    className: "caption--eyes",
    start: 0.32,
    end: 0.5,
    xStart: -4,
    xEnd: 2,
    yStart: 2,
    yEnd: -2,
    rotateStart: 1,
    rotateEnd: -1,
    scaleStart: 0.96,
    scaleEnd: 1.06,
    lines: ["AI", "listens."],
  },
  {
    className: "caption--ready",
    start: 0.49,
    end: 0.66,
    xStart: 4,
    xEnd: -3,
    yStart: 4,
    yEnd: -2,
    rotateStart: 2,
    rotateEnd: -2,
    scaleStart: 0.96,
    scaleEnd: 1.08,
    lines: ["Site", "mutates."],
  },
  {
    className: "caption--bite",
    start: 0.64,
    end: 0.78,
    xStart: -2,
    xEnd: 2,
    yStart: -4,
    yEnd: 1,
    rotateStart: -1,
    rotateEnd: 1,
    scaleStart: 0.94,
    scaleEnd: 1.05,
    lines: ["Ship", "live."],
  },
  {
    className: "caption--happy",
    start: 0.78,
    end: 1,
    xStart: -1,
    xEnd: 0,
    yStart: 3,
    yEnd: -2,
    rotateStart: 1,
    rotateEnd: 0,
    scaleStart: 0.94,
    scaleEnd: 1.02,
    lines: ["Post", "it."],
  },
];

const tutorialSteps = [
  {
    id: "step-1",
    number: "01",
    label: "Step 1",
    title: "Cut the faceplate and plunger disk",
    image: "/tutorial-assets/selected-frames/step-1-template-cutout.jpg",
    alt: "Cardboard faceplate with a circular center hole and matching circular cardboard disk",
    caption: "Selected frame: 00:30. The top plate and matching plunger disk are both visible.",
    body:
      "Transfer the square template to cardboard, mark the center circle, and cut the circle out cleanly. Keep the round disk because it becomes the cap inside the red push cylinder.",
    checks: [
      "Keep the center hole slightly larger than the plunger so it can move without scraping.",
      "Mark the corner screw-pad positions before covering the faceplate later.",
      "Trim rough cardboard fibers from the hole; friction here makes the button feel stuck.",
    ],
  },
  {
    id: "step-2",
    number: "02",
    label: "Step 2",
    title: "Build the foil contact platform",
    image: "/tutorial-assets/selected-frames/step-2-foil-contact-base.jpg",
    alt: "Square cardboard base with foil-wrapped legs and foil contact strips attached",
    caption: "Selected frame: 02:15. This is the clearest full view of the contact base.",
    body:
      "Wrap narrow cardboard strips or craft-stick supports in aluminum foil, then glue them to the base. These foil paths act as the switch terminals: one side carries power in, the other carries power out.",
    checks: [
      "Leave two foil leads standing up at the rear so the plunger bridge can touch them when pressed.",
      "Fold the foil tightly around each support; loose foil gives unreliable electrical contact.",
      "Use hot glue on the cardboard side, not between the foil surfaces that need to conduct.",
    ],
  },
  {
    id: "step-3",
    number: "03",
    label: "Step 3",
    title: "Assemble the moving button",
    image: "/tutorial-assets/selected-frames/step-3-plunger-faceplate.jpg",
    alt: "Red cylindrical plunger set through the top plate with a foil bridge and green elastic return",
    caption: "Selected frame: 06:20. The moving plunger bridge and return elastic are both exposed.",
    body:
      "Roll the bottle plastic into a cylinder, wrap it with white paper, cover it in red, and glue the saved cardboard disk into the top. Add a foil-wrapped bridge across the lower part of the plunger and use the elastic cord as the return so the button rises after each press.",
    checks: [
      "The foil bridge should sit low enough to touch the fixed foil leads only when the button is pressed.",
      "Center the cylinder in the faceplate hole before final gluing so the travel stays vertical.",
      "Test the return action by hand before closing the box; it is harder to adjust afterward.",
    ],
  },
  {
    id: "step-4",
    number: "04",
    label: "Step 4",
    title: "Wire it and test the press",
    image: "/tutorial-assets/selected-frames/step-4-final-test.jpg",
    alt: "Finished large red push button connected to a battery holder and LED while being pressed",
    caption: "Selected frame: 07:03. The LED circuit is connected during the final press test.",
    body:
      "Close the cardboard box, mount the foil-covered faceplate, and connect the two switch leads into a simple battery-and-LED circuit. When the red plunger goes down, its foil bridge connects the two fixed foil leads and completes the circuit.",
    checks: [
      "If the LED stays off, check that foil touches foil at the bottom of the button travel.",
      "If the LED stays on, increase the gap between the fixed foil leads and the moving foil bridge.",
      "Press from the center of the red cylinder; side pressure can twist the cardboard mechanism.",
    ],
  },
];

const materials = [
  {
    label: "Corrugated cardboard",
    href: "https://www.amazon.com/s?k=corrugated+cardboard+sheets+craft",
    image: "/material-images/cardboard.jpg",
  },
  {
    label: "Measured square layout",
    href: "https://www.amazon.com/s?k=self+healing+cutting+mat+ruler+craft",
    image: "/material-images/layout.jpg",
  },
  {
    label: "Craft knife",
    href: "https://www.amazon.com/s?k=xacto+craft+knife",
    image: "/material-images/craft-knife.jpg",
  },
  {
    label: "Aluminum foil",
    href: "https://www.amazon.com/s?k=reynolds+wrap+aluminum+foil",
    image: "/material-images/aluminum-foil.jpg",
  },
  {
    label: "Craft sticks",
    href: "https://www.amazon.com/s?k=jumbo+craft+sticks",
    image: "/material-images/craft-sticks.jpg",
  },
  {
    label: "Hot glue",
    href: "https://www.amazon.com/s?k=hot+glue+gun+and+glue+sticks",
    image: "/material-images/hot-glue.jpg",
  },
  {
    label: "White paper",
    href: "https://www.amazon.com/s?k=white+cardstock+paper",
    image: "/material-images/white-paper.jpg",
  },
  {
    label: "Bottle plastic",
    href: "https://www.amazon.com/s?k=clear+plastic+craft+sheets",
    image: "/material-images/bottle-plastic.jpg",
  },
  {
    label: "Red tape",
    href: "https://www.amazon.com/s?k=red+duct+tape",
    image: "/material-images/red-tape.jpg",
  },
  {
    label: "Wire",
    href: "https://www.amazon.com/s?k=22+awg+hookup+wire+kit",
    image: "/material-images/wire.jpg",
  },
  {
    label: "LED",
    href: "https://www.amazon.com/s?k=5mm+led+assortment+with+resistors",
    image: "/material-images/led.jpg",
  },
  {
    label: "Battery holder",
    href: "https://www.amazon.com/s?k=aa+battery+holder+with+switch+wire+leads",
    image: "/material-images/battery-holder.jpg",
  },
  {
    label: "Small battery",
    href: "https://www.amazon.com/s?k=aa+batteries+4+pack",
    image: "/material-images/small-battery.jpg",
  },
];

const teamMembers = [
  {
    slug: "mochi",
    name: "Mochi Biscuit",
    breed: "Golden Retriever",
    role: "Party Boy Growth Lead",
    location: "After-hours Funnel Desk",
    image: "/team-mugshots/mochi-party-boy.jpg",
    line: "Shows up in sunglasses, says the landing page needs more dopamine, then somehow doubles clicks.",
    voice: "brother this hero needs party. add treat. make button huge.",
    skills: ["party funnel", "yes energy", "launch hype", "snacc conversions"],
    experience: [
      {
        title: "Party Boy Growth Lead",
        company: "Bitch Code",
        dates: "2026 - Present",
        body: "Turns every Yes vote into a bigger hook, louder demo, and one suspiciously effective button above the fold.",
      },
      {
        title: "Senior Vibes Analyst",
        company: "Kitchen Floor Labs",
        dates: "2024 - 2026",
        body: "Ran snack-led user research by entering every room like the campaign had already gone viral.",
      },
    ],
  },
  {
    slug: "waffles",
    name: "Waffles Shortstack",
    breed: "Cardigan Corgi",
    role: "Marketing Baddie",
    location: "Campaign Mirror Room",
    image: "/team-mugshots/waffles-marketing-baddie.jpg",
    line: "Owns the content calendar, the red glasses, and every sentence that sounds like it belongs on social.",
    voice: "bestie the copy is not eating. make it snaccable.",
    skills: ["campaign taste", "caption drama", "A/B chaos", "brand hair flip"],
    experience: [
      {
        title: "Marketing Baddie",
        company: "Bitch Code",
        dates: "2026 - Present",
        body: "Makes the dog-generated sites feel shareable, dramatic, and just unhinged enough for the group chat.",
      },
      {
        title: "Content Intern Who Took Over",
        company: "Sofa Gap Media",
        dates: "2023 - 2026",
        body: "Started by scheduling posts. Ended by rebranding the entire hallway.",
      },
    ],
  },
  {
    slug: "pixel",
    name: "Pixel Herdsworth",
    breed: "Border Collie",
    role: "Nerd Prompt Architect",
    location: "Spreadsheet Corner, Seat 404",
    image: "/team-mugshots/pixel-nerd.jpg",
    line: "Has three monitors, four backup prompts, and one deeply personal issue with vague requirements.",
    voice: "actually the button schema needs constraints. pls respect enum.",
    skills: ["prompt systems", "schema anxiety", "debug posture", "scope barking"],
    experience: [
      {
        title: "Nerd Prompt Architect",
        company: "Bitch Code",
        dates: "2026 - Present",
        body: "Turns pet button clicks into structured agent instructions while quietly judging every ambiguous word.",
      },
      {
        title: "Junior Requirements Librarian",
        company: "Backyard Systems",
        dates: "2022 - 2026",
        body: "Filed sticks by length, chew state, and emotional importance. Nobody asked. He did it anyway.",
      },
    ],
  },
  {
    slug: "bean",
    name: "Bean Wrinkleton",
    breed: "French Bulldog",
    role: "Corporate Guy",
    location: "Boardroom, Calendar Fully Booked",
    image: "/team-mugshots/bean-corporate.jpg",
    line: "Looks like he says circle back, then rejects the whole deck because the CTA lacks crunch.",
    voice: "let us align offline. also no. respectfully.",
    skills: ["executive no", "deck crimes", "meeting gravity", "legal snorts"],
    experience: [
      {
        title: "Corporate Guy",
        company: "Bitch Code",
        dates: "2026 - Present",
        body: "Brings enterprise discipline to a project controlled by pets. Somehow this makes investors more concerned.",
      },
      {
        title: "Associate Nap Lawyer",
        company: "Blanket & Blanket LLP",
        dates: "2021 - 2026",
        body: "Defended the constitutional right to remain asleep while humans say words like walk and bath.",
      },
    ],
  },
  {
    slug: "nori",
    name: "Nori Sideeye",
    breed: "Shiba Inu",
    role: "The Quiet Guy",
    location: "Back Row, Camera Off",
    image: "/team-mugshots/nori-quiet-guy.jpg",
    line: "Says five words per sprint and every one becomes the tagline.",
    voice: "less. cleaner. make it feel expensive.",
    skills: ["quiet judgment", "microcopy", "taste refusal", "minimal barks"],
    experience: [
      {
        title: "The Quiet Guy",
        company: "Bitch Code",
        dates: "2026 - Present",
        body: "Deletes half the page, says nothing for twenty minutes, then lands the final brand line.",
      },
      {
        title: "Director of Selective Listening",
        company: "Off Leash Advisory",
        dates: "2020 - 2026",
        body: "Ignored 94% of low-value commands while maintaining excellent eye contact with snacks.",
      },
    ],
  },
  {
    slug: "luna",
    name: "Luna Howlstack",
    breed: "Husky",
    role: "Cold Caller",
    location: "Sales Floor, Headset Always On",
    image: "/team-mugshots/luna-cold-caller.jpg",
    line: "Smiles through rejection, follows up twice, and calls every lead buddy.",
    voice: "quick question boss. you got thirty seconds for buttons?",
    skills: ["cold calls", "pipeline awoos", "follow-ups", "demo booking"],
    experience: [
      {
        title: "Cold Caller",
        company: "Bitch Code",
        dates: "2026 - Present",
        body: "Books demos by explaining that yes, the dog really does control the agent, and yes, this is somehow B2B.",
      },
      {
        title: "Incident Response Vocalist",
        company: "Porch Monitoring Co.",
        dates: "2022 - 2026",
        body: "Escalated leaves, delivery drivers, and suspicious clouds through a rigorous outbound howl protocol.",
      },
    ],
  },
];

const storeProducts = [
  {
    slug: "red-button",
    name: "Red Button",
    shortName: "Red",
    price: 49,
    image: "/store-assets/red-button.png",
    gallery: ["/store-assets/red-button.png", "/store-assets/red-button-shoot.png"],
    summary: "A big physical No button for pets with strong opinions and no patience for weak prompts.",
    detail:
      "Use it as the No side of the Bitch Code setup. Your pet taps it, the AI agent records the vote, and the landing page moves away from whatever idea just failed the vibe check.",
    includes: ["One red button shell", "Large press surface", "Wired switch leads", "Desk or floor-ready footprint"],
    specs: ["Color: red", "Use: No / reject / less of that", "Works with ESP32 control unit", "Pet-safe supervised use"],
  },
  {
    slug: "blue-button",
    name: "Blue Button",
    shortName: "Blue",
    price: 49,
    image: "/store-assets/blue-button.png",
    gallery: ["/store-assets/blue-button.png", "/store-assets/blue-button-shoot.png"],
    summary: "A big physical Yes button for approvals, treat-forward design choices, and enthusiastic paws.",
    detail:
      "Use it as the Yes side of the Bitch Code setup. When the pet approves an option, the AI agent keeps that taste direction and builds the page around it.",
    includes: ["One blue button shell", "Large press surface", "Wired switch leads", "Desk or floor-ready footprint"],
    specs: ["Color: blue", "Use: Yes / approve / more of that", "Works with ESP32 control unit", "Pet-safe supervised use"],
  },
  {
    slug: "button-pair",
    name: "Button Pair",
    shortName: "Pair",
    price: 89,
    image: "/store-assets/both-buttons.png",
    gallery: ["/store-assets/both-buttons.png", "/store-assets/red-button-shoot.png", "/store-assets/blue-button-shoot.png"],
    summary: "The clean Yes/No pair. Two buttons, one tiny product committee, zero human taste authority.",
    detail:
      "Buy the pair when you want the canonical Bitch Code flow: ask the pet a design question, record Yes or No, and let the AI agent keep iterating.",
    includes: ["One red button", "One blue button", "Matching press feel", "Ready for ESP32 wiring"],
    specs: ["Colors: red and blue", "Use: binary pet voting", "Pairs with control unit", "Best for demos and social clips"],
  },
  {
    slug: "esp32-control-unit",
    name: "ESP32 Control Unit",
    shortName: "ESP32",
    price: 19,
    image: "/store-assets/esp32-devkit.jpg",
    gallery: ["/store-assets/esp32-devkit.jpg"],
    summary: "The computing unit that reads the button clicks and passes the pet's opinion to the build flow.",
    detail:
      "Use an ESP32 DevKit-style board as the bridge between the physical buttons and the software layer. It is the tiny brain that hears the clicks before the AI agent starts doing weird website work.",
    includes: ["ESP32 DevKit-style board", "Wi-Fi capable microcontroller", "USB programming interface", "Header pins for button wiring"],
    specs: ["Wi-Fi + Bluetooth capable", "USB powered", "Works with two-button input", "Developer setup required"],
  },
  {
    slug: "complete-bundle",
    name: "Complete Bundle",
    shortName: "Bundle",
    price: 149,
    image: "/store-assets/both-buttons.png",
    gallery: ["/store-assets/both-buttons.png", "/store-assets/red-button-shoot.png", "/store-assets/blue-button-shoot.png", "/store-assets/esp32-devkit.jpg"],
    summary: "Buttons plus computing unit. The fast route from pet opinion to questionable but live landing page.",
    detail:
      "The bundle is for people who want to skip sourcing and get the full Bitch Code hardware stack in one go: Yes, No, and the ESP32 control unit.",
    includes: ["Red button", "Blue button", "ESP32 control unit", "Starter wiring map", "Access to the DIY guide"],
    specs: ["Best starter kit", "Supports Yes/No voting", "Built for Codex plugin demos", "Ships as a hardware bundle concept"],
  },
];

const sourceOptions = [
  "DIY build from the Guide",
  "Buy a single button",
  "Buy the pair",
  "Buy the ESP32 separately",
  "Buy the complete bundle",
  "Source compatible parts elsewhere",
];

const socialLinks = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: "instagram",
  },
  {
    label: "LinkedIn",
    href: "https://pk.linkedin.com/in/waleed-ajmal",
    icon: "linkedin",
  },
  {
    label: "Twitter",
    href: "https://twitter.com",
    icon: "twitter",
  },
  {
    label: "Reddit",
    href: "https://reddit.com",
    icon: "reddit",
  },
];

function Header({ cartCount, currentPage }: { cartCount: number; currentPage: string }) {
  const current = (page: string) => (currentPage === page ? "page" : undefined);

  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="PetOps · Bitch Code home">
        <img src="/brand/petops-logo.png" alt="" aria-hidden="true" />
        <span>
          <strong>PetOps</strong>
          <em>Bitch Code</em>
        </span>
      </a>
      <nav className="site-nav" aria-label="Main navigation">
        <a href="/" aria-current={current("home")}>Home</a>
        <a href="/store" aria-current={current("store")}>Store</a>
        <a href="/team" aria-current={current("team")}>Team</a>
        <a href="/company" aria-current={current("company")}>Companies</a>
        <a href="/jobs" aria-current={current("jobs")}>Jobs</a>
        <a href="/guide" aria-current={current("guide")}>Guide</a>
        <a href="/store#cart" aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}>
          Cart{cartCount > 0 ? ` · ${cartCount}` : ""}
        </a>
      </nav>
    </header>
  );
}

function LogoMarquee() {
  const items = [...petworkCompanies, ...petworkCompanies];
  return (
    <div className="logo-marquee" aria-hidden="true">
      <div className="logo-marquee__track">
        {items.map((company, index) => (
          <img
            key={`${company.slug}-${index}`}
            src={company.logo}
            alt={`${company.name} logo`}
          />
        ))}
      </div>
    </div>
  );
}

function SocialIcon({ name }: { name: string }) {
  if (name === "instagram") {
    return (
      <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="5" y="5" width="14" height="14" rx="4" />
        <circle cx="12" cy="12" r="3.2" />
        <circle cx="16.5" cy="7.6" r="0.9" />
      </svg>
    );
  }

  if (name === "linkedin") {
    return (
      <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6.3 10.2v8" />
        <path d="M6.3 7.1v.1" />
        <path d="M11 18.2v-8" />
        <path d="M11 13.8c0-2.1 1.2-3.8 3.2-3.8 1.8 0 3.1 1.3 3.1 3.6v4.6" />
      </svg>
    );
  }

  if (name === "twitter") {
    return (
      <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 5.8l12 12.4" />
        <path d="M18 5.8L6 18.2" />
      </svg>
    );
  }

  return (
    <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="13.2" r="5.2" />
      <circle cx="9.9" cy="12.4" r="0.8" />
      <circle cx="14.1" cy="12.4" r="0.8" />
      <path d="M9.8 15.2c1.3.9 3.1.9 4.4 0" />
      <path d="M15.7 8.8l2.5-3.2" />
      <circle cx="18.8" cy="4.8" r="1.2" />
      <path d="M7.2 11.3l-2.4-1.2" />
      <path d="M16.8 11.3l2.4-1.2" />
    </svg>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      {socialLinks.map((link) => (
        <a href={link.href} aria-label={link.label} key={link.label}>
          <SocialIcon name={link.icon} />
          <span>{link.label}</span>
        </a>
      ))}
    </footer>
  );
}

function ScrollHero() {
  const scrubRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLImageElement | null>(null);
  const meterRef = useRef<HTMLSpanElement | null>(null);
  const captionRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    let activeFrameSet: "landscape" | "portrait" = "landscape";
    let lastFrameIndex = -1;
    let rafId: number | null = null;
    const preloadedFrameSets = new Set<string>();
    const frameParam = new URLSearchParams(window.location.search).get("frame");
    const forcedProgress =
      frameParam === null || frameParam.trim() === "" ? null : clamp(Number(frameParam));

    const getFrameSet = () =>
      window.matchMedia("(max-width: 760px)").matches ? "portrait" : "landscape";

    const preloadFrames = (frameSet: "landscape" | "portrait") => {
      if (preloadedFrameSets.has(frameSet)) return;
      preloadedFrameSets.add(frameSet);

      for (let index = 1; index <= frameCount; index += 1) {
        const image = new Image();
        image.decoding = "async";
        image.src = getFrameSrc(index, frameSet);
      }
    };

    const applyRenderMode = () => {
      const nextFrameSet = getFrameSet();
      activeFrameSet = nextFrameSet;
      lastFrameIndex = -1;
      preloadFrames(activeFrameSet);
    };

    const getProgress = () => {
      if (forcedProgress !== null && Number.isFinite(forcedProgress)) {
        return forcedProgress;
      }

      const scrub = scrubRef.current;
      if (!scrub) return 0;

      const rect = scrub.getBoundingClientRect();
      const travel = Math.max(rect.height - window.innerHeight, 1);
      return clamp(-rect.top / travel);
    };

    const syncScroll = () => {
      const progress = getProgress();
      const scrub = scrubRef.current;
      const stage = stageRef.current;

      if (scrub && stage) {
        const rect = scrub.getBoundingClientRect();
        stage.classList.toggle("is-hidden", rect.bottom <= 0 || rect.top >= window.innerHeight);
      }

      const frameIndex = Math.min(
        frameCount,
        Math.max(1, Math.round(progress * (frameCount - 1)) + 1),
      );

      if (frameRef.current && frameIndex !== lastFrameIndex) {
        lastFrameIndex = frameIndex;
        frameRef.current.src = getFrameSrc(frameIndex, activeFrameSet);
      }

      if (meterRef.current) {
        meterRef.current.style.transform = `scaleY(${progress.toFixed(4)})`;
      }

      captions.forEach((caption, index) => {
        const element = captionRefs.current[index];
        if (!element) return;

        const center = (caption.start + caption.end) / 2;
        const halfRange = Math.max((caption.end - caption.start) / 2, 0.01);
        const distance = Math.abs(progress - center) / halfRange;
        const visible = progress >= caption.start && progress <= caption.end;
        const localProgress = clamp(
          (progress - caption.start) / Math.max(caption.end - caption.start, 0.01),
        );
        const eased = 1 - Math.pow(1 - localProgress, 3);
        const opacity = visible ? clamp(1 - distance * 0.52, 0, 1) : 0;

        element.style.opacity = opacity.toFixed(3);
        element.style.setProperty("--caption-x", mix(caption.xStart, caption.xEnd, eased).toFixed(2));
        element.style.setProperty("--caption-y", mix(caption.yStart, caption.yEnd, eased).toFixed(2));
        element.style.setProperty(
          "--caption-r",
          `${mix(caption.rotateStart, caption.rotateEnd, eased).toFixed(2)}deg`,
        );
        element.style.setProperty(
          "--caption-s",
          mix(caption.scaleStart, caption.scaleEnd, eased).toFixed(3),
        );
        element.classList.toggle("is-active", opacity > 0.08);
      });
    };

    const queueSyncScroll = () => {
      if (rafId !== null) return;

      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncScroll();
      });
    };

    applyRenderMode();
    syncScroll();

    window.addEventListener("scroll", queueSyncScroll, { passive: true });
    window.addEventListener("resize", () => {
      applyRenderMode();
      queueSyncScroll();
    });

    return () => {
      window.removeEventListener("scroll", queueSyncScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <section className="scrub" ref={scrubRef} aria-label="Bitch Code scroll animation">
      <div className="stage" ref={stageRef}>
        <img
          ref={frameRef}
          className="stage__frame"
          src="/media/landscape-frames/frame-001.jpg"
          alt=""
          aria-hidden="true"
        />
        <div className="stage__shade" aria-hidden="true" />
        {captions.map((caption, index) => (
          <div
            key={caption.lines.join("-")}
            ref={(element) => {
              captionRefs.current[index] = element;
            }}
            className={`caption ${caption.className}`}
            style={{ opacity: caption.opacity ?? 0 }}
          >
            <p>
              {caption.lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          </div>
        ))}
        <div className="meter" aria-hidden="true">
          <span ref={meterRef} />
        </div>
      </div>
    </section>
  );
}

const HERO_CTA_COPY = {
  build: "Build the buttons",
  start: "Start with your dog",
} as const;

function HomePage() {
  const heroCta = useExperiment("home_hero_cta", {
    variants: ["build", "start"],
  });

  return (
    <main>
      <ScrollHero />
      <Ticker />
      <section className="story story--opening reveal" aria-label="Product introduction">
        <div className="story__copy">
          <span className="overline">Bitch Code · live ops</span>
          <p className="display-line">Bitch Code.</p>
          <p className="story__text">
            A meme project where your dog or cat clicks Yes and No buttons, then an AI agent builds a landing page from that opinion.
          </p>
          <div className="route-buttons">
            <a
              className="nav-button nav-button--primary"
              href="/guide"
              onClick={() => heroCta.track("cta_click", { cta: "hero_primary" })}
            >
              {HERO_CTA_COPY[heroCta.variant]}
            </a>
            <a className="nav-button" href="/store">See the kit</a>
          </div>
        </div>
        <img
          className="story__image story__image--wide reveal reveal--right"
          src="/media/landscape-frames/frame-024.jpg"
          alt="A golden retriever watching a bone-shaped treat in a white studio"
        />
      </section>
      <section className="details reveal" aria-label="How Bitch Code works">
        <div>
          <span className="overline">Loop</span>
          <p className="display-line">How it works.</p>
        </div>
        <div className="details__rows stagger">
          <div className="details__row reveal">
            <span>01</span>
            <p>Your dog clicks a button labeled Yes or No.</p>
          </div>
          <div className="details__row reveal">
            <span>02</span>
            <p>The AI keeps asking and collecting the pet's opinion.</p>
          </div>
          <div className="details__row reveal">
            <span>03</span>
            <p>The website design changes based on what the dog chooses.</p>
          </div>
        </div>
      </section>
      <section className="story story--bite reveal" aria-label="Bite moment">
        <img
          className="story__image story__image--portrait reveal reveal--scale"
          src="/media/portrait-frames/frame-070.jpg"
          alt="A golden retriever catching a bone-shaped treat"
        />
        <div className="story__copy">
          <span className="overline overline--red">Output</span>
          <p className="display-line">Pet-driven web design.</p>
          <p className="story__text">
            Build the DIY buttons, run the Claude Codex plugin, generate a weirdly nice website, deploy it live, and share it.
          </p>
        </div>
      </section>
      <TeamSection />
      <section className="finish reveal" aria-label="Final product statement">
        <span className="overline">The bit</span>
        <p className="finish__line">Your pet is the client.</p>
        <p className="finish__text">The agent follows the buttons. The dog controls the taste. The internet gets the result.</p>
      </section>
    </main>
  );
}

function TeamSection() {
  return (
    <section className="team-section reveal" aria-label="Our team">
      <div className="team-section__header">
        <span className="overline" style={{ color: "#ffffff" }}>The staff</span>
        <p className="display-line">Our team.</p>
        <p className="story__text">
          The employees are dogs. The feedback is buttons, borks, awoos, and deeply serious snack opinions.
        </p>
      </div>
      <div className="team-marquee" aria-label="Dog employee carousel">
        <div className="team-marquee__track">
          {[teamMembers, teamMembers].map((group, groupIndex) => (
            <div className="team-marquee__set" aria-hidden={groupIndex === 1} key={groupIndex}>
              {group.map((member) => (
                <a
                  className="employee-card"
                  href={`/team/${member.slug}`}
                  key={`${groupIndex}-${member.slug}`}
                  tabIndex={groupIndex === 1 ? -1 : undefined}
                >
                  <img src={member.image} alt={`${member.name}, ${member.breed}`} loading="lazy" decoding="async" />
                  <span>{member.breed}</span>
                  <strong>{member.name}</strong>
                  <p>{member.role}</p>
                  <em>{member.voice}</em>
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MaterialsProject() {
  const [projectStarted, setProjectStarted] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem("bitch-code-materials") || "{}").started === true;
    } catch {
      return false;
    }
  });
  const [acquired, setAcquired] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("bitch-code-materials") || "{}");
      return Array.isArray(saved.acquired) ? saved.acquired : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    window.localStorage.setItem(
      "bitch-code-materials",
      JSON.stringify({ started: projectStarted, acquired }),
    );
  }, [projectStarted, acquired]);

  const toggleMaterial = (label: string) => {
    if (!projectStarted) return;

    setAcquired((current) =>
      current.includes(label) ? current.filter((item) => item !== label) : [...current, label],
    );
  };

  const acquiredCount = acquired.length;

  return (
    <div className="materials-project">
      <div className="materials-toolbar">
        <button className="nav-button" type="button" onClick={() => setProjectStarted(true)}>
          {projectStarted ? "Project started" : "Start project"}
        </button>
        <button
          className="nav-button"
          type="button"
          disabled={!projectStarted && acquiredCount === 0}
          onClick={() => {
            setProjectStarted(false);
            setAcquired([]);
          }}
        >
          Clear
        </button>
        <span>
          {acquiredCount}/{materials.length} acquired
        </span>
      </div>
      <div className="materials-carousel" aria-label="Material checklist carousel">
        {materials.map((material) => {
          const isAcquired = acquired.includes(material.label);

          return (
            <article className={`material-card ${isAcquired ? "is-acquired" : ""}`} key={material.label}>
              <button
                className="material-card__toggle"
                type="button"
                aria-pressed={isAcquired}
                disabled={!projectStarted}
                onClick={() => toggleMaterial(material.label)}
              >
                <img src={material.image} alt={material.label} loading="lazy" decoding="async" />
                <span>{isAcquired ? "Acquired" : projectStarted ? "Need" : "Not started"}</span>
                <strong>{material.label}</strong>
              </button>
              <a href={material.href} target="_blank" rel="noreferrer">
                Buy
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function TeamPage() {
  return (
    <main>
      <section className="team-directory reveal">
        <div className="team-section__header">
          <span className="overline">The bench</span>
          <p className="display-line">Our team.</p>
          <p className="story__text">
            Click a dog employee. Read the professional history. Pretend this is normal.
          </p>
        </div>
        <div className="team-grid stagger">
          {teamMembers.map((member) => (
            <a
              className="employee-card employee-card--static reveal"
              href={`/team/${member.slug}`}
              key={member.slug}
            >
              <img src={member.image} alt={`${member.name}, ${member.breed}`} loading="lazy" decoding="async" />
              <span>{member.breed}</span>
              <strong>{member.name}</strong>
              <p>{member.role}</p>
              <em>{member.line}</em>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}

function getMemberBySlug(slug: TeamSlug) {
  return teamMembers.find((member) => member.slug === slug);
}

const ecosystemStories = [
  {
    slug: "remote-coffee-chat",
    title: "Had a great remote coffee chat",
    body: "Eight dogs, one tiled call, zero agenda drift. Pixel asked for enums. Luna booked a follow-up before the call ended.",
    image: "/social-assets/ecosystem-meet-call.jpg",
  },
  {
    slug: "coffee-roadmap",
    title: "Coffee chat turned into a roadmap",
    body: "A senior retriever said the product needs more trust, fewer forms, and a button large enough for honest feedback.",
    image: "/social-assets/ecosystem-coffee-chat.jpg",
  },
  {
    slug: "senior-keynote",
    title: "Keynote from the senior bench",
    body: "The board heard a full talk on snack-backed retention, PetCode governance, and why no one should ship before walk time.",
    image: "/social-assets/ecosystem-keynote.jpg",
  },
  {
    slug: "board-meeting",
    title: "Board meeting, but make it paws",
    body: "Quarterly revenue looked clean. The main risk remains uncontrolled zoomies in enterprise demos.",
    image: "/social-assets/ecosystem-board-meeting.jpg",
  },
  {
    slug: "fired-reporting-job",
    title: "I got fired from a reporting job",
    body: "Sad post. Learned a lot. Looking for roles in product clarity, selective listening, or silent dashboard review.",
    image: "/social-assets/ecosystem-fired-post.jpg",
  },
  {
    slug: "hiring-button-operators",
    title: "We are hiring button operators",
    body: "Open roles: data-entry dachshunds, distribution shepherds, report-review shibas, and one CEO who can sit during audits.",
    image: "/social-assets/ecosystem-hiring-post.jpg",
  },
];

const seniorBoard = [
  { name: "Atlas Pawford", title: "CEO, FetchWorks", note: "Runs all-hands with one slide and one very serious tennis ball." },
  { name: "Mina Barkshi", title: "COO, BarkOps Distribution", note: "Owns box flow, routing discipline, and warehouse snack controls." },
  { name: "Sir Cheddar Byte", title: "Chief Architect, PawStack", note: "Has never approved an untyped Yes button." },
  { name: "Juno Clickwell", title: "VP People, TreatGrid", note: "Invented treat-backed performance reviews and survived the feedback." },
];

const petJobs = [
  {
    slug: "button-ops-intern",
    title: "Button Ops Intern",
    companySlug: "fetchworks" as CompanySlug,
    location: "Austin, TX · Hybrid",
    type: "Internship",
    image: "/social-assets/ecosystem-hiring-post.jpg",
    summary: "Mark Yes/No button events, sit through demos, and escalate snack-related anomalies.",
    requirements: ["Can identify a real Yes tap", "Comfortable with spreadsheets", "Does not chew production hardware"],
  },
  {
    slug: "distribution-report-shepherd",
    title: "Distribution Report Shepherd",
    companySlug: "barklane" as CompanySlug,
    location: "Chicago, IL · On-site",
    type: "Full-time",
    image: "/social-assets/barklane-salesfloor.jpg",
    summary: "Move weekly reports from chaos to columns while politely herding humans toward deadlines.",
    requirements: ["Strong follow-up energy", "Warehouse or CRM curiosity", "Barks only when shipment status changes"],
  },
  {
    slug: "prompt-kennel-maintainer",
    title: "Prompt Kennel Maintainer",
    companySlug: "pawstack" as CompanySlug,
    location: "Seattle, WA · Remote",
    type: "Contract",
    image: "/social-assets/pixel-prompt-kennel.jpg",
    summary: "Version prompts, review schemas, and stop vibes from entering the production agent.",
    requirements: ["TypeScript-adjacent thinking", "Calm around enums", "Can say no to vague requirements"],
  },
  {
    slug: "quiet-product-reviewer",
    title: "Quiet Product Reviewer",
    companySlug: "treatgrid" as CompanySlug,
    location: "San Diego, CA · Hybrid",
    type: "Part-time",
    image: "/social-assets/nori-clean-flow.jpg",
    summary: "Delete unnecessary screens, stare at dashboards, and make onboarding feel less exhausting.",
    requirements: ["Strong side-eye", "Microcopy taste", "Can tolerate humans defending extra steps"],
  },
];

function CompanyLogo({ company, compact = false }: { company: PetworkCompany; compact?: boolean }) {
  return (
    <a className="side-list-item" href={`/company/${company.slug}`}>
      <img src={company.logo} alt={`${company.name} logo`} loading="lazy" decoding="async" />
      <span>
        <strong>{company.name}</strong>
        {!compact && <em>{company.industry}</em>}
      </span>
    </a>
  );
}

function getPostById(id: string) {
  return getFeedPosts().find((post) => post.id === id);
}

function getStoryBySlug(slug: string) {
  return ecosystemStories.find((story) => story.slug === slug);
}

function getJobBySlug(slug: string) {
  return petJobs.find((job) => job.slug === slug);
}

function getCredentialById(id: string) {
  for (const profile of teamMembers.map((member) => getProfileBySlug(member.slug as TeamSlug)).filter(Boolean)) {
    const credential = profile?.certifications.find((cert) => cert.credentialId.toLowerCase() === id.toLowerCase());
    if (credential) return { credential, profile };
  }

  return null;
}

function getProjectBySlug(slug: string) {
  for (const profile of teamMembers.map((member) => getProfileBySlug(member.slug as TeamSlug)).filter(Boolean)) {
    const project = profile?.projects.find((item) => slugify(item.name) === slug);
    if (project) return { project, profile };
  }

  return null;
}

function PetworkFeedSection({ compact = false }: { compact?: boolean }) {
  const items = compact ? ecosystemStories.slice(0, 4) : ecosystemStories;

  return (
    <Section
      eyebrow="Petwork feed"
      title="Story posts."
      display
      lede="Fake companies where pets sit in meetings, lose jobs, hire teams, and somehow improve the roadmap."
    >
      <div className="scroller">
        {items.map((story) => (
          <a className="story-card" href={`/story/${story.slug}`} key={story.title}>
            <img src={story.image} alt={story.title} loading="lazy" decoding="async" />
            <span>Story post</span>
            <strong>{story.title}</strong>
            <p>{story.body}</p>
          </a>
        ))}
      </div>
    </Section>
  );
}

function JobsSection({ companySlug }: { companySlug?: CompanySlug }) {
  const jobs = companySlug ? petJobs.filter((job) => job.companySlug === companySlug) : petJobs;

  return (
    <Section
      eyebrow="Open roles"
      title="Hiring (apparently)."
      display
      lede="Pet jobs at fake companies. Real bark, structured Yes/No, snack-backed comp."
      action={<a className="link-pill" href="/jobs">View all →</a>}
    >
      <div className="scroller">
        {jobs.map((job) => {
          const company = getCompanyBySlug(job.companySlug);

          return (
            <a className="job-card" href={`/jobs/${job.slug}`} key={job.slug}>
              <img src={job.image} alt="" aria-hidden="true" loading="lazy" decoding="async" />
              <div>
                <span>{job.type}</span>
                <strong>{job.title}</strong>
                <p>{company?.name} · {job.location}</p>
                <em>{job.summary}</em>
              </div>
            </a>
          );
        })}
      </div>
    </Section>
  );
}

function PostCard({ post }: { post: PetworkPost }) {
  const author = getMemberBySlug(post.authorSlug);
  const company = post.companySlug ? getCompanyBySlug(post.companySlug) : null;

  return (
    <a className="post-card" href={`/post/${post.id}`} id={post.id}>
      <div className="post-card__head">
        {author && <img src={author.image} alt={author.name} />}
        <span>
          <strong>{author?.name ?? "PetOps Employee"}</strong>
          <em>{company ? `${company.name} · ${post.createdAt}` : post.createdAt}</em>
        </span>
      </div>
      <p>{post.body}</p>
      <img className="post-card__asset" src={post.asset.src} alt={post.asset.alt} loading="lazy" decoding="async" />
      <div className="post-card__meta">
        <span>{post.reactions.toLocaleString()} reactions</span>
        <span>{post.comments.length} comments</span>
      </div>
    </a>
  );
}

function Panel({
  title,
  count,
  className = "",
  action,
  children,
}: {
  title?: string;
  count?: number;
  className?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && (
        <div className="panel__title">
          {title && (
            <h2>
              {title}
              {typeof count === "number" && count > 0 ? ` · ${count}` : ""}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function DogProfilePage({ member }: { member: (typeof teamMembers)[number] }) {
  const profile = getProfileBySlug(member.slug as TeamSlug);
  const company = profile ? getCompanyBySlug(profile.companySlug) : null;
  const feed = profile ? [...profile.posts, ...getFeedPosts().filter((post) => post.authorSlug !== profile.slug)].slice(0, 4) : [];

  if (!profile || !company) {
    return (
      <main className="canvas-page profile-canvas">
        <div className="canvas">
          <section className="profile-hero reveal">
            <div className="profile-hero__cover">
              <img src={member.image} alt="" aria-hidden="true" loading="lazy" decoding="async" />
            </div>
            <div className="profile-hero__body">
              <img className="profile-hero__avatar" src={member.image} alt={`${member.name}, ${member.breed}`} loading="lazy" decoding="async" />
              <div className="profile-hero__name">
                <h1>{member.name}</h1>
                <p>{member.role}</p>
                <span>{member.breed} · {member.location}</span>
              </div>
            </div>
            <div className="profile-strip">
              <p className="profile-strip__voice">"{member.voice}"</p>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="canvas-page profile-canvas">
      <div className="canvas">
        <section className="profile-hero reveal" aria-label={`${member.name} profile`}>
          <div className="profile-hero__cover">
            <img src={profile.backdrop} alt="" aria-hidden="true" loading="lazy" decoding="async" />
          </div>
          <div className="profile-hero__body">
            <img className="profile-hero__avatar" src={member.image} alt={`${member.name}, ${member.breed}`} loading="lazy" decoding="async" />
            <div className="profile-hero__name">
              <span className="overline">Open to build</span>
              <h1>{member.name}</h1>
              <p>{profile.headline}</p>
              <span>{member.breed} · {member.location} · 500+ connections</span>
            </div>
            <div className="profile-hero__cta">
              <a className="nav-button nav-button--primary" href="/guide">Open to build</a>
              <a className="nav-button" href="/team">All employees</a>
            </div>
          </div>
          <div className="profile-strip">
            <p className="profile-strip__voice">"{member.voice}"</p>
            <div className="profile-meta">
              <a href={`/company/${company.slug}`}>
                <img src={company.logo} alt={`${company.name} logo`} loading="lazy" decoding="async" />
                <span>
                  <strong>{company.name}</strong>
                  <em>{company.industry}</em>
                </span>
              </a>
              <a href={`/company/${petworkCompanies[1].slug}`}>
                <img src={petworkCompanies[1].logo} alt={`${petworkCompanies[1].name} logo`} loading="lazy" decoding="async" />
                <span>
                  <strong>{petworkCompanies[1].name}</strong>
                  <em>Previously on the team</em>
                </span>
              </a>
            </div>
          </div>
        </section>

        <div className="profile-grid">
          <div className="profile-main">
            <Panel className="reveal">
              <div className="analytics-row">
                <div>
                  <strong>{(profile.posts[0]?.reactions ?? 200) + 97}</strong>
                  <span>profile views</span>
                </div>
                <div>
                  <strong>{profile.posts.reduce((sum, post) => sum + post.reactions, 0).toLocaleString()}</strong>
                  <span>post impressions</span>
                </div>
                <div>
                  <strong>{profile.skills.length * 31}</strong>
                  <span>search appearances</span>
                </div>
              </div>
            </Panel>

            <Panel title="Featured" className="reveal">
              <div className="featured-strip">
                {profile.features.map((feature) => (
                  <a className="feature-card" href={`/team/${profile.slug}#featured-${feature.title}`} key={feature.title}>
                    <span>Post</span>
                    <strong>{feature.title}</strong>
                    <img src={feature.asset.src} alt={feature.asset.alt} loading="lazy" decoding="async" />
                    <em>{feature.body}</em>
                  </a>
                ))}
                {profile.certifications.map((cert) => (
                  <a className="feature-card" href={`/credential/${cert.credentialId.toLowerCase()}`} key={cert.credentialId}>
                    <span>Credential</span>
                    <strong>{cert.name}</strong>
                    <img src={cert.image} alt={cert.name} loading="lazy" decoding="async" />
                    <em>{cert.issuer}</em>
                  </a>
                ))}
                {profile.projects.map((project) => (
                  <a className="feature-card" href={`/project/${slugify(project.name)}`} key={project.name}>
                    <span>Project</span>
                    <strong>{project.name}</strong>
                    <img src={project.asset} alt={project.name} loading="lazy" decoding="async" />
                    <em>{project.description}</em>
                  </a>
                ))}
              </div>
            </Panel>

            <Panel title="Recent activity" className="reveal">
              <div className="activity-grid">
                {feed.map((post) => (
                  <PostCard post={post} key={`${profile.slug}-${post.id}`} />
                ))}
              </div>
            </Panel>

            <Panel title="About" className="reveal">
              <p className="panel__lede">
                {profile.about} Dog-language sample: "{member.voice}" Last updated May 2026.
              </p>
              <div className="chips">
                {profile.skills.slice(0, 5).map((skill) => (
                  <span key={skill.name}>{skill.name}</span>
                ))}
              </div>
            </Panel>

            <Panel title="Services" className="reveal">
              <p className="panel__lede">{profile.services.intro}</p>
              <div className="chips chips--quiet">
                {profile.services.items.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </Panel>

            <Panel title="Experience" className="reveal">
              <div className="row-list">
                {profile.experience.map((job) => {
                  const jobCompany = getCompanyBySlug(job.companySlug);
                  return (
                    <article className="row" key={`${job.title}-${job.company}`}>
                      {jobCompany ? (
                        <img src={jobCompany.logo} alt={`${jobCompany.name} logo`} loading="lazy" decoding="async" />
                      ) : (
                        <div className="glyph">{job.company.slice(0, 1)}</div>
                      )}
                      <div>
                        <h3>{job.title}</h3>
                        <p>{job.company} · Full-time</p>
                        <span>{job.dates} · {job.location}</span>
                        <p>{job.summary}</p>
                        <ul>
                          {job.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  );
                })}
                {member.experience.map((job) => (
                  <article className="row" key={`${job.title}-${job.company}`}>
                    <div className="glyph">{job.company.slice(0, 1)}</div>
                    <div>
                      <h3>{job.title}</h3>
                      <p>{job.company}</p>
                      <span>{job.dates}</span>
                      <p>{job.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </Panel>

            <Panel title="Education" className="reveal">
              <div className="row-list">
                {profile.education.map((school) => (
                  <article className="row" key={school.school}>
                    <div className="glyph">{school.school.slice(0, 1)}</div>
                    <div>
                      <h3>{school.school}</h3>
                      <p>{school.degree}</p>
                      <span>{school.dates}</span>
                      <p>{school.notes}</p>
                    </div>
                  </article>
                ))}
              </div>
            </Panel>

            <Panel title="Licenses & certifications" count={profile.certifications.length} className="reveal">
              <div className="row-list">
                {profile.certifications.map((cert) => (
                  <a className="row" href={`/credential/${cert.credentialId.toLowerCase()}`} key={cert.credentialId}>
                    <img src={cert.image} alt={cert.name} loading="lazy" decoding="async" />
                    <div>
                      <h3>{cert.name}</h3>
                      <p>{cert.issuer}</p>
                      <span>{cert.issued} · Credential ID {cert.credentialId}</span>
                    </div>
                  </a>
                ))}
              </div>
            </Panel>

            <Panel title="Projects" className="reveal">
              <div className="row-list">
                {profile.projects.map((project) => (
                  <a className="row" href={`/project/${slugify(project.name)}`} key={project.name}>
                    <img src={project.asset} alt={project.name} loading="lazy" decoding="async" />
                    <div>
                      <h3>{project.name}</h3>
                      <p>Associated with {getCompanyBySlug(project.companySlug)?.name}</p>
                      <span>{project.dates}</span>
                      <p>{project.description}</p>
                    </div>
                  </a>
                ))}
              </div>
            </Panel>

            <Panel title="Skills" count={profile.skills.length} className="reveal">
              <div className="chips">
                {profile.skills.map((skill) => (
                  <span key={skill.name}>
                    {skill.name}
                    <em style={{ fontStyle: "normal", color: "var(--ink-muted)" }}> · {skill.endorsements}</em>
                  </span>
                ))}
              </div>
            </Panel>

            <Panel title="Recommendations" className="reveal">
              <div className="row-list">
                {profile.recommendations.map((rec) => {
                  const recommender = getMemberBySlug(rec.fromSlug);
                  return (
                    <article className="row" key={rec.fromName}>
                      {recommender ? (
                        <img src={recommender.image} alt={rec.fromName} loading="lazy" decoding="async" />
                      ) : (
                        <div className="glyph">{rec.fromName.slice(0, 1)}</div>
                      )}
                      <div>
                        <h3>{rec.fromName}</h3>
                        <span>{rec.relationship}</span>
                        <p>{rec.body}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </Panel>

            <Panel title="Publications, languages, interests, causes" className="reveal">
              <div className="row-list">
                {profile.publications.map((publication) => (
                  <article className="row" key={publication.title}>
                    <div className="glyph">P</div>
                    <div>
                      <h3>{publication.title}</h3>
                      <p>{publication.publisher} · {publication.date}</p>
                      <p>{publication.summary}</p>
                    </div>
                  </article>
                ))}
              </div>
              <div className="chips chips--quiet">
                {profile.languages.map((language) => (
                  <span key={language.name}>{language.name} · {language.proficiency}</span>
                ))}
                {profile.interests.map((interest) => (
                  <span key={interest.name}>{interest.name}</span>
                ))}
              </div>
              <div className="row-list">
                {profile.causes.map((cause) => (
                  <article className="row" key={cause.name}>
                    <div className="glyph glyph--red">+</div>
                    <div>
                      <h3>{cause.name}</h3>
                      <p>{cause.summary}</p>
                    </div>
                  </article>
                ))}
              </div>
            </Panel>
          </div>

          <aside className="profile-side">
            <Panel title="People also barked at" className="reveal">
              <div className="side-list">
                {teamMembers
                  .filter((item) => item.slug !== member.slug)
                  .slice(0, 4)
                  .map((item) => (
                    <a className="side-list-item" href={`/team/${item.slug}`} key={item.slug}>
                      <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
                      <span>
                        <strong>{item.name}</strong>
                        <em>{item.role}</em>
                      </span>
                    </a>
                  ))}
              </div>
            </Panel>
            <section className="panel panel--ad reveal">
              <img src="/brand/petops-logo.png" alt="PetOps" />
              <strong>Job search powered by your petwork.</strong>
              <p className="panel__lede">Six pets. Six fake companies. One increasingly serious roadmap.</p>
              <a className="nav-button nav-button--primary" href="/company">Explore companies</a>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function CompaniesPage() {
  const layoutClasses = [
    "company-card--hero",
    "company-card--tall",
    "company-card--wide",
    "company-card--narrow",
    "company-card--mini",
    "company-card--mini",
    "company-card--mini",
  ];

  return (
    <main className="canvas-page">
      <div className="canvas">
        <section className="section reveal">
          <header className="section__head">
            <div>
              <span className="overline">Petwork directory</span>
              <h2 className="section__title section__title--display">Pet employers.</h2>
              <p className="section__lede">
                Real-looking fake companies where dogs do reports, code reviews, distribution ops, sales calls, and deeply chaotic governance.
              </p>
            </div>
            <div>
              <a className="link-pill" href="/jobs">See open roles →</a>
            </div>
          </header>
          <div className="company-grid stagger">
            {petworkCompanies.map((company, index) => (
              <a
                className={`company-card reveal ${layoutClasses[index] ?? "company-card--mini"}`}
                href={`/company/${company.slug}`}
                key={company.slug}
              >
                <img src={company.coverImage} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                <div>
                  <img src={company.logo} alt={`${company.name} logo`} loading="lazy" decoding="async" />
                  <span>{company.industry}</span>
                  <strong>{company.name}</strong>
                  <p>{company.tagline}</p>
                </div>
              </a>
            ))}
          </div>
        </section>

        <LogoMarquee />

        <PetworkFeedSection />
        <JobsSection />
      </div>
    </main>
  );
}

function CompanyPage({ company }: { company: PetworkCompany }) {
  const employees = getCompanyEmployees(company.slug);
  const posts = getFeedPosts().filter((post) => post.companySlug === company.slug);
  const ceo = employees[0];

  return (
    <main className="canvas-page profile-canvas">
      <div className="canvas">
        <section className="profile-hero reveal" aria-label={`${company.name} profile`}>
          <div className="profile-hero__cover">
            <img src={company.coverImage} alt={`${company.name} office`} loading="lazy" decoding="async" />
          </div>
          <div className="profile-hero__body">
            <img
              className="profile-hero__avatar"
              src={company.logo}
              alt={`${company.name} logo`}
              style={{ objectFit: "contain", padding: 14, background: "#fff" }}
            />
            <div className="profile-hero__name">
              <span className="overline">Company · {company.founded}</span>
              <h1>{company.name}</h1>
              <p>{company.tagline}</p>
              <span>{company.industry} · {company.location} · {company.size}</span>
            </div>
            <div className="profile-hero__cta">
              <a className="nav-button nav-button--primary" href="/team">View employees</a>
              <a className="nav-button" href="/company">All companies</a>
            </div>
          </div>
          {ceo && (
            <div className="profile-strip">
              <p className="profile-strip__voice">"Reports get read here. Politely. Eventually."</p>
              <div className="profile-meta">
                <a href={`/team/${ceo.slug}`}>
                  <img src={getMemberBySlug(ceo.slug)?.image} alt={ceo.name} loading="lazy" decoding="async" />
                  <span>
                    <strong>{ceo.name}</strong>
                    <em>Senior pet employee</em>
                  </span>
                </a>
              </div>
            </div>
          )}
        </section>

        <div className="profile-grid">
          <div className="profile-main">
            <Panel title="About" className="reveal">
              <p className="panel__lede">{company.about}</p>
              <div className="chips">
                {company.specialties.map((specialty) => (
                  <span key={specialty}>{specialty}</span>
                ))}
              </div>
            </Panel>

            <Panel title="Quarterly numbers" className="reveal">
              <div className="quarterly-grid">
                <div><strong>38%</strong><span>more useful button signals</span></div>
                <div><strong>12k</strong><span>reports sat through bravely</span></div>
                <div><strong>4.8×</strong><span>treat-backed engagement</span></div>
              </div>
            </Panel>

            <Panel title="Employees" count={employees.length} className="reveal">
              <div className="people-row">
                {employees.map((profile) => {
                  const member = getMemberBySlug(profile.slug);
                  return (
                    <a href={`/team/${profile.slug}`} key={profile.slug}>
                      {member && <img src={member.image} alt={member.name} />}
                      <span>
                        <strong>{profile.name}</strong>
                        <em>{profile.headline}</em>
                      </span>
                    </a>
                  );
                })}
              </div>
            </Panel>

            <Panel title="Senior team" className="reveal">
              <div className="senior-grid">
                {seniorBoard.map((senior, index) => (
                  <article className="senior-card" key={senior.name}>
                    <div className="glyph">{senior.name.slice(0, 1)}</div>
                    <span>{index === 0 ? "Chief executive" : "Senior operator"}</span>
                    <strong>{senior.name}</strong>
                    <em>{senior.title}</em>
                    <p>{senior.note}</p>
                  </article>
                ))}
              </div>
            </Panel>

            <Panel title="Posts" className="reveal">
              <div className="activity-grid">
                {(posts.length ? posts : getFeedPosts().slice(0, 3)).map((post) => (
                  <PostCard post={post} key={`company-${post.id}`} />
                ))}
              </div>
            </Panel>

            <PetworkFeedSection compact />
            <JobsSection companySlug={company.slug} />
          </div>

          <aside className="profile-side">
            <Panel title="Similar companies" className="reveal">
              <div className="side-list">
                {petworkCompanies
                  .filter((item) => item.slug !== company.slug)
                  .slice(0, 4)
                  .map((item) => (
                    <CompanyLogo company={item} compact key={item.slug} />
                  ))}
              </div>
            </Panel>
            <section className="panel panel--ad reveal">
              <img src="/brand/petops-logo.png" alt="PetOps" />
              <strong>Hire pets. Ship weirdly good websites.</strong>
              <p className="panel__lede">Buttons in. Landing pages out. Bring your own snacks.</p>
              <a className="nav-button nav-button--primary" href="/guide">Build buttons</a>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

function PostDetailPage({ post }: { post: PetworkPost }) {
  const author = getMemberBySlug(post.authorSlug);
  const profile = getProfileBySlug(post.authorSlug);
  const company = post.companySlug ? getCompanyBySlug(post.companySlug) : null;
  const relatedPosts = getFeedPosts().filter((item) => item.id !== post.id).slice(0, 3);

  return (
    <main className="canvas-page profile-canvas">
      <div className="post-detail-layout">
        <a className="back-link reveal" href="/company">Back to petwork</a>

        <section className="post-detail-card reveal">
          <div className="post-detail-head">
            {author && <img src={author.image} alt={author.name} />}
            <div>
              <h1>{author?.name ?? "PetOps Employee"}</h1>
              <p>{profile?.headline ?? "PetOps contributor"}</p>
              <span>{company?.name ?? "PetOps"} · {post.createdAt}</span>
            </div>
          </div>
          <p className="post-detail-body">{post.body}</p>
          <img className="post-detail-image" src={post.asset.src} alt={post.asset.alt} loading="lazy" decoding="async" />
          <div className="post-detail-stats">
            <span>{post.reactions.toLocaleString()} reactions</span>
            <span>{post.comments.length} comments</span>
            <span>{Math.max(1, Math.round(post.reactions / 88))} reposts</span>
          </div>
          <div className="post-detail-actions">
            <button type="button">Like</button>
            <button type="button">Comment</button>
            <button type="button">Repost</button>
            <button type="button">Send</button>
          </div>
        </section>

        <Panel title="Comments" count={post.comments.length} className="reveal">
          <div className="row-list">
            {post.comments.map((comment) => {
              const commenter = getMemberBySlug(comment.authorSlug);
              return (
                <article className="row" key={comment.id}>
                  {commenter ? (
                    <img src={commenter.image} alt={commenter.name} loading="lazy" decoding="async" />
                  ) : (
                    <div className="glyph">·</div>
                  )}
                  <div>
                    <h3>{commenter?.name ?? "PetOps commenter"}</h3>
                    <span>{comment.createdAt} · {comment.reactions} reactions</span>
                    <p>{comment.body}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </Panel>

        <Panel title="Related posts" className="reveal">
          <div className="activity-grid">
            {relatedPosts.map((item) => (
              <PostCard post={item} key={`related-${item.id}`} />
            ))}
          </div>
        </Panel>
      </div>
    </main>
  );
}

function StoryDetailPage({ story }: { story: (typeof ecosystemStories)[number] }) {
  const relatedStories = ecosystemStories.filter((item) => item.slug !== story.slug).slice(0, 3);

  return (
    <main className="canvas-page profile-canvas">
      <div className="post-detail-layout">
        <a className="back-link reveal" href="/company">Back to companies</a>

        <section className="post-detail-card reveal">
          <div className="post-detail-head">
            <img src="/brand/petops-logo.png" alt="PetOps" />
            <div>
              <h1>PetOps Petwork</h1>
              <p>Fictional company ecosystem updates for dogs with jobs.</p>
              <span>Story post · May 2026</span>
            </div>
          </div>
          <p className="post-detail-body">{story.title}. {story.body}</p>
          <img className="post-detail-image" src={story.image} alt={story.title} loading="lazy" decoding="async" />
          <div className="post-detail-stats">
            <span>1,248 reactions</span>
            <span>42 comments</span>
            <span>18 reposts</span>
          </div>
          <div className="post-detail-actions">
            <button type="button">Like</button>
            <button type="button">Comment</button>
            <button type="button">Repost</button>
            <button type="button">Send</button>
          </div>
        </section>

        <Panel title="Conversation" className="reveal">
          <div className="row-list">
            {seniorBoard.slice(0, 3).map((senior) => (
              <article className="row" key={senior.name}>
                <div className="glyph">{senior.name.slice(0, 1)}</div>
                <div>
                  <h3>{senior.name}</h3>
                  <span>{senior.title}</span>
                  <p>{senior.note}</p>
                </div>
              </article>
            ))}
          </div>
        </Panel>

        <Panel title="More stories" className="reveal">
          <div className="scroller">
            {relatedStories.map((item) => (
              <a className="story-card" href={`/story/${item.slug}`} key={item.slug}>
                <img src={item.image} alt={item.title} loading="lazy" decoding="async" />
                <span>Story post</span>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
              </a>
            ))}
          </div>
        </Panel>
      </div>
    </main>
  );
}

function JobsPage() {
  return (
    <main className="canvas-page">
      <div className="canvas">
        <section className="section reveal">
          <header className="section__head">
            <div>
              <span className="overline overline--red">Now hiring</span>
              <h2 className="section__title section__title--display">Pet jobs.</h2>
              <p className="section__lede">
                Roles for dogs who can sit, click, review reports, and occasionally pretend the meeting should have been an email.
              </p>
            </div>
            <div>
              <a className="link-pill" href="/company">Browse companies →</a>
            </div>
          </header>
        </section>
        <JobsSection />
        <LogoMarquee />
      </div>
    </main>
  );
}

function JobDetailPage({ job }: { job: (typeof petJobs)[number] }) {
  const company = getCompanyBySlug(job.companySlug);
  const employees = getCompanyEmployees(job.companySlug);

  return (
    <main className="canvas-page profile-canvas">
      <div className="post-detail-layout">
        <a className="back-link reveal" href="/jobs">Back to jobs</a>

        <section className="job-detail-card reveal">
          <img className="post-detail-image" src={job.image} alt={job.title} loading="lazy" decoding="async" />
          <div className="job-detail-copy">
            <span>{job.type}</span>
            <h1>{job.title}</h1>
            <p>{company?.name} · {job.location}</p>
            <strong>{job.summary}</strong>
            <div className="route-buttons">
              <button className="nav-button nav-button--primary" type="button">Apply with pawfile</button>
              {company && <a className="nav-button" href={`/company/${company.slug}`}>View company</a>}
            </div>
          </div>
        </section>

        <Panel title="What you will do" className="reveal">
          <div className="row-list">
            {job.requirements.map((requirement) => (
              <article className="row" key={requirement}>
                <div className="glyph">✓</div>
                <div>
                  <h3>{requirement}</h3>
                  <p>Translated from dog-language expectations into something HR can understand.</p>
                </div>
              </article>
            ))}
          </div>
        </Panel>

        <Panel title="People you may work with" className="reveal">
          <div className="people-row">
            {employees.map((profile) => {
              const member = getMemberBySlug(profile.slug);
              return (
                <a href={`/team/${profile.slug}`} key={profile.slug}>
                  {member && <img src={member.image} alt={member.name} />}
                  <span>
                    <strong>{profile.name}</strong>
                    <em>{profile.headline}</em>
                  </span>
                </a>
              );
            })}
          </div>
        </Panel>
      </div>
    </main>
  );
}

function CredentialDetailPage({ item }: { item: NonNullable<ReturnType<typeof getCredentialById>> }) {
  const { credential, profile } = item;
  const member = profile ? getMemberBySlug(profile.slug) : null;

  return (
    <main className="canvas-page profile-canvas">
      <div className="post-detail-layout">
        <a className="back-link reveal" href={member ? `/team/${member.slug}` : "/team"}>
          {member ? `Back to ${member.name}` : "Back to team"}
        </a>

        <section className="job-detail-card reveal">
          <img className="post-detail-image credential-image" src={credential.image} alt={credential.name} loading="lazy" decoding="async" />
          <div className="job-detail-copy">
            <span>Credential</span>
            <h1>{credential.name}</h1>
            <p>{credential.issuer} · Issued {credential.issued}</p>
            <strong>Credential ID {credential.credentialId}</strong>
            <div className="route-buttons">
              {member && <a className="nav-button nav-button--primary" href={`/team/${member.slug}`}>View holder</a>}
              <a className="nav-button" href="/company">Explore companies</a>
            </div>
          </div>
        </section>

        <Panel title="Credential story" className="reveal">
          <p className="panel__lede">
            A dog-version professional certificate for PetOps teams. It proves the holder can sit through cloud governance,
            button telemetry, and at least one meeting where someone says agent workflow.
          </p>
        </Panel>
      </div>
    </main>
  );
}

function ProjectDetailPage({ item }: { item: NonNullable<ReturnType<typeof getProjectBySlug>> }) {
  const { project, profile } = item;
  const member = profile ? getMemberBySlug(profile.slug) : null;
  const company = getCompanyBySlug(project.companySlug);

  return (
    <main className="canvas-page profile-canvas">
      <div className="post-detail-layout">
        <a className="back-link reveal" href={member ? `/team/${member.slug}` : "/team"}>
          {member ? `Back to ${member.name}` : "Back to team"}
        </a>

        <section className="job-detail-card reveal">
          <img className="post-detail-image" src={project.asset} alt={project.name} loading="lazy" decoding="async" />
          <div className="job-detail-copy">
            <span>Project</span>
            <h1>{project.name}</h1>
            <p>{company?.name} · {project.dates}</p>
            <strong>{project.description}</strong>
            <div className="route-buttons">
              {member && <a className="nav-button nav-button--primary" href={`/team/${member.slug}`}>View owner</a>}
              {company && <a className="nav-button" href={`/company/${company.slug}`}>View company</a>}
            </div>
          </div>
        </section>

        <Panel title="Project notes" className="reveal">
          <div className="row-list">
            <article className="row">
              <div className="glyph">1</div>
              <div>
                <h3>Dog-controlled input</h3>
                <p>Button choices were treated like product requirements, except somehow more decisive.</p>
              </div>
            </article>
            <article className="row">
              <div className="glyph">2</div>
              <div>
                <h3>Agent-generated output</h3>
                <p>The AI converted pet opinion into deployable website direction and social-ready proof.</p>
              </div>
            </article>
            <article className="row">
              <div className="glyph">3</div>
              <div>
                <h3>Shareable meme layer</h3>
                <p>The final artifact was designed to look serious enough for work and unserious enough for the timeline.</p>
              </div>
            </article>
          </div>
        </Panel>
      </div>
    </main>
  );
}

type CartItem = {
  slug: string;
  quantity: number;
};

// Sort modes offered by the store toolbar. "featured" preserves the authored
// order in storeProducts; the price modes sort a shallow copy so the source
// array is never mutated.
type StoreSort = "featured" | "price-low" | "price-high";

function StorePage({
  cart,
  onAddToCart,
  onRemoveFromCart,
  onClearCart,
}: {
  cart: CartItem[];
  onAddToCart: (slug: string) => void;
  onRemoveFromCart: (slug: string) => void;
  onClearCart: () => void;
}) {
  // Live client-side store search + sort. Everything runs against the local
  // storeProducts array, so there is no network round-trip and the grid
  // updates as the shopper types.
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<StoreSort>("featured");

  const visibleProducts = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matched = needle
      ? storeProducts.filter((product) =>
          [product.name, product.shortName, product.summary].some((field) =>
            field.toLowerCase().includes(needle),
          ),
        )
      : storeProducts;

    if (sort === "price-low") {
      return [...matched].sort((a, b) => a.price - b.price);
    }
    if (sort === "price-high") {
      return [...matched].sort((a, b) => b.price - a.price);
    }
    return matched;
  }, [query, sort]);

  return (
    <main className="store-page">
      <section className="store-hero">
        <div>
          <p className="display-line">Store.</p>
          <p className="story__text">
            Buy the pet buttons, buy the computing unit, grab the complete bundle, or source the parts yourself.
          </p>
        </div>
        <img src="/store-assets/both-buttons.png" alt="Red and blue pet buttons shown as a pair" loading="lazy" decoding="async" />
      </section>

      <section className="buy-paths" aria-label="Buying options">
        {sourceOptions.map((option) => (
          <span key={option}>{option}</span>
        ))}
      </section>

      <section className="store-toolbar" aria-label="Search and sort products">
        <label className="store-search">
          <span className="visually-hidden">Search products</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search buttons, hardware, bundles…"
            aria-label="Search products"
          />
        </label>
        <label className="store-sort">
          <span>Sort</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as StoreSort)}>
            <option value="featured">Featured</option>
            <option value="price-low">Price · low to high</option>
            <option value="price-high">Price · high to low</option>
          </select>
        </label>
      </section>

      {visibleProducts.length === 0 ? (
        <p className="store-empty story__text">
          No kit matches “{query.trim()}”. Try a broader word — even the pets fail some prompts.
        </p>
      ) : (
        <section className="store-grid" aria-label="Store products">
          {visibleProducts.map((product) => (
            <article className="store-card" key={product.slug}>
              <a href={`/store/${product.slug}`}>
                <img src={product.image} alt={product.name} loading="lazy" decoding="async" />
                <span>{product.shortName}</span>
                <strong>{product.name}</strong>
                <p>{product.summary}</p>
              </a>
              <div className="store-card__actions">
                <span>{formatPrice(product.price)}</span>
                <button className="nav-button" type="button" onClick={() => onAddToCart(product.slug)}>
                  Add to cart
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="source-panel">
        <div>
          <p className="display-line">DIY or source.</p>
          <p className="story__text">
            The store is optional. Build the buttons from cardboard, source equivalent hardware, or buy the clean set here.
          </p>
        </div>
        <div className="route-buttons">
          <a className="nav-button" href="/guide#materials">
            DIY materials
          </a>
          <a className="nav-button" href="/guide#steps">
            Build guide
          </a>
        </div>
      </section>

      <CartPanel cart={cart} onAddToCart={onAddToCart} onRemoveFromCart={onRemoveFromCart} onClearCart={onClearCart} />
    </main>
  );
}

function ProductPage({
  product,
  cart,
  onAddToCart,
  onRemoveFromCart,
  onClearCart,
}: {
  product: (typeof storeProducts)[number];
  cart: CartItem[];
  onAddToCart: (slug: string) => void;
  onRemoveFromCart: (slug: string) => void;
  onClearCart: () => void;
}) {
  const relatedProducts = storeProducts.filter((item) => item.slug !== product.slug).slice(0, 3);

  return (
    <main className="product-page">
      <section className="product-detail">
        <div className="product-gallery">
          <img className="product-gallery__main" src={product.gallery[0]} alt={product.name} loading="lazy" decoding="async" />
          <div>
            {product.gallery.map((image) => (
              <img src={image} alt={`${product.name} product view`} key={image} loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
        <div className="product-info">
          <a className="back-link" href="/store">
            Store
          </a>
          <h1>{product.name}</h1>
          <p>{product.detail}</p>
          <strong>{formatPrice(product.price)}</strong>
          <div className="product-actions">
            <button className="nav-button" type="button" onClick={() => onAddToCart(product.slug)}>
              Add to cart
            </button>
            <a className="nav-button" href="/guide">
              DIY instead
            </a>
          </div>
          <div className="product-lists">
            <div>
              <h2>Includes</h2>
              <ul>
                {product.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2>Details</h2>
              <ul>
                {product.specs.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="related-products" aria-label="Related products">
        <p className="display-line">Also useful.</p>
        <div className="store-grid store-grid--compact">
          {relatedProducts.map((item) => (
            <article className="store-card" key={item.slug}>
              <a href={`/store/${item.slug}`}>
                <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
                <span>{item.shortName}</span>
                <strong>{item.name}</strong>
                <p>{item.summary}</p>
              </a>
            </article>
          ))}
        </div>
      </section>

      <CartPanel cart={cart} onAddToCart={onAddToCart} onRemoveFromCart={onRemoveFromCart} onClearCart={onClearCart} />
    </main>
  );
}

// Promo codes recognised at checkout. Keys are matched case-insensitively;
// each rate is a fractional discount applied to the cart subtotal. Kept as a
// small local table so the whole flow stays client-side and offline-friendly.
const promoCodes: Record<string, { rate: number; label: string }> = {
  SNACKS: { rate: 0.1, label: "Snack budget — 10% off" },
  GOODBOY: { rate: 0.15, label: "Good boy discount — 15% off" },
  SHIPIT: { rate: 0.2, label: "Agent shipped it — 20% off" },
};

function CartPanel({
  cart,
  onAddToCart,
  onRemoveFromCart,
  onClearCart,
}: {
  cart: CartItem[];
  onAddToCart: (slug: string) => void;
  onRemoveFromCart: (slug: string) => void;
  onClearCart: () => void;
}) {
  const cartRows = cart
    .map((item) => {
      const product = storeProducts.find((candidate) => candidate.slug === item.slug);
      return product ? { ...item, product } : null;
    })
    .filter((item): item is CartItem & { product: (typeof storeProducts)[number] } => item !== null);
  const subtotal = cartRows.reduce((total, item) => total + item.product.price * item.quantity, 0);

  // Promo code state. The applied code persists in localStorage so a shopper's
  // discount survives a reload, matching how the cart itself is stored.
  const [codeInput, setCodeInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(() => {
    const saved = window.localStorage.getItem("bitch-code-promo");
    return saved && promoCodes[saved] ? saved : null;
  });
  const [promoError, setPromoError] = useState("");

  useEffect(() => {
    if (appliedCode) {
      window.localStorage.setItem("bitch-code-promo", appliedCode);
    } else {
      window.localStorage.removeItem("bitch-code-promo");
    }
  }, [appliedCode]);

  const applyPromo = () => {
    const normalized = codeInput.trim().toUpperCase();
    if (!normalized) return;
    if (promoCodes[normalized]) {
      setAppliedCode(normalized);
      setPromoError("");
      setCodeInput("");
    } else {
      setPromoError("The pet does not recognise that code.");
    }
  };

  const promo = appliedCode ? promoCodes[appliedCode] : null;
  const discount = promo ? subtotal * promo.rate : 0;
  const total = subtotal - discount;

  return (
    <section className="cart-panel" id="cart" aria-label="Cart">
      <div className="cart-panel__heading">
        <p className="display-line">Cart.</p>
        <span>{cartRows.reduce((total, item) => total + item.quantity, 0)} items</span>
      </div>
      {cartRows.length === 0 ? (
        <p className="story__text">Cart is empty. The pet has not committed capital yet.</p>
      ) : (
        <>
          <div className="cart-rows">
            {cartRows.map((item) => (
              <div className="cart-row" key={item.slug}>
                <img src={item.product.image} alt={item.product.name} loading="lazy" decoding="async" />
                <div>
                  <strong>{item.product.name}</strong>
                  <span>
                    {formatPrice(item.product.price)} × {item.quantity}
                  </span>
                </div>
                <div className="cart-row__buttons">
                  <button type="button" onClick={() => onRemoveFromCart(item.slug)} aria-label={`Remove ${item.product.name}`}>
                    -
                  </button>
                  <button type="button" onClick={() => onAddToCart(item.slug)} aria-label={`Add ${item.product.name}`}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-promo">
            {promo ? (
              <div className="cart-promo__applied">
                <span>
                  <strong>{appliedCode}</strong> · {promo.label}
                </span>
                <button type="button" onClick={() => setAppliedCode(null)} aria-label="Remove promo code">
                  Remove
                </button>
              </div>
            ) : (
              <form
                className="cart-promo__form"
                onSubmit={(event) => {
                  event.preventDefault();
                  applyPromo();
                }}
              >
                <label className="visually-hidden" htmlFor="cart-promo-input">
                  Promo code
                </label>
                <input
                  id="cart-promo-input"
                  type="text"
                  value={codeInput}
                  onChange={(event) => {
                    setCodeInput(event.target.value);
                    if (promoError) setPromoError("");
                  }}
                  placeholder="Promo code"
                  autoComplete="off"
                />
                <button className="nav-button" type="submit">
                  Apply
                </button>
              </form>
            )}
            {promoError ? <p className="cart-promo__error">{promoError}</p> : null}
          </div>

          {promo ? (
            <div className="cart-total cart-total--muted">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
          ) : null}
          {promo ? (
            <div className="cart-total cart-total--discount">
              <span>Discount ({Math.round(promo.rate * 100)}%)</span>
              <span>-{formatPrice(discount)}</span>
            </div>
          ) : null}
          <div className="cart-total">
            <span>{promo ? "Total" : "Subtotal"}</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <div className="route-buttons">
            <button className="nav-button" type="button">
              Checkout
            </button>
            <button className="nav-button" type="button" onClick={onClearCart}>
              Clear cart
            </button>
          </div>
        </>
      )}
    </section>
  );
}

function GuidePage() {
  return (
    <main className="guide-page">
      <section className="tutorial-hero">
        <div className="tutorial-hero__copy">
          <p className="display-line">DIY buttons.</p>
          <p className="story__text">
            Build the big Yes and No buttons first. Then let the pet start voting.
          </p>
          <div className="route-buttons" aria-label="Guide navigation">
            <a className="nav-button" href="#materials">
              Materials
            </a>
            <a className="nav-button" href="#steps">
              Steps
            </a>
            <a className="nav-button" href="/github">
              Plugin
            </a>
          </div>
        </div>
        <img
          className="tutorial-video"
          src="/tutorial-assets/selected-frames/step-4-final-test.jpg"
          alt="Finished DIY pet button test setup"
        />
      </section>

      <section className="tutorial-materials" id="materials">
        <p className="display-line">Materials.</p>
        <MaterialsProject />
      </section>

      <section className="tutorial-steps" id="steps" aria-label="Large push button tutorial steps">
        {tutorialSteps.map((step) => (
          <article className="tutorial-step" id={step.id} key={step.id}>
            <figure>
              <img src={step.image} alt={step.alt} loading="lazy" decoding="async" />
              <figcaption>{step.caption}</figcaption>
            </figure>
            <div className="tutorial-step__copy">
              <div className="tutorial-step__title">
                <span>{step.label}</span>
                <h2>{step.title}</h2>
              </div>
              <p>{step.body}</p>
              <ul className="checks">
                {step.checks.map((check) => (
                  <li key={check}>{check}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}

function GitHubPage() {
  return (
    <main>
      <section className="plain-page">
        <p className="display-line">GitHub.</p>
        <p className="story__text">
          The Claude Codex plugin is where the pet's Yes or No choices become a generated landing page.
        </p>
        <div className="details__rows">
          <div className="details__row">
            <span>01</span>
            <p>Use the plugin to turn button clicks into design direction.</p>
          </div>
          <div className="details__row">
            <span>02</span>
            <p>Generate a unique landing page from the pet's answers.</p>
          </div>
          <div className="details__row">
            <span>03</span>
            <p>Deploy it live and post the result.</p>
          </div>
        </div>
        <div className="route-buttons">
          <a className="nav-button" href="/guide">
            Build buttons
          </a>
          <a className="nav-button" href="/">
            Back home
          </a>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  useRevealOnScroll();

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("bitch-code-cart") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const route = useMemo(() => {
    const parts = window.location.pathname.replace(/^\/+/, "").split("/").filter(Boolean);
    const page = parts[0] || "home";
    const dog = page === "team" && parts[1] ? teamMembers.find((member) => member.slug === parts[1]) : null;
    const company =
      page === "company" && parts[1]
        ? getCompanyBySlug(parts[1] as CompanySlug)
        : null;
    const post = page === "post" && parts[1] ? getPostById(parts[1]) : null;
    const story = page === "story" && parts[1] ? getStoryBySlug(parts[1]) : null;
    const job = page === "jobs" && parts[1] ? getJobBySlug(parts[1]) : null;
    const credential = page === "credential" && parts[1] ? getCredentialById(parts[1]) : null;
    const project = page === "project" && parts[1] ? getProjectBySlug(parts[1]) : null;
    const product =
      page === "store" && parts[1] ? storeProducts.find((item) => item.slug === parts[1]) : null;

    return {
      page:
        page === "guide" ||
        page === "github" ||
        page === "team" ||
        page === "store" ||
        page === "company" ||
        page === "post" ||
        page === "story" ||
        page === "jobs" ||
        page === "credential" ||
        page === "project"
          ? page
          : "home",
      dog,
      company,
      post,
      story,
      job,
      credential,
      project,
      product,
    };
  }, []);

  useEffect(() => {
    document.body.dataset.page = route.page;
    document.title = route.product
      ? `${route.product.name} / Bitch Code`
      : route.post
      ? `Post / PetOps`
      : route.story
      ? `${route.story.title} / PetOps`
      : route.job
      ? `${route.job.title} / PetOps Jobs`
      : route.credential
      ? `${route.credential.credential.name} / PetOps`
      : route.project
      ? `${route.project.project.name} / PetOps`
      : route.company
      ? `${route.company.name} / PetOps`
      : route.dog
      ? `${route.dog.name} / Bitch Code`
      : route.page === "home"
        ? "Bitch Code"
        : `Bitch Code / ${route.page}`;
  }, [route]);

  useEffect(() => {
    window.localStorage.setItem("bitch-code-cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (slug: string) => {
    track("add_to_cart", { slug });
    setCart((current) => {
      const existing = current.find((item) => item.slug === slug);

      if (existing) {
        return current.map((item) =>
          item.slug === slug ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...current, { slug, quantity: 1 }];
    });
  };

  const removeFromCart = (slug: string) => {
    setCart((current) =>
      current
        .map((item) => (item.slug === slug ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const pageContent = route.dog ? (
    <DogProfilePage member={route.dog} />
  ) : route.post ? (
    <PostDetailPage post={route.post} />
  ) : route.story ? (
    <StoryDetailPage story={route.story} />
  ) : route.job ? (
    <JobDetailPage job={route.job} />
  ) : route.credential ? (
    <CredentialDetailPage item={route.credential} />
  ) : route.project ? (
    <ProjectDetailPage item={route.project} />
  ) : route.company ? (
    <CompanyPage company={route.company} />
  ) : route.product ? (
    <ProductPage
      product={route.product}
      cart={cart}
      onAddToCart={addToCart}
      onRemoveFromCart={removeFromCart}
      onClearCart={clearCart}
    />
  ) : route.page === "guide" ? (
    <GuidePage />
  ) : route.page === "github" ? (
    <GitHubPage />
  ) : route.page === "team" ? (
    <TeamPage />
  ) : route.page === "company" ? (
    <CompaniesPage />
  ) : route.page === "jobs" ? (
    <JobsPage />
  ) : route.page === "store" ? (
    <StorePage
      cart={cart}
      onAddToCart={addToCart}
      onRemoveFromCart={removeFromCart}
      onClearCart={clearCart}
    />
  ) : (
    <HomePage />
  );

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header cartCount={cartCount} currentPage={route.page} />
      <div id="main-content" tabIndex={-1}>
        {pageContent}
      </div>
      <Footer />
    </>
  );
}
