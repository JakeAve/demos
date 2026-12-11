// Renders <slug>/index.html from <slug>/business.json for every demo folder.
// Usage: node build.mjs [slug]
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const digits = (s = "") => String(s).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
const telHref = (p) => `tel:+1${digits(p)}`;

// Per-kind defaults: section order, display font, labels.
export const KINDS = {
  bowling: { order: ["prices", "visit", "services", "form", "faq"], font: "Bungee", label: "Bowling", cta: "Book a lane" },
  trampoline: { order: ["prices", "visit", "services", "form", "faq"], font: "Lilita One", label: "Trampoline park", cta: "Book a party" },
  gym: { order: ["services", "prices", "visit", "form", "faq"], font: "Oswald", label: "Fitness studio", cta: "Try a class" },
  hvac: { order: ["services", "form", "areas", "faq", "visit"], font: "Archivo Black", label: "Heating & cooling", cta: "Get an estimate" },
  roofing: { order: ["services", "form", "areas", "faq", "visit"], font: "Archivo Black", label: "Roofing", cta: "Free inspection" },
};

const field = (f) => {
  const id = `f-${f.name}`;
  const label = `<label for="${id}">${esc(f.label)}</label>`;
  if (f.type === "select") {
    const opts = (f.options || []).map((o) => `<option>${esc(o)}</option>`).join("");
    return `<div class="field">${label}<select id="${id}" name="${esc(f.name)}"><option value="">Choose…</option>${opts}</select></div>`;
  }
  if (f.type === "textarea") return `<div class="field">${label}<textarea id="${id}" name="${esc(f.name)}" rows="3"></textarea></div>`;
  const min = f.type === "number" ? ' min="1" inputmode="numeric"' : "";
  return `<div class="field">${label}<input id="${id}" name="${esc(f.name)}" type="${esc(f.type || "text")}"${min}></div>`;
};

const sections = {
  prices: (b) =>
    b.prices?.length &&
    `<section class="band" id="prices" aria-labelledby="prices-h"><div class="wrap">
  <p class="eyebrow">Prices</p><h2 id="prices-h">What it costs</h2>
  <div class="price-grid">${b.prices.map((g) => `
    <article class="card"><h3>${esc(g.group)}</h3><dl class="price-list">${g.items.map((i) => `
      <div><dt>${esc(i.name)}${i.note ? `<small>${esc(i.note)}</small>` : ""}</dt><dd>${esc(i.price)}</dd></div>`).join("")}
    </dl></article>`).join("")}
  </div>
  ${b.pricesNote ? `<p class="fine">${esc(b.pricesNote)}</p>` : ""}
</div></section>`,

  visit: (b) => {
    const a = b.address;
    const addr = a && [a.street, a.city, [a.state, a.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    if (!b.hours?.length && !addr) return "";
    const q = encodeURIComponent(addr ? `${b.name}, ${addr}` : b.name);
    return `<section class="band alt" id="visit" aria-labelledby="visit-h"><div class="wrap split">
  <div>
    <p class="eyebrow">Visit</p><h2 id="visit-h">Hours &amp; location</h2>
    ${b.hours?.length ? `<table class="hours"><tbody>${b.hours.map((h) => `<tr><th scope="row">${esc(h.days)}</th><td>${esc(h.time)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${b.hoursNote ? `<p class="fine">${esc(b.hoursNote)}</p>` : ""}
    ${addr ? `<p class="addr">${esc(addr)}<br><a href="https://www.google.com/maps/search/?api=1&amp;query=${q}" target="_blank" rel="noopener">Get directions ↗</a></p>` : ""}
  </div>
  ${addr ? `<div class="map"><iframe src="https://www.google.com/maps?q=${q}&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map to ${esc(b.name)}"></iframe></div>` : ""}
</div></section>`;
  },

  services: (b) =>
    b.services?.length &&
    `<section class="band" id="services" aria-labelledby="services-h"><div class="wrap">
  <p class="eyebrow">${b.kind === "hvac" || b.kind === "roofing" ? "Services" : "What's here"}</p>
  <h2 id="services-h">${esc(b.servicesHeading || (b.kind === "hvac" || b.kind === "roofing" ? "What we do" : "Plan your visit"))}</h2>
  <div class="card-grid">${b.services.map((s) => `
    <article class="card"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></article>`).join("")}
  </div>
</div></section>`,

  areas: (b) =>
    b.areas?.length &&
    `<section class="band alt" id="areas" aria-labelledby="areas-h"><div class="wrap">
  <p class="eyebrow">Service area</p><h2 id="areas-h">Where we work</h2>
  <ul class="chips">${b.areas.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
</div></section>`,

  form: (b) => {
    const f = b.form || {};
    return `<section class="band form-band" id="book" aria-labelledby="book-h"><div class="wrap narrow">
  <p class="eyebrow">${esc(KINDS[b.kind].cta)}</p><h2 id="book-h">${esc(f.heading || KINDS[b.kind].cta)}</h2>
  <form class="lead-form" novalidate data-business="${esc(b.name)}">
    <div class="field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required></div>
    <div class="row2">
      <div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
      <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email"></div>
    </div>
    ${(f.fields || []).map(field).join("\n    ")}
    <div class="field"><label for="f-message">Anything else?</label><textarea id="f-message" name="message" rows="3"></textarea></div>
    <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="form-error" role="alert" hidden></p>
    <button class="btn btn-primary" type="submit">${esc(f.button || "Send request")}</button>
    <p class="fine">A phone number or an email is enough. We just need one way to reach you.</p>
  </form>
  <div class="form-done" role="status" hidden>
    <h3>Request received (demo)</h3>
    <p>This is a concept demo, so nothing was sent. On the live site, this request goes straight to ${esc(b.name)}'s inbox, with a text alert to the front desk.</p>
  </div>
</div></section>`;
  },

  faq: (b) =>
    b.faq?.length &&
    `<section class="band" id="faq" aria-labelledby="faq-h"><div class="wrap narrow">
  <p class="eyebrow">Questions</p><h2 id="faq-h">Good to know</h2>
  ${b.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("\n  ")}
</div></section>`,
};

export function render(b) {
  const k = KINDS[b.kind];
  if (!k) throw new Error(`${b.slug}: unknown kind "${b.kind}"`);
  const t = b.theme || {};
  const font = t.font || k.font;
  const city = b.address?.city || b.areas?.[0] || "Utah County";
  const phone = b.phone && `<a class="btn btn-ghost" href="${telHref(b.phone)}">Call ${esc(b.phone)}</a>`;
  const rating = b.rating?.value &&
    `<a class="rating" href="${esc(b.rating.url)}" target="_blank" rel="noopener"><span class="stars" aria-hidden="true">★</span> <strong>${esc(b.rating.value)}</strong> on ${esc(b.rating.source || "Google")}${b.rating.count ? ` · ${esc(b.rating.count)} reviews` : ""}</a>`;
  const vars = { accent: t.accent, "accent-ink": t.accentInk, bg: t.ground, text: t.ink };
  const rootVars = Object.entries(vars).filter(([, v]) => v).map(([n, v]) => `--color-${n}: ${v};`).join(" ");
  const order = b.order || k.order;
  const hero = b.heroImage
    ? `<img class="hero-img" src="${esc(b.heroImage.src)}" alt="${esc(b.heroImage.alt)}" width="1600" height="1000">`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(b.name)} · ${esc(k.label)} in ${esc(city)} (concept demo)</title>
<meta name="description" content="${esc(b.intro)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}&amp;family=Inter:wght@400;600;700&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/tokens.css">
<link rel="stylesheet" href="../assets/site.css">
<style>:root { --font-display: "${font}", var(--font-sans); ${rootVars} }</style>
</head>
<body class="kind-${b.kind}">
<a class="skip" href="#main">Skip to content</a>
<p class="demo-strip">Concept demo, not the official ${esc(b.name)} website.${b.officialSite ? ` <a href="${esc(b.officialSite)}" rel="noopener">Official site ↗</a>` : ""}</p>
<header class="site-header"><div class="wrap bar">
  <a class="wordmark" href="./">${esc(b.name)}</a>
  ${b.phone ? `<a class="header-call" href="${telHref(b.phone)}">${esc(b.phone)}</a>` : `<a class="header-call" href="#book">${esc(k.cta)}</a>`}
</div></header>
<main id="main">
<section class="hero"><div class="wrap">
  <p class="eyebrow">${esc(k.label)} · ${esc(city)}</p>
  <h1>${esc(b.tagline)}</h1>
  <p class="lead">${esc(b.intro)}</p>
  <div class="cta-row"><a class="btn btn-primary" href="#book">${esc(k.cta)}</a>${phone || ""}</div>
  ${rating || ""}
</div>${hero}</section>
${order.map((s) => sections[s]?.(b) || "").filter(Boolean).join("\n")}
</main>
<footer class="site-footer"><div class="wrap">
  <p class="wordmark">${esc(b.name)}</p>
  ${b.address ? `<p>${esc([b.address.street, b.address.city, [b.address.state, b.address.zip].filter(Boolean).join(" ")].filter(Boolean).join(", "))}</p>` : ""}
  ${b.phone ? `<p><a href="${telHref(b.phone)}">${esc(b.phone)}</a></p>` : ""}
  <p class="fine">Concept demo prepared by Jake Avery. Details were gathered from public listings${b.sources?.[0]?.checked ? ` on ${esc(b.sources[0].checked)}` : ""} and may have changed. Confirm with ${esc(b.name)} before visiting.</p>
</div></footer>
<nav class="call-bar" aria-label="Quick actions">
  ${b.phone ? `<a href="${telHref(b.phone)}">Call</a>` : ""}<a href="#book">${esc(k.cta)}</a>
</nav>
<script src="../assets/site.js" defer></script>
</body>
</html>
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const only = process.argv[2];
  const slugs = readdirSync(".", { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(`${d.name}/business.json`))
    .map((d) => d.name)
    .filter((s) => !only || s === only);
  for (const slug of slugs) {
    const b = JSON.parse(readFileSync(`${slug}/business.json`, "utf8"));
    if (b.slug !== slug) throw new Error(`${slug}/business.json has slug "${b.slug}"`);
    writeFileSync(`${slug}/index.html`, render(b));
    console.log(`built ${slug}/index.html`);
  }
}
