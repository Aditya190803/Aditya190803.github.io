// Site content. Edit here; every page reads from this file.

export interface ClientWork {
  slug: string;
  client: string;
  sector: string;
  kind: string;
  /** The site I built for them. Left out when my work there isn't a public site. */
  url?: string;
  domain?: string;
  summary: string;
  /** Shown on the card. Leave out when the stack isn't public. */
  technologies?: string[];
  image?: string;
  /** Pixel height of the (1600px wide) capture; taller than 1000 means it scrolls inside its frame. */
  imageHeight?: number;
  year?: string;
  /** Internal work: left out of the résumé's public list, and shown as a text tile with no picture. */
  private?: boolean;
}

export interface Service {
  slug: string;
  title: string;
  /** One line for the home page. */
  body: string;
  /** Who it is for; shown on /services. */
  detail: string;
  points: string[];
  examples: { label: string; href: string }[];
}

export interface Experience {
  role: string;
  company: string;
  period: string;
  location: string;
  /** One line for the home page; omitted roles only appear on the résumé. */
  summary?: string;
  note?: string;
  highlights: string[];
}

export interface ProjectDetail {
  /** Page title for search results; the site name is added after it. */
  seoTitle: string;
  why: string;
  parts: { title: string; body: string }[];
  built: string;
  status: string;
  /** Who relies on it; leads the project page. */
  usedBy?: { name: string; body: string };
  /** Closing pitch that ties the project to hiring me. */
  hire?: { title: string; body: string };
  shot?: { src: string; alt: string; width: number; height: number; caption: string };
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  year: string;
  description: string;
  /** Shorter line used on the home page cards. */
  short?: string;
  /** One line on how it is built, for the home page cards. */
  build?: string;
  /** Position in the home page "Projects" section (1-based). */
  homeOrder?: number;
  /** Listed on the résumé. */
  featured?: boolean;
  stat?: { value: string; label: string };
  technologies: string[];
  features: string[];
  /** 1600px wide capture, shown in a 16:10 frame. */
  image?: string;
  imageHeight?: number;
  imageAlt?: string;
  demo?: string;
  github?: string;
  pypi?: string;
  /** With this, the project gets its own page and needs a share image at public/og/<slug>.jpg. */
  detail?: ProjectDetail;
}

export interface Author {
  name: string;
  url?: string;
}

export interface Paper {
  slug: string;
  title: string;
  venue: string;
  venueShort: string;
  kind: string;
  year: string;
  status: string;
  url: string;
  readOn: string;
  abstract: string;
  highlights: string[];
  authors: Author[];
  tags: string[];
}

export interface Certification {
  title: string;
  issuer: string;
  date: string;
  url?: string;
}

export const profile = {
  name: "Aditya Mer",
  /** Last time the main pages changed in substance (sitemap). */
  updated: "2026-12-28",
  role: "Full-stack and AI developer",
  resumeTitle: "Full-stack Developer & ML Engineer",
  location: "Mumbai, India",
  intro:
    "Full-stack and AI developer in Mumbai. I build websites, online stores and internal tools that teams run themselves.",
  bio: "I build software that teams use every day,",
  bioMuted: "with a background in AI research.",
  email: "Aditya@adityamer.dev",
  github: "https://github.com/aditya190803",
  linkedin: "https://www.linkedin.com/in/adityamer/",
  resumePdf: "/Aditya_Mer_Resume.pdf",
  url: "https://www.adityamer.dev",
  availability: "Taking on new projects",
  current: {
    title: "Senior Associate, IT Team",
    company: "Shah Kapadia & Associates",
    url: "https://theska.in",
  },
} as const;

export const flier = {
  name: "Flier",
  domain: "sendflier.tech",
  usedBy: "Tata Memorial Hospital",
  summary:
    "Flier is a mail merge product I designed and built from start to finish. Upload a spreadsheet, write one message, and every recipient gets an email addressed to them, sent through Google's official Gmail API. It is used in production at Tata Memorial Hospital.",
} as const;

export const clientWork: ClientWork[] = [
  {
    slug: "iascc",
    client: "IASCC",
    sector: "Cancer-care nonprofit",
    kind: "Website and custom CMS",
    url: "https://iascc.in",
    domain: "iascc.in",
    summary:
      "India's national affiliate of MASCC. The team publishes events, news and research grants themselves through the CMS I built.",
    technologies: ["Next.js", "Sanity"],
    image: "/work/iascc-tall.webp",
    imageHeight: 2600,
    year: "2025",
  },
  {
    slug: "younique",
    client: "Younique India",
    sector: "Jewellery retail",
    kind: "Online store",
    url: "https://www.youniqueindia.co.in",
    domain: "youniqueindia.co.in",
    summary:
      "A jewellery store that ships across India, with collections, customer sign-in and order tracking.",
    technologies: ["Next.js", "Sanity", "Razorpay"],
    image: "/work/younique-tall.webp",
    imageHeight: 1500,
  },
  {
    slug: "ska",
    client: "Shah Kapadia & Associates",
    sector: "Chartered accountants",
    kind: "Internal work, in the firm's IT team",
    summary:
      "Freelance from April 2026, full time from July 2026. I didn't make the firm's website.",
    private: true,
  },
];

export const services: Service[] = [
  {
    slug: "websites",
    title: "Websites for organisations and firms",
    body: "Clear, credible sites your team can update without calling me.",
    detail:
      "For nonprofits, professional firms and small businesses that need to look credible and keep their own content current.",
    points: [
      "An editor for what changes often, such as news, events and team members",
      "Pages that load fast and work on phones",
      "Titles, descriptions and a sitemap set up for search engines",
      "A walkthrough for the people who will run it",
    ],
    examples: [{ label: "IASCC", href: "/#work" }],
  },
  {
    slug: "online-stores",
    title: "Online stores",
    body: "Product pages that sell, a simple checkout, and an admin that fits how you run the shop.",
    detail: "For shops and makers who want to sell from their own site and manage it themselves.",
    points: [
      "Collections and product pages that are easy to browse on a phone",
      "Customer sign-in and order tracking",
      "An admin built around how you handle stock and orders",
    ],
    examples: [{ label: "Younique India", href: "/#work" }],
  },
  {
    slug: "web-apps",
    title: "Web apps and internal tools",
    body: "Tools that replace spreadsheets and copy-pasting.",
    detail: "For teams that run a process in spreadsheets, email and memory, and have outgrown it.",
    points: [
      "Sign-in and roles, so people see what they should",
      "Data brought in from what you already use, such as CSV files or TallyPrime",
      "Dashboards that answer the questions you ask every week",
    ],
    examples: [
      { label: "Flier", href: "/projects/flier" },
      { label: "Khata", href: "/projects/khata" },
    ],
  },
  {
    slug: "ai-and-data",
    title: "AI and data work",
    body: "Assistants over your documents, data pulled from PDFs and forms, and dashboards. I'll tell you when AI isn't the answer.",
    detail:
      "For teams with useful information stuck in documents. Some of this needs AI. Some is faster, cheaper and more reliable without it.",
    points: [
      "Question-and-answer assistants over your own documents, with sources",
      "Rows and figures pulled out of PDFs, statements and forms",
      "Options that keep private data on your own machines",
    ],
    examples: [
      { label: "pdfrows", href: "/projects#pdfrows" },
      { label: "FastWrite", href: "/projects#fastwrite" },
    ],
  },
];

export const steps = [
  {
    title: "A short call",
    body: "Free, with no obligation. We talk through what you need.",
  },
  {
    title: "A written proposal",
    body: "Scope, timeline and a fixed quote.",
  },
  {
    title: "Build on a preview link",
    body: "You see progress every week.",
  },
  {
    title: "Launch and handover",
    body: "I train your team and stay on hand for fixes.",
  },
];

export const experience: Experience[] = [
  {
    role: "Senior Associate, IT Team",
    company: "Shah Kapadia & Associates",
    period: "Apr 2026 – present",
    location: "Mumbai, India",
    note: "Freelance from April 2026, full time from July 2026.",
    highlights: [],
  },
  {
    role: "Web Developer Intern",
    company: "IASCC",
    period: "June 2025 – Sept 2025",
    location: "Hybrid",
    highlights: [
      "Designed and developed IASCC's main website from scratch",
      "Built custom CMS for blogs, newsletters, and research publications",
      "Focused on performance optimization and UI/UX improvements",
    ],
    summary:
      "Designed and built IASCC's website from scratch, with a custom CMS for news, newsletters and research publications.",
  },
  {
    role: "Research Intern",
    company: "Society for Data Science",
    period: "May 2023 – May 2025",
    location: "Mumbai, India",
    highlights: [
      "Researched misinformation spread using advanced ML techniques",
      "Analyzed 21,000+ news articles for fake news patterns",
      "Developed ColBERT and SVM models for detection",
      "Contributed to IEEE conference paper publication",
    ],
    summary:
      "Analysed 21,000+ news articles and built misinformation detection models for an IEEE conference paper.",
  },
  {
    role: "Software Development Intern",
    company: "YANISA EXECUTION Pvt Ltd",
    period: "Sep 2023 – Dec 2023",
    location: "Mumbai, India",
    highlights: [
      "Built scalable web applications",
      "Developed a no code CRM for client management",
      "Collaborated on feature delivery and performance optimization",
    ],
  },
  {
    role: "Data Science & ML Intern",
    company: "YBI Foundation",
    period: "July 2023",
    location: "Remote",
    highlights: [
      "Developed ML models using Python, TensorFlow, and PyTorch",
      "Implemented data preprocessing pipelines for large datasets",
      "Applied regression and classification techniques",
    ],
  },
  {
    role: "Azure, Java, and Web Development Intern",
    company: "Claidroid Technologies Pvt Ltd",
    period: "Dec 2022 – Jan 2023",
    location: "Mumbai, India",
    highlights: [
      "Gained experience with Azure cloud services and Java",
      "Built library management app using Azure App Services",
      "Applied enterprise-grade software engineering principles",
    ],
  },
];

export const education = [
  {
    degree: "B.Tech in Artificial Intelligence & Data Science",
    institution: "K. J. Somaiya Institute of Technology, Mumbai",
    period: "2021–2025",
  },
  {
    degree: "HSC (Higher Secondary Certificate)",
    institution: "Jai Hind College, Mumbai",
    period: "2019–2021",
  },
  {
    degree: "SSC (Secondary School Certificate)",
    institution: "Chandaramji High School",
    period: "2009–2019",
  },
];

export const projects: Project[] = [
  {
    slug: "flier",
    title: "Flier",
    category: "Web apps",
    year: "2025",
    description:
      "A mail merge tool for Gmail. Upload a spreadsheet, write one message, and every recipient gets an email addressed to them, sent from your own account.",
    featured: true,
    build:
      "A Next.js app on the official Gmail API. Google tokens are encrypted at rest, and scheduled campaigns run from Postgres.",
    technologies: ["Next.js", "TypeScript", "Gmail API", "Postgres", "Appwrite"],
    features: [
      "Spreadsheet upload with any custom fields",
      "Rich text editor and per-recipient preview",
      "Live sending progress and open tracking",
      "Teams with roles",
    ],
    image: "/work/flier-tall.webp",
    imageHeight: 2600,
    imageAlt: "Flier website: Personalized email campaigns through Gmail",
    demo: "https://sendflier.tech",
    github: "https://github.com/Aditya190803/Flier",
    detail: {
      seoTitle: "Flier, the Gmail mail merge used at Tata Memorial Hospital",
      why: "Sending two hundred people a personal email usually means copy and paste, or a newsletter tool that looks like one. Flier sends ordinary emails from your own Gmail account, each addressed to one person.",
      parts: [
        {
          title: "Start from a spreadsheet",
          body: "Upload a CSV and use any of its columns as a placeholder in the message.",
        },
        {
          title: "Check before you send",
          body: "Preview the finished email for every recipient, then watch progress as they go out.",
        },
        {
          title: "Work as a team",
          body: "Share contacts and campaigns, with owner, admin, member and viewer roles.",
        },
      ],
      built:
        "A Next.js app that sends through Google's official Gmail API after a normal Google sign-in, so Flier never sees your password. Google tokens are encrypted at rest. Scheduled campaigns are kept in Postgres and sent in the background; contacts, templates and attachments live in Appwrite.",
      status: "Live, and used in production at Tata Memorial Hospital.",
      usedBy: {
        name: "Tata Memorial Hospital",
        body: "I designed and built Flier from start to finish, and I still maintain it.",
      },
      hire: {
        title: "Need a tool like this for your team?",
        body: "Flier takes the copy and paste out of sending personal emails. If your team has a job like that, tell me how it works today and I'll send a written proposal with a fixed quote.",
      },
    },
  },
  {
    slug: "facets",
    title: "Facets",
    category: "Web apps",
    year: "2026",
    description:
      "A free, open-source alternative to Ground News. Facets groups reports of the same event from about 100 outlets and shows how the coverage splits between left, center and right.",
    homeOrder: 1,
    short: "See how the same story is covered from the left, center and right.",
    build:
      "A scheduled job reads the public feeds and groups articles by the distinctive words their headlines share.",
    featured: true,
    technologies: ["Next.js", "TypeScript", "Postgres", "Clerk"],
    features: [
      "One story, with headlines from each side",
      "Blindspots that one side barely covers",
      "Fact-checks limited to sources a web search returned",
      "Browser extension that rates the news site you are on",
    ],
    image: "/projects/facets.webp",
    imageAlt: "Facets website: See every side of the story",
    demo: "https://facets.adityamer.dev",
    github: "https://github.com/Aditya190803/Facets",
    detail: {
      seoTitle: "Facets, an open-source Ground News alternative",
      why: "Two people can read about the same event and come away with different facts. Facets puts the headlines side by side, so you can see what each outlet chose to say and who left the story out. It grew out of an earlier project of mine, a fact-checker called Verify News.",
      parts: [
        {
          title: "One event, every side",
          body: "Reports of the same event become one story, with a count for left, center and right, a headline from each side, and every article listed with its outlet's rating, ownership and country.",
        },
        {
          title: "Blindspots",
          body: "Stories that one side covers heavily and the other barely touches. The maths allows for how many outlets are tracked on each side, so a gap in the catalogue doesn't look like a gap in the news.",
        },
        {
          title: "Fact-check a claim",
          body: "Paste a claim and get an AI verdict that can only cite pages a web search actually returned.",
        },
      ],
      built:
        "Next.js with a Postgres database, and a scheduled job that reads the public feeds. Articles are grouped by the distinctive words their headlines share, with common words counting for less, and stories that turn out to be the same event are merged. Outlet ratings are the project's own and readers can challenge them.",
      status: "Live, free to read and with no account needed.",
      shot: {
        src: "/projects/facets-story.webp",
        alt: "A Facets story page with one headline each from the left, the center and the right",
        width: 1308,
        height: 818,
        caption: "One story, with a headline from each side.",
      },
    },
  },
  {
    slug: "openhex",
    title: "OpenHex",
    category: "Web apps",
    year: "2026",
    description:
      "A simpler, more intuitive web interface for TrueNAS, for people who want good defaults instead of settings to tweak. It is free and open source, and runs on your own NAS with no cloud account.",
    homeOrder: 2,
    short: "A simpler interface for TrueNAS, with the best defaults already picked.",
    build:
      "One Go program with its interface built in, talking to TrueNAS over its own JSON-RPC API.",
    featured: true,
    technologies: ["Go", "JSON-RPC", "WebSocket", "Docker"],
    features: [
      "Setup wizard that suggests a disk layout and says how many disks can fail",
      "App installs that only ask what you have to decide",
      "Snapshots, backup to a second TrueNAS, and restore",
      "Virtual machines from your own ISO file",
    ],
    image: "/projects/openhex.webp",
    imageAlt: "OpenHex website: The easy way to run TrueNAS",
    demo: "https://openhex.adityamer.dev",
    github: "https://github.com/Aditya190803/openhex",
    detail: {
      seoTitle: "OpenHex, a simpler web interface for TrueNAS",
      why: "TrueNAS is powerful, but its own interface expects you to know which settings to change. OpenHex keeps the same system underneath and picks sensible settings for you, so you can set up storage, folders, apps and backups without tweaking anything first.",
      parts: [
        {
          title: "Storage without the jargon",
          body: "A wizard looks at the disks you have, suggests a layout and tells you how many disks can fail. Replacing a disk, growing a pool and wiping one all sit behind clear confirmations.",
        },
        {
          title: "Apps in one tap",
          body: "OpenHex works out ports, passwords and folders for apps from the TrueNAS catalog, and asks only what you really have to choose, such as which drive your photos live on.",
        },
        {
          title: "Backups you can restore",
          body: "Scheduled snapshots, copies to a second pool, and an encrypted buddy backup to another TrueNAS over SSH.",
        },
      ],
      built:
        "One Go program with its interface built in. It talks only to the TrueNAS box, through TrueNAS's own JSON-RPC API over WebSocket, and serves HTTPS from the first start. A built-in demo mode runs a stand-in TrueNAS in memory, which is also what it is tested against.",
      status: "Early version. It is tested against the stand-in TrueNAS, not yet on real hardware.",
      shot: {
        src: "/projects/openhex-home.webp",
        alt: "OpenHex home screen with warnings, installed apps, free storage, folders and the last hour of processor and memory use",
        width: 1600,
        height: 1000,
        caption: "The home screen, in demo mode.",
      },
    },
  },
  {
    slug: "khata",
    title: "Khata",
    category: "Web apps",
    year: "2026",
    description:
      "A payments dashboard for any business whose books live in TallyPrime: what customers owe, what is due to suppliers, and what is in the bank.",
    short: "Turns TallyPrime books into a dashboard of who owes you and who to pay next.",
    build:
      "A Python agent on the Tally PC reads its XML interface and syncs to a Next.js dashboard.",
    homeOrder: 3,
    featured: true,
    technologies: ["Next.js", "TypeScript", "Python", "TallyPrime"],
    features: [
      "Overdue customer payments, with a reminder already written",
      "A page of bills and a statement for every customer and supplier",
      "GST and TDS added up month by month",
      "Automatic sync from the PC that runs Tally",
      "Warnings when figures don't match Tally's balances",
    ],
    image: "/projects/khata.webp",
    imageAlt: "Khata website: Know who owes you, and who to pay next",
    demo: "https://khata.adityamer.dev",
    github: "https://github.com/Aditya190803/khata",
    detail: {
      seoTitle: "Khata, a payments dashboard for TallyPrime",
      why: 'Tally holds the answers to "who owes us money?" and "who do we need to pay this week?", but only for the person at the PC that runs it. Khata puts them on one page that anyone on the team can open.',
      parts: [
        {
          title: "Money in and out at a glance",
          body: "Totals to receive and to pay, how much is late and by how long, and payments month by month.",
        },
        {
          title: "Nothing to re-enter",
          body: "A small Windows program reads the open Tally company and sends a full snapshot, so edits and back-dated entries always come through.",
        },
        {
          title: "It says when it is unsure",
          body: "The dashboard warns when entries don't add up to Tally's closing balances, or when nothing has arrived for a day.",
        },
      ],
      built:
        "A Next.js dashboard and a Python sync agent that speaks Tally's XML interface. The agent is packaged as a single Windows program, so the Tally PC needs no Python install.",
      status: "In beta. The figures in the pictures are made up.",
      shot: {
        src: "/projects/khata-customers.webp",
        alt: "Khata customers page listing what each customer owes, how much is late and the oldest open bill",
        width: 1600,
        height: 750,
        caption: "The customers page, with made-up figures.",
      },
    },
  },
  {
    slug: "pinwise",
    title: "Pinwise",
    category: "Web apps",
    year: "2026",
    description:
      "Type an Indian pincode and see which ride, food, grocery and home-service apps reach it, with how each answer was checked.",
    short: "See which apps work at any Indian pincode, and how each answer was checked.",
    technologies: ["Next.js", "TypeScript", "OpenStreetMap", "Open-Meteo"],
    features: [
      "Search by pincode, by area or city, or from your location",
      "Says whether each answer is for the pincode, the city or the whole country",
      "Reports from people on whether an app works for them",
      "Results you can share as a link",
    ],
    image: "/projects/pinwise.webp",
    imageAlt: "Pinwise website: What works at your pin?",
    demo: "https://pinwise.adityamer.dev",
    detail: {
      seoTitle: "Pinwise, which apps work at your pincode",
      why: "When you move to a new city in India, you find out which apps work there by installing them one at a time. Pinwise puts that in one search.",
      parts: [
        {
          title: "Six digits, one answer",
          body: "Type a pincode and see rides, food delivery, quick commerce and home services on one page. You can also search by area or city, or use your location.",
        },
        {
          title: "How sure each answer is",
          body: "Food and quick-commerce apps are matched to pincode points where they are known to deliver. Apps that publish a city list are matched to that list. The rest are marked as working somewhere in the country, and never counted as a match.",
        },
        {
          title: "Reports fill the gaps",
          body: "Anyone can say whether an app works for them, add a short note, or suggest one that is missing. There is no account to make.",
        },
      ],
      built:
        "A Next.js app that places a search with India Post's pincode data, Open-Meteo and OpenStreetMap, then checks it against public coverage lists. Every entry points to a public source.",
      status: "Live and free to use.",
      shot: {
        src: "/projects/pinwise-results.webp",
        alt: "Pinwise results for Fort, Mumbai 400001, with 12 of 16 apps matched",
        width: 1600,
        height: 1000,
        caption: "Results for 400001, on 27 December 2026.",
      },
    },
  },
  {
    slug: "visualml",
    title: "VisualML",
    category: "Web apps",
    year: "2026",
    description:
      "Machine learning in 46 lessons, each with a real model running in your browser. Drag the knobs, break the model, rewind it, and see what changes.",
    short: "46 machine learning lessons, each with a real model running in your browser.",
    technologies: ["Next.js", "TypeScript", "Three.js", "Web Workers"],
    features: [
      "Train a network that reads handwriting, then draw your own digits for it",
      "Train a small GPT and see what each word pays attention to",
      "Practice questions, a glossary and a map of how the lessons connect",
      "Progress saved in the browser, with no account",
    ],
    image: "/projects/visualml.webp",
    imageAlt: "VisualML website: Learn machine learning by watching it learn",
    demo: "https://visual-ml.adityamer.dev",
    detail: {
      seoTitle: "VisualML, learn machine learning by watching it learn",
      why: "Machine learning is usually explained with equations or finished diagrams. VisualML puts a working model in front of you, so you can change something and watch what happens to it.",
      parts: [
        {
          title: "Break it and see why",
          body: "Every lesson has its own controls. Make the steps of gradient descent too big and the ball bounces out of the valley. Turn on a slippery floor and the maze agent learns to keep away from the pits.",
        },
        {
          title: "From a straight line to a GPT",
          body: "Eight modules start with fitting a line through points and go on to language, vision, reinforcement learning, generative models, classic methods, and graphs and recommendations. School algebra is all the maths you need.",
        },
        {
          title: "Guess first, then check",
          body: "Each lesson asks what you think will happen before you press play, and ends with questions on what you saw.",
        },
      ],
      built:
        "A Next.js site with the learning code written from scratch in TypeScript, down to the backpropagation. The digit reader and the small GPT train in web workers so the page stays smooth. The GPT-2 lesson is the exception: it downloads a ready-made model. The loss landscape is drawn in 3D with Three.js, with a flat map for browsers that can't show it.",
      status: "Live, with all 46 lessons open.",
      shot: {
        src: "/projects/visualml-maze.webp",
        alt: "VisualML lesson where an agent has learned the way through a maze, with the value of each square and its best move",
        width: 992,
        height: 620,
        caption: "The Q-learning lesson, after 520 runs through the maze.",
      },
    },
  },
  {
    slug: "ats",
    title: "Application Tracking System",
    category: "Web apps",
    year: "2024",
    description:
      "Scores a résumé against a job description, points out missing skills, and drafts a cover letter to match.",
    short: "Scores a résumé against a job and drafts the cover letter. 40+ stars on GitHub.",
    build: "Gemini does the analysis, with rate-limited requests and structured server logs.",
    homeOrder: 4,
    featured: true,
    stat: {
      value: "40+",
      label: "stars on GitHub",
    },
    technologies: ["Next.js", "Convex", "Gemini", "TypeScript"],
    features: [
      "Match score with strengths and gaps",
      "Job posting and résumé side by side, with matching keywords joined",
      "Cover letters with adjustable tone and length",
      "Tailored LaTeX résumés from templates",
      "Searchable history",
    ],
    image: "/projects/ats.webp",
    imageAlt: "ATS website: Put your resume and the job side by side",
    demo: "https://ats.adityamer.dev",
    github: "https://github.com/Aditya190803/Application-Tracking-System",
    detail: {
      seoTitle: "Résumé analyser and cover letter tool",
      why: "Many employers filter applications with software before a person reads them. This tool shows an applicant how their résumé compares with a job description before they send it.",
      parts: [
        {
          title: "See the gaps",
          body: "Upload a PDF résumé and paste the job description to get a match score, strengths and weaknesses. The two sit side by side, with each keyword joined to the line that covers it and the missing ones listed.",
        },
        {
          title: "Draft the letter",
          body: "Generate a cover letter for the same job, with control over tone and length.",
        },
        {
          title: "Tailor the résumé",
          body: "Produce a version for the job in LaTeX from a choice of templates, and find earlier analyses in a searchable history.",
        },
      ],
      built:
        "A Next.js app with Convex for data, Stack Auth for sign-in and Google Gemini for the analysis. Requests are rate limited, and server logs are structured so failures can be traced.",
      status: "Live and free to try.",
    },
  },
  {
    slug: "circlet",
    title: "Circlet",
    category: "Mobile apps",
    year: "2026",
    description:
      "A companion app for WHOOP 4.0 and 5.0 straps. It works out sleep, recovery and strain on your phone, with no account and no subscription.",
    homeOrder: 5,
    short: "Sleep, recovery and strain from a WHOOP strap, worked out on your phone.",
    build:
      "Reads the strap over Bluetooth. The protocol and the metric maths have no Android code in them.",
    featured: true,
    technologies: ["Kotlin", "Compose Multiplatform", "Bluetooth LE", "Room"],
    features: [
      "Sleep stages, recovery and strain calculated on the phone",
      "Automatic activity detection and live heart rate",
      "Sleep planner with an alarm that buzzes on the wrist",
      "Trends, monthly reports and data export",
    ],
    image: "/projects/circlet.webp",
    imageAlt: "Circlet website with the app's home screen on a phone",
    demo: "https://circlet.adityamer.dev",
    github: "https://github.com/Aditya190803/circlet",
    detail: {
      seoTitle: "Circlet, a WHOOP app with no subscription",
      why: "A WHOOP strap needs a paid membership and a cloud account to show you your own data. Circlet reads the strap directly over Bluetooth and keeps everything on the phone.",
      parts: [
        {
          title: "The night",
          body: "Heart rate, the gaps between beats and wrist movement become light, deep and REM sleep, with every waking and nap.",
        },
        {
          title: "The morning",
          body: "Recovery compares last night with your own recent nights, then shows what raised the score and what pulled it down.",
        },
        {
          title: "The day",
          body: "Strain adds up from 0 to 21 against a target set by your recovery. Walks and runs are picked up on their own, or you can start one and train with live heart rate.",
        },
      ],
      built:
        "Kotlin and Compose, split into modules so the Bluetooth protocol and the metric maths have no Android code in them. History is stored on the phone in Room. If the inputs for a score are missing, the app says so and does not invent a number.",
      status:
        "Available for Android 12 or later, with an iPhone version. Circlet is an independent project and is not affiliated with WHOOP, Inc.",
      shot: {
        src: "/projects/circlet-phone.webp",
        alt: "Circlet home screen with sleep, recovery and strain rings and live heart rate",
        width: 720,
        height: 1600,
        caption: "The home screen.",
      },
    },
  },
  {
    slug: "pdfrows",
    title: "pdfrows",
    category: "Developer tools",
    year: "2026",
    description:
      "Pulls table rows out of PDFs such as bank statements and invoices into clean CSV, without AI. The same PDF always gives the same rows, and nothing leaves your machine.",
    technologies: ["Python", "pdfplumber", "Flask", "Tesseract"],
    features: [
      "Teach a layout once, then reuse it as a template",
      "Python library, command line and web app",
      "Joins wrapped rows and handles multi-page tables",
      "Cleans dates and amounts, including Indian formats",
    ],
    image: "/projects/pdfrows.webp",
    imageAlt: "pdfrows web app showing rows read from a made-up bank statement",
    github: "https://github.com/Aditya190803/pdfrows",
  },
  {
    slug: "mini-app-factory",
    title: "Mini App Factory",
    category: "Web apps",
    year: "2026",
    description:
      "Describe an app in plain language, read the files it produces, and publish them to your own Cloudflare account.",
    technologies: ["Next.js", "TypeScript", "Convex", "Cloudflare"],
    features: [
      "Builds static sites or apps with a database",
      "Shows every resource it will create and waits for approval",
      "Version history with diffs",
      "Export as a zip or push to your own repository",
    ],
    image: "/projects/mini-app-factory.webp",
    imageAlt: "Mini App Factory asking: What are you building?",
    demo: "https://mini-app-factory.adityamer.dev",
    github: "https://github.com/Aditya190803/mini-app-factory",
  },
  {
    slug: "thumbtrek",
    title: "ThumbTrek",
    category: "Mobile apps",
    year: "2026",
    description:
      "Strava for scrolling. An Android app and browser extension that measure how far your thumb travels in Instagram, YouTube, X and Reddit, in real metres.",
    short: "Measures how far your thumb scrolls each day, in real metres.",
    featured: true,
    technologies: ["Kotlin", "Jetpack Compose", "Browser extension", "Firebase"],
    features: [
      "Daily distance, limits, streaks and history",
      "Android app, home-screen widget and browser extension",
      "Opt-in friend and global leaderboards",
      "Works offline with no account",
    ],
    image: "/projects/thumbtrek.webp",
    imageAlt: "ThumbTrek website: Your thumb ran 3.7 laps today",
    demo: "https://thumbtrek.adityamer.dev",
    github: "https://github.com/Aditya190803/ThumbTrek",
    detail: {
      seoTitle: "ThumbTrek, a scroll distance tracker for Android",
      why: "Screen time tells you how long you scrolled, which is easy to shrug off. Distance is harder to ignore, so ThumbTrek turns scrolling into metres and draws the day as laps of a running track.",
      parts: [
        {
          title: "Distance that is fair across devices",
          body: "Pixels mean different things on different screens. Every client converts to physical distance before anything is compared, so a sharper phone does not climb the leaderboard for free.",
        },
        {
          title: "Limits based on you",
          body: "The app learns a typical day over a week, then suggests a daily limit just under it. You can change it or track without one.",
        },
        {
          title: "Private until you say so",
          body: "Everything works offline without an account. Scroll data only leaves the phone if you join a leaderboard or turn on sync.",
        },
      ],
      built:
        "Three clients share one sync protocol: a Kotlin and Compose Android app, a Manifest V3 browser extension, and a website with a signed-in dashboard. Each writes only its own share of the total, so a phone and a browser can use one account without overwriting each other.",
      status: "Available for Android as a download.",
    },
  },
  {
    slug: "dictate",
    title: "Dictate",
    category: "Developer tools",
    year: "2026",
    description:
      "Speech to text for Linux (Wayland) and Windows. Press one shortcut, speak, press it again, and the cleaned-up text lands in the window you were using.",
    short: "Press a key, speak, and the text is typed for you on Linux or Windows.",
    featured: true,
    technologies: ["Rust", "Whisper", "PipeWire", "Win32"],
    features: [
      "One shortcut to start and stop",
      "Cloud or fully offline transcription",
      "Handles self-corrections and spoken formatting",
      "Personal dictionary for names and jargon",
    ],
    image: "/projects/dictate.webp",
    imageAlt: "Dictate website: Press a key. Speak. It's already typed.",
    demo: "https://dictate.adityamer.dev",
    github: "https://github.com/Aditya190803/dictate",
    detail: {
      seoTitle: "Dictate, speech to text for Wayland Linux and Windows",
      why: "Good dictation apps rarely support Linux, and fewer still work on Wayland, where one program can't easily type into another. Dictate does both, and works the same way on Windows.",
      parts: [
        {
          title: "One key",
          body: "The same shortcut starts and stops a recording. A small background process waits for it, so there is no delay while something loads.",
        },
        {
          title: "Text you can send",
          body: 'Self-corrections such as "no wait, it\'s Wednesday" are resolved and spoken formatting is applied before the text is inserted.',
        },
        {
          title: "Your choice of engine",
          body: "Use Mistral or Groq in the cloud, or run Whisper locally so no audio leaves the machine. The clean-up step is chosen separately and can run on a local model too.",
        },
      ],
      built:
        "Written in Rust. On Linux it uses PipeWire for audio and Wayland tools for typing. On Windows, audio, typing and clipboard all go through the system's own APIs, with nothing extra to install.",
      status: "Released under the GPL-3.0 licence.",
    },
  },
  {
    slug: "ai-review",
    title: "AI Review",
    category: "Developer tools",
    year: "2026",
    description:
      "A command-line code reviewer. It reads your git changes in the context of the whole project and reports problems before you commit.",
    technologies: ["TypeScript", "Bun", "Ink", "Vercel AI SDK"],
    features: [
      "Reviews staged, unstaged or whole-branch changes",
      "Follows your team's own rules and learns from feedback",
      "Works with eight AI providers",
      "GitHub pull request comments and JSON output",
    ],
    image: "/projects/ai-review.webp",
    imageAlt: "AI Code Review website: Find it before you commit",
    demo: "https://ai-review.adityamer.dev",
    github: "https://github.com/Aditya190803/ai-code-review",
  },
  {
    slug: "fastwrite",
    title: "FastWrite",
    category: "Developer tools",
    year: "2025",
    description:
      "A Python package that writes documentation for your code with the LLM of your choice, and scores the result.",
    stat: {
      value: "6,000+",
      label: "downloads on PyPI in its first month",
    },
    featured: true,
    technologies: ["Python", "LLMs", "PyPI"],
    features: [
      "Documentation that uses the surrounding code as context",
      "OpenAI, Groq, Gemini and other providers",
      "BLEU score comparison to measure quality",
    ],
    github: "https://github.com/R-G-KJSIT/FastWrite",
    pypi: "https://pypi.org/project/FastWrite/",
  },
];

/** Projects with their own page at /projects/<slug>. */
export type DetailedProject = Project & { detail: ProjectDetail };
export const detailedProjects = projects.filter((p): p is DetailedProject => Boolean(p.detail));

export const homeProjects = projects
  .filter((p) => p.homeOrder)
  .sort((a, b) => (a.homeOrder ?? 0) - (b.homeOrder ?? 0));

export const papers: Paper[] = [
  {
    slug: "tensymp-24",
    title:
      "Towards Mitigating Misinformation: A Structured Dataset of Fact-Checked Claims from News Media",
    venue: "IEEE Region 10 Symposium (TENSYMP), 2024",
    venueShort: "TENSYMP '24",
    kind: "Conference paper",
    year: "2024",
    status: "Published",
    url: "https://ieeexplore.ieee.org/document/10752132",
    readOn: "IEEE Xplore",
    abstract:
      "Presents a structured dataset of fact-checked claims from news media to support misinformation detection research.",
    highlights: [
      "Curated fact-checked claims for misinformation research",
      "Focus on text-based news content",
      "Enables benchmarking for detection models",
    ],
    authors: [
      {
        name: "Oam Bhanushali",
        url: "https://www.linkedin.com/in/oambhanushali/",
      },
      {
        name: "Aditya Mer",
        url: "https://www.linkedin.com/in/adityamer/",
      },
      {
        name: "Rishikesh Giridhar",
        url: "https://www.linkedin.com/in/rishikesh-giridhar/",
      },
      {
        name: "Bhavormi Somaiya",
        url: "https://www.linkedin.com/in/bhavormi-somaiya/",
      },
      {
        name: "Arish Manasia",
        url: "https://www.linkedin.com/in/arish-manasia/",
      },
      {
        name: "Shivam Singh",
        url: "https://www.linkedin.com/in/shivamsingh21022003/",
      },
    ],
    tags: ["Misinformation Detection", "Dataset", "NLP", "Machine Learning"],
  },
  {
    slug: "taylor-francis",
    title: "FastWrite: Automation in Code Documentation",
    venue: "Automation in Code Documentation, Taylor & Francis (CRC Press), 2025",
    venueShort: "Taylor & Francis",
    kind: "Book chapter",
    year: "2025",
    status: "Published",
    url: "https://www.taylorfrancis.com/chapters/edit/10.1201/9781003774679-63/fastwrite-automation-code-documentation-rishikesh-giridhar-sravan-kotta-aditya-mer-oam-bhanushali-sejal-shah",
    readOn: "Taylor & Francis",
    abstract:
      "A book chapter on FastWrite, an AI-powered Python module for automated code documentation generation with intelligent code analysis and multiple LLM support.",
    highlights: [
      "AI-powered automated code documentation",
      "Intelligent code analysis across multiple LLM providers",
      "Published as a book chapter in Taylor & Francis (CRC Press)",
    ],
    authors: [
      {
        name: "Rishikesh Giridhar",
        url: "https://www.linkedin.com/in/rishikesh-giridhar/",
      },
      {
        name: "Sravan Kotta",
        url: "https://www.linkedin.com/in/sravan-kotta/",
      },
      {
        name: "Aditya Mer",
        url: "https://www.linkedin.com/in/adityamer/",
      },
      {
        name: "Oam Bhanushali",
        url: "https://www.linkedin.com/in/oambhanushali/",
      },
    ],
    tags: ["Code Documentation", "Automation", "GenAI", "LLMs", "Software Engineering"],
  },
];

export const skills: Record<string, string[]> = {
  Languages: ["Python", "JavaScript", "TypeScript", "C++", "Java", "SQL", "HTML/CSS"],
  "Machine Learning": [
    "TensorFlow",
    "PyTorch",
    "Scikit-learn",
    "Keras",
    "PyTorch Lightning",
    "Pandas",
    "NumPy",
    "Computer Vision",
    "GANs",
  ],
  "Generative AI": [
    "LLMs",
    "RAG",
    "Prompt Engineering",
    "Langchain",
    "CrewAI",
    "Transformers",
    "Fine-tuning",
    "NLP",
  ],
  "Web Development": [
    "React",
    "Next.js",
    "Node.js",
    "Streamlit",
    "Tailwind CSS",
    "REST APIs",
    "GraphQL",
  ],
  "Cloud & DevOps": ["Azure", "AWS", "Docker", "Kubernetes", "Git", "CI/CD", "GCP"],
  "Data & Tools": [
    "PostgreSQL",
    "NoSQL",
    "Apache Spark",
    "Statistical Modeling",
    "Time Series Analysis",
    "Linux",
  ],
};

export const certifications: Certification[] = [
  {
    title: "Large Language Models Specialization",
    issuer: "H2O.ai",
    date: "July 2025",
    url: "https://www.coursera.org/account/accomplishments/specialization/QKTOLUC5EZ7J",
  },
  {
    title: "Natural Language Processing",
    issuer: "Stanford University",
    date: "January 2025",
    url: "https://www.coursera.org/account/accomplishments/specialization/Z93W2EAHBXFE",
  },
  {
    title: "Oracle Cloud Infrastructure 2024 Generative AI Certified Professional",
    issuer: "Oracle",
    date: "June 2024",
  },
  {
    title: "Machine Learning Specialization",
    issuer: "Stanford University",
    date: "April 2024",
    url: "https://www.coursera.org/account/accomplishments/specialization/EATQ4RWFDR6A",
  },
  {
    title: "Introduction to web development",
    issuer: "Meta",
    date: "October 2022",
    url: "https://www.coursera.org/account/accomplishments/specialization/EATQ4RWFDR6A",
  },
  {
    title: "Programming with JavaScript",
    issuer: "Meta",
    date: "October 2022",
    url: "https://www.coursera.org/account/accomplishments/verify/G4E3EE6UKMAX",
  },
  {
    title: "Version Control",
    issuer: "Meta",
    date: "October 2022",
    url: "https://www.coursera.org/account/accomplishments/certificate/ZWQ647BYRZL9",
  },
];

export const faqs = [
  {
    q: "How do you price a project?",
    a: "Each project gets a fixed quote based on its scope. After our call I send a written proposal with deliverables, timeline and price, so you know the full cost first.",
  },
  {
    q: "Can my team update the site after launch?",
    a: "Yes. Content you change often, such as news, events, products or team members, gets an editor, and I walk your team through it.",
  },
  {
    q: "Do you work with clients outside Mumbai?",
    a: "Yes. The work happens over calls and shared preview links, so I work with clients anywhere and overlap with your hours for calls.",
  },
  {
    q: "Who owns the code and the data?",
    a: "You do. Your data stays yours throughout, and once the project is delivered and paid for, the code and documentation are yours too.",
  },
  {
    q: "Will you sign an NDA?",
    a: "Yes. I'm happy to sign one before you share details about your product, data or business.",
  },
  {
    q: "Do you look after the site once it's live?",
    a: "If you'd like me to. I can handle hosting, updates, backups and small changes each month, or hand everything over to your team.",
  },
];
