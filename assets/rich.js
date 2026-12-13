// Filterable class schedule (templates/rich.mjs). Without JS the chips stay hidden and every class shows.
for (const root of document.querySelectorAll("[data-rich-schedule]")) {
  const rows = [...root.querySelectorAll(".r-row")];
  const pick = { ages: "all", levels: "all" };
  const count = root.querySelector(".r-count");
  const empty = root.querySelector(".r-empty");
  const apply = () => {
    let n = 0;
    for (const r of rows) {
      const ok = Object.keys(pick).every((k) => pick[k] === "all" || r.dataset[k].split(" ").includes(pick[k]));
      r.hidden = !ok;
      n += ok;
    }
    empty.hidden = n > 0;
    count.textContent = `${n} of ${rows.length} classes shown`;
  };
  for (const set of root.querySelectorAll(".r-chips")) {
    set.hidden = false;
    set.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      pick[set.dataset.filter] = b.dataset.v;
      for (const o of set.querySelectorAll("button")) o.setAttribute("aria-pressed", String(o === b));
      apply();
    });
  }
  count.hidden = false;
  apply();
}
