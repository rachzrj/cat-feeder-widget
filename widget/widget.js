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
// The pictures: your cats before and after eating (720 x 364, cut out), and a see-through paper grain.
// See art/PROMPTS.md in the repo for how to make these from a photo of your own cats.
const ART = "https://raw.githubusercontent.com/rachzrj/cat-feeder-widget/main/art/";
const PICTURE = { before: ART + "before.png", after: ART + "after.png", grain: ART + "grain.png", ratio: 720 / 364 };
// --------------------------------------------------------------------------
// Palette: pale beige paper, cocoa ink, crayon orange for the checks. At night: dark brown paper.
const P = (light, dark) => ({ light, dark });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const PAPER = P("#E4D2B8", "#2A2019"), INK = P("#3A2A1E", "#F3E6D2"), GRAY = P("#3A2A1ECC", "#F3E6D2C4"), ORANGE = "#DC8F2A", ON_ORANGE = "#3A2A1E", HEART = P("#C8444F", "#FF8FA0");
const { t, second, main, box, root: base } = system({ ground: PAPER, well: P("#D6C2A4", "#3A2D23"), ink: INK, gray: GRAY, accent: INK, muted: P("#3A2A1EB0", "#F3E6D2A0") });
const INK25 = { color: INK, opacity: 0.2 };

// The cats: one picture, swapped when they have eaten.
const cats = (w, mood, n) => { const h = Math.round(w / PICTURE.ratio), fed = mood !== "hungry";
  return ZStack({ align: "top", width: w, height: h },
    Image(fed ? PICTURE.after : PICTURE.before, { mode: "fit", media: true, width: w, height: h, id: fed ? "after" : "before", transition: "opacity", label: fed ? "Two cats, fed and happy" : "Two cats, waiting for food" }),
    Icon("heart", { style: "fill", font: 17, color: HEART, hidden: mood !== "yum", effect: { value: n }, transition: "scale" })); };
// The day's cans as check circles: an orange disc with a check when done, a faint disc when still to come.
const checks = (n, d, max) => { const total = Math.min(max, Math.max(GOAL, n)), over = n > total;
  const one = i => { const done = i < n, last = i === total - 1;
    return ZStack({ width: d, height: d }, Circle({ fill: done ? ORANGE : INK25 }),
      done ? (over && last ? Text(String(n), { font: 13, weight: "bold", color: ON_ORANGE }) : Icon("check", { font: Math.round(d * 0.6), weight: "bold", color: ON_ORANGE, effect: i === n - 1 ? { value: n } : undefined })) : null); };
  return HStack({ spacing: 4, label: count(n, "can") + " today, goal " + GOAL }, Array.from({ length: total }, (_, i) => one(i))); };
// Paper behind everything, words on top.
const page = (ctx, content) => ZStack({ fullBleed: true, padding: 0, containerBackground: { linear: [PAPER, PAPER] }, tint: INK, color: INK, design: "rounded", lineGap: 3, maxWidth: "infinity", maxHeight: "infinity" },
  Image(PICTURE.grain, { mode: "fill", width: ctx.width, height: ctx.height }), content);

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
    const before = last ? "Last can " + sayIn(dayOf(last, ctx.timeZone) - today) : "No cans logged yet";
    const W = ctx.width - 40, H = ctx.height - 40, inner = { padding: 20, maxWidth: "infinity", maxHeight: "infinity" };
    const undoKey = (d) => Button({ action: "undo", hidden: !last }, Icon("arrow-bend-up-left", { label: "Undo last can", font: 17, weight: "semibold", color: INK, width: d, height: d, clip: "circle", border: { color: { color: INK, opacity: 0.3 }, width: 1 } }));
    const feedKey = (h, wide) => main(wide ? (n ? "Another can" : "Fed a can") : "Fed", "feed", undefined, { icon: wide || f !== "small" ? "bowl-food" : undefined, font: f === "small" ? 13 : 15, height: h, padding: { horizontal: 8 }, maxWidth: "infinity" });
    const keys = (h, wide) => HStack({ spacing: 8, height: h, margin: { horizontal: -4, bottom: -4 } }, feedKey(h, wide), undoKey(h));

    if (f === "small") {
      return page(ctx, VStack({ ...inner, spacing: 0 },
        HStack({ maxWidth: "infinity", margin: { top: -8, horizontal: -6 } }, cats(134, mood, s.cans.length)),
        Spacer({ minLength: 0 }),
        HStack({ spacing: 6, height: 18, maxWidth: "infinity" }, checks(n, 16, 2), t(n ? clock(last) : "Not fed", 15, "bold", { minScale: 0.87, contentTransition: "numericText", accentable: true, maxWidth: "infinity", frameAlign: "trailing" })),
        Spacer({ minLength: 8 }),
        keys(36)));
    }
    if (f === "medium") {
      return page(ctx, HStack({ ...inner, spacing: 12 },
        VStack({ maxHeight: "infinity" }, cats(150, mood, s.cans.length)),
        VStack({ align: "leading", spacing: 2, maxWidth: "infinity", maxHeight: "infinity" },
          second("Cat food today"),
          t(n ? clock(last) : "Not yet", 28, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.75 }),
          HStack({ spacing: 6, height: 22 }, checks(n, 20, 3), second(n ? (fresh ? "Yum!" : count(n, "can")) : "No cans", 15)),
          Spacer({ minLength: 0 }),
          keys(36))));
    }
    const xl = f === "extraLarge", catW = xl ? W : W - 30, catH = Math.round(catW / PICTURE.ratio);
    const heroBlock = VStack({ align: "leading", spacing: 4, ...LEFT, height: 64 },
      t(n ? "Fed " + clock(last) : "Not fed yet", 28, "bold", { contentTransition: "numericText", accentable: true }),
      HStack({ spacing: 8, height: 24 }, checks(n, 22, 5), second(n ? (fresh ? "Yum! " + count(n, "can") : count(n, "can") + " today") : before, 15, { minScale: 0.87 })));
    const times = todays.slice(0, 4).reverse().map(clock).join(", ");
    const strip = () => { const days = Array.from({ length: 7 }, (_, i) => today - 6 + i), counts = days.map(d => cansOn(ctx, d).length), top = Math.max(2, ...counts), bh = 34;
      return box({ maxWidth: "infinity", margin: { horizontal: -4 } },
        t("This week", 15, "semibold"),
        ZStack({ label: "This week: cans on " + count(counts.filter(c => c > 0).length, "day") + " of 7", maxWidth: "infinity" }, HStack({ spacing: 0, maxWidth: "infinity" }, days.map((d, i) => VStack({ spacing: 4, maxWidth: "infinity" },
          ZStack({ align: "bottom", width: 12, height: bh }, Capsule({ fill: counts[i] > 0 ? ORANGE : INK25, width: 12, height: Math.max(12, counts[i] / top * bh) })),
          t(sayDay(d, ctx.locale, { weekday: "narrow" }), 13, d === today ? "bold" : "regular", { color: d === today ? INK : GRAY }))))));
    };
    if (!xl) return page(ctx, VStack({ ...inner, spacing: 10 },
      HStack({ maxWidth: "infinity" }, cats(catW, mood, s.cans.length)),
      heroBlock,
      HStack({ spacing: 8, height: 40, margin: { horizontal: -4 } }, feedKey(40, true), undoKey(40)),
      Spacer({ minLength: 0 }),
      second(n ? "Today at " + times : (last ? "Last can " + ago(last).toLowerCase() + ", " + clock(last) : "Each can shows up here"), 15, { height: 20, minScale: 0.87, ...LEFT })));
    const used = catH + 12 + 64 + 12 + 40 + 12 + 102 + 12, room = H - used - 24;
    const rows = Math.max(1, Math.min(7, Math.floor(room / 36))), rh = room / rows - 1;
    const row = at => HStack({ spacing: 8, height: rh, maxWidth: "infinity" }, Icon("bowl-food", { font: 17, color: INK }), t(ago(at), 15, "semibold", LEFT), second(clock(at), 15, { fixedSize: true, monospacedDigit: true }));
    return page(ctx, VStack({ ...inner, spacing: 12 },
      cats(catW, mood, s.cans.length),
      heroBlock,
      HStack({ spacing: 8, height: 40, margin: { horizontal: -4 } }, feedKey(40, true), undoKey(40)),
      strip(),
      s.cans.length ? List({ id: "cans", spacing: 0 }, Header({ height: 24 }, t("Recent cans", 17, "semibold", { ...LEFT, minScale: 0.88 })), s.cans.slice(0, 40).map(row))
        : VStack({ spacing: 6, maxWidth: "infinity", maxHeight: "infinity" }, Icon("paw-print", { font: 28, style: "fill", color: INK }), second("Each can shows up here"))));
  },
};
