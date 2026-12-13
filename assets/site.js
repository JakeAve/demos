// Demo lead form: same rules as the Honolulu form (name + phone-or-email,
// honeypot), but nothing is sent anywhere. Also highlights today's hours row.
for (const form of document.querySelectorAll(".lead-form")) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (k) => (form.elements[k]?.value || "").trim();
    const err = form.querySelector(".form-error");
    const done = form.parentElement.querySelector(".form-done");
    let msg = "";
    if (!v("name")) msg = "Please tell us your name.";
    else if (v("phone").replace(/\D/g, "").length < 10 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email")))
      msg = "Please leave a phone number or an email so we can reach you.";
    if (msg) {
      err.textContent = msg;
      err.hidden = false;
      return;
    }
    form.hidden = true;
    done.hidden = false;
    done.setAttribute("tabindex", "-1");
    done.focus();
  });
}

// Mark the hours row whose label names today (e.g. "Fri", "Mon–Thu", "Daily").
const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const today = new Date().getDay();
for (const row of document.querySelectorAll(".hours tr")) {
  const label = row.querySelector("th").textContent.toLowerCase();
  const found = DAYS.map((d, i) => (label.includes(d) ? i : -1)).filter((i) => i >= 0);
  const range = /[–-]/.test(label) && found.length === 2;
  const hit =
    label.includes("daily") ||
    label.includes("every day") ||
    (range
      ? found[0] <= found[1]
        ? today >= found[0] && today <= found[1]
        : today >= found[0] || today <= found[1]
      : found.includes(today));
  if (hit) {
    row.classList.add("today");
    row.querySelector("th").append(" (today)");
    break;
  }
}
