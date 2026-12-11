---
name: new-demo
description: Use when Jake wants a website concept demo for a business ("make a demo for X", "demo these 5 gyms"). Researches the business read-only, writes <slug>/business.json, builds and checks the page. One subagent per business when doing several.
---

# New demo

Each demo is one folder, `<slug>/business.json`, rendered by `build.mjs` into
`<slug>/index.html`, served at `https://jakeave.github.io/demos/<slug>/`.

## Rules (the check script enforces the first three)

- Every page carries `<meta name="robots" content="noindex, nofollow">` (the template adds it).
- The only phone number on a page is the business's **published main line**. Never an
  owner's or employee's personal/cell number. If the only number says "call or text" or
  looks personal, leave `phone` out; the page falls back to form-first.
- Forms never post anywhere. The demo form shows a "nothing was sent" confirmation.
- **Never contact the business:** no form, booking widget, waiver, chat, email or call while researching.
- Facts (hours, prices, address, rating) come from the business's own site or its
  Google/Facebook listing, each recorded in `sources`. Never invent them. Unclear or contradictory → `<slug>/notes.local.json` (gitignored), never business.json.
- Don't copy review text, logos, photos or paragraphs of their copy. Write your own.
- This repo is public: no pitch prices, prospect notes or critique of their current site in any file or commit message.

## Steps

1. Research and write `<slug>/business.json` in the shape below.
2. `npm run build -- <slug>` (or `node build.mjs <slug>`), then `npm run check` and `npm test`.
3. Look at it at 375px (`npm run dev`, open `http://127.0.0.1:8080/<slug>/`): no sideways scroll, accent text readable.
4. Branch, commit, PR (or as Jake directs). The Pages workflow re-runs build + check.

Kinds: `bowling`, `trampoline`, `gym`, `hvac`, `roofing` (section order, display font and CTA per kind
live in `KINDS` in `build.mjs`; add a kind there for a new vertical). Optional per-demo overrides:
`order` (section list), `theme.font`, `servicesHeading`, `pricesNote`, `hoursNote`,
`heroImage: {src, alt}` (a local stock image, see the stock-images skill).

## business.json shape

Omit any key you cannot source.

    {
      "slug": "kebab-case-business-name",
      "name": "Business Name as it appears on its own signage/site",
      "kind": "bowling | trampoline | gym | hvac | roofing",
      "tagline": "Short headline, your own words, <= 60 chars",
      "intro": "1-2 sentence lead, your own words",
      "officialSite": "https://... (their current site, if any)",
      "phone": "801-555-1234  (the PUBLISHED MAIN BUSINESS LINE only, as shown on their site/Google listing. NEVER an owner's or employee's personal/cell number. If only a personal-looking number exists, omit.)",
      "email": "only if published on their own site as a business address",
      "address": { "street": "", "city": "", "state": "UT", "zip": "" },
      "hours": [ { "days": "Mon–Thu", "time": "10am–11pm" } ],
      "prices": [ { "group": "Bowling", "items": [ { "name": "Per game", "price": "$5.50", "note": "per person" } ] } ],
      "services": [ { "title": "Short", "text": "One sentence, your own words" } ],
      "form": {
        "heading": "Book a party | Request a free estimate | Start a free trial ...",
        "button": "Send request",
        "fields": [ { "name": "date", "label": "Preferred date", "type": "date" },
                    { "name": "guests", "label": "How many guests?", "type": "number" },
                    { "name": "package", "label": "Package", "type": "select", "options": ["A","B"] } ]
      },
      "faq": [ { "q": "", "a": "your own words, only facts you sourced" } ],
      "rating": { "value": 4.6, "count": 812, "source": "Google", "url": "https://www.google.com/maps/search/?api=1&query=..." },
      "areas": ["Orem", "Provo"],
      "theme": { "accent": "#hex", "accentInk": "#hex readable on accent", "ground": "#hex page bg", "ink": "#hex text" },
      "sources": [ { "url": "https://...", "checked": "2026-12-10", "what": "hours, prices" } ]
