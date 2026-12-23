/* =========================================================
   EDIT HERE — the details that drive the page.
   Wording (in every language) lives in js/i18n.js.
   ========================================================= */
const ORDINATION = {
  firstName: "Felix",
  displayName: "Felix Oyende Matengo",
  portrait: "images/felix-portrait.jpg", // the gold initial shows until it loads, or if it can't; "" for initial only

  // YouTube livestream/recording link for the Diaconate Ordination
  livestream: "https://www.youtube.com/live/lSYJS3yLwuk",

  // RSVP opens this Google Form in a new tab (use the public link, never the /edit one)
  rsvpForm: "https://docs.google.com/forms/d/e/1FAIpQLSdHCJzoiHLxNh2svcJQMOfn0jXbz5-fJGuDUt6pwfPGgqBRWg/viewform",

  // Dates are YYYY-MM-DD; times are 24h "HH:MM" in Rome time (Europe/Rome), or "" while still to be confirmed.
  // booklet (optional) links the Mass booklet PDF for that celebration.
  // place is a key in js/i18n.js ("place.eugene", "place.peace"); titles/descriptions are "cel.<id>.title/desc".
  celebrations: [
    { id: "diaconate", main: true, date: "2026-11-21", time: "10:30", doors: "09:00", durationMins: 150,
      place: "eugene", address: "Viale delle Belle Arti, 10, 00196 Rome",
      maps: "https://maps.google.com/?q=Basilica+di+Sant'Eugenio+Roma",
      booklet: "https://multimedia.opusdei.org/doc/pdf/ordenaciones%20diaconales%202026_web20261111093855098295.pdf" },
    { id: "diaconate-thanks", date: "2026-11-22", time: "12:45",
      place: "peace", address: "Viale Bruno Buozzi 75, Rome",
      maps: "https://maps.google.com/?q=Viale+Bruno+Buozzi+75+Roma" },
    { id: "priesthood", main: true, date: "2027-05-22", time: "10:00", doors: "09:00", durationMins: 150,
      place: "eugene", address: "Viale delle Belle Arti, 10, 00196 Rome",
      maps: "https://maps.google.com/?q=Basilica+di+Sant'Eugenio+Roma" },
    { id: "first-mass", date: "2027-05-23", time: "",
      place: "peace", address: "Viale Bruno Buozzi 75, Rome",
      maps: "https://maps.google.com/?q=Viale+Bruno+Buozzi+75+Roma" }
  ]
};

/* ========================================================= */

(function () {
  "use strict";
  const C = ORDINATION;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const html = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));

  /* ---------- Language ---------- */
  const LOCALES = { en: "en-GB", es: "es-ES", fr: "fr-FR", it: "it-IT" };
  // English page text is whatever index.html says; keep a copy so we can switch back
  const english = {};
  $$("[data-i18n]").forEach(el => { if (!(el.dataset.i18n in english)) english[el.dataset.i18n] = el.innerHTML; });

  const store = {
    get() { try { return localStorage.getItem("lang"); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem("lang", v); } catch (e) {} }
  };
  const fromUrl = new URLSearchParams(location.search).get("lang");
  let lang = [fromUrl, store.get()].find(l => l && LOCALES[l]) || "en";

  const fill = (s, vars = {}) => s
    .replace(/\{first\}/g, html(C.firstName)).replace(/\{name\}/g, html(C.displayName))
    .replace(/\{(\w+)\}/g, (m, k) => k in vars ? vars[k] : m);
  const t = (key, vars) => {
    const s = (I18N[lang] || {})[key] ?? I18N.en[key];
    return s != null ? fill(s, vars) : english[key] ?? key;
  };

  /* ---------- Dates ---------- */
  const ORD = ["", "First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth",
    "Eleventh", "Twelfth", "Thirteenth", "Fourteenth", "Fifteenth", "Sixteenth", "Seventeenth", "Eighteenth",
    "Nineteenth", "Twentieth", "Twenty-First", "Twenty-Second", "Twenty-Third", "Twenty-Fourth", "Twenty-Fifth",
    "Twenty-Sixth", "Twenty-Seventh", "Twenty-Eighth", "Twenty-Ninth", "Thirtieth", "Thirty-First"];
  const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
    "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const under100 = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
  const cap = s => s.charAt(0).toLocaleUpperCase(LOCALES[lang]) + s.slice(1);

  // All event dates and times are anchored to Rome time (Europe/Rome, CET/CEST)
  const ROME_TZ = "Europe/Rome";
  const romePartsFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: ROME_TZ,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23"
  });
  const romeOffsetMs = utcMs => {
    const p = Object.fromEntries(romePartsFmt.formatToParts(new Date(utcMs)).map(x => [x.type, x.value]));
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - utcMs;
  };
  const atRome = (date, time) => {
    const [y, m, d] = date.split("-").map(Number);
    const [hh, mm] = (time || "00:00").split(":").map(Number);
    const naiveUtc = Date.UTC(y, m - 1, d, hh, mm, 0);
    const guess = naiveUtc - romeOffsetMs(naiveUtc);
    return new Date(naiveUtc - romeOffsetMs(guess));
  };
  const romeYmd = d => {
    const p = Object.fromEntries(romePartsFmt.formatToParts(d).map(x => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  };
  const fmt = (d, o) => d.toLocaleDateString(LOCALES[lang], { timeZone: ROME_TZ, ...o });
  // English keeps the formal invitation style; other languages use their own long date
  const longDate = dateStr => {
    const [, , day] = dateStr.split("-").map(Number);
    const d = atRome(dateStr, "12:00");
    return lang === "en"
      ? `${fmt(d, { weekday: "long" })}, the ${ORD[day]} of ${fmt(d, { month: "long" })}`
      : cap(fmt(d, { weekday: "long", day: "numeric", month: "long" }));
  };
  const yearLine = y => lang === "en" ? "Two Thousand" + (y % 1000 ? " " + under100(y % 1000) : "") : String(y);
  const clock = (date, time) => time
    ? atRome(date, time).toLocaleTimeString(LOCALES[lang], {
        timeZone: ROME_TZ, hour: "numeric", minute: "2-digit", hour12: lang === "en"
      }).replace(" ", "\u202f").toUpperCase()
    : "";
  const timeWithTz = (date, time) => time ? `${clock(date, time)} (${t("time.rome")})` : "";

  const ordDeacon = C.celebrations.find(c => c.id === "diaconate");
  const ordPriest = C.celebrations.find(c => c.id === "priesthood");
  const deacon = atRome(ordDeacon.date, ordDeacon.time);
  const priest = atRome(ordPriest.date, ordPriest.time);
  // Something counts as "done" from the day after it in Rome time
  const status = dateStr => romeYmd(new Date()) > dateStr ? "done" : "upcoming";
  const next = status(ordDeacon.date) === "upcoming" ? "deacon" : status(ordPriest.date) === "upcoming" ? "priest" : null;

  $$("[data-milestone]").forEach(el => {
    const key = el.dataset.milestone;
    const dateStr = key === "deacon" ? ordDeacon.date : ordPriest.date;
    el.classList.toggle("is-done", status(dateStr) === "done");
    el.classList.toggle("is-next", key === next);
  });

  /* ---------- Countdown to the next ordination ---------- */
  const cd = { days: $('[data-cd="days"]'), hours: $('[data-cd="hours"]'), minutes: $('[data-cd="minutes"]'), caption: $('[data-cd="caption"]') };
  const isToday = dateStr => romeYmd(new Date()) === dateStr;
  let tickTimer;
  function tick() {
    clearTimeout(tickTimer);
    const target = [deacon, priest].find(d => Date.now() < d.getTime());
    // On an ordination day, or once both are past, a line of thanksgiving replaces the countdown
    const message = isToday(ordDeacon.date) ? t("cd.todayDeacon")
      : isToday(ordPriest.date) ? t("cd.todayPriest")
      : !target ? t("cd.forever") : "";
    if (message) {
      $(".countdown-wrap").hidden = true;
      Object.assign($(".countdown__done"), { hidden: false, textContent: message });
      return;
    }
    cd.caption.textContent = t(target === deacon ? "cd.toDeacon" : "cd.toPriest");
    const mins = Math.floor((target - Date.now()) / 60000);
    cd.days.textContent = Math.floor(mins / 1440);
    cd.hours.textContent = String(Math.floor(mins / 60) % 24).padStart(2, "0");
    cd.minutes.textContent = String(mins % 60).padStart(2, "0");
    tickTimer = setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
  }

  /* ---------- Calendar helpers (Google Calendar + .ics) ---------- */
  const icsUtc = d => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const icsEscape = s => String(s).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const celEventMeta = c => {
    const start = atRome(c.date, c.time);
    const end = new Date(start.getTime() + (c.durationMins || 90) * 60000);
    return {
      start,
      end,
      title: `${t(`cel.${c.id}.title`)} — ${C.displayName}`,
      location: `${t(`place.${c.place}`)}, ${c.address}`,
      details: `${t(`cel.${c.id}.desc`)}${c.doors ? ` (${t("cel.doors", { time: clock(c.date, c.doors) })})` : ""}\nhttps://matengo.vercel.app/`
    };
  };
  const gcalUrl = c => {
    const e = celEventMeta(c);
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: e.title,
      dates: `${icsUtc(e.start)}/${icsUtc(e.end)}`,
      location: e.location,
      details: e.details
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };
  const buildIcs = c => {
    const e = celEventMeta(c);
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Matengo Ordination//Rome 2026-2027//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${c.id}-${c.date}@matengo.vercel.app`,
      `DTSTAMP:${icsUtc(new Date())}`,
      `DTSTART:${icsUtc(e.start)}`,
      `DTEND:${icsUtc(e.end)}`,
      `SUMMARY:${icsEscape(e.title)}`,
      `LOCATION:${icsEscape(e.location)}`,
      `DESCRIPTION:${icsEscape(e.details)}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n") + "\r\n";
  };
  const downloadIcs = c => {
    const blob = new Blob([buildIcs(c)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: `${c.id}-${c.date}.ics` });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  $$("[data-ics]").forEach(btn => {
    btn.addEventListener("click", () => {
      const cel = C.celebrations.find(c => c.id === btn.dataset.ics);
      if (cel && cel.time) downloadIcs(cel);
    });
  });

  /* ---------- Celebrations timeline ---------- */
  const stepsEl = $("[data-celebrations]");
  function renderCelebrations(animate) {
    stepsEl.innerHTML = C.celebrations.map(c => {
      const d = atRome(c.date, c.time || "12:00");
      const time = clock(c.date, c.time);
      const when = time
        ? `<strong>${time}</strong> <span class="step__tz">(${t("time.rome")})</span>${c.doors ? ` · ${t("cel.doors", { time: clock(c.date, c.doors) })}` : ""}`
        : `<em>${t("cel.tbc")}</em>`;
      const done = status(c.date) === "done";
      const state = done ? " is-done" : "";
      const calLink = (!done && c.time)
        ? `\n          <a class="step__link" href="${html(gcalUrl(c))}" target="_blank" rel="noopener noreferrer">${t("cel.addcal")}&nbsp;↗</a>`
        : "";
      return `
        <li class="step${c.main ? " step--main" : ""}${state} reveal">
          <span class="step__mark" aria-hidden="true"></span>
          <p class="step__date"><span>${cap(fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}</span>${done ? ` <span class="step__badge">${t("cel.done")}</span>` : ""}</p>
          <h3 class="step__title">${t(`cel.${c.id}.title`)}</h3>
          <p class="step__time">${when}</p>
          <p class="step__place"><strong>${t(`place.${c.place}`)}</strong><br>${html(c.address)}</p>
          <p class="step__desc">${t(`cel.${c.id}.desc`)}</p>
          <div class="step__links">
            <a class="step__link" href="${html(c.maps)}" target="_blank" rel="noopener noreferrer">${t("cel.directions")}&nbsp;↗</a>${c.booklet ? `
            <a class="step__link" href="${html(c.booklet)}" target="_blank" rel="noopener noreferrer">${t("cel.booklet")}&nbsp;↗</a>` : ""}${calLink}
          </div>
        </li>`;
    }).join("");
    $$(".reveal", stepsEl).forEach(el => animate ? observeReveal(el) : el.classList.add("is-in"));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("is-in"); revealIO.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  function observeReveal(el) {
    // Stagger siblings slightly so groups settle in; keep the hero snappier on first paint
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains("reveal"));
    const inHero = Boolean(el.closest(".hero"));
    const step = inHero ? 40 : 70;
    const maxIdx = inHero ? 4 : 5;
    el.style.transitionDelay = `${Math.min(sibs.indexOf(el), maxIdx) * step}ms`;
    revealIO.observe(el);
  }

  /* ---------- Portrait: fades in over the initial once loaded ---------- */
  let photo = null;
  if (C.portrait) {
    const frameEl = $("[data-portrait]");
    photo = Object.assign(new Image(), { className: "letter__img", decoding: "async" });
    photo.addEventListener("load", () => frameEl.classList.add("has-photo"));
    // Slow or failed download: remove it and the gold initial stays
    photo.addEventListener("error", () => { photo.remove(); photo = null; });
    photo.src = C.portrait;
    frameEl.appendChild(photo);
  }

  /* ---------- Featured YouTube video thumbnail ---------- */
  const ytId = url => {
    const m = String(url || "").match(/(?:youtu\.be\/|youtube\.com\/(?:live\/|embed\/|watch\?v=|shorts\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : "";
  };
  const mediaThumb = $("[data-media-thumb]");
  if (mediaThumb) {
    const id = ytId(C.livestream);
    if (id) {
      const hq = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
      mediaThumb.addEventListener("load", () => {
        if (mediaThumb.naturalWidth <= 120 && mediaThumb.src !== hq) mediaThumb.src = hq;
      });
      mediaThumb.addEventListener("error", () => {
        if (mediaThumb.src !== hq) mediaThumb.src = hq;
        else mediaThumb.hidden = true;
      });
      mediaThumb.src = `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
    } else {
      mediaThumb.hidden = true;
    }
  }

  /* ---------- Copy-to-clipboard buttons ---------- */
  const copyStatus = $("#copy-status");
  const copyTimers = new WeakMap();
  function fallbackCopy(text) {
    return new Promise((resolve, reject) => {
      const ta = Object.assign(document.createElement("textarea"), { value: text });
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:-999px;left:-999px;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      try {
        if (document.execCommand("copy")) resolve();
        else reject(new Error("Copy failed"));
      } catch (err) {
        reject(err);
      } finally {
        ta.remove();
      }
    });
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    return fallbackCopy(text);
  }
  $$("[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.copy;
      const label = $("[data-copy-text]", btn);
      copyText(value).then(() => {
        clearTimeout(copyTimers.get(btn));
        btn.dataset.copied = "true";
        if (label) label.textContent = t("sup.copied");
        if (copyStatus) copyStatus.textContent = `${t("sup.copied")}: ${value}`;
        copyTimers.set(btn, setTimeout(() => {
          delete btn.dataset.copied;
          if (label) label.textContent = t("sup.copy");
        }, 2000));
      }).catch(() => {
        if (copyStatus) copyStatus.textContent = value;
      });
    });
  });

  /* ---------- Paint all text in the current language ---------- */
  function render(first) {
    document.documentElement.lang = lang;
    document.title = t("title");

    $$("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      el.innerHTML = lang === "en" ? english[key] : t(key);
    });

    const meta = c => [timeWithTz(c.date, c.time), t(`place.${c.place}`)].filter(Boolean).join(" · ");
    const data = {
      ...C,
      initial: C.firstName.charAt(0),
      deaconLong: longDate(ordDeacon.date), deaconYear: yearLine(Number(ordDeacon.date.slice(0, 4))), deaconMeta: meta(ordDeacon),
      priestLong: longDate(ordPriest.date), priestYear: yearLine(Number(ordPriest.date.slice(0, 4))), priestMeta: meta(ordPriest),
      nextDate: cap(fmt(atRome(ordPriest.date, "12:00"), { weekday: "long", day: "numeric", month: "long", year: "numeric" })),
      nextTime: `${timeWithTz(ordPriest.date, ordPriest.time)} · ${t("cel.doors", { time: clock(ordPriest.date, ordPriest.doors) })}`
    };
    $$("[data-bind]").forEach(el => {
      const v = data[el.dataset.bind];
      if (typeof v === "string" && v) el.textContent = v;
    });
    if (photo) photo.alt = t("portrait");

    const asideEl = $("[data-cel-aside]");
    if (asideEl) asideEl.hidden = !next;
    $$("[data-gcal]").forEach(a => {
      const cel = C.celebrations.find(c => c.id === a.dataset.gcal);
      if (cel && cel.time) a.href = gcalUrl(cel);
    });
    if (toggle) toggle.setAttribute("aria-label", t("nav.menu"));

    // Google translates its own buttons (Submit, Required…) with hl; the questions stay as written
    $$("[data-rsvp]").forEach(a => { a.href = `${C.rsvpForm}?hl=${lang}`; });

    $$("[data-media-link]").forEach(a => {
      if (C.livestream) a.href = C.livestream;
    });
    if (mediaThumb) mediaThumb.alt = t("media.diaconate.t");

    $$("[data-copy]").forEach(btn => {
      clearTimeout(copyTimers.get(btn));
      delete btn.dataset.copied;
      const label = $("[data-copy-text]", btn);
      if (label) label.textContent = t("sup.copy");
    });

    tick();
    renderCelebrations(first);
    syncLangPicker();
  }

  /* ---------- Language picker ---------- */
  const picker = $("[data-lang]");
  const pickerBtn = $(".lang__btn", picker);
  const panel = $(".lang__panel", picker);
  const options = $$('[role="option"]', picker);

  function syncLangPicker() {
    const current = options.find(o => o.dataset.value === lang);
    $("[data-lang-flag]", picker).className = `flag flag--${lang}`;
    $("[data-lang-name]", picker).textContent = current.textContent;
    options.forEach(o => o.setAttribute("aria-selected", String(o === current)));
  }
  function openPicker() {
    panel.hidden = false;
    picker.classList.add("is-open");
    pickerBtn.setAttribute("aria-expanded", "true");
    (options.find(o => o.dataset.value === lang) || options[0]).focus();
  }
  function closePicker(returnFocus) {
    if (panel.hidden) return;
    panel.hidden = true;
    picker.classList.remove("is-open");
    pickerBtn.setAttribute("aria-expanded", "false");
    if (returnFocus) pickerBtn.focus();
  }
  function setLang(value) {
    closePicker(true);
    if (value === lang) return;
    lang = value;
    store.set(lang);
    // Keep the choice in the address so a shared link opens in the same language
    const url = new URL(location.href);
    if (lang === "en") url.searchParams.delete("lang"); else url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    render(false);
  }

  pickerBtn.addEventListener("click", () => panel.hidden ? openPicker() : closePicker(false));
  pickerBtn.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openPicker(); }
  });
  options.forEach(o => o.addEventListener("click", () => setLang(o.dataset.value)));
  panel.addEventListener("keydown", e => {
    const i = options.indexOf(document.activeElement);
    const move = n => options[(i + n + options.length) % options.length].focus();
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Home") { e.preventDefault(); options[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); options[options.length - 1].focus(); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (i >= 0) setLang(options[i].dataset.value); }
    else if (e.key === "Escape") { e.preventDefault(); closePicker(true); }
    else if (e.key === "Tab") closePicker(false);
  });
  document.addEventListener("click", e => { if (!picker.contains(e.target)) closePicker(false); });

  /* ---------- Navigation ---------- */
  const header = $(".site-header");
  const toggle = $(".nav__toggle");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const closeNav = () => { header.classList.remove("nav-open"); toggle.setAttribute("aria-expanded", "false"); };
  toggle.addEventListener("click", () => {
    const open = header.classList.toggle("nav-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$(".nav__links a").forEach(a => a.addEventListener("click", closeNav));
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeNav(); });

  // Highlight the section in view (clear highlight when back at #home)
  const navLinks = $$('.nav__links a[href^="#"]:not([data-rsvp])');
  const sections = new Map(navLinks.map(a => [a.getAttribute("href").slice(1), a]));
  const spyIO = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    navLinks.forEach(a => a.classList.remove("is-active"));
    sections.get(en.target.id)?.classList.add("is-active");
  }), { rootMargin: "-45% 0px -50% 0px" });
  const homeEl = document.getElementById("home");
  if (homeEl) spyIO.observe(homeEl);
  sections.forEach((_, id) => { const s = document.getElementById(id); if (s) spyIO.observe(s); });

  /* ---------- Go ---------- */
  render(true);
  $$(".reveal").forEach(el => { if (!stepsEl.contains(el)) observeReveal(el); });
})();
