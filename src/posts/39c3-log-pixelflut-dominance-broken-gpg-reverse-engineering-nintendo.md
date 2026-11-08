---
title: '39c3 Log: Pixelflut Dominance, Broken GPG & Reverse Engineering Nintendo'
date: '2025-12-30'
description: 'My recap of the 39th Chaos Communication Congress. Dominating the Pixelflut wall with Rust, dissecting critical GPG bugs, and starting a Nintendo DS multiplayer server project.'
tags: ['security', 'rust', '39c3', 'pixelflut', 'reverse-engineering']
published: true
---

The end of the year means one thing: **Congress**. I spent December 27th to 30th at the CCH in Hamburg for **39c3**, the Power Cycles edition.

My home base was the **:3 maf1a assembly**. The talks are half of it. The other half is the hallway track: the chaos, the side conversations, and building things that serve no purpose beyond being cool (and fast).

![39c3 Exterior View](/blog/images/39c3-exterior.jpg)
_The CCH._

## Dominating Pixelflut with Rust

Pixelflut is a collaborative canvas you paint by sending pixel commands over TCP. The limits are your bandwidth and how efficiently your client is written.

We went in with the goal of taking as much of the wall as we could hold. A custom Rust client flooded the Breakwater server, and we held our ground for the last two days.

![Pixelflut :3 maf1a](/blog/images/39c3-pixelflut.jpg)
_Our banner on the wall._

It doubles as a benchmark for Rust's async networking. Pushing gigabits of pixel writes without GC pauses is a large part of why I pick Rust for this kind of work.

## The GPG Meltdown: "To sign or not to sign"

On the serious side: **"To sign or not to sign: Practical vulnerabilities in GPG & friends"**, given by friends of mine.

They showed how implementation bugs in widely used OpenPGP libraries let attackers forge signatures. Watching that dismantling happen live is a reminder that installing a library is not the same as trusting it. Audit your dependencies, especially the crypto ones.

> [Watch the talk here](https://media.ccc.de/v/39c3-to-sign-or-not-to-sign-practical-vulnerabilities-i)

## Project "NinCCC": Reverse Engineering the Nintendo DS

The best projects start from a conversation at 3 AM. Mine was about the DS's local multiplayer protocols, and it became **NinCCC**.

The plan: a custom local multiplayer server in Rust, built by dissecting the DS's proprietary Wi-Fi protocol and emulating the handshake logic. Early days. Progress lives here:

> **Repo:** [git.gay/67/ninccc](https://git.gay/67/ninccc)

## Other Highlights

- **BitUnlocker:** extracting BitLocker keys via Windows Recovery. Physical access is root access, still.
- **CSS Clicker Training:** a game engine written purely in CSS. An abuse of the browser's rendering engine, in the best sense.

## Summary

Staying in St. Pauli, with the Bunker and Millerntor Stadium outside the window, set the mood. The CCH did the rest.

I came out of it with more ideas than hours. Pixelflut was a lesson in TCP at gigabit scale, NinCCC dragged me back into legacy protocols, and there's a year ahead to spend on both.

**See you at 40c3.**
