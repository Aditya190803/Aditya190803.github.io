// Example projects: working things I built to show what I can make. None is client work,
// and every page says so. Sample data inside them is made up.

export interface Example {
  slug: string;
  /** What it is, in plain words: the card's title. */
  kind: string;
  /** The example's own name. */
  name: string;
  category: string;
  /** Matches a service on the home page. */
  service: string;
  hook: string;
  summary: string;
  /** Live demo, served from /public/demos. */
  demo: string;
  /** Extra pages of the demo worth opening. */
  demoPages?: { label: string; href: string }[];
  /** Source repository, once it exists. */
  repo?: string;
  year: string;
  colors: { bg: string; ink: string; accent: string };
  /** Who would use something like this. */
  forWho: string;
  problem: string[];
  approach: { title: string; body: string }[];
  built: string[];
  shows: { value: string; label: string }[];
  /** How I'd adapt it for a real business. */
  adapt: string;
  stack: string[];
}

export const EXAMPLE_NOTE =
  "Example project. I built this to show what I can make for a business like yours. It isn't client work, and any sample data in it is made up.";

export const examples: Example[] = [
  {
    slug: "kosh",
    kind: "Bank statement analyser",
    name: "Kosh",
    category: "Finance tools",
    service: "Web apps and internal tools",
    hook: "Add a bank statement and see where the month's money went, without uploading it anywhere.",
    summary: "Reads CSV and PDF statements from Indian banks in the browser, sorts every payment and draws the month to scale.",
    demo: "/demos/kosh/index.html",
    year: "2026",
    colors: { bg: "#1b1f24", ink: "#ffffff", accent: "#ffc629" },
    forWho:
      "Fintech products, accountants and finance teams who need to turn messy statements into something readable, and anyone who wants a private look at their own spending.",
    problem: [
      "Bank statements are long, and UPI narrations like \"UPI/4029.../SWIGGY/...\" are hard to read.",
      "Every bank exports a slightly different CSV, and many people only have the PDF.",
      "Subscriptions and EMIs that leave the account every month are easy to forget.",
    ],
    approach: [
      {
        title: "Private by design",
        body: "The file is read in the browser tab and never leaves it. The PDF reader (pdf.js) is served from the same site, not a third-party CDN, and loads only when a PDF is chosen.",
      },
      {
        title: "Read what banks actually export",
        body: "The CSV reader finds the header row past the bank's preamble and handles separate debit and credit columns or one signed amount. For PDFs, it rebuilds lines from the text layer and uses the running balance to tell debits from credits.",
      },
      {
        title: "Readable merchants, sensible categories",
        body: "Merchant names come out of UPI, card, NEFT, ACH and bill-payment strings, and 14 categories are matched from the narration. Change one and every payment to that merchant follows.",
      },
      {
        title: "Draw the month to scale",
        body: "The page is one month's money cut into blocks, each sized by its amount. Black is fixed, grey is everyday and yellow is yours to keep. Press a block to see the payments inside it. Below sits what leaves every month, with its cost for a year.",
      },
    ],
    built: [
      "CSV and PDF statement readers, tested on a made-up six-month statement",
      "Merchant extraction and 14 spending categories",
      "The month drawn to scale: fixed costs, everyday spending and what was kept",
      "Blocks you can press to see and correct the payments inside, and a switch between months",
      "Recurring payment finder with the yearly cost",
      "Search across every payment, CSV export, and light and dark themes",
    ],
    shows: [
      { value: "226", label: "sample transactions sorted in the browser" },
      { value: "7", label: "tests on the parsing and analysis" },
      { value: "0", label: "bytes of the statement sent anywhere" },
    ],
    adapt: "For your product I would add readers for each major bank's PDF layout, remember category fixes between visits, and connect it to your own data or accounting system.",
    stack: ["JavaScript modules", "pdf.js", "CSV parsing", "Treemap layout", "Node test runner"],
  },
  {
    slug: "duesy",
    kind: "SaaS landing page",
    name: "Duesy",
    category: "Websites",
    service: "Websites for organisations and firms",
    hook: "A launch page that shows the product working in the first screen and turns visitors into a waitlist.",
    summary: "An animated app preview, a tone switcher, a calculator and rupee pricing with a yearly toggle, in plain HTML, CSS and JavaScript.",
    demo: "/demos/duesy/index.html",
    year: "2026",
    colors: { bg: "#0f3d2e", ink: "#f4f9f1", accent: "#c6f432" },
    forWho:
      "Startups and product teams getting ready to launch. The demo is a page for Duesy, a made-up app that chases unpaid invoices over WhatsApp and email.",
    problem: [
      "A product that isn't built yet has no screenshots to show.",
      "Visitors skim, so the page has to make its point before they scroll.",
      "Founders want to test interest and pricing before they set them in stone.",
    ],
    approach: [
      {
        title: "Show it working, not a picture of it",
        body: "The hero is a small working mock of the app: invoices get reminded and paid on a loop, a WhatsApp reminder pops up, and the collected total ticks up. It pauses for visitors who prefer reduced motion.",
      },
      {
        title: "Let visitors play",
        body: "A tone switcher rewrites a sample reminder as friendly, firm or formal, and a calculator shows how much money waits on follow-ups, clearly labelled as an illustration.",
      },
      {
        title: "Pricing people can read",
        body: "Three plans in rupees, a monthly or yearly toggle that shows the real yearly price, and one plan marked as the usual pick.",
      },
      {
        title: "One action everywhere",
        body: "Every button leads to the same waitlist form, which checks the email inline. Light and dark themes follow the visitor's setting.",
      },
    ],
    built: [
      "Animated product preview with live totals and a reminder pop-up",
      "Tone switcher with three sample reminders",
      "Late-payments calculator with three sliders",
      "Pricing in rupees with a monthly or yearly toggle",
      "FAQ, two waitlist forms, light and dark themes, scroll reveals",
    ],
    shows: [
      { value: "10 KB", label: "HTML, CSS and JS, compressed" },
      { value: "4", label: "tests on pricing, calculator and preview logic" },
      { value: "0", label: "frameworks or build steps" },
    ],
    adapt: "For your launch I would build the preview from your real product, connect the waitlist to your email tool, and add analytics so you can see which plan people look at.",
    stack: ["HTML", "CSS", "JavaScript modules", "Node test runner"],
  },
  {
    slug: "cafe-website",
    kind: "Café website",
    name: "Kora Coffee House",
    category: "Websites",
    service: "Websites for organisations and firms",
    hook: "A café site that answers “are you open, what's on, can I book?” on the first screen.",
    summary: "Live opening hours, a filterable menu, an events list and table booking, all edited from two plain files.",
    demo: "/demos/kora-coffee-house/index.html",
    year: "2026",
    colors: { bg: "#1f3b63", ink: "#f6f5f1", accent: "#c8372d" },
    forWho:
      "Cafés, restaurants, salons and other local businesses that mostly live on Instagram. The demo is a site for Kora Coffee House, a made-up café in Mumbai.",
    problem: [
      "Visitors can't tell from a phone whether the place is open right now.",
      "Menus live in photos, so they can't be searched and go out of date.",
      "Bookings come in by message and get missed on busy days.",
      "Owners want to change prices and events without paying a developer each time.",
    ],
    approach: [
      {
        title: "Answer the question before it's asked",
        body: "The first thing on the page is a live badge, “Open now · until 11 pm”, worked out from the hours in Mumbai time. It stays right for a visitor whose phone is set to another time zone.",
      },
      {
        title: "Content in files the owner can edit",
        body: "Menu, prices, hours and events live in two plain files. No CMS to log in to and nothing to host.",
      },
      {
        title: "A booking form that knows the hours",
        body: "Time slots follow each day's opening hours, so nobody can request 10 pm on a Sunday. The form checks fields inline and says what to fix.",
      },
      {
        title: "No framework",
        body: "Plain HTML, CSS and a few small modules, about 7 KB compressed. It loads fast on a weak signal and costs nothing to host.",
      },
    ],
    built: [
      "“Open now” badge and an opening-hours table that marks today",
      "Menu with sections, keyboard-friendly tabs and dietary filters",
      "Events list that hides past events by itself",
      "Table booking with day-aware time slots and inline checks",
      "Structured data for search engines, and reduced-motion support",
    ],
    shows: [
      { value: "7 KB", label: "HTML, CSS and JS, compressed" },
      { value: "0", label: "frameworks or build steps" },
      { value: "2", label: "files the owner edits" },
    ],
    adapt: "For your business I would send bookings to WhatsApp or email, add your photos, and set up your Google Business profile so your hours match everywhere.",
    stack: ["HTML", "CSS", "JavaScript modules", "JSON content", "Node test runner"],
  },
];

export const exampleBySlug = (slug: string) => examples.find((e) => e.slug === slug);
