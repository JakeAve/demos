// Fails if any published page breaks the demo rules:
// noindex on every page, the only tel: is the business's published main line,
// no phone-looking text other than that line, no form posts, no root-absolute URLs.
import { existsSync, readdirSync, readFileSync } from "node:fs";

const digits = (s = "") => String(s).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");

export function problems(html, phone) {
  const out = [];
  const allowed = phone ? digits(phone) : null;
  if (!/<meta name="robots" content="noindex, nofollow">/.test(html)) out.push("missing noindex meta");
  for (const [, t] of html.matchAll(/href="tel:([^"]*)"/g)) {
    if (digits(t) !== allowed) out.push(`tel: ${t} is not the business main line`);
  }
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");
  for (const [m] of text.matchAll(/\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g)) {
    if (digits(m) !== allowed) out.push(`phone number ${m} in page text`);
  }
  if (/<form[^>]*\baction=/i.test(html)) out.push("form has an action (demo forms must not post)");
  for (const [, u] of html.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)) out.push(`root-absolute URL ${u}`);
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const pages = ["index.html", "404.html"].filter(existsSync).map((f) => [f, null]);
  for (const d of readdirSync(".", { withFileTypes: true })) {
    if (!d.isDirectory() || !existsSync(`${d.name}/business.json`)) continue;
    const b = JSON.parse(readFileSync(`${d.name}/business.json`, "utf8"));
    if (!b.sources?.length) console.error(`${d.name}: business.json has no sources`), process.exitCode = 1;
    if (b.unverified) console.error(`${d.name}: move "unverified" to notes.local.json (repo is public)`), process.exitCode = 1;
    pages.push([`${d.name}/index.html`, b.phone]);
  }
  for (const [file, phone] of pages) {
    if (!existsSync(file)) { console.error(`${file}: missing (run npm run build)`); process.exitCode = 1; continue; }
    for (const p of problems(readFileSync(file, "utf8"), phone)) { console.error(`${file}: ${p}`); process.exitCode = 1; }
  }
  if (!process.exitCode) console.log(`ok: ${pages.length} pages`);
}
