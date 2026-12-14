# Cat Can Log 🐱🐱

A tiny iPhone Home Screen widget for the Claude app: tap once when your cats get their can of wet food, and it remembers the time. Two cats live on the widget: hungry faces before their can, happy faces (and a heart) right after.

<p>
  <img src="docs/small.png" width="180" alt="Small widget, cats not fed yet">
  <img src="docs/small-later.png" width="180" alt="Small widget after feeding">
  <img src="docs/large-later.png" width="180" alt="Large widget after feeding">
  <img src="docs/large-dark.png" width="180" alt="Large widget in dark mode">
</p>

## What it does
- **Fed / Another can** logs a can with the time. **Undo** removes the last one.
- Check circles fill in for each can today (the daily goal is `GOAL` in `widget.js`, 2 by default).
- Shows whether the cats ate today, the time of the last can, and how many cans today.
- Large size lists recent cans. Extra large adds a 7-day strip.
- Resets to "Not fed yet" every midnight, even with Claude closed.
- Everything stays on your phone, inside your own Claude widget. No server, no account, no tracking.

## Use it
You need an iPhone or iPad on iOS 26.4+ and the latest Claude app.

1. Open a chat with Claude and send it the two files in [`widget/`](widget): `widget.js` and `widget.json` (or paste the link to this repo).
2. Say: *"Make me an iPhone widget from this code."*
3. In the Claude app, add the **Widgets** widget from Claude to your Home Screen, then touch and hold it → **Edit Widget** → pick **Cat Can Log**.

## Make it your cats
The cats are drawn in code as flat shapes (no image files), so Claude can redraw them for you:

1. Send Claude the two widget files **and a photo of each of your cats**.
2. Say: *"Make me this iPhone widget, but redraw the two cats in the same flat style to look like mine."*

Claude edits the `CATS` block at the top of `widget.js`: coat color, ear and eye colors, and patches (a white chest, a blaze, a spotted paw). You can also edit it by hand. One cat or three? Ask for that too.

## Files
- `widget/widget.js`: the widget (layout, cat drawings, actions).
- `widget/widget.json`: name, description and settings for Claude's widget runtime.

## License
MIT
