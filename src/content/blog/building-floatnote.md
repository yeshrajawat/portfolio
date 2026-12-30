---
title: Building FloatNote with Claude
published: 2026-12-30T06:00:00Z
summary:
  problem: I missed the floating note widgets I'd seen on Windows. I wanted one on my Mac that also reminds me what I have to do.
  action: I built one with Claude Code. I used each version, said what was missing, and Claude wrote the Swift.
  result: The first version was ready in about a minute. Using it turned a sticky note into a list that reminds me it's there.
seo:
  title: "How I built a Mac sticky note app in Swift"
  description: "I built FloatNote, a floating to-do list for Mac, with Claude Code. The design, what the first version got wrong, and what I'd do differently."
cover: ../../assets/floatnote.png
share: ../../assets/blog/floatnote-share.png
project: FloatNote
tags: [Claude Code, Swift, macOS]
---

## Background

Windows used to have widgets that sat on your screen, and I hadn't found anything like that for notes on a Mac. I just wanted a small floating icon where I could write down my points, and that would open by itself now and then so I'd remember what I'm supposed to do.

So I described the first part to Claude Code: "when clicked, it expands and when clicked again it should closed."

About a minute later there was a round yellow button on my screen that opened into a note.

## Design

FloatNote is one Swift file and a build script. The notes are saved in a small file on your Mac. There's no account, and it doesn't connect to the internet.

The reminder was the part I cared about most, so the button does two things. It shows how many notes are waiting, with a moving red and blue outline. And an hour after you last closed the list, it opens by itself.

A reminder like that can easily become annoying, so it has rules. It stays closed if the list is empty or you've paused it. When it does open, it doesn't take over the keyboard, so if you're typing in another app, your typing stays there.

![When an hour has passed since you closed the list, FloatNote checks it. If it is empty or reminders are paused, it stays closed. If notes are waiting, the list opens without taking over the keyboard.](../../assets/blog/floatnote-reminder.svg)

## What went wrong

### I asked for a note, but I needed a list

The first version was a plain text box. I asked for numbered lines, so typing `1.` and pressing Enter would start `2.` on the next line. It worked, and it even renumbered the lines below.

Two days later I replaced it. I wanted the button to show how many notes I had, and to delete one with a click. That's hard when everything is one block of text. Now each note is its own item, and the numbers take care of themselves.

![FloatNote open beside its round button, showing a list of three notes](../../assets/floatnote.png)

### Small things I only noticed by using it

- **Delete was final.** The first version of the list had no way back, so one wrong click lost a note. I asked for Undo a minute later.
- **It wouldn't come back after a restart.** Opening at login was off by default. For an app whose job is to remind you, that's the wrong default, so now it's on.
- **It was hard to find.** The app was in a folder inside my home folder, with a blank icon. It's now in Applications with an icon of its own.

### What I left out

I wanted the download to work on Intel Macs too. That version built with warnings, and I had no Intel Mac to test it on. So the download is only for Apple silicon, and the page says so.

**I'd rather support fewer Macs than promise something nobody has checked.**

## What I'd do differently

- **Ask what the data is first.** "A note" and "a list of notes" look alike on screen, but they're built differently.
- **Add Undo together with Delete.** They're one feature, not two.
- **Choose defaults from the app's purpose.** A reminder that needs switching on is easy to forget.

Building it was quick. Finding out what it should be took using it.

FloatNote is free and open source. [Get it on GitHub](https://github.com/yeshrajawat/FloatNote).
