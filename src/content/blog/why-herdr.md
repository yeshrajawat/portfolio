---
title: Why I run Claude in Herdr
published: 2026-12-30T17:00:00Z
summary:
  problem: With several Claude sessions open, every terminal tab looked the same. I couldn't see which one needed me.
  action: I moved them into Herdr, a free app made for running coding agents. Each project has its own space and each task has its own tab.
  result: One sidebar shows what every session is doing. They keep running when I close the window, and I can check on them from my phone.
seo:
  title: "Herdr vs terminal: running Claude Code"
  description: "Why I run several Claude Code sessions in Herdr instead of terminal tabs, how to get started in minutes, and who doesn't need it."
cover: ../../assets/blog/herdr-tabs.png
tags: [Herdr, Claude Code, macOS]
---

## Why a terminal wasn't enough

One Claude session in a terminal works well. The trouble starts when you have five.

I work in several projects at once, and each one can have its own session. In a normal terminal those are just tabs. Nothing tells you that one has finished, or that another has stopped to ask a question. You find out by opening each tab.

Closing the window is a problem too, because everything running inside it stops.

Tools like tmux solve that second part. They keep your terminals running in the background. But tmux doesn't know what Claude is, so it can't tell you which session is waiting for you.

## What Herdr does better

Herdr is a free, open source app. It runs real terminals, so Claude Code works exactly as it did before. It adds four things I use every day.

**It shows who needs me.** Every session has a small symbol beside it: working, done, or waiting for me. I can see all of them in the sidebar without opening anything.

**It keeps projects apart.** A space is a project, and a tab is a task inside it. My personal work and my job are in separate spaces, and each one opens in the right folder.

**It keeps working when I close it.** The terminals run in a small background program called herdr-core, not in the window. I can close or update the app, and Claude carries on. It doesn't survive restarting the Mac, though. The spaces come back, but you have to start Claude again.

**It works from my phone.** The Herdr phone app connects straight to my Mac over SSH. I can read what Claude did and answer it. At home it works over Wi-Fi, and away from home I use Tailscale, which gives the Mac a private address I can reach from anywhere.

![Part of the Herdr window. The sidebar lists two Claude sessions, one with a spinner because it is working. My other spaces are covered.](../../assets/blog/herdr-tabs.png)

## Getting started

This takes a few minutes, and you don't have to learn any commands first.

1. Download Herdr from [herdr.dev](https://herdr.dev/download/) and open it. It runs on Macs with Apple silicon, Windows and Linux.
2. Create a space and choose your project's folder.
3. Click **+** in the tab bar and pick Claude Code, or any other agent you use.

You can do everything with the mouse. These are the shortcuts I'd learn first:

- **Cmd T** opens a new tab, and **Cmd D** splits the current one.
- **Cmd ]** jumps to the next agent.
- **Cmd Shift P** opens a list of every command.

## What went wrong

### There are two Herdrs

Herdr began as a program that runs inside a terminal, now called **Herdr TUI**. The desktop app is newer and separate. If you run `brew install herdr`, you get the terminal version.

They don't share sessions, and the phone app only works with the desktop one. Check which one a guide is about before you follow it.

### My phone said the Mac was offline

There were two causes. Tailscale on the Mac had signed out, and the phone had saved the Mac's old Wi-Fi address, which had since changed. Signing in and using the Tailscale address fixed it, because that address stays the same on every network.

A sleeping Mac can't be reached at all. That's one reason I built [LidAwake](/blog/building-lidawake/).

## Do you need it?

**Probably not,** if you run one session at a time. Your terminal is fine.

**Yes,** if you often have three or more open, or you leave long tasks running and want to check on them from somewhere else.

What I like most is that you can change almost everything about it by asking Claude. I wrote about that in [Customising Herdr with Claude](/blog/customising-herdr/).
