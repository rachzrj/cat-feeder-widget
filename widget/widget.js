// Cat Can Log: a Home Screen widget that logs each can of wet food for two cats.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

// ---- Make it yours -------------------------------------------------------
// GOAL: how many cans a day your cats get. One check circle for each.
const GOAL = 2;
// Palette: cobalt blue ground, white ink. Flat shapes, big round eyes.
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GROUND = P("#2450B8", "#101C40"), INK = P("#FFFFFF", "#F3F6FF"), ACCENT = INK;
const { t, second, main, box, root: base } = system({ ground: GROUND, well: P("#1B43A3", "#1A2B5C"), ink: INK, gray: P("#FFFFFFD0", "#F3F6FFC4"), accent: ACCENT, muted: P("#FFFFFFB8", "#F3F6FFA0") });
const FACE = "#1B1B22", NOSE = "#F08A8A", BLUSH = "#FF8FA0", HEART = "#FFB3C6", WHITE = "#FFFDF8";
const INK25 = { color: INK, opacity: 0.25 };
const ring = (cx, cy, r) => [["M", cx + r, cy], ["A", cx, cy, r, 0, 360], ["Z"]];
// The two cats. Each is a coat color, ear colors, an eye-ring color, and patches drawn
// on the body ("under" the head) and on the face ("over" it), in a 0...1 square.
const CATS = [
  { // cream-orange kitten with a white muzzle and chest
    coat: "#F4BE8A", ear: "#F4BE8A", inner: "#F6A9A0", eye: "#BFD3E2",
    under: [{ d: [["M", 0.38, 1], ["Q", 0.38, 0.8, 0.5, 0.8], ["Q", 0.62, 0.8, 0.62, 1], ["Z"]], fill: WHITE }],
    over: [{ d: ring(0.5, 0.62, 0.13), fill: WHITE }],
    marks: { d: [["M", 0.5, 0.14], ["L", 0.5, 0.23], ["M", 0.41, 0.16], ["L", 0.43, 0.24], ["M", 0.59, 0.16], ["L", 0.57, 0.24]], color: "#DE9A5E" } },
  { // dilute tortie: soft gray with cream patches, a white chin and one cream paw
    coat: "#A3A2AD", ear: "#77768A", inner: "#B48E9A", eye: "#D3CFA0",
    under: [{ d: ring(0.66, 0.93, 0.065), fill: "#F0CFAA" }],
    over: [{ d: [["M", 0.46, 0.11], ["Q", 0.5, 0.3, 0.46, 0.52], ["L", 0.57, 0.52], ["Q", 0.6, 0.3, 0.55, 0.11], ["Z"]], fill: "#F0CFAA" }, { d: ring(0.28, 0.6, 0.07), fill: "#F0CFAA" }, { d: ring(0.5, 0.66, 0.1), fill: WHITE }],
    marks: null },
];
// --------------------------------------------------------------------------
const BODY = [["M", 0.2, 1], ["Q", 0.18, 0.68, 0.5, 0.68], ["Q", 0.82, 0.68, 0.8, 1], ["Z"]], HEAD = ring(0.5, 0.46, 0.36);
const EAR_L = [["M", 0.14, 0.4], ["L", 0.16, 0.02], ["L", 0.45, 0.16], ["Z"]], EAR_R = [["M", 0.86, 0.4], ["L", 0.84, 0.02], ["L", 0.55, 0.16], ["Z"]];
const IN_L = [["M", 0.2, 0.3], ["L", 0.21, 0.11], ["L", 0.36, 0.19], ["Z"]], IN_R = [["M", 0.8, 0.3], ["L", 0.79, 0.11], ["L", 0.64, 0.19], ["Z"]];
const EYE_RINGS = [...ring(0.34, 0.46, 0.105), ...ring(0.66, 0.46, 0.105)], PUPILS = [...ring(0.34, 0.46, 0.08), ...ring(0.66, 0.46, 0.08)], GLINTS = [...ring(0.365, 0.435, 0.022), ...ring(0.685, 0.435, 0.022)];
const HAPPY_EYES = [["M", 0.26, 0.49], ["Q", 0.34, 0.38, 0.42, 0.49], ["M", 0.58, 0.49], ["Q", 0.66, 0.38, 0.74, 0.49]];
const NOSE_D = [["M", 0.465, 0.575], ["L", 0.535, 0.575], ["L", 0.5, 0.62], ["Z"]];
const FROWN = [["M", 0.455, 0.69], ["Q", 0.5, 0.645, 0.545, 0.69]];
const SMILE = [["M", 0.42, 0.65], ["Q", 0.46, 0.71, 0.5, 0.65], ["Q", 0.54, 0.71, 0.58, 0.65]];
const CHEEKS = [...ring(0.21, 0.6, 0.05), ...ring(0.79, 0.6, 0.05)];

const cat = (s, c, mood, side) => { const glad = mood !== "hungry", stroke = { stroke: FACE, lineWidth: Math.max(2, s * 0.04), lineCap: "round" }, fill = (d, color) => Path({ d, fill: color });
  return ZStack({ width: s, height: s, rotation: mood === "yum" ? side * 7 : 0, animation: { curve: "bouncy", value: mood } },
    fill(BODY, c.coat), c.under.map(p => fill(p.d, p.fill)),
    fill(EAR_L, c.ear), fill(EAR_R, c.ear), fill(IN_L, c.inner), fill(IN_R, c.inner), fill(HEAD, c.coat),
    c.over.map(p => fill(p.d, p.fill)), c.marks ? Path({ d: c.marks.d, stroke: c.marks.color, lineWidth: Math.max(2, s * 0.035), lineCap: "round" }) : null,
    glad ? Path({ d: HAPPY_EYES, ...stroke }) : [fill(EYE_RINGS, c.eye), fill(PUPILS, FACE), fill(GLINTS, WHITE)],
    fill(NOSE_D, NOSE), Path({ d: glad ? SMILE : FROWN, ...stroke }),
    glad ? fill(CHEEKS, BLUSH) : null); };
const cats = (s, mood, n) => ZStack({ align: "top", label: mood === "hungry" ? "Two cats, hungry" : "Two cats, fed and happy" },
  HStack({ spacing: Math.round(s * 0.06) }, cat(s, CATS[0], mood, -1), cat(s, CATS[1], mood, 1)),
  Icon("heart", { style: "fill", font: 17, color: HEART, hidden: mood !== "yum", effect: { value: n }, offset: { y: -6 }, transition: "scale" }));
// The day's cans as check circles: solid with a check when done, a faint disc when still to come.
const checks = (n, d, max, column) => { const total = Math.min(max, Math.max(GOAL, n)), over = n > total;
  const one = i => { const done = i < n, last = i === total - 1;
    return ZStack({ width: d, height: d }, Circle({ fill: done ? INK : INK25 }),
      done ? (over && last ? Text(String(n), { font: 13, weight: "bold", color: GROUND }) : Icon("check", { font: Math.round(d * 0.6), weight: "bold", color: GROUND, effect: i === n - 1 ? { value: n } : undefined })) : null); };
  const kids = Array.from({ length: total }, (_, i) => one(i)), o = { spacing: 4, label: count(n, "can") + " today, goal " + GOAL };
  return column ? VStack(o, kids) : HStack(o, kids); };

const todayOf = ctx => dayOf(ctx.now, ctx.timeZone);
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
  render(ctx) { const s = ctx.state, f = ctx.family, today = todayOf(ctx), todays = cansOn(ctx, today), n = todays.length, last = s.cans[0];
    const fresh = n > 0 && last === s.sayAt && ctx.now - s.sayAt < 60000, mood = n === 0 ? "hungry" : fresh ? "yum" : "happy";
    const clock = ms => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
    const ago = ms => { const d = today - dayOf(ms, ctx.timeZone); return d === 0 ? "Today" : d === 1 ? "Yesterday" : sayDay(dayOf(ms, ctx.timeZone), ctx.locale); };
    const root = { ...base, design: "rounded" };
    const before = last ? "Last can " + sayIn(dayOf(last, ctx.timeZone) - today) : "No cans logged yet";
    const undoKey = (d) => Button({ action: "undo", hidden: !last }, Icon("arrow-bend-up-left", { label: "Undo last can", font: 17, weight: "semibold", color: INK, width: d, height: d, clip: "circle", border: { color: { color: INK, opacity: 0.2 }, width: 1 } }));
    const feedKey = (h, wide) => main(wide ? (n ? "Another can" : "Fed a can") : "Fed", "feed", undefined, { icon: "bowl-food", height: h, maxWidth: "infinity" });
    const keys = (h) => HStack({ spacing: 8, height: h, margin: { horizontal: -4, bottom: -4 } }, feedKey(h), undoKey(h));

    if (f === "small") {
      return VStack({ ...root, spacing: 6 },
        HStack({ height: 50, maxWidth: "infinity", spacing: 0 }, cats(46, mood, s.cans.length), Spacer({ minLength: 4 }), checks(n, 22, 2, true)),
        t(n ? "Fed " + clock(last) : "Not fed yet", 17, "bold", { height: 20, minScale: 0.8, contentTransition: "numericText", accentable: true, maxWidth: "infinity" }),
        Spacer({ minLength: 0 }),
        HStack({ spacing: 8, height: 36, margin: { horizontal: -4, bottom: -4 } }, main("Fed", "feed", undefined, { font: 13, height: 36, padding: { horizontal: 8 }, maxWidth: "infinity" }), undoKey(36)));
    }
    if (f === "medium") {
      return HStack({ ...root, spacing: 14 },
        VStack({ maxHeight: "infinity" }, cats(60, mood, s.cans.length)),
        VStack({ align: "leading", spacing: 2, ...FULL },
          second("Cat food today"),
          t(n ? clock(last) : "Not yet", 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.8 }),
          HStack({ spacing: 8, height: 22 }, checks(n, 20, 4), second(n ? (fresh ? "Yum!" : count(n, "can")) : "No cans yet", 15)),
          Spacer({ minLength: 0 }),
          keys(36)));
    }
    const xl = f === "extraLarge", catSize = xl ? 96 : 76;
    const heroBlock = VStack({ align: "leading", spacing: 4, ...LEFT, height: 64 },
      t(n ? "Fed " + clock(last) : "Not fed yet", 28, "bold", { contentTransition: "numericText", accentable: true }),
      HStack({ spacing: 8, height: 24 }, checks(n, 22, 5), second(n ? (fresh ? "Yum! " + count(n, "can") : count(n, "can") + " today") : before, 15, { minScale: 0.87 })));
    const strip = () => { const days = Array.from({ length: 7 }, (_, i) => today - 6 + i), counts = days.map(d => cansOn(ctx, d).length), top = Math.max(2, ...counts), bh = 34;
      return box({ maxWidth: "infinity", margin: { horizontal: -4 } },
        t("This week", 15, "semibold"),
        ZStack({ label: "This week: cans on " + count(counts.filter(c => c > 0).length, "day") + " of 7", maxWidth: "infinity" }, HStack({ spacing: 0, maxWidth: "infinity" }, days.map((d, i) => VStack({ spacing: 4, maxWidth: "infinity" },
          ZStack({ align: "bottom", width: 12, height: bh }, Capsule({ fill: counts[i] > 0 ? ACCENT : INK25, width: 12, height: Math.max(12, counts[i] / top * bh) })),
          t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "bold" : "regular", { color: d === today ? INK : { color: INK, opacity: 0.62 } }))))));
    };
    const used = catSize + 12 + 64 + 12 + 40 + 12 + (xl ? 102 + 12 : 0), room = ctx.height - 40 + 4 - used - 24;
    const rows = Math.max(1, Math.min(7, Math.floor(room / 36))), rh = room / rows - 1;
    const row = at => HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, Icon("bowl-food", { font: 17, color: ACCENT }), t(ago(at), 15, "semibold", LEFT), second(clock(at), 15, { fixedSize: true, monospacedDigit: true }));
    return VStack({ ...root, spacing: 12 },
      HStack({ height: catSize, maxWidth: "infinity" }, cats(catSize, mood, s.cans.length)),
      heroBlock,
      HStack({ spacing: 8, height: 40, margin: { horizontal: -4 } }, feedKey(40, true), undoKey(40)),
      xl ? strip() : null,
      s.cans.length ? List({ id: "cans", spacing: 0 }, Header({ height: 24 }, t("Recent cans", 17, "semibold", { ...LEFT, minScale: 0.88 })), s.cans.slice(0, 40).map(row))
        : VStack({ spacing: 6, ...FULL }, Icon("paw-print", { font: 28, style: "fill", color: INK }), second("Each can shows up here")));
  },
};
