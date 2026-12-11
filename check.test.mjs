import { test } from "node:test";
import assert from "node:assert/strict";
import { problems } from "./check.mjs";
import { render } from "./build.mjs";

const b = {
  slug: "x", name: "X Lanes", kind: "bowling", tagline: "Bowl", intro: "Fun.",
  phone: "801-225-0000", sources: [{ url: "https://x", checked: "2026-12-10" }],
  prices: [{ group: "Games", items: [{ name: "Game", price: "$5" }] }],
  hours: [{ days: "Mon–Thu", time: "11am–11pm" }],
};

test("rendered demo passes", () => assert.deepEqual(problems(render(b), b.phone), []));

test("catches the things that must never ship", () => {
  const bad = render(b)
    .replace('<meta name="robots" content="noindex, nofollow">', "")
    .replace("</footer>", 'Owner cell 801-555-1212 <a href="tel:8015551212">x</a><form action="x"></form><img src="/x.png"></footer>');
  const p = problems(bad, b.phone).join("\n");
  for (const want of ["noindex", "tel: 8015551212", "phone number 801-555-1212", "form has an action", "root-absolute"]) {
    assert.match(p, new RegExp(want));
  }
});
