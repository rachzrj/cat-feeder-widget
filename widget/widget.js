// Cat Can Log: a Home Screen widget that logs each can of wet food for your cats.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => { const p = {};
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(when))) p[type] = +value;
  return dayAt(p.year, p.month, p.day); };
const sayDay = (day, locale, options) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// ---- Make it yours -------------------------------------------------------
// The background pictures: your cats before and after eating, cropped for each widget size by
// art/make_backgrounds.py. See art/PROMPTS.md in the repo for how to make them from photos of your cats.
const ART = "https://raw.githubusercontent.com/rachzrj/cat-feeder-widget/main/art/";
// MOST: how many can pictures to draw in a row. The title always says the full number.
const MOST = 3;
// --------------------------------------------------------------------------
// Two blocks: sky blue on top (the picture only), a cream cushion below with every word and control.
const CREAM = "#FDEECF", BLUE = "#2B7895", PINK = "#F99FA9", ROSE = "#6E2236", INK = "#3D2E25", GRAY = "#3D2E25CC", EMPTY = "#E9DCC3", WHITE = "#FFFFFF";
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });

// The picture behind everything. Under it: plain cream, and in medium a blue band for the white title.
const page = (ctx, fed, content) => { const f = ctx.family, name = (f === "extraLarge" ? "xl" : f) + (fed ? "-after" : "-before") + ".jpg";
  return ZStack({ align: "top", fullBleed: true, padding: 0, containerBackground: { light: CREAM, dark: "#2A2019" }, tint: INK, color: INK, design: "rounded", ...FULL },
    Rectangle({ fill: CREAM, ...FULL }),
    f === "medium" ? Rectangle({ fill: BLUE, maxWidth: "infinity", height: 59 }) : null,
    Image(ART + "bg/" + name, { mode: "fill", width: ctx.width, height: ctx.height, id: fed ? "after" : "before", transition: "opacity", label: fed ? "Cats on a cushion, fed and happy" : "Cats asleep on a cushion, waiting for food" }),
    content); };
// One can, one circle: pink with a check when done, pale when still to come.
const circle = (d, done, mark, bump) => ZStack({ width: d, height: d }, Circle({ fill: done ? PINK : EMPTY }),
  done ? (mark ? Text(String(mark), { font: 13, weight: "bold", color: ROSE }) : Icon("check", { font: Math.round(d * 0.6), weight: "bold", color: ROSE, effect: bump ? { value: bump } : undefined })) : null);
// The cans are lifted a little, so that they stand on the baseline of the words beside them.
// One can picture for each can today, MOST at the most (the title says the number). With none: one pale shadow of a can.
const can = (d, full) => Image(ART + (full ? "can.png" : "can-empty.png"), { mode: "fit", width: d, height: d, offset: { y: -4 } });
const cans = (n, d) => HStack({ spacing: 4, height: d, label: n ? count(n, "can") + " today" : "No can yet today" },
  n ? Array.from({ length: Math.min(n, MOST) }, () => can(d, true)) : can(d, false));

const cansOn = (ctx, day) => ctx.state.cans.filter(at => dayOf(at, ctx.timeZone) === day);

widget = {
  layout: 2,
  initialState: { cans: [], sayAt: 0 },
  refreshMinutes: 720,
  timeline(ctx) { const out = midnights(ctx.now); if (ctx.state.sayAt + 61000 > ctx.now) out.unshift({ at: ctx.state.sayAt + 61000, state: {} }); return out; },
  actions: {
    feed(ctx) { ctx.state.cans = [ctx.now, ...ctx.state.cans].slice(0, 60); ctx.state.sayAt = ctx.now; },
    undo(ctx) { ctx.state.cans = ctx.state.cans.slice(1); ctx.state.sayAt = 0; },
  },
  render(ctx) { const s = ctx.state, f = ctx.family, today = dayOf(ctx.now, ctx.timeZone), n = cansOn(ctx, today).length, last = s.cans[0];
    const fresh = n > 0 && last === s.sayAt && ctx.now - s.sayAt < 60000;
    const clock = ms => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
    const gap = last ? today - dayOf(last, ctx.timeZone) : 0;
    const undoKey = d => Button({ action: "undo", hidden: !last }, Icon("arrow-bend-up-left", { label: "Undo last can", font: 17, weight: "bold", color: ROSE, width: d, height: d, clip: "circle", border: { color: PINK, width: 2 } }));
    const feedKey = (h, label, icon) => Button({ action: "feed" }, HStack({ spacing: 6, clip: "capsule", height: h, padding: { horizontal: 8 }, maxWidth: "infinity", background: PINK },
      icon ? Icon("bowl-food", { font: 17, weight: "bold", color: ROSE }) : null,
      Text(label, { font: icon ? 15 : 13, weight: "bold", color: ROSE, lineLimit: 1 })));
    const keys = (h, label, icon) => HStack({ spacing: 8, height: h, maxWidth: "infinity" }, feedKey(h, label, icon), undoKey(h));
    const body = { padding: { horizontal: 16, bottom: 16 }, ...FULL };

    if (f === "small") return page(ctx, n > 0, VStack({ ...body, spacing: 8 },
      Spacer({ minLength: 0 }),
      HStack({ spacing: 4, height: 20 }, n ? Text(String(n), { font: 15, weight: "bold", color: ROSE, contentTransition: "numericText" }) : null, can(20, n > 0), t(n ? clock(last) : "Not fed", 17, "bold", { minScale: 0.8, contentTransition: "numericText", accentable: true, label: n ? "Fed at " + clock(last) + ", " + count(n, "can") + " today" : "Not fed today" })),
      keys(36, "Fed", false)));

    const title = (font, o) => t(n ? count(n, "can") + " today" : "No cans yet", font, "heavy", { contentTransition: "numericText", accentable: true, minScale: 0.8, ...o });
    if (f === "medium") { const right = { padding: { leading: 158, trailing: 4 }, maxWidth: "infinity", frameAlign: "leading" };
      return page(ctx, n > 0, VStack({ ...body, spacing: 0 },
        HStack({ height: 59, ...right }, title(20, { color: WHITE, maxWidth: "infinity", frameAlign: "leading" })),
        HStack({ spacing: 6, height: 24, margin: { top: 12 }, ...right }, cans(n, 22), t(n ? clock(last) : "Not fed", 15, "semibold", { color: GRAY, minScale: 0.85, contentTransition: "numericText" })),
        Spacer({ minLength: 0 }),
        keys(36, n ? "Another can" : "Fed a can", true))); }

    const hero = [title(28, { height: 34 }), HStack({ spacing: 6, height: 24 }, cans(n, 24), t(n ? (fresh ? "Yum! Last fed " : "Last fed ") + clock(last) : last ? "Last fed " + (gap === 1 ? "yesterday" : gap + " days ago") : "Not fed", 15, "semibold", { color: GRAY, contentTransition: "numericText" }))];
    if (f === "large") return page(ctx, n > 0, VStack({ ...body, spacing: 8 }, Spacer({ minLength: 0 }), hero, keys(40, n ? "Another can" : "Fed a can", true)));

    const days = Array.from({ length: 7 }, (_, i) => today - 6 + i), counts = days.map(d => cansOn(ctx, d).length);
    const week = ZStack({ label: "This week: cans on " + count(counts.filter(c => c > 0).length, "day") + " of 7", height: 46, maxWidth: "infinity", padding: { horizontal: 4 } }, HStack({ spacing: 0, maxWidth: "infinity" }, days.map((d, i) => VStack({ spacing: 4, maxWidth: "infinity" },
      circle(22, counts[i] > 0, counts[i] || 1, 0),
      t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "heavy" : "semibold", { color: d === today ? INK : GRAY })))));
    return page(ctx, n > 0, VStack({ ...body, spacing: 8 }, Spacer({ minLength: 0 }), hero, week, keys(40, n ? "Another can" : "Fed a can", true)));
  },
};
