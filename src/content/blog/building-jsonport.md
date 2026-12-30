---
title: Building JSONPort
published: 2026-12-30T12:00:00Z
summary:
  problem: I work with JSON, XML and tokens every day, and the tools for them were spread over many websites. I wanted one place.
  action: I built JSONPort, starting with a formatter and adding a tool at a time. Then I checked every tool again with Claude Code.
  result: All the tools are under one roof, and nothing you paste is uploaded. I also found that Format was silently changing large numbers, so I rebuilt it.
seo:
  title: "Building JSONPort, a private JSON formatter"
  description: "How I built JSONPort, a JSON formatter that runs in your browser and uploads nothing, and the bug that silently changed large numbers."
cover: ../../assets/blog/jsonport-mask.png
project: JSONPort
featured: true
tags: [React, JavaScript]
---

## Background

At work we use JSON and XML all day. We compare them, turn them into CSV files, escape them into strings and read JWT tokens. One of our developers had made a tool for this, but it got taken down.

There are plenty of tools for each of these jobs online, but each one is on a different website. I wanted all of them under one roof, so I built JSONPort. Everything runs in your browser, so nothing you paste is uploaded.

I started with a plain formatter, then added a way to compare two files. After that came JSON to CSV, a JWT decoder, encoders for Base64, URLs and strings, and finally XML.

Along the way I went back and checked every tool with Claude Code, one at a time. Claude listed the problems and tried the bad cases, I decided what to fix, and we only moved on when that tool was done.

## Design

JSONPort's worst problem came from one idea: read the JSON into JavaScript, then write it out again. It's the obvious way to format JSON, and it's two lines of code.

But JavaScript has its own rules for numbers and keys, so what comes out isn't always what went in. JSONPort now works on your original text. It finds where each value starts and ends, and changes only the spaces between them.

![Two ways to format JSON. Before, the text was read into values and written out again, which made small changes. Now it is read only for its structure and just the spaces change, so the data stays the same.](../../assets/blog/jsonport-format.svg)

### Two features that came from using it

**Mask secrets.** JSON often contains passwords and tokens. One click replaces them with stars, so it's safer to share. It only touches the secret values, and everything else stays as it was.

**Name this tab.** I often have several JSONPort tabs open, usually the same JSON with different values. Automatic titles would all look the same, so you can give each tab a name and a colour.

![JSONPort after pressing Mask, with the password and token values replaced by stars](../../assets/blog/jsonport-mask.png)

## What went wrong

### Format changed the data

This is what the old Format button did to a few harmless-looking values:

```json
{ "id": 12345678901234567890, "price": 1.10 }
```

```json
{ "id": 12345678901234567000, "price": 1.1 }
```

The ID is now a different number. If a key appeared twice, only the last one survived. Nothing warned you, and the result was still valid JSON. **It looked right, and that's what made it dangerous.**

### Wrong answers that looked like success

The other tools had the same kind of problem:

- **Base64** said "Decoded successfully" for some valid text, but showed nothing.
- **JSON to CSV** could lose a value when two columns ended up with the same name.
- **URL** split one parameter into two if its value contained an encoded `&`.
- **JWT** called a token valid without ever checking its signature.

None of these crashed, so nothing told me to look.

## What I'd do differently

- **Try awkward data first.** Huge numbers, repeated keys and odd characters found more bugs than any normal example.
- **Write tests from the first tool.** I added them late, and every tool I went back to had something to fix. There are 311 now.
- **Be careful with success messages.** "Valid" and "Decoded successfully" are promises. The code has to earn them.

JSONPort is free and open source. [Try it](https://jsonport.in) or [read the code](https://github.com/yeshrajawat/jsonport).
