// Demo-only booking estimator and party picker (see bowl.mjs). Nothing is sent: no fetch, no form action.
const root = document.querySelector(".rich");
if (root) {
  root.querySelector(".rich-nojs").hidden = true;
  root.querySelector(".rich-tools").hidden = false;
  const money = (n) => "$" + n.toFixed(2);
  const dateOf = (v) => (v ? new Date(...v.split("-").map((x, i) => (i === 1 ? x - 1 : +x))) : null);
  const iso = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const pretty = (d) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const hour = (h) => `${h % 12 || 12}${h < 12 ? "am" : "pm"}`;
  for (const d of root.querySelectorAll('input[type="date"]')) d.min = iso(new Date());

  const finish = (form, error, summary) => {
    const err = form.querySelector(".rich-error");
    err.hidden = !error;
    err.textContent = error || "";
    if (error) return;
    const done = form.nextElementSibling;
    done.querySelector("[data-summary]").textContent = summary;
    form.hidden = true;
    done.hidden = false;
    done.focus();
  };
  for (const btn of root.querySelectorAll("[data-reset]"))
    btn.addEventListener("click", () => {
      const done = btn.closest(".rich-done");
      done.hidden = true;
      done.previousElementSibling.hidden = false;
      done.previousElementSibling.querySelector("input,select").focus();
    });

  // Lane estimator: posted per-game rate for that day and hour, plus shoe rental.
  const book = root.querySelector('[data-rich="book"]');
  const rates = JSON.parse(book.dataset.rates);
  const quote = () => {
    const f = book.elements;
    const date = dateOf(f.date.value);
    if (!date) return { msg: "Pick a date to see an estimate." };
    const rate = rates.find((r) => r.d.includes(date.getDay()) && +f.time.value >= r.f && +f.time.value < r.t);
    if (!rate) return { msg: "Closed Sundays, per the posted hours. Pick another day.", bad: true };
    const bowlers = Math.max(1, +f.guests.value || 1);
    const games = +f.games.value;
    const pairs = Math.max(0, +f.shoes.value || 0);
    const shoe = rate.s ?? +book.dataset.shoe;
    const total = rate.p * bowlers * games + shoe * pairs;
    return {
      date,
      bowlers,
      total,
      msg: `${money(rate.p)} per game${rate.s ? " ($2.95 Night)" : ""}: ${bowlers} × ${games} = ${money(rate.p * bowlers * games)}, plus ${pairs} shoes × ${money(shoe)} = ${money(shoe * pairs)}. Estimated total ${money(total)}.`,
    };
  };
  const show = () => (book.querySelector("[data-est]").textContent = quote().msg);
  book.addEventListener("input", show);
  book.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = quote();
    const f = book.elements;
    const err = !q.date
      ? "Please pick a date."
      : q.bad
        ? q.msg
        : q.bowlers < +f.lanes.value
          ? "Each lane needs at least one bowler."
          : "";
    finish(
      book,
      err,
      err
        ? ""
        : `${f.lanes.value} lane(s) on ${pretty(q.date)} from ${hour(+f.time.value)} for ${q.bowlers} bowlers. ${q.msg}`,
    );
  });
  show();

  const party = root.querySelector('[data-rich="party"]');
  party.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = party.elements;
    const date = dateOf(f.date.value);
    const err = !date
      ? "Please pick a party date."
      : date.getDay() === 0
        ? "Closed Sundays. Pick another day."
        : !f.name.value.trim()
          ? "Please add your name."
          : "";
    finish(
      party,
      err,
      err
        ? ""
        : `${f.pkg.value} for ${+f.guests.value || 2} guests on ${pretty(date)}, requested by ${f.name.value.trim()}.`,
    );
  });
}
