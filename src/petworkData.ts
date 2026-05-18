export type TeamSlug = "mochi" | "waffles" | "pixel" | "bean" | "nori" | "luna";

export type CompanySlug =
  | "fetchworks"
  | "pawstack"
  | "snoutly"
  | "kennelcloud"
  | "barklane"
  | "treatgrid";

export type PetworkImage = {
  src: string;
  alt: string;
};

export type PetworkCompany = {
  slug: CompanySlug;
  name: string;
  tagline: string;
  industry: string;
  location: string;
  size: string;
  founded: number;
  logo: string;
  coverImage: string;
  about: string;
  specialties: string[];
};

export type ProfileExperience = {
  title: string;
  companySlug: CompanySlug;
  company: string;
  dates: string;
  location: string;
  summary: string;
  highlights: string[];
};

export type ProfileEducation = {
  school: string;
  degree: string;
  dates: string;
  notes: string;
};

export type ProfileCertification = {
  name: string;
  issuer: string;
  issued: string;
  credentialId: string;
  image: string;
};

export type ProfileProject = {
  name: string;
  companySlug: CompanySlug;
  dates: string;
  description: string;
  asset: string;
};

export type ProfileSkill = {
  name: string;
  endorsements: number;
};

export type ProfileRecommendation = {
  fromName: string;
  fromSlug: TeamSlug;
  relationship: string;
  body: string;
};

export type ProfilePublication = {
  title: string;
  publisher: string;
  date: string;
  summary: string;
};

export type ProfileLanguage = {
  name: string;
  proficiency: string;
};

export type ProfileInterest = {
  name: string;
  type: "company" | "creator" | "topic";
};

export type ProfileCause = {
  name: string;
  summary: string;
};

export type PetworkComment = {
  id: string;
  authorSlug: TeamSlug;
  body: string;
  reactions: number;
  createdAt: string;
};

export type PetworkPost = {
  id: string;
  authorSlug: TeamSlug;
  companySlug?: CompanySlug;
  createdAt: string;
  body: string;
  asset: PetworkImage;
  reactions: number;
  comments: PetworkComment[];
};

export type ProfileServices = {
  intro: string;
  items: string[];
};

export type ProfileFeature = {
  title: string;
  body: string;
  asset: PetworkImage;
};

export type TeamProfileExtension = {
  slug: TeamSlug;
  name: string;
  headline: string;
  backdrop: string;
  companySlug: CompanySlug;
  about: string;
  services: ProfileServices;
  features: ProfileFeature[];
  experience: ProfileExperience[];
  education: ProfileEducation[];
  certifications: ProfileCertification[];
  projects: ProfileProject[];
  skills: ProfileSkill[];
  recommendations: ProfileRecommendation[];
  publications: ProfilePublication[];
  languages: ProfileLanguage[];
  interests: ProfileInterest[];
  causes: ProfileCause[];
  posts: PetworkPost[];
  comments: PetworkComment[];
};

export const petworkCompanies: PetworkCompany[] = [
  {
    slug: "fetchworks",
    name: "FetchWorks",
    tagline: "Product ops for pets with deadlines and opinions.",
    industry: "PetOps SaaS",
    location: "Austin, TX",
    size: "51-200 employees",
    founded: 2024,
    logo: "/employers/fetchworks-logo.png",
    coverImage: "/social-assets/fetchworks-office.jpg",
    about: "FetchWorks helps pet-led teams turn button taps, barks, and dramatic sighs into shipped product decisions.",
    specialties: ["PetOps", "workflow automation", "button telemetry", "treat-backed prioritization"],
  },
  {
    slug: "pawstack",
    name: "PawStack",
    tagline: "The developer platform for snack-aware agents.",
    industry: "Developer Tools",
    location: "Seattle, WA",
    size: "11-50 employees",
    founded: 2025,
    logo: "/employers/pawstack-logo.png",
    coverImage: "/social-assets/pawstack-terminal.jpg",
    about: "PawStack builds APIs, prompt kits, and observability for teams letting animals influence production software.",
    specialties: ["PetCode", "agent tooling", "prompt schemas", "tiny keyboard supervision"],
  },
  {
    slug: "snoutly",
    name: "Snoutly",
    tagline: "Social listening, but the listeners have excellent noses.",
    industry: "Brand Intelligence",
    location: "Brooklyn, NY",
    size: "201-500 employees",
    founded: 2023,
    logo: "/employers/snoutly-logo.png",
    coverImage: "/social-assets/snoutly-listening.jpg",
    about: "Snoutly turns pet reactions into campaign insights for brands that can admit the dog had the better take.",
    specialties: ["social listening", "campaign strategy", "sentiment sniffing", "brand voice"],
  },
  {
    slug: "kennelcloud",
    name: "KennelCloud",
    tagline: "Enterprise cloud governance with more naps.",
    industry: "Cloud Infrastructure",
    location: "Denver, CO",
    size: "501-1,000 employees",
    founded: 2022,
    logo: "/employers/kennelcloud-logo.png",
    coverImage: "/social-assets/kennelcloud-dashboard.jpg",
    about: "KennelCloud gives pet-run organizations permissioning, compliance, and nap-safe incident workflows.",
    specialties: ["cloud governance", "security review", "compliance", "incident routing"],
  },
  {
    slug: "barklane",
    name: "Barklane",
    tagline: "Outbound sales infrastructure for loud little closers.",
    industry: "Sales Technology",
    location: "Chicago, IL",
    size: "51-200 employees",
    founded: 2024,
    logo: "/employers/barklane-logo.png",
    coverImage: "/social-assets/barklane-salesfloor.jpg",
    about: "Barklane helps high-energy sales teams qualify leads, follow up, and howl politely at churn risk.",
    specialties: ["pipeline ops", "call coaching", "CRM hygiene", "demo booking"],
  },
  {
    slug: "treatgrid",
    name: "TreatGrid",
    tagline: "Rewards systems for behavior, retention, and excellent sitting.",
    industry: "People and Pet Enablement",
    location: "San Diego, CA",
    size: "11-50 employees",
    founded: 2025,
    logo: "/employers/treatgrid-logo.png",
    coverImage: "/social-assets/treatgrid-rewards.jpg",
    about: "TreatGrid designs incentive loops for mixed human-pet teams where morale is measured in crunch per sprint.",
    specialties: ["employee rewards", "learning paths", "retention programs", "snack economics"],
  },
];

const doggleCloudCertification: ProfileCertification = {
  name: "Doggle Cloud PetOps Architect",
  issuer: "Doggle Cloud",
  issued: "Apr 2026",
  credentialId: "DCP-PAW-2049",
  image: "/social-assets/cert-doggle-cloud.jpg",
};

const microbarkCertification: ProfileCertification = {
  name: "MicroBark Certified PetCode Associate",
  issuer: "MicroBark",
  issued: "Jan 2026",
  credentialId: "MBCA-SIT-118",
  image: "/social-assets/cert-microbark.jpg",
};

export const petworkPosts: PetworkPost[] = [
  {
    id: "post-mochi-launch-room",
    authorSlug: "mochi",
    companySlug: "fetchworks",
    createdAt: "2026-05-01",
    body: "Launched a landing page after three Yes taps and one suspicious zoomie. Conversion is up. Morale is crumbs.",
    asset: { src: "/social-assets/mochi-launch-room.jpg", alt: "Mochi beside a launch dashboard" },
    reactions: 924,
    comments: [
      {
        id: "comment-waffles-mochi-launch",
        authorSlug: "waffles",
        body: "The hero finally has snack tension. Proud and slightly concerned.",
        reactions: 88,
        createdAt: "2026-05-01",
      },
      {
        id: "comment-pixel-mochi-launch",
        authorSlug: "pixel",
        body: "Please document the zoomie as a valid event source.",
        reactions: 64,
        createdAt: "2026-05-01",
      },
    ],
  },
  {
    id: "post-waffles-brand-voice",
    authorSlug: "waffles",
    companySlug: "snoutly",
    createdAt: "2026-04-26",
    body: "Reminder: brand voice is not 'quirky' just because someone typed woof in the subject line. Make it useful. Then make it cute.",
    asset: { src: "/social-assets/waffles-brand-board.jpg", alt: "Waffles reviewing a brand board" },
    reactions: 1180,
    comments: [
      {
        id: "comment-nori-waffles-brand",
        authorSlug: "nori",
        body: "Useful first. Cute second. Good.",
        reactions: 142,
        createdAt: "2026-04-26",
      },
      {
        id: "comment-luna-waffles-brand",
        authorSlug: "luna",
        body: "Can I say useful on the cold call or is that too sincere?",
        reactions: 73,
        createdAt: "2026-04-26",
      },
    ],
  },
  {
    id: "post-pixel-schema",
    authorSlug: "pixel",
    companySlug: "pawstack",
    createdAt: "2026-04-22",
    body: "PetCode tip: if your button event has no enum, your roadmap is just vibes wearing a lanyard.",
    asset: { src: "/social-assets/pixel-schema-wall.jpg", alt: "Pixel sitting by a schema diagram" },
    reactions: 771,
    comments: [
      {
        id: "comment-bean-pixel-schema",
        authorSlug: "bean",
        body: "Finally, a post Legal can respect.",
        reactions: 91,
        createdAt: "2026-04-22",
      },
      {
        id: "comment-mochi-pixel-schema",
        authorSlug: "mochi",
        body: "Enum should include party.",
        reactions: 109,
        createdAt: "2026-04-22",
      },
    ],
  },
  {
    id: "post-bean-governance",
    authorSlug: "bean",
    companySlug: "kennelcloud",
    createdAt: "2026-04-18",
    body: "Governance is saying no with a calendar invite. PetOps teams need guardrails, audit logs, and one chair nobody else can sit in.",
    asset: { src: "/social-assets/bean-boardroom.jpg", alt: "Bean in a boardroom chair" },
    reactions: 642,
    comments: [
      {
        id: "comment-nori-bean-governance",
        authorSlug: "nori",
        body: "Chair clause is essential.",
        reactions: 77,
        createdAt: "2026-04-18",
      },
      {
        id: "comment-waffles-bean-governance",
        authorSlug: "waffles",
        body: "Can we make audit logs less beige? asking for the brand.",
        reactions: 58,
        createdAt: "2026-04-18",
      },
    ],
  },
  {
    id: "post-nori-minimal",
    authorSlug: "nori",
    companySlug: "treatgrid",
    createdAt: "2026-04-12",
    body: "Deleted 47% of the onboarding flow. Completion went up. Silence remains undefeated.",
    asset: { src: "/social-assets/nori-clean-flow.jpg", alt: "Nori near a simplified onboarding flow" },
    reactions: 1304,
    comments: [
      {
        id: "comment-pixel-nori-minimal",
        authorSlug: "pixel",
        body: "I miss the optional metadata, but the results are annoying and correct.",
        reactions: 119,
        createdAt: "2026-04-12",
      },
      {
        id: "comment-bean-nori-minimal",
        authorSlug: "bean",
        body: "Approved. Fewer slides next time too.",
        reactions: 96,
        createdAt: "2026-04-12",
      },
    ],
  },
  {
    id: "post-luna-pipeline",
    authorSlug: "luna",
    companySlug: "barklane",
    createdAt: "2026-04-08",
    body: "Booked six demos before lunch. Follow-up subject line: 'quick question about your button stack' still hits.",
    asset: { src: "/social-assets/luna-headset.jpg", alt: "Luna wearing a sales headset" },
    reactions: 859,
    comments: [
      {
        id: "comment-mochi-luna-pipeline",
        authorSlug: "mochi",
        body: "Sales floor needs victory treats immediately.",
        reactions: 101,
        createdAt: "2026-04-08",
      },
      {
        id: "comment-waffles-luna-pipeline",
        authorSlug: "waffles",
        body: "That subject line has little shoes and is running.",
        reactions: 84,
        createdAt: "2026-04-08",
      },
    ],
  },
];

export const teamProfileExtensions: TeamProfileExtension[] = [
  {
    slug: "mochi",
    name: "Mochi Biscuit",
    headline: "Senior Growth Retriever at FetchWorks | PetOps launches, treat funnels, Yes-button energy",
    backdrop: "/social-assets/mochi-backdrop.jpg",
    companySlug: "fetchworks",
    about: "I turn pet feedback into launch momentum. If the room is flat, I add proof, urgency, and one responsibly huge CTA.",
    services: {
      intro: "Available for high-energy launch support.",
      items: ["Pet-led funnel audits", "Button-vote campaign design", "Demo day hype ops"],
    },
    features: [
      {
        title: "Yes Tap Launch Kit",
        body: "A repeatable growth sprint for pet-approved pages.",
        asset: { src: "/social-assets/mochi-launch-kit.jpg", alt: "Mochi's launch kit" },
      },
    ],
    experience: [
      {
        title: "Senior Growth Retriever",
        companySlug: "fetchworks",
        company: "FetchWorks",
        dates: "2026 - Present",
        location: "Austin, TX",
        summary: "Leads launch loops for button-driven PetOps products.",
        highlights: ["Lifted demo clicks with snack-first CTAs", "Built the Yes/No launch ritual", "Kept morale high during scary dashboards"],
      },
    ],
    education: [
      {
        school: "Kitchen Floor Labs",
        degree: "Certificate, Applied Snack Conversion",
        dates: "2024 - 2025",
        notes: "Thesis: bigger button, better day.",
      },
    ],
    certifications: [doggleCloudCertification],
    projects: [
      {
        name: "Treat-to-Trial Funnel",
        companySlug: "fetchworks",
        dates: "2026",
        description: "Mapped pet enthusiasm signals to trial-start copy and onboarding nudges.",
        asset: "/social-assets/mochi-funnel.jpg",
      },
    ],
    skills: [
      { name: "Launch Strategy", endorsements: 42 },
      { name: "Conversion Copy", endorsements: 37 },
      { name: "Room Energy", endorsements: 99 },
    ],
    recommendations: [
      {
        fromName: "Luna Howlstack",
        fromSlug: "luna",
        relationship: "Worked together on outbound launches",
        body: "Mochi makes every launch feel like the customer already said yes. Extremely useful. Very loud shoes.",
      },
    ],
    publications: [
      {
        title: "The Treat Funnel Is a Real Funnel",
        publisher: "PetOps Weekly",
        date: "Mar 2026",
        summary: "A short guide to matching reward moments with product activation.",
      },
    ],
    languages: [
      { name: "English", proficiency: "Professional working" },
      { name: "Happy Bark", proficiency: "Native or bilingual" },
    ],
    interests: [
      { name: "Launch operations", type: "topic" },
      { name: "Barklane", type: "company" },
    ],
    causes: [{ name: "Adoptable founder mentorship", summary: "Helping shelter pets build strong personal brands." }],
    posts: petworkPosts.filter((post) => post.authorSlug === "mochi"),
    comments: petworkPosts.flatMap((post) => post.comments).filter((comment) => comment.authorSlug === "mochi"),
  },
  {
    slug: "waffles",
    name: "Waffles Shortstack",
    headline: "Brand Strategy Lead at Snoutly | Campaign taste, social copy, controlled chaos",
    backdrop: "/social-assets/waffles-backdrop.jpg",
    companySlug: "snoutly",
    about: "I make PetOps brands sound sharp, funny, and useful. Cute is not a strategy, bestie. It is seasoning.",
    services: {
      intro: "Open to select brand and campaign work.",
      items: ["PetCode brand voice", "Launch content calendars", "Executive caption rescue"],
    },
    features: [
      {
        title: "Sniff-Tested Voice Board",
        body: "A compact voice system for teams that need personality without chaos.",
        asset: { src: "/social-assets/waffles-voice-board.jpg", alt: "Waffles' brand voice board" },
      },
    ],
    experience: [
      {
        title: "Brand Strategy Lead",
        companySlug: "snoutly",
        company: "Snoutly",
        dates: "2026 - Present",
        location: "Brooklyn, NY",
        summary: "Shapes social narratives for pet-led products and campaigns.",
        highlights: ["Rebuilt PetCode tone guides", "Tripled useful comments on launch posts", "Stopped six brands from saying paw-some"],
      },
    ],
    education: [
      {
        school: "Sofa Gap Media School",
        degree: "Diploma, Integrated Campaign Mischief",
        dates: "2023 - 2025",
        notes: "Graduated with honors in caption side-eye.",
      },
    ],
    certifications: [microbarkCertification],
    projects: [
      {
        name: "No More Generic Woof",
        companySlug: "snoutly",
        dates: "2026",
        description: "A brand cleanup program for PetOps companies with copy fatigue.",
        asset: "/social-assets/waffles-copy-cleanup.jpg",
      },
    ],
    skills: [
      { name: "Brand Voice", endorsements: 74 },
      { name: "Campaign Strategy", endorsements: 59 },
      { name: "Caption Drama", endorsements: 81 },
    ],
    recommendations: [
      {
        fromName: "Nori Sideeye",
        fromSlug: "nori",
        relationship: "Collaborated on product copy",
        body: "Waffles adds personality without wasting words. Rare skill. Strong glasses.",
      },
    ],
    publications: [
      {
        title: "Cute Is Not the Brief",
        publisher: "Snoutly Notes",
        date: "Apr 2026",
        summary: "A practical argument for clearer pet-tech positioning.",
      },
    ],
    languages: [
      { name: "English", proficiency: "Native or bilingual" },
      { name: "Brand Whisper", proficiency: "Full professional" },
    ],
    interests: [
      { name: "Creator-led launches", type: "topic" },
      { name: "FetchWorks", type: "company" },
    ],
    causes: [{ name: "Better alt text for pet media", summary: "Making social posts more accessible and less lazy." }],
    posts: petworkPosts.filter((post) => post.authorSlug === "waffles"),
    comments: petworkPosts.flatMap((post) => post.comments).filter((comment) => comment.authorSlug === "waffles"),
  },
  {
    slug: "pixel",
    name: "Pixel Herdsworth",
    headline: "Principal Prompt Architect at PawStack | Schemas, agents, button-event dignity",
    backdrop: "/social-assets/pixel-backdrop.jpg",
    companySlug: "pawstack",
    about: "I design prompt systems where pet input becomes structured, testable, and less emotionally confusing.",
    services: {
      intro: "Consulting for agent teams with messy event streams.",
      items: ["Prompt architecture", "PetCode schema reviews", "Button telemetry debugging"],
    },
    features: [
      {
        title: "Button Event Spec",
        body: "A minimal schema for yes, no, pause, snack, and hard side-eye.",
        asset: { src: "/social-assets/pixel-event-spec.jpg", alt: "Pixel's event spec" },
      },
    ],
    experience: [
      {
        title: "Principal Prompt Architect",
        companySlug: "pawstack",
        company: "PawStack",
        dates: "2026 - Present",
        location: "Seattle, WA",
        summary: "Builds typed PetCode workflows for agentic product teams.",
        highlights: ["Published the ButtonEvent v1 schema", "Reduced ambiguous paw taps by 31%", "Added tests for vibes"],
      },
    ],
    education: [
      {
        school: "Backyard Systems Institute",
        degree: "MS, Requirements Herding",
        dates: "2022 - 2024",
        notes: "Focused on constraints, enums, and stick classification.",
      },
    ],
    certifications: [doggleCloudCertification, microbarkCertification],
    projects: [
      {
        name: "Prompt Kennel",
        companySlug: "pawstack",
        dates: "2026",
        description: "A versioned prompt registry for pet-influenced build agents.",
        asset: "/social-assets/pixel-prompt-kennel.jpg",
      },
    ],
    skills: [
      { name: "Prompt Systems", endorsements: 88 },
      { name: "TypeScript", endorsements: 53 },
      { name: "Requirements Clarification", endorsements: 77 },
    ],
    recommendations: [
      {
        fromName: "Bean Wrinkleton",
        fromSlug: "bean",
        relationship: "Reviewed governance workflows together",
        body: "Pixel turns chaos into fields Legal can read. I respect the posture and the naming discipline.",
      },
    ],
    publications: [
      {
        title: "Enums Before Zoomies",
        publisher: "PawStack Engineering",
        date: "Apr 2026",
        summary: "Why PetCode teams should model intent before launching agents.",
      },
    ],
    languages: [
      { name: "English", proficiency: "Professional working" },
      { name: "JSON", proficiency: "Native or bilingual" },
    ],
    interests: [
      { name: "Agent observability", type: "topic" },
      { name: "KennelCloud", type: "company" },
    ],
    causes: [{ name: "Open source leash laws", summary: "Maintaining humane constraints for autonomous demos." }],
    posts: petworkPosts.filter((post) => post.authorSlug === "pixel"),
    comments: petworkPosts.flatMap((post) => post.comments).filter((comment) => comment.authorSlug === "pixel"),
  },
  {
    slug: "bean",
    name: "Bean Wrinkleton",
    headline: "VP of Governance at KennelCloud | Compliance, calendars, executive no",
    backdrop: "/social-assets/bean-backdrop.jpg",
    companySlug: "kennelcloud",
    about: "I help pet-employing companies grow up without losing the weird part that works. Also, please attach the deck.",
    services: {
      intro: "Available for governance reviews and board prep.",
      items: ["PetOps policy design", "Cloud approval workflows", "Executive narrative cleanup"],
    },
    features: [
      {
        title: "Nap-Safe Approval Matrix",
        body: "A governance model that blocks risky agent actions during critical sleep windows.",
        asset: { src: "/social-assets/bean-approval-matrix.jpg", alt: "Bean's approval matrix" },
      },
    ],
    experience: [
      {
        title: "VP of Governance",
        companySlug: "kennelcloud",
        company: "KennelCloud",
        dates: "2026 - Present",
        location: "Denver, CO",
        summary: "Runs governance for cloud teams where the product committee has paws.",
        highlights: ["Introduced snack-aware approval gates", "Cut meeting drift by 22%", "Rejected 14 risky demos with grace"],
      },
    ],
    education: [
      {
        school: "Blanket & Blanket LLP Academy",
        degree: "JD-ish, Nap Law and Procurement",
        dates: "2021 - 2023",
        notes: "Concentration in strongly worded calendar holds.",
      },
    ],
    certifications: [doggleCloudCertification],
    projects: [
      {
        name: "Audit Bowl",
        companySlug: "kennelcloud",
        dates: "2026",
        description: "A compliance dashboard for PetOps approvals, exceptions, and snack receipts.",
        asset: "/social-assets/bean-audit-bowl.jpg",
      },
    ],
    skills: [
      { name: "Governance", endorsements: 69 },
      { name: "Risk Review", endorsements: 58 },
      { name: "Executive Communication", endorsements: 47 },
    ],
    recommendations: [
      {
        fromName: "Pixel Herdsworth",
        fromSlug: "pixel",
        relationship: "Partnered on compliance schemas",
        body: "Bean says no early enough to save the sprint. That is architecture, emotionally speaking.",
      },
    ],
    publications: [
      {
        title: "PetOps Needs an Audit Trail",
        publisher: "KennelCloud Review",
        date: "Mar 2026",
        summary: "A field guide to governing pet-triggered automations.",
      },
    ],
    languages: [
      { name: "English", proficiency: "Native or bilingual" },
      { name: "Procurement", proficiency: "Full professional" },
    ],
    interests: [
      { name: "Board operations", type: "topic" },
      { name: "TreatGrid", type: "company" },
    ],
    causes: [{ name: "Meeting reduction", summary: "Protecting teams from calendar sprawl and weak agendas." }],
    posts: petworkPosts.filter((post) => post.authorSlug === "bean"),
    comments: petworkPosts.flatMap((post) => post.comments).filter((comment) => comment.authorSlug === "bean"),
  },
  {
    slug: "nori",
    name: "Nori Sideeye",
    headline: "Director of Product Clarity at TreatGrid | Minimal flows, premium silence, fewer words",
    backdrop: "/social-assets/nori-backdrop.jpg",
    companySlug: "treatgrid",
    about: "I remove the extra. Then I remove the part everyone defended too loudly. The product usually improves.",
    services: {
      intro: "Selective consulting for teams ready to simplify.",
      items: ["Onboarding reduction", "Product microcopy", "Taste reviews"],
    },
    features: [
      {
        title: "Quiet Onboarding Pass",
        body: "A teardown that finds the three screens your users are politely surviving.",
        asset: { src: "/social-assets/nori-onboarding-pass.jpg", alt: "Nori reviewing onboarding screens" },
      },
    ],
    experience: [
      {
        title: "Director of Product Clarity",
        companySlug: "treatgrid",
        company: "TreatGrid",
        dates: "2026 - Present",
        location: "San Diego, CA",
        summary: "Simplifies reward and enablement flows for pet-friendly teams.",
        highlights: ["Cut onboarding friction with fewer choices", "Named three features better than the roadmap did", "Made dashboards feel expensive"],
      },
    ],
    education: [
      {
        school: "Off Leash Advisory",
        degree: "Certificate, Selective Listening",
        dates: "2020 - 2022",
        notes: "Advanced coursework in ignoring low-signal requests.",
      },
    ],
    certifications: [microbarkCertification],
    projects: [
      {
        name: "Less But Better Bowl",
        companySlug: "treatgrid",
        dates: "2026",
        description: "A product cleanup sprint for reward dashboards with too many tabs.",
        asset: "/social-assets/nori-less-better.jpg",
      },
    ],
    skills: [
      { name: "Product Strategy", endorsements: 62 },
      { name: "Microcopy", endorsements: 84 },
      { name: "Design Critique", endorsements: 91 },
    ],
    recommendations: [
      {
        fromName: "Waffles Shortstack",
        fromSlug: "waffles",
        relationship: "Co-owned launch messaging",
        body: "Nori removes the sentence I love and then the page gets better. Devastating. Correct.",
      },
    ],
    publications: [
      {
        title: "Delete the Third Step",
        publisher: "TreatGrid Product Notes",
        date: "Apr 2026",
        summary: "A concise argument for calmer onboarding in pet-led teams.",
      },
    ],
    languages: [
      { name: "English", proficiency: "Professional working" },
      { name: "Side-eye", proficiency: "Native or bilingual" },
    ],
    interests: [
      { name: "Minimal product systems", type: "topic" },
      { name: "PawStack", type: "company" },
    ],
    causes: [{ name: "Humane onboarding", summary: "Reducing unnecessary screens for users with paws or patience limits." }],
    posts: petworkPosts.filter((post) => post.authorSlug === "nori"),
    comments: petworkPosts.flatMap((post) => post.comments).filter((comment) => comment.authorSlug === "nori"),
  },
  {
    slug: "luna",
    name: "Luna Howlstack",
    headline: "Enterprise Account Executive at Barklane | Pipeline, demos, polite awoos",
    backdrop: "/social-assets/luna-backdrop.jpg",
    companySlug: "barklane",
    about: "I open doors for PetOps teams with strong follow-up, honest discovery, and a headset that has seen things.",
    services: {
      intro: "Available for pipeline jams and launch outbound.",
      items: ["PetOps outbound sequences", "Demo booking", "CRM rescue"],
    },
    features: [
      {
        title: "Thirty-Second Button Pitch",
        body: "A tight opener for prospects who are busy but secretly curious.",
        asset: { src: "/social-assets/luna-button-pitch.jpg", alt: "Luna's sales pitch notes" },
      },
    ],
    experience: [
      {
        title: "Enterprise Account Executive",
        companySlug: "barklane",
        company: "Barklane",
        dates: "2026 - Present",
        location: "Chicago, IL",
        summary: "Builds sales pipeline for companies adopting PetOps and PetCode workflows.",
        highlights: ["Booked 40 demos in one launch month", "Recovered stalled deals with useful follow-up", "Kept every CRM note dramatic but actionable"],
      },
    ],
    education: [
      {
        school: "Porch Monitoring Co.",
        degree: "BA, Alert Systems and Human Attention",
        dates: "2022 - 2024",
        notes: "Minor in suspicious-cloud escalation.",
      },
    ],
    certifications: [doggleCloudCertification, microbarkCertification],
    projects: [
      {
        name: "Pipeline Awoo",
        companySlug: "barklane",
        dates: "2026",
        description: "An outbound campaign for teams evaluating button-driven product agents.",
        asset: "/social-assets/luna-pipeline-awoo.jpg",
      },
    ],
    skills: [
      { name: "Outbound Sales", endorsements: 79 },
      { name: "Discovery Calls", endorsements: 66 },
      { name: "Follow-up", endorsements: 93 },
    ],
    recommendations: [
      {
        fromName: "Mochi Biscuit",
        fromSlug: "mochi",
        relationship: "Partnered on launch pipeline",
        body: "Luna turns cold leads warm and warm leads into calendar confetti. Elite buddy energy.",
      },
    ],
    publications: [
      {
        title: "The Follow-Up Is the Product",
        publisher: "Barklane Field Notes",
        date: "Apr 2026",
        summary: "How PetOps sellers can stay persistent without becoming noise.",
      },
    ],
    languages: [
      { name: "English", proficiency: "Native or bilingual" },
      { name: "Awoo", proficiency: "Native or bilingual" },
    ],
    interests: [
      { name: "Sales enablement", type: "topic" },
      { name: "Snoutly", type: "company" },
    ],
    causes: [{ name: "Ethical follow-up", summary: "Teaching teams to be persistent, useful, and never spammy." }],
    posts: petworkPosts.filter((post) => post.authorSlug === "luna"),
    comments: petworkPosts.flatMap((post) => post.comments).filter((comment) => comment.authorSlug === "luna"),
  },
];

export const seniorEmployees = teamProfileExtensions;

export function getCompanyBySlug(slug: CompanySlug) {
  return petworkCompanies.find((company) => company.slug === slug);
}

export function getProfileBySlug(slug: TeamSlug) {
  return teamProfileExtensions.find((profile) => profile.slug === slug);
}

export function getCompanyEmployees(slug: CompanySlug) {
  return teamProfileExtensions.filter((profile) => profile.companySlug === slug);
}

export function getPostsByAuthor(slug: TeamSlug) {
  return petworkPosts.filter((post) => post.authorSlug === slug);
}

export function getFeedPosts() {
  return [...petworkPosts].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function getRecommendationsForProfile(slug: TeamSlug) {
  const profile = getProfileBySlug(slug);
  return profile?.recommendations ?? [];
}
