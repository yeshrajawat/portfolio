---
title: Customising Herdr with Claude
published: 2026-12-30T20:00:00Z
summary:
  problem: Herdr's default look worked, but it didn't match my editor, and I couldn't see my Claude usage or which tab was which task.
  action: I asked Claude to change it. I tried three layouts made by other people, kept one, and then added the small things I was missing.
  result: Tabs are named after their Claude session, my usage is always on screen, and the colours match VS Code. I didn't write the code myself.
seo:
  title: "How to customise Herdr with Claude"
  description: "How I changed Herdr's layout, theme and tabs by asking Claude: the Orca layout, VS Code colours, named tabs and Claude usage on screen."
cover: ../../assets/blog/herdr-window.png
tags: [Herdr, Claude Code, macOS]
---

## Why it's easy to change

[Herdr](/blog/why-herdr/) is the app I run my Claude sessions in. Its whole window is made of plain files in one folder, `~/.config/herdr-app`:

- `layouts/` decides what goes where
- `themes/` holds the colours
- `keys.json` holds the shortcuts
- `mods/` holds the panels, which are small JavaScript programs

There's also a file called `AGENTS.md`, which explains all of this to an AI agent. So you don't have to learn the format. You tell Claude what you want, and the window changes within a second or so.

## The setup I use

This is my window today:

- **Left:** my projects, with each Claude session listed under its own
- **Top:** a tab for each task, named after its session
- **Middle:** Claude itself, with a yellow border around the part I'm typing in
- **Right:** a panel of changed files, which I open when I need it
- **Bottom:** my Claude usage, the Mac's CPU and memory, and running ports

None of this needed me to learn how layouts work. I described what I wanted, or sent a screenshot of it.

![My Herdr window. Spaces and sessions are on the left, tabs are at the top, Claude is in the middle, and usage is along the bottom. Private names and text are covered.](../../assets/blog/herdr-window.png)

### A layout someone else made

People share their layouts on GitHub. To add one, I open Claude and type:

```text
Read ~/.config/herdr-app/AGENTS.md,
then add this layout: <GitHub link>
```

I went through three in about half an hour: Noodle, then T3, then [Orca](https://github.com/VladTemp27/herdr-orca), which I kept. It puts each session under its project, and it has a bar at the bottom for usage and running ports.

![The Orca layout with sample projects. Sessions sit under each project on the left, two of them marked Needs you. Two terminals are in the middle and changed files are on the right.](../../assets/blog/herdr-orca.png)

This is Orca's own preview, by [VladTemp27](https://github.com/VladTemp27), with sample projects in it.

### The same colours as my editor

I sent Claude a screenshot of VS Code and asked for the same colours. It found the theme I had installed and copied the exact values. Later I had Claude Code's own theme matched to it too.

### Tabs named after the task

Claude names a session after the first thing you type, which is rarely a good name. Now, when I start Claude, it asks me for a name first. When I resume a session, I can keep the old name or edit it.

The Herdr tab takes the same name, and follows it if I rename the session later. This is the change I'd miss most.

### Usage always on screen

The bottom bar shows how much of my Claude limit I've used, and when it resets.

![Herdr's bottom bar, showing two Claude usage limits and the time until each one resets](../../assets/blog/herdr-status-bar.png)

I also added a counter at the top of my work sessions. It shows how full Claude's memory of the conversation is, like `84k/200k · 42%`, so I know when to start a new one.

### Work and personal kept apart

I have two Claude accounts. My Personal space opens in my personal folder and starts Claude with my personal account, so the two don't get mixed up.

## What went wrong

### It didn't look like the preview

T3 looked nothing like its picture at first. The picture used a different theme and fonts, and a side panel that is hidden by default. **A layout's preview often includes things the layout doesn't install.**

### Naming tabs broke the status

To keep tab names up to date, a small script ran beside Claude. After that, Herdr stopped seeing Claude in those tabs and treated them as ordinary terminals, so the working and waiting symbols disappeared.

Herdr checks which program is in charge of the terminal, and the script had changed that. The first fix didn't work. The second one did: the script now runs completely separately from Claude.

### Some things can't be changed

I wanted code changes drawn in a box, like in VS Code. Herdr can't do that, because it shows whatever the terminal prints. The closest thing is a side panel that shows the changes.

## What I'd do differently

- **Live with one layout for a few days.** I replaced each one within minutes, before I knew what I was missing.
- **Look at what a mod runs before adding it.** Mods can run programs on your Mac. I had Claude read each one first, and you should too.
- **Write down what I changed.** Herdr reads a file called `AGENTS.local.md` for your own notes. I haven't written mine yet, and it would save explaining my setup to Claude each time.

Start small. Pick the one thing that annoys you, and ask for that.
