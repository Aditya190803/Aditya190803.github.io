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
  /** Picture for the card, 16:11. */
  cover: string;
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
    cover: "/demos/kosh/assets/cover.webp",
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
    hook: "A launch page whose first screen is the client's desk, with your invoice under a pile of papers and the reminder on their phone.",
    summary: "One invoice followed from sent to paid, a tone switcher, a calculator and rupee pricing, in plain HTML, CSS and JavaScript.",
    demo: "/demos/duesy/index.html",
    cover: "/demos/duesy/assets/cover.webp",
    year: "2026",
    colors: { bg: "#c8d1c3", ink: "#10231a", accent: "#0a6b41" },
    forWho:
      "Startups and product teams getting ready to launch. The demo is a page for Duesy, a made-up app that chases unpaid invoices over WhatsApp and email.",
    problem: [
      "A product that isn't built yet has no screenshots to show.",
      "Visitors skim, so the page has to make its point before they scroll.",
      "Founders want to test interest and pricing before they set them in stone.",
    ],
    approach: [
      {
        title: "Show the moment it matters",
        body: "The first screen is the client's desk, the day before the invoice is due. Your invoice is there, under a glass of tea and a delivery note, and Duesy's reminder is on the phone. Press Pay, or step through the three days.",
      },
      {
        title: "A picture and a working screen in one",
        body: "The desk is a 3D scene made for this page, by day for the light theme and by lamplight for the dark one. The phone's screen isn't part of the picture. It's real text and a real button, laid exactly over it.",
      },
      {
        title: "Let visitors try it",
        body: "Send a reminder and watch the total owed go down. Read the same reminder as friendly, firm or formal. Work out how much money arrives late, clearly labelled as arithmetic.",
      },
      {
        title: "One action everywhere",
        body: "The page asks for one thing, an email for the waitlist, at the top and at the end. The form checks the address and says how to fix it.",
      },
    ],
    built: [
      "Three days of one invoice: sent, reminded and paid",
      "Invoice list that sends a reminder and shows the client paying",
      "Tone switcher with three sample reminders",
      "Late-payments calculator with three sliders",
      "Pricing in rupees with a monthly or yearly switch",
      "FAQ, two waitlist forms, and light and dark themes with a switch",
    ],
    shows: [
      { value: "11 KB", label: "HTML, CSS and JS, compressed, before pictures and fonts" },
      { value: "12", label: "pictures from one 3D scene, for three days, two themes and two screen shapes" },
      { value: "0", label: "frameworks or build steps" },
    ],
    adapt: "For your launch I would build the first screen around your own customer and your real product, connect the waitlist to your email tool, and add analytics so you can see which plan people look at.",
    stack: ["HTML", "CSS", "JavaScript modules", "3D renders"],
  },
  {
    slug: "cafe-website",
    kind: "Café website",
    name: "Kora Coffee House",
    category: "Websites",
    service: "Websites for organisations and firms",
    hook: "A café site that looks like the café. The signboard says when it closes, and the shutter comes down when it does.",
    summary: "A shopfront that follows the opening hours, a filterable menu, events and table booking, all edited from two plain files.",
    demo: "/demos/kora-coffee-house/index.html",
    cover: "/demos/kora-coffee-house/assets/cover.webp",
    year: "2026",
    colors: { bg: "#d8b4a7", ink: "#33060f", accent: "#6a1023" },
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
        title: "The shopfront is the answer",
        body: "The page opens on the café itself. Its signboard reads “Open until 6 pm today”, the shutter is half down in the last hour and shut after closing. It follows Mumbai time, even for a visitor whose phone is set elsewhere, and a slider shows any other time today.",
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
        body: "Plain HTML, CSS and two small modules, about 11 KB compressed. The page loads one picture of the shop, cut for the screen it is on, and costs nothing to host.",
      },
    ],
    built: [
      "Signboard and shutter that follow the opening hours, by day and by night",
      "Slider to check any other time today, and an hours table that marks today",
      "Menu with filters for house favourites, vegetarian and vegan",
      "Events list that hides past events by itself",
      "Table booking with day-aware time slots and inline checks",
      "Structured data for search engines, and light and dark themes with a switch",
    ],
    shows: [
      { value: "11 KB", label: "HTML, CSS and JS, compressed, before pictures and fonts" },
      { value: "0", label: "frameworks or build steps" },
      { value: "2", label: "files the owner edits" },
    ],
    adapt: "For your business I would send bookings to WhatsApp or email, rebuild the shopfront from photos of yours, and set up your Google Business profile so your hours match everywhere.",
    stack: ["HTML", "CSS", "JavaScript modules", "JSON content", "3D renders"],
  },
];

export const exampleBySlug = (slug: string) => examples.find((e) => e.slug === slug);
