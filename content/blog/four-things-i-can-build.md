---
title: Four things I can build, and how they work
date: 2026-12-20
summary: An AI assistant that cites its sources, a private bank statement analyser, a SaaS launch page and a café website. Working examples you can open and use.
tags: Examples, Web development, AI
draft: false
---

Clients often ask "can you build something like...?" The easiest answer is to show them. So I built four working examples of the kinds of things I make, and put them where anyone can try them.

They aren't client work, and any sample data inside them is made up. Each one has a short write-up on how it works.

## An AI assistant that shows its sources

[Docket](/examples/docket) answers questions about your documents and puts a page chip next to every answer, so people can check it in seconds. It ranks passages in the browser first, which works offline, and only sends the best few to Claude when someone asks for a written answer. That keeps the model answering from the document, not from memory.

The demo loads a made-up accounting firm's client handbook, and you can load your own PDF. [Try it](/demos/docket/index.html).

## A bank statement analyser that never uploads anything

[Kosh](/examples/kosh) reads CSV and PDF statements from Indian banks inside the browser tab. It turns UPI narrations into readable merchant names, sorts everything into categories and finds the subscriptions and EMIs that repeat every month. [Try it with a sample statement](/demos/kosh/index.html).

## A launch page for a SaaS product

[The Duesy page](/examples/duesy) is a launch page for a made-up app that chases unpaid invoices. Its first screen is a small working mock of the app, with invoices being reminded and paid on a loop. Visitors can switch the tone of a sample reminder, play with a calculator and compare plans in rupees. [Open the page](/demos/duesy/index.html).

## A website for a local business

[The café site](/examples/cafe-website) answers the three things people look up about a café: is it open now, what's on the menu, can I book. It shows a live "Open now" badge in Mumbai time, a menu you can filter, and a booking form that only offers times when the café is open. [Open the site](/demos/kora-coffee-house/index.html).

## What's the same in all four

- **No framework where none is needed.** Each one is plain HTML, CSS and small JavaScript modules, between 7 and 14 KB compressed.
- **The rules are tested.** Search ranking, statement parsing, pricing and opening hours each have their own tests, separate from the screens.
- **Each write-up says what it would take to make it yours:** your data, a server, sign-in, a payment gateway.

If one of these is close to what your business needs, [let's talk](/#contact).
