---
title: Moving my site from Hostinger to Cloudflare
published: 2026-12-30T18:00:00Z
summary:
  problem: My hosting plan was up for renewal at ₹4,428 a year. My site is just static files, so I was paying for things I never used.
  action: I kept the domain at Hostinger and moved the site to Cloudflare's free plan, connected to GitHub. Claude checked each step with me.
  result: Hosting this site now costs nothing, and it updates itself when I merge a change. The switch took HTTPS down for about five minutes, which you can avoid.
seo:
  title: "Move a static site: Hostinger to Cloudflare"
  description: "Step by step: move a static website from Hostinger to Cloudflare's free plan, keep your domain, and avoid the five minutes of downtime I had."
cover: ../../assets/blog/cloudflare-nameservers.png
tags: [Cloudflare, Hostinger, GitHub, Claude Code]
---

## Do you need hosting at all?

When I wanted a website, I bought a hosting plan, because I thought that's what you do. Then the renewal came up: ₹4,428 for the next year.

So I looked at what I was paying for: PHP, MySQL databases, WordPress tools and mailboxes. I used none of them. My site is a folder of HTML, CSS, JavaScript and images, and Cloudflare serves those for free.

**You can probably move if** your site is a portfolio, blog, landing page or documentation, or a React, Vue or Astro app that runs entirely in the browser.

**Keep your hosting if** you use WordPress, PHP or a database on it, or if your email mailboxes come with the plan.

Your domain is separate from your hosting. **You still have to renew the domain**, so check when each one ends before you cancel anything.

![Before the move, the domain, nameservers and paid hosting plan were all at Hostinger. Now the domain is still at Hostinger, but the nameservers and free static hosting are at Cloudflare.](../../assets/blog/cloudflare-before-after.svg)

## The steps

You need your site's code on GitHub and a free Cloudflare account. Your old site stays up while you do the first two steps.

### 1. Tell Cloudflare what to publish

Add a file called `wrangler.jsonc` to the top folder of your project:

```jsonc
{
  "name": "my-site",
  // Today's date
  "compatibility_date": "YYYY-MM-DD",
  "assets": {
    // Your build output folder
    "directory": "./dist",
    "not_found_handling": "404-page"
  },
  "previews": {}
}
```

If your app handles its own page addresses, as many React apps do, use `"single-page-application"` instead of `"404-page"`.

Cloudflare ignores `.htaccess`. If you have one, move its headers to a file called `_headers` and its redirects to one called `_redirects`. Both must end up in the output folder.

### 2. Connect GitHub and test the copy

In Cloudflare, open **Workers & Pages**, create an application and choose your GitHub repository. Mine uses these settings:

- **Build command:** `npm run build`
- **Deploy command:** `npx wrangler deploy`
- **Production branch:** the branch your live site is built from

You get a free address ending in `workers.dev`. Open it on your laptop and phone, and click through every page. Your real site hasn't changed yet. If HTTPS fails at first, wait a little. Mine needed time to get its certificate.

### 3. Add your domain and check the records

Add your domain to Cloudflare on the Free plan. It copies the DNS records it can find, but it can miss some, so compare them with the list at Hostinger. Keep any `MX` and `TXT` records, because email and Google verification depend on them.

**Then switch every Proxied record to DNS only.** Mine were all Proxied, as you can see here, and that caused my outage.

![Four DNS records in Cloudflare, all marked Proxied with an orange cloud](../../assets/blog/cloudflare-dns-records.png)

### 4. Change the nameservers

Cloudflare gives you two nameservers. In Hostinger's hPanel, open your domain's **DNS / Nameservers** page, click **Change Nameservers**, and replace the old two with them. If DNSSEC is on for your domain, turn it off first.

Mine changed within minutes, but it can take up to 24 hours. With DNS only, your old site stays up while you wait.

![Cloudflare's instructions, showing two new nameservers to add and two Hostinger ones to delete](../../assets/blog/cloudflare-nameservers.png)

### 5. Connect the domain to the new site

Wait until Cloudflare shows your domain as **Active**, and its certificate as active under **SSL/TLS → Edge Certificates**.

Then delete the old records that point to Hostinger's server: usually `A`, `AAAA`, `www` and `ftp`. Leave `MX` and `TXT` alone.

Straight after that, open your project's **Domains** tab and click **Add Domain**. Leave the subdomain empty for the main address, then do it again with `www`.

![Cloudflare's box for connecting a domain, with an empty subdomain field and an Add domain button](../../assets/blog/cloudflare-connect-domain.png)

### 6. Finish up

Turn on **Always Use HTTPS**, which is also under **Edge Certificates**. Then check your site in a private window, with and without `www`.

Once it all works, turn off auto-renew for the hosting plan. **Leave it on for the domain.** If other sites use the same plan, move them first.

![The Always Use HTTPS setting in Cloudflare, switched on](../../assets/blog/cloudflare-always-https.png)

## What went wrong

### My site went down for five minutes

As soon as the nameservers changed, my site stopped loading over HTTPS. My records were Proxied, so visitors were sent through Cloudflare, but Cloudflare didn't have a certificate for my domain yet.

I connected the new site straight away, and it was back about five minutes later. **DNS only avoids this**, because visitors keep going directly to the old server until you're ready.

### The build passed, but Cloudflare failed

My site built correctly, and then the preview of my pull request failed. The log showed that the config file needed a `previews` block. An empty one was enough, which is why it's in the file above.

### I kept seeing the old site

After the move, my own browser still showed the old version, even after I quit and reopened it. A private window showed the new one. My browser had saved the old page, and a refresh fixed it.

## What I'd do differently

- **Check what I need before buying.** I paid for hosting because I thought every website needed it.
- **Use DNS only from the start.** The steps above are in the order I'd follow next time, not the order I did them in.
- **Start well before the renewal date.** The nameserver change can take a day, and you don't want to be waiting on it when the plan ends.

Cloudflare's free plan has limits, but they're high for a small site: 20,000 files, 25 MB per file and 3,000 build minutes a month. Visits to static files are free and unlimited. [Check the current limits](https://developers.cloudflare.com/workers/platform/limits/) before you move.
