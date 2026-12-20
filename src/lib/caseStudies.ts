// Case studies. All three are concept projects for fictional clients, and every page says so.

export interface CaseStudy {
  slug: string;
  client: string;
  sector: string;
  kind: string;
  /** Matches a service on the home page. */
  service: string;
  /** One line that leads with what the work does. */
  hook: string;
  summary: string;
  /** Live demo, served from /public/demos. */
  demo: string;
  /** Extra pages of the demo worth opening, such as an admin screen. */
  demoPages?: { label: string; href: string }[];
  repo: string;
  year: string;
  /** Cover colours for the card and page. */
  colors: { bg: string; ink: string; accent: string };
  context: string;
  problem: string[];
  approach: { title: string; body: string }[];
  built: string[];
  shows: { value: string; label: string }[];
  next: string;
  stack: string[];
}

export const CONCEPT_NOTE =
  "Concept project. The client is fictional: I set the brief myself to show how I would approach this kind of work. There are no real users, sales or reviews behind it.";

export const caseStudies: CaseStudy[] = [
  {
    slug: "docket",
    client: "Northgate Advisory",
    sector: "Accounting firm",
    kind: "AI document assistant",
    service: "AI and data work",
    hook: "Clients ask the firm's handbook a question and get an answer with the page it came from.",
    summary: "Ranks the handbook's passages in the browser, then writes an answer with Claude, citing each page it used.",
    demo: "/demos/docket/index.html",
    repo: "https://github.com/Aditya190803/demo-northgate-docs-client",
    year: "2026",
    colors: { bg: "#13242e", ink: "#fbfbf2", accent: "#d6127e" },
    context:
      "Northgate Advisory is a fictional firm of accountants with a few hundred individual and small-business clients. In the brief, its partners answer the same questions all year: deadlines, fees, which documents to send.",
    problem: [
      "Clients email or call with questions the client handbook already answers.",
      "A chatbot that makes things up is worse than no chatbot for a firm that gives financial advice.",
      "Client documents can't be sent to a third-party service without the client knowing.",
    ],
    approach: [
      {
        title: "Every answer shows its page",
        body: "Each answer carries page chips. Tapping one opens the page with the passage marked, so a client can check the answer in seconds instead of taking it on trust.",
      },
      {
        title: "Search first, AI second",
        body: "Passages are ranked with BM25 in the browser, which works offline and costs nothing. Only the six best passages go to Claude, with citations turned on, so it answers from the document and not from memory.",
      },
      {
        title: "Say so when the answer isn't there",
        body: "The model is told to answer only from the passages and to send the client to their partner when the handbook doesn't cover it. Refusals and API errors get plain messages, and server-side fallbacks are on.",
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
      "Upload your own PDF or text file, read in the browser",
      "Suggested questions, and plain messages for missing keys, errors and refusals",
    ],
    shows: [
      { value: "8 KB", label: "HTML, CSS and JS, compressed" },
      { value: "6", label: "passages sent per question, never the whole file" },
      { value: "0", label: "servers to run for the offline mode" },
    ],
    next: "For a real firm I would move the API key to a small server with client sign-in, load the firm's own documents and circulars, and log unanswered questions so the handbook can grow.",
    stack: ["JavaScript modules", "BM25 search", "Claude API with citations", "pdf.js", "Node test runner"],
  },
  {
    slug: "kosh",
    client: "Kosh",
    sector: "Personal finance startup",
    kind: "Bank statement analyser",
    service: "Web apps and internal tools",
    hook: "Drop in a bank statement and see where the money went, without uploading it anywhere.",
    summary: "Reads CSV and PDF statements from Indian banks in the browser, sorts every transaction and builds a spending dashboard.",
    demo: "/demos/kosh/index.html",
    repo: "https://github.com/Aditya190803/demo-kosh-statement-client",
    year: "2026",
    colors: { bg: "#111111", ink: "#ffffff", accent: "#b8f5d0" },
    context:
      "Kosh is a fictional fintech team that wants a first product people can try without trusting it with their bank data: no sign-up, no upload, no server.",
    problem: [
      "Bank statements are long, and UPI narrations like \"UPI/4029.../SWIGGY/...\" are hard to read.",
      "Every bank exports a slightly different CSV, and many people only have the PDF.",
      "People forget the subscriptions and EMIs that leave their account every month.",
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
    next: "For a real product I would add parsers for each major bank's PDF layout, remember category fixes between visits, and offer a monthly email summary for people who choose to sign up.",
    stack: ["JavaScript modules", "pdf.js", "CSV parsing", "HTML charts", "Node test runner"],
  },
  {
    slug: "duesy",
    client: "Duesy",
    sector: "SaaS startup",
    kind: "Launch landing page",
    service: "Websites for organisations and firms",
    hook: "A launch page that shows the product working in the first screen and turns visitors into a waitlist.",
    summary: "An animated app preview, a tone switcher, a calculator and rupee pricing with a yearly toggle, in plain HTML, CSS and JavaScript.",
    demo: "/demos/duesy/index.html",
    repo: "https://github.com/Aditya190803/demo-duesy-saas-client",
    year: "2026",
    colors: { bg: "#0f3d2e", ink: "#f4f9f1", accent: "#c6f432" },
    context:
      "Duesy is a fictional two-person startup building an app that chases unpaid invoices for Indian small businesses over WhatsApp and email. Before launch they need a page that explains the product in five seconds and collects sign-ups.",
    problem: [
      "A product that isn't built yet has no screenshots to show.",
      "Business owners skim: the page has to make its point before they scroll.",
      "Founders want to test pricing interest before they set prices in stone.",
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
        body: "Every button leads to the same waitlist form, which validates the email inline. Light and dark themes follow the visitor's setting.",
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
    next: "For a real launch I would connect the waitlist to the founders' email tool, add analytics on the pricing toggle, and set up the page for sharing with a proper preview image.",
    stack: ["HTML", "CSS", "JavaScript modules", "Node test runner"],
  },
  {
    slug: "kora-coffee-house",
    client: "Kora Coffee House",
    sector: "Neighbourhood café",
    kind: "Small-business website",
    service: "Websites for organisations and firms",
    hook: "A café site that answers “are you open, what's on, can I book?” in the first screen.",
    summary: "Live opening hours, a filterable menu, an events list and table booking, all edited from two plain files.",
    demo: "/demos/kora-coffee-house/index.html",
    repo: "https://github.com/Aditya190803/demo-kora-cafe-client",
    year: "2026",
    colors: { bg: "#1f3a2e", ink: "#f7efe3", accent: "#c2643d" },
    context:
      "Kora is a fictional 30-seat café in Bandra West, Mumbai. In the brief, its only web presence is an Instagram page, and the owner answers the same three questions in DMs every day.",
    problem: [
      "Visitors can't tell from a phone whether the café is open right now.",
      "The menu lives in a photo of a chalkboard, so it can't be searched and goes out of date.",
      "Group and brunch bookings come in by DM and get missed on busy days.",
      "The owner wants to change prices and events without paying a developer each time.",
    ],
    approach: [
      {
        title: "Answer the question before it's asked",
        body: "The first thing on the page is a live badge, “Open now · until 11 pm”, worked out from the hours in Mumbai time. It stays right for a visitor whose phone is set to another time zone.",
      },
      {
        title: "Content in files the owner can edit",
        body: "Menu, prices, hours and events live in two JSON files. No CMS to log in to and nothing to host. For a real client I would add a simple editor on top or move the same fields into a spreadsheet.",
      },
      {
        title: "A booking form that knows the hours",
        body: "Time slots follow each day's opening hours, so nobody can request 10 pm on a Sunday. The form checks fields inline and tells people what to fix.",
      },
      {
        title: "No framework",
        body: "Plain HTML, CSS and a few small modules, about 7 KB compressed. It loads fast on a weak signal and costs nothing to host.",
      },
    ],
    built: [
      "“Open now” badge and an opening-hours table that marks today",
      "Menu with sections, keyboard-friendly tabs and vegetarian, vegan and favourites filters",
      "Events list that hides past events by itself",
      "Table booking with day-aware time slots and inline validation",
      "Café structured data for search engines, and reduced-motion support",
    ],
    shows: [
      { value: "7 KB", label: "HTML, CSS and JS, compressed" },
      { value: "0", label: "frameworks or build steps" },
      { value: "2", label: "files the owner edits" },
    ],
    next: "For a real café I would connect the booking form to WhatsApp or email, add a photo gallery, and set up the Google Business profile so hours match everywhere.",
    stack: ["HTML", "CSS", "JavaScript modules", "JSON content", "Node test runner"],
  },
];

export const caseStudyBySlug = (slug: string) => caseStudies.find((c) => c.slug === slug);
