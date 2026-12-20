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
  repo: string;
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
    slug: "docket",
    kind: "AI document assistant",
    name: "Docket",
    category: "AI and documents",
    service: "AI and data work",
    hook: "Ask a question about your documents and get an answer with the page it came from.",
    summary: "Ranks passages in the browser, then writes an answer with Claude that cites every page it used.",
    demo: "/demos/docket/index.html",
    repo: "https://github.com/Aditya190803/demo-docket",
    year: "2026",
    colors: { bg: "#13242e", ink: "#fbfbf2", accent: "#d6127e" },
    forWho:
      "Firms and teams that answer the same questions all day from their own documents: handbooks, policies, contracts, circulars. The demo loads a made-up accounting firm's client handbook.",
    problem: [
      "The answers already exist in a document, but nobody reads a 40-page handbook.",
      "A chatbot that makes things up is worse than none, above all for financial or legal topics.",
      "Some documents can't be uploaded to a third-party service without people knowing.",
    ],
    approach: [
      {
        title: "Every answer shows its page",
        body: "Each answer carries page chips. Tapping one opens the page with the passage marked, so people can check an answer in seconds instead of taking it on trust.",
      },
      {
        title: "Search first, AI second",
        body: "Passages are ranked with BM25 in the browser, which works offline and costs nothing. Only the six best passages go to Claude, with citations turned on, so it answers from the document and not from memory.",
      },
      {
        title: "Say so when the answer isn't there",
        body: "The model is told to answer only from the passages and to say plainly when they don't cover the question. Refusals and API errors get plain messages, and server-side fallbacks are on.",
      },
      {
        title: "Documents stay put",
        body: "PDFs are read in the browser with pdf.js. Nothing is uploaded; only the matching passages are sent with a question, and only in Ask Claude mode.",
      },
    ],
    built: [
      "Offline answers: passage ranking, best sentences and highlighted matches",
      "Ask Claude: streamed answers with page citations, using claude-opus-5-5",
      "Document viewer with page tabs and the cited passage marked",
      "Load your own PDF or text file, read in the browser",
      "Suggested questions, and plain messages for missing keys, errors and refusals",
    ],
    shows: [
      { value: "8 KB", label: "HTML, CSS and JS, compressed" },
      { value: "6", label: "passages sent per question, never the whole file" },
      { value: "0", label: "servers needed for the offline mode" },
    ],
    adapt: "For your business I would move the API key to a small server with sign-in, load your own documents, and log unanswered questions so you can see what's missing from them.",
    stack: ["JavaScript modules", "BM25 search", "Claude API with citations", "pdf.js", "Node test runner"],
  },
  {
    slug: "kosh",
    kind: "Bank statement analyser",
    name: "Kosh",
    category: "Finance tools",
    service: "Web apps and internal tools",
    hook: "Drop in a bank statement and see where the money went, without uploading it anywhere.",
    summary: "Reads CSV and PDF statements from Indian banks in the browser, sorts every transaction and builds a spending dashboard.",
    demo: "/demos/kosh/index.html",
    repo: "https://github.com/Aditya190803/demo-kosh",
    year: "2026",
    colors: { bg: "#111111", ink: "#ffffff", accent: "#b8f5d0" },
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
        body: "The file is read in the browser tab and never leaves it. pdf.js loads only when a PDF is chosen, and the page works offline after it loads.",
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
        title: "Answer the questions people have",
        body: "How much did I keep? Where did it go? What repeats every month? The dashboard opens on the share of income kept, then the monthly chart, categories and recurring payments with their yearly cost.",
      },
    ],
    built: [
      "CSV and PDF statement readers, tested on a made-up six-month statement",
      "Merchant extraction and 14 spending categories",
      "Money in, spent, invested and share of income kept",
      "Monthly in and out chart, category bars and top merchants",
      "Recurring payment finder with the yearly cost",
      "Searchable transaction list with editable categories and CSV export",
    ],
    shows: [
      { value: "226", label: "sample transactions sorted in the browser" },
      { value: "7", label: "tests on the parsing and analysis" },
      { value: "0", label: "bytes of the statement sent anywhere" },
    ],
    adapt: "For your product I would add readers for each major bank's PDF layout, remember category fixes between visits, and connect it to your own data or accounting system.",
    stack: ["JavaScript modules", "pdf.js", "CSV parsing", "HTML charts", "Node test runner"],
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
    repo: "https://github.com/Aditya190803/demo-duesy-landing",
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
    repo: "https://github.com/Aditya190803/demo-cafe-website",
    year: "2026",
    colors: { bg: "#1f3a2e", ink: "#f7efe3", accent: "#c2643d" },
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
