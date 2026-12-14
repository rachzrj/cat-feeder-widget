# Cat Can Log 🐱🐱

A tiny iPhone Home Screen widget for the Claude app: tap once when your cats get their can of wet food, and it remembers the time. Two cats live on the widget: hungry faces before their can, happy faces (and a heart) right after.

<p>
  <img src="docs/small.png" width="200" alt="Small widget, cats not fed yet">
  <img src="docs/small-dark.png" width="200" alt="Small widget in dark mode">
  <img src="docs/large-later.png" width="200" alt="Large widget after feeding">
</p>

## What it does
- **Fed / Another can** logs a can with the time. **Undo** removes the last one.
- Shows whether the cats ate today, the time of the last can, and how many cans today.
- Large size lists recent cans. Extra large adds a 7-day strip.
- Resets to "Not fed yet" every midnight, even with Claude closed.
- Everything stays on your phone, inside your own Claude widget. No server, no account, no tracking.

## Use it
You need an iPhone or iPad on iOS 26.4+ and the latest Claude app.

1. Open a chat with Claude and send it the two files in [`widget/`](widget): `widget.js` and `widget.json` (or paste the link to this repo).
2. Say: *"Make me an iPhone widget from this code."*
3. In the Claude app, add the **Widgets** widget from Claude to your Home Screen, then touch and hold it → **Edit Widget** → pick **Cat Can Log**.

Want your own cats? Ask Claude to change the coat colors (`COATS` in `widget.js`), the names, or the faces.

## Files
- `widget/widget.js`: the widget (layout, cat drawings, actions).
- `widget/widget.json`: name, description and settings for Claude's widget runtime.

## License
MIT
