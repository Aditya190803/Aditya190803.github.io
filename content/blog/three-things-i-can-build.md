---
title: Three things I can build, and how they work
date: 2026-12-20
summary: A private bank statement analyser, a SaaS launch page and a café website. Working examples you can open and use.
tags: Examples, Web development
draft: false
---

Clients often ask "can you build something like...?" The easiest answer is to show them. So I built three working examples of the kinds of things I make, and put them where anyone can try them.

They aren't client work, and any sample data inside them is made up. Each one has a short write-up on how it works.

## A bank statement analyser that never uploads anything

[Kosh](/examples/kosh) reads CSV and PDF statements from Indian banks inside the browser tab. It turns UPI narrations into readable merchant names, sorts every payment and draws the month to scale, so rent looks as big as it is. It also finds the subscriptions and EMIs that repeat every month. [Try it with a sample statement](/demos/kosh/index.html).

## A launch page for a SaaS product

[The Duesy page](/examples/duesy) is a launch page for a made-up app that chases unpaid invoices. Its first screen is the client's desk, with your invoice under a pile of papers and the reminder on their phone. Press Pay and the desk clears. Visitors can also switch the tone of a sample reminder, work out how much money reaches them late and compare plans in rupees. [Open the page](/demos/duesy/index.html).

## A website for a local business

[The café site](/examples/cafe-website) answers the three things people look up about a café: is it open now, what's on the menu, can I book. It opens on the shopfront. The signboard says when the café closes, and the shutter comes down when it does. Below are a menu you can filter and a booking form that only offers times when the café is open. [Open the site](/demos/kora-coffee-house/index.html).

## What's the same in all three

- **No framework where none is needed.** Each one is plain HTML, CSS and small JavaScript modules, between 11 and 19 KB compressed before pictures and fonts.
- **The pictures are made for the page.** The desk, the shopfront and the blocks are 3D scenes made for these examples, and the desk and the shop change from day to night with the theme.
- **The rules are tested.** Statement parsing, pricing and opening hours each have their own tests, separate from the screens.
- **Each write-up says what it would take to make it yours:** your data, sign-in, a payment gateway.

If one of these is close to what your business needs, [let's talk](/#contact).
