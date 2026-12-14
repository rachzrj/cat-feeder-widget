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

// Palette: warm peach ground, cocoa ink, deep orange accent. Two cats: a ginger and a gray.
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GROUND = P("#FFE6D2", "#2A1C15"), INK = P("#3A2216", "#FFEBDD"), ACCENT = P("#B4410E", "#FFA06A");
const { t, second, main, box, root: base } = system({ ground: GROUND, well: P("#FFD5B8", "#3D2A20"), ink: INK, gray: P("#3A2216B3", "#FFEBDDB3"), accent: ACCENT, muted: P("#3A22169E", "#FFEBDD8C") });
const COATS = [P("#F29A48", "#F2A35E"), P("#9C918C", "#BDB3AD")];
const FACE = "#3A2216", PINK = "#F6AFA2", NOSE = "#E0606F", BLUSH = "#FF7F8E", HEART = P("#C81E4A", "#FF8FA8");
const INK25 = { color: INK, opacity: 0.2 };

// One cat face as a few flat paths, in a 0...1 square.
const ring = (cx, cy, r) => [["M", cx + r, cy], ["A", cx, cy, r, 0, 360], ["Z"]];
const HEAD = ring(0.5, 0.6, 0.4), EAR_L = [["M", 0.1, 0.5], ["L", 0.15, 0.04], ["L", 0.43, 0.27], ["Z"]], EAR_R = [["M", 0.9, 0.5], ["L", 0.85, 0.04], ["L", 0.57, 0.27], ["Z"]];
const EARS = [["M", 0.18, 0.38], ["L", 0.2, 0.15], ["L", 0.35, 0.28], ["Z"], ["M", 0.82, 0.38], ["L", 0.8, 0.15], ["L", 0.65, 0.28], ["Z"]];
const OPEN_EYES = [...ring(0.36, 0.56, 0.06), ...ring(0.64, 0.56, 0.06)];
const HAPPY_EYES = [["M", 0.28, 0.59], ["Q", 0.36, 0.48, 0.44, 0.59], ["M", 0.56, 0.59], ["Q", 0.64, 0.48, 0.72, 0.59]];
const NOSE_D = [["M", 0.46, 0.65], ["L", 0.54, 0.65], ["L", 0.5, 0.7], ["Z"]];
const O_MOUTH = ring(0.5, 0.78, 0.05);
const W_MOUTH = [["M", 0.41, 0.73], ["Q", 0.455, 0.79, 0.5, 0.73], ["Q", 0.545, 0.79, 0.59, 0.73]];
const CHEEKS = [...ring(0.26, 0.7, 0.055), ...ring(0.74, 0.7, 0.055)];

const cat = (s, coat, mood, side) => { const glad = mood !== "hungry", stroke = { stroke: FACE, lineWidth: Math.max(2, s * 0.045), lineCap: "round" };
  return ZStack({ width: s, height: s, rotation: mood === "yum" ? side * 8 : 0, animation: { curve: "bouncy", value: mood } },
    Path({ d: EAR_L, fill: coat }), Path({ d: EAR_R, fill: coat }), Path({ d: HEAD, fill: coat }), Path({ d: EARS, fill: PINK }),
    glad ? Path({ d: HAPPY_EYES, ...stroke }) : Path({ d: OPEN_EYES, fill: FACE }),
    Path({ d: NOSE_D, fill: NOSE }),
    glad ? Path({ d: W_MOUTH, ...stroke }) : Path({ d: O_MOUTH, fill: FACE }),
    glad ? Path({ d: CHEEKS, fill: BLUSH }) : null); };
const cats = (s, mood, n) => ZStack({ align: "top", label: mood === "hungry" ? "Two cats, hungry" : "Two cats, fed and happy" },
  HStack({ spacing: Math.round(s * 0.08) }, cat(s, COATS[0], mood, -1), cat(s, COATS[1], mood, 1)),
  Icon("heart", { style: "fill", font: 17, color: HEART, hidden: mood !== "yum", effect: { value: n }, offset: { y: -6 }, transition: "scale" }));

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
        HStack({ height: 52, maxWidth: "infinity" }, cats(50, mood, s.cans.length)),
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
          second(n ? count(n, "can") + (fresh ? " · Yum!" : "") : before, 15, { minScale: 0.87 }),
          Spacer({ minLength: 0 }),
          keys(36)));
    }
    const xl = f === "extraLarge", catSize = xl ? 96 : 76;
    const heroBlock = VStack({ align: "leading", spacing: 4, ...LEFT, height: 58 },
      t(n ? "Fed " + clock(last) : "Not fed yet", 28, "bold", { contentTransition: "numericText", accentable: true }),
      second(n ? count(n, "can") + " today" + (fresh ? " · Yum!" : "") : before));
    const strip = () => { const days = Array.from({ length: 7 }, (_, i) => today - 6 + i), counts = days.map(d => cansOn(ctx, d).length), top = Math.max(2, ...counts), bh = 34;
      return box({ maxWidth: "infinity", margin: { horizontal: -4 } },
        t("This week", 15, "semibold"),
        ZStack({ label: "This week: cans on " + count(counts.filter(c => c > 0).length, "day") + " of 7", maxWidth: "infinity" }, HStack({ spacing: 0, maxWidth: "infinity" }, days.map((d, i) => VStack({ spacing: 4, maxWidth: "infinity" },
          ZStack({ align: "bottom", width: 12, height: bh }, Capsule({ fill: counts[i] > 0 ? ACCENT : INK25, width: 12, height: Math.max(12, counts[i] / top * bh) })),
          t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "bold" : "regular", { color: d === today ? INK : { color: INK, opacity: 0.62 } }))))));
    };
    const used = catSize + 12 + 58 + 12 + 40 + 12 + (xl ? 102 + 12 : 0), room = ctx.height - 40 + 4 - used - 24;
    const rows = Math.max(1, Math.min(7, Math.floor(room / 36))), rh = room / rows - 1;
    const row = at => HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, Icon("bowl-food", { font: 17, color: ACCENT }), t(ago(at), 15, "semibold", LEFT), second(clock(at), 15, { fixedSize: true, monospacedDigit: true }));
    return VStack({ ...root, spacing: 12 },
      HStack({ height: catSize, maxWidth: "infinity" }, cats(catSize, mood, s.cans.length)),
      heroBlock,
      HStack({ spacing: 8, height: 40, margin: { horizontal: -4 } }, feedKey(40, true), undoKey(40)),
      xl ? strip() : null,
      s.cans.length ? List({ id: "cans", spacing: 0 }, Header({ height: 24 }, t("Recent cans", 17, "semibold", { ...LEFT, minScale: 0.88 })), s.cans.slice(0, 40).map(row))
        : VStack({ spacing: 6, ...FULL }, Icon("paw-print", { font: 28, style: "duotone", color: INK, fill: COATS[0] }), second("Each can shows up here")));
  },
};
