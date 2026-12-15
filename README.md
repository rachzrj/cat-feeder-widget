# Cat Can Log 🐱🐱

A tiny iPhone Home Screen widget for the Claude app: tap once when your cats get their can of wet food, and it remembers the time. Its background is one crayon picture: sky blue on top, and the cats on a big cream cushion below. They sleep and sulk before their can, and roll over happy after it.

<img src="docs/preview.png" width="760" alt="The widget in small, medium, large and extra large, before and after feeding">

## What it does
- **Fed a can / Another can** logs a can with the time. **Undo** removes the last one.
- The picture switches from "before eating" to "after eating" when you log a can.
- Shows how many cans today, one little can picture for each (three at the most), and the time of the last one. Extra large adds the last 7 days.
- Starts fresh every midnight, even with Claude closed.
- Your log stays on your phone, inside your own Claude widget. No server, no account, no tracking. The widget only downloads the pictures in [`art/`](art).

## Use it as it is (with these two cats)
You need an iPhone or iPad on iOS 26.4+ and the latest Claude app.

1. Open a chat with Claude and send it the two files in [`widget/`](widget): `widget.js` and `widget.json`.
2. Say: *"Make me an iPhone widget from this code."*
3. Add the Claude widget to your Home Screen and pick **Cat Can Log**.

## Use it with your own cats
Only the cats change. The blue block, the cream cushion, the colors, the can and the layout stay as they are.

The widget loads its pictures from a public web address, so your pictures need a public home too. A fork of this repo is the easiest one.

1. **Fork** this repo on GitHub.
2. **Make two pictures.** Open an image-generation AI that takes reference photos, upload a photo of your cat (two cats at the most), and use the two prompts in [`art/PROMPTS.md`](art/PROMPTS.md). You get a "before eating" and an "after eating" picture in the same crayon style, with the same blue and cream blocks. With one cat, it lies alone on the cushion.
3. **Put them in your fork** as `art/source/scene-before.png` and `art/source/scene-after.png`, and run `python3 art/make_backgrounds.py` (needs Python with Pillow). It crops them for each widget size into `art/bg/`. Commit and push.
4. **Point the widget at your fork:** in `widget/widget.js`, change the `ART` line near the top to `https://raw.githubusercontent.com/<you>/cat-feeder-widget/main/art/`.
5. Send your `widget.js` and `widget.json` to Claude and say: *"Make me an iPhone widget from this code."*

Not comfortable with steps 3 and 4? Open your fork in Claude Code, give it your two pictures, and ask it to follow this README for you.

## Files
- `widget/widget.js`: the widget (layout, pictures, actions).
- `widget/widget.json`: name, description and settings for Claude's widget runtime.
- `art/source/`: the two scene pictures and the can. `art/make_backgrounds.py` and `art/make_can.py` turn them into what the widget loads (`art/bg/`, `art/can.png`, `art/can-empty.png`).
- `art/PROMPTS.md`: the style and the prompts for making your own cats.
- `art/make_preview.py`: builds the preview picture above.

## License
MIT
