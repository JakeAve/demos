// Mock jump-ticket picker and party estimate. Pure arithmetic in the page: no network, nothing stored.
const root = document.getElementById("jump");
if (root) {
  const d = JSON.parse(document.getElementById("jump-data").textContent);
  const $ = (form, k) => form.querySelector(`[data-t="${k}"]`);
  const $$ = (form, k) => form.querySelector(`[data-row="${k}"]`);
  const money = (n) => "$" + (Number.isInteger(n) ? n : n.toFixed(2));
  const num = (v, lo) => Math.max(lo, Math.floor(Number(v) || 0));
  const dayOf = (iso) => (iso ? new Date(iso + "T12:00:00").getDay() : null);
  for (const b of root.querySelectorAll(".jump-btn[hidden]")) b.hidden = false;

  const tf = root.querySelector("#jump-tickets");
  const hint = root.querySelector("#jp-hours");
  const dayHours = () => d.hours[dayOf(tf.date.value)];

  const tickets = () => {
    const day = dayOf(tf.date.value);
    const weekend = day === 5 || day === 6;
    const dur = d.tickets.durations.find((x) => x.id === tf.dur.value);
    const n = num(tf.n.value, 1);
    const price = weekend ? dur.weekend : dur.weekday;
    const base = n * price;
    const tier = d.group.find((g) => n >= g.min && n <= g.max);
    const off = tier ? Math.round(base * tier.off) / 100 : 0;
    const socks = tf.socks.checked ? n * d.socks : 0;
    return { base, off, tier, socks, total: base - off + socks, n, price, weekend, dur };
  };

  const paint = () => {
    const t = tickets();
    $(tf, "tickets").textContent = `${t.n} × ${money(t.price)} = ${money(t.base)}`;
    $$(tf, "group").hidden = !t.tier;
    if (t.tier) {
      $(tf, "grouplabel").textContent = `Group rate (${t.tier.off}% off)`;
      $(tf, "group").textContent = "−" + money(t.off);
    }
    $$(tf, "socks").hidden = !t.socks;
    $(tf, "socks").textContent = money(t.socks);
    $(tf, "total").textContent = money(t.total);
    const h = dayHours();
    if (tf.date.value) {
      hint.textContent = h ? `Open ${h[0]} to ${h[1]} that day.` : "Closed that day. Pick another date.";
      if (h) {
        tf.time.min = h[0];
        tf.time.max = h[1];
      }
    }
  };

  tf.addEventListener("input", paint);
  tf.addEventListener("submit", (e) => {
    e.preventDefault();
    const done = tf.querySelector(".jump-done");
    const h = dayHours();
    let msg = "";
    if (!tf.date.value || !tf.time.value) msg = "Pick a date and an arrival time first.";
    else if (!h) msg = "Closed that day. Pick another date.";
    else if (tf.time.value < h[0] || tf.time.value > h[1]) msg = `Pick a time between ${h[0]} and ${h[1]}.`;
    const t = tickets();
    done.hidden = false;
    done.textContent =
      msg ||
      `Demo only, nothing was sent. On the real site this would be ${t.n} ticket${t.n > 1 ? "s" : ""} (${t.dur.label}) for ${tf.date.value} at ${tf.time.value}, about ${money(t.total)} before tax.`;
  });

  const pf = root.querySelector("#jump-party");
  const party = () => {
    const p = d.parties.items[pf.pkg.value];
    const g = num(pf.guests.value, 1);
    const total =
      p.price +
      Math.max(0, g - 10) * p.extra +
      (pf.pizza.checked ? d.parties.pizza : 0) +
      (pf.soda.checked ? d.parties.soda : 0);
    return { p, g, total };
  };
  const paintParty = () => ($(pf, "ptotal").textContent = money(party().total));
  pf.addEventListener("input", paintParty);
  pf.addEventListener("submit", (e) => {
    e.preventDefault();
    const { p, g, total } = party();
    const done = pf.querySelector(".jump-done");
    done.hidden = false;
    done.textContent = `Demo only, nothing was sent. On the real site this would request "${p.name}" for ${g} jumpers, about ${money(total)} before tax.`;
  });
  paint();
  paintParty();
}
