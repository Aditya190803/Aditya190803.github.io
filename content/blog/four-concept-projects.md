---
title: Four concept projects, and why I built them
date: 2026-12-20
summary: An AI assistant that cites its sources, a private bank statement analyser, a SaaS launch page and a café website. None are real clients. Here's what each one shows.
tags: Case studies, Web development, AI
draft: false
---

My client work so far, on my [home page](/#work), covers a nonprofit's website, a jewellery store and internal work for a firm of accountants. I wanted to show a wider range of what I build, so I set myself four briefs and built each one to work for real.

To be clear about it: **these are concept projects for fictional businesses.** There are no real customers, sales figures or reviews behind them, and every page says so. You can open each one and use it.

## Docket, an AI assistant that shows its sources

The brief: a firm of accountants answers the same client questions all year. Deadlines, fees, which documents to send.

Docket answers from the firm's own handbook and puts a page chip next to every answer, so a client can check it in seconds. It ranks passages in the browser first, which works offline, and only sends the best few to Claude when someone asks for a written answer. That keeps the model answering from the document, not from memory.

[Read the case study](/work/docket) or [try the demo](/demos/docket/index.html).

## Kosh, a bank statement analyser that never uploads anything

The brief: a fintech team wants a first product people can try without handing over their bank data.

Kosh reads CSV and PDF statements from Indian banks inside the browser tab, turns UPI narrations into readable merchant names, sorts everything into categories and finds the subscriptions and EMIs that repeat every month.

[Read the case study](/work/kosh) or [try the demo](/demos/kosh/index.html).

## Duesy, a launch page for a SaaS startup

The brief: a product that isn't built yet needs a page that explains it in five seconds and collects a waitlist.

The first screen is a small working mock of the app, with invoices being reminded and paid on a loop. Visitors can switch the tone of a sample reminder, play with a calculator, and compare plans in rupees.

[Read the case study](/work/duesy) or [open the page](/demos/duesy/index.html).

## Kora Coffee House, a café website

The brief: a neighbourhood café answers the same three questions in its Instagram messages every day. Are you open? What's on the menu? Can I book?

So the first screen answers them, with a live "Open now" badge in Mumbai time, a filterable menu and a booking form that only offers times when the café is open.

[Read the case study](/work/kora-coffee-house) or [open the site](/demos/kora-coffee-house/index.html).

## What's the same in all four

- **No framework where none is needed.** Each demo is plain HTML, CSS and small JavaScript modules, between 7 and 14 KB compressed.
- **The rules are tested.** Search ranking, statement parsing, pricing and opening hours each have their own tests, separate from the screens.
- **Each case study says what it would take to go live:** the server, the sign-in, the payment gateway.

If one of these is close to what your business needs, [let's talk](/#contact).
