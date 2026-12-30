---
title: Building LidAwake with Claude
published: 2026-12-30
summary:
  problem: Closing my Mac's lid paused Claude Code and dropped my VPN. I wanted both to keep running while I was away.
  action: I built a small menu bar app with Claude Code. I decided what it should do and tried it on my own Mac, and Claude wrote the Swift.
  result: Five releases in about a day. The timer in the first three never switched off, and I only found out by using the app.
seo:
  title: "Keep a Mac awake with the lid closed"
  description: "How I built LidAwake, a menu bar app that keeps a Mac running with the lid closed, and why its timer never switched off in three releases."
cover: ../../assets/lidawake.png
share: ../../assets/blog/lidawake-share.png
project: LidAwake
tags: [Claude Code, Swift, macOS]
---

## Background

When I close my Mac's lid, it's usually because I have to go somewhere for 25 or 30 minutes. But closing it puts the Mac to sleep, so Claude Code pauses and my VPN disconnects. I'd come back to work that had stopped the moment I left.

I just wanted it to keep running. So I typed one line into Claude Code: "I want to run my mac even with lid closed."

It gave me three choices: a Terminal command, an external display, or an existing app called Amphetamine. The command was the interesting one:

```sh
sudo pmset -a disablesleep 1
```

It works, but it stays on until you turn it off, even after a restart. If you forget, your Mac never sleeps again. So I asked for an app with a switch instead.

Two minutes later there was a coffee cup in my menu bar. I asked for a proper switch and a timer, and about twenty minutes after my first message, version 1.0 was on GitHub.

## Design

LidAwake is one Swift file and a build script. There is no Xcode project. The app only does two things: it runs that command with a 1 or a 0, and it shows which one is active.

The timer is the part that matters most. Keeping a Mac awake is easy. Making sure it goes back to sleep when nobody is watching is the hard part.

It also can't ask for a password when the time is up, because the prompt would appear behind a closed lid. So the app asks once, at the start, and leaves a job waiting in the background.

![Two versions of the timer. In versions 1.0 to 1.2, macOS ended the timer when the password prompt closed, so nothing happened when the time was up. From 1.3, launchd keeps the timer running and turns sleep back on.](../../assets/blog/lidawake-timer.svg)

## What went wrong

### The timer never worked

Before the first release, Claude tested the timer in a simulation, and it passed. It also told me plainly what it hadn't tested: the real thing, with my password. It asked me to try 15 minutes. I published version 1.0 nine minutes later.

That afternoon I started a 15-minute timer. It should have ended at 16:16. At 17:25 I took a screenshot of the menu for the README:

![The LidAwake menu with its switch still on and the text "On, turns off in 0:00"](../../assets/blog/lidawake-stuck-timer.png)

The countdown was stuck at 0:00 and the switch was still on. My Mac had been set to never sleep for over an hour longer than I asked.

The cause was the password prompt. The waiting job was started from inside it, and macOS ended that job as soon as the prompt closed. The simulation ran in a normal shell, where the same job survives. **The test passed because it skipped the one step that broke.**

Version 1.3 hands the job to `launchd`, the part of macOS that runs background jobs. It keeps waiting after the prompt closes, and even if you quit the app. I also added a warning to the release notes, because versions 1.0 to 1.2 all had the bug.

### I couldn't type my password

The next day I flipped the switch and couldn't type into the password box. The open menu was still holding the keyboard. Now the menu closes first.

I also asked why turning it off needed a password at all. Version 1.4 answers that with an optional one-time setup. It adds a rule that lets your account run exactly two commands without a password, `pmset -a disablesleep 1` and `pmset -a disablesleep 0`, and nothing else.

## What I'd do differently

- **Test the real thing before releasing.** Claude told me what it hadn't checked. That list should have been my to-do list.
- **Test the ending, not only the start.** Turning on worked straight away, which made the timer look finished.
- **Start with the smallest permission.** The narrow rule in 1.4 is better than asking for an admin password every time, and it could have been there from the beginning.

Claude made building fast. Deciding what to build, and checking that it really worked, was still my job.

LidAwake is free and open source. [Get it on GitHub](https://github.com/yeshrajawat/LidAwake).
