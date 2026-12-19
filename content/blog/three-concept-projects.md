---
title: Three concept projects, and why I built them
date: 2026-12-18
summary: A café website, a handloom store and a dental clinic's booking system. None of them are real clients. Here's what each one is meant to show.
tags: Case studies, Web development
draft: false
---

My client work so far, on my [home page](/#work), covers a nonprofit's website, a jewellery store and internal work for a firm of accountants. I wanted to show how I'd handle a few other kinds of business too, so I set myself three briefs and built them properly.

To be clear about it: **these are concept projects for fictional businesses.** There are no real customers, sales figures or reviews behind them, and every page says so. What they do show is how I think about a brief and the quality of what I hand over.

## Kora Coffee House, a café website

The brief: a neighbourhood café that answers the same three questions in its Instagram DMs every day. Are you open? What's on the menu? Can I book?

So the first screen answers them. A live “Open now” badge is worked out from the café's hours in Mumbai time, the menu can be filtered for vegetarian and vegan dishes, and the booking form only offers times when the café is open. The owner edits two plain files to change prices, hours or events.

[Read the case study](/work/kora-coffee-house) or [open the demo](/demos/kora-coffee-house/index.html).

## Neelam Handloom, an online store

The brief: a small label selling hand-woven pieces that are mostly one-offs. The risk is selling the same saree twice, and buyers expect cash on delivery.

The bag can never hold more than is in stock, the checkout validates Indian mobile numbers and PIN codes, and every order gets a tracking page. All the store maths sits in one small, tested module.

[Read the case study](/work/neelam-handloom) or [open the demo](/demos/neelam-handloom/index.html).

## Pearl Lane Dental, a booking system and front desk

The brief: a three-dentist clinic that takes every booking by phone and keeps a paper diary.

Patients book in three steps and only ever see times that really work for that dentist and that treatment. The front desk gets one screen for the day, with statuses, search and CSV export.

[Read the case study](/work/pearl-lane-dental) or [open the demo](/demos/pearl-lane-dental/index.html).

## What's the same in all three

- **No framework where none is needed.** Each demo is plain HTML, CSS and small JavaScript modules, between 7 and 11 KB compressed.
- **The rules are tested.** Opening hours, cart totals and scheduling each have their own tests, separate from the screens.
- **Every one says what it would take to go live:** the payment gateway, the database, the WhatsApp reminders.

If one of these is close to what your business needs, [let's talk](/#contact).
