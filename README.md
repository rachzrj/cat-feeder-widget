# Cat Can Log 🐱🐱

A tiny iPhone Home Screen widget for the Claude app: tap once when your cats get their can of wet food, and it remembers the time. Two crayon cats live on the widget, on rough beige paper: wide-eyed and waiting before their can, eyes closed and licking their lips after.

<p>
  <img src="art/preview-before.jpg" width="330" alt="The two cats before eating">
  <img src="art/preview-after.jpg" width="330" alt="The two cats after eating">
</p>

<img src="docs/preview.png" width="680" alt="The widget in small, medium and large, before and after feeding, and in dark mode">

## What it does
- **Fed / Another can** logs a can with the time. **Undo** removes the last one.
- The picture switches from "before eating" to "after eating" when you log a can.
- Check circles fill in for each can today (the daily goal is `GOAL` in `widget.js`, 2 by default).
- Shows the time of the last can and how many cans today. Extra large adds a 7-day strip and a list of recent cans.
- Resets to "Not fed" every midnight, even with Claude closed.
- Your log stays on your phone, inside your own Claude widget. No server, no account, no tracking. The widget only downloads the three pictures in [`art/`](art).

## Use it as it is (with these two cats)
You need an iPhone or iPad on iOS 26.4+ and the latest Claude app.

1. Open a chat with Claude and send it the two files in [`widget/`](widget): `widget.js` and `widget.json` (or paste the link to this repo).
2. Say: *"Make me an iPhone widget from this code."*
3. In the Claude app, add the **Widgets** widget from Claude to your Home Screen, then touch and hold it → **Edit Widget** → pick **Cat Can Log**.

## Use it with your own cats
The widget loads its pictures from a public web address, so your pictures need a public home too. A fork of this repo is the easiest one.

1. **Fork** this repo on GitHub.
2. **Make the pictures.** Follow [`art/PROMPTS.md`](art/PROMPTS.md): upload a photo of your cat to an image-generation AI, use the two prompts there, and you get a "before eating" and an "after eating" drawing in the same crayon style. Repeat for each cat.
3. **Put them in your fork** as `art/source/<name>-before.png` and `art/source/<name>-after.png`, set the file names in `art/make_hero.py`, and run `python3 art/make_hero.py` (needs Python with Pillow). It cuts the cats out of their paper and writes `art/before.png`, `art/after.png` and `art/grain.png`. Commit and push.
4. **Point the widget at your fork:** in `widget/widget.js`, change the `ART` line near the top to your own `https://raw.githubusercontent.com/<you>/cat-feeder-widget/main/art/`.
5. Send your `widget.js` and `widget.json` to Claude and say: *"Make me an iPhone widget from this code."*

Not comfortable with steps 3 and 4? Give Claude the link to your fork and your pictures, and ask it to do them for you.

## Files
- `widget/widget.js`: the widget (layout, pictures, actions).
- `widget/widget.json`: name, description and settings for Claude's widget runtime.
- `art/source/`: the four original drawings. `art/make_hero.py` turns them into the pictures the widget loads.
- `art/PROMPTS.md`: the style and the prompts for making your own cats.

## License
MIT
