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
  {
    slug: "neelam-handloom",
    client: "Neelam Handloom",
    sector: "Handloom textiles",
    kind: "Online store",
    service: "Online stores",
    hook: "A handloom store with honest stock, cash on delivery and order tracking, without a monthly platform fee.",
    summary: "Catalogue with search and filters, a bag that never sells more than exists, Indian checkout rules and a tracking page.",
    demo: "/demos/neelam-handloom/index.html",
    demoPages: [{ label: "Order tracking", href: "/demos/neelam-handloom/track.html" }],
    repo: "https://github.com/Aditya190803/demo-neelam-handloom-client",
    year: "2026",
    colors: { bg: "#2a1d3a", ink: "#fbf7f1", accent: "#d9a441" },
    context:
      "Neelam Handloom is a fictional label that buys sarees, dupattas and fabric directly from weaving clusters. In the brief, it sells through Instagram DMs and a spreadsheet.",
    problem: [
      "Most pieces are one-offs, so the same saree gets promised to two buyers.",
      "Buyers want cash on delivery and ask “where is my order?” several times a week.",
      "Hosted store platforms charge a monthly fee and a cut that a small label feels.",
    ],
    approach: [
      {
        title: "Stock that can't be oversold",
        body: "The bag never holds more than is in stock, shows “Only 2 left” when it's low, and cleans itself up when a saved piece sells out.",
      },
      {
        title: "Checkout for Indian buyers",
        body: "Cash on delivery by default, UPI as the second option, and validation for 10-digit mobile numbers and six-digit PIN codes, with messages that say exactly what's wrong.",
      },
      {
        title: "Fewer “where is my order?” messages",
        body: "Every order gets a short number and a tracking page with a status timeline. In the demo the status moves on with time; for a real store it would read the courier's updates.",
      },
      {
        title: "Store maths you can test",
        body: "Filters, cart totals, the free-shipping threshold and validation live in one small module with tests, separate from the screens.",
      },
    ],
    built: [
      "Search plus category, fabric, price and in-stock filters, with sorting",
      "Product sheet with the weaver's story and live stock",
      "Bag saved between visits, with a free-shipping nudge",
      "Checkout with COD or UPI, and Indian phone and PIN validation",
      "Order tracking page with a status timeline",
      "Woven swatches drawn in SVG, so the demo needs no product photos",
    ],
    shows: [
      { value: "12", label: "products, filtered in the browser" },
      { value: "5", label: "tests on the store rules" },
      { value: "₹0", label: "monthly platform fee to host it" },
    ],
    next: "For a real label I would connect Razorpay at the UPI step, send orders to the owner by email or WhatsApp, and move the catalogue into a sheet or a headless CMS they can update.",
    stack: ["HTML", "CSS", "JavaScript modules", "SVG", "localStorage", "Node test runner"],
  },
  {
    slug: "pearl-lane-dental",
    client: "Pearl Lane Dental",
    sector: "Dental clinic",
    kind: "Booking app and front-desk tool",
    service: "Web apps and internal tools",
    hook: "Patients book a free slot themselves, and the front desk sees the whole day on one screen.",
    summary: "A three-step booking page that only offers genuinely free times, and a front-desk dashboard with statuses and CSV export.",
    demo: "/demos/pearl-lane-dental/index.html",
    demoPages: [{ label: "Front desk", href: "/demos/pearl-lane-dental/desk.html" }],
    repo: "https://github.com/Aditya190803/demo-pearl-lane-dental-client",
    year: "2026",
    colors: { bg: "#0f5c63", ink: "#e6f6f4", accent: "#f2a541" },
    context:
      "Pearl Lane Dental is a fictional clinic with three dentists who work different days. In the brief, every booking comes by phone and the diary is a paper book at reception.",
    problem: [
      "The receptionist spends mornings on the phone instead of with patients.",
      "Visits of different lengths get squeezed together and double-booked.",
      "Nobody can say how many no-shows there were last month.",
    ],
    approach: [
      {
        title: "Only offer times that really work",
        body: "Free slots respect each dentist's days, lunch, the length of the treatment and every existing booking, and hide times already past today. The slot is checked again on submit in case someone took it meanwhile.",
      },
      {
        title: "Three short steps",
        body: "Treatment, then dentist and time, then name and mobile. Each step unlocks the next, so there's one decision on screen at a time.",
      },
      {
        title: "A front desk built for the morning rush",
        body: "The day at a glance (booked, arrived, no-shows, online, free slots), search by name, phone or booking number, and one-tap status changes. Online bookings appear with a tag.",
      },
      {
        title: "Data the clinic can take away",
        body: "Any filtered view exports to CSV, and every booking can be added to the patient's own calendar with the right time zone.",
      },
    ],
    built: [
      "Patient booking with service, dentist, day and time",
      "Scheduling rules for working days, lunch, visit length and overlaps",
      "Calendar file download for the patient",
      "Front-desk day view with counts, search, filters and statuses",
      "CSV export of any filtered view",
      "A stable, made-up diary for every day so the demo never looks empty",
    ],
    shows: [
      { value: "7", label: "tests on the scheduling rules" },
      { value: "2", label: "screens: patient and front desk" },
      { value: "15 min", label: "slot grid, any visit length" },
    ],
    next: "For a real clinic I would move bookings to a small database, add a sign-in for the front desk, and send WhatsApp reminders the day before to cut no-shows.",
    stack: ["HTML", "CSS", "JavaScript modules", "iCalendar", "localStorage", "Node test runner"],
  },
];

export const caseStudyBySlug = (slug: string) => caseStudies.find((c) => c.slug === slug);
